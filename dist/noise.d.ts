import { Vector2 } from './vector2.js';
import { Vector3 } from './vector3.js';
import { type NoiseBatchOptions } from './compute/noise.js';
/** 分形叠加选项。 */
export interface FractalOptions {
    /** 层数，默认 5，取 1 到 32 的整数。 */
    octaves?: number;
    /** 每层频率倍率，默认 2。 */
    lacunarity?: number;
    /** 每层振幅倍率，默认 0.5。 */
    gain?: number;
    /** 噪声种子，取低 32 位。 */
    seed?: number;
}
/**
 * Perlin 2D 噪声，返回约 [-1,1]。
 * @param x 第一维坐标。
 * @param y 第二维坐标。
 * @param seed 噪声种子，默认 0。
 * @returns 约位于 [-1, 1] 的二维 Perlin 噪声值。
 */
declare function perlin2(x: number, y: number, seed?: number): number;
/**
 * Perlin 3D 噪声，返回约 [-1,1]。
 * @param x 第一维坐标。
 * @param y 第二维坐标。
 * @param z 第三维坐标。
 * @param seed 噪声种子，默认 0。
 * @returns 约位于 [-1, 1] 的三维 Perlin 噪声值。
 */
declare function perlin3(x: number, y: number, z: number, seed?: number): number;
/**
 * 在三维场中偏移坐标；strength 为每轴位移倍率。
 * @param x 原始 x 坐标。
 * @param y 原始 y 坐标。
 * @param z 原始 z 坐标。
 * @param strength 每轴位移强度倍率，默认 0.5。
 * @param seed 基础种子，默认 0。
 * @returns 偏移后的三维坐标向量。
 */
declare function domainWarp(x: number, y: number, z: number, strength?: number, seed?: number): Vector3;
/**
 * 在二维场中偏移坐标；strength 为每轴位移倍率。
 * @param x 原始 x 坐标。
 * @param y 原始 y 坐标。
 * @param z 不使用；显式传入 undefined 以选择二维重载。
 * @param strength 每轴位移强度倍率，默认 0.5。
 * @param seed 基础种子，默认 0。
 * @returns 偏移后的二维坐标向量。
 */
declare function domainWarp(x: number, y: number, z?: undefined, strength?: number, seed?: number): Vector2;
/**
 * 以中心差分计算三维向量势的旋度。
 * @param x 原始 x 坐标。
 * @param y 原始 y 坐标。
 * @param z 原始 z 坐标。
 * @param seed 基础种子，默认 0；三个势分量分别使用 seed、seed+1、seed+2。
 * @returns 旋度向量，即无散度三维向量场。
 */
declare function curlNoise(x: number, y: number, z: number, seed?: number): Vector3;
/**
 * 以中心差分计算二维流函数的旋转梯度。
 * @param x 原始 x 坐标。
 * @param y 原始 y 坐标。
 * @param z 不使用；显式传入 undefined 以选择二维重载。
 * @param seed 基础种子，默认 0。
 * @returns 旋转梯度向量，即无散度二维向量场。
 */
declare function curlNoise(x: number, y: number, z?: undefined, seed?: number): Vector2;
/** 常用噪声与分形变体。 */
export declare const Noise: {
    /** 二维 Perlin 噪声。 */
    perlin2: typeof perlin2;
    /** 三维 Perlin 噪声。 */
    perlin3: typeof perlin3;
    /**
     * 二维单纯形梯度噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param seed 噪声种子，默认 0。
     * @returns 二维单纯形梯度噪声值，约位于 [-1, 1]。
     */
    simplex2: (x: number, y: number, seed?: number) => number;
    /**
     * 三维单纯形梯度噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @param seed 噪声种子，默认 0。
     * @returns 三维单纯形梯度噪声值，约位于 [-1, 1]。
     */
    simplex3: (x: number, y: number, z: number, seed?: number) => number;
    /**
     * 四维单纯形梯度噪声，第四维可作为时间参数。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @param w 第四维坐标，可作为时间参数。
     * @param seed 噪声种子，默认 0。
     * @returns 四维单纯形梯度噪声值，约位于 [-1, 1]。
     */
    simplex4: (x: number, y: number, z: number, w: number, seed?: number) => number;
    /**
     * 二维最近特征点距离，按胞元对角线归一化。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param seed 噪声种子，默认 0。
     * @returns 二维最近特征点距离。
     */
    worley2: (x: number, y: number, seed?: number) => number;
    /**
     * 三维最近特征点距离，按胞元对角线归一化。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @param seed 噪声种子，默认 0。
     * @returns 三维最近特征点距离。
     */
    worley3: (x: number, y: number, z: number, seed?: number) => number;
    /**
     * 二维或三维分形布朗运动，逐层加权并归一化。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 可选第三维坐标；也可传入 FractalOptions 对象作为选项并退化为二维。
     * @param options 分形选项；仅当 z 不是选项对象时生效。
     * @returns 归一化后的分形布朗运动值。
     */
    fbm: (x: number, y: number, z?: number | FractalOptions, options?: FractalOptions) => number;
    /**
     * 各层先取山脊形状再叠加。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 可选第三维坐标；也可传入 FractalOptions 对象作为选项并退化为二维。
     * @param options 分形选项；仅当 z 不是选项对象时生效。
     * @returns 归一化后的山脊分形噪声值。
     */
    ridged: (x: number, y: number, z?: number | FractalOptions, options?: FractalOptions) => number;
    /**
     * 各层先取绝对值再叠加。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 可选第三维坐标；也可传入 FractalOptions 对象作为选项并退化为二维。
     * @param options 分形选项；仅当 z 不是选项对象时生效。
     * @returns 归一化后的湍流分形噪声值。
     */
    turbulence: (x: number, y: number, z?: number | FractalOptions, options?: FractalOptions) => number;
    /** 二维或三维域扭曲，将坐标沿噪声场偏移。 */
    domainWarp: typeof domainWarp;
    /** 二维旋转梯度或三维旋度噪声。 */
    curlNoise: typeof curlNoise;
    /**
     * 生成行主序单通道纹理，默认 Perlin。
     * @param width 纹理宽度（像素）。
     * @param height 纹理高度（像素）。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 width * height，可用于原地复用。
     * @returns 按行主序排列的单通道 Float32Array 纹理。
     */
    generateTexture2D(width: number, height: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array;
    /**
     * 生成三维连续噪声纹理。
     * @param width 宽度。
     * @param height 高度。
     * @param depth 深度。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 width * height * depth。
     * @returns 按 x、y、z 由快到慢排列的三维纹理数组。
     */
    generateTexture3D(width: number, height: number, depth: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array;
    /**
     * 生成二维 fbm 高度图。
     * @param width 宽度。
     * @param height 高度。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 width * height。
     * @returns 行主序高度图数组。
     */
    generateHeightMap(width: number, height: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array;
    /**
     * 生成三维 fbm 密度场。
     * @param width 宽度。
     * @param height 高度。
     * @param depth 深度。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 width * height * depth。
     * @returns 按 x、y、z 由快到慢排列的密度场数组。
     */
    generateDensityField(width: number, height: number, depth: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array;
};
/** 固定 seed 的 Perlin 噪声对象。 */
export declare class PerlinNoise {
    /** 固定的噪声种子，默认 0；参与哈希时取低 32 位。 */
    readonly seed: number;
    /**
     * 创建固定种子的 Perlin 噪声对象。
     * @param seed 噪声种子，默认 0；取低 32 位参与哈希。
     */
    constructor(
    /** 固定的噪声种子，默认 0；参与哈希时取低 32 位。 */
    seed?: number);
    /**
     * 采样二维 Perlin 噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @returns 约位于 [-1, 1] 的二维 Perlin 噪声值。
     */
    perlin2(x: number, y: number): number;
    /**
     * 采样三维 Perlin 噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @returns 约位于 [-1, 1] 的三维 Perlin 噪声值。
     */
    perlin3(x: number, y: number, z: number): number;
    /**
     * `perlin2` 的别名。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @returns 约位于 [-1, 1] 的二维 Perlin 噪声值。
     */
    noise2D(x: number, y: number): number;
    /**
     * `perlin3` 的别名。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @returns 约位于 [-1, 1] 的三维 Perlin 噪声值。
     */
    noise3D(x: number, y: number, z: number): number;
}
/** 固定 seed 的 Simplex 噪声对象。 */
export declare class SimplexNoise {
    /** 固定的噪声种子，默认 0；参与哈希时取低 32 位。 */
    readonly seed: number;
    /**
     * 创建固定种子的 Simplex 噪声对象。
     * @param seed 噪声种子，默认 0；取低 32 位参与哈希。
     */
    constructor(
    /** 固定的噪声种子，默认 0；参与哈希时取低 32 位。 */
    seed?: number);
    /**
     * 采样二维单纯形梯度噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @returns 约位于 [-1, 1] 的二维单纯形噪声值。
     */
    simplex2(x: number, y: number): number;
    /**
     * 采样三维单纯形梯度噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @returns 约位于 [-1, 1] 的三维单纯形噪声值。
     */
    simplex3(x: number, y: number, z: number): number;
    /**
     * 采样四维单纯形梯度噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @param w 第四维坐标，可作为时间参数。
     * @returns 约位于 [-1, 1] 的四维单纯形噪声值。
     */
    simplex4(x: number, y: number, z: number, w: number): number;
    /**
     * `simplex2` 的别名。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @returns 约位于 [-1, 1] 的二维单纯形噪声值。
     */
    noise2D(x: number, y: number): number;
    /**
     * `simplex3` 的别名。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @returns 约位于 [-1, 1] 的三维单纯形噪声值。
     */
    noise3D(x: number, y: number, z: number): number;
    /**
     * `simplex4` 的别名。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @param w 第四维坐标，可作为时间参数。
     * @returns 约位于 [-1, 1] 的四维单纯形噪声值。
     */
    noise4D(x: number, y: number, z: number, w: number): number;
}
export {};
