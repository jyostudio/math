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
/** 用于游戏地图和粒子的可复现伪随机流，不适用于加密。 */
export declare class Random {
    #private;
    /**
     * 创建伪随机数生成器。
     * PCG32 的流编号按低 63 位解释；默认流 54 与 PCG 参考示例一致。
     * @param seed 初始种子，默认 0；数字必须为安全整数，字符串使用 64 位 FNV-1a 哈希。
     * @param algorithm 算法名称，默认 'pcg32'。
     * @param stream 流编号，默认 54；PCG32 按低 63 位使用，同时参与 Xoshiro 的种子展开。
     */
    constructor(seed?: RandomSeed, algorithm?: RandomAlgorithm, stream?: RandomSeed);
    /**
     * 当前算法。
     * @returns 当前使用的伪随机算法名称。
     */
    get algorithm(): RandomAlgorithm;
    /**
     * 无符号 32 位整数；xoshiro256** 取输出的高 32 位。
     * @returns [0, 2³²) 区间内的均匀无符号 32 位整数。
     */
    nextUint32(): number;
    /**
     * 均匀采样 [0,1)。
     * @returns [0, 1) 区间内均匀分布的浮点数。
     */
    next(): number;
    /**
     * 均匀采样 [min,max)，单参数表示上界。
     * @param min 下界（含）；省略 max 时作为上界使用且下界自动取 0，默认 1。
     * @param max 可选上界（不含）；省略时取 min 作为上界。
     * @returns [min, max) 区间内均匀分布的浮点数。
     */
    nextFloat(min?: number, max?: number): number;
    /**
     * 拒绝采样 [min,max) 整数，无参数取 uint32，单参数表示上界，跨度至多 2³²。
     * @param min 下界（含）；省略 max 时作为上界使用且下界自动取 0，默认 2³²。
     * @param max 可选上界（不含）；省略时取 min 作为上界。
     * @returns [min, max) 区间内均匀分布的整数。
     */
    nextInt(min?: number, max?: number): number;
    /**
     * 指定均值与标准差的正态样本。
     * @param mean 均值，默认 0，必须为有限数。
     * @param stddev 标准差，默认 1；必须为非负有限数。
     * @returns 服从 N(mean, stddev²) 的随机样本。
     */
    nextGaussian(mean?: number, stddev?: number): number;
    /**
     * 按面积均匀采样单位圆盘。
     * @returns 单位圆盘内按面积均匀分布的二维点。
     */
    insideUnitCircle(): Vector2;
    /**
     * 按体积均匀采样单位实心球。
     * @returns 单位实心球内按体积均匀分布的三维点。
     */
    insideUnitSphere(): Vector3;
    /**
     * 按面积均匀采样单位球面。
     * @returns 单位球面上按面积均匀分布的三维点。
     */
    onUnitSphere(): Vector3;
    /**
     * 在所有三维旋转中均匀采样，返回单位四元数。
     * @returns 均匀随机三维旋转对应的单位四元数。
     */
    rotation(): Quaternion;
    /**
     * Fisher–Yates 原地洗牌，返回传入数组。
     * @param array 待洗牌的数组，会被原地修改。
     * @returns 传入的同一数组引用，元素顺序已随机打乱。
     */
    shuffle<T>(array: T[]): T[];
    /**
     * 子流由初始种子、父流编号和标签决定，不消费父流。
     * @param label 子流标签，可为安全整数、bigint 或字符串。
     * @returns 与父流相互独立的新 Random 实例。
     */
    fork(label: RandomSeed): Random;
    /**
     * 保存独立快照。
     * @returns 可 JSON 序列化的状态快照，包含算法、种子、流编号、状态字与正态缓存。
     */
    saveState(): RandomState;
    /**
     * 保存快照的简写。
     * @returns 与 `saveState` 相同的状态快照。
     */
    save(): RandomState;
    /**
     * 恢复快照，拒绝无效字长、全零 Xoshiro 状态及损坏的高斯缓存。
     * @param state 待恢复的状态快照，会校验数值范围、状态字长度与流编号一致性。
     * @returns 当前实例，便于链式调用。
     */
    restore(state: RandomState): this;
    /**
     * 与 saveState 对应的恢复操作。
     * @param state 待恢复的状态快照。
     * @returns 当前实例，便于链式调用。
     */
    restoreState(state: RandomState): this;
    /**
     * 从快照创建新实例。
     * @param state 用于初始化新实例的状态快照。
     * @returns 已恢复到该快照的新 Random 实例。
     */
    static fromState(state: RandomState): Random;
}
/** 几何采样与低差异序列。 */
export declare const Sampling: {
    /**
     * 圆盘内均匀采样。
     * @param random 提供随机数的生成器。
     * @returns 单位圆盘内按面积均匀分布的二维点。
     */
    insideUnitCircle(random: Random): Vector2;
    /**
     * 圆周上均匀采样。
     * @param random 提供随机数的生成器。
     * @returns 单位圆周上按角度均匀分布的二维点。
     */
    onUnitCircle(random: Random): Vector2;
    /**
     * 球体内均匀采样。
     * @param random 提供随机数的生成器。
     * @returns 单位实心球内按体积均匀分布的三维点。
     */
    insideUnitSphere(random: Random): Vector3;
    /**
     * 球面上均匀采样。
     * @param random 提供随机数的生成器。
     * @returns 单位球面上按面积均匀分布的三维点。
     */
    onUnitSphere(random: Random): Vector3;
    /**
     * 以 +Z 为法线的余弦加权半球采样。
     * @param random 提供随机数的生成器。
     * @returns 以 +Z 为法线、按余弦加权的单位半球方向向量。
     */
    cosineHemisphere(random: Random): Vector3;
    /**
     * 均匀旋转采样。
     * @param random 提供随机数的生成器。
     * @returns 均匀随机三维旋转对应的单位四元数。
     */
    rotation(random: Random): Quaternion;
    /**
     * 三角形内按面积均匀采样。
     * @param random 提供随机数的生成器。
     * @param a 三角形第一个顶点。
     * @param b 三角形第二个顶点。
     * @param c 三角形第三个顶点。
     * @returns 三角形内按面积均匀分布的三维点。
     */
    triangle(random: Random, a: Vector3, b: Vector3, c: Vector3): Vector3;
    /**
     * 按指定基数取 Halton 序列的一维分量；多维应选互质基数。
     * @param index 非负安全整数采样下标。
     * @param base 大于等于 2 的安全整数基数，多维序列应选择互质基数。
     * @returns 第 index 项的一维 Halton 低差异序列值，位于 [0, 1)。
     */
    halton(index: number, base: number): number;
};
/** 常见概率分布采样。 */
export declare const Distribution: {
    /**
     * 区间均匀分布。
     * @param random 提供随机数的生成器。
     * @param min 下界（含），默认 0。
     * @param max 上界（不含），默认 1。
     * @returns [min, max) 区间内均匀分布的样本。
     */
    uniform(random: Random, min?: number, max?: number): number;
    /**
     * 正态分布。
     * @param random 提供随机数的生成器。
     * @param mean 均值，默认 0。
     * @param stddev 标准差，默认 1。
     * @returns 服从均值为 mean、标准差为 stddev 的正态分布样本。
     */
    normal(random: Random, mean?: number, stddev?: number): number;
    /**
     * 指数分布，lambda 为单位时间内平均事件数。
     * @param random 提供随机数的生成器。
     * @param lambda 事件发生率，必须为正的有限数，默认 1。
     * @returns 服从参数为 lambda 的指数分布样本，均值为 1 / lambda。
     */
    exponential(random: Random, lambda?: number): number;
    /**
     * 以给定概率返回 true。
     * @param random 提供随机数的生成器。
     * @param probability 返回 true 的概率，范围 [0, 1]，默认 0.5。
     * @returns 以 probability 的概率为 true 的布尔值。
     */
    bernoulli(random: Random, probability?: number): boolean;
    /**
     * 按非负权重返回索引；至少一个权重须为正。
     * @param random 提供随机数的生成器。
     * @param weights 非负权重数组，至少一个元素为正且总和须为有限数。
     * @returns 按 weights 比例随机选中的下标。
     */
    weightedIndex(random: Random, weights: readonly number[]): number;
    /**
     * 利用泊松分布的可加性分段采样，适合粒子计数；期望复杂度 O(lambda)，上限 100000。
     * @param random 提供随机数的生成器。
     * @param lambda 泊松分布均值，范围 [0, 100000]。
     * @returns 服从泊松分布的非负整数样本。
     */
    poisson(random: Random, lambda: number): number;
};
