/// <reference types="@webgpu/types" preserve="true" />
import { type GPURecorder, checkStorage } from './gpu.js';
import { cullingPlanes, checkCullingUint, checkLOD, type FrustumSource, StereoCulling } from './culling.js';

/** WGSL 入口参数声明：全局调用编号与工作组数量。 */
const grid = `@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) dim: vec3u`;
/** 根据全局调用编号与工作组数量计算线性记录索引 `i` 的 WGSL 片段。 */
const index = 'let i = id.x + id.y * dim.x * 128u;';
/**
 * 按每工作组 128 条记录，计算受设备单维上限约束的二维工作组调度网格。
 * @param rec GPU 调度记录器，用于读取设备限制。
 * @param count 记录数量。
 * @returns 工作组网格 `[x, y]`，其中 `x` 不超过设备单维上限，`y` 至少为 1。
 */
function groups(rec: GPURecorder, count: number): [number, number] {
    const blocks = Math.ceil(count / 128), limit = rec.device.limits.maxComputeWorkgroupsPerDimension;
    return [Math.min(blocks, limit), Math.max(1, Math.ceil(blocks / limit))];
}
/**
 * 校验裁剪输入、输出缓冲区的记录数量、容量与互斥性。
 * @param input 只读边界输入缓冲区。
 * @param out 只写可见性输出缓冲区，不能与 `input` 为同一缓冲区。
 * @param count 记录数量，须为无符号 32 位整数。
 * @param width 每条输入的 `u32` 分量数量。
 */
function checkPair(input: GPUBuffer, out: GPUBuffer, count: number, width: number) {
    checkCullingUint(count);
    checkStorage(input, count * width * 4);
    checkStorage(out, count * 4);
    if (input === out) throw new TypeError('读写缓冲区不能相同。');
}

/**
 * 生成裁剪 WGSL 计算着色器：对每条边界遍历所有视图的六个平面并写入可见性位掩码。
 * @param box 为 `true` 时处理 AABB（每条 6 个 f32），否则处理包围球（每条 4 个 f32）。
 * @returns 对应的 WGSL 计算着色器源码字符串。
 */
function shader(box: boolean) {
    return `struct Config { info: vec4u, planes: array<vec4f, 192> }
    @group(0) @binding(0) var<storage, read> bounds: array<f32>;
    @group(0) @binding(1) var<storage, read_write> visibility: array<u32>;
    @group(0) @binding(2) var<uniform> cfg: Config;
    @compute @workgroup_size(128) fn main(${grid}) {
        ${index}
        if (i >= cfg.info.x) { return; }
        let b = i * ${box ? 6 : 4}u;
        let low = vec3f(bounds[b], bounds[b+1u], bounds[b+2u]);
        ${box ? 'let high = vec3f(bounds[b+3u], bounds[b+4u], bounds[b+5u]);' : ''}
        let radius = ${box ? '0.0' : 'bounds[b+3u]'};
        var mask = 0u;
        for (var v = 0u; v < cfg.info.y; v++) {
            var bit = 1u << v;
            for (var j = 0u; j < 6u; j++) {
                let p = cfg.planes[v * 6u + j];
                let q = ${box ? 'select(low, high, p.xyz < vec3f(0.0))' : 'low'};
                if (p.x*q.x + p.y*q.y + p.z*q.z + p.w > radius) { bit = 0u; break; }
            }
            mask |= bit;
        }
        visibility[i] = mask;
    }`;
}
/** 按查询形状缓存的两个裁剪 WGSL 内核。 */
const kernels = { testBoxes: shader(true), testSpheres: shader(false) };

/**
 * 调度一次裁剪计算：校验缓冲区并写入固定大小的 uniform 参数。
 *
 * 固定大小 uniform 可避免为不同视图数重建管线。
 * @internal
 * @param rec GPU 调度记录器。
 * @param op 裁剪运算名称：`'testBoxes'` 或 `'testSpheres'`。
 * @param planes 由 `cullingPlanes` 生成的视锥平面数组（单精度路径）。
 * @param bounds 边界数据只读存储缓冲区。
 * @param visibility 可见性掩码读写存储缓冲区，不能与 `bounds` 相同。
 * @param count 记录数量。
 */
export function dispatchCulling(rec: GPURecorder, op: keyof typeof kernels, planes: Float32Array | Float64Array,
    bounds: GPUBuffer, visibility: GPUBuffer, count: number) {
    checkPair(bounds, visibility, count, op === 'testBoxes' ? 6 : 4);
    if (!count) return;
    const params = new Uint32Array(4 + 24 * 32);
    params[0] = count; params[1] = planes.length / 24;
    new Float32Array(params.buffer, 16).set(planes);
    rec.dispatch({ key: `culling.${op}`, code: kernels[op], bindings: [bounds, visibility], params, groups: groups(rec, count) });
}

// 每组对 128 个元素做包含式前缀和；递归扫描组总数，将全局偏移逐级加回。
// 相比 atomicAdd 的追加方式，索引顺序与标量一致，计数也不依赖上一帧的清零。
const scan = `
@group(0) @binding(0) var<storage, read> input: array<u32>;
@group(0) @binding(1) var<storage, read_write> offsets: array<u32>;
@group(0) @binding(2) var<storage, read_write> sums: array<u32>;
@group(0) @binding(3) var<uniform> cfg: vec4u;
var<workgroup> s: array<u32, 128>;
@compute @workgroup_size(128) fn main(${grid}, @builtin(local_invocation_index) lane: u32) {
    ${index}
    var value = 0u;
    if (i < cfg.x) {
        value = input[i];
        if (cfg.z != 0u) { value = select(0u, 1u, (value & cfg.y) != 0u); }
    }
    s[lane] = value;
    workgroupBarrier();
    for (var step = 1u; step < 128u; step *= 2u) {
        var addend = 0u;
        if (lane >= step) { addend = s[lane - step]; }
        workgroupBarrier();
        s[lane] += addend;
        workgroupBarrier();
    }
    if (i < cfg.x) { offsets[i] = s[lane]; }
    if (lane == 0u && i < cfg.x) { sums[i/128u] = s[127]; }
}`;
const add = `
@group(0) @binding(0) var<storage, read> sums: array<u32>;
@group(0) @binding(1) var<storage, read_write> offsets: array<u32>;
@group(0) @binding(2) var<uniform> cfg: vec4u;
@compute @workgroup_size(128) fn main(${grid}) {
    ${index}
    if (i >= 128u && i < cfg.x) { offsets[i] += sums[i/128u - 1u]; }
}`;
/**
 * 递归计算筛选后的包含式前缀和：先扫描每 128 条记录，再逐级将组间偏移加回。
 * @param rec GPU 调度记录器。
 * @param input 每条记录一个 u32 的输入缓冲区；省略 `mask` 时直接作为计数来源。
 * @param count 输入记录数量。
 * @param mask 可选的视图位掩码；提供时将每条记录转换为“是否与掩码有交集”的 0/1。
 * @returns 存放包含式前缀和的临时 GPU 缓冲区；第 i 项表示前 i+1 条记录的计数总和。
 */
function prefix(rec: GPURecorder, input: GPUBuffer, count: number, mask?: number): GPUBuffer {
    const n = Math.ceil(count / 128), offsets = rec.temporary(count * 4), sums = rec.temporary(n * 4);
    const params = new Uint32Array([count, mask ?? 0, mask === undefined ? 0 : 1, 0]);
    rec.dispatch({ key: 'culling.scan', code: scan, bindings: [input, offsets, sums], params, groups: groups(rec, count) });
    if (n > 1) {
        const bases = prefix(rec, sums, n);
        rec.dispatch({ key: 'culling.add', code: add, bindings: [bases, offsets], params, groups: groups(rec, count) });
    }
    return offsets;
}
const scatter = `
struct Config { a: vec4u, b: vec4u }
@group(0) @binding(0) var<storage, read> offsets: array<u32>;
@group(0) @binding(1) var<storage, read_write> indices: array<u32>;
@group(0) @binding(2) var<storage, read_write> draw: array<u32>;
@group(0) @binding(3) var<uniform> cfg: Config;
@compute @workgroup_size(128) fn main(${grid}) {
    ${index}
    if (i == 0u) {
        draw[0] = cfg.a.x; draw[1] = 0u; draw[2] = cfg.a.z; draw[3] = cfg.a.w; draw[4] = cfg.b.x;
        if (cfg.a.y != 0u) { draw[1] = offsets[cfg.a.y - 1u]; }
    }
    if (i >= cfg.a.y) { return; }
    let offset = offsets[i];
    if (offset > 0u && (i == 0u || offset != offsets[i - 1u])) { indices[offset - 1u] = i; }
}`;
const lod = `
struct Config { info: vec4u, levels: array<vec4f, 64> }
@group(0) @binding(0) var<storage, read> distances: array<f32>;
@group(0) @binding(1) var<storage, read_write> lods: array<u32>;
@group(0) @binding(2) var<uniform> cfg: Config;
@compute @workgroup_size(128) fn main(${grid}) {
    ${index}
    if (i >= cfg.info.x) { return; }
    var level = 0u;
    while (level < cfg.info.y && distances[i] >= cfg.levels[level/4u][level%4u]) { level++; }
    lods[i] = level;
}`;

/**
 * 创建常驻 WebGPU 批量裁剪执行器；所有缓冲区均为紧密 AoS，输入须为有限且合法的有序边界，输出每条一个 u32。
 * @param rec GPU 调度记录器。
 * @returns 包含 `testBoxes`、`testSpheres`、`visibleIndices` 和 `selectLOD` 方法的常驻裁剪执行器对象。
 */
export function createCullingGPU(rec: GPURecorder) {
    return {
        /**
         * 测试多条 AABB 在视图中的可见性，每条输入为 6 个 f32：`minXYZ`、`maxXYZ`。双眼传 `[leftEye, rightEye]`。
         * @param views 视图来源列表；立体裁剪时传 `[leftEye, rightEye]`。
         * @param bounds 只读边界存储缓冲区，每条 6 个 f32。
         * @param visibility 可见性输出存储缓冲区，每条 1 个 u32 掩码。
         * @param count 记录数量。
         */
        testBoxes(views: readonly FrustumSource[], bounds: GPUBuffer, visibility: GPUBuffer, count: number) {
            dispatchCulling(rec, 'testBoxes', cullingPlanes(views, true), bounds, visibility, count);
        },
        /**
         * 测试多个包围球在视图中的可见性，每条输入为 4 个 f32：`centerXYZ`、非负 `radius`。
         * @param views 视图来源列表；立体裁剪时传 `[leftEye, rightEye]`。
         * @param bounds 只读边界存储缓冲区，每条 4 个 f32。
         * @param visibility 可见性输出存储缓冲区，每条 1 个 u32 掩码。
         * @param count 记录数量。
         */
        testSpheres(views: readonly FrustumSource[], bounds: GPUBuffer, visibility: GPUBuffer, count: number) {
            dispatchCulling(rec, 'testSpheres', cullingPlanes(views, true), bounds, visibility, count);
        },
        /**
         * 稳定压缩出与 `viewMask` 有交集的索引到 `indices` 的有效前缀，并写全 `drawIndexedIndirect` 的五个参数。
         * `indirect` 需具备 `STORAGE | INDIRECT` 用途。
         * @param visibility 每条记录一个 u32 的可见性掩码输入缓冲区。
         * @param indices 输出索引缓冲区，不能与 `visibility` 相同。
         * @param indirect 间接绘制参数缓冲区，需独立且同时具备 `STORAGE` 与 `INDIRECT` 用途。
         * @param count 记录数量。
         * @param viewMask 参与筛选的视图位掩码，默认 `0xffffffff`。
         * @param indexCount 每个实例要绘制的索引数量，默认 0。
         * @param firstIndex 起始索引偏移，默认 0。
         * @param baseVertex 顶点编号基址，按 i32 位模式写入，默认 0。
         * @param firstInstance 起始实例编号，默认 0。
         */
        visibleIndices(visibility: GPUBuffer, indices: GPUBuffer, indirect: GPUBuffer, count: number,
            viewMask = 0xffffffff, indexCount = 0, firstIndex = 0, baseVertex = 0, firstInstance = 0) {
            checkPair(visibility, indices, count, 1);
            checkCullingUint(viewMask);
            checkStorage(indirect, 20);
            if (!(indirect.usage & 256) || indirect === visibility || indirect === indices) {
                throw new TypeError('需要独立的 INDIRECT | STORAGE 绘制缓冲区。');
            }
            const params = new Uint32Array(8);
            params.set(StereoCulling.indirectDraw(count, indexCount, firstIndex, baseVertex, firstInstance));
            const offsets = count ? prefix(rec, visibility, count, viewMask) : visibility;
            rec.dispatch({ key: 'culling.scatter', code: scatter, bindings: [offsets, indices, indirect], params,
                groups: groups(rec, Math.max(1, count)) });
        },
        /**
         * 按距离阈值选择细节级别：输入为 f32 距离，输出为 u32 级别，阈值在 f32 精度下须严格递增。
         * @param distances 每条记录一个 f32 的距离输入缓冲区。
         * @param lods 每条记录一个 u32 的细节级别输出缓冲区，不能与 `distances` 相同。
         * @param count 记录数量。
         * @param thresholds 严格递增的有限非负阈值数组，最多 255 个。
         */
        selectLOD(distances: GPUBuffer, lods: GPUBuffer, count: number, thresholds: ArrayLike<number>) {
            checkPair(distances, lods, count, 1);
            checkLOD(thresholds);
            const params = new Uint32Array(4 + 256);
            params[0] = count; params[1] = thresholds.length;
            const levels = new Float32Array(params.buffer, 16, thresholds.length);
            levels.set(thresholds);
            checkLOD(levels);
            if (count) rec.dispatch({ key: 'culling.lod', code: lod, bindings: [distances, lods], params, groups: groups(rec, count) });
        }
    };
}
