/// <reference types="@webgpu/types" preserve="true" />
import type { XRDepthMap } from '../xr/depth.js';
import type { EyeView } from '../xr/view.js';
import { type GPURecorder } from './gpu.js';
/** GPU 深度图：行跨度以元素计；uint16 从低半字开始打包，末尾补齐至 4 字节。 */
export interface XRGPUDepthMap extends Omit<XRDepthMap, 'data'> {
    /** 深度原始数据的 GPU 缓冲；元素按 `format` 解释，数据从字节偏移 0 开始。 */
    readonly data: GPUBuffer;
    /** 深度数据格式：16 位无符号整数或 32 位浮点。 */
    readonly format: 'uint16' | 'float32';
}
/**
 * 创建不回读的 XR GPU 算子集合。所有 `GPUBuffer` 均从字节 0 开始，并具有 STORAGE 用途。
 * @param rec GPU 分发记录器，用于提交 WGSL 管线、绑定和统一参数。
 * @returns 包含 `depthToPointCloud`、`projectPointCloud`、`reprojectDepth` 和 `occlusionTest` 四个算子的对象。
 */
export declare function createXRGPU(rec: GPURecorder): {
    /**
     * 深度图反投影为紧密世界坐标 XYZ（f32）；每个无效点输出三个 `NaN`。
     * @param eye 提供深度重建所需投影、逆投影与变换的源眼视图。
     * @param map GPU 深度图描述，数据位于 `data` 缓冲中且格式、缩放与行跨度有效。
     * @param output 接收紧密 f32 世界 XYZ 的 STORAGE 输出缓冲，不能与 `map.data` 为同一对象。
     */
    depthToPointCloud(eye: EyeView, map: XRGPUDepthMap, output: GPUBuffer): void;
    /**
     * 投影 `count` 个紧密 f32 XYZ，按目标眼的 Z 方向原子保留最近设备深度（f32），空洞填 `NaN`。
     * @param eye 提供目标投影与视口深度约定的目标眼视图。
     * @param points 输入紧密 f32 XYZ 点云的 STORAGE 缓冲。
     * @param count 待投影顶点数，允许为 `0`。
     * @param output 接收 f32 设备深度的 STORAGE 输出缓冲，不能与 `points` 为同一对象。
     * @param width 目标深度图宽度（像素），缺省为 `eye.viewport.width`。
     * @param height 目标深度图高度（像素），缺省为 `eye.viewport.height`。
     */
    projectPointCloud(eye: EyeView, points: GPUBuffer, count: number, output: GPUBuffer, width?: number, height?: number): void;
    /**
     * 从源眼深度直接重投影到目标眼 f32 设备深度图，不分配中间点云。
     * @param from 提供源深度图及源投影参数的源眼视图。
     * @param to 接收重投影结果的目标眼视图。
     * @param map 源眼的 GPU 深度图。
     * @param output 接收目标眼 f32 设备深度的 STORAGE 输出缓冲，不能与 `map.data` 为同一对象。
     * @param width 目标深度图宽度（像素），缺省为 `to.viewport.width`。
     * @param height 目标深度图高度（像素），缺省为 `to.viewport.height`。
     */
    reprojectDepth(from: EyeView, to: EyeView, map: XRGPUDepthMap, output: GPUBuffer, width?: number, height?: number): void;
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
    occlusionTest(eye: EyeView, points: GPUBuffer, count: number, depth: GPUBuffer, result: GPUBuffer, width?: number, height?: number, epsilon?: number): void;
};
