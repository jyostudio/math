import type { WithResult } from "./internal/overload.js";
import List from "@jyostudio/list";
import type { NumericArray } from "./internal/batch-types.js";
import { Vector4Buffer } from "./buffers.js";
import { Matrix } from "./matrix.js";
import { Quaternion } from "./quaternion.js";
import { Vector2 } from "./vector2.js";
import { Vector3 } from "./vector3.js";
/** 用于延迟编译构造器重载的内部符号。 */
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 定义具有四个组件的矢量。
 * @class
 */
export declare class Vector4 {
    #private;
    /**
     * 同步变换连续数组或带步长的缓冲区，允许原地写入。
     * @param source 输入 `Vector4Buffer` 或连续数值数组。
     * @param matrix 用于变换的矩阵。
     * @param destination 接收结果的同类型缓冲区或数组，可与 `source` 相同。
     * @returns 写入结果后的 `destination`（原引用）。
     */
    static transformBatch<T extends Vector4Buffer | NumericArray>(source: Vector4Buffer | NumericArray, matrix: Matrix, destination: T): T;
    /**
     * 可在 WebGPU 上执行的异步版本；完成前不要改写输入或输出。
     * @param source 输入 `Vector4Buffer` 或连续数值数组。
     * @param matrix 用于变换的矩阵。
     * @param destination 接收结果的同类型缓冲区或数组，可与 `source` 相同。
     * @returns 计算完成后解析为 `destination`（原引用）的 Promise。
     */
    static transformBatchAsync<T extends Vector4Buffer | NumericArray>(source: Vector4Buffer | NumericArray, matrix: Matrix, destination: T): Promise<T>;
    /**
     * 返回所有组件均设置为一的 Vector4。
     * @returns 分量为 `(1, 1, 1, 1)` 的新实例。
     */
    static get one(): Vector4;
    /**
     * 返回 Vector4 (0, 0, 0, 1)。
     * @returns 分量为 `(0, 0, 0, 1)` 的新实例。
     */
    static get unitW(): Vector4;
    /**
     * 返回 Vector4 (1, 0, 0, 0)。
     * @returns 分量为 `(1, 0, 0, 0)` 的新实例。
     */
    static get unitX(): Vector4;
    /**
     * 返回 Vector4 (0, 1, 0, 0)。
     * @returns 分量为 `(0, 1, 0, 0)` 的新实例。
     */
    static get unitY(): Vector4;
    /**
     * 返回 Vector4 (0, 0, 1, 0)。
     * @returns 分量为 `(0, 0, 1, 0)` 的新实例。
     */
    static get unitZ(): Vector4;
    /**
     * 返回所有组件均设置为零的 Vector4。
     * @returns 分量为 `(0, 0, 0, 0)` 的新实例。
     */
    static get zero(): Vector4;
    /**
     * 获取矢量的 x 分量。
     * @returns x 分量。
     */
    get x(): number;
    /**
     * 设置矢量的 x 分量。
     * @param value 新的 x 分量。
     */
    set x(value: number);
    /**
     * 获取矢量的 y 分量。
     * @returns y 分量。
     */
    get y(): number;
    /**
     * 设置矢量的 y 分量。
     * @param value 新的 y 分量。
     */
    set y(value: number);
    /**
     * 获取矢量的 z 分量。
     * @returns z 分量。
     */
    get z(): number;
    /**
     * 设置矢量的 z 分量。
     * @param value 新的 z 分量。
     */
    set z(value: number);
    /**
     * 获取矢量的 w 分量。
     * @returns w 分量。
     */
    get w(): number;
    /**
     * 设置矢量的 w 分量。
     * @param value 新的 w 分量。
     */
    set w(value: number);
    /**
     * 新建一个所有分量均为零的 Vector4 实例。
     */
    constructor();
    /**
     * 新建 Vector4 实例。
     * @param value 所有 x、y、z、w 分量的初始化值。
     */
    constructor(value: number);
    /**
     * 初始化新的 Vector4 实例。
     * @param x 矢量 x 分量的初始值。
     * @param y 矢量 y 分量的初始值。
     * @param z 矢量 z 分量的初始值。
     * @param w 矢量 w 分量的初始值。
     */
    constructor(x: number, y: number, z: number, w: number);
    /**
     * 初始化新的 Vector4 实例。
     * @param value 提供 x、y 分量初始值的二维矢量。
     * @param z 矢量 z 分量的初始值。
     * @param w 矢量 w 分量的初始值。
     */
    constructor(value: Vector2, z: number, w: number);
    /**
     * 初始化新的 Vector4 实例。
     * @param value 提供 x、y、z 分量初始值的三维矢量。
     * @param w 矢量 w 分量的初始值。
     */
    constructor(value: Vector3, w: number);
    /**
     * 结构化构造函数。
     * @returns Vector4 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): Vector4;
    /**
     * 延迟编译并分派构造器重载，按参数签名初始化实例分量。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 按 x、y、z、w 顺序迭代当前矢量的分量。
     * @returns 依次产出四个分量的迭代器。
     */
    [Symbol.iterator](): IterableIterator<number>;
    /**
     * 读取 xy 分量的独立副本；赋值时仅修改这些分量。
     * @returns 包含当前 x、y 分量的新 Vector2 实例。
     */
    get xy(): Vector2;
    /**
     * 设置 x、y 分量，保持 z、w 分量不变。
     * @param value 提供新 x、y 分量的二维矢量。
     */
    set xy(value: Vector2);
    /**
     * 读取 xz 分量的独立副本；赋值时仅修改这些分量。
     * @returns 包含当前 x、z 分量的新 Vector2 实例。
     */
    get xz(): Vector2;
    /**
     * 设置 x、z 分量，保持 y、w 分量不变。
     * @param value 第一个分量写入 x，第二个分量写入 z。
     */
    set xz(value: Vector2);
    /**
     * 读取 yz 分量的独立副本；赋值时仅修改这些分量。
     * @returns 包含当前 y、z 分量的新 Vector2 实例。
     */
    get yz(): Vector2;
    /**
     * 设置 y、z 分量，保持 x、w 分量不变。
     * @param value 第一个分量写入 y，第二个分量写入 z。
     */
    set yz(value: Vector2);
    /**
     * 读取 xyz 分量的独立副本；赋值时仅修改这些分量。
     * @returns 包含当前 x、y、z 分量的新 Vector3 实例。
     */
    get xyz(): Vector3;
    /**
     * 设置 x、y、z 分量，保持 w 分量不变。
     * @param value 提供新 x、y、z 分量的三维矢量。
     */
    set xyz(value: Vector3);
    /**
     * 从数组的元素偏移处读取，支持复用结果向量。
     * @param array 提供四个连续分量的数组或类数组对象。
     * @param offset 起始元素偏移，必须为非负安全整数，默认 `0`。
     * @param result 可选结果向量；传入时覆盖其分量并返回同一实例。
     * @returns 读取或写入后的结果向量。
     */
    static fromArray(array: ArrayLike<number>, offset?: number, result?: Vector4): Vector4;
    /**
     * 按记录索引读取向量缓冲区（含 SoA、带步长视图）或连续浮点数组。
     * @param buffer 输入 `Vector4Buffer` 或按记录连续存放的数值数组。
     * @param index 记录索引，默认 `0`；连续数组要求为非负安全整数。
     * @param result 可选结果向量；传入时覆盖其分量并返回同一实例。
     * @returns 读取或写入后的结果向量。
     */
    static fromBuffer(buffer: Vector4Buffer | NumericArray, index?: number, result?: Vector4): Vector4;
    /**
     * 按 x、y、z、w 顺序导出到新数组。
     * @returns 包含四个分量的新数组。
     */
    toArray(): number[];
    /**
     * 按分量顺序导出，并从指定元素偏移写入已有数组。
     * @param array 接收分量的数组或类型化数组。
     * @param offset 起始元素偏移，必须为非负安全整数，默认 `0`。
     * @returns 写入后的同一 `array`。
     */
    toArray<T extends number[] | NumericArray>(array: T, offset?: number): T;
    /**
     * 导出到单精度浮点数组。
     * @param array 接收分量的单精度浮点数组；省略时分配长度为 `4` 的新数组。
     * @param offset 起始元素偏移，默认 `0`；数组须有足够容量。
     * @returns 写入后的同一 `Float32Array`。
     */
    toFloat32Array(array?: Float32Array, offset?: number): Float32Array;
    /**
     * 导出到双精度浮点数组。
     * @param array 接收分量的双精度浮点数组；省略时分配长度为 `4` 的新数组。
     * @param offset 起始元素偏移，默认 `0`；数组须有足够容量。
     * @returns 写入后的同一 `Float64Array`。
     */
    toFloat64Array(array?: Float64Array, offset?: number): Float64Array;
    /**
     * 逐分量取绝对值。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入绝对值后的结果矢量。
     */
    static abs(value: Vector4, result?: Vector4): Vector4;
    /**
     * 逐分量向下取整。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入向下取整分量后的结果矢量。
     */
    static floor(value: Vector4, result?: Vector4): Vector4;
    /**
     * 逐分量向上取整。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入向上取整分量后的结果矢量。
     */
    static ceil(value: Vector4, result?: Vector4): Vector4;
    /**
     * 逐分量四舍五入（半值向正无穷取整）。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入四舍五入分量后的结果矢量。
     */
    static round(value: Vector4, result?: Vector4): Vector4;
    /**
     * 逐分量截去小数部分。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入截断分量后的结果矢量。
     */
    static trunc(value: Vector4, result?: Vector4): Vector4;
    /**
     * 逐分量取符号。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入符号值（`-1`、`0` 或 `1`）后的结果矢量。
     */
    static sign(value: Vector4, result?: Vector4): Vector4;
    /**
     * 逐分量取平方根。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入平方根后的结果矢量。
     */
    static sqrt(value: Vector4, result?: Vector4): Vector4;
    /**
     * 逐分量计算自然指数。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入自然指数值后的结果矢量。
     */
    static exp(value: Vector4, result?: Vector4): Vector4;
    /**
     * 逐分量求倒数，保留 IEEE 754 零除行为。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入倒数后的结果矢量。
     */
    static reciprocal(value: Vector4, result?: Vector4): Vector4;
    /**
     * 逐分量求幂，支持标量或每个分量各自的指数。
     * @param value 提供底数的源矢量。
     * @param exponent 标量指数，或逐分量提供指数的矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入幂运算结果后的结果矢量。
     */
    static pow(value: Vector4, exponent: number | Vector4, result?: Vector4): Vector4;
    /**
     * 返回最小分量。
     * @param value 源矢量。
     * @returns 四个分量中的最小值。
     */
    static minComponent(value: Vector4): number;
    /**
     * 返回最大分量。
     * @param value 源矢量。
     * @returns 四个分量中的最大值。
     */
    static maxComponent(value: Vector4): number;
    /**
     * 返回所有分量之和。
     * @param value 源矢量。
     * @returns 四个分量之和。
     */
    static sum(value: Vector4): number;
    /**
     * 判断各分量的绝对误差是否均在容差内。
     * @param a 第一个矢量。
     * @param b 第二个矢量。
     * @param epsilon 每个分量允许的最大绝对误差，默认 `1e-6`。
     * @returns 四个分量的绝对误差都不超过 `epsilon` 时返回 `true`。
     */
    static approximately(a: Vector4, b: Vector4, epsilon?: number): boolean;
    /**
     * 判断所有分量是否均为有限数。
     * @param value 源矢量。
     * @returns 四个分量均为有限数时返回 `true`。
     */
    static isFinite(value: Vector4): boolean;
    /**
     * 判断是否存在 NaN 分量。
     * @param value 源矢量。
     * @returns 任一分量为 `NaN` 时返回 `true`。
     */
    static isNaN(value: Vector4): boolean;
    /**
     * 判断欧几里得长度是否不超过容差，默认精确判断零向量。
     * @param value 源矢量。
     * @param epsilon 长度容差，默认 `0`。
     * @returns 长度不超过 `epsilon` 时返回 `true`。
     */
    static isZero(value: Vector4, epsilon?: number): boolean;
    /**
     * 尝试单位化；非有限或长度不超过容差时返回 `false`，保持 `result` 不变。
     * @param value 源矢量。
     * @param result 接收单位化结果的矢量。
     * @param epsilon 长度容差，默认 `0`。
     * @returns 成功单位化并写入 `result` 时返回 `true`。
     */
    static tryNormalize(value: Vector4, result: Vector4, epsilon?: number): boolean;
    /**
     * 安全单位化；退化时复制 `fallback`，未指定时写入零向量。
     * @param value 源矢量。
     * @param fallback 退化时使用的备用方向；省略时使用零向量。
     * @param result 接收结果的矢量，默认新建零向量。
     * @param epsilon 长度容差，默认 `0`。
     * @returns 写入单位化结果或退化回退值后的 `result`。
     */
    static normalizeSafe(value: Vector4, fallback?: Vector4, result?: Vector4, epsilon?: number): Vector4;
    /**
     * 将两个矢量相加。
     * @param value1 第一个源矢量。
     * @param value2 第二个源矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入两个源矢量之和并返回 `void`。
     * @returns 省略 `result` 时返回新的结果矢量；传入 `result` 时原地写入并返回 `void`。
     */
    static add: WithResult<[value1: Vector4, value2: Vector4], Vector4>;
    /**
     * 返回四维三角形中由质心（重心）坐标指定点的四维笛卡尔坐标。
     * @param value1 包含三角形顶点 1 的四维笛卡尔坐标的 Vector4。
     * @param value2 包含三角形顶点 2 的四维笛卡尔坐标的 Vector4。
     * @param value3 包含三角形顶点 3 的四维笛卡尔坐标的 Vector4。
     * @param amount1 质心坐标 b2，用于表达趋向顶点 2 的权重因子（在 value2 中指定）。
     * @param amount2 质心坐标 b3，用于表达趋向顶点 3 的权重因子（在 value3 中指定）。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入指定点的四维笛卡尔坐标并返回 `void`。
     * @returns 省略 `result` 时返回指定点的四维笛卡尔坐标；传入 `result` 时原地写入并返回 `void`。
     */
    static barycentric: WithResult<[value1: Vector4, value2: Vector4, value3: Vector4, amount1: number, amount2: number], Vector4>;
    /**
     * 用指定的位置执行 Catmull-Rom 插值。
     * @param value1 插值中的第一个位置。
     * @param value2 插值中的第二个位置。
     * @param value3 插值中的第三个位置。
     * @param value4 插值中的第四个位置。
     * @param amount 权重因子。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入 Catmull-Rom 插值结果并返回 `void`。
     * @returns 省略 `result` 时返回新的插值结果；传入 `result` 时原地写入并返回 `void`。
     */
    static catmullRom: WithResult<[value1: Vector4, value2: Vector4, value3: Vector4, value4: Vector4, amount: number], Vector4>;
    /**
     * 将值限制在指定范围内。
     * @param value1 逐分量待限制的源矢量。
     * @param min 提供各分量下界的矢量。
     * @param max 提供各分量上界的矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入限制后的分量并返回 `void`。
     * @returns 省略 `result` 时返回新的限制结果；传入 `result` 时原地写入并返回 `void`。
     */
    static clamp: WithResult<[value1: Vector4, min: Vector4, max: Vector4], Vector4>;
    /**
     * 计算两个矢量之间的距离。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 两个矢量之间的距离。
     */
    static distance: (value1: Vector4, value2: Vector4) => number;
    /**
     * 计算两个矢量之间距离的平方。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 两个矢量各分量差值的平方和。
     */
    static distanceSquared: (value1: Vector4, value2: Vector4) => number;
    /**
     * 将矢量除以标量或另一个矢量；支持省略或传入 `result` 输出矢量的两种重载。
     * @param value1 源矢量。
     * @param divider 标量除数，用于 `(value1, divider[, result])` 重载。
     * @param value2 逐分量除数矢量，用于 `(value1, value2[, result])` 重载。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入相除结果并返回 `void`。
     * @returns 省略 `result` 时返回新的相除结果；传入 `result` 时原地写入并返回 `void`。
     */
    static divide: WithResult<[value1: Vector4, divider: number], Vector4> & WithResult<[value1: Vector4, value2: Vector4], Vector4>;
    /**
     * 计算两个矢量的点积。
     * @param vector1 源矢量。
     * @param vector2 源矢量。
     * @returns 点积。
     */
    static dot: (vector1: Vector4, vector2: Vector4) => number;
    /**
     * 执行 Hermite 样条插值。
     * @param value1 源位置矢量。
     * @param tangent1 源切线矢量。
     * @param value2 源位置矢量。
     * @param tangent2 源切线矢量。
     * @param amount 权重因子。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入 Hermite 插值结果并返回 `void`。
     * @returns 省略 `result` 时返回新的插值结果；传入 `result` 时原地写入并返回 `void`。
     */
    static hermite: WithResult<[value1: Vector4, tangent1: Vector4, value2: Vector4, tangent2: Vector4, amount: number], Vector4>;
    /**
     * 在两个矢量之间执行线性插值。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param amount 指示 value2 权重的 0 到 1 之间的值。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入插值结果并返回 `void`。
     * @returns 省略 `result` 时返回新的插值结果；传入 `result` 时原地写入并返回 `void`。
     */
    static lerp: WithResult<[value1: Vector4, value2: Vector4, amount: number], Vector4>;
    /**
     * 从每个匹配的组件对中返回包含最大值的矢量。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入逐分量最大值并返回 `void`。
     * @returns 省略 `result` 时返回新的最大值矢量；传入 `result` 时原地写入并返回 `void`。
     */
    static max: WithResult<[value1: Vector4, value2: Vector4], Vector4>;
    /**
     * 从每个匹配的组件对中返回包含最小值的矢量。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入逐分量最小值并返回 `void`。
     * @returns 省略 `result` 时返回新的最小值矢量；传入 `result` 时原地写入并返回 `void`。
     */
    static min: WithResult<[value1: Vector4, value2: Vector4], Vector4>;
    /**
     * 将矢量乘以标量或另一个矢量；支持省略或传入 `result` 输出矢量的两种重载。
     * @param value1 源矢量。
     * @param scaleFactor 标量乘数，用于 `(value1, scaleFactor[, result])` 重载。
     * @param value2 逐分量乘数矢量，用于 `(value1, value2[, result])` 重载。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入相乘结果并返回 `void`。
     * @returns 省略 `result` 时返回新的相乘结果；传入 `result` 时原地写入并返回 `void`。
     */
    static multiply: WithResult<[value1: Vector4, scaleFactor: number], Vector4> & WithResult<[value1: Vector4, value2: Vector4], Vector4>;
    /**
     * 返回指向反方向的矢量。
     * @param value 源矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入取反结果并返回 `void`。
     * @returns 省略 `result` 时返回新的取反结果；传入 `result` 时原地写入并返回 `void`。
     */
    static negate: WithResult<[value: Vector4], Vector4>;
    /**
     * 将指定矢量单位化。
     * @param vector 源 Vector4。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入单位化结果并返回 `void`。
     * @returns 省略 `result` 时返回新的单位矢量；传入 `result` 时原地写入并返回 `void`。
     */
    static normalize: WithResult<[vector: Vector4], Vector4>;
    /**
     * 使用三次方程计算两个值之间的插值。
     * @param value1 源值。
     * @param value2 源值。
     * @param amount 权重值。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入平滑插值结果并返回 `void`。
     * @returns 省略 `result` 时返回新的插值结果；传入 `result` 时原地写入并返回 `void`。
     */
    static smoothStep: WithResult<[value1: Vector4, value2: Vector4, amount: number], Vector4>;
    /**
     * 将一个矢量减去一个矢量。
     * @param value1 被减矢量。
     * @param value2 减去的矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入相减结果并返回 `void`。
     * @returns 省略 `result` 时返回新的相减结果；传入 `result` 时原地写入并返回 `void`。
     */
    static subtract: WithResult<[value1: Vector4, value2: Vector4], Vector4>;
    /**
     * 将整批向量变换到等长、同精度的缓冲区。
     * @param source 输入 Vector4 缓冲区。
     * @param matrix 用于变换的矩阵。
     * @param destination 接收结果的等长同精度 Vector4 缓冲区，可与 `source` 相同。
     */
    static transform(source: Vector4Buffer, matrix: Matrix, destination: Vector4Buffer): void;
    /**
     * 通过给定 Matrix 变换 Vector2。
     * @param position 源 Vector2。
     * @param matrix 变换 Matrix。
     * @returns 结果矢量。
     */
    static transform(position: Vector2, matrix: Matrix): Vector4;
    /**
     * 通过给定 Matrix 变换 Vector2。
     * @param position 源 Vector2。
     * @param matrix 变换 Matrix。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    static transform(position: Vector2, matrix: Matrix, result: Vector4): void;
    /**
     * 通过指定 Quaternion 将 Vector2 变换为 Vector4。
     * @param value 要变换的 Vector2。
     * @param rotation 要应用的 Quaternion 旋转。
     * @returns 结果矢量。
     */
    static transform(value: Vector2, rotation: Quaternion): Vector4;
    /**
     * 通过指定 Quaternion 将 Vector2 变换为 Vector4。
     * @param value 要变换的 Vector2。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    static transform(value: Vector2, rotation: Quaternion, result: Vector4): void;
    /**
     * 通过给定 Matrix 变换 Vector3。
     * @param position 源 Vector3。
     * @param matrix 变换 Matrix。
     * @returns 结果矢量。
     */
    static transform(position: Vector3, matrix: Matrix): Vector4;
    /**
     * 通过给定 Matrix 变换 Vector3。
     * @param position 源 Vector3。
     * @param matrix 变换 Matrix。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    static transform(position: Vector3, matrix: Matrix, result: Vector4): void;
    /**
     * 通过指定 Quaternion 将 Vector3 变换为 Vector4。
     * @param value 要变换的 Vector3。
     * @param rotation 要应用的 Quaternion 旋转。
     * @returns 结果矢量。
     */
    static transform(value: Vector3, rotation: Quaternion): Vector4;
    /**
     * 通过指定 Quaternion 将 Vector3 变换为 Vector4。
     * @param value 要变换的 Vector3。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    static transform(value: Vector3, rotation: Quaternion, result: Vector4): void;
    /**
     * 通过指定 Matrix 变换 Vector4。
     * @param vector 源 Vector4。
     * @param matrix 变换 Matrix。
     * @returns 结果矢量。
     */
    static transform(vector: Vector4, matrix: Matrix): Vector4;
    /**
     * 通过指定 Matrix 变换 Vector4。
     * @param vector 源 Vector4。
     * @param matrix 变换 Matrix。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    static transform(vector: Vector4, matrix: Matrix, result: Vector4): void;
    /**
     * 通过指定 Quaternion 变换 Vector4。
     * @param value 要变换的 Vector4。
     * @param rotation 要应用的 Quaternion 旋转。
     * @returns 结果矢量。
     */
    static transform(value: Vector4, rotation: Quaternion): Vector4;
    /**
     * 通过指定 Quaternion 变换 Vector4。
     * @param value 要变换的 Vector4。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    static transform(value: Vector4, rotation: Quaternion, result: Vector4): void;
    /**
     * 通过指定 Matrix 将 Vector4 数组中的指定范围变换为目标数组的指定范围。
     * @param sourceArray 包含要变换的范围的 Vector4 数组。
     * @param sourceIndex 源数组中要变换的首个 Vector4 的索引。
     * @param matrix 要应用的变换 Matrix。
     * @param destinationArray 要将结果写入到的现有 Vector4 目标数组。
     * @param destinationIndex 目标数组中要写入的首个 Vector4 的索引。
     * @param length 要变换的 Vector4 数量。
     */
    static transform(sourceArray: List<Vector4>, sourceIndex: number, matrix: Matrix, destinationArray: List<Vector4>, destinationIndex: number, length: number): void;
    /**
     * 通过指定 Quaternion 将 Vector4 数组中的指定范围变换为目标数组的指定范围。
     * @param sourceArray 包含要变换的范围的 Vector4 数组。
     * @param sourceIndex 源数组中要变换的首个 Vector4 的索引。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param destinationArray 要将结果写入到的现有 Vector4 目标数组。
     * @param destinationIndex 目标数组中要写入的首个 Vector4 的索引。
     * @param length 要变换的 Vector4 数量。
     */
    static transform(sourceArray: List<Vector4>, sourceIndex: number, rotation: Quaternion, destinationArray: List<Vector4>, destinationIndex: number, length: number): void;
    /**
     * 通过指定 Matrix 变换 Vector4 数组。
     * @param sourceArray 要变换的 Vector4 数组。
     * @param matrix 要应用的变换 Matrix。
     * @param destinationArray 变换后的 Vector4 被写入的现有目标数组。
     */
    static transform(sourceArray: List<Vector4>, matrix: Matrix, destinationArray: List<Vector4>): void;
    /**
     * 通过指定 Quaternion 变换 Vector4 数组。
     * @param sourceArray 要变换的 Vector4 数组。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param destinationArray 变换后的 Vector4 被写入的现有目标数组。
     */
    static transform(sourceArray: List<Vector4>, rotation: Quaternion, destinationArray: List<Vector4>): void;
    /**
     * 对传入的 Vector4 取反。
     * @param other 用于取反的 Vector4。
     * @returns 取反后的 Vector4。
     */
    static ["-"](other: Vector4): Vector4;
    /**
     * 将当前 Vector4 与另一个 Vector4 相加。
     * @param other 用于相加的 Vector4。
     * @returns 相加后的 Vector4。
     */
    ["+"](other: Vector4): Vector4;
    /**
     * 将当前 Vector4 与另一个 Vector4 相减。
     * @param other 用于相减的 Vector4。
     * @returns 相减后的 Vector4。
     */
    ["-"](other: Vector4): Vector4;
    /**
     * 将当前 Vector4 与另一个 Vector4 相乘。
     * @param other 用于相乘的 Vector4。
     * @returns 相乘后的 Vector4。
     */
    ["*"](other: Vector4): Vector4;
    /**
     * 将当前 Vector4 与另一个 Vector4 相除。
     * @param other 用于相除的 Vector4。
     * @returns 相除后的 Vector4。
     */
    ["/"](other: Vector4): Vector4;
    /**
     * 确定指定的 Vector4 是否等于当前 Vector4。
     * @param other 用于与当前 Vector4 比较的 Vector4。
     * @returns 是否相等。
     */
    ["=="](other: Vector4): boolean;
    /**
     * 确定指定的 Vector4 是否不等于当前 Vector4。
     * @param other 用于与当前 Vector4 比较的 Vector4。
     * @returns 是否不相等。
     */
    ["!="](other: Vector4): boolean;
    /**
     * 确定指定的 Vector4 是否等于当前 Vector4。
     * @param other 用于与当前 Vector4 比较的 Vector4。
     * @returns 是否相等。
     */
    equals(other: Vector4): boolean;
    /**
     * 计算矢量的长度。
     * @returns 矢量的长度。
     */
    length(): number;
    /**
     * 计算矢量长度的平方。
     * @returns 四个分量的平方和。
     */
    lengthSquared(): number;
    /**
     * 将当前矢量转为单位矢量。
     */
    normalize(): void;
    /**
     * 返回当前对象的 JSON 字符串表示。
     * @returns 形如 `{"x":…,"y":…,"z":…,"w":…}` 的 JSON 字符串。
     */
    toString(): string;
    /**
     * 返回当前 Vector4 的 JSON 表示形式。
     * @returns 包含 `x`、`y`、`z`、`w` 四个分量的普通对象。
     */
    toJSON(): object;
}
export default Vector4;
