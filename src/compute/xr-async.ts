import { depthToPointCloud, projectXRPointCloud, reprojectXRDepthMap, xrOcclusionTest, type XRDepthMap } from '../xr/depth.js';
import type { EyeView } from '../xr/view.js';
import { canGPU, runGPU } from './runtime.js';

/**
 * 校验 CPU 深度图的尺寸、行步长和有效输入长度，并计算像素总数。
 * @param map 待处理的深度图；仅读取其尺寸、行步长和数据长度。
 * @returns 包含 `count`（像素总数 `width * height`）和 `length`（按步长计算的有效元素数）的对象；GPU 为奇数 `u16` 补上的半字不计入有效输入。
 */
function depthLayout(map: XRDepthMap) {
    const { width, height, stride = width, data } = map;
    const count = width * height, length = (height - 1) * stride + width;
    // GPU 为奇数 u16 补上的半字不算有效输入。
    if (![width, height, stride, count * 3, length].every(Number.isSafeInteger) || width < 1 || height < 1 ||
        stride < width || length > data.length) throw new RangeError('无效深度图或点云缓冲区。');
    return {
        /** 有效像素总数 `width * height`。 */
        count,
        /** 按行步长计算的有效输入元素数，不含 GPU 行尾补齐。 */
        length
    };
}

/**
 * 异步反投影深度图；`Uint16Array` 或 `Float32Array` 原始深度可交给 GPU，双精度输出保留 CPU 计算精度。
 * @param eye 提供深度重建所需投影与变换的源眼视图。
 * @param map CPU 深度图；数据为 `Uint16Array` 或 `Float32Array` 且无需双精度输出时才尝试 GPU。
 * @param output 可选的输出点云数组，长度至少为 `map.width * map.height * 3`；缺省新建 `Float32Array`，传入 `Float64Array` 时强制走 CPU。
 * @returns 解析为写入世界坐标 XYZ 的点云数组；提供 `output` 时为该实例，否则为新建的 `Float32Array`。GPU 不可用或失败时回退到 CPU。
 */
export async function depthToPointCloudAsync(eye: EyeView, map: XRDepthMap,
    output?: Float32Array | Float64Array): Promise<Float32Array | Float64Array> {
    const { data } = map, { count, length } = depthLayout(map);
    if (output && (!(output instanceof Float32Array || output instanceof Float64Array) || output.length < count * 3)) {
        throw new RangeError('无效深度图或点云缓冲区。');
    }
    if ((data instanceof Float32Array || data instanceof Uint16Array) && (!output || output instanceof Float32Array) &&
        canGPU('depthToPointCloud', count)) {
        const { createXRGPU } = await import('./xr-gpu.js');
        const out = output ?? new Float32Array(count * 3);
        const format = data instanceof Uint16Array ? 'uint16' : 'float32';
        const ok = await runGPU('depthToPointCloud', count, [data.subarray(0, length)], out.subarray(0, count * 3),
            (rec, [input], dst) => createXRGPU(rec).depthToPointCloud(eye, {
                ...map, data: input, format
            }, dst));
        if (ok) return out;
        output = out;
    }
    return depthToPointCloud(eye, map, output);
}

/**
 * 异步投影紧密世界 XYZ 点云并返回目标眼设备深度图；GPU 不可用或输入为 `Float64Array` 时使用 CPU。
 * @param eye 提供目标投影和视口深度约定的目标眼视图。
 * @param points 紧密排列的世界坐标 XYZ 点云，长度为 3 的倍数。
 * @param width 目标深度图宽度（像素），缺省为 `eye.viewport.width`。
 * @param height 目标深度图高度（像素），缺省为 `eye.viewport.height`。
 * @param output 可选的 `Float32Array` 输出缓冲区，长度至少为 `width * height`；缺省新建，已有内容会被覆盖。
 * @returns 解析为长度 `width * height` 的目标眼设备深度 `Float32Array`；提供 `output` 时写回并解析为该实例，否则新建。GPU 不可用或失败时回退到 CPU。
 */
export async function projectXRPointCloudAsync(eye: EyeView, points: Float32Array | Float64Array,
    width = eye.viewport.width, height = eye.viewport.height, output?: Float32Array): Promise<Float32Array> {
    const size = width * height, count = points.length / 3;
    if (![width, height, size, count].every(Number.isSafeInteger) || width < 1 || height < 1 ||
        (output && output.length < size)) throw new RangeError('点云或输出尺寸无效。');
    if (points instanceof Float32Array && canGPU('projectXRPointCloud', count)) {
        const { createXRGPU } = await import('./xr-gpu.js');
        const out = output ?? new Float32Array(size);
        const ok = await runGPU('projectXRPointCloud', count, [points], out.subarray(0, size),
            (rec, [input], dst) => createXRGPU(rec).projectPointCloud(eye, input, count, dst, width, height));
        if (ok) return out;
        output = out;
    }
    return projectXRPointCloud(eye, points, width, height, output);
}

/**
 * 异步跨眼或跨帧重投影；GPU 直接输出目标设备深度，不分配中间点云，不能加速时保留 CPU 精度。
 * @param from 提供原始深度图的源眼视图。
 * @param to 接收设备深度结果的目标眼视图。
 * @param map 源眼 CPU 深度图；数据为 `Uint16Array` 或 `Float32Array` 时尝试 GPU。
 * @param width 目标深度图宽度（像素），缺省为 `to.viewport.width`。
 * @param height 目标深度图高度（像素），缺省为 `to.viewport.height`。
 * @param output 可选的 `Float32Array` 输出缓冲区，长度至少为 `width * height`；缺省新建，已有内容会被覆盖。
 * @returns 解析为长度为 `width * height` 的目标眼设备深度 `Float32Array`；提供 `output` 时为该实例，否则新建。GPU 不可用或失败时回退到 CPU。
 */
export async function reprojectXRDepthMapAsync(from: EyeView, to: EyeView, map: XRDepthMap,
    width = to.viewport.width, height = to.viewport.height, output?: Float32Array): Promise<Float32Array> {
    const { data } = map, { count, length } = depthLayout(map);
    const size = width * height;
    if (![width, height, size].every(Number.isSafeInteger) || width < 1 || height < 1 ||
        (output && (!(output instanceof Float32Array) || output.length < size))) throw new RangeError('目标深度尺寸或缓冲区无效。');
    const out = output ?? new Float32Array(size);
    const operation = 'reprojectXRDepthMap';
    if ((data instanceof Uint16Array || data instanceof Float32Array) && canGPU(operation, count)) {
        const { createXRGPU } = await import('./xr-gpu.js');
        const format = data instanceof Uint16Array ? 'uint16' : 'float32';
        if (await runGPU(operation, count, [data.subarray(0, length)], out.subarray(0, size),
            (rec, [input], dst) => createXRGPU(rec).reprojectDepth(from, to, { ...map, data: input, format }, dst, width, height))) return out;
    }
    return reprojectXRDepthMap(from, to, map, width, height, out);
}

/**
 * 设备深度遮挡掩码的异步入口；每个世界 XYZ 点写一个 `u32`，输入为 `Float64Array` 时走 CPU。
 * @param eye 提供检测投影与视口深度约定的目标眼视图。
 * @param points 紧密排列的世界坐标 XYZ 点云；`Float32Array` 才尝试 GPU，`Float64Array` 强制走 CPU。
 * @param depth 目标眼设备深度图，长度至少为 `width * height` 的 `Float32Array`。
 * @param width 目标深度图宽度（像素），缺省为 `eye.viewport.width`。
 * @param height 目标深度图高度（像素），缺省为 `eye.viewport.height`。
 * @param epsilon 设备 Z 遮挡容差，须为有限非负数，缺省为 `1e-5`。
 * @param output 可选的 `Uint32Array` 掩码缓冲区，长度至少为点数（`points.length / 3`）；缺省新建。
 * @returns 解析为每个点对应一个 `u32` 的遮挡掩码：`1` 表示遮挡，`0` 表示无效点、视锥外、空洞或未遮挡；提供 `output` 时为该实例，否则新建。GPU 不可用、失败或参数不满足 GPU 路径要求时回退到 CPU。
 */
export async function xrOcclusionTestAsync(eye: EyeView, points: Float32Array | Float64Array, depth: Float32Array,
    width = eye.viewport.width, height = eye.viewport.height, epsilon = 1e-5, output?: Uint32Array): Promise<Uint32Array> {
    const size = width * height, count = points.length / 3;
    if (!(points instanceof Float32Array) || !(depth instanceof Float32Array) || (output && !(output instanceof Uint32Array)) ||
        ![width, height, size, count].every(Number.isSafeInteger) || width < 1 || height < 1 || depth.length < size ||
        (output && output.length < count) || !(epsilon >= 0) || !Number.isFinite(Math.fround(epsilon))) {
        return xrOcclusionTest(eye, points, depth, width, height, epsilon, output);
    }
    const out = output ?? new Uint32Array(count), operation = 'xr.occlusionTest';
    if (canGPU(operation, count)) {
        const { createXRGPU } = await import('./xr-gpu.js');
        if (await runGPU(operation, count, [points, depth.subarray(0, size)], out.subarray(0, count),
            (rec, [xyz, image], dst) => createXRGPU(rec).occlusionTest(eye, xyz, count, image, dst, width, height, epsilon))) return out;
    }
    return xrOcclusionTest(eye, points, depth, width, height, epsilon, out);
}
