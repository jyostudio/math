import { type XRDepthMap } from '../xr/depth.js';
import type { EyeView } from '../xr/view.js';
/**
 * 异步反投影深度图；`Uint16Array` 或 `Float32Array` 原始深度可交给 GPU，双精度输出保留 CPU 计算精度。
 * @param eye 提供深度重建所需投影与变换的源眼视图。
 * @param map CPU 深度图；数据为 `Uint16Array` 或 `Float32Array` 且无需双精度输出时才尝试 GPU。
 * @param output 可选的输出点云数组，长度至少为 `map.width * map.height * 3`；缺省新建 `Float32Array`，传入 `Float64Array` 时强制走 CPU。
 * @returns 解析为写入世界坐标 XYZ 的点云数组；提供 `output` 时为该实例，否则为新建的 `Float32Array`。GPU 不可用或失败时回退到 CPU。
 */
export declare function depthToPointCloudAsync(eye: EyeView, map: XRDepthMap, output?: Float32Array | Float64Array): Promise<Float32Array | Float64Array>;
/**
 * 异步投影紧密世界 XYZ 点云并返回目标眼设备深度图；GPU 不可用或输入为 `Float64Array` 时使用 CPU。
 * @param eye 提供目标投影和视口深度约定的目标眼视图。
 * @param points 紧密排列的世界坐标 XYZ 点云，长度为 3 的倍数。
 * @param width 目标深度图宽度（像素），缺省为 `eye.viewport.width`。
 * @param height 目标深度图高度（像素），缺省为 `eye.viewport.height`。
 * @param output 可选的 `Float32Array` 输出缓冲区，长度至少为 `width * height`；缺省新建，已有内容会被覆盖。
 * @returns 解析为长度 `width * height` 的目标眼设备深度 `Float32Array`；提供 `output` 时写回并解析为该实例，否则新建。GPU 不可用或失败时回退到 CPU。
 */
export declare function projectXRPointCloudAsync(eye: EyeView, points: Float32Array | Float64Array, width?: number, height?: number, output?: Float32Array): Promise<Float32Array>;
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
export declare function reprojectXRDepthMapAsync(from: EyeView, to: EyeView, map: XRDepthMap, width?: number, height?: number, output?: Float32Array): Promise<Float32Array>;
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
export declare function xrOcclusionTestAsync(eye: EyeView, points: Float32Array | Float64Array, depth: Float32Array, width?: number, height?: number, epsilon?: number, output?: Uint32Array): Promise<Uint32Array>;
