/// <reference types="@webgpu/types" preserve="true" />
import { Matrix } from '../matrix.js';
import type { XRDepthMap } from '../xr/depth.js';
import { matrixFromXR } from '../xr/tracking.js';
import type { EyeView } from '../xr/view.js';
import { checkStorage, type GPURecorder } from './gpu.js';

/** GPU 深度图：行跨度以元素计；uint16 从低半字开始打包，末尾补齐至 4 字节。 */
export interface XRGPUDepthMap extends Omit<XRDepthMap, 'data'> {
    /** 深度原始数据的 GPU 缓冲；元素按 `format` 解释，数据从字节偏移 0 开始。 */
    readonly data: GPUBuffer;
    /** 深度数据格式：16 位无符号整数或 32 位浮点。 */
    readonly format: 'uint16' | 'float32';
}

// 一维点云映射到二维 dispatch，避免 4K 帧超过每维工作组上限。
/**
 * 将一维工作组数量映射为二维 dispatch 网格，避免超过每维工作组上限。
 * @param count 需要覆盖的一维调用总数（元素或顶点数）。
 * @returns `[x, y]` 二维工作组数；每工作组处理 128 个调用，每维上限为 32768。
 */
function groups(count: number): [number, number] {
    const n = Math.ceil(count / 128);
    const x = Math.min(n, 32768);
    return [x, Math.ceil(n / x)];
}
const entry = `@compute @workgroup_size(128)
fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) grid: vec3u) {
    let i = id.x + id.y * grid.x * 128u;`;
const finite = `
fn finite(x: f32) -> bool { return (bitcast<u32>(x) & 0x7f800000u) != 0x7f800000u; }
fn validPoint(v: vec3f) -> bool { return finite(v.x) && finite(v.y) && finite(v.z); }
`;

// 矩阵按本库的行主序写入；WGSL 以列向量乘法解释相同的内存布局。
const reconstruct = `
struct Source {
    width: u32, height: u32, stride: u32, kind: u32,
    scale: f32, invalid: f32, packed: u32, symmetric: u32,
    inverseProjection: mat4x4f, toWorld: mat4x4f, inverseUV: mat4x4f,
}
@group(0) @binding(0) var<storage, read> raw: array<u32>;
fn worldPoint(i: u32) -> vec3f {
    let nanBits: u32 = 0x7fc00000u;
    let missing = vec3f(bitcast<f32>(nanBits));
    let xy = vec2u(i % p.src.width, i / p.src.width);
    let index = xy.y * p.src.stride + xy.x;
    var value: f32;
    if (p.src.packed != 0u) {
        value = f32((raw[index >> 1u] >> ((index & 1u) * 16u)) & 65535u);
    } else {
        value = bitcast<f32>(raw[index]);
    }
    let device = p.src.kind == 0u;
    if (!finite(value) || value == p.src.invalid) { return missing; }
    let d = value * p.src.scale;
    if (!finite(d) || select(d <= 0.0, d < 0.0 || d > 1.0, device)) { return missing; }
    let uv = (vec2f(xy) + 0.5) / vec2f(f32(p.src.width), f32(p.src.height));
    let h = p.src.inverseUV * vec4f(uv, 0.0, 1.0);
    if (h.w == 0.0 || !finite(h.w)) { return missing; }
    let ab = h.xy / h.w * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0);
    let z = select(0.5, d, device);
    let v = p.src.inverseProjection * vec4f(ab, select(z, 2.0 * z - 1.0, p.src.symmetric != 0u), 1.0);
    if (!finite(v.w) || v.w <= 0.0 || (!device && v.z >= 0.0)) { return missing; }
    var factor = 1.0 / v.w;
    if (!device) {
        var divisor = -v.z;
        if (p.src.kind == 2u) { divisor = length(v.xyz); }
        factor = d / divisor;
    }
    return (p.src.toWorld * vec4f(v.xyz * factor, 1.0)).xyz;
}
`;
const pointCloud = finite + reconstruct + `
struct Params { src: Source }
@group(0) @binding(1) var<storage, read_write> xyz: array<f32>;
@group(0) @binding(2) var<uniform> p: Params;
${entry}
    if (i >= p.src.width * p.src.height) { return; }
    let v = worldPoint(i);
    xyz[3u*i] = v.x;
    xyz[3u*i+1u] = v.y;
    xyz[3u*i+2u] = v.z;
}`;

const projection = `
struct TargetEye {
    width: u32, height: u32, count: u32, reversed: u32,
    symmetric: u32, epsilon: f32, unused: vec2u,
    vp: mat4x4f,
}
struct Sample { index: u32, depth: f32 }
fn project(v: vec3f) -> Sample {
    let miss = Sample(0u, -1.0);
    if (!validPoint(v)) { return miss; }
    let h = p.dst.vp * vec4f(v, 1.0);
    if (h.w <= 0.0 || !finite(h.w)) { return miss; }
    let ndc = h.xyz / h.w;
    let uv = ndc.xy * vec2f(0.5, -0.5) + 0.5;
    let d = select(ndc.z, ndc.z * 0.5 + 0.5, p.dst.symmetric != 0u);
    if (!validPoint(ndc) || any(uv < vec2f(0.0)) || any(uv >= vec2f(1.0)) || d < 0.0 || d > 1.0) { return miss; }
    let pixel = vec2u(uv * vec2f(f32(p.dst.width), f32(p.dst.height)));
    return Sample(pixel.y * p.dst.width + pixel.x, d);
}
`;
const loadXYZ = `
@group(0) @binding(0) var<storage, read> xyz: array<f32>;
fn worldPoint(i: u32) -> vec3f { return vec3f(xyz[i*3u], xyz[i*3u+1u], xyz[i*3u+2u]); }
`;

// 非负设备深度的 f32 位模式可直接作有符号整数比较。±NaN 作相反方向的哨兵，
// 保留合法的 0 和 1；原子结果本身即目标深度，无需额外解析或回读。
const clear = `
struct Params { count: u32, empty: u32, unused: vec2u }
@group(0) @binding(0) var<storage, read_write> dst: array<u32>;
@group(0) @binding(1) var<uniform> p: Params;
${entry}
    if (i < p.count) { dst[i] = p.empty; }
}`;
/**
 * 生成点云投影或跨眼深度重投影所用的 WGSL 着色器源码。
 * @param crossEye 为 `true` 时从源深度图重建世界点，否则读取预计算的 XYZ 点云。
 * @returns 拼接完成的 WGSL 着色器源码字符串。
 */
function splat(crossEye: boolean) {
    return finite + (crossEye ? reconstruct : loadXYZ) + projection + `
struct Params { dst: TargetEye, ${crossEye ? 'src: Source,' : ''} }
@group(0) @binding(1) var<storage, read_write> depth: array<atomic<i32>>;
@group(0) @binding(2) var<uniform> p: Params;
${entry}
    if (i >= p.dst.count) { return; }
    let s = project(worldPoint(i));
    if (s.depth < 0.0) { return; }
    let bits = bitcast<i32>(s.depth) & 0x7fffffff;
    if (p.dst.reversed != 0u) { atomicMax(&depth[s.index], bits); }
    else { atomicMin(&depth[s.index], bits); }
}`;
}
const projectCloud = splat(false), reproject = splat(true);
const occlusion = finite + loadXYZ + projection + `
struct Params { dst: TargetEye }
@group(0) @binding(1) var<storage, read> depth: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<u32>;
@group(0) @binding(3) var<uniform> p: Params;
${entry}
    if (i >= p.dst.count) { return; }
    let s = project(worldPoint(i));
    var blocked = false;
    if (s.depth >= 0.0) {
        let d = depth[s.index];
        if (finite(d) && d >= 0.0 && d <= 1.0) {
            let delta = s.depth - d;
            blocked = select(delta, -delta, p.dst.reversed != 0u) > p.dst.epsilon;
        }
    }
    result[i] = select(0u, 1u, blocked);
}`;

/**
 * 校验目标深度图尺寸并计算像素总数。
 * @param width 深度图宽度（像素），须为正整数。
 * @param height 深度图高度（像素），须为正整数。
 * @returns `width * height`，且保证不超过 `0x3fffffff`。
 */
function pixels(width: number, height: number) {
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1 || width * height > 0x3fffffff) {
        throw new RangeError('无效的 GPU 深度图尺寸。');
    }
    return width * height;
}
/**
 * 校验输出与输入使用不同的 GPU 缓冲对象，避免原地读写冲突。
 * @param output 写入目标缓冲。
 * @param input 读取输入缓冲。
 */
function distinct(output: GPUBuffer, input: GPUBuffer) {
    if (output === input) throw new RangeError('XR 输出不能与输入使用同一 GPUBuffer。');
}
/**
 * 校验 GPU 点云数量及输入缓冲的 STORAGE 容量。
 * @param points 存放紧密 f32 XYZ 的 GPU 缓冲。
 * @param count 顶点数，允许为 `0`；非零时缓冲须至少容纳 `count * 12` 字节。
 */
function checkPoints(points: GPUBuffer, count: number) {
    if (!Number.isInteger(count) || count < 0 || count > 0x15555555) throw new RangeError('无效的 GPU 点云数量。');
    if (count) checkStorage(points, count * 12);
}
/**
 * 校验源眼和 GPU 深度图，并将 WGSL `Source` 参数打包为 32 位字数组。
 * @param eye 提供投影、逆投影、变换与深度范围约定的源眼视图。
 * @param map GPU 深度图描述；仅读取元数据，不修改深度缓冲内容。
 * @returns 56 个 32 位字（浮点数按其位模式写入），布局与 WGSL `Source` 结构对应。
 */
function source(eye: EyeView, map: XRGPUDepthMap) {
    const { width, height, stride = width, kind, rawValueToMeters: scale = 1, invalidValue, format } = map;
    pixels(width, height);
    const length = (height - 1) * stride + width;
    if (!Number.isInteger(stride) || stride < width || stride > 0xffffffff || length > 0x7fffffff ||
        (format !== 'uint16' && format !== 'float32')) throw new RangeError('无效的 GPU 深度格式或行跨度。');
    if (kind !== 'device' && kind !== 'axial' && kind !== 'range') throw new RangeError('未知深度单位。');
    if (!(Math.fround(scale) > 0) || !Number.isFinite(Math.fround(scale)) || (kind === 'device' && scale !== 1)) {
        throw new RangeError('无效深度缩放。');
    }
    if (kind !== 'device' && eye.projection.m44 !== 0) throw new RangeError('传感器深度需要透视投影。');
    checkStorage(map.data, (format === 'uint16' ? Math.ceil(length / 2) : length) * 4);
    const p = new Uint32Array(56), f = new Float32Array(p.buffer);
    p.set([width, height, stride, kind === 'device' ? 0 : kind === 'axial' ? 1 : 2]);
    f[4] = scale;
    // JS 的严格相等：不可表示的哨兵不应因舍入而意外屏蔽有效值。
    f[5] = invalidValue !== undefined && Math.fround(invalidValue) === invalidValue ? invalidValue : NaN;
    p[6] = Number(format === 'uint16');
    p[7] = Number(eye.viewport.depthRange === 'negative-one-to-one');
    f.set(eye.inverseProjection.values, 8);
    f.set(eye.transform.values, 24);
    if (map.normDepthBufferFromNormView) {
        const inverse = new Matrix();
        if (!Matrix.tryInvert(matrixFromXR(map.normDepthBufferFromNormView.matrix), inverse, 0)) {
            throw new RangeError('深度纹理变换不可逆。');
        }
        f.set(inverse.values, 40);
    } else f[40] = f[45] = f[50] = f[55] = 1;
    return p;
}
/**
 * 将目标眼、投影参数与可选源深度参数打包为 WGSL 统一缓冲区数据。
 * @param eye 提供投影矩阵、逆 Z 方向及深度范围约定的目标眼视图。
 * @param width 目标深度图宽度（像素）。
 * @param height 目标深度图高度（像素）。
 * @param count 输入点云或待处理元素数量。
 * @param epsilon 遮挡检测容差，缺省为 `0`。
 * @param src 可选的 `source` 参数字；提供时附加在目标参数之后供跨眼重投影使用。
 * @returns 24 个 32 位字；提供 `src` 时为附带源参数的 80 个 32 位字。
 */
function target(eye: EyeView, width: number, height: number, count: number, epsilon = 0, src?: Uint32Array) {
    const p = new Uint32Array(src ? 80 : 24), f = new Float32Array(p.buffer);
    p.set([width, height, count, Number(eye.viewport.reverseZ), Number(eye.viewport.depthRange === 'negative-one-to-one')]);
    f[5] = epsilon;
    f.set(eye.viewProjection.values, 8);
    if (src) p.set(src, 24);
    return p;
}

/**
 * 创建不回读的 XR GPU 算子集合。所有 `GPUBuffer` 均从字节 0 开始，并具有 STORAGE 用途。
 * @param rec GPU 分发记录器，用于提交 WGSL 管线、绑定和统一参数。
 * @returns 包含 `depthToPointCloud`、`projectPointCloud`、`reprojectDepth` 和 `occlusionTest` 四个算子的对象。
 */
export function createXRGPU(rec: GPURecorder) {
    /**
     * 清空目标深度图，并在点数非零时分发点云投影或跨眼深度重投影。
     * @param eye 接收投影的目标眼视图。
     * @param input 输入点云或将从中重建世界点的源深度 GPU 缓冲。
     * @param count 输入点数；为 `0` 时仅执行清空。
     * @param output 接收 f32 设备深度的输出 GPU 缓冲。
     * @param width 目标深度图宽度（像素）。
     * @param height 目标深度图高度（像素）。
     * @param src 可选的源深度参数字；提供时采用直接重投影着色器。
     */
    function rasterize(eye: EyeView, input: GPUBuffer, count: number, output: GPUBuffer, width: number, height: number, src?: Uint32Array) {
        const size = pixels(width, height);
        distinct(output, input);
        checkStorage(output, size * 4);
        rec.dispatch({ key: 'xr.clear', code: clear, groups: groups(size), bindings: [output],
            params: new Uint32Array([size, eye.viewport.reverseZ ? 0xffc00000 : 0x7fc00000, 0, 0]) });
        if (!count) return;
        rec.dispatch({ key: src ? 'xr.reproject' : 'xr.project', code: src ? reproject : projectCloud,
            groups: groups(count), bindings: [input, output], params: target(eye, width, height, count, 0, src) });
    }
    return {
        /**
         * 深度图反投影为紧密世界坐标 XYZ（f32）；每个无效点输出三个 `NaN`。
         * @param eye 提供深度重建所需投影、逆投影与变换的源眼视图。
         * @param map GPU 深度图描述，数据位于 `data` 缓冲中且格式、缩放与行跨度有效。
         * @param output 接收紧密 f32 世界 XYZ 的 STORAGE 输出缓冲，不能与 `map.data` 为同一对象。
         */
        depthToPointCloud(eye: EyeView, map: XRGPUDepthMap, output: GPUBuffer): void {
            const params = source(eye, map), count = map.width * map.height;
            distinct(output, map.data);
            checkPoints(output, count);
            rec.dispatch({ key: 'xr.depth', code: pointCloud, groups: groups(count), bindings: [map.data, output], params });
        },
        /**
         * 投影 `count` 个紧密 f32 XYZ，按目标眼的 Z 方向原子保留最近设备深度（f32），空洞填 `NaN`。
         * @param eye 提供目标投影与视口深度约定的目标眼视图。
         * @param points 输入紧密 f32 XYZ 点云的 STORAGE 缓冲。
         * @param count 待投影顶点数，允许为 `0`。
         * @param output 接收 f32 设备深度的 STORAGE 输出缓冲，不能与 `points` 为同一对象。
         * @param width 目标深度图宽度（像素），缺省为 `eye.viewport.width`。
         * @param height 目标深度图高度（像素），缺省为 `eye.viewport.height`。
         */
        projectPointCloud(eye: EyeView, points: GPUBuffer, count: number, output: GPUBuffer,
            width = eye.viewport.width, height = eye.viewport.height): void {
            checkPoints(points, count);
            rasterize(eye, points, count, output, width, height);
        },
        /**
         * 从源眼深度直接重投影到目标眼 f32 设备深度图，不分配中间点云。
         * @param from 提供源深度图及源投影参数的源眼视图。
         * @param to 接收重投影结果的目标眼视图。
         * @param map 源眼的 GPU 深度图。
         * @param output 接收目标眼 f32 设备深度的 STORAGE 输出缓冲，不能与 `map.data` 为同一对象。
         * @param width 目标深度图宽度（像素），缺省为 `to.viewport.width`。
         * @param height 目标深度图高度（像素），缺省为 `to.viewport.height`。
         */
        reprojectDepth(from: EyeView, to: EyeView, map: XRGPUDepthMap, output: GPUBuffer,
            width = to.viewport.width, height = to.viewport.height): void {
            const params = source(from, map);
            rasterize(to, map.data, map.width * map.height, output, width, height, params);
        },
        /**
         * 用设备深度图（f32）检测世界 XYZ；遮挡写 u32 `1`，无效、视锥外或未遮挡写 `0`。
         * @param eye 提供检测投影与视口深度约定的目标眼视图。
         * @param points 输入紧密 f32 XYZ 点云的 STORAGE 缓冲。
         * @param count 待检测顶点数，允许为 `0`。
         * @param depth 目标眼 f32 设备深度图的 STORAGE 缓冲，长度为 `width * height`。
         * @param result 接收 u32 遮挡掩码的 STORAGE 输出缓冲，不能与 `points` 或 `depth` 为同一对象。
         * @param width 目标深度图宽度（像素），缺省为 `eye.viewport.width`。
         * @param height 目标深度图高度（像素），缺省为 `eye.viewport.height`。
         * @param epsilon 设备 Z 遮挡容差，须为有限非负数，缺省为 `1e-5`。
         */
        occlusionTest(eye: EyeView, points: GPUBuffer, count: number, depth: GPUBuffer, result: GPUBuffer,
            width = eye.viewport.width, height = eye.viewport.height, epsilon = 1e-5): void {
            checkPoints(points, count);
            checkStorage(depth, pixels(width, height) * 4);
            distinct(result, points);
            distinct(result, depth);
            if (!(epsilon >= 0) || !Number.isFinite(Math.fround(epsilon))) throw new RangeError('无效遮挡容差。');
            if (!count) return;
            checkStorage(result, 4 * count);
            rec.dispatch({ key: 'xr.occlusion', code: occlusion, groups: groups(count), bindings: [points, depth, result],
                params: target(eye, width, height, count, epsilon) });
        }
    };
}
