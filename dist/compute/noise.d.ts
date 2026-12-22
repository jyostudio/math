import { type FractalOptions } from '../noise.js';
/** 噪声计算模式，包含基础噪声与分形变体。 */
type Mode = 'perlin' | 'fbm' | 'ridged' | 'turbulence' | 'simplex' | 'worley';
/** 空间维度：2 表示二维，3 表示三维。 */
type Dimension = 2 | 3;
/** 网格采样参数。每轴坐标 = (从零开始的下标 + offset) × scale。 */
export interface NoiseBatchOptions extends FractalOptions {
    /** 纹理默认 perlin，高度图与密度场默认 fbm。 */
    mode?: Mode;
    /** 默认 1/64。可用负数翻转坐标，0 表示常量场。 */
    scale?: number;
    /** X 轴网格偏移量（以格点为单位），默认 0。 */
    offsetX?: number;
    /** Y 轴网格偏移量（以格点为单位），默认 0。 */
    offsetY?: number;
    /** Z 轴网格偏移量（以格点为单位），默认 0；仅三维网格使用。 */
    offsetZ?: number;
}
/** 点列默认 xy；指定三维可明确区分 3 个 xy 和 2 个 xyz。 */
export interface NoisePointOptions extends FractalOptions {
    /** 点列维度：2 表示 xy，3 表示 xyz；fbm 系列缺省时会结合输出长度推断，其余场景默认二维。 */
    dimension?: Dimension;
}
/**
 * CPU 与 GPU 共用参数检查，避免不同后端使用不同默认值。
 * @internal
 * @param options 调用方提供的部分选项，可覆盖默认模式、尺度、偏移与分形参数。
 * @param defaultMode 未指定 mode 时采用的默认模式。
 * @returns 补齐默认值并将 seed 转为无符号 32 位后的完整选项对象。
 */
export declare function noiseOptions(options: NoiseBatchOptions, defaultMode: Mode): Required<NoiseBatchOptions>;
/**
 * 计算噪声网格的元素总数，限制在 GPU 源与目的索引可用的 u32 范围内，避免尺寸乘积溢出。
 * @internal
 * @param w 网格宽度（正整数）。
 * @param h 网格高度（正整数）。
 * @param d 网格深度（正整数）。
 * @returns 网格元素总数 w * h * d。
 */
export declare function noiseSize(w: number, h: number, d: number): number;
/**
 * 批量噪声：点列为紧密 xy、xyz 或 xyzw，网格按 x、y、z 由快到慢连续排列，不做颜色映射。
 * 输出为连续 Float32Array；传入 out 时长度须恰好匹配。Async 在可用时使用 GPU f32，
 * 舍入可能与 CPU 双精度中间值略有不同；跨设备需逐位复现时请用同步方法。
 * WebGPU 噪声仅支持基于 Perlin 的模式（perlin、fbm、ridged、turbulence）；单纯形、Worley 与矢量噪声的
 * Async 方法没有 GPU 内核，走分块让出事件循环的 CPU 异步路径。
 */
export declare class NoiseBatch {
    /**
     * 每两个坐标输出一个 Perlin 标量。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的 Perlin 噪声值数组。
     */
    static perlin2(points: ArrayLike<number>, out?: Float32Array, seed?: number): Float32Array;
    /**
     * 每三个坐标输出一个 Perlin 标量。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的 Perlin 噪声值数组。
     */
    static perlin3(points: ArrayLike<number>, out?: Float32Array, seed?: number): Float32Array;
    /**
     * 二维单纯形采样。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的二维单纯形噪声值数组。
     */
    static simplex2(points: ArrayLike<number>, out?: Float32Array, seed?: number): Float32Array;
    /**
     * 三维单纯形采样。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的三维单纯形噪声值数组。
     */
    static simplex3(points: ArrayLike<number>, out?: Float32Array, seed?: number): Float32Array;
    /**
     * 四维单纯形采样，第四维可作为时间。
     * @param points 紧密排列的 xyzw 点坐标，长度须为 4 的倍数。
     * @param target 可选输出数组，长度须为 points.length / 4；可与输入共享内存。
     * @param seed 有限噪声种子，默认 0。
     * @returns 每个采样点对应的四维单纯形噪声值数组。
     */
    static simplex4(points: ArrayLike<number>, target?: Float32Array, seed?: number): Float32Array;
    /**
     * 二维最近特征点距离。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的二维最近特征点距离数组。
     */
    static worley2(points: ArrayLike<number>, out?: Float32Array, seed?: number): Float32Array;
    /**
     * 三维最近特征点距离。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的三维最近特征点距离数组。
     */
    static worley3(points: ArrayLike<number>, out?: Float32Array, seed?: number): Float32Array;
    /**
     * 分形布朗运动；维数由 options.dimension 或输出长度推断，缺省为二维。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 每个采样点对应的 fbm 噪声值数组。
     */
    static fbm(points: ArrayLike<number>, out?: Float32Array, options?: NoisePointOptions): Float32Array;
    /**
     * 分形山脊；维数同 fbm。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 每个采样点对应的山脊分形噪声值数组。
     */
    static ridged(points: ArrayLike<number>, out?: Float32Array, options?: NoisePointOptions): Float32Array;
    /**
     * 分形湍流；维数同 fbm。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 每个采样点对应的湍流分形噪声值数组。
     */
    static turbulence(points: ArrayLike<number>, out?: Float32Array, options?: NoisePointOptions): Float32Array;
    /**
     * 批量坐标偏移；输出与输入等长，允许原地写入。
     * @param points 紧密排列的二维 xy 或三维 xyz 点坐标。
     * @param out 可选输出数组，长度须与 points 相同；允许与输入共享内存。
     * @param options 维度、强度与种子选项，默认 {}。
     * @returns 偏移后的坐标数组，与输入等长。
     */
    static domainWarp(points: ArrayLike<number>, out?: Float32Array, options?: {
        /** 点列维度，默认 2。 */
        dimension?: Dimension;
        /** 每轴位移强度倍率，默认 0.5。 */
        strength?: number;
        /** 基础种子，默认 0。 */
        seed?: number;
    }): Float32Array;
    /**
     * 批量旋度；三维点列须显式传 dimension: 3。
     * @param points 紧密排列的二维 xy 或三维 xyz 点坐标。
     * @param out 可选输出数组，长度须与 points 相同；允许与输入共享内存。
     * @param options 维度与种子选项，默认 {}。
     * @returns 旋度向量数组，与输入等长。
     */
    static curlNoise(points: ArrayLike<number>, out?: Float32Array, options?: {
        /** 点列维度，默认 2；三维点列必须显式指定 3。 */
        dimension?: Dimension;
        /** 基础种子，默认 0。 */
        seed?: number;
    }): Float32Array;
    /**
     * 异步二维 Perlin 点列采样并回读。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；GPU 路径可用时使用 GPU 计算，否则回退 CPU。
     */
    static perlin2Async(points: ArrayLike<number>, out?: Float32Array, seed?: number): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步三维 Perlin 点列采样并回读。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；GPU 路径可用时使用 GPU 计算，否则回退 CPU。
     */
    static perlin3Async(points: ArrayLike<number>, out?: Float32Array, seed?: number): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步分形点列采样并回读。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 解析为结果数组的 Promise；GPU 路径可用时使用 GPU 计算，否则回退 CPU。
     */
    static fbmAsync(points: ArrayLike<number>, out?: Float32Array, options?: NoisePointOptions): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步二维单纯形点列采样；GPU 没有单纯形内核，走分块 CPU 异步路径。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；结果与同步 `simplex2` 一致。
     */
    static simplex2Async(points: ArrayLike<number>, out?: Float32Array, seed?: number): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步三维单纯形点列采样；GPU 没有单纯形内核，走分块 CPU 异步路径。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；结果与同步 `simplex3` 一致。
     */
    static simplex3Async(points: ArrayLike<number>, out?: Float32Array, seed?: number): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步四维单纯形点列采样；GPU 没有单纯形内核，走分块 CPU 异步路径。
     * @param points 紧密排列的 xyzw 点坐标，长度须为 4 的倍数。
     * @param target 可选输出数组，长度须为 points.length / 4；可与输入共享内存。
     * @param seed 有限噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；结果与同步 `simplex4` 一致。
     */
    static simplex4Async(points: ArrayLike<number>, target?: Float32Array, seed?: number): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步二维最近特征点距离采样；GPU 没有 Worley 内核，走分块 CPU 异步路径。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；结果与同步 `worley2` 一致。
     */
    static worley2Async(points: ArrayLike<number>, out?: Float32Array, seed?: number): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步三维最近特征点距离采样；GPU 没有 Worley 内核，走分块 CPU 异步路径。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；结果与同步 `worley3` 一致。
     */
    static worley3Async(points: ArrayLike<number>, out?: Float32Array, seed?: number): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步分形山脊点列采样；GPU 路径可用时使用 GPU（逐位一致性请用同步方法），否则回退分块 CPU 异步。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 解析为结果数组的 Promise。
     */
    static ridgedAsync(points: ArrayLike<number>, out?: Float32Array, options?: NoisePointOptions): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步分形湍流点列采样；GPU 路径可用时使用 GPU（逐位一致性请用同步方法），否则回退分块 CPU 异步。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 解析为结果数组的 Promise。
     */
    static turbulenceAsync(points: ArrayLike<number>, out?: Float32Array, options?: NoisePointOptions): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步批量坐标偏移；GPU 没有矢量噪声内核，走分块 CPU 异步路径，允许原地写入。
     * @param points 紧密排列的二维 xy 或三维 xyz 点坐标。
     * @param out 可选输出数组，长度须与 points 相同；允许与输入共享内存。
     * @param options 维度、强度与种子选项，默认 {}。
     * @returns 解析为偏移后坐标数组的 Promise，结果与同步 `domainWarp` 一致。
     */
    static domainWarpAsync(points: ArrayLike<number>, out?: Float32Array, options?: {
        /** 点列维度，默认 2。 */
        dimension?: Dimension;
        /** 每轴位移强度倍率，默认 0.5。 */
        strength?: number;
        /** 基础种子，默认 0。 */
        seed?: number;
    }): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步批量旋度噪声；GPU 没有矢量噪声内核，走分块 CPU 异步路径，三维点列须显式传 dimension: 3。
     * @param points 紧密排列的二维 xy 或三维 xyz 点坐标。
     * @param out 可选输出数组，长度须与 points 相同；允许与输入共享内存。
     * @param options 维度与种子选项，默认 {}。
     * @returns 解析为旋度向量数组的 Promise，结果与同步 `curlNoise` 一致。
     */
    static curlNoiseAsync(points: ArrayLike<number>, out?: Float32Array, options?: {
        /** 点列维度，默认 2；三维点列必须显式指定 3。 */
        dimension?: Dimension;
        /** 基础种子，默认 0。 */
        seed?: number;
    }): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 二维单通道纹理，默认 Perlin。
     * @param w 纹理宽度（正整数）。
     * @param h 纹理高度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 w * h。
     * @returns 行主序二维纹理数组。
     */
    static generateTexture2D(w: number, h: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array;
    /**
     * 三维单通道纹理，深度为 1 时仍取三维切片。
     * @param w 纹理宽度（正整数）。
     * @param h 纹理高度（正整数）。
     * @param d 纹理深度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 w * h * d。
     * @returns 按 x、y、z 由快到慢排列的立体纹理数组。
     */
    static generateTexture3D(w: number, h: number, d: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array;
    /**
     * 二维地形高度图，默认 fbm。
     * @param w 宽度（正整数）。
     * @param h 高度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 w * h。
     * @returns 行主序高度图数组。
     */
    static generateHeightMap(w: number, h: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array;
    /**
     * 三维密度场，默认 fbm。
     * @param w 宽度（正整数）。
     * @param h 高度（正整数）。
     * @param d 深度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 w * h * d。
     * @returns 按 x、y、z 由快到慢排列的密度场数组。
     */
    static generateDensityField(w: number, h: number, d: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array;
    /**
     * 异步二维纹理，直接回读连续数组，无行填充。
     * @param w 纹理宽度（正整数）。
     * @param h 纹理高度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 w * h。
     * @returns 解析为行主序纹理数组的 Promise；GPU 路径可用时使用 GPU，否则回退 CPU。
     */
    static generateTexture2DAsync(w: number, h: number, options?: NoiseBatchOptions, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步三维纹理，直接回读连续数组，无行填充。
     * @param w 纹理宽度（正整数）。
     * @param h 纹理高度（正整数）。
     * @param d 纹理深度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 w * h * d。
     * @returns 解析为按 x、y、z 连续排列的纹理数组的 Promise。
     */
    static generateTexture3DAsync(w: number, h: number, d: number, options?: NoiseBatchOptions, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步生成地形并回读。
     * @param w 宽度（正整数）。
     * @param h 高度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 w * h。
     * @returns 解析为行主序高度图数组的 Promise。
     */
    static generateHeightMapAsync(w: number, h: number, options?: NoiseBatchOptions, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步生成密度场并回读。
     * @param w 宽度（正整数）。
     * @param h 高度（正整数）。
     * @param d 深度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 w * h * d。
     * @returns 解析为连续密度场数组的 Promise。
     */
    static generateDensityFieldAsync(w: number, h: number, d: number, options?: NoiseBatchOptions, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
}
export {};
