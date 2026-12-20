import { Vector2 } from './vector2.js';
import { Vector3 } from './vector3.js';
import { NoiseBatch, type NoiseBatchOptions } from './compute/noise.js';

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
 * 取数值的小数部分，负数同样按向下取整计算。
 * @param n 待取小数部分的数值。
 * @returns 位于 [0, 1) 的小数部分。
 */
const fract = (n: number) => n - Math.floor(n);
/**
 * Perlin 噪声的五次缓动曲线。
 * @param t 插值参数，通常位于 [0, 1]。
 * @returns 缓动后的权重值。
 */
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/**
 * 线性插值。
 * @param a 起点值。
 * @param b 终点值。
 * @param t 插值比例，0 返回 a，1 返回 b。
 * @returns 线性插值结果。
 */
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/**
 * 将整数格点、附加分量与种子混合为 32 位无符号哈希；与 GPU 实现保持一致。
 * @param x 第一维格点坐标，按位解释为有符号整数。
 * @param y 第二维格点坐标。
 * @param z 第三维格点坐标；缺失时传 0。
 * @param w 附加分量，用于区分 Worley 特征点坐标等不同用途。
 * @param seed 噪声种子，取低 32 位参与混合。
 * @returns 32 位无符号整数哈希值。
 */
function hash(x: number, y: number, z: number, w: number, seed: number): number {
    let h = Math.imul(seed, 0x9e3779b1) + 0x165667b1;
    h = Math.imul(h ^ x, 0x85ebca77);
    h = Math.imul(h ^ y, 0xc2b2ae3d);
    h = Math.imul(h ^ z, 0x27d4eb2f);
    h = Math.imul(h ^ w, 0x165667b1);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
    return (h ^ (h >>> 16)) >>> 0;
}
/**
 * 计算二维整数哈希对应的梯度与偏移向量的点积。
 * @param h 哈希值，低位选择梯度方向。
 * @param x 相对格点的 x 偏移。
 * @param y 相对格点的 y 偏移。
 * @returns 梯度点积结果。
 */
function gradient2(h: number, x: number, y: number): number {
    const a = h & 1 ? -x : x,
        b = h & 2 ? -y : y;
    return h & 4 ? (a + b) * Math.SQRT1_2 : h & 8 ? a : b;
}
/**
 * 计算三维整数哈希对应的梯度与偏移向量的点积。
 * @param h 哈希值，低位选择梯度方向。
 * @param x 相对格点的 x 偏移。
 * @param y 相对格点的 y 偏移。
 * @param z 相对格点的 z 偏移。
 * @returns 梯度点积结果。
 */
function gradient3(h: number, x: number, y: number, z: number): number {
    const axis = (h >>> 2) % 3;
    const a = axis === 0 ? y : x,
        b = axis === 2 ? y : z;
    return (h & 1 ? -a : a) + (h & 2 ? -b : b);
}
/**
 * 计算四维整数哈希对应的梯度与偏移向量的点积。
 * @param h 哈希值，低位选择梯度方向。
 * @param x 相对格点的 x 偏移。
 * @param y 相对格点的 y 偏移。
 * @param z 相对格点的 z 偏移。
 * @param w 相对格点的 w 偏移。
 * @returns 梯度点积结果。
 */
function gradient4(h: number, x: number, y: number, z: number, w: number): number {
    const axis = (h >>> 3) & 3;
    const a = axis === 0 ? y : x,
        b = axis < 2 ? z : y,
        c = axis === 3 ? z : w;
    return (h & 1 ? -a : a) + (h & 2 ? -b : b) + (h & 4 ? -c : c);
}

/**
 * Perlin 2D 噪声，返回约 [-1,1]。
 * @param x 第一维坐标。
 * @param y 第二维坐标。
 * @param seed 噪声种子，默认 0。
 * @returns 约位于 [-1, 1] 的二维 Perlin 噪声值。
 */
function perlin2(x: number, y: number, seed = 0): number {
    const X = Math.floor(x),
        Y = Math.floor(y),
        fx = fract(x),
        fy = fract(y),
        u = fade(fx),
        v = fade(fy);
    /**
     * 计算局部格点 (X + i, Y + j) 的梯度贡献。
     * @param i 相对当前胞元原点的 x 方向格点偏移。
     * @param j 相对当前胞元原点的 y 方向格点偏移。
     * @returns 该格点的梯度点积。
     */
    const g = (i: number, j: number) => gradient2(hash(X + i, Y + j, 0, 0, seed), fx - i, fy - j);
    return lerp(lerp(g(0, 0), g(1, 0), u), lerp(g(0, 1), g(1, 1), u), v) * 0.70710678;
}
/**
 * Perlin 3D 噪声，返回约 [-1,1]。
 * @param x 第一维坐标。
 * @param y 第二维坐标。
 * @param z 第三维坐标。
 * @param seed 噪声种子，默认 0。
 * @returns 约位于 [-1, 1] 的三维 Perlin 噪声值。
 */
function perlin3(x: number, y: number, z: number, seed = 0): number {
    const X = Math.floor(x),
        Y = Math.floor(y),
        Z = Math.floor(z),
        fx = fract(x),
        fy = fract(y),
        fz = fract(z),
        u = fade(fx),
        v = fade(fy),
        w = fade(fz);
    /**
     * 计算三维局部格点 (X + i, Y + j, Z + k) 的梯度贡献。
     * @param i x 方向格点偏移。
     * @param j y 方向格点偏移。
     * @param k z 方向格点偏移。
     * @returns 该格点的梯度点积。
     */
    const g = (i: number, j: number, k: number) =>
        gradient3(hash(X + i, Y + j, Z + k, 0, seed), fx - i, fy - j, fz - k);
    return (
        lerp(
            lerp(lerp(g(0, 0, 0), g(1, 0, 0), u), lerp(g(0, 1, 0), g(1, 1, 0), u), v),
            lerp(lerp(g(0, 0, 1), g(1, 0, 1), u), lerp(g(0, 1, 1), g(1, 1, 1), u), v),
            w
        ) * 0.57735027
    );
}
/**
 * 将坐标斜切至整数网格。按胞内分量的秩逐次跨轴，遍历 n+1 个单纯形顶点。
 * @param p 待求值的坐标数组，函数执行期间会原地改写其内容。
 * @param seed 噪声种子。
 * @returns 归一化后的单纯形梯度噪声值，约位于 [-1, 1]。
 */
function simplex(p: number[], seed: number): number {
    const n = p.length,
        root = Math.sqrt(n + 1);
    const skew = (p.reduce((a, b) => a + b, 0) * (root - 1)) / n;
    const unskew = (1 - 1 / root) / n;
    const cell = p.map((v) => Math.floor(v + skew));
    const offset = cell.reduce((a, b) => a + b, 0) * unskew;
    const local = p.map((v, i) => v - cell[i] + offset);
    const rank = new Array<number>(n).fill(0);
    for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
            if (local[i] >= local[j]) rank[i]++;
            else rank[j]++;
        }
    let sum = 0;
    for (let k = 0; k <= n; k++) {
        let falloff = 0.5;
        for (let i = 0; i < n; i++) {
            const step = rank[i] >= n - k ? 1 : 0;
            if (k > 0 && rank[i] === n - k) cell[i]++;
            p[i] = local[i] - step + k * unskew;
            falloff -= p[i] * p[i];
        }
        if (falloff <= 0) continue;
        const h = hash(cell[0], cell[1], cell[2] ?? 0, cell[3] ?? 0, seed);
        const dot =
            n === 2
                ? gradient2(h, p[0], p[1])
                : n === 3
                  ? gradient3(h, p[0], p[1], p[2])
                  : gradient4(h, p[0], p[1], p[2], p[3]);
        sum += falloff ** 4 * dot;
    }
    return sum * (n === 2 ? 96 : n === 3 ? 70 : 60);
}
/**
 * 计算到最近特征点的欧氏距离，并按胞元对角线归一化；每个整数胞元包含一个伪随机特征点。
 * @param x 第一维坐标。
 * @param y 第二维坐标。
 * @param z 第三维坐标；传 undefined 时按二维计算。
 * @param seed 噪声种子。
 * @returns 二维或三维最近特征点距离。
 */
function worley(x: number, y: number, z: number | undefined, seed: number): number {
    const X = Math.floor(x),
        Y = Math.floor(y),
        Z = z === undefined ? 0 : Math.floor(z),
        fz = z ?? 0;
    let distance = z === undefined ? 2 : 3;
    const depth = z === undefined ? 0 : 2;
    // 每个胞元含一个点，最近点距离不超过当前胞元对角线；第 3 圈及以外无需搜索。
    for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
            for (let k = -depth; k <= depth; k++) {
                const cx = X + i,
                    cy = Y + j,
                    cz = Z + k;
                const dx = Math.max(cx - x, x - cx - 1, 0),
                    dy = Math.max(cy - y, y - cy - 1, 0);
                const dz = Math.max(cz - fz, fz - cz - 1, 0);
                if (dx * dx + dy * dy + dz * dz >= distance) continue;
                const px = cx - x + hash(cx, cy, cz, 1, seed) / 0x100000000;
                const py = cy - y + hash(cx, cy, cz, 2, seed) / 0x100000000;
                const pz = depth ? cz - fz + hash(cx, cy, cz, 3, seed) / 0x100000000 : 0;
                distance = Math.min(distance, px * px + py * py + pz * pz);
            }
    return Math.sqrt(distance / (depth ? 3 : 2));
}
/**
 * 按指定模式叠加多层 Perlin 噪声，并除以振幅总和归一化。
 * @param mode 分形模式：'fbm' 为分形布朗运动，'ridged' 为山脊噪声，'turbulence' 为湍流噪声。
 * @param x 第一维坐标。
 * @param y 第二维坐标。
 * @param z 第三维坐标；也可传入 FractalOptions 对象作为分形选项并退化为二维采样。
 * @param options 分形选项；仅当 z 不是选项对象时生效，默认 {}。
 * @returns 归一化后的分形噪声值。
 */
function fractal(
    mode: 'fbm' | 'ridged' | 'turbulence',
    x: number,
    y: number,
    z?: number | FractalOptions,
    options: FractalOptions = {}
): number {
    const { octaves = 5, lacunarity = 2, gain = 0.5, seed = 0 } = typeof z === 'object' ? z : options;
    if (
        !Number.isInteger(octaves) ||
        octaves < 1 ||
        octaves > 32 ||
        !Number.isFinite(lacunarity) ||
        lacunarity <= 0 ||
        !Number.isFinite(gain) ||
        gain < 0
    )
        throw new RangeError('无效的分形参数。');
    let total = 0,
        amplitude = 1,
        frequency = 1,
        normalization = 0;
    for (let i = 0; i < octaves; i++) {
        const v =
            typeof z === 'number'
                ? perlin3(x * frequency, y * frequency, z * frequency, seed)
                : perlin2(x * frequency, y * frequency, seed);
        const signal = mode === 'fbm' ? v : mode === 'turbulence' ? Math.abs(v) : (1 - Math.abs(v)) ** 2;
        total += signal * amplitude;
        normalization += amplitude;
        amplitude *= gain;
        frequency *= lacunarity;
    }
    return total / normalization;
}

/**
 * 在三维场中偏移坐标；strength 为每轴位移倍率。
 * @param x 原始 x 坐标。
 * @param y 原始 y 坐标。
 * @param z 原始 z 坐标。
 * @param strength 每轴位移强度倍率，默认 0.5。
 * @param seed 基础种子，默认 0。
 * @returns 偏移后的三维坐标向量。
 */
function domainWarp(x: number, y: number, z: number, strength?: number, seed?: number): Vector3;
/**
 * 在二维场中偏移坐标；strength 为每轴位移倍率。
 * @param x 原始 x 坐标。
 * @param y 原始 y 坐标。
 * @param z 不使用；显式传入 undefined 以选择二维重载。
 * @param strength 每轴位移强度倍率，默认 0.5。
 * @param seed 基础种子，默认 0。
 * @returns 偏移后的二维坐标向量。
 */
function domainWarp(x: number, y: number, z?: undefined, strength?: number, seed?: number): Vector2;
/**
 * 在二维或三维场中偏移坐标的共享实现。
 * @param x 原始 x 坐标。
 * @param y 原始 y 坐标。
 * @param z 可选 z 坐标；省略时按二维处理。
 * @param strength 每轴位移强度倍率，默认 0.5。
 * @param seed 基础种子，默认 0；各轴偏移分别使用 seed、seed+1、seed+2。
 * @returns 二维或三维偏移坐标向量。
 */
function domainWarp(x: number, y: number, z?: number, strength = 0.5, seed = 0): Vector2 | Vector3 {
    if (z === undefined)
        return new Vector2(x + strength * perlin2(x + 17.2, y, seed), y + strength * perlin2(x, y + 43.1, seed + 1));
    return new Vector3(
        x + strength * perlin3(x + 17.2, y, z, seed),
        y + strength * perlin3(x, y + 43.1, z, seed + 1),
        z + strength * perlin3(x, y, z + 71.7, seed + 2)
    );
}

/**
 * 以中心差分计算三维向量势的旋度。
 * @param x 原始 x 坐标。
 * @param y 原始 y 坐标。
 * @param z 原始 z 坐标。
 * @param seed 基础种子，默认 0；三个势分量分别使用 seed、seed+1、seed+2。
 * @returns 旋度向量，即无散度三维向量场。
 */
function curlNoise(x: number, y: number, z: number, seed?: number): Vector3;
/**
 * 以中心差分计算二维流函数的旋转梯度。
 * @param x 原始 x 坐标。
 * @param y 原始 y 坐标。
 * @param z 不使用；显式传入 undefined 以选择二维重载。
 * @param seed 基础种子，默认 0。
 * @returns 旋转梯度向量，即无散度二维向量场。
 */
function curlNoise(x: number, y: number, z?: undefined, seed?: number): Vector2;
/**
 * 以中心差分计算二维旋转梯度或三维旋度的共享实现，差分步长为 1e-3。
 * @param x 原始 x 坐标。
 * @param y 原始 y 坐标。
 * @param z 可选 z 坐标；省略时按二维处理。
 * @param seed 基础种子，默认 0。
 * @returns 二维旋转梯度或三维旋度向量。
 */
function curlNoise(x: number, y: number, z?: number, seed = 0): Vector2 | Vector3 {
    const e = 1e-3;
    if (z === undefined)
        return new Vector2(
            (perlin2(x, y + e, seed) - perlin2(x, y - e, seed)) / (2 * e),
            (perlin2(x - e, y, seed) - perlin2(x + e, y, seed)) / (2 * e)
        );
    /**
     * 以中心差分估计指定向量势分量的偏导数。
     * @param component 向量势分量偏移，与基础种子相加后作为该分量种子。
     * @param dx x 方向差分步长。
     * @param dy y 方向差分步长。
     * @param dz z 方向差分步长。
     * @returns 该分量在该方向上的偏导数估计。
     */
    const derivative = (component: number, dx: number, dy: number, dz: number) =>
        (perlin3(x + dx, y + dy, z + dz, seed + component) - perlin3(x - dx, y - dy, z - dz, seed + component)) /
        (2 * e);
    return new Vector3(
        derivative(2, 0, e, 0) - derivative(1, 0, 0, e),
        derivative(0, 0, 0, e) - derivative(2, e, 0, 0),
        derivative(1, e, 0, 0) - derivative(0, 0, e, 0)
    );
}

/** 常用噪声与分形变体。 */
export const Noise = {
    /** 二维 Perlin 噪声。 */
    perlin2,
    /** 三维 Perlin 噪声。 */
    perlin3,
    /**
     * 二维单纯形梯度噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param seed 噪声种子，默认 0。
     * @returns 二维单纯形梯度噪声值，约位于 [-1, 1]。
     */
    simplex2: (x: number, y: number, seed = 0) => simplex([x, y], seed),
    /**
     * 三维单纯形梯度噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @param seed 噪声种子，默认 0。
     * @returns 三维单纯形梯度噪声值，约位于 [-1, 1]。
     */
    simplex3: (x: number, y: number, z: number, seed = 0) => simplex([x, y, z], seed),
    /**
     * 四维单纯形梯度噪声，第四维可作为时间参数。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @param w 第四维坐标，可作为时间参数。
     * @param seed 噪声种子，默认 0。
     * @returns 四维单纯形梯度噪声值，约位于 [-1, 1]。
     */
    simplex4: (x: number, y: number, z: number, w: number, seed = 0) => simplex([x, y, z, w], seed),
    /**
     * 二维最近特征点距离，按胞元对角线归一化。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param seed 噪声种子，默认 0。
     * @returns 二维最近特征点距离。
     */
    worley2: (x: number, y: number, seed = 0) => worley(x, y, undefined, seed),
    /**
     * 三维最近特征点距离，按胞元对角线归一化。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @param seed 噪声种子，默认 0。
     * @returns 三维最近特征点距离。
     */
    worley3: (x: number, y: number, z: number, seed = 0) => worley(x, y, z, seed),
    /**
     * 二维或三维分形布朗运动，逐层加权并归一化。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 可选第三维坐标；也可传入 FractalOptions 对象作为选项并退化为二维。
     * @param options 分形选项；仅当 z 不是选项对象时生效。
     * @returns 归一化后的分形布朗运动值。
     */
    fbm: (x: number, y: number, z?: number | FractalOptions, options?: FractalOptions) =>
        fractal('fbm', x, y, z, options),
    /**
     * 各层先取山脊形状再叠加。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 可选第三维坐标；也可传入 FractalOptions 对象作为选项并退化为二维。
     * @param options 分形选项；仅当 z 不是选项对象时生效。
     * @returns 归一化后的山脊分形噪声值。
     */
    ridged: (x: number, y: number, z?: number | FractalOptions, options?: FractalOptions) =>
        fractal('ridged', x, y, z, options),
    /**
     * 各层先取绝对值再叠加。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 可选第三维坐标；也可传入 FractalOptions 对象作为选项并退化为二维。
     * @param options 分形选项；仅当 z 不是选项对象时生效。
     * @returns 归一化后的湍流分形噪声值。
     */
    turbulence: (x: number, y: number, z?: number | FractalOptions, options?: FractalOptions) =>
        fractal('turbulence', x, y, z, options),
    /** 二维或三维域扭曲，将坐标沿噪声场偏移。 */
    domainWarp,
    /** 二维旋转梯度或三维旋度噪声。 */
    curlNoise,
    /**
     * 生成行主序单通道纹理，默认 Perlin。
     * @param width 纹理宽度（像素）。
     * @param height 纹理高度（像素）。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 width * height，可用于原地复用。
     * @returns 按行主序排列的单通道 Float32Array 纹理。
     */
    generateTexture2D(width: number, height: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array {
        return NoiseBatch.generateTexture2D(width, height, options, out);
    },
    /**
     * 生成三维连续噪声纹理。
     * @param width 宽度。
     * @param height 高度。
     * @param depth 深度。
     * @param options 网格采样选项，默认 mode 为 'perlin'。
     * @param out 可选输出数组，长度须为 width * height * depth。
     * @returns 按 x、y、z 由快到慢排列的三维纹理数组。
     */
    generateTexture3D(width: number, height: number, depth: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array {
        return NoiseBatch.generateTexture3D(width, height, depth, options, out);
    },
    /**
     * 生成二维 fbm 高度图。
     * @param width 宽度。
     * @param height 高度。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 width * height。
     * @returns 行主序高度图数组。
     */
    generateHeightMap(width: number, height: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array {
        return NoiseBatch.generateHeightMap(width, height, options, out);
    },
    /**
     * 生成三维 fbm 密度场。
     * @param width 宽度。
     * @param height 高度。
     * @param depth 深度。
     * @param options 网格采样选项，默认 mode 为 'fbm'。
     * @param out 可选输出数组，长度须为 width * height * depth。
     * @returns 按 x、y、z 由快到慢排列的密度场数组。
     */
    generateDensityField(width: number, height: number, depth: number, options?: NoiseBatchOptions, out?: Float32Array): Float32Array {
        return NoiseBatch.generateDensityField(width, height, depth, options, out);
    }
};

/** 固定 seed 的 Perlin 噪声对象。 */
export class PerlinNoise {
    /**
     * 创建固定种子的 Perlin 噪声对象。
     * @param seed 噪声种子，默认 0；取低 32 位参与哈希。
     */
    constructor(
        /** 固定的噪声种子，默认 0；参与哈希时取低 32 位。 */
        public readonly seed = 0
    ) {}
    /**
     * 采样二维 Perlin 噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @returns 约位于 [-1, 1] 的二维 Perlin 噪声值。
     */
    perlin2(x: number, y: number): number {
        return Noise.perlin2(x, y, this.seed);
    }
    /**
     * 采样三维 Perlin 噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @returns 约位于 [-1, 1] 的三维 Perlin 噪声值。
     */
    perlin3(x: number, y: number, z: number): number {
        return Noise.perlin3(x, y, z, this.seed);
    }
    /**
     * `perlin2` 的别名。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @returns 约位于 [-1, 1] 的二维 Perlin 噪声值。
     */
    noise2D(x: number, y: number): number {
        return this.perlin2(x, y);
    }
    /**
     * `perlin3` 的别名。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @returns 约位于 [-1, 1] 的三维 Perlin 噪声值。
     */
    noise3D(x: number, y: number, z: number): number {
        return this.perlin3(x, y, z);
    }
}
/** 固定 seed 的 Simplex 噪声对象。 */
export class SimplexNoise {
    /**
     * 创建固定种子的 Simplex 噪声对象。
     * @param seed 噪声种子，默认 0；取低 32 位参与哈希。
     */
    constructor(
        /** 固定的噪声种子，默认 0；参与哈希时取低 32 位。 */
        public readonly seed = 0
    ) {}
    /**
     * 采样二维单纯形梯度噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @returns 约位于 [-1, 1] 的二维单纯形噪声值。
     */
    simplex2(x: number, y: number): number {
        return Noise.simplex2(x, y, this.seed);
    }
    /**
     * 采样三维单纯形梯度噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @returns 约位于 [-1, 1] 的三维单纯形噪声值。
     */
    simplex3(x: number, y: number, z: number): number {
        return Noise.simplex3(x, y, z, this.seed);
    }
    /**
     * 采样四维单纯形梯度噪声。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @param w 第四维坐标，可作为时间参数。
     * @returns 约位于 [-1, 1] 的四维单纯形噪声值。
     */
    simplex4(x: number, y: number, z: number, w: number): number {
        return Noise.simplex4(x, y, z, w, this.seed);
    }
    /**
     * `simplex2` 的别名。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @returns 约位于 [-1, 1] 的二维单纯形噪声值。
     */
    noise2D(x: number, y: number): number {
        return this.simplex2(x, y);
    }
    /**
     * `simplex3` 的别名。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @returns 约位于 [-1, 1] 的三维单纯形噪声值。
     */
    noise3D(x: number, y: number, z: number): number {
        return this.simplex3(x, y, z);
    }
    /**
     * `simplex4` 的别名。
     * @param x 第一维坐标。
     * @param y 第二维坐标。
     * @param z 第三维坐标。
     * @param w 第四维坐标，可作为时间参数。
     * @returns 约位于 [-1, 1] 的四维单纯形噪声值。
     */
    noise4D(x: number, y: number, z: number, w: number): number {
        return this.simplex4(x, y, z, w);
    }
}
