/// <reference types="@webgpu/types" preserve="true" />
import { checkStorage, type GPURecorder } from './gpu.js';

// 行向量矩阵的连续四行在 WGSL 中正好是转置矩阵的四列。
const lbs = `
    var sum = 0.0;
    var value = vec3f(0.0);
    for (var j = 0u; j < params.stride; j++) {
        let i = v * params.stride + j;
        let w = weights[i];
        if (w == 0.0) { continue; }
        let k = indices[i];
        if (!(w > 0.0) || k >= params.bones) { return p; }
        let b = 4u*k;
        value += w * (p.x*palette[b].xyz + p.y*palette[b+1u].xyz + p.z*palette[b+2u].xyz + palette[b+3u].xyz);
        sum += w;
    }
    if (sum == 0.0) { return p; }
    return value / sum;`;

const dqs = `
    var real = vec4f(0.0);
    var dual = vec4f(0.0);
    var anchor = vec4f(0.0);
    var seen = false;
    for (var j = 0u; j < params.stride; j++) {
        let i = v * params.stride + j;
        var w = weights[i];
        if (w == 0.0) { continue; }
        let k = indices[i];
        if (!(w > 0.0) || k >= params.bones) { return p; }
        var r = palette[2u*k];
        var d = palette[2u*k+1u];
        let m = abs(r);
        let scale = max(max(m.x,m.y), max(m.z,m.w));
        if (scale > 0.0 && all((bitcast<vec4u>(r) & vec4u(0x7f800000u)) != vec4u(0x7f800000u))) {
            r /= scale;
            let norm = length(r);
            r /= norm;
            d = (d / scale) / norm;
            d -= dot(d,r)*r;
        } else {
            r = vec4f(0,0,0,1);
            d = vec4f(0);
        }
        if (!seen) { anchor = r; seen = true; }
        if (dot(anchor,r) < 0.0) { w = -w; }
        real += w*r;
        dual += w*d;
    }
    let n = length(real);
    if (!(n > 0.0)) { return p; }
    real /= n;
    dual /= n;
    dual -= dot(dual,real)*real;
    let t = cross(real.xyz,p) + dual.xyz;
    return p + 2.0*(real.w*t + cross(real.xyz,t) - dual.w*real.xyz);`;

/**
 * 生成蒙皮 WGSL 计算着色器源码：读取位置、索引、权重与调色板，并写入变换后的 `xyz`。
 * @param body 嵌入 `transform` 辅助函数的蒙皮变换实现（LBS 或 DQS）。
 * @returns 完整的 WGSL 着色器源码字符串。
 */
function skinCode(body: string): string {
    return `@group(0) @binding(0) var<storage,read> positions: array<f32>;
@group(0) @binding(1) var<storage,read> indices: array<u32>;
@group(0) @binding(2) var<storage,read> weights: array<f32>;
@group(0) @binding(3) var<storage,read> palette: array<vec4f>;
@group(0) @binding(4) var<storage,read_write> output: array<f32>;
struct Params { count:u32, stride:u32, bones:u32, pitch:u32 }
@group(0) @binding(5) var<uniform> params: Params;
fn transform(v:u32, p:vec3f) -> vec3f {${body}
}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u) {
    let v = id.x + id.y * params.pitch;
    if (v >= params.count) { return; }
    let i = 3u*v;
    let result = transform(v,vec3f(positions[i],positions[i+1u],positions[i+2u]));
    output[i] = result.x;
    output[i+1u] = result.y;
    output[i+2u] = result.z;
}`;
}
const linear = skinCode(lbs), dual = skinCode(dqs);

// 每轮跳过两倍的祖先，读写不同缓冲，不依赖工作组间同步。
const jump = `@group(0) @binding(0) var<storage,read> matrices:array<mat4x4f>;
@group(0) @binding(1) var<storage,read> parents:array<i32>;
@group(0) @binding(2) var<storage,read_write> result:array<mat4x4f>;
@group(0) @binding(3) var<storage,read_write> nextParent:array<i32>;
@group(0) @binding(4) var<uniform> params:vec4u;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u) {
    let b = id.x + id.y*params.y;
    if (b >= params.x) { return; }
    let p = parents[b];
    if (p < 0 || u32(p) >= params.x) {
        result[b] = matrices[b];
        nextParent[b] = -1;
    } else {
        result[b] = matrices[p] * matrices[b];
        nextParent[b] = parents[p];
    }
}`;

const copyXYZ = `@group(0) @binding(0) var<storage,read> source:array<f32>;
@group(0) @binding(1) var<storage,read_write> result:array<f32>;
@group(0) @binding(2) var<uniform> params:vec4u;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u) {
    let v = id.x + id.y*params.y;
    if (v >= params.x) { return; }
    for (var j = 3u*v; j < 3u*v+3u; j++) { result[j] = source[j]; }
}`;

/**
 * 校验蒙皮维度参数为安全的无符号 32 位整数。
 * @param n 待校验的维度数值。
 */
function dimension(n: number): void {
    if (!Number.isSafeInteger(n) || n < 0 || n > 0xffffffff) throw new RangeError('蒙皮维度参数无效。');
}

/**
 * 创建常驻 WebGPU 蒙皮执行器；由外层命令批统一提交，不读回设备数据。
 * @param rec GPU 调度记录器。
 * @returns 包含 `linearBlend`、`dualQuaternion` 和 `composeHierarchy` 方法的常驻蒙皮执行器对象。
 */
export function createSkinningGPU(rec: GPURecorder) {
    /**
     * 计算一维记录在二维工作组网格上的调度尺寸，保证各维不超过设备上限。
     * @param n 待处理的记录数量。
     * @returns 工作组网格 `[x, y]`。
     */
    function grid(n: number): [number, number] {
        const max = rec.device.limits.maxComputeWorkgroupsPerDimension;
        const x = Math.min(max, Math.ceil(n/64));
        const y = Math.ceil(n/(64*x));
        if (y > max) throw new RangeError('蒙皮调度超出设备限制。');
        return [x,y];
    }
    /**
     * 调度一次常驻 GPU 蒙皮或拷贝计算：校验维度、缓冲区大小及别名冲突后录制调度。
     * @param positions 只读顶点位置存储缓冲区，每顶点 3 个 f32。
     * @param indices 只读骨骼索引存储缓冲区，每顶点 `stride` 个 u32。
     * @param weights 只读权重存储缓冲区，每顶点 `stride` 个 f32。
     * @param palette 只读骨骼调色板存储缓冲区。
     * @param output 只写输出存储缓冲区，不能与任一输入相同。
     * @param count 顶点数量。
     * @param stride 每顶点影响项数量（步长）。
     * @param bones 调色板中的骨骼数量。
     * @param dqs 是否使用对偶四元数蒙皮；否则使用线性混合蒙皮。
     */
    function skin(positions: GPUBuffer, indices: GPUBuffer, weights: GPUBuffer, palette: GPUBuffer,
        output: GPUBuffer, count: number, stride: number, bones: number, dqs: boolean) {
        dimension(count); dimension(stride); dimension(bones); dimension(count*stride); dimension(count*3);
        if (!count) return;
        if ([positions,indices,weights,palette].includes(output)) throw new RangeError('输出不得与蒙皮输入共用缓冲区。');
        checkStorage(positions, count*12); checkStorage(output, count*12);
        const groups = grid(count), pitch = groups[0]*64;
        if (!stride || !bones) {
            rec.dispatch({ key: 'skinning.copyXYZ', code: copyXYZ, bindings: [positions,output], groups,
                params: new Uint32Array([count,pitch,0,0]) });
            return;
        }
        checkStorage(indices, count*stride*4); checkStorage(weights, count*stride*4);
        checkStorage(palette, bones*(dqs ? 32 : 64));
        rec.dispatch({ key: dqs ? 'skinning.dualQuaternion' : 'skinning.linearBlend', code: dqs ? dual : linear,
            bindings: [positions, indices, weights, palette, output], groups,
            params: new Uint32Array([count,stride,bones,pitch]) });
    }
    return {
        /**
         * 常驻线性混合蒙皮（LBS）。位置/输出为 `xyz` f32，索引 u32，非负有限权重 f32，行主序矩阵每骨骼 16 个 f32。
         * 索引与权重每顶点 `influences` 项。零权重跳过索引；设备端发现越界索引则保留该顶点。输出须独立。
         * @param positions 只读顶点位置存储缓冲区，每顶点 3 个 f32。
         * @param indices 只读骨骼索引存储缓冲区，每顶点 `influences` 个 u32。
         * @param weights 只读权重存储缓冲区，每顶点 `influences` 个 f32。
         * @param palette 只读骨骼矩阵调色板存储缓冲区，每骨骼 16 个 f32。
         * @param output 只写蒙皮结果存储缓冲区，不能与任一输入相同。
         * @param vertexCount 顶点数量。
         * @param influences 每顶点影响项数量。
         * @param boneCount 骨骼数量。
         */
        linearBlend(positions: GPUBuffer, indices: GPUBuffer, weights: GPUBuffer, palette: GPUBuffer,
            output: GPUBuffer, vertexCount: number, influences: number, boneCount: number): void {
            skin(positions,indices,weights,palette,output,vertexCount,influences,boneCount,false);
        },
        /**
         * 常驻对偶四元数蒙皮（DQS）。布局与 `linearBlend` 相同，但每骨骼为实部 `xyzw` + 对偶部 `xyzw` 共 8 个 f32，可未归一化。
         * @param positions 只读顶点位置存储缓冲区，每顶点 3 个 f32。
         * @param indices 只读骨骼索引存储缓冲区，每顶点 `influences` 个 u32。
         * @param weights 只读权重存储缓冲区，每顶点 `influences` 个 f32。
         * @param palette 只读对偶四元数调色板存储缓冲区，每骨骼 8 个 f32。
         * @param output 只写蒙皮结果存储缓冲区，不能与任一输入相同。
         * @param vertexCount 顶点数量。
         * @param influences 每顶点影响项数量。
         * @param boneCount 骨骼数量。
         */
        dualQuaternion(positions: GPUBuffer, indices: GPUBuffer, weights: GPUBuffer, palette: GPUBuffer,
            output: GPUBuffer, vertexCount: number, influences: number, boneCount: number): void {
            skin(positions,indices,weights,palette,output,vertexCount,influences,boneCount,true);
        },
        /**
         * 在命令批内按 `local × parentWorld` 合并层级。输入/输出为 16 个 f32 一组的矩阵，输出须独立；
         * 父编号为 i32，根为 -1。调用方保证设备端父表为无环森林；无 CPU 回读，非法外部父编号视为根。
         * @param local 只读局部矩阵存储缓冲区，每骨骼 16 个 f32。
         * @param parents 只读父编号存储缓冲区，每骨骼 1 个 i32，根为 -1。
         * @param output 只写组合结果存储缓冲区，不能与 `local` 或 `parents` 相同。
         * @param boneCount 骨骼数量。
         */
        composeHierarchy(local: GPUBuffer, parents: GPUBuffer, output: GPUBuffer, boneCount: number): void {
            dimension(boneCount);
            if (!boneCount) return;
            if (output === local || output === parents) throw new RangeError('输出不得与层级输入共用缓冲区。');
            const bytes = boneCount*64;
            checkStorage(local,bytes); checkStorage(parents,boneCount*4); checkStorage(output,bytes);
            const groups = grid(boneCount), params = new Uint32Array([boneCount,groups[0]*64,0,0]);
            const steps = Math.max(1,Math.ceil(Math.log2(boneCount)));
            const scratch = steps > 1 ? rec.temporary(bytes) : output;
            const ids = [rec.temporary(boneCount*4), steps > 1 ? rec.temporary(boneCount*4) : parents];
            let transforms = local, links = parents;
            for (let i = 0; i < steps; i++) {
                const next = (steps-i)%2 ? output : scratch, nextIds = ids[i%2];
                rec.dispatch({ key: 'skinning.composeHierarchy', code: jump,
                    bindings: [transforms,links,next,nextIds], params, groups });
                transforms = next;
                links = nextIds;
            }
        },
    };
}
