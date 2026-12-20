/// <reference types="@webgpu/types" preserve="true" />
import { checkStorage, type GPURecorder } from './gpu.js';

/** 空间批处理 WGSL 着色器共用的参数结构声明。 */
const common = /* wgsl */ `
struct Params { count: u32, nodes: u32, limit: f32, stride: u32 }
`;
/**
 * 生成空间键着色器源码：读取 `u32` 坐标三元组并输出 Morton 键或空间哈希值。
 * @param morton 为 `true` 时生成 3D Morton 键，否则生成乘法与异或组合的哈希值。
 * @returns 对应的 WGSL 计算着色器源码字符串。
 */
function keyShader(morton: boolean) {
    return common + /* wgsl */ `
@group(0) @binding(0) var<storage, read> xyz: array<u32>;
@group(0) @binding(1) var<storage, read_write> keys: array<u32>;
@group(0) @binding(2) var<uniform> p: Params;
fn spread(v: u32) -> u32 {
    var a = v & 1023u;
    a = (a | (a << 16u)) & 0x030000ffu;
    a = (a | (a << 8u)) & 0x0300f00fu;
    a = (a | (a << 4u)) & 0x030c30c3u;
    return (a | (a << 2u)) & 0x09249249u;
}
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3u) {
    let i = gid.x + gid.y * p.stride;
    if (i >= p.count) { return; }
    let x = xyz[3u*i]; let y = xyz[3u*i+1u]; let z = xyz[3u*i+2u];
    keys[i] = ${morton ? 'spread(x) | (spread(y) << 1u) | (spread(z) << 2u)' :
        '(x * 73856093u) ^ (y * 19349663u) ^ (z * 83492791u)'};
}`;
}
/** 预生成的 Morton 键与空间哈希键着色器源码。 */
const mortonCode = keyShader(true), hashCode = keyShader(false);
/** BVH 光线求交着色器源码。 */
const traceCode = common + /* wgsl */ `
struct Node { lo: vec3f, item: u32, hi: vec3f, escape: u32 }
@group(0) @binding(0) var<storage, read> tree: array<Node>;
@group(0) @binding(1) var<storage, read> rays: array<f32>;
@group(0) @binding(2) var<storage, read_write> output: array<vec2u>;
@group(0) @binding(3) var<uniform> p: Params;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3u) {
    let i = gid.x + gid.y * p.stride;
    if (i >= p.count) { return; }
    let r = 6u*i;
    let o = vec3f(rays[r], rays[r+1u], rays[r+2u]);
    var d = vec3f(rays[r+3u], rays[r+4u], rays[r+5u]);
    let scale = max(abs(d.x), max(abs(d.y), abs(d.z)));
    if (scale > 0.0) { d = normalize(d / scale); }
    // 平行轴独立判断，禁止 0/0。避免栈深限制，escape 一次跳过整棵未命中子树。
    let parallel = d == vec3f(0.0);
    let safe = select(d, vec3f(1.0), parallel);
    var best = 0xffffffffu;
    var limit = p.limit;
    var cursor = 0u;
    while (cursor < p.nodes) {
        let node = tree[cursor];
        let outside = (o < node.lo) | (o > node.hi);
        let a = (node.lo - o) / safe;
        let b = (node.hi - o) / safe;
        let enter = select(min(a,b), vec3f(0.0), parallel);
        let leave = select(max(a,b), vec3f(limit), parallel);
        let t0 = max(0.0, max(enter.x, max(enter.y, enter.z)));
        let t1 = min(limit, min(leave.x, min(leave.y, leave.z)));
        if (any(parallel & outside) || t0 > t1) {
            cursor = max(cursor+1u, node.escape);
        } else {
            cursor += 1u;
            if (node.item != 0xffffffffu && (t0 < limit || node.item < best)) {
                best = node.item;
                limit = t0;
            }
        }
    }
    output[i] = vec2u(best, select(bitcast<u32>(limit), 0x7f800000u, best == 0xffffffffu));
}`;

/**
 * 校验空间批处理记录数及其总元素数在安全整数与 u32 范围内。
 * @param n 记录数量。
 * @param stride 每条记录的元素数。
 */
function checkCount(n: number, stride: number) {
    if (!Number.isSafeInteger(n) || n < 0 || n * stride > 0xffffffff) throw new RangeError('空间批处理记录数无效');
}

/**
 * 创建常驻 WebGPU 空间批处理执行器，仅录制调度；输入、输出缓冲区需为互不冲突的 `STORAGE` 缓冲区，资源生命周期归调用者。
 * @param rec GPU 调度记录器。
 * @returns 包含 `raycastBVH`、`morton3D` 和 `hash3D` 方法的常驻空间执行器对象。
 */
export function createSpatialGPU(rec: GPURecorder) {
    /**
     * 校验输出缓冲区不与输入共用、调度规模不超过设备上限，并录制一次计算调度。
     * @param key 调度缓存键与运行时操作名。
     * @param code WGSL 计算着色器源码。
     * @param bindings 绑定组缓冲区列表；最后一项为输出缓冲区，不得与前面的输入重复。
     * @param count 记录数量；为 0 时直接跳过。
     * @param nodes BVH 节点数量；非 BVH 运算为 0。
     * @param limit 浮点限制参数（如最大射线距离），按原始 f32 位模式写入参数区。
     */
    function launch(key: string, code: string, bindings: GPUBuffer[], count: number, nodes = 0, limit = 0) {
        if (!count) return;
        if (bindings.indexOf(bindings[bindings.length - 1]) !== bindings.length - 1)
            throw new RangeError('输出不得与输入共用 GPUBuffer');
        const max = rec.device.limits.maxComputeWorkgroupsPerDimension;
        const x = Math.min(max, Math.ceil(count / 64)), y = Math.ceil(count / (64 * x));
        if (y > max) throw new RangeError('空间批处理超出调度上限');
        const params = new Uint32Array([count, nodes, 0, x * 64]);
        new Float32Array(params.buffer)[2] = limit;
        rec.dispatch({ key, code, bindings, params, groups: [x, y] });
    }
    /**
     * 校验键输入输出缓冲区并调度 Morton 键或空间哈希计算。
     * @param input 只读输入存储缓冲区，每点 3 个 u32（xyz）。
     * @param output 只写输出存储缓冲区，每点 1 个 u32。
     * @param count 点数量。
     * @param morton 为 `true` 时计算 Morton 键，否则计算空间哈希值。
     */
    function keys(input: GPUBuffer, output: GPUBuffer, count: number, morton: boolean) {
        checkCount(count, 12);
        checkStorage(input, count * 12);
        checkStorage(output, count * 4);
        launch(morton ? 'spatial-morton3d' : 'spatial-hash3d', morton ? mortonCode : hashCode, [input, output], count);
    }
    return {
        /**
         * 在 `GPUBVH.packGPU().nodes` 常驻缓冲上遍历 BVH 进行批量射线求交；射线为 6 个 f32（`ox,oy,oz,dx,dy,dz`），
         * 输出每条 8 字节 `[item:i32,distance:f32]`，未命中为 -1、Infinity。所有输入坐标需有限。
         * @param nodes 只读 BVH 节点存储缓冲区（`GPUBVH.packGPU().nodes` 布局），每节点 32 字节。
         * @param nodeCount 节点数量。
         * @param rays 只读射线存储缓冲区，每条 6 个 f32（原点 xyz、方向 xyz）。
         * @param output 只写输出存储缓冲区，每条 8 字节（命中项 i32 与距离 f32）。
         * @param count 射线数量。
         * @param maxDistance 最大命中距离，须为非负数，默认 `Infinity`。
         */
        raycastBVH(nodes: GPUBuffer, nodeCount: number, rays: GPUBuffer, output: GPUBuffer, count: number, maxDistance = Infinity): void {
            checkCount(nodeCount, 32); checkCount(count, 24);
            if (typeof maxDistance !== 'number' || !(maxDistance >= 0) ||
                (maxDistance !== Infinity && !Number.isFinite(Math.fround(maxDistance)))) throw new RangeError('无效射线距离');
            checkStorage(nodes, Math.max(32, nodeCount * 32));
            checkStorage(rays, 24 * count); checkStorage(output, 8 * count);
            launch('spatial-raycast', traceCode, [nodes, rays, output], count, nodeCount,
                maxDistance === Infinity ? 3.4028234663852886e38 : maxDistance);
        },
        /**
         * 将 `u32` 坐标三元组（每轴取低 10 位）编码为每点一个 `u32` Morton 键。
         * @param input 只读输入存储缓冲区，每点 3 个 u32（xyz）。
         * @param output 只写输出存储缓冲区，每点 1 个 u32 Morton 键。
         * @param count 点数量。
         */
        morton3D(input: GPUBuffer, output: GPUBuffer, count: number): void { keys(input, output, count, true); },
        /**
         * 将 `i32` 网格索引三元组编码为每格一个 `u32` 空间哈希值。
         * @param input 只读输入存储缓冲区，每格 3 个 i32（xyz）。
         * @param output 只写输出存储缓冲区，每格 1 个 u32 哈希值。
         * @param count 网格单元数量。
         */
        hash3D(input: GPUBuffer, output: GPUBuffer, count: number): void { keys(input, output, count, false); }
    };
}
