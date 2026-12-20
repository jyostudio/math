import type { WithResult } from "./internal/overload.js";
import List from "@jyostudio/list";
import { transformBatch } from "./internal/compute-context.js";
import type { NumericArray } from "./internal/batch-types.js";
import { Vector2Buffer } from "./buffers.js";
import { transformRange } from "./internal/list.js";
import overload from "@jyostudio/overload";
import { checkSetterType } from "@jyostudio/overload/decorator";
import { MathHelper } from "./math-helper.js";
import { Matrix } from "./matrix.js";
import { Quaternion } from "./quaternion.js";

/** 用于延迟初始化构造器重载分派的私有符号键。 */
const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 定义具有两个组件的矢量。
 * @class
 */
export class Vector2 {
    /**
     * 同步变换连续数组或带步长的缓冲区，允许原地写入。
     * @param source 源向量缓冲区或连续数值数组。
     * @param matrix 变换矩阵。
     * @param destination 目标缓冲区或数组，必须与 source 等长且同精度；结果写入其中。
     * @returns 写入结果后的 destination（与传入对象为同一引用）。
     */
    static transformBatch<T extends Vector2Buffer | NumericArray>(source: Vector2Buffer | NumericArray, matrix: Matrix, destination: T): T {
        transformBatch(2, source, matrix, destination, false);
        return destination;
    }

    /**
     * 可在 WebGPU 上执行的异步版本。完成前不要改写输入或输出。
     * @param source 源向量缓冲区或连续数值数组。
     * @param matrix 变换矩阵。
     * @param destination 目标缓冲区或数组，必须与 source 等长且同精度；结果写入其中。
     * @returns 解析为写入结果后的 destination（与传入对象为同一引用）。
     */
    static async transformBatchAsync<T extends Vector2Buffer | NumericArray>(source: Vector2Buffer | NumericArray, matrix: Matrix, destination: T): Promise<T> {
        await transformBatch(2, source, matrix, destination, true);
        return destination;
    }

    /**
     * 返回两个组件均设置为一的 Vector2。
     * @returns 两个分量均为 1 的新 Vector2 实例。
     */
    public static get one(): Vector2 {
        return new Vector2(1, 1);
    }

    /**
     * 返回 x 轴的单位矢量。
     * @returns 分量为 (1, 0) 的新 Vector2 实例。
     */
    public static get unitX(): Vector2 {
        return new Vector2(1, 0);
    }

    /**
     * 返回 y 轴的单位矢量。
     * @returns 分量为 (0, 1) 的新 Vector2 实例。
     */
    public static get unitY(): Vector2 {
        return new Vector2(0, 1);
    }

    /**
     * 返回所有组件均设置为零的 Vector2。
     * @returns 两个分量均为 0 的新 Vector2 实例。
     */
    public static get zero(): Vector2 {
        return new Vector2(0, 0);
    }

    /**
     * 矢量的 x 值。
     */
    #x = 0;

    /**
     * 获取矢量的 x 值。
     * @returns 当前的 x 分量。
     */
    public get x(): number {
        return this.#x;
    }

    /**
     * 设置矢量的 x 值。
     * @param value 新的 x 分量值。
     */
    @checkSetterType(Number)
    public set x(value: number) {
        this.#x = value;
    }

    /**
     * 矢量的 y 值。
     */
    #y = 0;

    /**
     * 获取矢量的 y 值。
     * @returns 当前的 y 分量。
     */
    public get y(): number {
        return this.#y;
    }

    /**
     * 设置矢量的 y 值。
     * @param value 新的 y 分量值。
     */
    @checkSetterType(Number)
    public set y(value: number) {
        this.#y = value;
    }

    /**
     * 新建一个两个分量均为零的 Vector2 实例。
     */
    constructor();
    /**
     * 新建两个分量均等于给定标量的 Vector2 实例。
     * @param value 同时作为 x 与 y 分量的标量值。
     */
    constructor(value: number);
    /**
     * 初始化新的 Vector2 实例。
     * @param x 矢量 x 的初始值。
     * @param y 矢量 y 的初始值。
     */
    constructor(x: number, y: number);
    /**
     * 按实参数量与类型分派构造器重载：无参数时为零向量，单参数时同时设置两个分量，双参数时分别设置 x 与 y。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        // 常见数值签名：构造批量结果时跳过重载分派。
        if (params.length === 2 && typeof params[0] === "number" && typeof params[1] === "number") {
            this.#x = params[0];
            this.#y = params[1];
            return;
        }
        Vector2[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 结构化构造函数，用于创建默认的零向量。
     * @returns Vector2 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"](): Vector2 {
        return Vector2.zero;
    }

    /**
     * 延迟编译并分派构造器重载，兼容无参、单标量与双分量三种调用方式。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        Vector2[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function () { })
            .add([Number], function (this: Vector2, value) {
                this.#x = value;
                this.#y = value;
            })
            .add([Number, Number], function (this: Vector2, x, y) {
                this.#x = x;
                this.#y = y;
            }).compile();

        return Vector2[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 依次产出 x 与 y 分量，便于使用 `for...of` 或展开运算符遍历向量。
     * @returns 按 x、y 顺序产出分量值的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<number> {
        yield this.#x;
        yield this.#y;
    }

    // 先求出各分量再写入，允许结果与任一输入共用实例。
    /**
     * 将计算好的 x、y 分量写入 result；未提供 result 时新建向量。
     * @param result 可选的输出向量；省略时创建新的 Vector2 实例。
     * @param x 要写入的 x 分量。
     * @param y 要写入的 y 分量。
     * @returns 写入结果后的向量（即 result，或新建的实例）。
     */
    static #write(result: Vector2 | undefined, x: number, y: number): Vector2 {
        if (!result) return new Vector2(x, y);
        result.#x = x;
        result.#y = y;
        return result;
    }

    /**
     * 获取由当前 x、y 分量组成的独立副本；修改返回的向量不会影响当前实例。
     * @returns 分量为当前 (x, y) 的新 Vector2 实例。
     */
    get xy(): Vector2 { return new Vector2(this.#x, this.#y); }
    /**
     * 从给定向量复制 x、y 分量到当前实例。
     * @param value 提供新 x、y 分量的向量（不会被修改）。
     */
    set xy(value: Vector2) {
        this.#x = value.x;
        this.#y = value.y;
    }

    /**
     * 从数组的元素偏移处读取一对数值，支持复用结果向量。
     * @param array 源数组（类数组对象，按连续两个元素读取 x、y）。
     * @param offset 读取起始元素偏移量，默认 0；必须是非负安全整数且 `offset + 2` 不越界。
     * @param result 可选的输出向量；传入时原地写入并返回该实例。
     * @returns 读取到的向量；未传入 result 时为新建实例。
     */
    static fromArray(array: ArrayLike<number>, offset = 0, result?: Vector2): Vector2 {
        if (!Number.isSafeInteger(offset) || offset < 0 || offset + 2 > array.length) throw new RangeError("无效的数组偏移量。");
        return Vector2.#write(result, array[offset], array[offset + 1]);
    }

    /**
     * 按记录索引读取向量缓冲区（含 SoA、带步长视图）或连续浮点数组。
     * @param buffer 源缓冲区：Vector2Buffer（按记录索引读取）或连续数值数组（按 `index * 2` 偏移读取）。
     * @param index 记录索引（Vector2Buffer）或向量索引（连续数组），默认 0；连续数组要求为安全整数。
     * @param result 可选的输出向量；传入时原地写入并返回该实例。
     * @returns 读取到的向量；未传入 result 时为新建实例。
     */
    static fromBuffer(buffer: Vector2Buffer | NumericArray, index = 0, result?: Vector2): Vector2 {
        if (buffer instanceof Vector2Buffer) {
            return Vector2.#write(result, buffer.get(index, 0), buffer.get(index, 1));
        }
        if (!Number.isSafeInteger(index)) throw new RangeError("无效的缓冲区索引。");
        return Vector2.fromArray(buffer, index * 2, result);
    }

    /**
     * 按 x、y 分量顺序导出为新的普通数字数组。
     * @returns 包含 x、y 两个元素的新数组。
     */
    toArray(): number[];
    /**
     * 将 x、y 分量写入现有数组的指定偏移处。
     * @param array 目标数组（普通数组或类型化数组）。
     * @param offset 写入起始元素偏移量，默认 0；必须是非负安全整数且 `offset + 2` 不越界。
     * @returns 写入后的目标数组（与传入的 array 为同一引用）。
     */
    toArray<T extends number[] | NumericArray>(array: T, offset?: number): T;
    /**
     * 按 x、y 分量顺序导出，可从指定元素偏移写入已有数组；未提供数组时新建普通数组。
     * @param array 目标数组，默认创建新的空数组。
     * @param offset 写入起始元素偏移量，默认 0；必须是非负安全整数且不越过数组长度上限。
     * @returns 写入后的数组；使用默认参数时为新建的普通数字数组。
     */
    toArray(array: number[] | NumericArray = [], offset = 0): number[] | NumericArray {
        if (!Number.isSafeInteger(offset) || offset < 0 || offset + 2 > (Array.isArray(array) ? 0xffffffff : array.length)) {
            throw new RangeError("无效的数组偏移量。");
        }
        array[offset] = this.#x;
        array[offset + 1] = this.#y;
        return array;
    }

    /**
     * 导出到单精度浮点数组，分量按 IEEE 754 单精度存储。
     * @param array 目标 Float32Array，默认新建长度为 2 的数组。
     * @param offset 写入起始元素偏移量，默认 0。
     * @returns 写入 x、y 分量后的 Float32Array（与传入的 array 为同一引用）。
     */
    toFloat32Array(array: Float32Array = new Float32Array(2), offset = 0): Float32Array {
        return this.toArray(array, offset);
    }

    /**
     * 导出到双精度浮点数组。
     * @param array 目标 Float64Array，默认新建长度为 2 的数组。
     * @param offset 写入起始元素偏移量，默认 0。
     * @returns 写入 x、y 分量后的 Float64Array（与传入的 array 为同一引用）。
     */
    toFloat64Array(array: Float64Array = new Float64Array(2), offset = 0): Float64Array {
        return this.toArray(array, offset);
    }

    /**
     * 逐分量取绝对值。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量取绝对值后的结果向量。
     */
    static abs(value: Vector2, result?: Vector2): Vector2 {
        return Vector2.#write(result, Math.abs(value.#x), Math.abs(value.#y));
    }

    /**
     * 逐分量向下取整。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量向下取整后的结果向量。
     */
    static floor(value: Vector2, result?: Vector2): Vector2 {
        return Vector2.#write(result, Math.floor(value.#x), Math.floor(value.#y));
    }

    /**
     * 逐分量向上取整。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量向上取整后的结果向量。
     */
    static ceil(value: Vector2, result?: Vector2): Vector2 {
        return Vector2.#write(result, Math.ceil(value.#x), Math.ceil(value.#y));
    }

    /**
     * 逐分量四舍五入（半值向正无穷取整，与 `Math.round` 一致）。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量四舍五入后的结果向量。
     */
    static round(value: Vector2, result?: Vector2): Vector2 {
        return Vector2.#write(result, Math.round(value.#x), Math.round(value.#y));
    }

    /**
     * 逐分量截去小数部分，向零取整。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量截断后的结果向量。
     */
    static trunc(value: Vector2, result?: Vector2): Vector2 {
        return Vector2.#write(result, Math.trunc(value.#x), Math.trunc(value.#y));
    }

    /**
     * 逐分量取符号，返回 -1、0、1 或 NaN。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量符号值组成的结果向量。
     */
    static sign(value: Vector2, result?: Vector2): Vector2 {
        return Vector2.#write(result, Math.sign(value.#x), Math.sign(value.#y));
    }

    /**
     * 逐分量取平方根；负分量得到 NaN。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量平方根组成的结果向量。
     */
    static sqrt(value: Vector2, result?: Vector2): Vector2 {
        return Vector2.#write(result, Math.sqrt(value.#x), Math.sqrt(value.#y));
    }

    /**
     * 逐分量计算自然指数。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量以 e 为底的指数组成的结果向量。
     */
    static exp(value: Vector2, result?: Vector2): Vector2 {
        return Vector2.#write(result, Math.exp(value.#x), Math.exp(value.#y));
    }

    /**
     * 逐分量求倒数，保留 IEEE 754 零除行为。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量倒数组成的结果向量。
     */
    static reciprocal(value: Vector2, result?: Vector2): Vector2 {
        return Vector2.#write(result, 1 / value.#x, 1 / value.#y);
    }

    /**
     * 逐分量求幂，支持标量指数或每个分量各自的指数。
     * @param value 源向量（不会被修改）。
     * @param exponent 标量指数，或提供各分量指数的 Vector2。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量幂运算结果组成的向量。
     */
    static pow(value: Vector2, exponent: number | Vector2, result?: Vector2): Vector2 {
        return typeof exponent === "number"
            ? Vector2.#write(result, value.#x ** exponent, value.#y ** exponent)
            : Vector2.#write(result, value.#x ** exponent.#x, value.#y ** exponent.#y);
    }

    /**
     * 返回两个分量中的最小值。
     * @param value 源向量。
     * @returns x 与 y 中较小的分量。
     */
    static minComponent(value: Vector2): number { return Math.min(value.#x, value.#y); }

    /**
     * 返回两个分量中的最大值。
     * @param value 源向量。
     * @returns x 与 y 中较大的分量。
     */
    static maxComponent(value: Vector2): number { return Math.max(value.#x, value.#y); }

    /**
     * 返回所有分量之和。
     * @param value 源向量。
     * @returns x 与 y 分量相加的结果。
     */
    static sum(value: Vector2): number { return value.#x + value.#y; }

    /**
     * 判断两向量各分量的绝对误差是否均在容差内。
     * @param a 第一个向量。
     * @param b 第二个向量。
     * @param epsilon 每个分量允许的绝对误差上限，默认 `1e-6`。
     * @returns 两个分量的绝对差均不超过 epsilon 时返回真，否则返回假。
     */
    static approximately(a: Vector2, b: Vector2, epsilon = 1e-6): boolean {
        return Math.abs(a.#x - b.#x) <= epsilon
            && Math.abs(a.#y - b.#y) <= epsilon;
    }

    /**
     * 判断所有分量是否均为有限数。
     * @param value 待检查的向量。
     * @returns x 与 y 均为有限数（非 NaN、非 ±Infinity）时返回真。
     */
    static isFinite(value: Vector2): boolean {
        return Number.isFinite(value.#x) && Number.isFinite(value.#y);
    }

    /**
     * 判断是否存在 NaN 分量。
     * @param value 待检查的向量。
     * @returns x 或 y 任一分量为 NaN 时返回真。
     */
    static isNaN(value: Vector2): boolean {
        return Number.isNaN(value.#x) || Number.isNaN(value.#y);
    }

    /**
     * 判断向量长度是否不超过给定容差，默认精确判断零向量。
     * @param value 待检查的向量。
     * @param epsilon 长度容差，默认 0（仅零向量返回真）。
     * @returns 向量长度小于或等于 epsilon 时返回真。
     */
    static isZero(value: Vector2, epsilon = 0): boolean {
        return Math.hypot(value.#x, value.#y) <= epsilon;
    }

    /**
     * 尝试单位化向量；输入非有限、为零向量或长度不超过容差时返回假，并保持 result 不变。
     * @param value 待单位化的源向量（不会被修改，可与 result 为同一实例）。
     * @param result 用于写入单位向量的输出向量；失败时保持原值不变。
     * @param epsilon 长度容差，默认 0；长度不超过该值时视为退化向量。
     * @returns 成功单位化并写入 result 时返回真，否则返回假。
     */
    static tryNormalize(value: Vector2, result: Vector2, epsilon = 0): boolean {
        // 先按最大分量缩放，避免极大值溢出及次正规数舍入丢失方向。
        const scale = Math.max(Math.abs(value.#x), Math.abs(value.#y));
        if (!Number.isFinite(scale) || scale === 0) return false;
        const x = value.#x / scale, y = value.#y / scale;
        const length = Math.hypot(x, y);
        if (!(length > epsilon / scale)) return false;
        Vector2.#write(result, x / length, y / length);
        return true;
    }

    /**
     * 安全单位化向量；输入退化时复制 fallback，未指定 fallback 时写入零向量。
     * @param value 待单位化的源向量（不会被修改）。
     * @param fallback 退化时用于复制的回退向量；省略时结果为 (0, 0)。
     * @param result 输出向量，默认新建零向量；成功或回退的结果均写入并返回该实例。
     * @param epsilon 长度容差，默认 0；长度不超过该值时视为退化向量。
     * @returns 写入结果后的输出向量（result）。
     */
    static normalizeSafe(value: Vector2, fallback?: Vector2, result = Vector2.zero, epsilon = 0): Vector2 {
        if (Vector2.tryNormalize(value, result, epsilon)) return result;
        return fallback ? Vector2.#write(result, fallback.#x, fallback.#y) : Vector2.#write(result, 0, 0);
    }

    /**
     * 计算两个方向之间的无符号夹角（0 至 π 弧度）；任一为零向量或分量非有限时按 0 处理。
     * @param from 起始方向向量。
     * @param to 目标方向向量。
     * @returns 两方向夹角，单位为弧度，范围 [0, π]。
     */
    static angle(from: Vector2, to: Vector2): number {
        return Math.abs(Vector2.signedAngle(from, to));
    }

    /**
     * 计算从起始方向转到目标方向的有符号角度，逆时针为正。
     * @param from 起始方向向量。
     * @param to 目标方向向量。
     * @returns 有符号弧度，范围 [-π, π]；任一方向退化或非有限时返回 0。
     */
    static signedAngle(from: Vector2, to: Vector2): number {
        const a = Math.max(Math.abs(from.#x), Math.abs(from.#y)), b = Math.max(Math.abs(to.#x), Math.abs(to.#y));
        if (!(a > 0 && b > 0)) return 0;
        const ax = from.#x / a, ay = from.#y / a;
        const bx = to.#x / b, by = to.#y / b;
        return Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
    }

    /**
     * 将向量投影到任意长度的方向上；目标方向为零向量或非有限时投影结果为零向量。
     * @param value 待投影的向量。
     * @param onto 投影目标方向向量（无需单位化）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns value 在 onto 方向上的投影向量。
     */
    static project(value: Vector2, onto: Vector2, result?: Vector2): Vector2 {
        return Vector2.#resolve(value, onto, 0, 1, result);
    }

    /**
     * 移除向量在指定方向上的投影，保留与其正交的分量。
     * @param value 源向量。
     * @param onto 要移除投影的方向向量（无需单位化）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 与 onto 正交的分量；onto 退化或非有限时返回 value 的副本。
     */
    static reject(value: Vector2, onto: Vector2, result?: Vector2): Vector2 {
        return Vector2.#resolve(value, onto, 1, -1, result);
    }

    /**
     * 沿表面滑动向量，保留与法线正交的分量；法线不要求为单位向量。
     * @param value 待滑动的向量。
     * @param normal 表面法线（无需单位化）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 沿表面滑动后的向量，等价于移除法线方向投影后的结果。
     */
    static slide(value: Vector2, normal: Vector2, result?: Vector2): Vector2 {
        return Vector2.reject(value, normal, result);
    }

    /**
     * 沿表面反弹向量；法线不要求为单位向量。
     * @param value 入射向量。
     * @param normal 表面法线（无需单位化）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 关于表面法线反射后的向量；法线退化或非有限时返回 value 的副本。
     */
    static bounce(value: Vector2, normal: Vector2, result?: Vector2): Vector2 {
        return Vector2.#resolve(value, normal, 1, -2, result);
    }

    // 统一计算 value * keep + project(value, normal) * weight，不创建临时向量。
    /**
     * 统一计算 `value * keep + project(value, normal) * weight`，避免创建临时向量。
     * @param value 源向量。
     * @param normal 投影参考方向（无需单位化）。
     * @param keep 原向量保留系数。
     * @param weight 投影分量系数。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 线性组合后的结果向量；normal 退化时按 keep 决定返回 value 副本或零向量。
     */
    static #resolve(value: Vector2, normal: Vector2, keep: number, weight: number, result?: Vector2): Vector2 {
        const scale = Math.max(Math.abs(normal.#x), Math.abs(normal.#y));
        if (scale === 0 || !Number.isFinite(scale)) {
            return keep ? Vector2.#write(result, value.#x, value.#y) : Vector2.#write(result, 0, 0);
        }
        const x = normal.#x / scale, y = normal.#y / scale;
        const factor = weight * ((value.#x * x + value.#y * y) / (x * x + y * y));
        return Vector2.#write(result, keep * value.#x + factor * x, keep * value.#y + factor * y);
    }

    /**
     * 计算折射向量。eta 为入射介质与出射介质折射率之比；结果保留入射向量长度，发生全反射或输入退化时返回零向量。
     * @param incident 入射向量（不会被修改）。
     * @param normal 界面法线向量（内部会单位化）。
     * @param eta 入射介质与出射介质的折射率之比。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 折射后的向量；全反射、退化或非有限输入时为 (0, 0)。
     */
    static refract(incident: Vector2, normal: Vector2, eta: number, result?: Vector2): Vector2 {
        const length = Math.hypot(incident.#x, incident.#y);
        const size = Math.hypot(normal.#x, normal.#y);
        if (!length || !size || !Number.isFinite(length) || !Number.isFinite(size)) return Vector2.#write(result, 0, 0);
        const x = normal.#x / size, y = normal.#y / size;
        const dot = Math.max(-1, Math.min(1, (incident.#x * x + incident.#y * y) / length));
        const k = 1 - eta * eta * (1 - dot * dot);
        if (!(k >= 0)) return Vector2.#write(result, 0, 0);
        const factor = length * (eta * dot + Math.sqrt(k));
        return Vector2.#write(result, eta * incident.#x - factor * x, eta * incident.#y - factor * y);
    }

    /**
     * 从当前位置向目标移动最多 maxDistance 的距离，不会越过目标；负步长按零处理。
     * @param current 起点向量。
     * @param target 目标向量。
     * @param maxDistance 本次允许移动的最大距离；负值按 0 处理。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 移动后的向量；距离不超出 maxDistance 时返回 target 的副本。
     */
    static moveTowards(current: Vector2, target: Vector2, maxDistance: number, result?: Vector2): Vector2 {
        const x = target.#x - current.#x, y = target.#y - current.#y;
        const distance = Math.hypot(x, y);
        if (distance === 0 || distance <= maxDistance) return Vector2.#write(result, target.#x, target.#y);
        const fraction = Math.max(0, maxDistance) / distance;
        return Vector2.#write(result, current.#x + x * fraction, current.#y + y * fraction);
    }

    /**
     * 限制向量长度而不改变方向；非正的长度上限按零处理。
     * @param value 源向量。
     * @param maxLength 允许的最大长度；小于或等于 0 时结果为零向量。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 长度不超过 maxLength 且方向保持不变的向量。
     */
    static clampMagnitude(value: Vector2, maxLength: number, result?: Vector2): Vector2 {
        if (maxLength <= 0) return Vector2.#write(result, 0, 0);
        const length = Math.hypot(value.#x, value.#y);
        if (length <= maxLength) return Vector2.#write(result, value.#x, value.#y);
        const factor = maxLength / length;
        return Vector2.#write(result, value.#x * factor, value.#y * factor);
    }

    /**
     * 按临界阻尼平滑跟随目标，时间以秒计，原地更新 velocity；result 可复用当前位置或目标。
     * 通过限制初始位置误差的长度限速；非正时间步不改变状态。
     * @param current 当前位置向量（不会被修改）。
     * @param target 目标位置向量（不会被修改）。
     * @param velocity 当前速度向量，会被原地更新。
     * @param smoothTime 平滑时间（秒），内部最小按 `1e-4` 处理。
     * @param deltaTime 时间步长（秒）；小于或等于 0 时直接返回当前位置副本且不改变状态。
     * @param maxSpeed 最大速度限制，默认 `Infinity`；负值按 0 处理。
     * @param result 可选的输出向量；可与 current 或 target 为同一实例，但不得与 velocity 相同。
     * @returns 平滑更新后的位置向量；速度在调用中被原地更新。
     */
    static smoothDamp(current: Vector2, target: Vector2, velocity: Vector2, smoothTime: number,
        deltaTime: number, maxSpeed = Infinity, result?: Vector2): Vector2 {
        if (velocity === result) throw new RangeError("位置与速度的输出必须是不同的 Vector2 实例。");
        if (deltaTime <= 0) return Vector2.#write(result, current.#x, current.#y);
        const time = Math.max(1e-4, smoothTime), omega = 2 / time;
        const change = Math.expm1(-omega * deltaTime), decay = change + 1;
        const dx = current.#x - target.#x, dy = current.#y - target.#y;
        const distance = Math.hypot(dx, dy);
        const limit = Math.max(0, maxSpeed) * time;
        const scale = distance > limit ? limit / distance : 1;
        // 位移 d(t) = (d(0) + (v(0) + ω d(0)) t) exp(-ωt)。
        const tx = (velocity.#x + omega * dx * scale) * deltaTime;
        const ty = (velocity.#y + omega * dy * scale) * deltaTime;
        const x = current.#x + dx * scale * change + tx * decay;
        const y = current.#y + dy * scale * change + ty * decay;
        if (dx * (x - target.#x) + dy * (y - target.#y) < 0) {
            const endX = target.#x, endY = target.#y;
            Vector2.#write(velocity, 0, 0);
            return Vector2.#write(result, endX, endY);
        }
        velocity.#x = (velocity.#x - omega * tx) * decay;
        velocity.#y = (velocity.#y - omega * ty) * decay;
        return Vector2.#write(result, x, y);
    }

    /**
     * 将向量围绕原点逆时针旋转指定弧度。
     * @param value 源向量。
     * @param radians 逆时针旋转角度（弧度）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 旋转后的向量。
     */
    static rotate(value: Vector2, radians: number, result?: Vector2): Vector2 {
        const c = Math.cos(radians), s = Math.sin(radians);
        return Vector2.#write(result, c * value.#x - s * value.#y, s * value.#x + c * value.#y);
    }

    /**
     * 将点围绕指定中心逆时针旋转给定弧度。
     * @param point 要旋转的点向量。
     * @param center 旋转中心点。
     * @param radians 逆时针旋转角度（弧度）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 绕 center 旋转后的点向量。
     */
    static rotateAround(point: Vector2, center: Vector2, radians: number, result?: Vector2): Vector2 {
        const x = point.#x - center.#x, y = point.#y - center.#y;
        const c = Math.cos(radians), s = Math.sin(radians);
        return Vector2.#write(result, center.#x + c * x - s * y, center.#y + s * x + c * y);
    }

    /**
     * 返回逆时针旋转 π/2 后的等长垂直向量 `(-y, x)`。
     * @param value 源向量。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 与源向量等长且垂直的向量。
     */
    static perpendicular(value: Vector2, result?: Vector2): Vector2 {
        return Vector2.#write(result, -value.#y, value.#x);
    }

    /**
     * 从正 X 轴逆时针量取给定弧度，构造对应的单位向量。
     * @param radians 与正 X 轴的夹角（弧度，逆时针为正）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 该方向的单位向量。
     */
    static fromAngle(radians: number, result?: Vector2): Vector2 {
        return Vector2.fromPolar(1, radians, result);
    }

    /**
     * 根据极坐标半径和相对于正 X 轴的逆时针角度构造笛卡尔向量。
     * @param radius 极坐标半径。
     * @param angle 相对正 X 轴的逆时针角度（弧度）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 对应的笛卡尔向量 `(radius * cos(angle), radius * sin(angle))`。
     */
    static fromPolar(radius: number, angle: number, result?: Vector2): Vector2 {
        return Vector2.#write(result, radius * Math.cos(angle), radius * Math.sin(angle));
    }

    /**
     * 将向量转为极坐标；零向量的角度按 0 处理。
     * @param value 源向量。
     * @returns 极坐标对象，包含半径 `radius` 与角度 `angle`（弧度）。
     */
    static toPolar(value: Vector2): {
        /** 极坐标半径，等于向量的欧几里得长度。 */
        radius: number;
        /** 相对正 X 轴的逆时针角度（弧度）；零向量的角度为 0。 */
        angle: number;
    } {
        const radius = Math.hypot(value.#x, value.#y);
        return { radius, angle: radius === 0 ? 0 : Math.atan2(value.#y, value.#x) };
    }

    /**
     * 取当前向量的极坐标（角度单位为弧度）。
     * @returns 极坐标对象，包含半径 `radius` 与角度 `angle`。
     */
    toPolar(): {
        /** 极坐标半径，等于当前向量的欧几里得长度。 */
        radius: number;
        /** 相对正 X 轴的逆时针角度（弧度）；零向量的角度为 0。 */
        angle: number;
    } { return Vector2.toPolar(this); }

    /**
     * 将两个矢量相加。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 源矢量之和。
     * @returns 相加后的矢量。
     */
    public static add: WithResult<[value1: Vector2, value2: Vector2], Vector2> =
        overload()
            .add([Vector2, Vector2], function (value1, value2) {
                return new Vector2(
                    value1.#x + value2.#x,
                    value1.#y + value2.#y
                );
            })
            .add([Vector2, Vector2, Vector2], function (value1, value2, result) {
                result.#x = value1.#x + value2.#x;
                result.#y = value1.#y + value2.#y;
            }).compile();

    /**
     * 返回一个相对于 2D 三角形的质心（重心）坐标中某指定点的 2D Cartesian 坐标所在的 Vector2。
     * @param value1 包含三角形顶点 1 的 2D Cartesian 坐标的 Vector2。
     * @param value2 包含三角形顶点 2 的 2D Cartesian 坐标的 Vector2。
     * @param value3 包含三角形顶点 3 的 2D Cartesian 坐标的 Vector2。
     * @param amount1 质心坐标 b2，用于表达趋向顶点 2 的权重因子（在 value2 中指定）。
     * @param amount2 质心坐标 b3，用于表达趋向顶点 3 的权重因子（在 value3 中指定）。
     * @param result [OutAttribute] 在退出时，指定点的 2D Cartesian 坐标放置在该 Vector2 中。
     * @returns 相对于 2D 三角形的质心（重心）坐标中某指定点的 2D Cartesian 坐标所在的 Vector2。
     */
    public static barycentric: WithResult<[value1: Vector2, value2: Vector2, value3: Vector2, amount1: number, amount2: number], Vector2> =
        overload()
            .add([Vector2, Vector2, Vector2, Number, Number], function (value1, value2, value3, amount1, amount2) {
                return new Vector2(
                    MathHelper.barycentric(value1.#x, value2.#x, value3.#x, amount1, amount2),
                    MathHelper.barycentric(value1.#y, value2.#y, value3.#y, amount1, amount2)
                );
            })
            .add([Vector2, Vector2, Vector2, Number, Number, Vector2], function (value1, value2, value3, amount1, amount2, result) {
                result.#x = MathHelper.barycentric(value1.#x, value2.#x, value3.#x, amount1, amount2);
                result.#y = MathHelper.barycentric(value1.#y, value2.#y, value3.#y, amount1, amount2);
            }).compile();

    /**
     * 用指定的位置执行 Catmull-Rom 插值。
     * @param value1 插值中的第一个位置。
     * @param value2 插值中的第二个位置。
     * @param value3 插值中的第三个位置。
     * @param value4 插值中的第四个位置。
     * @param amount 权重因子。
     * @param result [OutAttribute] 作为 Catmull-Rom 插值结果的矢量。
     * @returns 插值结果。
     */
    public static catmullRom: WithResult<[value1: Vector2, value2: Vector2, value3: Vector2, value4: Vector2, amount: number], Vector2> =
        overload()
            .add([Vector2, Vector2, Vector2, Vector2, Number], function (value1, value2, value3, value4, amount) {
                return new Vector2(
                    MathHelper.catmullRom(value1.#x, value2.#x, value3.#x, value4.#x, amount),
                    MathHelper.catmullRom(value1.#y, value2.#y, value3.#y, value4.#y, amount)
                );
            })
            .add([Vector2, Vector2, Vector2, Vector2, Number, Vector2], function (value1, value2, value3, value4, amount, result) {
                result.#x = MathHelper.catmullRom(value1.#x, value2.#x, value3.#x, value4.#x, amount);
                result.#y = MathHelper.catmullRom(value1.#y, value2.#y, value3.#y, value4.#y, amount);
            }).compile();

    /**
     * 将值限制在指定范围内。
     * @param value1 要限制的值。
     * @param min 最小值。
     * @param max 最大值。
     * @param result [OutAttribute] 限制的值。
     * @returns 限制后的值。
     */
    public static clamp: WithResult<[value1: Vector2, min: Vector2, max: Vector2], Vector2> =
        overload()
            .add([Vector2, Vector2, Vector2], function (value1, min, max) {
                return new Vector2(
                    MathHelper.clamp(value1.#x, min.#x, max.#x),
                    MathHelper.clamp(value1.#y, min.#y, max.#y)
                );
            })
            .add([Vector2, Vector2, Vector2, Vector2], function (value1, min, max, result) {
                result.#x = MathHelper.clamp(value1.#x, min.#x, max.#x);
                result.#y = MathHelper.clamp(value1.#y, min.#y, max.#y);
            }).compile();

    /**
     * 计算两个矢量的叉积。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 两个矢量的叉积。
     */
    public static cross: (value1: Vector2, value2: Vector2) => number =
        overload()
            .add([Vector2, Vector2], function (value1, value2) {
                return (value1.#x * value2.#y) - (value1.#y * value2.#x);
            }).compile();

    /**
     * 计算两个矢量之间的距离。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 两个矢量之间的距离。
     */
    public static distance: (value1: Vector2, value2: Vector2) => number =
        overload()
            .add([Vector2, Vector2], function (value1, value2) {
                const v1 = value1.#x - value2.#x;
                const v2 = value1.#y - value2.#y;
                return Math.sqrt((v1 * v1) + (v2 * v2));
            }).compile();

    /**
     * 计算两个矢量之间的平方距离（省去开方运算）。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 两个矢量之间的平方距离。
     */
    public static distanceSquared: (value1: Vector2, value2: Vector2) => number =
        overload()
            .add([Vector2, Vector2], function (value1, value2) {
                const v1 = value1.#x - value2.#x;
                const v2 = value1.#y - value2.#y;
                return (v1 * v1) + (v2 * v2);
            }).compile();

    /**
     * 将矢量与标量或另一个矢量相除，支持逐分量相除。
     * @param value1 源矢量。
     * @param divider 标量除数（标量重载），除以零时遵循 IEEE 754 得到 Infinity 或 NaN。
     * @param value2 除数矢量（逐分量相除重载）。
     * @param result [OutAttribute] 可选的输出矢量；提供时将相除结果写入该实例。
     * @returns 结果矢量。
     */
    public static divide: WithResult<[value1: Vector2, divider: number], Vector2> &
        WithResult<[value1: Vector2, value2: Vector2], Vector2> =
        overload()
            .add([Vector2, Number], function (value1, divider) {
                const factor = 1 / divider;
                return new Vector2(
                    value1.#x * factor,
                    value1.#y * factor
                );
            })
            .add([Vector2, Number, Vector2], function (value1, divider, result) {
                const factor = 1 / divider;
                result.#x = value1.#x * factor;
                result.#y = value1.#y * factor;
            })
            .add([Vector2, Vector2], function (value1, value2) {
                return new Vector2(
                    value1.#x / value2.#x,
                    value1.#y / value2.#y
                );
            })
            .add([Vector2, Vector2, Vector2], function (value1, value2, result) {
                result.#x = value1.#x / value2.#x;
                result.#y = value1.#y / value2.#y;
            }).compile();

    /**
     * 计算两个矢量的点积。如果两个矢量均为单位矢量，则点积返回 -1 到 1 之间的浮点值，该值可以用来确定两个矢量之间的角度的一些性质。例如，它可以显示这些矢量是正交、平行，还是互为锐角或钝角。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 点积。
     */
    public static dot: (value1: Vector2, value2: Vector2) => number =
        overload()
            .add([Vector2, Vector2], function (value1, value2) {
                return (value1.#x * value2.#x) + (value1.#y * value2.#y);
            }).compile();

    /**
     * 执行 Hermite 样条插值。
     * @param value1 源位置矢量。
     * @param tangent1 源切线矢量。
     * @param value2 源位置矢量。
     * @param tangent2 源切线矢量。
     * @param amount 权重因子。
     * @param result [OutAttribute] 插值结果。
     * @returns 插值结果。
     */
    public static hermite: WithResult<[value1: Vector2, tangent1: Vector2, value2: Vector2, tangent2: Vector2, amount: number], Vector2> =
        overload()
            .add([Vector2, Vector2, Vector2, Vector2, Number], function (value1, tangent1, value2, tangent2, amount) {
                return new Vector2(
                    MathHelper.hermite(value1.#x, tangent1.#x, value2.#x, tangent2.#x, amount),
                    MathHelper.hermite(value1.#y, tangent1.#y, value2.#y, tangent2.#y, amount)
                );
            })
            .add([Vector2, Vector2, Vector2, Vector2, Number, Vector2], function (value1, tangent1, value2, tangent2, amount, result) {
                result.#x = MathHelper.hermite(value1.#x, tangent1.#x, value2.#x, tangent2.#x, amount);
                result.#y = MathHelper.hermite(value1.#y, tangent1.#y, value2.#y, tangent2.#y, amount);
            }).compile();

    /**
     * 在两个矢量之间执行线性插值。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param amount 指示 value2 权重的 0 到 1 之间的值。
     * @param result [OutAttribute] 插值的结果。
     * @returns 插值结果。
     */
    public static lerp: WithResult<[value1: Vector2, value2: Vector2, amount: number], Vector2> =
        overload()
            .add([Vector2, Vector2, Number], function (value1, value2, amount) {
                return new Vector2(
                    MathHelper.lerp(value1.#x, value2.#x, amount),
                    MathHelper.lerp(value1.#y, value2.#y, amount)
                );
            })
            .add([Vector2, Vector2, Number, Vector2], function (value1, value2, amount, result) {
                result.#x = MathHelper.lerp(value1.#x, value2.#x, amount);
                result.#y = MathHelper.lerp(value1.#y, value2.#y, amount);
            }).compile();

    /**
     * 从每个匹配的组件对中返回包含最大值的矢量。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 最大化的矢量。
     * @returns 结果矢量。
     */
    public static max: WithResult<[value1: Vector2, value2: Vector2], Vector2> =
        overload()
            .add([Vector2, Vector2], function (value1, value2) {
                return new Vector2(
                    value1.#x > value2.#x ? value1.#x : value2.#x,
                    value1.#y > value2.#y ? value1.#y : value2.#y
                );
            })
            .add([Vector2, Vector2, Vector2], function (value1, value2, result) {
                result.#x = value1.#x > value2.#x ? value1.#x : value2.#x;
                result.#y = value1.#y > value2.#y ? value1.#y : value2.#y;
            }).compile();

    /**
     * 从每个匹配的组件对中返回包含最小值的矢量。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 最小化的矢量。
     * @returns 结果矢量。
     */
    public static min: WithResult<[value1: Vector2, value2: Vector2], Vector2> =
        overload()
            .add([Vector2, Vector2], function (value1, value2) {
                return new Vector2(
                    value1.#x < value2.#x ? value1.#x : value2.#x,
                    value1.#y < value2.#y ? value1.#y : value2.#y
                );
            })
            .add([Vector2, Vector2, Vector2], function (value1, value2, result) {
                result.#x = value1.#x < value2.#x ? value1.#x : value2.#x;
                result.#y = value1.#y < value2.#y ? value1.#y : value2.#y;
            }).compile();

    /**
     * 将矢量与标量或另一个矢量相乘，支持逐分量相乘。
     * @param value1 源矢量。
     * @param scaleFactor 标量乘数（标量重载）。
     * @param value2 乘数矢量（逐分量相乘重载）。
     * @param result [OutAttribute] 可选的输出矢量；提供时将相乘结果写入该实例。
     * @returns 结果矢量。
     */
    public static multiply: WithResult<[value1: Vector2, scaleFactor: number], Vector2> &
        WithResult<[value1: Vector2, value2: Vector2], Vector2> =
        overload()
            .add([Vector2, Number], function (value1, scaleFactor) {
                return new Vector2(
                    value1.#x * scaleFactor,
                    value1.#y * scaleFactor
                );
            })
            .add([Vector2, Number, Vector2], function (value1, scaleFactor, result) {
                result.#x = value1.#x * scaleFactor;
                result.#y = value1.#y * scaleFactor;
            })
            .add([Vector2, Vector2], function (value1, value2) {
                return new Vector2(
                    value1.#x * value2.#x,
                    value1.#y * value2.#y
                );
            })
            .add([Vector2, Vector2, Vector2], function (value1, value2, result) {
                result.#x = value1.#x * value2.#x;
                result.#y = value1.#y * value2.#y;
            }).compile();

    /**
     * 返回指向反方向的矢量。
     * @param value 源矢量。
     * @param result [OutAttribute] 指向反方向的矢量。
     * @returns 结果矢量。
     */
    public static negate: WithResult<[value: Vector2], Vector2> =
        overload()
            .add([Vector2], function (value) {
                return new Vector2(
                    -value.#x,
                    -value.#y
                );
            })
            .add([Vector2, Vector2], function (value, result) {
                result.#x = -value.#x;
                result.#y = -value.#y;
            }).compile();

    /**
     * 根据指定的矢量创建单位矢量。结果是与原始矢量相同方向的长度矢量单位。
     * @param value 源 Vector2。
     * @param result [OutAttribute] 法线化的矢量。
     * @returns 结果矢量。
     */
    public static normalize: WithResult<[value: Vector2], Vector2> =
        overload()
            .add([Vector2], function (value) {
                const val = 1.0 / Math.sqrt((value.#x * value.#x) + (value.#y * value.#y));
                return new Vector2(
                    value.#x * val,
                    value.#y * val
                );
            })
            .add([Vector2, Vector2], function (value, result) {
                const val = 1.0 / Math.sqrt((value.#x * value.#x) + (value.#y * value.#y));
                result.#x = value.#x * val;
                result.#y = value.#y * val;
            }).compile();

    /**
     * 确定给定矢量和法线的反射矢量。
     * @param vector 源矢量。
     * @param normal vector 的法线。
     * @param result [OutAttribute] 创建的反射矢量。
     * @returns 结果矢量。
     */
    public static reflect: WithResult<[vector: Vector2, normal: Vector2], Vector2> =
        overload()
            .add([Vector2, Vector2], function (vector, normal) {
                const val = 2.0 * ((vector.#x * normal.#x) + (vector.#y * normal.#y));
                return new Vector2(
                    vector.#x - (normal.#x * val),
                    vector.#y - (normal.#y * val)
                );
            })
            .add([Vector2, Vector2, Vector2], function (vector, normal, result) {
                const val = 2.0 * ((vector.#x * normal.#x) + (vector.#y * normal.#y));
                const x = normal.#x, y = normal.#y;
                result.#x = vector.#x - (x * val);
                result.#y = vector.#y - (y * val);
            }).compile();

    /**
     * 使用三次方程计算两个值之间的插值。
     * @param value1 源值。
     * @param value2 源值。
     * @param amount 权重值。
     * @param result [OutAttribute] 插入值。
     * @returns 矢量插值结果。
     */
    public static smoothStep: WithResult<[value1: Vector2, value2: Vector2, amount: number], Vector2> =
        overload()
            .add([Vector2, Vector2, Number], function (value1, value2, amount) {
                return new Vector2(
                    MathHelper.smoothStep(value1.#x, value2.#x, amount),
                    MathHelper.smoothStep(value1.#y, value2.#y, amount)
                );
            })
            .add([Vector2, Vector2, Number, Vector2], function (value1, value2, amount, result) {
                result.#x = MathHelper.smoothStep(value1.#x, value2.#x, amount);
                result.#y = MathHelper.smoothStep(value1.#y, value2.#y, amount);
            }).compile();

    /**
     * 将一个矢量减去一个矢量。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 相减结果。
     * @returns 结果矢量。
     */
    public static subtract: WithResult<[value1: Vector2, value2: Vector2], Vector2> =
        overload()
            .add([Vector2, Vector2], function (value1, value2) {
                return new Vector2(
                    value1.#x - value2.#x,
                    value1.#y - value2.#y
                );
            })
            .add([Vector2, Vector2, Vector2], function (value1, value2, result) {
                result.#x = value1.#x - value2.#x;
                result.#y = value1.#y - value2.#y;
            }).compile();

    /**
     * 将整批向量按矩阵变换到等长、同精度的缓冲区。
     * @param source 源向量缓冲区（Vector2Buffer，支持 SoA 与带步长视图）。
     * @param matrix 变换矩阵。
     * @param destination 目标缓冲区，须与 source 等长且同精度；结果原地写入其中。
     */
    public static transform(source: Vector2Buffer, matrix: Matrix, destination: Vector2Buffer): void;
    /**
     * 通过指定矩阵变换矢量 (x, y, 0, 1)，包含平移分量。
     * @param position 源矢量。
     * @param matrix 变换矩阵。
     * @returns 结果矢量。
     */
    public static transform(position: Vector2, matrix: Matrix): Vector2;
    /**
     * 通过给定 Matrix 变换 Vector2。
     * @param position 源 Vector2。
     * @param matrix 变换 Matrix。
     * @param result [OutAttribute] 通过变换得到的 Vector2。
     */
    public static transform(position: Vector2, matrix: Matrix, result: Vector2): void;
    /**
     * 通过指定 Quaternion 旋转变换 Vector2（视为矢量 (x, y, 0, 0)，不受平移影响）。
     * @param value 要旋转的矢量。
     * @param rotation 要应用的 Quaternion 旋转。
     * @returns 结果矢量。
     */
    public static transform(value: Vector2, rotation: Quaternion): Vector2;
    /**
     * 通过指定 Quaternion 旋转变换 Vector2（视为矢量 (x, y, 0, 0)，不受平移影响），并写入指定输出向量。
     * @param value 要旋转的矢量。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param result [OutAttribute] 使用旋转结果进行填充的现有 Vector2。
     */
    public static transform(value: Vector2, rotation: Quaternion, result: Vector2): void;
    /**
     * 通过指定 Matrix 变换 Vector2 列表中的指定范围，并将结果放置在目标列表的指定范围内。
     * @param sourceArray 源列表。
     * @param sourceIndex 源列表中要变换的首个 Vector2 的索引。
     * @param matrix 要通过其变换的 Matrix。
     * @param destinationArray 结果 Vector2 将被写入的目标列表。
     * @param destinationIndex 目标列表中应将首个结果 Vector2 写入到的位置的索引。
     * @param length 要变换的 Vector2 的数量。
     */
    public static transform(
        sourceArray: List<Vector2>,
        sourceIndex: number,
        matrix: Matrix,
        destinationArray: List<Vector2>,
        destinationIndex: number,
        length: number
    ): void;
    /**
     * 通过指定 Quaternion 变换 Vector2 列表中的指定范围，并将结果放置在目标列表的指定范围内。
     * @param sourceArray 源列表。
     * @param sourceIndex 源列表中要变换的首个 Vector2 的索引。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param destinationArray 结果 Vector2 被写入的目标列表。
     * @param destinationIndex 目标列表中应将首个结果 Vector2 写入到的位置的索引。
     * @param length 要变换的 Vector2 的数量。
     */
    public static transform(
        sourceArray: List<Vector2>,
        sourceIndex: number,
        rotation: Quaternion,
        destinationArray: List<Vector2>,
        destinationIndex: number,
        length: number
    ): void;
    /**
     * 通过指定 Matrix 变换 Vector2 列表。
     * @param sourceArray 要变换的 Vector2 列表。
     * @param matrix 要应用的变换 Matrix。
     * @param destinationArray 变换后的 Vector2 被写入的现有列表。
     */
    public static transform(
        sourceArray: List<Vector2>,
        matrix: Matrix,
        destinationArray: List<Vector2>
    ): void;
    /**
     * 通过指定 Quaternion 变换 Vector2 列表。
     * @param sourceArray 要变换的 Vector2 列表。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param destinationArray 变换后的 Vector2 被写入的现有列表。
     */
    public static transform(
        sourceArray: List<Vector2>,
        rotation: Quaternion,
        destinationArray: List<Vector2>
    ): void;
    /**
     * 按重载签名分派矩阵或四元数变换，支持单向量、输出向量、批量缓冲区以及 Vector2 列表（整表或指定范围）。
     * @param params 按重载签名接收的实参列表。
     * @returns 不写入输出参数的重载返回新构造的 Vector2；写入 result、缓冲区或列表的重载无返回值（undefined）。
     */
    public static transform(...params: any): any {
        const compiled = overload()
            .add([Vector2, Matrix], function (position, matrix) {
                return new Vector2(
                    (position.#x * matrix.m11) + (position.#y * matrix.m21) + matrix.m41,
                    (position.#x * matrix.m12) + (position.#y * matrix.m22) + matrix.m42
                );
            })
            .add([Vector2, Matrix, Vector2], function (position, matrix, result) {
                const x = position.#x, y = position.#y;
                result.#x = (x * matrix.m11) + (y * matrix.m21) + matrix.m41;
                result.#y = (x * matrix.m12) + (y * matrix.m22) + matrix.m42;
            })
            .add([Vector2, Quaternion], function (value, rotation) {
                const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
                const x = value.#x, y = value.#y;
                const xx = (rx + rx) * rx, yy = (ry + ry) * ry, zz = (rz + rz) * rz;
                const xy = (ry + ry) * rx, zw = (rz + rz) * rw;
                return new Vector2(
                    (x * (1.0 - yy - zz) + y * (xy - zw)),
                    (x * (xy + zw) + y * (1.0 - xx - zz))
                );
            })
            .add([Vector2, Quaternion, Vector2], function (value, rotation, result) {
                const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
                const x = value.#x, y = value.#y;
                const xx = (rx + rx) * rx, yy = (ry + ry) * ry, zz = (rz + rz) * rz;
                const xy = (ry + ry) * rx, zw = (rz + rz) * rw;
                result.#x = (x * (1.0 - yy - zz) + y * (xy - zw));
                result.#y = (x * (xy + zw) + y * (1.0 - xx - zz));
            })
            .add([Vector2Buffer, Matrix, Vector2Buffer], function (source, matrix, destination) {
                Vector2.transformBatch(source, matrix, destination);
            })
            .add([List.T(Vector2), Number, Matrix, List.T(Vector2), Number, Number], function (sourceArray, sourceIndex, matrix, destinationArray, destinationIndex, length) {
                const apply = compiled.get(Vector2, Matrix, Vector2);
                transformRange<Vector2>(sourceArray, sourceIndex, destinationArray, destinationIndex, length, (value, target) => {
                    const result = target ?? new Vector2();
                    apply(value, matrix, result);
                    return result;
                }, true);
            })
            .add([List.T(Vector2), Number, Quaternion, List.T(Vector2), Number, Number], function (sourceArray, sourceIndex, rotation, destinationArray, destinationIndex, length) {
                const apply = compiled.get(Vector2, Quaternion, Vector2);
                transformRange<Vector2>(sourceArray, sourceIndex, destinationArray, destinationIndex, length, (value, target) => {
                    const result = target ?? new Vector2();
                    apply(value, rotation, result);
                    return result;
                }, true);
            })
            .add([List.T(Vector2), Matrix, List.T(Vector2)], function (sourceArray, matrix, destinationArray) {
                Vector2.transform(sourceArray, 0, matrix, destinationArray, 0, sourceArray.length);
            })
            .add([List.T(Vector2), Quaternion, List.T(Vector2)], function (sourceArray, rotation, destinationArray) {
                Vector2.transform(sourceArray, 0, rotation, destinationArray, 0, sourceArray.length);
            }).compile();

        Vector2.transform = compiled as typeof Vector2.transform;

        return Vector2.transform.apply(this, params);
    }

    /**
     * 通过矩阵变换 2D 矢量法线。
     * @param normal 源矢量。
     * @param matrix 变换矩阵。
     * @returns 结果矢量。
     */
    public static transformNormal(normal: Vector2, matrix: Matrix): Vector2;
    /**
     * 通过矩阵变换矢量法线。
     * @param normal 源矢量。
     * @param matrix 变换矩阵。
     * @param result [OutAttribute] 通过变换得到的 Vector2。
     */
    public static transformNormal(normal: Vector2, matrix: Matrix, result: Vector2): void;
    /**
     * 通过指定 Matrix 变换 Vector2 矢量法线列表中的指定范围，并将结果放置在目标列表的指定范围内。
     * @param sourceArray 源列表。
     * @param sourceIndex 源列表中要变换的首个 Vector2 的索引。
     * @param matrix 要应用的 Matrix。
     * @param destinationArray 结果 Vector2 被写入的目标列表。
     * @param destinationIndex 目标列表中应将首个结果 Vector2 写入到的位置的索引。
     * @param length 要变换的矢量法线的数量。
     */
    public static transformNormal(
        sourceArray: List<Vector2>,
        sourceIndex: number,
        matrix: Matrix,
        destinationArray: List<Vector2>,
        destinationIndex: number,
        length: number
    ): void;
    /**
     * 通过指定 Matrix 变换 Vector2 矢量法线列表。
     * @param sourceArray 要变换的矢量法线列表。
     * @param matrix 要应用的变换 Matrix。
     * @param destinationArray 变换后的矢量法线被写入的现有列表。
     */
    public static transformNormal(
        sourceArray: List<Vector2>,
        matrix: Matrix,
        destinationArray: List<Vector2>
    ): void;
    /**
     * 按重载签名分派矢量法线变换，支持单向量、输出向量以及 Vector2 列表（整表或指定范围）；变换仅使用矩阵的线性部分（不含平移）。
     * @param params 按重载签名接收的实参列表。
     * @returns 不写入输出参数的重载返回新构造的 Vector2；写入 result 或列表的重载无返回值（undefined）。
     */
    public static transformNormal(...params: any): any {
        const compiled = overload()
            .add([Vector2, Matrix], function (normal, matrix) {
                return new Vector2(
                    normal.#x * matrix.m11 + normal.#y * matrix.m21,
                    normal.#x * matrix.m12 + normal.#y * matrix.m22
                );
            })
            .add([Vector2, Matrix, Vector2], function (normal, matrix, result) {
                result.#x = normal.#x * matrix.m11 + normal.#y * matrix.m21;
                result.#y = normal.#x * matrix.m12 + normal.#y * matrix.m22;
            })
            .add([List.T(Vector2), Number, Matrix, List.T(Vector2), Number, Number], function (sourceArray, sourceIndex, matrix, destinationArray, destinationIndex, length) {
                const apply = compiled.get(Vector2, Matrix);
                transformRange<Vector2>(sourceArray, sourceIndex, destinationArray, destinationIndex, length,
                    value => apply(value, matrix));
            })
            .add([List.T(Vector2), Matrix, List.T(Vector2)], function (sourceArray, matrix, destinationArray) {
                Vector2.transformNormal(sourceArray, 0, matrix, destinationArray, 0, sourceArray.length);
            }).compile();

        Vector2.transformNormal = compiled as typeof Vector2.transformNormal;

        return Vector2.transformNormal.apply(this, params);
    }

    /**
     * 对传入的 Vector2 取反。
     * @param other 用于取反的 Vector2。
     * @returns 取反后的 Vector2。
     */
    public static ["-"](other: Vector2): Vector2;
    /**
     * 按重载签名对传入的 Vector2 取反，等价于调用 `Vector2.negate`。
     * @param params 按重载签名接收的实参列表。
     * @returns 各分量取反后的新 Vector2。
     */
    public static ["-"](...params: any): any {
        Vector2["-"] = overload([Vector2], function (value) {
            return Vector2.negate(value);
        }).compile();

        return Vector2["-"].apply(this, params);
    }

    /**
     * 将当前 Vector2 与另一个 Vector2 相加。
     * @param other 用于相加的 Vector2。
     * @returns 相加后的 Vector2。
     */
    public ["+"](other: Vector2): Vector2;
    /**
     * 将当前 Vector2 与另一个 Vector2 相加，等价于调用 `Vector2.add(this, other)`。
     * @param params 按重载签名接收的实参列表。
     * @returns 相加后的新 Vector2。
     */
    public ["+"](...params: any): any {
        Vector2.prototype["+"] = overload([Vector2], function (this: Vector2, value) {
            return Vector2.add(this, value);
        }).compile();

        return Vector2.prototype["+"].apply(this, params);
    }

    /**
     * 将当前 Vector2 与另一个 Vector2 相减。
     * @param other 用于相减的 Vector2。
     * @returns 相减后的 Vector2。
     */
    public ["-"](other: Vector2): Vector2;
    /**
     * 将当前 Vector2 与另一个 Vector2 相减，等价于调用 `Vector2.subtract(this, other)`。
     * @param params 按重载签名接收的实参列表。
     * @returns 相减后的新 Vector2。
     */
    public ["-"](...params: any): any {
        Vector2.prototype["-"] = overload([Vector2], function (this: Vector2, value) {
            return Vector2.subtract(this, value);
        }).compile();

        return Vector2.prototype["-"].apply(this, params);
    }

    /**
     * 将当前 Vector2 与另一个 Vector2 相乘。
     * @param other 用于相乘的 Vector2。
     * @returns 相乘后的 Vector2。
     */
    public ["*"](other: Vector2): Vector2;
    /**
     * 将当前 Vector2 与一个标量值相乘。
     * @param scale 标量值。
     * @returns 相乘后的 Vector2。
     */
    public ["*"](scale: number): Vector2;
    /**
     * 按重载签名将当前 Vector2 与另一个 Vector2 或标量相乘，等价于调用 `Vector2.multiply(this, value)`。
     * @param params 按重载签名接收的实参列表（Vector2 或 number）。
     * @returns 相乘后的新 Vector2。
     */
    public ["*"](...params: any): any {
        Vector2.prototype["*"] = overload([Vector2], function (this: Vector2, value) {
            return Vector2.multiply(this, value);
        }).add([Number], function (this: Vector2, value) {
            return Vector2.multiply(this, value);
        }).compile();

        return Vector2.prototype["*"].apply(this, params);
    }

    /**
     * 将当前 Vector2 与另一个 Vector2 相除。
     * @param other 用于相除的 Vector2。
     * @returns 相除后的 Vector2。
     */
    public ["/"](other: Vector2): Vector2;
    /**
     * 将当前 Vector2 除以一个标量值。
     * @param divider 标量值。
     * @returns 相除后的 Vector2。
     */
    public ["/"](divider: number): Vector2;
    /**
     * 按重载签名将当前 Vector2 与另一个 Vector2 或标量相除，等价于调用 `Vector2.divide(this, value)`。
     * @param params 按重载签名接收的实参列表（Vector2 或 number）。
     * @returns 相除后的新 Vector2。
     */
    public ["/"](...params: any): any {
        Vector2.prototype["/"] = overload([Vector2], function (this: Vector2, value) {
            return Vector2.divide(this, value);
        }).add([Number], function (this: Vector2, value) {
            return Vector2.divide(this, value);
        }).compile();

        return Vector2.prototype["/"].apply(this, params);
    }

    /**
     * 确定指定的 Vector2 是否等于当前 Vector2。
     * @param other 用于与当前 Vector2 比较的 Vector2。
     * @returns 是否相等。
     */
    public ["=="](other: Vector2): boolean;
    /**
     * 按重载签名判断当前 Vector2 是否与给定 Vector2 各分量严格相等，等价于调用 `this.equals(other)`。
     * @param params 按重载签名接收的实参列表。
     * @returns 各分量完全相等时返回真；参数不是 Vector2 时返回假。
     */
    public ["=="](...params: any): any {
        Vector2.prototype["=="] = overload([Vector2], function (this: Vector2, value) {
            return this.equals(value);
        }).compile();

        return Vector2.prototype["=="].apply(this, params);
    }

    /**
     * 确定指定的 Vector2 是否不等于当前 Vector2。
     * @param other 用于与当前 Vector2 比较的 Vector2。
     * @returns 是否不相等。
     */
    public ["!="](other: Vector2): boolean;
    /**
     * 按重载签名判断当前 Vector2 是否不等于给定 Vector2，等价于对 `this.equals(other)` 取反。
     * @param params 按重载签名接收的实参列表。
     * @returns 任一分量不相等或参数不是 Vector2 时返回真。
     */
    public ["!="](...params: any): any {
        Vector2.prototype["!="] = overload([Vector2], function (this: Vector2, value) {
            return !this.equals(value);
        }).compile();

        return Vector2.prototype["!="].apply(this, params);
    }

    /**
     * 计算矢量的长度。
     * @returns 矢量的长度。
     */
    public length(): number;
    /**
     * 计算当前矢量的欧几里得长度。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前矢量的长度 `sqrt(x² + y²)`。
     */
    public length(...params: any): any {
        Vector2.prototype.length = overload([], function (this: Vector2) {
            return Math.sqrt(this.#x ** 2 + this.#y ** 2);
        }).compile();

        return Vector2.prototype.length.apply(this, params);
    }

    /**
     * 计算当前矢量长度的平方。
     * @returns 当前矢量长度平方 `x² + y²`。
     */
    public lengthSquared(): number;
    /**
     * 计算当前矢量长度的平方。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前矢量的长度平方 `x² + y²`。
     */
    public lengthSquared(...params: any): any {
        Vector2.prototype.lengthSquared = overload([], function (this: Vector2) {
            return this.#x ** 2 + this.#y ** 2;
        }).compile();

        return Vector2.prototype.lengthSquared.apply(this, params);
    }

    /**
     * 将当前矢量原地转为单位矢量，结果与原始矢量方向相同且长度为 1。
     */
    public normalize(): void;
    /**
     * 原地单位化当前矢量，各分量除以当前长度。
     * @param params 按重载签名接收的实参列表。
     * @returns 无返回值（undefined），原实例的 x、y 分量被就地修改。
     */
    public normalize(...params: any): any {
        Vector2.prototype.normalize = overload([], function (this: Vector2) {
            const val = 1.0 / this.length();
            this.#x *= val;
            this.#y *= val;
        }).compile();

        return Vector2.prototype.normalize.apply(this, params);
    }

    /**
     * 确定指定的 Vector2 是否等于当前 Vector2。
     * @param other 用于与当前 Vector2 比较的 Vector2。
     * @returns 是否相等。
     */
    public equals(other: Vector2): boolean;
    /**
     * 按重载签名判断当前 Vector2 是否与另一个 Vector2 各分量严格相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 各分量完全相等时返回真；参数不是 Vector2 时返回假。
     */
    public equals(...params: any): any {
        Vector2.prototype.equals = overload([Vector2], function (this: Vector2, other) {
            return this.#x === other.#x && this.#y === other.#y;
        }).any(() => false).compile();

        return Vector2.prototype.equals.apply(this, params);
    }

    /**
     * 检索当前对象的字符串呈现。
     * @returns 当前对象的字符串呈现。
     */
    public toString(): string;
    /**
     * 返回当前 Vector2 的 JSON 字符串表示。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前向量的 JSON 字符串（包含 x、y 字段）。
     */
    public toString(...params: any): any {
        Vector2.prototype.toString = overload([], function (this: Vector2) {
            return JSON.stringify(this);
        }).compile();

        return Vector2.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 Vector2 的 JSON 表示形式。
     * @returns 当前 Vector2 的 JSON 表示形式。
     */
    public toJSON(): object {
        return {
            /** 当前向量的 x 分量。 */
            x: this.#x,
            /** 当前向量的 y 分量。 */
            y: this.#y
        };
    }
}

export default Vector2;
