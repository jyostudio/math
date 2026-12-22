import { Noise, type FractalOptions } from '../noise.js';
import { canGPU, measureJS, measureJSAsync, runGPU } from './runtime.js';

/** 噪声计算模式，包含基础噪声与分形变体。 */
type Mode = 'perlin' | 'fbm' | 'ridged' | 'turbulence' | 'simplex' | 'worley';
/** 空间维度：2 表示二维，3 表示三维。 */
type Dimension = 2 | 3;

/** 异步 CPU 路径每个分块处理的元素数。 */
const CHUNK = 1 << 16;
/** 让出事件循环，使大数组的异步 CPU 路径不长时间独占宿主线程。 */
const yieldHost = () => new Promise<void>(resolve => setTimeout(resolve, 0));
/**
 * 判断噪声模式是否存在 WebGPU 内核；GPU 只实现基于 Perlin 的模式，单纯形、Worley 与矢量噪声仅走 CPU。
 * @param mode 噪声模式。
 * @returns 该模式可由 WebGPU 内核执行时为 `true`。
 */
const gpuNoise = (mode: Mode) => mode !== 'simplex' && mode !== 'worley';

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
export function noiseOptions(options: NoiseBatchOptions, defaultMode: Mode): Required<NoiseBatchOptions> {
    const { mode = defaultMode, scale = 1 / 64, offsetX = 0, offsetY = 0, offsetZ = 0,
        seed = 0, octaves = 5, lacunarity = 2, gain = .5 } = options;
    if (!['perlin', 'fbm', 'ridged', 'turbulence', 'simplex', 'worley'].includes(mode)) throw new RangeError('未知的噪声模式。');
    if (![scale, offsetX, offsetY, offsetZ, seed, lacunarity, gain].every(Number.isFinite) ||
        !Number.isInteger(octaves) || octaves < 1 || octaves > 32 || gain < 0 || lacunarity <= 0) {
        throw new RangeError('无效的噪声参数。');
    }
    return { mode, scale, offsetX, offsetY, offsetZ, seed: seed >>> 0, octaves, lacunarity, gain };
}

/**
 * 计算噪声网格的元素总数，限制在 GPU 源与目的索引可用的 u32 范围内，避免尺寸乘积溢出。
 * @internal
 * @param w 网格宽度（正整数）。
 * @param h 网格高度（正整数）。
 * @param d 网格深度（正整数）。
 * @returns 网格元素总数 w * h * d。
 */
export function noiseSize(w: number, h: number, d: number): number {
    if (![w, h, d].every(n => Number.isSafeInteger(n) && n > 0) || w * h * d > 0xffffffff) {
        throw new RangeError('无效的噪声网格尺寸。');
    }
    return w * h * d;
}

/**
 * 校验并准备输出数组；未传入时分配新的 Float32Array。
 * @param length 所需输出元素个数。
 * @param target 可选的调用方输出数组，校验通过后原样复用。
 * @returns 长度匹配的输出数组；传入 target 时返回该数组本身。
 */
function output(length: number, target?: Float32Array) {
    if (target === undefined) return new Float32Array(length);
    if (!(target instanceof Float32Array)) throw new TypeError('期望 Float32Array 类型的输出数组。');
    if (target.length !== length) throw new RangeError('噪声输出数组长度不匹配。');
    return target;
}

/**
 * 校验点列数值总数与维度匹配，并返回维度。
 * @param n 点列数值总长度。
 * @param dim 目标维度（2 或 3）。
 * @returns 校验通过的维度值。
 */
function dimension(n: number, dim: Dimension) {
    if ((dim !== 2 && dim !== 3) || !Number.isSafeInteger(n) || n < 0 || n % dim) {
        throw new RangeError('xy 或 xyz 点记录不完整。');
    }
    return dim;
}

/**
 * 当输入与输出共享同一段内存时复制输入，避免原地写入覆盖尚未读取的坐标。
 * @param points 输入坐标视图或数组。
 * @param out 即将写入的输出数组。
 * @returns 可安全读取的输入数据；内存重叠时为 Float64Array 副本，否则返回原对象。
 */
function safe(points: ArrayLike<number>, out: Float32Array) {
    if (ArrayBuffer.isView(points) && points.buffer === out.buffer &&
        points.byteOffset < out.byteOffset + out.byteLength && out.byteOffset < points.byteOffset + points.byteLength) {
        return Float64Array.from(points);
    }
    return points;
}

/**
 * 为指定维度与模式构造逐点标量采样函数。
 * 每批选择一次标量实现，不在每个采样点创建选项对象；Noise 只在调用时读取。
 * @param dim 点列维度。
 * @param opts 已补齐默认值的网格选项。
 * @returns 接受坐标并返回标量噪声值的采样函数。
 */
function sampler(dim: Dimension, opts: Required<NoiseBatchOptions>) {
    const { mode, seed } = opts;
    if (mode === 'perlin' || mode === 'simplex' || mode === 'worley') {
        const f2 = Noise[`${mode}2`], f3 = Noise[`${mode}3`];
        return dim === 2 ? (x: number, y: number) => f2(x, y, seed)
            : (x: number, y: number, z: number) => f3(x, y, z, seed);
    }
    const fn = Noise[mode];
    return dim === 2 ? (x: number, y: number) => fn(x, y, opts)
        : (x: number, y: number, z: number) => fn(x, y, z, opts);
}

/**
 * 批量采样紧密排列的点列，输出每个点对应的标量噪声值。
 * @param points 输入点列坐标，长度须为 dim 的整数倍。
 * @param target 可选输出数组，长度须等于点数量；可与输入共享内存。
 * @param dim 点列维度（2 或 3）。
 * @param mode 噪声模式。
 * @param opts 噪声选项。
 * @param async 为 true 时优先尝试 GPU 异步路径，否则仅使用 CPU 同步计算。
 * @returns 同步路径直接返回输出数组；异步路径返回解析为输出数组的 Promise。
 */
function pointBatch(points: ArrayLike<number>, target: Float32Array | undefined, dim: Dimension, mode: Mode,
    opts: FractalOptions, async: boolean) {
    const count = points.length / dimension(points.length, dim);
    const options = noiseOptions({ ...opts, mode }, mode);
    const out = output(count, target), operation = `noise.${mode}${dim}`;
    /**
     * 在 CPU 上完成逐点采样并记录耗时。
     * @returns 写入结果后的输出数组。
     */
    const cpu = () => measureJS(operation, count, () => {
        const src = safe(points, out), sample = sampler(dim, options);
        for (let i = 0, j = 0; j < count; i += dim, j++) out[j] = sample(src[i], src[i + 1], dim === 3 ? src[i + 2] : 0);
        return out;
    });
    if (!async) return cpu();
    return (async () => {
        if (points instanceof Float32Array && gpuNoise(mode) && canGPU(operation, count)) {
            const { createNoiseGPU } = await import('./noise-gpu.js');
            if (await runGPU(operation, count, [points], out, (rec, [input], result) => {
                createNoiseGPU(rec).sample(input, result, count, dim, options);
            })) return out;
        }
        return measureJSAsync(operation, count, async () => {
            const src = safe(points, out), sample = sampler(dim, options);
            for (let start = 0; start < count; start += CHUNK) {
                const end = Math.min(count, start + CHUNK);
                for (let j = start; j < end; j++) {
                    const i = j * dim;
                    out[j] = sample(src[i], src[i + 1], dim === 3 ? src[i + 2] : 0);
                }
                if (end < count) await yieldHost();
            }
            return out;
        });
    })();
}

/**
 * 按网格顺序批量生成噪声值，x 变化最快，其次 y，最后 z。
 * @param dim 网格维度（2 或 3）。
 * @param w 网格宽度。
 * @param h 网格高度。
 * @param d 网格深度；二维网格传 1。
 * @param defaultMode 未指定 mode 时采用的默认模式。
 * @param opts 网格采样选项。
 * @param target 可选输出数组，长度须为 w * h * d。
 * @param async 为 true 时在支持的模式下优先尝试 GPU 异步路径，否则仅使用 CPU 同步计算。
 * @returns 同步路径直接返回输出数组；异步路径返回解析为输出数组的 Promise。
 */
function grid(dim: Dimension, w: number, h: number, d: number, defaultMode: Mode, opts: NoiseBatchOptions,
    target: Float32Array | undefined, async: boolean) {
    const count = noiseSize(w, h, d), options = noiseOptions(opts, defaultMode);
    const { offsetX, offsetY, offsetZ, scale, mode } = options;
    const out = output(count, target), operation = `noise.grid${dim}.${mode}`;
    /**
     * 在 CPU 上完成网格采样并记录耗时。
     * @returns 写入结果后的输出数组。
     */
    const cpu = () => measureJS(operation, count, () => {
        const sample = sampler(dim, options);
        let i = 0;
        for (let z = 0; z < d; z++) {
            const pz = (z + offsetZ) * scale;
            for (let y = 0; y < h; y++) {
                const py = (y + offsetY) * scale;
                for (let x = 0; x < w; x++) out[i++] = sample((x + offsetX) * scale, py, pz);
            }
        }
        return out;
    });
    if (!async) return cpu();
    return (async () => {
        if (gpuNoise(mode) && canGPU(operation, count)) {
            const { createNoiseGPU } = await import('./noise-gpu.js');
            if (await runGPU(operation, count, [], out, (rec, _, result) => {
                const gpu = createNoiseGPU(rec);
                if (dim === 2) gpu.generateHeightMap(result, w, h, options);
                else gpu.generateDensityField(result, w, h, d, options);
            })) return out;
        }
        return measureJSAsync(operation, count, async () => {
            const sample = sampler(dim, options);
            let i = 0, pending = 0;
            for (let z = 0; z < d; z++) {
                const pz = (z + offsetZ) * scale;
                for (let y = 0; y < h; y++) {
                    const py = (y + offsetY) * scale;
                    for (let x = 0; x < w; x++) {
                        out[i++] = sample((x + offsetX) * scale, py, pz);
                        if (++pending >= CHUNK && i < count) {
                            pending = 0;
                            await yieldHost();
                        }
                    }
                }
            }
            return out;
        });
    })();
}

/**
 * 批量计算域扭曲或旋度噪声，输出与输入等长的向量坐标。
 * @param mode 矢量噪声模式：'domainWarp' 为域扭曲，'curlNoise' 为旋度噪声。
 * @param points 输入点列坐标，长度须为 dim 的整数倍。
 * @param target 可选输出数组，长度须与 points 相同；允许与输入共享内存。
 * @param dim 点列维度（2 或 3）。
 * @param seed 基础种子。
 * @param strength 每轴位移强度倍率，仅域扭曲模式使用，默认 0.5。
 * @param async 为 true 时返回分块让出事件循环的 Promise；矢量噪声没有 WebGPU 内核，仅使用 CPU。
 * @returns 同步路径直接返回输出数组；异步路径返回解析为输出数组的 Promise。
 */
function vectorBatch(mode: 'domainWarp' | 'curlNoise', points: ArrayLike<number>, target: Float32Array | undefined,
    dim: Dimension, seed: number, strength = .5, async = false): Float32Array | Promise<Float32Array> {
    const count = points.length / dimension(points.length, dim);
    if (!Number.isFinite(seed) || !Number.isFinite(strength)) throw new RangeError('无效的矢量噪声参数。');
    const out = output(points.length, target), operation = `noise.${mode}${dim}`;
    /**
     * 在 CPU 上写入单个点的矢量噪声结果。
     * @param data 已避免重叠覆盖的输入坐标。
     * @param i 当前点的起始下标。
     */
    const write = (data: ArrayLike<number>, i: number) => {
        const x = data[i], y = data[i + 1];
        if (dim === 3) {
            const v = mode === 'domainWarp' ? Noise.domainWarp(x, y, data[i + 2], strength, seed)
                : Noise.curlNoise(x, y, data[i + 2], seed);
            out[i] = v.x; out[i + 1] = v.y; out[i + 2] = v.z;
        } else {
            const v = mode === 'domainWarp' ? Noise.domainWarp(x, y, undefined, strength, seed)
                : Noise.curlNoise(x, y, undefined, seed);
            out[i] = v.x; out[i + 1] = v.y;
        }
    };
    if (!async) {
        return measureJS(operation, count, () => {
            const src = safe(points, out);
            for (let i = 0; i < src.length; i += dim) write(src, i);
            return out;
        });
    }
    return measureJSAsync(operation, count, async () => {
        const src = safe(points, out);
        let pending = 0;
        for (let i = 0; i < src.length; i += dim) {
            write(src, i);
            if (++pending >= CHUNK && i + dim < src.length) {
                pending = 0;
                await yieldHost();
            }
        }
        return out;
    });
}

/**
 * 批量四维单纯形采样；同步与异步路径共用校验和输出分配。
 * @param points 紧密排列的 xyzw 点坐标，长度须为 4 的倍数。
 * @param target 可选输出数组，长度须为 points.length / 4；可与输入共享内存。
 * @param seed 有限噪声种子。
 * @param async 为 true 时返回分块让出事件循环的 Promise；四维单纯形没有 WebGPU 内核，仅使用 CPU。
 * @returns 同步路径直接返回输出数组；异步路径返回解析为输出数组的 Promise。
 */
function simplex4Batch(points: ArrayLike<number>, target: Float32Array | undefined, seed: number,
    async: boolean): Float32Array | Promise<Float32Array> {
    if (!Number.isSafeInteger(points.length) || points.length < 0 || points.length % 4 || !Number.isFinite(seed)) {
        throw new RangeError('期望 xyzw 点记录和有限种子。');
    }
    const out = output(points.length / 4, target), count = out.length, operation = 'noise.simplex4';
    if (!async) {
        return measureJS(operation, count, () => {
            const src = safe(points, out);
            for (let i = 0, j = 0; i < src.length; i += 4) out[j++] = Noise.simplex4(src[i], src[i + 1], src[i + 2], src[i + 3], seed);
            return out;
        });
    }
    return measureJSAsync(operation, count, async () => {
        const src = safe(points, out);
        let j = 0, pending = 0;
        for (let i = 0; i < src.length; i += 4) {
            out[j++] = Noise.simplex4(src[i], src[i + 1], src[i + 2], src[i + 3], seed);
            if (++pending >= CHUNK && j < count) {
                pending = 0;
                await yieldHost();
            }
        }
        return out;
    });
}

/**
 * 批量噪声：点列为紧密 xy、xyz 或 xyzw，网格按 x、y、z 由快到慢连续排列，不做颜色映射。
 * 输出为连续 Float32Array；传入 out 时长度须恰好匹配。Async 在可用时使用 GPU f32，
 * 舍入可能与 CPU 双精度中间值略有不同；跨设备需逐位复现时请用同步方法。
 * WebGPU 噪声仅支持基于 Perlin 的模式（perlin、fbm、ridged、turbulence）；单纯形、Worley 与矢量噪声的
 * Async 方法没有 GPU 内核，走分块让出事件循环的 CPU 异步路径。
 */
export class NoiseBatch {
    /**
     * 每两个坐标输出一个 Perlin 标量。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的 Perlin 噪声值数组。
     */
    static perlin2(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 2, 'perlin', { seed }, false) as Float32Array;
    }
    /**
     * 每三个坐标输出一个 Perlin 标量。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的 Perlin 噪声值数组。
     */
    static perlin3(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 3, 'perlin', { seed }, false) as Float32Array;
    }
    /**
     * 二维单纯形采样。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的二维单纯形噪声值数组。
     */
    static simplex2(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 2, 'simplex', { seed }, false) as Float32Array;
    }
    /**
     * 三维单纯形采样。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的三维单纯形噪声值数组。
     */
    static simplex3(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 3, 'simplex', { seed }, false) as Float32Array;
    }
    /**
     * 四维单纯形采样，第四维可作为时间。
     * @param points 紧密排列的 xyzw 点坐标，长度须为 4 的倍数。
     * @param target 可选输出数组，长度须为 points.length / 4；可与输入共享内存。
     * @param seed 有限噪声种子，默认 0。
     * @returns 每个采样点对应的四维单纯形噪声值数组。
     */
    static simplex4(points: ArrayLike<number>, target?: Float32Array, seed = 0) {
        return simplex4Batch(points, target, seed, false) as Float32Array;
    }
    /**
     * 二维最近特征点距离。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的二维最近特征点距离数组。
     */
    static worley2(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 2, 'worley', { seed }, false) as Float32Array;
    }
    /**
     * 三维最近特征点距离。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 每个采样点对应的三维最近特征点距离数组。
     */
    static worley3(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 3, 'worley', { seed }, false) as Float32Array;
    }
    /**
     * 分形布朗运动；维数由 options.dimension 或输出长度推断，缺省为二维。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 每个采样点对应的 fbm 噪声值数组。
     */
    static fbm(points: ArrayLike<number>, out?: Float32Array, options: NoisePointOptions = {}) {
        return fractalBatch('fbm', points, out, options, false) as Float32Array;
    }
    /**
     * 分形山脊；维数同 fbm。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 每个采样点对应的山脊分形噪声值数组。
     */
    static ridged(points: ArrayLike<number>, out?: Float32Array, options: NoisePointOptions = {}) {
        return fractalBatch('ridged', points, out, options, false) as Float32Array;
    }
    /**
     * 分形湍流；维数同 fbm。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 每个采样点对应的湍流分形噪声值数组。
     */
    static turbulence(points: ArrayLike<number>, out?: Float32Array, options: NoisePointOptions = {}) {
        return fractalBatch('turbulence', points, out, options, false) as Float32Array;
    }
    /**
     * 批量坐标偏移；输出与输入等长，允许原地写入。
     * @param points 紧密排列的二维 xy 或三维 xyz 点坐标。
     * @param out 可选输出数组，长度须与 points 相同；允许与输入共享内存。
     * @param options 维度、强度与种子选项，默认 {}。
     * @returns 偏移后的坐标数组，与输入等长。
     */
    static domainWarp(
        points: ArrayLike<number>,
        out?: Float32Array,
        options: {
            /** 点列维度，默认 2。 */
            dimension?: Dimension;
            /** 每轴位移强度倍率，默认 0.5。 */
            strength?: number;
            /** 基础种子，默认 0。 */
            seed?: number;
        } = {}
    ) {
        return vectorBatch('domainWarp', points, out, options.dimension ?? 2, options.seed ?? 0, options.strength) as Float32Array;
    }
    /**
     * 批量旋度；三维点列须显式传 dimension: 3。
     * @param points 紧密排列的二维 xy 或三维 xyz 点坐标。
     * @param out 可选输出数组，长度须与 points 相同；允许与输入共享内存。
     * @param options 维度与种子选项，默认 {}。
     * @returns 旋度向量数组，与输入等长。
     */
    static curlNoise(
        points: ArrayLike<number>,
        out?: Float32Array,
        options: {
            /** 点列维度，默认 2；三维点列必须显式指定 3。 */
            dimension?: Dimension;
            /** 基础种子，默认 0。 */
            seed?: number;
        } = {}
    ) {
        return vectorBatch('curlNoise', points, out, options.dimension ?? 2, options.seed ?? 0) as Float32Array;
    }
    /**
     * 异步二维 Perlin 点列采样并回读。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；GPU 路径可用时使用 GPU 计算，否则回退 CPU。
     */
    static async perlin2Async(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 2, 'perlin', { seed }, true);
    }
    /**
     * 异步三维 Perlin 点列采样并回读。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；GPU 路径可用时使用 GPU 计算，否则回退 CPU。
     */
    static async perlin3Async(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 3, 'perlin', { seed }, true);
    }
    /**
     * 异步分形点列采样并回读。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 解析为结果数组的 Promise；GPU 路径可用时使用 GPU 计算，否则回退 CPU。
     */
    static async fbmAsync(points: ArrayLike<number>, out?: Float32Array, options: NoisePointOptions = {}) {
        return fractalBatch('fbm', points, out, options, true);
    }
    /**
     * 异步二维单纯形点列采样；GPU 没有单纯形内核，走分块 CPU 异步路径。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；结果与同步 `simplex2` 一致。
     */
    static async simplex2Async(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 2, 'simplex', { seed }, true);
    }
    /**
     * 异步三维单纯形点列采样；GPU 没有单纯形内核，走分块 CPU 异步路径。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；结果与同步 `simplex3` 一致。
     */
    static async simplex3Async(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 3, 'simplex', { seed }, true);
    }
    /**
     * 异步四维单纯形点列采样；GPU 没有单纯形内核，走分块 CPU 异步路径。
     * @param points 紧密排列的 xyzw 点坐标，长度须为 4 的倍数。
     * @param target 可选输出数组，长度须为 points.length / 4；可与输入共享内存。
     * @param seed 有限噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；结果与同步 `simplex4` 一致。
     */
    static async simplex4Async(points: ArrayLike<number>, target?: Float32Array, seed = 0) {
        return simplex4Batch(points, target, seed, true);
    }
    /**
     * 异步二维最近特征点距离采样；GPU 没有 Worley 内核，走分块 CPU 异步路径。
     * @param points 紧密排列的 xy 点坐标，长度须为偶数。
     * @param out 可选输出数组，长度须为 points.length / 2；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；结果与同步 `worley2` 一致。
     */
    static async worley2Async(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 2, 'worley', { seed }, true);
    }
    /**
     * 异步三维最近特征点距离采样；GPU 没有 Worley 内核，走分块 CPU 异步路径。
     * @param points 紧密排列的 xyz 点坐标，长度须为 3 的倍数。
     * @param out 可选输出数组，长度须为 points.length / 3；可与输入共享内存。
     * @param seed 噪声种子，默认 0。
     * @returns 解析为结果数组的 Promise；结果与同步 `worley3` 一致。
     */
    static async worley3Async(points: ArrayLike<number>, out?: Float32Array, seed = 0) {
        return pointBatch(points, out, 3, 'worley', { seed }, true);
    }
    /**
     * 异步分形山脊点列采样；GPU 路径可用时使用 GPU（逐位一致性请用同步方法），否则回退分块 CPU 异步。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 解析为结果数组的 Promise。
     */
    static async ridgedAsync(points: ArrayLike<number>, out?: Float32Array, options: NoisePointOptions = {}) {
        return fractalBatch('ridged', points, out, options, true);
    }
    /**
     * 异步分形湍流点列采样；GPU 路径可用时使用 GPU（逐位一致性请用同步方法），否则回退分块 CPU 异步。
     * @param points 紧密排列的点坐标，按推断维度解释为 xy 或 xyz。
     * @param out 可选输出数组，长度须等于点数量；也参与三维维度推断。
     * @param options 分形与维度选项，默认 {}。
     * @returns 解析为结果数组的 Promise。
     */
    static async turbulenceAsync(points: ArrayLike<number>, out?: Float32Array, options: NoisePointOptions = {}) {
        return fractalBatch('turbulence', points, out, options, true);
    }
    /**
     * 异步批量坐标偏移；GPU 没有矢量噪声内核，走分块 CPU 异步路径，允许原地写入。
     * @param points 紧密排列的二维 xy 或三维 xyz 点坐标。
     * @param out 可选输出数组，长度须与 points 相同；允许与输入共享内存。
     * @param options 维度、强度与种子选项，默认 {}。
     * @returns 解析为偏移后坐标数组的 Promise，结果与同步 `domainWarp` 一致。
     */
    static async domainWarpAsync(
        points: ArrayLike<number>,
        out?: Float32Array,
        options: {
            /** 点列维度，默认 2。 */
            dimension?: Dimension;
            /** 每轴位移强度倍率，默认 0.5。 */
            strength?: number;
            /** 基础种子，默认 0。 */
            seed?: number;
        } = {}
    ) {
        return vectorBatch('domainWarp', points, out, options.dimension ?? 2, options.seed ?? 0, options.strength, true);
    }
    /**
     * 异步批量旋度噪声；GPU 没有矢量噪声内核，走分块 CPU 异步路径，三维点列须显式传 dimension: 3。
     * @param points 紧密排列的二维 xy 或三维 xyz 点坐标。
     * @param out 可选输出数组，长度须与 points 相同；允许与输入共享内存。
     * @param options 维度与种子选项，默认 {}。
     * @returns 解析为旋度向量数组的 Promise，结果与同步 `curlNoise` 一致。
     */
    static async curlNoiseAsync(
        points: ArrayLike<number>,
        out?: Float32Array,
        options: {
            /** 点列维度，默认 2；三维点列必须显式指定 3。 */
            dimension?: Dimension;
            /** 基础种子，默认 0。 */
            seed?: number;
        } = {}
    ) {
        return vectorBatch('curlNoise', points, out, options.dimension ?? 2, options.seed ?? 0, .5, true);
    }
    /**
     * 二维单通道纹理，默认 Perlin。
     * @param w 纹理宽度（正整数）。
     * @param h 纹理高度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 w * h。
     * @returns 行主序二维纹理数组。
     */
    static generateTexture2D(w: number, h: number, options: NoiseBatchOptions = {}, out?: Float32Array) {
        return grid(2, w, h, 1, 'perlin', options, out, false) as Float32Array;
    }
    /**
     * 三维单通道纹理，深度为 1 时仍取三维切片。
     * @param w 纹理宽度（正整数）。
     * @param h 纹理高度（正整数）。
     * @param d 纹理深度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 w * h * d。
     * @returns 按 x、y、z 由快到慢排列的立体纹理数组。
     */
    static generateTexture3D(w: number, h: number, d: number, options: NoiseBatchOptions = {}, out?: Float32Array) {
        return grid(3, w, h, d, 'perlin', options, out, false) as Float32Array;
    }
    /**
     * 二维地形高度图，默认 fbm。
     * @param w 宽度（正整数）。
     * @param h 高度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 w * h。
     * @returns 行主序高度图数组。
     */
    static generateHeightMap(w: number, h: number, options: NoiseBatchOptions = {}, out?: Float32Array) {
        return grid(2, w, h, 1, 'fbm', options, out, false) as Float32Array;
    }
    /**
     * 三维密度场，默认 fbm。
     * @param w 宽度（正整数）。
     * @param h 高度（正整数）。
     * @param d 深度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 w * h * d。
     * @returns 按 x、y、z 由快到慢排列的密度场数组。
     */
    static generateDensityField(w: number, h: number, d: number, options: NoiseBatchOptions = {}, out?: Float32Array) {
        return grid(3, w, h, d, 'fbm', options, out, false) as Float32Array;
    }
    /**
     * 异步二维纹理，直接回读连续数组，无行填充。
     * @param w 纹理宽度（正整数）。
     * @param h 纹理高度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 w * h。
     * @returns 解析为行主序纹理数组的 Promise；GPU 路径可用时使用 GPU，否则回退 CPU。
     */
    static async generateTexture2DAsync(w: number, h: number, options: NoiseBatchOptions = {}, out?: Float32Array) {
        return grid(2, w, h, 1, 'perlin', options, out, true);
    }
    /**
     * 异步三维纹理，直接回读连续数组，无行填充。
     * @param w 纹理宽度（正整数）。
     * @param h 纹理高度（正整数）。
     * @param d 纹理深度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 w * h * d。
     * @returns 解析为按 x、y、z 连续排列的纹理数组的 Promise。
     */
    static async generateTexture3DAsync(w: number, h: number, d: number, options: NoiseBatchOptions = {}, out?: Float32Array) {
        return grid(3, w, h, d, 'perlin', options, out, true);
    }
    /**
     * 异步生成地形并回读。
     * @param w 宽度（正整数）。
     * @param h 高度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 w * h。
     * @returns 解析为行主序高度图数组的 Promise。
     */
    static async generateHeightMapAsync(w: number, h: number, options: NoiseBatchOptions = {}, out?: Float32Array) {
        return grid(2, w, h, 1, 'fbm', options, out, true);
    }
    /**
     * 异步生成密度场并回读。
     * @param w 宽度（正整数）。
     * @param h 高度（正整数）。
     * @param d 深度（正整数）。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 w * h * d。
     * @returns 解析为连续密度场数组的 Promise。
     */
    static async generateDensityFieldAsync(w: number, h: number, d: number, options: NoiseBatchOptions = {}, out?: Float32Array) {
        return grid(3, w, h, d, 'fbm', options, out, true);
    }
}

/**
 * 推断点列维度并执行分形批量采样。
 * @param mode 分形模式：'fbm'、'ridged' 或 'turbulence'。
 * @param points 紧密排列的点列坐标。
 * @param out 可选输出数组；当 options.dimension 未指定时，用于辅助判断是否为三维点列。
 * @param options 点列分形选项，包括维度、层数、振幅增益与种子。
 * @param async 是否走异步 GPU 优先路径。
 * @returns 同步路径返回输出数组；异步路径返回解析为输出数组的 Promise。
 */
function fractalBatch(mode: 'fbm' | 'ridged' | 'turbulence', points: ArrayLike<number>, out: Float32Array | undefined,
    options: NoisePointOptions, async: boolean) {
    const dim = options.dimension ?? (out && out.length * 3 === points.length ? 3 : 2);
    return pointBatch(points, out, dim, mode, options, async);
}
