/// <reference types="@webgpu/types" preserve="true" />
import { type CameraIntrinsics } from '../xr/camera.js';
import type { XRReprojection } from './optics.js';
import type { GPURecorder } from './gpu.js';
/**
 * 创建常驻光学内核。纹理按左上原点双线性采样，越界透明黑；输出支持 rgba8unorm、rgba16float、rgba32float。
 * @param rec 共享的命令录制目标，返回的所有内核都在调用时向它追加计算。
 * @returns 光学 GPU 操作集合：UV 批量变换与畸变、纹理去畸变、时间扭曲纹理以及 LUT 重映射。
 */
export declare function createOpticsGPU(rec: GPURecorder): {
    /**
     * 交错 f32 UV，当前眼到前一帧。输入和输出为两个独立的 STORAGE 缓冲。
     * @param input 当前眼 UV 的只读存储缓冲，每点 2 个 f32。
     * @param output 上一帧 UV 的读写存储缓冲，不得与 `input` 相同。
     * @param count UV 点对数。
     * @param warp 预计算的时间扭曲重投影器。
     */
    transformUVBatch(input: GPUBuffer, output: GPUBuffer, count: number, warp: XRReprojection): void;
    /**
     * 理想纹理 UV → 畸变纹理 UV。仅限内置 Brown–Conrady 或鱼眼标定。
     * @param input 理想纹理 UV 的只读存储缓冲，每点 2 个 f32。
     * @param output 畸变纹理 UV 的读写存储缓冲，不得与 `input` 相同。
     * @param count UV 点对数。
     * @param camera 相机内参，畸变模型须为内置 Brown–Conrady 或鱼眼标定。
     */
    distortUVBatch(input: GPUBuffer, output: GPUBuffer, count: number, camera: CameraIntrinsics): void;
    /**
     * 按标定校正原始图像，可改变输出分辨率，输入和输出不可为同一纹理。
     * @param input 原始畸变图像的源纹理。
     * @param output 校正后的目标纹理，分辨率可与输入不同。
     * @param camera 相机内参，畸变模型须为内置 Brown–Conrady 或鱼眼标定。
     */
    undistortTexture(input: GPUTexture, output: GPUTexture, camera: CameraIntrinsics): void;
    /**
     * 将上一帧颜色按预编译的旋转时间扭曲映射到当前眼。
     * @param input 上一帧颜色的源纹理。
     * @param output 当前眼的目标纹理，不得与 `input` 相同。
     * @param warp 预计算的时间扭曲重投影器。
     */
    timewarpTexture(input: GPUTexture, output: GPUTexture, warp: XRReprojection): void;
    /**
     * 使用 f32 离线 LUT 重采样。每输出像素 1 对源 UV 或 R/G/B 各一对，三色时取绿色通道的 alpha。
     * @param input 源纹理。
     * @param output 目标纹理，不得与 `input` 相同。
     * @param map 只读 f32 LUT 存储缓冲，每输出像素含 1 对或 3 对源 UV。
     * @param channels LUT 通道数：1 表示每像素一对源 UV，3 表示 R/G/B 各一对，默认为 1。
     */
    remapTexture(input: GPUTexture, output: GPUTexture, map: GPUBuffer, channels?: 1 | 3): void;
};
/** 由 {@link createOpticsGPU} 推导出的常驻光学 GPU 内核集合类型。 */
export type OpticsGPU = ReturnType<typeof createOpticsGPU>;
