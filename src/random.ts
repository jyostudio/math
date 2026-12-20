import { Quaternion } from './quaternion.js';
import { Vector2 } from './vector2.js';
import { Vector3 } from './vector3.js';

/** 可用安全整数、任意精度整数或字符串标识种子与子流。 */
export type RandomSeed = number | bigint | string;
/** 两种 Xoshiro 均使用 starstar 输出变换。 */
export type RandomAlgorithm = 'pcg32' | 'xoshiro128**' | 'xoshiro256**';
/** JSON 可序列化的快照，含 Box–Muller 尚未消费的第二个样本。 */
export interface RandomState {
    /** 生成器算法标识。 */
    algorithm: RandomAlgorithm;
    /** 归一化后的 64 位种子，以十进制字符串保存。 */
    seed: string;
    /** 归一化后的 64 位流编号，以十进制字符串保存。 */
    stream: string;
    /** 当前状态字的十进制字符串数组：PCG32 为两项，Xoshiro 为四项（xoshiro128** 为 32 位字，xoshiro256** 为 64 位字）。 */
    words: string[];
    /** Box–Muller 尚未消费的第二个正态样本；无缓存时为 null。 */
    spare: number | null;
}

const U32 = 0x100000000;
const MASK = (1n << 64n) - 1n;
const STEP = 0x9e3779b97f4a7c15n;
const TAU = Math.PI * 2;

/**
 * 将种子、流编号或标签归一化为 64 位无符号整数。
 * 字符串使用 64 位 FNV-1a 哈希；数字必须为安全整数。
 * @param value 待归一化的种子、流编号或标签。
 * @returns 截取低 64 位后的 `bigint`。
 */
function word(value: RandomSeed): bigint {
    if (typeof value === 'string') {
        let h = 0xcbf29ce484222325n;
        for (let i = 0; i < value.length; i++) h = ((h ^ BigInt(value.charCodeAt(i))) * 0x100000001b3n) & MASK;
        return h;
    }
    if (typeof value === 'number' && !Number.isSafeInteger(value)) throw new RangeError('种子必须为安全整数。');
    return BigInt(value) & MASK;
}

/**
 * SplitMix64 将相近的种子展开为初始状态。
 * @param x 输入的 64 位整数。
 * @returns 混合后的 64 位无符号整数。
 */
function mix(x: bigint): bigint {
    x = ((x ^ (x >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK;
    x = ((x ^ (x >> 27n)) * 0x94d049bb133111ebn) & MASK;
    return x ^ (x >> 31n);
}

/**
 * 将 64 位无符号整数循环左移指定位数。
 * @param n 待旋转的 64 位整数。
 * @param k 左移位数，按 64 取模。
 * @returns 循环左移后的 64 位无符号整数。
 */
function rotl64(n: bigint, k: bigint): bigint {
    return ((n << k) | (n >> (64n - k))) & MASK;
}

/** 用于游戏地图和粒子的可复现伪随机流，不适用于加密。 */
export class Random {
    /** 当前使用的伪随机数算法。 */
    #algorithm: RandomAlgorithm;
    /** 归一化后的 64 位初始种子。 */
    #seed: bigint;
    /** 归一化后的 64 位流编号。 */
    #stream: bigint;
    /** PCG32 与 xoshiro256** 使用的 64 位状态字数组。 */
    #words: bigint[] = [];
    /** xoshiro128** 使用的四个 32 位状态字。 */
    #small = new Uint32Array(4);
    /** Box–Muller 尚未消费的第二个正态样本；无缓存时为 null。 */
    #spare: number | null = null;

    /**
     * 创建伪随机数生成器。
     * PCG32 的流编号按低 63 位解释；默认流 54 与 PCG 参考示例一致。
     * @param seed 初始种子，默认 0；数字必须为安全整数，字符串使用 64 位 FNV-1a 哈希。
     * @param algorithm 算法名称，默认 'pcg32'。
     * @param stream 流编号，默认 54；PCG32 按低 63 位使用，同时参与 Xoshiro 的种子展开。
     */
    constructor(seed: RandomSeed = 0, algorithm: RandomAlgorithm = 'pcg32', stream: RandomSeed = 54) {
        this.#algorithm = algorithm;
        this.#seed = word(seed);
        this.#stream = word(stream);
        if (algorithm === 'pcg32') {
            this.#words = [0n, ((this.#stream << 1n) | 1n) & MASK];
            this.nextUint32();
            this.#words[0] = (this.#words[0] + this.#seed) & MASK;
            this.nextUint32();
        } else if (algorithm === 'xoshiro128**' || algorithm === 'xoshiro256**') {
            let x = this.#seed ^ mix(this.#stream);
            for (let i = 0; i < 4; i++) {
                x = (x + STEP) & MASK;
                if (algorithm === 'xoshiro128**') this.#small[i] = Number(mix(x) & 0xffffffffn);
                else this.#words.push(mix(x));
            }
            if (algorithm === 'xoshiro128**' && !this.#small.some(Boolean)) this.#small[0] = 1;
        } else throw new RangeError('未知的随机算法。');
    }

    /**
     * 当前算法。
     * @returns 当前使用的伪随机算法名称。
     */
    get algorithm(): RandomAlgorithm {
        return this.#algorithm;
    }

    /**
     * 无符号 32 位整数；xoshiro256** 取输出的高 32 位。
     * @returns [0, 2³²) 区间内的均匀无符号 32 位整数。
     */
    nextUint32(): number {
        const s = this.#words;
        if (this.#algorithm === 'pcg32') {
            const old = s[0];
            s[0] = (old * 6364136223846793005n + s[1]) & MASK;
            const x = Number((((old >> 18n) ^ old) >> 27n) & 0xffffffffn);
            const rot = Number(old >> 59n);
            return ((x >>> rot) | (x << (-rot & 31))) >>> 0;
        }
        if (this.#algorithm === 'xoshiro128**') {
            const a = this.#small;
            const n = Math.imul(a[1], 5);
            const result = Math.imul((n << 7) | (n >>> 25), 9);
            const t = a[1] << 9;
            a[2] ^= a[0];
            a[3] ^= a[1];
            a[1] ^= a[2];
            a[0] ^= a[3];
            a[2] ^= t;
            a[3] = (a[3] << 11) | (a[3] >>> 21);
            return result >>> 0;
        }
        const result = (rotl64((s[1] * 5n) & MASK, 7n) * 9n) & MASK;
        const t = (s[1] << 17n) & MASK;
        s[2] ^= s[0];
        s[3] ^= s[1];
        s[1] ^= s[2];
        s[0] ^= s[3];
        s[2] ^= t;
        s[3] = rotl64(s[3], 45n);
        return Number(result >> 32n);
    }

    /**
     * 均匀采样 [0,1)。
     * @returns [0, 1) 区间内均匀分布的浮点数。
     */
    next(): number {
        return this.nextUint32() / U32;
    }

    /**
     * 均匀采样 [min,max)，单参数表示上界。
     * @param min 下界（含）；省略 max 时作为上界使用且下界自动取 0，默认 1。
     * @param max 可选上界（不含）；省略时取 min 作为上界。
     * @returns [min, max) 区间内均匀分布的浮点数。
     */
    nextFloat(min = 1, max?: number): number {
        if (max === undefined) {
            max = min;
            min = 0;
        }
        if (!(min <= max) || !Number.isFinite(max - min)) throw new RangeError('无效的浮点边界。');
        return min + this.next() * (max - min);
    }

    /**
     * 拒绝采样 [min,max) 整数，无参数取 uint32，单参数表示上界，跨度至多 2³²。
     * @param min 下界（含）；省略 max 时作为上界使用且下界自动取 0，默认 2³²。
     * @param max 可选上界（不含）；省略时取 min 作为上界。
     * @returns [min, max) 区间内均匀分布的整数。
     */
    nextInt(min = U32, max?: number): number {
        if (max === undefined) {
            max = min;
            min = 0;
        }
        const span = max - min;
        if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || span <= 0 || span > U32) {
            throw new RangeError('无效的整数边界。');
        }
        const limit = U32 - (U32 % span);
        let v: number;
        do v = this.nextUint32();
        while (v >= limit);
        return min + (v % span);
    }

    /**
     * 指定均值与标准差的正态样本。
     * @param mean 均值，默认 0，必须为有限数。
     * @param stddev 标准差，默认 1；必须为非负有限数。
     * @returns 服从 N(mean, stddev²) 的随机样本。
     */
    nextGaussian(mean = 0, stddev = 1): number {
        if (!Number.isFinite(mean) || !Number.isFinite(stddev) || stddev < 0)
            throw new RangeError('无效的正态分布参数。');
        let v = this.#spare;
        if (v === null) {
            const r = Math.sqrt(-2 * Math.log1p(-this.next())),
                angle = TAU * this.next();
            this.#spare = r * Math.sin(angle);
            v = r * Math.cos(angle);
        } else this.#spare = null;
        return mean + stddev * v;
    }

    /**
     * 按面积均匀采样单位圆盘。
     * @returns 单位圆盘内按面积均匀分布的二维点。
     */
    insideUnitCircle(): Vector2 {
        const r = Math.sqrt(this.next()),
            angle = TAU * this.next();
        return new Vector2(r * Math.cos(angle), r * Math.sin(angle));
    }

    /**
     * 按体积均匀采样单位实心球。
     * @returns 单位实心球内按体积均匀分布的三维点。
     */
    insideUnitSphere(): Vector3 {
        return this.#sphere(Math.cbrt(this.next()));
    }

    /**
     * 按面积均匀采样单位球面。
     * @returns 单位球面上按面积均匀分布的三维点。
     */
    onUnitSphere(): Vector3 {
        return this.#sphere(1);
    }

    /**
     * 以给定半径在球体内或球面上采样。
     * @param radius 目标球半径；传入 1 时得到球面均匀样本，传入 `cbrt(u)` 时得到球内按体积均匀的样本。
     * @returns 以原点为球心、指定半径球体上的均匀随机三维点。
     */
    #sphere(radius: number): Vector3 {
        const z = 2 * this.next() - 1,
            angle = TAU * this.next();
        const r = radius * Math.sqrt(1 - z * z);
        return new Vector3(r * Math.cos(angle), r * Math.sin(angle), radius * z);
    }

    /**
     * 在所有三维旋转中均匀采样，返回单位四元数。
     * @returns 均匀随机三维旋转对应的单位四元数。
     */
    rotation(): Quaternion {
        const u = this.next(),
            a = TAU * this.next(),
            b = TAU * this.next();
        const r = Math.sqrt(1 - u),
            s = Math.sqrt(u);
        return new Quaternion(r * Math.sin(a), r * Math.cos(a), s * Math.sin(b), s * Math.cos(b));
    }

    /**
     * Fisher–Yates 原地洗牌，返回传入数组。
     * @param array 待洗牌的数组，会被原地修改。
     * @returns 传入的同一数组引用，元素顺序已随机打乱。
     */
    shuffle<T>(array: T[]): T[] {
        for (let i = array.length - 1; i > 0; i--) {
            const j = this.nextInt(i + 1);
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    /**
     * 子流由初始种子、父流编号和标签决定，不消费父流。
     * @param label 子流标签，可为安全整数、bigint 或字符串。
     * @returns 与父流相互独立的新 Random 实例。
     */
    fork(label: RandomSeed): Random {
        return new Random(this.#seed, this.#algorithm, mix((this.#stream + STEP + word(label)) & MASK));
    }

    /**
     * 保存独立快照。
     * @returns 可 JSON 序列化的状态快照，包含算法、种子、流编号、状态字与正态缓存。
     */
    saveState(): RandomState {
        const words = this.#algorithm === 'xoshiro128**' ? Array.from(this.#small, String) : this.#words.map(String);
        return {
            algorithm: this.#algorithm,
            seed: String(this.#seed),
            stream: String(this.#stream),
            words,
            spare: this.#spare
        };
    }

    /**
     * 保存快照的简写。
     * @returns 与 `saveState` 相同的状态快照。
     */
    save(): RandomState {
        return this.saveState();
    }

    /**
     * 恢复快照，拒绝无效字长、全零 Xoshiro 状态及损坏的高斯缓存。
     * @param state 待恢复的状态快照，会校验数值范围、状态字长度与流编号一致性。
     * @returns 当前实例，便于链式调用。
     */
    restore(state: RandomState): this {
        const { algorithm, words, spare } = state;
        const seed = BigInt(state.seed),
            stream = BigInt(state.stream);
        const random = new Random(seed, algorithm, stream);
        const values = Array.from(words, BigInt);
        const small = algorithm === 'xoshiro128**';
        if (
            seed < 0n ||
            seed > MASK ||
            stream < 0n ||
            stream > MASK ||
            values.length !== (algorithm === 'pcg32' ? 2 : 4) ||
            values.some((v) => v < 0n || v > (small ? 0xffffffffn : MASK)) ||
            (algorithm === 'pcg32' ? values[1] !== random.#words[1] : !values.some(Boolean)) ||
            (spare !== null && !Number.isFinite(spare))
        )
            throw new RangeError('无效的随机状态。');
        this.#algorithm = algorithm;
        this.#seed = seed;
        this.#stream = stream;
        this.#spare = spare;
        if (small) this.#small.set(values.map(Number));
        else this.#words = values;
        return this;
    }

    /**
     * 与 saveState 对应的恢复操作。
     * @param state 待恢复的状态快照。
     * @returns 当前实例，便于链式调用。
     */
    restoreState(state: RandomState): this {
        return this.restore(state);
    }

    /**
     * 从快照创建新实例。
     * @param state 用于初始化新实例的状态快照。
     * @returns 已恢复到该快照的新 Random 实例。
     */
    static fromState(state: RandomState): Random {
        return new Random().restore(state);
    }
}

/** 几何采样与低差异序列。 */
export const Sampling = {
    /**
     * 圆盘内均匀采样。
     * @param random 提供随机数的生成器。
     * @returns 单位圆盘内按面积均匀分布的二维点。
     */
    insideUnitCircle(random: Random): Vector2 {
        return random.insideUnitCircle();
    },
    /**
     * 圆周上均匀采样。
     * @param random 提供随机数的生成器。
     * @returns 单位圆周上按角度均匀分布的二维点。
     */
    onUnitCircle(random: Random): Vector2 {
        const a = TAU * random.next();
        return new Vector2(Math.cos(a), Math.sin(a));
    },
    /**
     * 球体内均匀采样。
     * @param random 提供随机数的生成器。
     * @returns 单位实心球内按体积均匀分布的三维点。
     */
    insideUnitSphere(random: Random): Vector3 {
        return random.insideUnitSphere();
    },
    /**
     * 球面上均匀采样。
     * @param random 提供随机数的生成器。
     * @returns 单位球面上按面积均匀分布的三维点。
     */
    onUnitSphere(random: Random): Vector3 {
        return random.onUnitSphere();
    },
    /**
     * 以 +Z 为法线的余弦加权半球采样。
     * @param random 提供随机数的生成器。
     * @returns 以 +Z 为法线、按余弦加权的单位半球方向向量。
     */
    cosineHemisphere(random: Random): Vector3 {
        const { x, y } = random.insideUnitCircle();
        return new Vector3(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y)));
    },
    /**
     * 均匀旋转采样。
     * @param random 提供随机数的生成器。
     * @returns 均匀随机三维旋转对应的单位四元数。
     */
    rotation(random: Random): Quaternion {
        return random.rotation();
    },
    /**
     * 三角形内按面积均匀采样。
     * @param random 提供随机数的生成器。
     * @param a 三角形第一个顶点。
     * @param b 三角形第二个顶点。
     * @param c 三角形第三个顶点。
     * @returns 三角形内按面积均匀分布的三维点。
     */
    triangle(random: Random, a: Vector3, b: Vector3, c: Vector3): Vector3 {
        const u = Math.sqrt(random.next()),
            v = u * random.next();
        return new Vector3(
            a.x * (1 - u) + b.x * (u - v) + c.x * v,
            a.y * (1 - u) + b.y * (u - v) + c.y * v,
            a.z * (1 - u) + b.z * (u - v) + c.z * v
        );
    },
    /**
     * 按指定基数取 Halton 序列的一维分量；多维应选互质基数。
     * @param index 非负安全整数采样下标。
     * @param base 大于等于 2 的安全整数基数，多维序列应选择互质基数。
     * @returns 第 index 项的一维 Halton 低差异序列值，位于 [0, 1)。
     */
    halton(index: number, base: number): number {
        if (!Number.isSafeInteger(index) || index < 0 || !Number.isSafeInteger(base) || base < 2) {
            throw new RangeError('无效的 Halton 索引或基数。');
        }
        let result = 0,
            weight = 1;
        while (index > 0) {
            weight /= base;
            result += weight * (index % base);
            index = Math.floor(index / base);
        }
        return result;
    }
};

/** 常见概率分布采样。 */
export const Distribution = {
    /**
     * 区间均匀分布。
     * @param random 提供随机数的生成器。
     * @param min 下界（含），默认 0。
     * @param max 上界（不含），默认 1。
     * @returns [min, max) 区间内均匀分布的样本。
     */
    uniform(random: Random, min = 0, max = 1): number {
        return random.nextFloat(min, max);
    },
    /**
     * 正态分布。
     * @param random 提供随机数的生成器。
     * @param mean 均值，默认 0。
     * @param stddev 标准差，默认 1。
     * @returns 服从均值为 mean、标准差为 stddev 的正态分布样本。
     */
    normal(random: Random, mean = 0, stddev = 1): number {
        return random.nextGaussian(mean, stddev);
    },
    /**
     * 指数分布，lambda 为单位时间内平均事件数。
     * @param random 提供随机数的生成器。
     * @param lambda 事件发生率，必须为正的有限数，默认 1。
     * @returns 服从参数为 lambda 的指数分布样本，均值为 1 / lambda。
     */
    exponential(random: Random, lambda = 1): number {
        if (!(lambda > 0) || !Number.isFinite(lambda)) throw new RangeError('无效的速率。');
        return -Math.log1p(-random.next()) / lambda;
    },
    /**
     * 以给定概率返回 true。
     * @param random 提供随机数的生成器。
     * @param probability 返回 true 的概率，范围 [0, 1]，默认 0.5。
     * @returns 以 probability 的概率为 true 的布尔值。
     */
    bernoulli(random: Random, probability = 0.5): boolean {
        if (!(probability >= 0 && probability <= 1)) throw new RangeError('无效的概率。');
        return random.next() < probability;
    },
    /**
     * 按非负权重返回索引；至少一个权重须为正。
     * @param random 提供随机数的生成器。
     * @param weights 非负权重数组，至少一个元素为正且总和须为有限数。
     * @returns 按 weights 比例随机选中的下标。
     */
    weightedIndex(random: Random, weights: readonly number[]): number {
        let total = 0;
        for (const w of weights) {
            if (w < 0) throw new RangeError('权重不能为负数。');
            total += w;
        }
        if (!(total > 0) || !Number.isFinite(total)) throw new RangeError('无效的权重总和。');
        const sample = total * random.next();
        let cumulative = 0,
            last = 0;
        for (let i = 0; i < weights.length; i++) {
            if (weights[i] > 0) last = i;
            cumulative += weights[i];
            if (sample < cumulative) return i;
        }
        return last;
    },
    /**
     * 利用泊松分布的可加性分段采样，适合粒子计数；期望复杂度 O(lambda)，上限 100000。
     * @param random 提供随机数的生成器。
     * @param lambda 泊松分布均值，范围 [0, 100000]。
     * @returns 服从泊松分布的非负整数样本。
     */
    poisson(random: Random, lambda: number): number {
        if (!(lambda >= 0 && lambda <= 100000)) throw new RangeError('无效的泊松速率。');
        let count = 0;
        for (let remaining = lambda; remaining > 0; remaining -= 20) {
            const limit = Math.exp(-Math.min(20, remaining));
            let p = 1;
            while ((p *= random.next()) > limit) count++;
        }
        return count;
    }
};
