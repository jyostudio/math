import type { WithResult } from "./internal/overload.js";
import List from "@jyostudio/list";
import { transformBatch } from "./internal/compute-context.js";
import type { NumericArray } from "./internal/batch-types.js";
import { Vector4Buffer } from "./buffers.js";
import { transformRange } from "./internal/list.js";
import overload from "@jyostudio/overload";
import { checkSetterType } from "@jyostudio/overload/decorator";
import { MathHelper } from "./math-helper.js";
import { Matrix } from "./matrix.js";
import { Quaternion } from "./quaternion.js";
import { Vector2 } from "./vector2.js";
import { Vector3 } from "./vector3.js";

/** 用于延迟编译构造器重载的内部符号。 */
const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 定义具有四个组件的矢量。
 * @class
 */
export class Vector4 {
    /**
     * 同步变换连续数组或带步长的缓冲区，允许原地写入。
     * @param source 输入 `Vector4Buffer` 或连续数值数组。
     * @param matrix 用于变换的矩阵。
     * @param destination 接收结果的同类型缓冲区或数组，可与 `source` 相同。
     * @returns 写入结果后的 `destination`（原引用）。
     */
    static transformBatch<T extends Vector4Buffer | NumericArray>(source: Vector4Buffer | NumericArray, matrix: Matrix, destination: T): T {
        transformBatch(4, source, matrix, destination, false);
        return destination;
    }

    /**
     * 可在 WebGPU 上执行的异步版本；完成前不要改写输入或输出。
     * @param source 输入 `Vector4Buffer` 或连续数值数组。
     * @param matrix 用于变换的矩阵。
     * @param destination 接收结果的同类型缓冲区或数组，可与 `source` 相同。
     * @returns 计算完成后解析为 `destination`（原引用）的 Promise。
     */
    static async transformBatchAsync<T extends Vector4Buffer | NumericArray>(source: Vector4Buffer | NumericArray, matrix: Matrix, destination: T): Promise<T> {
        await transformBatch(4, source, matrix, destination, true);
        return destination;
    }

    /**
     * 返回所有组件均设置为一的 Vector4。
     * @returns 分量为 `(1, 1, 1, 1)` 的新实例。
     */
    public static get one(): Vector4 {
        return new Vector4(1, 1, 1, 1);
    }

    /**
     * 返回 Vector4 (0, 0, 0, 1)。
     * @returns 分量为 `(0, 0, 0, 1)` 的新实例。
     */
    public static get unitW(): Vector4 {
        return new Vector4(0, 0, 0, 1);
    }

    /**
     * 返回 Vector4 (1, 0, 0, 0)。
     * @returns 分量为 `(1, 0, 0, 0)` 的新实例。
     */
    public static get unitX(): Vector4 {
        return new Vector4(1, 0, 0, 0);
    }

    /**
     * 返回 Vector4 (0, 1, 0, 0)。
     * @returns 分量为 `(0, 1, 0, 0)` 的新实例。
     */
    public static get unitY(): Vector4 {
        return new Vector4(0, 1, 0, 0);
    }

    /**
     * 返回 Vector4 (0, 0, 1, 0)。
     * @returns 分量为 `(0, 0, 1, 0)` 的新实例。
     */
    public static get unitZ(): Vector4 {
        return new Vector4(0, 0, 1, 0);
    }

    /**
     * 返回所有组件均设置为零的 Vector4。
     * @returns 分量为 `(0, 0, 0, 0)` 的新实例。
     */
    public static get zero(): Vector4 {
        return new Vector4(0, 0, 0, 0);
    }

    /**
     * 矢量的 x 分量。
     */
    #x = 0;

    /**
     * 获取矢量的 x 分量。
     * @returns x 分量。
     */
    public get x(): number {
        return this.#x;
    }

    /**
     * 设置矢量的 x 分量。
     * @param value 新的 x 分量。
     */
    @checkSetterType(Number)
    public set x(value: number) {
        this.#x = value;
    }

    /**
     * 矢量的 y 分量。
     */
    #y = 0;

    /**
     * 获取矢量的 y 分量。
     * @returns y 分量。
     */
    public get y(): number {
        return this.#y;
    }

    /**
     * 设置矢量的 y 分量。
     * @param value 新的 y 分量。
     */
    @checkSetterType(Number)
    public set y(value: number) {
        this.#y = value;
    }

    /**
     * 矢量的 z 分量。
     */
    #z = 0;

    /**
     * 获取矢量的 z 分量。
     * @returns z 分量。
     */
    public get z(): number {
        return this.#z;
    }

    /**
     * 设置矢量的 z 分量。
     * @param value 新的 z 分量。
     */
    @checkSetterType(Number)
    public set z(value: number) {
        this.#z = value;
    }

    /**
     * 矢量的 w 分量。
     */
    #w = 0;

    /**
     * 获取矢量的 w 分量。
     * @returns w 分量。
     */
    public get w(): number {
        return this.#w;
    }

    /**
     * 设置矢量的 w 分量。
     * @param value 新的 w 分量。
     */
    @checkSetterType(Number)
    public set w(value: number) {
        this.#w = value;
    }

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
     * 按重载签名构造 Vector4 实例；四数字签名直接写入分量以绕过重载分派。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        // 常见数值签名：构造批处理结果时避免走重载分派。
        if (params.length === 4 && typeof params[0] === "number" && typeof params[1] === "number" && typeof params[2] === "number" && typeof params[3] === "number") {
            this.#x = params[0];
            this.#y = params[1];
            this.#z = params[2];
            this.#w = params[3];
            return;
        }
        Vector4[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 结构化构造函数。
     * @returns Vector4 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"](): Vector4 {
        return Vector4.zero;
    }

    /**
     * 延迟编译并分派构造器重载，按参数签名初始化实例分量。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        Vector4[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function () { })
            .add([Number], function (this: Vector4, value) {
                this.#x = value;
                this.#y = value;
                this.#z = value;
                this.#w = value;
            })
            .add([Number, Number, Number, Number], function (this: Vector4, x, y, z, w) {
                this.#x = x;
                this.#y = y;
                this.#z = z;
                this.#w = w;
            })
            .add([Vector2, Number, Number], function (this: Vector4, value, z, w) {
                this.#x = value.x;
                this.#y = value.y;
                this.#z = z;
                this.#w = w;
            })
            .add([Vector3, Number], function (this: Vector4, value, w) {
                this.#x = value.x;
                this.#y = value.y;
                this.#z = value.z;
                this.#w = w;
            }).compile();

        return Vector4[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 按 x、y、z、w 顺序迭代当前矢量的分量。
     * @returns 依次产出四个分量的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<number> {
        yield this.#x;
        yield this.#y;
        yield this.#z;
        yield this.#w;
    }

    /**
     * 写入预先求出的四个分量；省略结果实例时新建矢量，允许结果与任一输入共用实例。
     * @param result 可覆盖写入的结果实例；省略时创建新实例。
     * @param x 写入的 x 分量。
     * @param y 写入的 y 分量。
     * @param z 写入的 z 分量。
     * @param w 写入的 w 分量。
     * @returns 写入后的结果实例。
     */
    static #write(result: Vector4 | undefined, x: number, y: number, z: number, w: number): Vector4 {
        if (!result) return new Vector4(x, y, z, w);
        result.#x = x;
        result.#y = y;
        result.#z = z;
        result.#w = w;
        return result;
    }

    /**
     * 读取 xy 分量的独立副本；赋值时仅修改这些分量。
     * @returns 包含当前 x、y 分量的新 Vector2 实例。
     */
    get xy(): Vector2 { return new Vector2(this.#x, this.#y); }
    /**
     * 设置 x、y 分量，保持 z、w 分量不变。
     * @param value 提供新 x、y 分量的二维矢量。
     */
    set xy(value: Vector2) {
        this.#x = value.x;
        this.#y = value.y;
    }

    /**
     * 读取 xz 分量的独立副本；赋值时仅修改这些分量。
     * @returns 包含当前 x、z 分量的新 Vector2 实例。
     */
    get xz(): Vector2 { return new Vector2(this.#x, this.#z); }
    /**
     * 设置 x、z 分量，保持 y、w 分量不变。
     * @param value 第一个分量写入 x，第二个分量写入 z。
     */
    set xz(value: Vector2) {
        this.#x = value.x;
        this.#z = value.y;
    }

    /**
     * 读取 yz 分量的独立副本；赋值时仅修改这些分量。
     * @returns 包含当前 y、z 分量的新 Vector2 实例。
     */
    get yz(): Vector2 { return new Vector2(this.#y, this.#z); }
    /**
     * 设置 y、z 分量，保持 x、w 分量不变。
     * @param value 第一个分量写入 y，第二个分量写入 z。
     */
    set yz(value: Vector2) {
        this.#y = value.x;
        this.#z = value.y;
    }

    /**
     * 读取 xyz 分量的独立副本；赋值时仅修改这些分量。
     * @returns 包含当前 x、y、z 分量的新 Vector3 实例。
     */
    get xyz(): Vector3 { return new Vector3(this.#x, this.#y, this.#z); }
    /**
     * 设置 x、y、z 分量，保持 w 分量不变。
     * @param value 提供新 x、y、z 分量的三维矢量。
     */
    set xyz(value: Vector3) {
        this.#x = value.x;
        this.#y = value.y;
        this.#z = value.z;
    }

    /**
     * 从数组的元素偏移处读取，支持复用结果向量。
     * @param array 提供四个连续分量的数组或类数组对象。
     * @param offset 起始元素偏移，必须为非负安全整数，默认 `0`。
     * @param result 可选结果向量；传入时覆盖其分量并返回同一实例。
     * @returns 读取或写入后的结果向量。
     */
    static fromArray(array: ArrayLike<number>, offset = 0, result?: Vector4): Vector4 {
        if (!Number.isSafeInteger(offset) || offset < 0 || offset + 4 > array.length) throw new RangeError("无效的数组偏移量。");
        return Vector4.#write(result, array[offset], array[offset + 1], array[offset + 2], array[offset + 3]);
    }

    /**
     * 按记录索引读取向量缓冲区（含 SoA、带步长视图）或连续浮点数组。
     * @param buffer 输入 `Vector4Buffer` 或按记录连续存放的数值数组。
     * @param index 记录索引，默认 `0`；连续数组要求为非负安全整数。
     * @param result 可选结果向量；传入时覆盖其分量并返回同一实例。
     * @returns 读取或写入后的结果向量。
     */
    static fromBuffer(buffer: Vector4Buffer | NumericArray, index = 0, result?: Vector4): Vector4 {
        if (buffer instanceof Vector4Buffer) {
            return Vector4.#write(result, buffer.get(index, 0), buffer.get(index, 1), buffer.get(index, 2), buffer.get(index, 3));
        }
        if (!Number.isSafeInteger(index)) throw new RangeError("无效的缓冲区索引。");
        return Vector4.fromArray(buffer, index * 4, result);
    }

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
     * 按分量顺序导出，并从指定元素偏移写入已有数组。
     * @param array 接收分量的数组或类型化数组，默认新建空数组。
     * @param offset 起始元素偏移，必须为非负安全整数，默认 `0`。
     * @returns 写入后的同一 `array`。
     */
    toArray(array: number[] | NumericArray = [], offset = 0): number[] | NumericArray {
        if (!Number.isSafeInteger(offset) || offset < 0 || offset + 4 > (Array.isArray(array) ? 0xffffffff : array.length)) {
            throw new RangeError("无效的数组偏移量。");
        }
        array[offset] = this.#x;
        array[offset + 1] = this.#y;
        array[offset + 2] = this.#z;
        array[offset + 3] = this.#w;
        return array;
    }

    /**
     * 导出到单精度浮点数组。
     * @param array 接收分量的单精度浮点数组；省略时分配长度为 `4` 的新数组。
     * @param offset 起始元素偏移，默认 `0`；数组须有足够容量。
     * @returns 写入后的同一 `Float32Array`。
     */
    toFloat32Array(array: Float32Array = new Float32Array(4), offset = 0): Float32Array {
        return this.toArray(array, offset);
    }

    /**
     * 导出到双精度浮点数组。
     * @param array 接收分量的双精度浮点数组；省略时分配长度为 `4` 的新数组。
     * @param offset 起始元素偏移，默认 `0`；数组须有足够容量。
     * @returns 写入后的同一 `Float64Array`。
     */
    toFloat64Array(array: Float64Array = new Float64Array(4), offset = 0): Float64Array {
        return this.toArray(array, offset);
    }

    /**
     * 逐分量取绝对值。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入绝对值后的结果矢量。
     */
    static abs(value: Vector4, result?: Vector4): Vector4 {
        return Vector4.#write(result, Math.abs(value.#x), Math.abs(value.#y), Math.abs(value.#z), Math.abs(value.#w));
    }

    /**
     * 逐分量向下取整。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入向下取整分量后的结果矢量。
     */
    static floor(value: Vector4, result?: Vector4): Vector4 {
        return Vector4.#write(result, Math.floor(value.#x), Math.floor(value.#y), Math.floor(value.#z), Math.floor(value.#w));
    }

    /**
     * 逐分量向上取整。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入向上取整分量后的结果矢量。
     */
    static ceil(value: Vector4, result?: Vector4): Vector4 {
        return Vector4.#write(result, Math.ceil(value.#x), Math.ceil(value.#y), Math.ceil(value.#z), Math.ceil(value.#w));
    }

    /**
     * 逐分量四舍五入（半值向正无穷取整）。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入四舍五入分量后的结果矢量。
     */
    static round(value: Vector4, result?: Vector4): Vector4 {
        return Vector4.#write(result, Math.round(value.#x), Math.round(value.#y), Math.round(value.#z), Math.round(value.#w));
    }

    /**
     * 逐分量截去小数部分。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入截断分量后的结果矢量。
     */
    static trunc(value: Vector4, result?: Vector4): Vector4 {
        return Vector4.#write(result, Math.trunc(value.#x), Math.trunc(value.#y), Math.trunc(value.#z), Math.trunc(value.#w));
    }

    /**
     * 逐分量取符号。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入符号值（`-1`、`0` 或 `1`）后的结果矢量。
     */
    static sign(value: Vector4, result?: Vector4): Vector4 {
        return Vector4.#write(result, Math.sign(value.#x), Math.sign(value.#y), Math.sign(value.#z), Math.sign(value.#w));
    }

    /**
     * 逐分量取平方根。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入平方根后的结果矢量。
     */
    static sqrt(value: Vector4, result?: Vector4): Vector4 {
        return Vector4.#write(result, Math.sqrt(value.#x), Math.sqrt(value.#y), Math.sqrt(value.#z), Math.sqrt(value.#w));
    }

    /**
     * 逐分量计算自然指数。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入自然指数值后的结果矢量。
     */
    static exp(value: Vector4, result?: Vector4): Vector4 {
        return Vector4.#write(result, Math.exp(value.#x), Math.exp(value.#y), Math.exp(value.#z), Math.exp(value.#w));
    }

    /**
     * 逐分量求倒数，保留 IEEE 754 零除行为。
     * @param value 源矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入倒数后的结果矢量。
     */
    static reciprocal(value: Vector4, result?: Vector4): Vector4 {
        return Vector4.#write(result, 1 / value.#x, 1 / value.#y, 1 / value.#z, 1 / value.#w);
    }

    /**
     * 逐分量求幂，支持标量或每个分量各自的指数。
     * @param value 提供底数的源矢量。
     * @param exponent 标量指数，或逐分量提供指数的矢量。
     * @param result 可选结果矢量；省略时新建实例。
     * @returns 写入幂运算结果后的结果矢量。
     */
    static pow(value: Vector4, exponent: number | Vector4, result?: Vector4): Vector4 {
        return typeof exponent === "number"
            ? Vector4.#write(result, value.#x ** exponent, value.#y ** exponent, value.#z ** exponent, value.#w ** exponent)
            : Vector4.#write(result, value.#x ** exponent.#x, value.#y ** exponent.#y, value.#z ** exponent.#z, value.#w ** exponent.#w);
    }

    /**
     * 返回最小分量。
     * @param value 源矢量。
     * @returns 四个分量中的最小值。
     */
    static minComponent(value: Vector4): number { return Math.min(value.#x, value.#y, value.#z, value.#w); }

    /**
     * 返回最大分量。
     * @param value 源矢量。
     * @returns 四个分量中的最大值。
     */
    static maxComponent(value: Vector4): number { return Math.max(value.#x, value.#y, value.#z, value.#w); }

    /**
     * 返回所有分量之和。
     * @param value 源矢量。
     * @returns 四个分量之和。
     */
    static sum(value: Vector4): number { return value.#x + value.#y + value.#z + value.#w; }

    /**
     * 判断各分量的绝对误差是否均在容差内。
     * @param a 第一个矢量。
     * @param b 第二个矢量。
     * @param epsilon 每个分量允许的最大绝对误差，默认 `1e-6`。
     * @returns 四个分量的绝对误差都不超过 `epsilon` 时返回 `true`。
     */
    static approximately(a: Vector4, b: Vector4, epsilon = 1e-6): boolean {
        return Math.abs(a.#x - b.#x) <= epsilon
            && Math.abs(a.#y - b.#y) <= epsilon
            && Math.abs(a.#z - b.#z) <= epsilon
            && Math.abs(a.#w - b.#w) <= epsilon;
    }

    /**
     * 判断所有分量是否均为有限数。
     * @param value 源矢量。
     * @returns 四个分量均为有限数时返回 `true`。
     */
    static isFinite(value: Vector4): boolean {
        return Number.isFinite(value.#x) && Number.isFinite(value.#y) && Number.isFinite(value.#z) && Number.isFinite(value.#w);
    }

    /**
     * 判断是否存在 NaN 分量。
     * @param value 源矢量。
     * @returns 任一分量为 `NaN` 时返回 `true`。
     */
    static isNaN(value: Vector4): boolean {
        return Number.isNaN(value.#x) || Number.isNaN(value.#y) || Number.isNaN(value.#z) || Number.isNaN(value.#w);
    }

    /**
     * 判断欧几里得长度是否不超过容差，默认精确判断零向量。
     * @param value 源矢量。
     * @param epsilon 长度容差，默认 `0`。
     * @returns 长度不超过 `epsilon` 时返回 `true`。
     */
    static isZero(value: Vector4, epsilon = 0): boolean {
        return Math.hypot(value.#x, value.#y, value.#z, value.#w) <= epsilon;
    }

    /**
     * 尝试单位化；非有限或长度不超过容差时返回 `false`，保持 `result` 不变。
     * @param value 源矢量。
     * @param result 接收单位化结果的矢量。
     * @param epsilon 长度容差，默认 `0`。
     * @returns 成功单位化并写入 `result` 时返回 `true`。
     */
    static tryNormalize(value: Vector4, result: Vector4, epsilon = 0): boolean {
        // 先按最大分量缩放，避免极大值溢出及次正规数舍入丢失方向。
        const scale = Math.max(Math.abs(value.#x), Math.abs(value.#y), Math.abs(value.#z), Math.abs(value.#w));
        if (!Number.isFinite(scale) || scale === 0) return false;
        const x = value.#x / scale, y = value.#y / scale, z = value.#z / scale, w = value.#w / scale;
        const length = Math.hypot(x, y, z, w);
        if (!(length > epsilon / scale)) return false;
        Vector4.#write(result, x / length, y / length, z / length, w / length);
        return true;
    }

    /**
     * 安全单位化；退化时复制 `fallback`，未指定时写入零向量。
     * @param value 源矢量。
     * @param fallback 退化时使用的备用方向；省略时使用零向量。
     * @param result 接收结果的矢量，默认新建零向量。
     * @param epsilon 长度容差，默认 `0`。
     * @returns 写入单位化结果或退化回退值后的 `result`。
     */
    static normalizeSafe(value: Vector4, fallback?: Vector4, result = Vector4.zero, epsilon = 0): Vector4 {
        if (Vector4.tryNormalize(value, result, epsilon)) return result;
        return fallback ? Vector4.#write(result, fallback.#x, fallback.#y, fallback.#z, fallback.#w) : Vector4.#write(result, 0, 0, 0, 0);
    }

    /**
     * 将两个矢量相加。
     * @param value1 第一个源矢量。
     * @param value2 第二个源矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入两个源矢量之和并返回 `void`。
     * @returns 省略 `result` 时返回新的结果矢量；传入 `result` 时原地写入并返回 `void`。
     */
    public static add: WithResult<[value1: Vector4, value2: Vector4], Vector4> =
        overload()
            .add([Vector4, Vector4], function (value1, value2) {
                return new Vector4(
                    value1.#x + value2.#x,
                    value1.#y + value2.#y,
                    value1.#z + value2.#z,
                    value1.#w + value2.#w
                );
            })
            .add([Vector4, Vector4, Vector4], function (value1, value2, result) {
                result.#x = value1.#x + value2.#x;
                result.#y = value1.#y + value2.#y;
                result.#z = value1.#z + value2.#z;
                result.#w = value1.#w + value2.#w;
            }).compile();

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
    public static barycentric: WithResult<[value1: Vector4, value2: Vector4, value3: Vector4, amount1: number, amount2: number], Vector4> =
        overload()
            .add([Vector4, Vector4, Vector4, Number, Number], function (value1, value2, value3, amount1, amount2) {
                return new Vector4(
                    MathHelper.barycentric(value1.#x, value2.#x, value3.#x, amount1, amount2),
                    MathHelper.barycentric(value1.#y, value2.#y, value3.#y, amount1, amount2),
                    MathHelper.barycentric(value1.#z, value2.#z, value3.#z, amount1, amount2),
                    MathHelper.barycentric(value1.#w, value2.#w, value3.#w, amount1, amount2)
                );
            })
            .add([Vector4, Vector4, Vector4, Number, Number, Vector4], function (value1, value2, value3, amount1, amount2, result) {
                result.#x = MathHelper.barycentric(value1.#x, value2.#x, value3.#x, amount1, amount2);
                result.#y = MathHelper.barycentric(value1.#y, value2.#y, value3.#y, amount1, amount2);
                result.#z = MathHelper.barycentric(value1.#z, value2.#z, value3.#z, amount1, amount2);
                result.#w = MathHelper.barycentric(value1.#w, value2.#w, value3.#w, amount1, amount2);
            }).compile();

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
    public static catmullRom: WithResult<[value1: Vector4, value2: Vector4, value3: Vector4, value4: Vector4, amount: number], Vector4> =
        overload()
            .add([Vector4, Vector4, Vector4, Vector4, Number], function (value1, value2, value3, value4, amount) {
                return new Vector4(
                    MathHelper.catmullRom(value1.#x, value2.#x, value3.#x, value4.#x, amount),
                    MathHelper.catmullRom(value1.#y, value2.#y, value3.#y, value4.#y, amount),
                    MathHelper.catmullRom(value1.#z, value2.#z, value3.#z, value4.#z, amount),
                    MathHelper.catmullRom(value1.#w, value2.#w, value3.#w, value4.#w, amount)
                );
            })
            .add([Vector4, Vector4, Vector4, Vector4, Number, Vector4], function (value1, value2, value3, value4, amount, result) {
                result.#x = MathHelper.catmullRom(value1.#x, value2.#x, value3.#x, value4.#x, amount);
                result.#y = MathHelper.catmullRom(value1.#y, value2.#y, value3.#y, value4.#y, amount);
                result.#z = MathHelper.catmullRom(value1.#z, value2.#z, value3.#z, value4.#z, amount);
                result.#w = MathHelper.catmullRom(value1.#w, value2.#w, value3.#w, value4.#w, amount);
            }).compile();

    /**
     * 将值限制在指定范围内。
     * @param value1 逐分量待限制的源矢量。
     * @param min 提供各分量下界的矢量。
     * @param max 提供各分量上界的矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入限制后的分量并返回 `void`。
     * @returns 省略 `result` 时返回新的限制结果；传入 `result` 时原地写入并返回 `void`。
     */
    public static clamp: WithResult<[value1: Vector4, min: Vector4, max: Vector4], Vector4> =
        overload()
            .add([Vector4, Vector4, Vector4], function (value1, min, max) {
                return new Vector4(
                    MathHelper.clamp(value1.#x, min.#x, max.#x),
                    MathHelper.clamp(value1.#y, min.#y, max.#y),
                    MathHelper.clamp(value1.#z, min.#z, max.#z),
                    MathHelper.clamp(value1.#w, min.#w, max.#w)
                );
            })
            .add([Vector4, Vector4, Vector4, Vector4], function (value1, min, max, result) {
                result.#x = MathHelper.clamp(value1.#x, min.#x, max.#x);
                result.#y = MathHelper.clamp(value1.#y, min.#y, max.#y);
                result.#z = MathHelper.clamp(value1.#z, min.#z, max.#z);
                result.#w = MathHelper.clamp(value1.#w, min.#w, max.#w);
            }).compile();

    /**
     * 计算两个矢量之间的距离。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 两个矢量之间的距离。
     */
    public static distance: (value1: Vector4, value2: Vector4) => number =
        overload()
            .add([Vector4, Vector4], function (value1, value2) {
                const deltaW = value1.w - value2.w;
                const deltaX = value1.x - value2.x;
                const deltaY = value1.y - value2.y;
                const deltaZ = value1.z - value2.z;

                return Math.sqrt(deltaW ** 2 + deltaX ** 2 + deltaY ** 2 + deltaZ ** 2);
            }).compile();

    /**
     * 计算两个矢量之间距离的平方。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 两个矢量各分量差值的平方和。
     */
    public static distanceSquared: (value1: Vector4, value2: Vector4) => number =
        overload()
            .add([Vector4, Vector4], function (value1, value2) {
                const deltaW = value1.w - value2.w;
                const deltaX = value1.x - value2.x;
                const deltaY = value1.y - value2.y;
                const deltaZ = value1.z - value2.z;

                return deltaW ** 2 + deltaX ** 2 + deltaY ** 2 + deltaZ ** 2;
            }).compile();

    /**
     * 将矢量除以标量或另一个矢量；支持省略或传入 `result` 输出矢量的两种重载。
     * @param value1 源矢量。
     * @param divider 标量除数，用于 `(value1, divider[, result])` 重载。
     * @param value2 逐分量除数矢量，用于 `(value1, value2[, result])` 重载。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入相除结果并返回 `void`。
     * @returns 省略 `result` 时返回新的相除结果；传入 `result` 时原地写入并返回 `void`。
     */
    public static divide: WithResult<[value1: Vector4, divider: number], Vector4> &
        WithResult<[value1: Vector4, value2: Vector4], Vector4> =
        overload()
            .add([Vector4, Number], function (value1, divider) {
                const factor = 1 / divider;
                return new Vector4(
                    value1.#x * factor,
                    value1.#y * factor,
                    value1.#z * factor,
                    value1.#w * factor
                );
            })
            .add([Vector4, Number, Vector4], function (value1, divider, result) {
                const factor = 1 / divider;
                result.#x = value1.#x * factor;
                result.#y = value1.#y * factor;
                result.#z = value1.#z * factor;
                result.#w = value1.#w * factor;
            })
            .add([Vector4, Vector4], function (value1, value2) {
                return new Vector4(
                    value1.#x / value2.#x,
                    value1.#y / value2.#y,
                    value1.#z / value2.#z,
                    value1.#w / value2.#w
                );
            })
            .add([Vector4, Vector4, Vector4], function (value1, value2, result) {
                result.#x = value1.#x / value2.#x;
                result.#y = value1.#y / value2.#y;
                result.#z = value1.#z / value2.#z;
                result.#w = value1.#w / value2.#w;
            }).compile();

    /**
     * 计算两个矢量的点积。
     * @param vector1 源矢量。
     * @param vector2 源矢量。
     * @returns 点积。
     */
    public static dot: (vector1: Vector4, vector2: Vector4) => number =
        overload()
            .add([Vector4, Vector4], function (vector1, vector2) {
                const x1 = vector1.#x, y1 = vector1.#y, z1 = vector1.#z, w1 = vector1.#w;
                const x2 = vector2.#x, y2 = vector2.#y, z2 = vector2.#z, w2 = vector2.#w;
                return x1 * x2 + y1 * y2 + z1 * z2 + w1 * w2;
            }).compile();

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
    public static hermite: WithResult<[value1: Vector4, tangent1: Vector4, value2: Vector4, tangent2: Vector4, amount: number], Vector4> =
        overload()
            .add([Vector4, Vector4, Vector4, Vector4, Number], function (value1, tangent1, value2, tangent2, amount) {
                return new Vector4(
                    MathHelper.hermite(value1.#x, tangent1.#x, value2.#x, tangent2.#x, amount),
                    MathHelper.hermite(value1.#y, tangent1.#y, value2.#y, tangent2.#y, amount),
                    MathHelper.hermite(value1.#z, tangent1.#z, value2.#z, tangent2.#z, amount),
                    MathHelper.hermite(value1.#w, tangent1.#w, value2.#w, tangent2.#w, amount)
                );
            })
            .add([Vector4, Vector4, Vector4, Vector4, Number, Vector4], function (value1, tangent1, value2, tangent2, amount, result) {
                result.#x = MathHelper.hermite(value1.#x, tangent1.#x, value2.#x, tangent2.#x, amount);
                result.#y = MathHelper.hermite(value1.#y, tangent1.#y, value2.#y, tangent2.#y, amount);
                result.#z = MathHelper.hermite(value1.#z, tangent1.#z, value2.#z, tangent2.#z, amount);
                result.#w = MathHelper.hermite(value1.#w, tangent1.#w, value2.#w, tangent2.#w, amount);
            }).compile();

    /**
     * 在两个矢量之间执行线性插值。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param amount 指示 value2 权重的 0 到 1 之间的值。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入插值结果并返回 `void`。
     * @returns 省略 `result` 时返回新的插值结果；传入 `result` 时原地写入并返回 `void`。
     */
    public static lerp: WithResult<[value1: Vector4, value2: Vector4, amount: number], Vector4> =
        overload()
            .add([Vector4, Vector4, Number], function (value1, value2, amount) {
                return new Vector4(
                    MathHelper.lerp(value1.#x, value2.#x, amount),
                    MathHelper.lerp(value1.#y, value2.#y, amount),
                    MathHelper.lerp(value1.#z, value2.#z, amount),
                    MathHelper.lerp(value1.#w, value2.#w, amount)
                );
            })
            .add([Vector4, Vector4, Number, Vector4], function (value1, value2, amount, result) {
                result.#x = MathHelper.lerp(value1.#x, value2.#x, amount);
                result.#y = MathHelper.lerp(value1.#y, value2.#y, amount);
                result.#z = MathHelper.lerp(value1.#z, value2.#z, amount);
                result.#w = MathHelper.lerp(value1.#w, value2.#w, amount);
            }).compile();

    /**
     * 从每个匹配的组件对中返回包含最大值的矢量。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入逐分量最大值并返回 `void`。
     * @returns 省略 `result` 时返回新的最大值矢量；传入 `result` 时原地写入并返回 `void`。
     */
    public static max: WithResult<[value1: Vector4, value2: Vector4], Vector4> =
        overload()
            .add([Vector4, Vector4], function (value1, value2) {
                return new Vector4(
                    Math.max(value1.#x, value2.#x),
                    Math.max(value1.#y, value2.#y),
                    Math.max(value1.#z, value2.#z),
                    Math.max(value1.#w, value2.#w)
                );
            })
            .add([Vector4, Vector4, Vector4], function (value1, value2, result) {
                result.#x = Math.max(value1.#x, value2.#x);
                result.#y = Math.max(value1.#y, value2.#y);
                result.#z = Math.max(value1.#z, value2.#z);
                result.#w = Math.max(value1.#w, value2.#w);
            }).compile();

    /**
     * 从每个匹配的组件对中返回包含最小值的矢量。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入逐分量最小值并返回 `void`。
     * @returns 省略 `result` 时返回新的最小值矢量；传入 `result` 时原地写入并返回 `void`。
     */
    public static min: WithResult<[value1: Vector4, value2: Vector4], Vector4> =
        overload()
            .add([Vector4, Vector4], function (value1, value2) {
                return new Vector4(
                    Math.min(value1.#x, value2.#x),
                    Math.min(value1.#y, value2.#y),
                    Math.min(value1.#z, value2.#z),
                    Math.min(value1.#w, value2.#w)
                );
            })
            .add([Vector4, Vector4, Vector4], function (value1, value2, result) {
                result.#x = Math.min(value1.#x, value2.#x);
                result.#y = Math.min(value1.#y, value2.#y);
                result.#z = Math.min(value1.#z, value2.#z);
                result.#w = Math.min(value1.#w, value2.#w);
            }).compile();

    /**
     * 将矢量乘以标量或另一个矢量；支持省略或传入 `result` 输出矢量的两种重载。
     * @param value1 源矢量。
     * @param scaleFactor 标量乘数，用于 `(value1, scaleFactor[, result])` 重载。
     * @param value2 逐分量乘数矢量，用于 `(value1, value2[, result])` 重载。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入相乘结果并返回 `void`。
     * @returns 省略 `result` 时返回新的相乘结果；传入 `result` 时原地写入并返回 `void`。
     */
    public static multiply: WithResult<[value1: Vector4, scaleFactor: number], Vector4> &
        WithResult<[value1: Vector4, value2: Vector4], Vector4> =
        overload()
            .add([Vector4, Number], function (value1, value2) {
                return new Vector4(
                    value1.#x * value2,
                    value1.#y * value2,
                    value1.#z * value2,
                    value1.#w * value2
                );
            })
            .add([Vector4, Number, Vector4], function (value1, value2, result) {
                result.#x = value1.#x * value2;
                result.#y = value1.#y * value2;
                result.#z = value1.#z * value2;
                result.#w = value1.#w * value2;
            })
            .add([Vector4, Vector4], function (value1, value2) {
                return new Vector4(
                    value1.#x * value2.#x,
                    value1.#y * value2.#y,
                    value1.#z * value2.#z,
                    value1.#w * value2.#w
                );
            })
            .add([Vector4, Vector4, Vector4], function (value1, value2, result) {
                result.#x = value1.#x * value2.#x;
                result.#y = value1.#y * value2.#y;
                result.#z = value1.#z * value2.#z;
                result.#w = value1.#w * value2.#w;
            }).compile();

    /**
     * 返回指向反方向的矢量。
     * @param value 源矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入取反结果并返回 `void`。
     * @returns 省略 `result` 时返回新的取反结果；传入 `result` 时原地写入并返回 `void`。
     */
    public static negate: WithResult<[value: Vector4], Vector4> =
        overload()
            .add([Vector4], function (value) {
                return new Vector4(-value.#x, -value.#y, -value.#z, -value.#w);
            })
            .add([Vector4, Vector4], function (value, result) {
                result.#x = -value.#x;
                result.#y = -value.#y;
                result.#z = -value.#z;
                result.#w = -value.#w;
            }).compile();

    /**
     * 将指定矢量单位化。
     * @param vector 源 Vector4。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入单位化结果并返回 `void`。
     * @returns 省略 `result` 时返回新的单位矢量；传入 `result` 时原地写入并返回 `void`。
     */
    public static normalize: WithResult<[vector: Vector4], Vector4> =
        overload()
            .add([Vector4], function (value) {
                const x = value.#x, y = value.#y, z = value.#z, w = value.#w;
                const factor = 1 / Math.sqrt(x ** 2 + y ** 2 + z ** 2 + w ** 2);
                return new Vector4(x * factor, y * factor, z * factor, w * factor);
            })
            .add([Vector4, Vector4], function (value, result) {
                const x = value.#x, y = value.#y, z = value.#z, w = value.#w;
                const factor = 1 / Math.sqrt(x ** 2 + y ** 2 + z ** 2 + w ** 2);
                result.#x = x * factor;
                result.#y = y * factor;
                result.#z = z * factor;
                result.#w = w * factor;
            }).compile();

    /**
     * 使用三次方程计算两个值之间的插值。
     * @param value1 源值。
     * @param value2 源值。
     * @param amount 权重值。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入平滑插值结果并返回 `void`。
     * @returns 省略 `result` 时返回新的插值结果；传入 `result` 时原地写入并返回 `void`。
     */
    public static smoothStep: WithResult<[value1: Vector4, value2: Vector4, amount: number], Vector4> =
        overload()
            .add([Vector4, Vector4, Number], function (value1, value2, amount) {
                return new Vector4(
                    MathHelper.smoothStep(value1.#x, value2.#x, amount),
                    MathHelper.smoothStep(value1.#y, value2.#y, amount),
                    MathHelper.smoothStep(value1.#z, value2.#z, amount),
                    MathHelper.smoothStep(value1.#w, value2.#w, amount)
                );
            })
            .add([Vector4, Vector4, Number, Vector4], function (value1, value2, amount, result) {
                result.#x = MathHelper.smoothStep(value1.#x, value2.#x, amount);
                result.#y = MathHelper.smoothStep(value1.#y, value2.#y, amount);
                result.#z = MathHelper.smoothStep(value1.#z, value2.#z, amount);
                result.#w = MathHelper.smoothStep(value1.#w, value2.#w, amount);
            }).compile();

    /**
     * 将一个矢量减去一个矢量。
     * @param value1 被减矢量。
     * @param value2 减去的矢量。
     * @param result [OutAttribute] 可选的输出矢量；传入时原地写入相减结果并返回 `void`。
     * @returns 省略 `result` 时返回新的相减结果；传入 `result` 时原地写入并返回 `void`。
     */
    public static subtract: WithResult<[value1: Vector4, value2: Vector4], Vector4> =
        overload()
            .add([Vector4, Vector4], function (value1, value2) {
                return new Vector4(
                    value1.#x - value2.#x,
                    value1.#y - value2.#y,
                    value1.#z - value2.#z,
                    value1.#w - value2.#w
                );
            })
            .add([Vector4, Vector4, Vector4], function (value1, value2, result) {
                result.#x = value1.#x - value2.#x;
                result.#y = value1.#y - value2.#y;
                result.#z = value1.#z - value2.#z;
                result.#w = value1.#w - value2.#w;
            }).compile();

    /**
     * 将整批向量变换到等长、同精度的缓冲区。
     * @param source 输入 Vector4 缓冲区。
     * @param matrix 用于变换的矩阵。
     * @param destination 接收结果的等长同精度 Vector4 缓冲区，可与 `source` 相同。
     */
    public static transform(source: Vector4Buffer, matrix: Matrix, destination: Vector4Buffer): void;
    /**
     * 通过给定 Matrix 变换 Vector2。
     * @param position 源 Vector2。
     * @param matrix 变换 Matrix。
     * @returns 结果矢量。
     */
    public static transform(position: Vector2, matrix: Matrix): Vector4;
    /**
     * 通过给定 Matrix 变换 Vector2。
     * @param position 源 Vector2。
     * @param matrix 变换 Matrix。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    public static transform(position: Vector2, matrix: Matrix, result: Vector4): void;
    /**
     * 通过指定 Quaternion 将 Vector2 变换为 Vector4。
     * @param value 要变换的 Vector2。
     * @param rotation 要应用的 Quaternion 旋转。
     * @returns 结果矢量。
     */
    public static transform(value: Vector2, rotation: Quaternion): Vector4;
    /**
     * 通过指定 Quaternion 将 Vector2 变换为 Vector4。
     * @param value 要变换的 Vector2。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    public static transform(value: Vector2, rotation: Quaternion, result: Vector4): void;
    /**
     * 通过给定 Matrix 变换 Vector3。
     * @param position 源 Vector3。
     * @param matrix 变换 Matrix。
     * @returns 结果矢量。
     */
    public static transform(position: Vector3, matrix: Matrix): Vector4;
    /**
     * 通过给定 Matrix 变换 Vector3。
     * @param position 源 Vector3。
     * @param matrix 变换 Matrix。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    public static transform(position: Vector3, matrix: Matrix, result: Vector4): void;
    /**
     * 通过指定 Quaternion 将 Vector3 变换为 Vector4。
     * @param value 要变换的 Vector3。
     * @param rotation 要应用的 Quaternion 旋转。
     * @returns 结果矢量。
     */
    public static transform(value: Vector3, rotation: Quaternion): Vector4;
    /**
     * 通过指定 Quaternion 将 Vector3 变换为 Vector4。
     * @param value 要变换的 Vector3。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    public static transform(value: Vector3, rotation: Quaternion, result: Vector4): void;
    /**
     * 通过指定 Matrix 变换 Vector4。
     * @param vector 源 Vector4。
     * @param matrix 变换 Matrix。
     * @returns 结果矢量。
     */
    public static transform(vector: Vector4, matrix: Matrix): Vector4;
    /**
     * 通过指定 Matrix 变换 Vector4。
     * @param vector 源 Vector4。
     * @param matrix 变换 Matrix。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    public static transform(vector: Vector4, matrix: Matrix, result: Vector4): void;
    /**
     * 通过指定 Quaternion 变换 Vector4。
     * @param value 要变换的 Vector4。
     * @param rotation 要应用的 Quaternion 旋转。
     * @returns 结果矢量。
     */
    public static transform(value: Vector4, rotation: Quaternion): Vector4;
    /**
     * 通过指定 Quaternion 变换 Vector4。
     * @param value 要变换的 Vector4。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param result [OutAttribute] 通过变换得到的 Vector4。
     */
    public static transform(value: Vector4, rotation: Quaternion, result: Vector4): void;
    /**
     * 通过指定 Matrix 将 Vector4 数组中的指定范围变换为目标数组的指定范围。
     * @param sourceArray 包含要变换的范围的 Vector4 数组。
     * @param sourceIndex 源数组中要变换的首个 Vector4 的索引。
     * @param matrix 要应用的变换 Matrix。
     * @param destinationArray 要将结果写入到的现有 Vector4 目标数组。
     * @param destinationIndex 目标数组中要写入的首个 Vector4 的索引。
     * @param length 要变换的 Vector4 数量。
     */
    public static transform(
        sourceArray: List<Vector4>,
        sourceIndex: number,
        matrix: Matrix,
        destinationArray: List<Vector4>,
        destinationIndex: number,
        length: number
    ): void;
    /**
     * 通过指定 Quaternion 将 Vector4 数组中的指定范围变换为目标数组的指定范围。
     * @param sourceArray 包含要变换的范围的 Vector4 数组。
     * @param sourceIndex 源数组中要变换的首个 Vector4 的索引。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param destinationArray 要将结果写入到的现有 Vector4 目标数组。
     * @param destinationIndex 目标数组中要写入的首个 Vector4 的索引。
     * @param length 要变换的 Vector4 数量。
     */
    public static transform(
        sourceArray: List<Vector4>,
        sourceIndex: number,
        rotation: Quaternion,
        destinationArray: List<Vector4>,
        destinationIndex: number,
        length: number
    ): void;
    /**
     * 通过指定 Matrix 变换 Vector4 数组。
     * @param sourceArray 要变换的 Vector4 数组。
     * @param matrix 要应用的变换 Matrix。
     * @param destinationArray 变换后的 Vector4 被写入的现有目标数组。
     */
    public static transform(
        sourceArray: List<Vector4>,
        matrix: Matrix,
        destinationArray: List<Vector4>
    ): void;
    /**
     * 通过指定 Quaternion 变换 Vector4 数组。
     * @param sourceArray 要变换的 Vector4 数组。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param destinationArray 变换后的 Vector4 被写入的现有目标数组。
     */
    public static transform(
        sourceArray: List<Vector4>,
        rotation: Quaternion,
        destinationArray: List<Vector4>
    ): void;
    /**
     * 按重载签名变换单个矢量、缓冲区或列表范围，并返回或写入对应的结果。
     * @param params 按重载签名接收的实参列表。
     * @returns 按匹配重载返回变换后的 Vector4；原地写入或批量变换重载返回 `void`。
     */
    public static transform(...params: any): any {
        /**
         * 对三维输入和齐次输入应用同一四元数旋转，仅旋转 xyz 分量。
         * @param position 提供 x、y、z 分量的输入矢量。
         * @param rotation 要应用的四元数旋转。
         * @param result 接收旋转结果的 Vector4 实例。
         * @param w 写入结果第四个分量的齐次 w 值。
         * @returns 写入后的 `result` 实例。
         */
        const rotate = (position: Vector3 | Vector4, rotation: Quaternion, result: Vector4, w: number) => {
            const x = position.x, y = position.y, z = position.z;
            const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
            const x2 = rx + rx, y2 = ry + ry, z2 = rz + rz;
            const wx = rw * x2, wy = rw * y2, wz = rw * z2;
            const xx = rx * x2, xy = rx * y2, xz = rx * z2;
            const yy = ry * y2, yz = ry * z2, zz = rz * z2;
            result.#x = x * (1 - yy - zz) + y * (xy - wz) + z * (xz + wy);
            result.#y = x * (xy + wz) + y * (1 - xx - zz) + z * (yz - wx);
            result.#z = x * (xz - wy) + y * (yz + wx) + z * (1 - xx - yy);
            result.#w = w;
            return result;
        };
        const compiled = overload()
            .add([Vector2, Matrix], function (position, matrix) {
                const x = position.x, y = position.y;

                return new Vector4(
                    (x * matrix.m11) + (y * matrix.m21) + matrix.m41,
                    (x * matrix.m12) + (y * matrix.m22) + matrix.m42,
                    (x * matrix.m13) + (y * matrix.m23) + matrix.m43,
                    (x * matrix.m14) + (y * matrix.m24) + matrix.m44
                );
            })
            .add([Vector2, Matrix, Vector4], function (position, matrix, result) {
                const x = position.x, y = position.y;

                result.#x = (x * matrix.m11) + (y * matrix.m21) + matrix.m41;
                result.#y = (x * matrix.m12) + (y * matrix.m22) + matrix.m42;
                result.#z = (x * matrix.m13) + (y * matrix.m23) + matrix.m43;
                result.#w = (x * matrix.m14) + (y * matrix.m24) + matrix.m44;
            })
            .add([Vector2, Quaternion], function (value, rotation) {
                const x = value.x, y = value.y;
                const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
                const x2 = rx + rx, y2 = ry + ry, z2 = rz + rz;
                const wz2 = rw * z2, xy2 = rx * y2, zz2 = rz * z2;

                return new Vector4(
                    x * (1.0 - ry * y2 - zz2) + y * (xy2 - wz2),
                    x * (xy2 + wz2) + y * (1.0 - rx * x2 - zz2),
                    x * (rx * z2 - rw * y2) + y * (ry * z2 + rw * x2),
                    1.0
                );
            })
            .add([Vector2, Quaternion, Vector4], function (value, rotation, result) {
                const x = value.x, y = value.y;
                const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
                const x2 = rx + rx, y2 = ry + ry, z2 = rz + rz;
                const wz2 = rw * z2, xy2 = rx * y2, zz2 = rz * z2;

                result.#x = x * (1.0 - ry * y2 - zz2) + y * (xy2 - wz2);
                result.#y = x * (xy2 + wz2) + y * (1.0 - rx * x2 - zz2);
                result.#z = x * (rx * z2 - rw * y2) + y * (ry * z2 + rw * x2);
                result.#w = 1.0;
            })
            .add([Vector3, Matrix], function (position, matrix) {
                const x = position.x, y = position.y, z = position.z;

                return new Vector4(
                    (x * matrix.m11) + (y * matrix.m21) + (z * matrix.m31) + matrix.m41,
                    (x * matrix.m12) + (y * matrix.m22) + (z * matrix.m32) + matrix.m42,
                    (x * matrix.m13) + (y * matrix.m23) + (z * matrix.m33) + matrix.m43,
                    (x * matrix.m14) + (y * matrix.m24) + (z * matrix.m34) + matrix.m44
                );
            })
            .add([Vector3, Matrix, Vector4], function (position, matrix, result) {
                const x = position.x, y = position.y, z = position.z;

                result.#x = (x * matrix.m11) + (y * matrix.m21) + (z * matrix.m31) + matrix.m41;
                result.#y = (x * matrix.m12) + (y * matrix.m22) + (z * matrix.m32) + matrix.m42;
                result.#z = (x * matrix.m13) + (y * matrix.m23) + (z * matrix.m33) + matrix.m43;
                result.#w = (x * matrix.m14) + (y * matrix.m24) + (z * matrix.m34) + matrix.m44;
            })
            .add([Vector3, Quaternion], function (position, rotation) {
                return rotate(position, rotation, new Vector4(), 1);
            })
            .add([Vector3, Quaternion, Vector4], function (position, rotation, result) {
                rotate(position, rotation, result, 1);
            })
            .add([Vector4, Matrix], function (position, matrix) {
                const x = position.#x, y = position.#y, z = position.#z, w = position.#w;

                return new Vector4(
                    (x * matrix.m11) + (y * matrix.m21) + (z * matrix.m31) + (w * matrix.m41),
                    (x * matrix.m12) + (y * matrix.m22) + (z * matrix.m32) + (w * matrix.m42),
                    (x * matrix.m13) + (y * matrix.m23) + (z * matrix.m33) + (w * matrix.m43),
                    (x * matrix.m14) + (y * matrix.m24) + (z * matrix.m34) + (w * matrix.m44)
                );
            })
            .add([Vector4, Matrix, Vector4], function (position, matrix, result) {
                const x = position.#x, y = position.#y, z = position.#z, w = position.#w;

                result.#x = (x * matrix.m11) + (y * matrix.m21) + (z * matrix.m31) + (w * matrix.m41);
                result.#y = (x * matrix.m12) + (y * matrix.m22) + (z * matrix.m32) + (w * matrix.m42);
                result.#z = (x * matrix.m13) + (y * matrix.m23) + (z * matrix.m33) + (w * matrix.m43);
                result.#w = (x * matrix.m14) + (y * matrix.m24) + (z * matrix.m34) + (w * matrix.m44);
            })
            .add([Vector4, Quaternion], function (value, rotation) {
                return rotate(value, rotation, new Vector4(), value.#w);
            })
            .add([Vector4, Quaternion, Vector4], function (value, rotation, result) {
                rotate(value, rotation, result, value.#w);
            })
            .add([Vector4Buffer, Matrix, Vector4Buffer], function (source, matrix, destination) {
                Vector4.transformBatch(source, matrix, destination);
            })
            .add([List.T(Vector4), Number, Matrix, List.T(Vector4), Number, Number], function (sourceArray, sourceIndex, matrix, destinationArray, destinationIndex, length) {
                const apply = compiled.get(Vector4, Matrix);
                transformRange<Vector4>(sourceArray, sourceIndex, destinationArray, destinationIndex, length,
                    value => apply(value, matrix));
            })
            .add([List.T(Vector4), Number, Quaternion, List.T(Vector4), Number, Number], function (sourceArray, sourceIndex, quaternion, destinationArray, destinationIndex, length) {
                const apply = compiled.get(Vector4, Quaternion);
                transformRange<Vector4>(sourceArray, sourceIndex, destinationArray, destinationIndex, length,
                    value => apply(value, quaternion));
            })
            .add([List.T(Vector4), Matrix, List.T(Vector4)], function (sourceArray, matrix, destinationArray) {
                Vector4.transform(sourceArray, 0, matrix, destinationArray, 0, sourceArray.length);
            })
            .add([List.T(Vector4), Quaternion, List.T(Vector4)], function (sourceArray, rotation, destinationArray) {
                Vector4.transform(sourceArray, 0, rotation, destinationArray, 0, sourceArray.length);
            }).compile();

        Vector4.transform = compiled as typeof Vector4.transform;

        return Vector4.transform.apply(this, params);
    }

    /**
     * 对传入的 Vector4 取反。
     * @param other 用于取反的 Vector4。
     * @returns 取反后的 Vector4。
     */
    public static ["-"](other: Vector4): Vector4;
    /**
     * 编译并执行静态取负重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 各分量取反后的新 Vector4。
     */
    public static ["-"](...params: any): any {
        Vector4["-"] = overload([Vector4], function (value) {
            return Vector4.negate(value);
        }).compile();

        return Vector4["-"].apply(this, params);
    }

    /**
     * 将当前 Vector4 与另一个 Vector4 相加。
     * @param other 用于相加的 Vector4。
     * @returns 相加后的 Vector4。
     */
    public ["+"](other: Vector4): Vector4;
    /**
     * 编译并执行实例加法重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前向量与参数向量逐分量相加后的新 Vector4。
     */
    public ["+"](...params: any): any {
        Vector4.prototype["+"] = overload([Vector4], function (this: Vector4, other) {
            return Vector4.add(this, other);
        }).compile();

        return Vector4.prototype["+"].apply(this, params);
    }

    /**
     * 将当前 Vector4 与另一个 Vector4 相减。
     * @param other 用于相减的 Vector4。
     * @returns 相减后的 Vector4。
     */
    public ["-"](other: Vector4): Vector4;
    /**
     * 编译并执行实例减法重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前向量减去参数向量后的新 Vector4。
     */
    public ["-"](...params: any): any {
        Vector4.prototype["-"] = overload([Vector4], function (this: Vector4, other) {
            return Vector4.subtract(this, other);
        }).compile();

        return Vector4.prototype["-"].apply(this, params);
    }

    /**
     * 将当前 Vector4 与另一个 Vector4 相乘。
     * @param other 用于相乘的 Vector4。
     * @returns 相乘后的 Vector4。
     */
    public ["*"](other: Vector4): Vector4;
    /**
     * 编译并执行实例逐分量乘法重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前向量与参数向量逐分量相乘后的新 Vector4。
     */
    public ["*"](...params: any): any {
        Vector4.prototype["*"] = overload([Vector4], function (this: Vector4, other) {
            return Vector4.multiply(this, other);
        }).compile();

        return Vector4.prototype["*"].apply(this, params);
    }

    /**
     * 将当前 Vector4 与另一个 Vector4 相除。
     * @param other 用于相除的 Vector4。
     * @returns 相除后的 Vector4。
     */
    public ["/"](other: Vector4): Vector4;
    /**
     * 编译并执行实例逐分量除法重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前向量逐分量除以参数向量后的新 Vector4。
     */
    public ["/"](...params: any): any {
        Vector4.prototype["/"] = overload([Vector4], function (this: Vector4, other) {
            return Vector4.divide(this, other);
        }).compile();

        return Vector4.prototype["/"].apply(this, params);
    }

    /**
     * 确定指定的 Vector4 是否等于当前 Vector4。
     * @param other 用于与当前 Vector4 比较的 Vector4。
     * @returns 是否相等。
     */
    public ["=="](other: Vector4): boolean;
    /**
     * 编译并执行实例相等比较重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 逐分量精确相等时返回 `true`，否则返回 `false`。
     */
    public ["=="](...params: any): any {
        Vector4.prototype["=="] = overload([Vector4], function (this: Vector4, other) {
            return this.equals(other);
        }).compile();

        return Vector4.prototype["=="].apply(this, params);
    }

    /**
     * 确定指定的 Vector4 是否不等于当前 Vector4。
     * @param other 用于与当前 Vector4 比较的 Vector4。
     * @returns 是否不相等。
     */
    public ["!="](other: Vector4): boolean;
    /**
     * 编译并执行实例不等比较重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 逐分量并非全部精确相等时返回 `true`，否则返回 `false`。
     */
    public ["!="](...params: any): any {
        Vector4.prototype["!="] = overload([Vector4], function (this: Vector4, other) {
            return !this.equals(other);
        }).compile();

        return Vector4.prototype["!="].apply(this, params);
    }

    /**
     * 确定指定的 Vector4 是否等于当前 Vector4。
     * @param other 用于与当前 Vector4 比较的 Vector4。
     * @returns 是否相等。
     */
    public equals(other: Vector4): boolean;
    /**
     * 编译并执行逐分量精确相等比较。
     * @param params 按重载签名接收的实参列表。
     * @returns 传入 Vector4 且四个分量均严格相等时返回 `true`；其他参数或不等时返回 `false`。
     */
    public equals(...params: any): any {
        Vector4.prototype.equals = overload([Vector4], function (this: Vector4, other) {
            return this.#x === other.#x && this.#y === other.#y && this.#z === other.#z && this.#w === other.#w;
        }).any(() => false).compile();

        return Vector4.prototype.equals.apply(this, params);
    }

    /**
     * 计算矢量的长度。
     * @returns 矢量的长度。
     */
    public length(): number;
    /**
     * 编译并执行矢量长度计算。
     * @param params 按重载签名接收的实参列表。
     * @returns 四个分量平方和的平方根。
     */
    public length(...params: any): any {
        Vector4.prototype.length = overload([], function (this: Vector4) {
            return Math.sqrt(this.#x ** 2 + this.#y ** 2 + this.#z ** 2 + this.#w ** 2);
        }).compile();

        return Vector4.prototype.length.apply(this, params);
    }

    /**
     * 计算矢量长度的平方。
     * @returns 四个分量的平方和。
     */
    public lengthSquared(): number;
    /**
     * 编译并执行矢量长度平方计算。
     * @param params 按重载签名接收的实参列表。
     * @returns 四个分量的平方和。
     */
    public lengthSquared(...params: any): any {
        Vector4.prototype.lengthSquared = overload([], function (this: Vector4) {
            return this.#x ** 2 + this.#y ** 2 + this.#z ** 2 + this.#w ** 2;
        }).compile();

        return Vector4.prototype.lengthSquared.apply(this, params);
    }

    /**
     * 将当前矢量转为单位矢量。
     */
    public normalize(): void;
    /**
     * 编译并原地执行单位化，将当前实例各分量除以矢量长度。
     * @param params 按重载签名接收的实参列表。
     * @returns 无返回值；原地修改当前实例。
     */
    public normalize(...params: any): any {
        Vector4.prototype.normalize = overload()
            .add([], function (this: Vector4) {
                const factor = 1 / Math.sqrt(this.#x ** 2 + this.#y ** 2 + this.#z ** 2 + this.#w ** 2);
                this.#x *= factor;
                this.#y *= factor;
                this.#z *= factor;
                this.#w *= factor;
            }).compile();

        return Vector4.prototype.normalize.apply(this, params);
    }

    /**
     * 返回当前对象的 JSON 字符串表示。
     * @returns 形如 `{"x":…,"y":…,"z":…,"w":…}` 的 JSON 字符串。
     */
    public toString(): string;
    /**
     * 编译并执行字符串转换重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前分量的 JSON 字符串表示。
     */
    public toString(...params: any): any {
        Vector4.prototype.toString = overload()
            .add([], function (this: Vector4) {
                return JSON.stringify(this);
            }).compile();

        return Vector4.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 Vector4 的 JSON 表示形式。
     * @returns 包含 `x`、`y`、`z`、`w` 四个分量的普通对象。
     */
    public toJSON(): object {
        return {
            /** 当前矢量的 x 分量。 */
            x: this.#x,
            /** 当前矢量的 y 分量。 */
            y: this.#y,
            /** 当前矢量的 z 分量。 */
            z: this.#z,
            /** 当前矢量的 w 分量。 */
            w: this.#w
        };
    }
}

export default Vector4;
