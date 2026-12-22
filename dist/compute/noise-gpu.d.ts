/// <reference types="@webgpu/types" preserve="true" />
import { type GPURecorder } from './gpu.js';
import { type NoiseBatchOptions, type NoisePointOptions } from './noise.js';
/** GPU 噪声支持的维度：2 表示二维，3 表示三维。 */
type Dim = 2 | 3;
/**
 * 录制常驻噪声内核。坐标和结果均为 f32；网格不上传坐标，纹理路径不申请中间缓冲。
 * @param rec GPU 录制器，提供设备限制、存储校验与计算调度能力。
 * @returns 噪声 GPU 录制接口对象，包含点列、纹理、网格高度图与密度场写入方法。
 */
export declare function createNoiseGPU(rec: GPURecorder): {
    /**
     * 输入为紧密 xy/xyz，输出为 count 个 f32；坐标不缩放、不偏移。
     * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 点坐标。
     * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
     * @param count 采样点数量。
     * @param dim 点列维度（2 或 3）。
     * @param options 噪声选项，默认 {}。
     */
    sample: (input: GPUBuffer, output: GPUBuffer, count: number, dim: Dim, options?: NoiseBatchOptions) => void;
    /**
     * 二维 Perlin 点列采样。
     * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 xy 点。
     * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
     * @param count 采样点数量。
     * @param seed 噪声种子，默认 0。
     */
    perlin2(input: GPUBuffer, output: GPUBuffer, count: number, seed?: number): void;
    /**
     * 三维 Perlin 点列采样。
     * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 xyz 点。
     * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
     * @param count 采样点数量。
     * @param seed 噪声种子，默认 0。
     */
    perlin3(input: GPUBuffer, output: GPUBuffer, count: number, seed?: number): void;
    /**
     * 分形点列采样，默认二维。
     * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 点坐标。
     * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
     * @param count 采样点数量。
     * @param options 点列分形选项，包括 dimension 与 seed 等，默认 {}。
     */
    fbm(input: GPUBuffer, output: GPUBuffer, count: number, options?: NoisePointOptions): void;
    /**
     * 分形山脊点列采样，默认二维；由基于 Perlin 的分形内核实现。
     * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 点坐标。
     * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
     * @param count 采样点数量。
     * @param options 点列分形选项，包括 dimension 与 seed 等，默认 {}。
     */
    ridged(input: GPUBuffer, output: GPUBuffer, count: number, options?: NoisePointOptions): void;
    /**
     * 分形湍流点列采样，默认二维；由基于 Perlin 的分形内核实现。
     * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 点坐标。
     * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
     * @param count 采样点数量。
     * @param options 点列分形选项，包括 dimension 与 seed 等，默认 {}。
     */
    turbulence(input: GPUBuffer, output: GPUBuffer, count: number, options?: NoisePointOptions): void;
    /**
     * 直接写 2D r32float 存储纹理第零 mip，默认 Perlin。
     * @param out 目标二维 r32float 存储纹理，尺寸决定写入范围。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     */
    generateTexture2D(out: GPUTexture, options?: NoiseBatchOptions): void;
    /**
     * 直接写 3D r32float 存储纹理第零 mip，密度纹理可指定 mode: 'fbm'。
     * @param out 目标三维 r32float 存储纹理，尺寸决定写入范围。
     * @param options 网格采样选项，默认 mode 为 'perlin'；密度纹理可指定 'fbm'。
     */
    generateTexture3D(out: GPUTexture, options?: NoiseBatchOptions): void;
    /**
     * 写 width × height 个连续 f32，x 变化最快，默认 fbm。
     * @param out 目标存储缓冲区，容量至少 width * height 个 f32。
     * @param width 网格宽度（正整数）。
     * @param height 网格高度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     */
    generateHeightMap(out: GPUBuffer, width: number, height: number, options?: NoiseBatchOptions): void;
    /**
     * 写 width × height × depth 个连续 f32，x 变化最快，默认 fbm。
     * @param out 目标存储缓冲区，容量至少 width * height * depth 个 f32。
     * @param width 网格宽度（正整数）。
     * @param height 网格高度（正整数）。
     * @param depth 网格深度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     */
    generateDensityField(out: GPUBuffer, width: number, height: number, depth: number, options?: NoiseBatchOptions): void;
};
export {};
