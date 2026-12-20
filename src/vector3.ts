import type { WithResult } from "./internal/overload.js";
import List from "@jyostudio/list";
import { transformBatch } from "./internal/compute-context.js";
import type { NumericArray } from "./internal/batch-types.js";
import { Vector3Buffer } from "./buffers.js";
import { transformRange } from "./internal/list.js";
import overload from "@jyostudio/overload";
import { checkSetterType } from "@jyostudio/overload/decorator";
import { MathHelper } from "./math-helper.js";
import { Matrix } from "./matrix.js";
import { Quaternion } from "./quaternion.js";
import { Vector2 } from "./vector2.js";
import type { Viewport } from "./viewport.js";

/** 构造器重载分派方法的缓存键。 */
const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 定义具有三个组件的矢量。
 * @class
 */
export class Vector3 {
    /**
     * 同步变换连续数组或带步长的缓冲区，允许原地写入。
     * @param source 源向量缓冲区或连续数值数组。
     * @param matrix 要应用的变换矩阵。
     * @param destination 接收变换结果的目标缓冲区或数组。
     * @returns 写入结果后的目标缓冲区或数组，即 `destination`。
     */
    static transformBatch<T extends Vector3Buffer | NumericArray>(source: Vector3Buffer | NumericArray, matrix: Matrix, destination: T): T {
        transformBatch(3, source, matrix, destination, false);
        return destination;
    }

    /**
     * 可在 WebGPU 上执行的异步版本；完成前不要改写输入或输出。
     * @param source 源向量缓冲区或连续数值数组。
     * @param matrix 要应用的变换矩阵。
     * @param destination 接收变换结果的目标缓冲区或数组。
     * @returns 解析为写入结果后的目标缓冲区或数组，即 `destination`。
     */
    static async transformBatchAsync<T extends Vector3Buffer | NumericArray>(source: Vector3Buffer | NumericArray, matrix: Matrix, destination: T): Promise<T> {
        await transformBatch(3, source, matrix, destination, true);
        return destination;
    }

    /**
     * 返回右手坐标系中指向后方 (0, 0, 1) 的单位矢量副本。
     * @returns 新建的 (0, 0, 1) 单位矢量。
     */
    public static get backward(): Vector3 {
        return new Vector3(0, 0, 1);
    }

    /**
     * 返回指向下方 (0, −1, 0) 的单位矢量副本。
     * @returns 新建的 (0, −1, 0) 单位矢量。
     */
    public static get down(): Vector3 {
        return new Vector3(0, -1, 0);
    }

    /**
     * 返回右手坐标系中指向前方 (0, 0, −1) 的单位矢量副本。
     * @returns 新建的 (0, 0, −1) 单位矢量。
     */
    public static get forward(): Vector3 {
        return new Vector3(0, 0, -1);
    }

    /**
     * 返回指向左方 (−1, 0, 0) 的单位矢量副本。
     * @returns 新建的 (−1, 0, 0) 单位矢量。
     */
    public static get left(): Vector3 {
        return new Vector3(-1, 0, 0);
    }

    /**
     * 返回三个分量均为 1 的矢量副本。
     * @returns 新建的 (1, 1, 1) 矢量。
     */
    public static get one(): Vector3 {
        return new Vector3(1, 1, 1);
    }

    /**
     * 返回指向右方 (1, 0, 0) 的单位矢量副本。
     * @returns 新建的 (1, 0, 0) 单位矢量。
     */
    public static get right(): Vector3 {
        return new Vector3(1, 0, 0);
    }

    /**
     * 返回 X 轴单位矢量 (1, 0, 0) 的副本。
     * @returns 新建的 (1, 0, 0) 单位矢量。
     */
    public static get unitX(): Vector3 {
        return new Vector3(1, 0, 0);
    }

    /**
     * 返回 Y 轴单位矢量 (0, 1, 0) 的副本。
     * @returns 新建的 (0, 1, 0) 单位矢量。
     */
    public static get unitY(): Vector3 {
        return new Vector3(0, 1, 0);
    }

    /**
     * 返回 Z 轴单位矢量 (0, 0, 1) 的副本。
     * @returns 新建的 (0, 0, 1) 单位矢量。
     */
    public static get unitZ(): Vector3 {
        return new Vector3(0, 0, 1);
    }

    /**
     * 返回指向上方 (0, 1, 0) 的单位矢量副本。
     * @returns 新建的 (0, 1, 0) 单位矢量。
     */
    public static get up(): Vector3 {
        return new Vector3(0, 1, 0);
    }

    /**
     * 返回所有分量均为零的零矢量副本。
     * @returns 新建的 (0, 0, 0) 矢量。
     */
    public static get zero(): Vector3 {
        return new Vector3(0, 0, 0);
    }

    /**
     * 矢量 x 分量的内部存储值。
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
     * 矢量 y 分量的内部存储值。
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
     * 矢量 z 分量的内部存储值。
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
     * 新建三个分量均为零的 Vector3 实例。
     */
    constructor();
    /**
     * 用同一个数值初始化三个分量，新建 Vector3 实例。
     * @param value 每个分量的初始化值。
     */
    constructor(value: number);
    /**
     * 用三个分量初始化新的 Vector3 实例。
     * @param x 矢量 x 分量的初始值。
     * @param y 矢量 y 分量的初始值。
     * @param z 矢量 z 分量的初始值。
     */
    constructor(x: number, y: number, z: number);
    /**
     * 用二维矢量的 x、y 分量和指定 z 值初始化新的 Vector3 实例。
     * @param value 提供 x 和 y 分量初始值的二维矢量。
     * @param z 矢量 z 分量的初始值。
     */
    constructor(value: Vector2, z: number);
    /**
     * 构造器实现：对常见三数值签名直接赋值，其余情况分派到重载构造函数。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any[]) {
        // 常见数值签名：构造批量结果时直接赋值，避免重载分派开销。
        if (params.length === 3 && typeof params[0] === "number" && typeof params[1] === "number" && typeof params[2] === "number") {
            this.#x = params[0];
            this.#y = params[1];
            this.#z = params[2];
            return;
        }
        Vector3[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 结构化构造函数，用于结构化克隆时创建默认实例。
     * @returns 三个分量均为零的 Vector3 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"](): Vector3 {
        return Vector3.zero;
    }

    /**
     * 构造器重载分派：编译并缓存参数签名到初始化逻辑的映射。
     * @param params 传给构造函数的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        Vector3[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function () { })
            .add([Number], function (this: Vector3, value) {
                this.#x = value;
                this.#y = value;
                this.#z = value;
            })
            .add([Number, Number, Number], function (this: Vector3, x, y, z) {
                this.#x = x;
                this.#y = y;
                this.#z = z;
            })
            .add([Vector2, Number], function (this: Vector3, value, z) {
                this.#x = value.x;
                this.#y = value.y;
                this.#z = z;
            }).compile();

        return Vector3[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 依次迭代矢量的 x、y、z 分量。
     * @returns 依次产生 x、y、z 分量的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<number> {
        yield this.#x;
        yield this.#y;
        yield this.#z;
    }

    // 先求出各分量再写入，允许结果与任一输入共用实例。
    /**
     * 将三个分量写入结果向量；未提供结果时创建新实例。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @param x 写入的 x 分量。
     * @param y 写入的 y 分量。
     * @param z 写入的 z 分量。
     * @returns 写入后的结果向量；未提供 `result` 时为新建向量。
     */
    static #write(result: Vector3 | undefined, x: number, y: number, z: number): Vector3 {
        if (!result) return new Vector3(x, y, z);
        result.#x = x;
        result.#y = y;
        result.#z = z;
        return result;
    }

    /**
     * 读取 xy 分量的独立副本；修改副本不影响当前向量。
     * @returns 由当前 x、y 分量组成的新 Vector2。
     */
    get xy(): Vector2 { return new Vector2(this.#x, this.#y); }
    /**
     * 设置 x、y 分量，仅修改这两个分量并保持 z 不变。
     * @param value 提供新 x、y 分量的二维矢量。
     */
    set xy(value: Vector2) {
        this.#x = value.x;
        this.#y = value.y;
    }

    /**
     * 读取 xz 分量的独立副本；修改副本不影响当前向量。
     * @returns 由当前 x、z 分量组成的新 Vector2。
     */
    get xz(): Vector2 { return new Vector2(this.#x, this.#z); }
    /**
     * 设置 x、z 分量，仅修改这两个分量并保持 y 不变。
     * @param value 提供新分量的二维矢量：`value.x` 写入 x，`value.y` 写入 z。
     */
    set xz(value: Vector2) {
        this.#x = value.x;
        this.#z = value.y;
    }

    /**
     * 读取 yz 分量的独立副本；修改副本不影响当前向量。
     * @returns 由当前 y、z 分量组成的新 Vector2。
     */
    get yz(): Vector2 { return new Vector2(this.#y, this.#z); }
    /**
     * 设置 y、z 分量，仅修改这两个分量并保持 x 不变。
     * @param value 提供新分量的二维矢量：`value.x` 写入 y，`value.y` 写入 z。
     */
    set yz(value: Vector2) {
        this.#y = value.x;
        this.#z = value.y;
    }

    /**
     * 读取 xyz 分量的独立副本；修改副本不影响当前向量。
     * @returns 由当前 x、y、z 分量组成的新 Vector3。
     */
    get xyz(): Vector3 { return new Vector3(this.#x, this.#y, this.#z); }
    /**
     * 设置 x、y、z 三个分量。
     * @param value 提供新分量的三维矢量。
     */
    set xyz(value: Vector3) {
        this.#x = value.x;
        this.#y = value.y;
        this.#z = value.z;
    }

    /**
     * 从数组的元素偏移处读取三个连续数值作为分量，支持复用结果向量。
     * @param array 源数值数组或类数组对象。
     * @param offset 起始元素偏移量，默认为 0；必须为非负安全整数且其后至少有 3 个元素。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 写入读取结果后的向量。
     */
    static fromArray(array: ArrayLike<number>, offset = 0, result?: Vector3): Vector3 {
        if (!Number.isSafeInteger(offset) || offset < 0 || offset + 3 > array.length) throw new RangeError("无效的数组偏移量。");
        return Vector3.#write(result, array[offset], array[offset + 1], array[offset + 2]);
    }

    /**
     * 按记录索引读取向量缓冲区（含 SoA、带步长视图）或连续浮点数组。
     * @param buffer 向量缓冲区或连续数值数组。
     * @param index 记录索引，默认为 0；数组输入时按 `index * 3` 计算元素偏移。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 写入读取结果后的向量。
     */
    static fromBuffer(buffer: Vector3Buffer | NumericArray, index = 0, result?: Vector3): Vector3 {
        if (buffer instanceof Vector3Buffer) {
            return Vector3.#write(result, buffer.get(index, 0), buffer.get(index, 1), buffer.get(index, 2));
        }
        if (!Number.isSafeInteger(index)) throw new RangeError("无效的缓冲区索引。");
        return Vector3.fromArray(buffer, index * 3, result);
    }

    /**
     * 将分量按 x、y、z 顺序导出到新建数组。
     * @returns 包含三个分量的新数组。
     */
    toArray(): number[];
    /**
     * 将分量按 x、y、z 顺序写入已有数组或数值缓冲区。
     * @param array 接收分量的已有数组。
     * @param offset 目标数组中的起始元素偏移量，默认为 0；必须为非负安全整数且不越界。
     * @returns 写入分量后的 `array`。
     */
    toArray<T extends number[] | NumericArray>(array: T, offset?: number): T;
    /**
     * 将分量按 x、y、z 顺序导出，可从指定元素偏移写入已有数组。
     * @param array 接收分量的目标数组，默认为新建的空数组。
     * @param offset 目标数组中的起始元素偏移量，默认为 0。
     * @returns 写入分量后的目标数组。
     */
    toArray(array: number[] | NumericArray = [], offset = 0): number[] | NumericArray {
        if (!Number.isSafeInteger(offset) || offset < 0 || offset + 3 > (Array.isArray(array) ? 0xffffffff : array.length)) {
            throw new RangeError("无效的数组偏移量。");
        }
        array[offset] = this.#x;
        array[offset + 1] = this.#y;
        array[offset + 2] = this.#z;
        return array;
    }

    /**
     * 将分量导出到单精度浮点数组。
     * @param array 目标 Float32Array，默认为新建的长度为 3 的数组。
     * @param offset 目标数组中的起始元素偏移量，默认为 0。
     * @returns 写入分量后的目标 Float32Array。
     */
    toFloat32Array(array: Float32Array = new Float32Array(3), offset = 0): Float32Array {
        return this.toArray(array, offset);
    }

    /**
     * 将分量导出到双精度浮点数组。
     * @param array 目标 Float64Array，默认为新建的长度为 3 的数组。
     * @param offset 目标数组中的起始元素偏移量，默认为 0。
     * @returns 写入分量后的目标 Float64Array。
     */
    toFloat64Array(array: Float64Array = new Float64Array(3), offset = 0): Float64Array {
        return this.toArray(array, offset);
    }

    /**
     * 逐分量取绝对值。
     * @param value 源向量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 各分量绝对值组成的结果向量。
     */
    static abs(value: Vector3, result?: Vector3): Vector3 {
        return Vector3.#write(result, Math.abs(value.#x), Math.abs(value.#y), Math.abs(value.#z));
    }

    /**
     * 逐分量向下取整。
     * @param value 源向量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 各分量向下取整后的结果向量。
     */
    static floor(value: Vector3, result?: Vector3): Vector3 {
        return Vector3.#write(result, Math.floor(value.#x), Math.floor(value.#y), Math.floor(value.#z));
    }

    /**
     * 逐分量向上取整。
     * @param value 源向量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 各分量向上取整后的结果向量。
     */
    static ceil(value: Vector3, result?: Vector3): Vector3 {
        return Vector3.#write(result, Math.ceil(value.#x), Math.ceil(value.#y), Math.ceil(value.#z));
    }

    /**
     * 逐分量四舍五入（半值向正无穷取整）。
     * @param value 源向量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 各分量四舍五入后的结果向量。
     */
    static round(value: Vector3, result?: Vector3): Vector3 {
        return Vector3.#write(result, Math.round(value.#x), Math.round(value.#y), Math.round(value.#z));
    }

    /**
     * 逐分量截去小数部分。
     * @param value 源向量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 各分量截断后的结果向量。
     */
    static trunc(value: Vector3, result?: Vector3): Vector3 {
        return Vector3.#write(result, Math.trunc(value.#x), Math.trunc(value.#y), Math.trunc(value.#z));
    }

    /**
     * 逐分量取符号。
     * @param value 源向量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 各分量取符号后的结果向量（-1、0 或 1）。
     */
    static sign(value: Vector3, result?: Vector3): Vector3 {
        return Vector3.#write(result, Math.sign(value.#x), Math.sign(value.#y), Math.sign(value.#z));
    }

    /**
     * 逐分量取平方根。
     * @param value 源向量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 各分量平方根组成的结果向量。
     */
    static sqrt(value: Vector3, result?: Vector3): Vector3 {
        return Vector3.#write(result, Math.sqrt(value.#x), Math.sqrt(value.#y), Math.sqrt(value.#z));
    }

    /**
     * 逐分量计算自然指数 e^x。
     * @param value 源向量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 各分量自然指数组成的结果向量。
     */
    static exp(value: Vector3, result?: Vector3): Vector3 {
        return Vector3.#write(result, Math.exp(value.#x), Math.exp(value.#y), Math.exp(value.#z));
    }

    /**
     * 逐分量求倒数，保留 IEEE 754 零除行为（如 1/0 得 Infinity）。
     * @param value 源向量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 各分量倒数组成的结果向量。
     */
    static reciprocal(value: Vector3, result?: Vector3): Vector3 {
        return Vector3.#write(result, 1 / value.#x, 1 / value.#y, 1 / value.#z);
    }

    /**
     * 逐分量求幂，支持标量指数或每个分量各自的指数。
     * @param value 源向量（底数）。
     * @param exponent 标量指数，或提供各分量指数的向量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 各分量的幂组成的结果向量。
     */
    static pow(value: Vector3, exponent: number | Vector3, result?: Vector3): Vector3 {
        return typeof exponent === "number"
            ? Vector3.#write(result, value.#x ** exponent, value.#y ** exponent, value.#z ** exponent)
            : Vector3.#write(result, value.#x ** exponent.#x, value.#y ** exponent.#y, value.#z ** exponent.#z);
    }

    /**
     * 返回三个分量中的最小值。
     * @param value 源向量。
     * @returns 最小分量值。
     */
    static minComponent(value: Vector3): number { return Math.min(value.#x, value.#y, value.#z); }

    /**
     * 返回三个分量中的最大值。
     * @param value 源向量。
     * @returns 最大分量值。
     */
    static maxComponent(value: Vector3): number { return Math.max(value.#x, value.#y, value.#z); }

    /**
     * 返回三个分量之和。
     * @param value 源向量。
     * @returns x、y、z 三个分量的和。
     */
    static sum(value: Vector3): number { return value.#x + value.#y + value.#z; }

    /**
     * 判断两个向量对应分量的绝对误差是否均在容差内。
     * @param a 第一个向量。
     * @param b 第二个向量。
     * @param epsilon 允许的最大绝对误差，默认为 1e-6。
     * @returns 三个分量的绝对误差均不超过 `epsilon` 时返回真。
     */
    static approximately(a: Vector3, b: Vector3, epsilon = 1e-6): boolean {
        return Math.abs(a.#x - b.#x) <= epsilon
            && Math.abs(a.#y - b.#y) <= epsilon
            && Math.abs(a.#z - b.#z) <= epsilon;
    }

    /**
     * 判断三个分量是否均为有限数。
     * @param value 源向量。
     * @returns 所有分量均为有限数时返回真，否则返回假。
     */
    static isFinite(value: Vector3): boolean {
        return Number.isFinite(value.#x) && Number.isFinite(value.#y) && Number.isFinite(value.#z);
    }

    /**
     * 判断是否存在 NaN 分量。
     * @param value 源向量。
     * @returns 任一分量为 NaN 时返回真，否则返回假。
     */
    static isNaN(value: Vector3): boolean {
        return Number.isNaN(value.#x) || Number.isNaN(value.#y) || Number.isNaN(value.#z);
    }

    /**
     * 判断向量长度是否不超过容差，默认按精确零向量判断。
     * @param value 源向量。
     * @param epsilon 长度容差，默认为 0。
     * @returns 长度不超过 `epsilon` 时返回真。
     */
    static isZero(value: Vector3, epsilon = 0): boolean {
        return Math.hypot(value.#x, value.#y, value.#z) <= epsilon;
    }

    /**
     * 尝试单位化并写入 `result`；非有限或长度不超过容差时返回假并保持 `result` 不变。
     * @param value 待单位化的源向量。
     * @param result 接收单位化结果的目标向量；仅在成功时被写入。
     * @param epsilon 长度容差，默认为 0。
     * @returns 成功单位化并写入结果时返回真，否则返回假。
     */
    static tryNormalize(value: Vector3, result: Vector3, epsilon = 0): boolean {
        // 先按最大分量缩放，避免极大值溢出及次正规数舍入丢失方向。
        const scale = Math.max(Math.abs(value.#x), Math.abs(value.#y), Math.abs(value.#z));
        if (!Number.isFinite(scale) || scale === 0) return false;
        const x = value.#x / scale, y = value.#y / scale, z = value.#z / scale;
        const length = Math.hypot(x, y, z);
        if (!(length > epsilon / scale)) return false;
        Vector3.#write(result, x / length, y / length, z / length);
        return true;
    }

    /**
     * 安全单位化；输入退化时复制 `fallback` 的分量，未提供时写入零向量。
     * @param value 待单位化的源向量。
     * @param fallback 输入退化时复制的备用向量；省略时写入零向量。
     * @param result 接收结果的目标向量，默认使用新建的零向量，会被写入。
     * @param epsilon 长度容差，默认为 0。
     * @returns 写入结果后的 `result`。
     */
    static normalizeSafe(value: Vector3, fallback?: Vector3, result = Vector3.zero, epsilon = 0): Vector3 {
        if (Vector3.tryNormalize(value, result, epsilon)) return result;
        return fallback ? Vector3.#write(result, fallback.#x, fallback.#y, fallback.#z) : Vector3.#write(result, 0, 0, 0);
    }

    /**
     * 计算两个方向之间的无符号夹角；零向量或退化输入按 0 处理。
     * @param from 起始方向向量。
     * @param to 目标方向向量。
     * @returns 夹角，单位为弧度，范围为 [0, π]。
     */
    static angle(from: Vector3, to: Vector3): number {
        return Vector3.#angle(from, to);
    }

    /**
     * 计算从 `from` 到 `to` 绕 `axis` 的带符号夹角，正负由叉积与 `axis` 的点积决定，采用右手定则；零轴返回 0。
     * @param from 起始方向向量。
     * @param to 目标方向向量。
     * @param axis 参考旋转轴，不要求单位化；零向量时返回 0。
     * @returns 带符号的夹角，单位为弧度，范围为 [-π, π]。
     */
    static signedAngle(from: Vector3, to: Vector3, axis: Vector3): number {
        if (Vector3.isZero(axis)) return 0;
        return Vector3.#angle(from, to, axis);
    }

    /**
     * 按最大分量归一化后计算夹角，避免极大或极小分量造成溢出；可选用参考轴决定符号。
     * @param from 起始方向向量。
     * @param to 目标方向向量。
     * @param axis 可选的参考轴；提供且叉积与其点积为负时返回负角。
     * @returns 夹角，单位为弧度；任一方向退化时返回 0。
     */
    static #angle(from: Vector3, to: Vector3, axis?: Vector3): number {
        const a = Math.max(Math.abs(from.#x), Math.abs(from.#y), Math.abs(from.#z));
        const b = Math.max(Math.abs(to.#x), Math.abs(to.#y), Math.abs(to.#z));
        if (!(a > 0 && b > 0)) return 0;
        const ax = from.#x / a, ay = from.#y / a, az = from.#z / a;
        const bx = to.#x / b, by = to.#y / b, bz = to.#z / b;
        const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx;
        const radians = Math.atan2(Math.hypot(x, y, z), ax * bx + ay * by + az * bz);
        return axis && x * axis.#x + y * axis.#y + z * axis.#z < 0 ? -radians : radians;
    }

    /**
     * 将向量投影到任意长度的方向向量上；方向退化为零或非有限时返回零向量。
     * @param value 待投影的源向量。
     * @param onto 投影目标方向，不要求单位化。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 投影结果向量。
     */
    static project(value: Vector3, onto: Vector3, result?: Vector3): Vector3 {
        return Vector3.#resolve(value, onto, 0, 1, result);
    }

    /**
     * 移除 `value` 在 `onto` 方向上的投影分量，保留正交分量。
     * @param value 源向量。
     * @param onto 要移除投影的方向，不要求单位化。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 与 `onto` 正交的结果向量；方向退化时返回 `value` 的副本。
     */
    static reject(value: Vector3, onto: Vector3, result?: Vector3): Vector3 {
        return Vector3.#resolve(value, onto, 1, -1, result);
    }

    /**
     * 沿表面滑动：移除 `value` 在法线方向上的分量，法线不要求为单位向量。
     * @param value 待滑动的源向量。
     * @param normal 表面法线，不要求单位化。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 滑动结果向量；法线退化时返回 `value` 的副本。
     */
    static slide(value: Vector3, normal: Vector3, result?: Vector3): Vector3 {
        return Vector3.reject(value, normal, result);
    }

    /**
     * 沿表面反弹：按法线反射向量，法线不要求为单位向量。
     * @param value 入射向量。
     * @param normal 表面法线，不要求单位化。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 反射后的结果向量；法线退化时返回 `value` 的副本。
     */
    static bounce(value: Vector3, normal: Vector3, result?: Vector3): Vector3 {
        return Vector3.#resolve(value, normal, 1, -2, result);
    }

    // 统一计算 value * keep + project(value, normal) * weight，不创建临时向量。
    /**
     * 统一计算 `value * keep + project(value, normal) * weight`，不创建临时向量；法线为零或非有限时仅按 `keep` 取 `value` 或零向量。
     * @param value 源向量。
     * @param normal 参考法线或方向，不要求单位化。
     * @param keep 保留源向量的系数。
     * @param weight 叠加投影分量的系数。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 计算结果向量。
     */
    static #resolve(value: Vector3, normal: Vector3, keep: number, weight: number, result?: Vector3): Vector3 {
        const scale = Math.max(Math.abs(normal.#x), Math.abs(normal.#y), Math.abs(normal.#z));
        if (scale === 0 || !Number.isFinite(scale)) {
            return keep ? Vector3.#write(result, value.#x, value.#y, value.#z) : Vector3.#write(result, 0, 0, 0);
        }
        const x = normal.#x / scale, y = normal.#y / scale, z = normal.#z / scale;
        const factor = weight * ((value.#x * x + value.#y * y + value.#z * z) / (x * x + y * y + z * z));
        return Vector3.#write(result, keep * value.#x + factor * x, keep * value.#y + factor * y, keep * value.#z + factor * z);
    }

    /**
     * 计算折射向量，保留入射向量长度；`eta` 为入射介质与出射介质的折射率之比，全反射、零向量或非有限输入时返回零向量。
     * @param incident 入射向量。
     * @param normal 界面法线，不要求单位化。
     * @param eta 入射介质与出射介质的折射率之比。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 折射后的向量；发生全反射或输入退化时为零向量。
     */
    static refract(incident: Vector3, normal: Vector3, eta: number, result?: Vector3): Vector3 {
        const length = Math.hypot(incident.#x, incident.#y, incident.#z);
        const size = Math.hypot(normal.#x, normal.#y, normal.#z);
        if (!length || !size || !Number.isFinite(length) || !Number.isFinite(size)) return Vector3.#write(result, 0, 0, 0);
        const x = normal.#x / size, y = normal.#y / size, z = normal.#z / size;
        const dot = Math.max(-1, Math.min(1, (incident.#x * x + incident.#y * y + incident.#z * z) / length));
        const k = 1 - eta * eta * (1 - dot * dot);
        if (!(k >= 0)) return Vector3.#write(result, 0, 0, 0);
        const factor = length * (eta * dot + Math.sqrt(k));
        return Vector3.#write(result, eta * incident.#x - factor * x, eta * incident.#y - factor * y, eta * incident.#z - factor * z);
    }

    /**
     * 从 `current` 向 `target` 移动至多 `maxDistance`，不越过目标；负步长按 0 处理。
     * @param current 当前位置向量。
     * @param target 目标位置向量。
     * @param maxDistance 本次最大移动距离；负值按 0 处理。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 移动后的位置向量。
     */
    static moveTowards(current: Vector3, target: Vector3, maxDistance: number, result?: Vector3): Vector3 {
        const x = target.#x - current.#x, y = target.#y - current.#y, z = target.#z - current.#z;
        const distance = Math.hypot(x, y, z);
        if (distance === 0 || distance <= maxDistance) return Vector3.#write(result, target.#x, target.#y, target.#z);
        const fraction = Math.max(0, maxDistance) / distance;
        return Vector3.#write(result, current.#x + x * fraction, current.#y + y * fraction, current.#z + z * fraction);
    }

    /**
     * 将向量长度限制在 `maxLength` 以内而不改变方向，负上限按 0 处理。
     * @param value 源向量。
     * @param maxLength 允许的最大长度；非正值按 0 处理。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 限长后的结果向量。
     */
    static clampMagnitude(value: Vector3, maxLength: number, result?: Vector3): Vector3 {
        if (maxLength <= 0) return Vector3.#write(result, 0, 0, 0);
        const length = Math.hypot(value.#x, value.#y, value.#z);
        if (length <= maxLength) return Vector3.#write(result, value.#x, value.#y, value.#z);
        const factor = maxLength / length;
        return Vector3.#write(result, value.#x * factor, value.#y * factor, value.#z * factor);
    }

    /**
     * 按临界阻尼平滑跟随目标，时间以秒计，原地更新 `velocity`；`result` 可复用当前位置或目标实例。
     * 通过限制初始位置误差的长度实现最大速度限制；非正时间步不更新速度和位置状态，仅复制当前位置。
     * @param current 当前位置向量。
     * @param target 目标位置向量。
     * @param velocity 当前速度向量，会被原地更新为新的速度。
     * @param smoothTime 平滑接近目标的大致时间，单位为秒；小于 1e-4 时按 1e-4 处理。
     * @param deltaTime 时间步长，单位为秒；非正值时不更新状态。
     * @param maxSpeed 最大速度上限，默认为 Infinity（不限制）；负值按 0 处理。
     * @param result 接收新位置的可复用向量；省略时新建向量，不能与 `velocity` 为同一实例。
     * @returns 平滑移动后的新位置向量。
     */
    static smoothDamp(current: Vector3, target: Vector3, velocity: Vector3, smoothTime: number,
        deltaTime: number, maxSpeed = Infinity, result?: Vector3): Vector3 {
        if (velocity === result) throw new RangeError("位置与速度的输出必须使用不同的实例。");
        if (deltaTime <= 0) return Vector3.#write(result, current.#x, current.#y, current.#z);
        const time = Math.max(1e-4, smoothTime), omega = 2 / time;
        const change = Math.expm1(-omega * deltaTime), decay = change + 1;
        const dx = current.#x - target.#x, dy = current.#y - target.#y, dz = current.#z - target.#z;
        const distance = Math.hypot(dx, dy, dz);
        const limit = Math.max(0, maxSpeed) * time;
        const scale = distance > limit ? limit / distance : 1;
        // 位移 d(t) = (d(0) + (v(0) + ω d(0)) t) exp(-ωt)。
        const tx = (velocity.#x + omega * dx * scale) * deltaTime;
        const ty = (velocity.#y + omega * dy * scale) * deltaTime;
        const tz = (velocity.#z + omega * dz * scale) * deltaTime;
        const x = current.#x + dx * scale * change + tx * decay;
        const y = current.#y + dy * scale * change + ty * decay;
        const z = current.#z + dz * scale * change + tz * decay;
        if (dx * (x - target.#x) + dy * (y - target.#y) + dz * (z - target.#z) < 0) {
            const endX = target.#x, endY = target.#y, endZ = target.#z;
            Vector3.#write(velocity, 0, 0, 0);
            return Vector3.#write(result, endX, endY, endZ);
        }
        velocity.#x = (velocity.#x - omega * tx) * decay;
        velocity.#y = (velocity.#y - omega * ty) * decay;
        velocity.#z = (velocity.#z - omega * tz) * decay;
        return Vector3.#write(result, x, y, z);
    }

    /**
     * 将向量投影到过原点、以 `normal` 为法线的平面上，法线无需单位化。
     * @param value 待投影的源向量。
     * @param normal 平面法线，不要求单位化。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 平面上的投影向量；法线退化时返回 `value` 的副本。
     */
    static projectOnPlane(value: Vector3, normal: Vector3, result?: Vector3): Vector3 {
        return Vector3.reject(value, normal, result);
    }

    /**
     * 在 XZ 平面上朝目标水平移动至多 `maxDistance`，保留当前位置的 Y 坐标；负步长按 0 处理。
     * @param current 当前位置向量。
     * @param target 目标位置向量，仅使用其 X、Z 分量。
     * @param maxDistance 水平方向最大移动距离；负值按 0 处理。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 水平移动后的位置向量，Y 分量与 `current` 相同。
     */
    static moveTowardsHorizontal(current: Vector3, target: Vector3, maxDistance: number, result?: Vector3): Vector3 {
        const x = target.#x - current.#x, z = target.#z - current.#z;
        const distance = Math.hypot(x, z);
        if (distance === 0 || distance <= maxDistance) return Vector3.#write(result, target.#x, current.#y, target.#z);
        const fraction = Math.max(0, maxDistance) / distance;
        return Vector3.#write(result, current.#x + x * fraction, current.#y, current.#z + z * fraction);
    }

    /**
     * 构造与输入向量垂直的确定性单位向量；输入退化（零向量或非有限）时返回正 X 轴单位向量。
     * @param value 源向量。
     * @param result 接收结果的目标向量，默认使用新建的零向量。
     * @returns 与输入垂直的单位向量，即写入后的 `result`。
     */
    static orthogonal(value: Vector3, result = Vector3.zero): Vector3 {
        const x = value.#x, y = value.#y, z = value.#z;
        // 舍弃绝对值较小的分量，避免选到与输入近似平行的轴。
        if (Math.abs(x) > Math.abs(z)) Vector3.#write(result, -y, x, 0);
        else Vector3.#write(result, 0, -z, y);
        if (!Vector3.tryNormalize(result, result)) Vector3.#write(result, 1, 0, 0);
        return result;
    }

    /**
     * 原地构造正交单位基，保留法线的方向及切线的方向偏好；退化时自动补全，若提供副切线则保留其手性。
     * 三个输出必须为不同实例，返回的对象引用这些同一组输出。
     * @param normal 法线输入兼输出：被归一化为单位法线；退化时写为 (1, 0, 0)。
     * @param tangent 切线输入兼输出：被正交化并归一化为与法线垂直的单位切线；退化时自动补全。
     * @param bitangent 副切线输入兼输出，默认使用新建的零向量；若其非零方向与新副切线相反则取反，以保留输入手性。
     * @returns 包含三个输出向量引用的对象：归一化后的法线、切线和副切线。
     */
    static orthonormalize(normal: Vector3, tangent: Vector3, bitangent = Vector3.zero): {
        /** 归一化后的法线输出引用。 */
        normal: Vector3;
        /** 与法线正交的单位切线输出引用。 */
        tangent: Vector3;
        /** 与法线和切线均正交的单位副切线输出引用。 */
        bitangent: Vector3;
    } {
        if (normal === tangent || tangent === bitangent || bitangent === normal) throw new RangeError("基向量的输出必须为互不相同的实例。");
        if (!Vector3.tryNormalize(normal, normal)) Vector3.#write(normal, 1, 0, 0);
        Vector3.normalizeSafe(tangent, undefined, tangent);
        Vector3.reject(tangent, normal, tangent);
        if (!Vector3.tryNormalize(tangent, tangent, 1e-12)) Vector3.orthogonal(normal, tangent);
        const bx = bitangent.#x, by = bitangent.#y, bz = bitangent.#z;
        Vector3.cross(normal, tangent, bitangent);
        Vector3.normalizeSafe(bitangent, undefined, bitangent);
        // 再做一次叉积，消除近乎共线时相减引入的法向误差。
        Vector3.cross(bitangent, normal, tangent);
        if (bx * bitangent.#x + by * bitangent.#y + bz * bitangent.#z < 0) Vector3.negate(bitangent, bitangent);
        return {
            /** 归一化后的法线输出引用。 */
            normal,
            /** 与法线正交的单位切线输出引用。 */
            tangent,
            /** 与法线和切线均正交的单位副切线输出引用。 */
            bitangent
        };
    }

    /**
     * 方向沿最短弧球面插值，长度线性插值；一端为零时使用另一端的方向。
     * 完全反向时选取确定的垂直方向；`amount` 不限于 [0, 1]。
     * @param from 起始向量。
     * @param to 目标向量。
     * @param amount 插值权重；0 返回 `from`，1 返回 `to`，可超出 [0, 1]。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 插值结果向量。
     */
    static slerp(from: Vector3, to: Vector3, amount: number, result?: Vector3): Vector3 {
        if (amount === 0) return Vector3.#write(result, from.#x, from.#y, from.#z);
        if (amount === 1) return Vector3.#write(result, to.#x, to.#y, to.#z);
        const a = Math.hypot(from.#x, from.#y, from.#z), b = Math.hypot(to.#x, to.#y, to.#z);
        return Vector3.#interpolate(from, to, a, b, amount, a * (1 - amount) + b * amount, result);
    }

    /**
     * 朝目标方向旋转至多 `maxRadiansDelta` 弧度，同时将长度每次最多改变 `maxMagnitudeDelta`（默认为 0，即保持长度）。
     * @param current 当前向量。
     * @param target 目标向量；零向量按方向退化的目标处理。
     * @param maxRadiansDelta 本次允许的最大旋转角，单位为弧度；负值按 0 处理。
     * @param maxMagnitudeDelta 本次允许的最大长度变化量，默认为 0；负值按 0 处理。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 旋转并调整长度后的结果向量。
     */
    static rotateTowards(current: Vector3, target: Vector3, maxRadiansDelta: number,
        maxMagnitudeDelta = 0, result?: Vector3): Vector3 {
        const a = Math.hypot(current.#x, current.#y, current.#z), b = Math.hypot(target.#x, target.#y, target.#z);
        const step = Math.max(0, maxMagnitudeDelta);
        const length = Math.abs(b - a) <= step ? b : a + Math.sign(b - a) * step;
        const angle = Vector3.angle(current, target);
        const amount = angle === 0 ? 1 : Math.min(1, Math.max(0, maxRadiansDelta) / angle);
        return Vector3.#interpolate(current, target, a, b, amount, length, result);
    }

    /**
     * 按球面方向插值并按指定长度缩放，处理零向量与完全反向的退化情形。
     * @param from 起始向量。
     * @param to 目标向量。
     * @param a `from` 的长度。
     * @param b `to` 的长度。
     * @param amount 插值权重。
     * @param length 结果应有的长度。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 插值结果向量。
     */
    static #interpolate(from: Vector3, to: Vector3, a: number, b: number,
        amount: number, length: number, result?: Vector3): Vector3 {
        if (length === 0) return Vector3.#write(result, 0, 0, 0);
        if (a === 0 || (amount === 1 && b !== 0)) {
            const scale = length / b;
            return Vector3.#write(result, to.#x * scale, to.#y * scale, to.#z * scale);
        }
        if (b === 0 || amount === 0) {
            const scale = length / a;
            return Vector3.#write(result, from.#x * scale, from.#y * scale, from.#z * scale);
        }
        const x = from.#x / a, y = from.#y / a, z = from.#z / a;
        const u = to.#x / b, v = to.#y / b, w = to.#z / b;
        const nx = y * w - z * v, ny = z * u - x * w, nz = x * v - y * u;
        const sine = Math.hypot(nx, ny, nz), cosine = x * u + y * v + z * w;
        const angle = Math.atan2(sine, cosine) * amount;
        const c = length * Math.cos(angle), s = length * Math.sin(angle);
        if (sine <= Number.EPSILON * 4) {
            if (cosine >= 0) return Vector3.#write(result, x * length, y * length, z * length);
            const tangent = Vector3.orthogonal(from, result);
            return Vector3.#write(tangent, x * c + tangent.#x * s, y * c + tangent.#y * s, z * c + tangent.#z * s);
        }
        // 直接单位化切线而非复用叉积长度，以抑制接近反向时叉积舍入误差导致的长度漂移。
        const tx = ny * z - nz * y, ty = nz * x - nx * z, tz = nx * y - ny * x;
        const factor = s / Math.hypot(tx, ty, tz);
        return Vector3.#write(result, x * c + tx * factor, y * c + ty * factor, z * c + tz * factor);
    }

    /**
     * 按右手定则绕过 `center` 的 `axis` 轴旋转指定弧度；零轴、非有限轴或零弧度时返回 `point` 的副本。
     * @param point 待旋转的点。
     * @param center 旋转轴经过的中心点。
     * @param axis 旋转轴方向，不要求单位化。
     * @param radians 旋转角度，单位为弧度。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 旋转后的点。
     */
    static rotateAround(point: Vector3, center: Vector3, axis: Vector3, radians: number, result?: Vector3): Vector3 {
        const size = Math.hypot(axis.#x, axis.#y, axis.#z);
        if (!size || !Number.isFinite(size) || radians === 0) return Vector3.#write(result, point.#x, point.#y, point.#z);
        const u = axis.#x / size, v = axis.#y / size, w = axis.#z / size;
        const x = point.#x - center.#x, y = point.#y - center.#y, z = point.#z - center.#z;
        const c = Math.cos(radians), s = Math.sin(radians), projection = (u * x + v * y + w * z) * (1 - c);
        return Vector3.#write(result,
            center.#x + x * c + (v * z - w * y) * s + u * projection,
            center.#y + y * c + (w * x - u * z) * s + v * projection,
            center.#z + z * c + (u * y - v * x) * s + w * projection);
    }

    /**
     * 球坐标转直角坐标；方位角从 +X 朝 +Z，仰角从 XZ 平面朝 +Y，均为弧度。
     * @param radius 到原点的径向距离。
     * @param azimuth 方位角（弧度），从 +X 轴朝 +Z 轴测量。
     * @param elevation 仰角（弧度），从 XZ 平面朝 +Y 轴测量。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 对应的直角坐标向量。
     */
    static fromSpherical(radius: number, azimuth: number, elevation: number, result?: Vector3): Vector3 {
        return Vector3.fromCylindrical(radius * Math.cos(elevation), azimuth, radius * Math.sin(elevation), result);
    }

    /**
     * 直角坐标转球坐标；原点的两个角和 Y 轴上的方位角取零。
     * @param value 源直角坐标向量。
     * @returns 球坐标对象，包含半径、方位角与仰角。
     */
    static toSpherical(value: Vector3): {
        /** 到原点的距离，非负。 */
        radius: number;
        /** 方位角（弧度），从 +X 轴朝 +Z 轴测量，范围为 [-π, π]，在 Y 轴上取 0。 */
        azimuth: number;
        /** 仰角（弧度），从 XZ 平面朝 +Y 轴测量，范围为 [-π/2, π/2]，在原点取 0。 */
        elevation: number;
    } {
        const horizontal = Math.hypot(value.#x, value.#z), radius = Math.hypot(horizontal, value.#y);
        return { radius, azimuth: horizontal === 0 ? 0 : Math.atan2(value.#z, value.#x),
            elevation: radius === 0 ? 0 : Math.atan2(value.#y, horizontal) };
    }

    /**
     * 取当前向量的球坐标（角度单位为弧度）；原点的两个角和 Y 轴上的方位角取零。
     * @returns 球坐标对象，包含半径、方位角与仰角。
     */
    toSpherical(): {
        /** 到原点的距离，非负。 */
        radius: number;
        /** 方位角（弧度），从 +X 轴朝 +Z 轴测量，在 Y 轴上取 0。 */
        azimuth: number;
        /** 仰角（弧度），从 XZ 平面朝 +Y 轴测量，在原点取 0。 */
        elevation: number;
    } { return Vector3.toSpherical(this); }

    /**
     * 柱坐标转直角坐标；Y 为高度，方位角从 +X 朝 +Z，单位为弧度。
     * @param radius 到 Y 轴的径向距离。
     * @param azimuth 方位角（弧度），从 +X 轴朝 +Z 轴测量。
     * @param height 沿 Y 轴的高度坐标。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 对应的直角坐标向量。
     */
    static fromCylindrical(radius: number, azimuth: number, height: number, result?: Vector3): Vector3 {
        return Vector3.#write(result, radius * Math.cos(azimuth), height, radius * Math.sin(azimuth));
    }

    /**
     * 直角坐标转柱坐标，Y 轴上的方位角取零。
     * @param value 源直角坐标向量。
     * @returns 柱坐标对象，包含半径、方位角与高度。
     */
    static toCylindrical(value: Vector3): {
        /** 到 Y 轴的径向距离，非负。 */
        radius: number;
        /** 方位角（弧度），从 +X 轴朝 +Z 轴测量，范围为 [-π, π]，在 Y 轴上取 0。 */
        azimuth: number;
        /** 沿 Y 轴的高度坐标。 */
        height: number;
    } {
        const radius = Math.hypot(value.#x, value.#z);
        return { radius, azimuth: radius === 0 ? 0 : Math.atan2(value.#z, value.#x), height: value.#y };
    }

    /**
     * 取当前向量的柱坐标（角度单位为弧度），Y 轴上的方位角取零。
     * @returns 柱坐标对象，包含半径、方位角与高度。
     */
    toCylindrical(): {
        /** 到 Y 轴的径向距离，非负。 */
        radius: number;
        /** 方位角（弧度），从 +X 轴朝 +Z 轴测量，在 Y 轴上取 0。 */
        azimuth: number;
        /** 沿 Y 轴的高度坐标。 */
        height: number;
    } { return Vector3.toCylindrical(this); }

    /**
     * 按行向量变换仿射点（w=1），含平移，不做透视除法。
     * @param point 待变换的点。
     * @param matrix 仿射变换矩阵。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 变换后的点。
     */
    static transformPoint(point: Vector3, matrix: Matrix, result?: Vector3): Vector3 {
        if (!result) return Vector3.transform(point, matrix);
        Vector3.transform(point, matrix, result);
        return result;
    }

    /**
     * 按行向量变换方向（w=0），保留缩放，不含平移。
     * @param direction 待变换的方向向量。
     * @param matrix 变换矩阵。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 变换后的方向向量。
     */
    static transformDirection(direction: Vector3, matrix: Matrix, result?: Vector3): Vector3 {
        if (!result) return Vector3.transformNormal(direction, matrix);
        Vector3.transformNormal(direction, matrix, result);
        return result;
    }

    /**
     * 使用仿射矩阵线性部分的逆转置变换法线，不自动单位化；奇异矩阵返回零向量。
     * @param normal 待变换的法线向量。
     * @param matrix 仿射变换矩阵。
     * @param result 接收结果的可复用向量；省略时新建向量。
     * @returns 变换后的法线向量；矩阵奇异或行列式非有限时为零向量。
     */
    static transformNormalInverseTranspose(normal: Vector3, matrix: Matrix, result?: Vector3): Vector3 {
        const a = matrix.m11, b = matrix.m12, c = matrix.m13;
        const d = matrix.m21, e = matrix.m22, f = matrix.m23;
        const g = matrix.m31, h = matrix.m32, i = matrix.m33;
        // 行向量右乘余子式矩阵，再除以行列式，无需生成完整逆矩阵。
        const c11 = e * i - f * h, c12 = f * g - d * i, c13 = d * h - e * g;
        const det = a * c11 + b * c12 + c * c13;
        if (!Number.isFinite(det) || det === 0) return Vector3.#write(result, 0, 0, 0);
        const x = normal.#x, y = normal.#y, z = normal.#z;
        return Vector3.#write(result,
            (x * c11 + y * (c * h - b * i) + z * (b * f - c * e)) / det,
            (x * c12 + y * (a * i - c * g) + z * (c * d - a * f)) / det,
            (x * c13 + y * (b * g - a * h) + z * (a * e - b * d)) / det);
    }

    /**
     * 通过指定视口将世界坐标转换为屏幕坐标。
     * @param point 世界坐标点。
     * @param viewport 执行投影换算的视口。
     * @param view 观察矩阵。
     * @param projection 投影矩阵。
     * @returns 对应的屏幕坐标点。
     */
    static worldToScreen(point: Vector3, viewport: Viewport, view: Matrix, projection: Matrix): Vector3 {
        return viewport.worldToScreen(point, view, projection);
    }

    /**
     * 通过指定视口将带深度的屏幕坐标转换为世界坐标。
     * @param point 带深度的屏幕坐标点。
     * @param viewport 执行投影换算的视口。
     * @param view 观察矩阵。
     * @param projection 投影矩阵。
     * @returns 对应的世界坐标点。
     */
    static screenToWorld(point: Vector3, viewport: Viewport, view: Matrix, projection: Matrix): Vector3 {
        return viewport.screenToWorld(point, view, projection);
    }

    /**
     * 将世界坐标转换为归一化视口坐标。
     * @param point 世界坐标点。
     * @param viewport 执行投影换算的视口。
     * @param view 观察矩阵。
     * @param projection 投影矩阵。
     * @returns 对应的归一化视口坐标点。
     */
    static worldToViewport(point: Vector3, viewport: Viewport, view: Matrix, projection: Matrix): Vector3 {
        return viewport.worldToViewport(point, view, projection);
    }

    /**
     * 将带深度的归一化视口坐标转换为世界坐标。
     * @param point 带深度的归一化视口坐标点。
     * @param viewport 执行投影换算的视口。
     * @param view 观察矩阵。
     * @param projection 投影矩阵。
     * @returns 对应的世界坐标点。
     */
    static viewportToWorld(point: Vector3, viewport: Viewport, view: Matrix, projection: Matrix): Vector3 {
        return viewport.viewportToWorld(point, view, projection);
    }

    /**
     * 将两个矢量逐分量相加。
     * 省略 `result` 时返回新建的结果矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 第一个源矢量。
     * @param value2 第二个源矢量。
     * @param result 可选出参：接收相加结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回相加后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static add: WithResult<[value1: Vector3, value2: Vector3], Vector3> =
        overload()
            .add([Vector3, Vector3], function (value1, value2) {
                return new Vector3(
                    value1.#x + value2.#x,
                    value1.#y + value2.#y,
                    value1.#z + value2.#z
                );
            })
            .add([Vector3, Vector3, Vector3], function (value1, value2, result) {
                result.#x = value1.#x + value2.#x;
                result.#y = value1.#y + value2.#y;
                result.#z = value1.#z + value2.#z;
            }).compile();

    /**
     * 按重心坐标计算 3D 三角形内指定点的直角坐标。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 包含三角形顶点 1 坐标的矢量。
     * @param value2 包含三角形顶点 2 坐标的矢量。
     * @param value3 包含三角形顶点 3 坐标的矢量。
     * @param amount1 重心坐标 b2，表示趋向顶点 2（`value2`）的权重。
     * @param amount2 重心坐标 b3，表示趋向顶点 3（`value3`）的权重。
     * @param result 可选出参：接收指定点坐标的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回指定点的坐标矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static barycentric: WithResult<[value1: Vector3, value2: Vector3, value3: Vector3, amount1: number, amount2: number], Vector3> =
        overload()
            .add([Vector3, Vector3, Vector3, Number, Number], function (value1, value2, value3, amount1, amount2) {
                return new Vector3(
                    MathHelper.barycentric(value1.#x, value2.#x, value3.#x, amount1, amount2),
                    MathHelper.barycentric(value1.#y, value2.#y, value3.#y, amount1, amount2),
                    MathHelper.barycentric(value1.#z, value2.#z, value3.#z, amount1, amount2)
                );
            })
            .add([Vector3, Vector3, Vector3, Number, Number, Vector3], function (value1, value2, value3, amount1, amount2, result) {
                result.#x = MathHelper.barycentric(value1.#x, value2.#x, value3.#x, amount1, amount2);
                result.#y = MathHelper.barycentric(value1.#y, value2.#y, value3.#y, amount1, amount2);
                result.#z = MathHelper.barycentric(value1.#z, value2.#z, value3.#z, amount1, amount2);
            }).compile();

    /**
     * 用指定的四个位置执行 Catmull-Rom 插值。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 插值中的第一个位置。
     * @param value2 插值中的第二个位置。
     * @param value3 插值中的第三个位置。
     * @param value4 插值中的第四个位置。
     * @param amount 插值权重。
     * @param result 可选出参：接收 Catmull-Rom 插值结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回插值结果矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static catmullRom: WithResult<[value1: Vector3, value2: Vector3, value3: Vector3, value4: Vector3, amount: number], Vector3> =
        overload()
            .add([Vector3, Vector3, Vector3, Vector3, Number], function (value1, value2, value3, value4, amount) {
                return new Vector3(
                    MathHelper.catmullRom(value1.#x, value2.#x, value3.#x, value4.#x, amount),
                    MathHelper.catmullRom(value1.#y, value2.#y, value3.#y, value4.#y, amount),
                    MathHelper.catmullRom(value1.#z, value2.#z, value3.#z, value4.#z, amount)
                );
            })
            .add([Vector3, Vector3, Vector3, Vector3, Number, Vector3], function (value1, value2, value3, value4, amount, result) {
                result.#x = MathHelper.catmullRom(value1.#x, value2.#x, value3.#x, value4.#x, amount);
                result.#y = MathHelper.catmullRom(value1.#y, value2.#y, value3.#y, value4.#y, amount);
                result.#z = MathHelper.catmullRom(value1.#z, value2.#z, value3.#z, value4.#z, amount);
            }).compile();

    /**
     * 将各分量分别限制在 `min` 与 `max` 对应分量之间。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 要限制的矢量。
     * @param min 各分量的下界矢量。
     * @param max 各分量的上界矢量。
     * @param result 可选出参：接收限制结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回限制后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static clamp: WithResult<[value1: Vector3, min: Vector3, max: Vector3], Vector3> =
        overload()
            .add([Vector3, Vector3, Vector3], function (value1, min, max) {
                return new Vector3(
                    MathHelper.clamp(value1.#x, min.#x, max.#x),
                    MathHelper.clamp(value1.#y, min.#y, max.#y),
                    MathHelper.clamp(value1.#z, min.#z, max.#z)
                );
            })
            .add([Vector3, Vector3, Vector3, Vector3], function (value1, min, max, result) {
                result.#x = MathHelper.clamp(value1.#x, min.#x, max.#x);
                result.#y = MathHelper.clamp(value1.#y, min.#y, max.#y);
                result.#z = MathHelper.clamp(value1.#z, min.#z, max.#z);
            }).compile();

    /**
     * 按右手定则计算两个矢量的叉积。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param vector1 第一个源矢量。
     * @param vector2 第二个源矢量。
     * @param result 可选出参：接收叉积结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回叉积矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static cross: WithResult<[vector1: Vector3, vector2: Vector3], Vector3> =
        overload()
            .add([Vector3, Vector3], function (vector1, vector2) {
                const x1 = vector1.#x, y1 = vector1.#y, z1 = vector1.#z;
                const x2 = vector2.#x, y2 = vector2.#y, z2 = vector2.#z;

                const x = y1 * z2 - y2 * z1;
                const y = -(x1 * z2 - x2 * z1);
                const z = x1 * y2 - x2 * y1;

                return new Vector3(x, y, z);
            })
            .add([Vector3, Vector3, Vector3], function (vector1, vector2, result) {
                const x1 = vector1.#x, y1 = vector1.#y, z1 = vector1.#z;
                const x2 = vector2.#x, y2 = vector2.#y, z2 = vector2.#z;

                result.#x = y1 * z2 - y2 * z1;
                result.#y = -(x1 * z2 - x2 * z1);
                result.#z = x1 * y2 - x2 * y1;
            }).compile();

    /**
     * 计算两个矢量之间的欧几里得距离。
     * @param value1 第一个源矢量。
     * @param value2 第二个源矢量。
     * @returns 两个矢量之间的欧几里得距离。
     */
    public static distance: (value1: Vector3, value2: Vector3) => number =
        overload()
            .add([Vector3, Vector3], function (value1, value2) {
                const x1 = value1.#x, y1 = value1.#y, z1 = value1.#z;
                const x2 = value2.#x, y2 = value2.#y, z2 = value2.#z;
                return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2 + (z1 - z2) ** 2);
            }).compile();

    /**
     * 计算两个矢量之间欧几里得距离的平方。
     * @param value1 第一个源矢量。
     * @param value2 第二个源矢量。
     * @returns 两个矢量之间距离的平方。
     */
    public static distanceSquared: (value1: Vector3, value2: Vector3) => number =
        overload()
            .add([Vector3, Vector3], function (value1, value2) {
                const x1 = value1.#x, y1 = value1.#y, z1 = value1.#z;
                const x2 = value2.#x, y2 = value2.#y, z2 = value2.#z;
                return (x1 - x2) ** 2 + (y1 - y2) ** 2 + (z1 - z2) ** 2;
            }).compile();

    /**
     * 将矢量逐分量除以标量，或逐分量除以另一个矢量。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 源矢量（被除数）。
     * @param value2 标量除数，或提供各分量除数的矢量。
     * @param result 可选出参：接收相除结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回相除后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static divide: WithResult<[value1: Vector3, value2: number], Vector3> &
        WithResult<[value1: Vector3, value2: Vector3], Vector3> =
        overload()
            .add([Vector3, Number], function (value1, value2) {
                const factor = 1 / value2;
                return new Vector3(
                    value1.#x * factor,
                    value1.#y * factor,
                    value1.#z * factor
                );
            })
            .add([Vector3, Number, Vector3], function (value1, value2, result) {
                const factor = 1 / value2;
                result.#x = value1.#x * factor;
                result.#y = value1.#y * factor;
                result.#z = value1.#z * factor;
            })
            .add([Vector3, Vector3], function (value1, value2) {
                return new Vector3(
                    value1.#x / value2.#x,
                    value1.#y / value2.#y,
                    value1.#z / value2.#z
                );
            })
            .add([Vector3, Vector3, Vector3], function (value1, value2, result) {
                result.#x = value1.#x / value2.#x;
                result.#y = value1.#y / value2.#y;
                result.#z = value1.#z / value2.#z;
            }).compile();

    /**
     * 计算两个矢量的点积。若两个矢量均为单位矢量，点积为 -1 到 1 之间的浮点数，可用来判断两者正交、平行还是成锐角或钝角。
     * @param vector1 第一个源矢量。
     * @param vector2 第二个源矢量。
     * @returns 两个矢量的点积（标量）。
     */
    public static dot: (vector1: Vector3, vector2: Vector3) => number =
        overload()
            .add([Vector3, Vector3], function (vector1, vector2) {
                const x1 = vector1.#x, y1 = vector1.#y, z1 = vector1.#z;
                const x2 = vector2.#x, y2 = vector2.#y, z2 = vector2.#z;
                return x1 * x2 + y1 * y2 + z1 * z2;
            }).compile();

    /**
     * 使用四个控制位置与切线执行 Hermite 样条插值。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 源位置矢量。
     * @param tangent1 源切线矢量。
     * @param value2 源位置矢量。
     * @param tangent2 源切线矢量。
     * @param amount 插值权重。
     * @param result 可选出参：接收 Hermite 样条插值结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回插值结果矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static hermite: WithResult<[value1: Vector3, tangent1: Vector3, value2: Vector3, tangent2: Vector3, amount: number], Vector3> =
        overload()
            .add([Vector3, Vector3, Vector3, Vector3, Number], function (value1, tangent1, value2, tangent2, amount) {
                return new Vector3(
                    MathHelper.hermite(value1.#x, tangent1.#x, value2.#x, tangent2.#x, amount),
                    MathHelper.hermite(value1.#y, tangent1.#y, value2.#y, tangent2.#y, amount),
                    MathHelper.hermite(value1.#z, tangent1.#z, value2.#z, tangent2.#z, amount)
                );
            })
            .add([Vector3, Vector3, Vector3, Vector3, Number, Vector3], function (value1, tangent1, value2, tangent2, amount, result) {
                result.#x = MathHelper.hermite(value1.#x, tangent1.#x, value2.#x, tangent2.#x, amount);
                result.#y = MathHelper.hermite(value1.#y, tangent1.#y, value2.#y, tangent2.#y, amount);
                result.#z = MathHelper.hermite(value1.#z, tangent1.#z, value2.#z, tangent2.#z, amount);
            }).compile();

    /**
     * 在两个矢量之间执行线性插值。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 插值起点矢量。
     * @param value2 插值终点矢量。
     * @param amount 指示 `value2` 权重的 0 到 1 之间的值。
     * @param result 可选出参：接收插值结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回插值结果矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static lerp: WithResult<[value1: Vector3, value2: Vector3, amount: number], Vector3> =
        overload()
            .add([Vector3, Vector3, Number], function (value1, value2, amount) {
                return new Vector3(
                    MathHelper.lerp(value1.#x, value2.#x, amount),
                    MathHelper.lerp(value1.#y, value2.#y, amount),
                    MathHelper.lerp(value1.#z, value2.#z, amount)
                );
            })
            .add([Vector3, Vector3, Number, Vector3], function (value1, value2, amount, result) {
                result.#x = MathHelper.lerp(value1.#x, value2.#x, amount);
                result.#y = MathHelper.lerp(value1.#y, value2.#y, amount);
                result.#z = MathHelper.lerp(value1.#z, value2.#z, amount);
            }).compile();

    /**
     * 逐分量取两个矢量的较大值组成新矢量。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 第一个源矢量。
     * @param value2 第二个源矢量。
     * @param result 可选出参：接收逐分量最大值结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回逐分量取最大值后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static max: WithResult<[value1: Vector3, value2: Vector3], Vector3> =
        overload()
            .add([Vector3, Vector3], function (value1, value2) {
                return new Vector3(
                    Math.max(value1.#x, value2.#x),
                    Math.max(value1.#y, value2.#y),
                    Math.max(value1.#z, value2.#z)
                );
            })
            .add([Vector3, Vector3, Vector3], function (value1, value2, result) {
                result.#x = Math.max(value1.#x, value2.#x);
                result.#y = Math.max(value1.#y, value2.#y);
                result.#z = Math.max(value1.#z, value2.#z);
            }).compile();

    /**
     * 逐分量取两个矢量的较小值组成新矢量。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 第一个源矢量。
     * @param value2 第二个源矢量。
     * @param result 可选出参：接收逐分量最小值结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回逐分量取最小值后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static min: WithResult<[value1: Vector3, value2: Vector3], Vector3> =
        overload()
            .add([Vector3, Vector3], function (value1, value2) {
                return new Vector3(
                    Math.min(value1.#x, value2.#x),
                    Math.min(value1.#y, value2.#y),
                    Math.min(value1.#z, value2.#z)
                );
            })
            .add([Vector3, Vector3, Vector3], function (value1, value2, result) {
                result.#x = Math.min(value1.#x, value2.#x);
                result.#y = Math.min(value1.#y, value2.#y);
                result.#z = Math.min(value1.#z, value2.#z);
            }).compile();

    /**
     * 将矢量逐分量乘以标量，或逐分量乘以另一个矢量。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 源矢量。
     * @param scaleFactor 标量重载中的标量乘数。
     * @param value2 矢量重载中逐分量相乘的另一个矢量。
     * @param result 可选出参：接收相乘结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回相乘后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static multiply: WithResult<[value1: Vector3, scaleFactor: number], Vector3> &
        WithResult<[value1: Vector3, value2: Vector3], Vector3> =
        overload()
            .add([Vector3, Number], function (value1, value2) {
                return new Vector3(
                    value1.#x * value2,
                    value1.#y * value2,
                    value1.#z * value2
                );
            })
            .add([Vector3, Number, Vector3], function (value1, value2, result) {
                result.#x = value1.#x * value2;
                result.#y = value1.#y * value2;
                result.#z = value1.#z * value2;
            })
            .add([Vector3, Vector3], function (value1, value2) {
                return new Vector3(
                    value1.#x * value2.#x,
                    value1.#y * value2.#y,
                    value1.#z * value2.#z
                );
            })
            .add([Vector3, Vector3, Vector3], function (value1, value2, result) {
                result.#x = value1.#x * value2.#x;
                result.#y = value1.#y * value2.#y;
                result.#z = value1.#z * value2.#z;
            }).compile();

    /**
     * 返回与源矢量方向相反、长度相等的矢量（各分量取负）。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value 源矢量。
     * @param result 可选出参：接收取反结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回取反后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static negate: WithResult<[value: Vector3], Vector3> =
        overload()
            .add([Vector3], function (value) {
                return new Vector3(-value.#x, -value.#y, -value.#z);
            })
            .add([Vector3, Vector3], function (value, result) {
                result.#x = -value.#x;
                result.#y = -value.#y;
                result.#z = -value.#z;
            }).compile();

    /**
     * 将源矢量单位化，返回与源矢量同方向的单位矢量。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value 源矢量。
     * @param result 可选出参：接收单位化结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回单位化后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static normalize: WithResult<[value: Vector3], Vector3> =
        overload()
            .add([Vector3], function (value) {
                const factor = 1 / Math.sqrt(value.#x ** 2 + value.#y ** 2 + value.#z ** 2);
                return new Vector3(value.#x * factor, value.#y * factor, value.#z * factor);
            })
            .add([Vector3, Vector3], function (value, result) {
                const factor = 1 / Math.sqrt(value.#x ** 2 + value.#y ** 2 + value.#z ** 2);
                result.#x = value.#x * factor;
                result.#y = value.#y * factor;
                result.#z = value.#z * factor;
            }).compile();

    /**
     * 按 `vector - 2 * (vector · normal) * normal` 计算矢量关于表面的反射，`normal` 应为单位法线。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param vector 入射源矢量。
     * @param normal 表面单位法线。
     * @param result 可选出参：接收反射结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回反射后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static reflect: WithResult<[vector: Vector3, normal: Vector3], Vector3> =
        overload()
            .add([Vector3, Vector3], function (vector, normal) {
                const dotProduct = (vector.#x * normal.#x) + (vector.#y * normal.#y) + (vector.#z * normal.#z);
                const factor = 2.0 * dotProduct;
                return new Vector3(
                    vector.#x - normal.#x * factor,
                    vector.#y - normal.#y * factor,
                    vector.#z - normal.#z * factor
                );
            })
            .add([Vector3, Vector3, Vector3], function (vector, normal, result) {
                const dotProduct = (vector.#x * normal.#x) + (vector.#y * normal.#y) + (vector.#z * normal.#z);
                const factor = 2.0 * dotProduct;
                result.#x = vector.#x - normal.#x * factor;
                result.#y = vector.#y - normal.#y * factor;
                result.#z = vector.#z - normal.#z * factor;
            }).compile();

    /**
     * 使用三次平滑方程（3t² − 2t³）在两个矢量之间插值，`amount` 会先限制在 [0, 1] 内。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 插值起点矢量。
     * @param value2 插值终点矢量。
     * @param amount 插值权重，限制在 [0, 1] 内。
     * @param result 可选出参：接收插值结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回插值结果矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static smoothStep: WithResult<[value1: Vector3, value2: Vector3, amount: number], Vector3> =
        overload()
            .add([Vector3, Vector3, Number], function (value1, value2, amount) {
                return new Vector3(
                    MathHelper.smoothStep(value1.#x, value2.#x, amount),
                    MathHelper.smoothStep(value1.#y, value2.#y, amount),
                    MathHelper.smoothStep(value1.#z, value2.#z, amount)
                );
            })
            .add([Vector3, Vector3, Number, Vector3], function (value1, value2, amount, result) {
                result.#x = MathHelper.smoothStep(value1.#x, value2.#x, amount);
                result.#y = MathHelper.smoothStep(value1.#y, value2.#y, amount);
                result.#z = MathHelper.smoothStep(value1.#z, value2.#z, amount);
            }).compile();

    /**
     * 从第一个矢量逐分量减去第二个矢量。
     * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
     * @param value1 被减矢量。
     * @param value2 减数矢量。
     * @param result 可选出参：接收相减结果的已有 Vector3；省略时返回新实例。
     * @returns 未提供 `result` 时返回相减后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
     */
    public static subtract: WithResult<[value1: Vector3, value2: Vector3], Vector3> =
        overload()
            .add([Vector3, Vector3], function (value1, value2) {
                return new Vector3(
                    value1.#x - value2.#x,
                    value1.#y - value2.#y,
                    value1.#z - value2.#z
                );
            })
            .add([Vector3, Vector3, Vector3], function (value1, value2, result) {
                result.#x = value1.#x - value2.#x;
                result.#y = value1.#y - value2.#y;
                result.#z = value1.#z - value2.#z;
            }).compile();

    /**
     * 将整批向量变换到等长、同精度的缓冲区，原地写入 `destination`。
     * @param source 源向量缓冲区。
     * @param matrix 要应用的变换矩阵。
     * @param destination 接收变换结果的目标缓冲区，须与源等长且精度相同。
     */
    public static transform(source: Vector3Buffer, matrix: Matrix, destination: Vector3Buffer): void;
    /**
     * 按行向量约定通过给定矩阵变换 3D 点（包含平移）。
     * @param position 源位置矢量。
     * @param matrix 变换矩阵。
     * @returns 变换后的新矢量。
     */
    public static transform(position: Vector3, matrix: Matrix): Vector3;
    /**
     * 按行向量约定通过给定矩阵变换 3D 点，并将结果原地写入 `result`。
     * @param position 源位置矢量。
     * @param matrix 变换矩阵。
     * @param result 接收变换结果的已有矢量，会被写入。
     */
    public static transform(position: Vector3, matrix: Matrix, result: Vector3): void;
    /**
     * 通过指定四元数旋转变换矢量。
     * @param value 要旋转的矢量。
     * @param rotation 要应用的四元数旋转。
     * @returns 旋转后的新矢量。
     */
    public static transform(value: Vector3, rotation: Quaternion): Vector3;
    /**
     * 通过指定四元数旋转变换矢量，并将结果原地写入 `result`。
     * @param value 要旋转的矢量。
     * @param rotation 要应用的四元数旋转。
     * @param result 接收旋转结果的已有矢量，会被写入。
     */
    public static transform(value: Vector3, rotation: Quaternion, result: Vector3): void;
    /**
     * 将指定变换矩阵应用到 Vector3 列表的指定范围，并将结果写入目标列表的指定范围。
     * @param sourceArray 源数组。
     * @param sourceIndex 源数组中的起始索引。
     * @param matrix 要应用的变换矩阵。
     * @param destinationArray 现有目标数组。
     * @param destinationIndex 目标数组中的起始索引。
     * @param length 要变换的矢量数量。
     */
    public static transform(
        sourceArray: List<Vector3>,
        sourceIndex: number,
        matrix: Matrix,
        destinationArray: List<Vector3>,
        destinationIndex: number,
        length: number
    ): void;
    /**
     * 将指定四元数旋转应用到 Vector3 列表的指定范围，并将结果写入目标列表的指定范围。
     * @param sourceArray 源数组。
     * @param sourceIndex 源数组中的起始索引。
     * @param rotation 要应用的四元数旋转。
     * @param destinationArray 现有目标数组。
     * @param destinationIndex 目标数组中的起始索引。
     * @param length 要变换的矢量数量。
     */
    public static transform(
        sourceArray: List<Vector3>,
        sourceIndex: number,
        rotation: Quaternion,
        destinationArray: List<Vector3>,
        destinationIndex: number,
        length: number
    ): void;
    /**
     * 通过指定矩阵变换 Vector3 源列表中的所有元素，并将结果写入现有目标列表。
     * @param sourceArray 源数组。
     * @param matrix 要应用的变换矩阵。
     * @param destinationArray 接收变换结果的现有目标数组。
     */
    public static transform(
        sourceArray: List<Vector3>,
        matrix: Matrix,
        destinationArray: List<Vector3>
    ): void;
    /**
     * 通过指定四元数旋转变换 Vector3 源列表中的所有元素，并将结果写入现有目标列表。
     * @param sourceArray 源数组。
     * @param rotation 要应用的四元数旋转。
     * @param destinationArray 接收变换结果的现有目标数组。
     */
    public static transform(
        sourceArray: List<Vector3>,
        rotation: Quaternion,
        destinationArray: List<Vector3>
    ): void;
    /**
     * 变换重载分派实现：按参数组合编译并缓存矩阵、四元数及批量变换分支，再执行对应结果。
     * @param params 按重载签名接收的实参列表。
     * @returns 按重载签名返回结果：生成新矢量的重载返回 Vector3，原地写入或批量重载无返回值（void）。
     */
    public static transform(...params: any): any {
        const compiled = overload()
            .add([Vector3, Matrix], function (position, matrix) {
                const px = position.#x, py = position.#y, pz = position.#z;
                const x = (px * matrix.m11) + (py * matrix.m21) + (pz * matrix.m31) + matrix.m41;
                const y = (px * matrix.m12) + (py * matrix.m22) + (pz * matrix.m32) + matrix.m42;
                const z = (px * matrix.m13) + (py * matrix.m23) + (pz * matrix.m33) + matrix.m43;

                return new Vector3(x, y, z);
            })
            .add([Vector3, Matrix, Vector3], function (position, matrix, result) {
                const px = position.#x, py = position.#y, pz = position.#z;
                result.#x = (px * matrix.m11) + (py * matrix.m21) + (pz * matrix.m31) + matrix.m41;
                result.#y = (px * matrix.m12) + (py * matrix.m22) + (pz * matrix.m32) + matrix.m42;
                result.#z = (px * matrix.m13) + (py * matrix.m23) + (pz * matrix.m33) + matrix.m43;
            })
            .add([Vector3, Quaternion], function (value, rotation) {
                const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
                const vx = value.#x, vy = value.#y, vz = value.#z;

                const x = 2 * (ry * vz - rz * vy);
                const y = 2 * (rz * vx - rx * vz);
                const z = 2 * (rx * vy - ry * vx);

                return new Vector3(
                    vx + x * rw + (ry * z - rz * y),
                    vy + y * rw + (rz * x - rx * z),
                    vz + z * rw + (rx * y - ry * x)
                );
            })
            .add([Vector3, Quaternion, Vector3], function (value, rotation, result) {
                const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
                const vx = value.#x, vy = value.#y, vz = value.#z;

                const x = 2 * (ry * vz - rz * vy);
                const y = 2 * (rz * vx - rx * vz);
                const z = 2 * (rx * vy - ry * vx);

                result.#x = vx + x * rw + (ry * z - rz * y);
                result.#y = vy + y * rw + (rz * x - rx * z);
                result.#z = vz + z * rw + (rx * y - ry * x);
            })
            .add([Vector3Buffer, Matrix, Vector3Buffer], function (source, matrix, destination) {
                Vector3.transformBatch(source, matrix, destination);
            })
            .add([List.T(Vector3), Number, Matrix, List.T(Vector3), Number, Number], function (sourceArray, sourceIndex, matrix, destinationArray, destinationIndex, length) {
                const apply = compiled.get(Vector3, Matrix);
                transformRange<Vector3>(sourceArray, sourceIndex, destinationArray, destinationIndex, length,
                    value => apply(value, matrix));
            })
            .add([List.T(Vector3), Number, Quaternion, List.T(Vector3), Number, Number], function (sourceArray, sourceIndex, rotation, destinationArray, destinationIndex, length) {
                const apply = compiled.get(Vector3, Quaternion);
                transformRange<Vector3>(sourceArray, sourceIndex, destinationArray, destinationIndex, length,
                    value => apply(value, rotation));
            })
            .add([List.T(Vector3), Matrix, List.T(Vector3)], function (sourceArray, matrix, destinationArray) {
                Vector3.transform(sourceArray, 0, matrix, destinationArray, 0, sourceArray.length);
            })
            .add([List.T(Vector3), Quaternion, List.T(Vector3)], function (sourceArray, rotation, destinationArray) {
                Vector3.transform(sourceArray, 0, rotation, destinationArray, 0, sourceArray.length);
            }).compile();

        Vector3.transform = compiled as typeof Vector3.transform;

        return Vector3.transform.apply(this, params);
    }

    /**
     * 通过矩阵变换 3D 矢量法线，不含平移。
     * @param normal 源矢量。
     * @param matrix 变换矩阵。
     * @returns 变换后的矢量。
     */
    public static transformNormal(normal: Vector3, matrix: Matrix): Vector3;
    /**
     * 通过矩阵变换矢量法线，并将结果原地写入 `result`。
     * @param normal 源矢量。
     * @param matrix 变换矩阵。
     * @param result 接收变换结果的已有矢量，会被写入。
     */
    public static transformNormal(normal: Vector3, matrix: Matrix, result: Vector3): void;
    /**
     * 通过指定矩阵变换 3D 矢量法线列表中的指定范围，并将结果写入目标列表的指定范围内。
     * @param sourceArray 法线源数组。
     * @param sourceIndex 源数组中的起始索引。
     * @param matrix 要应用的变换矩阵。
     * @param destinationArray 接收结果的目标数组。
     * @param destinationIndex 目标数组中的起始索引。
     * @param length 要变换的法线数量。
     */
    public static transformNormal(
        sourceArray: List<Vector3>,
        sourceIndex: number,
        matrix: Matrix,
        destinationArray: List<Vector3>,
        destinationIndex: number,
        length: number
    ): void;
    /**
     * 通过指定矩阵变换 3D 矢量法线列表中的所有元素。
     * @param sourceArray 要变换的法线源数组。
     * @param matrix 要应用的变换矩阵。
     * @param destinationArray 接收变换结果的现有目标数组。
     */
    public static transformNormal(
        sourceArray: List<Vector3>,
        matrix: Matrix,
        destinationArray: List<Vector3>
    ): void;
    /**
     * 法线变换重载分派实现：按参数组合编译并缓存单矢量与列表变换分支，再执行对应结果。
     * @param params 按重载签名接收的实参列表。
     * @returns 按重载签名返回结果：生成新矢量的重载返回 Vector3，原地写入或列表重载无返回值（void）。
     */
    public static transformNormal(...params: any): any {
        const compiled = overload()
            .add([Vector3, Matrix], function (normal, matrix) {
                const nx = normal.#x, ny = normal.#y, nz = normal.#z;

                const x = (nx * matrix.m11) + (ny * matrix.m21) + (nz * matrix.m31);
                const y = (nx * matrix.m12) + (ny * matrix.m22) + (nz * matrix.m32);
                const z = (nx * matrix.m13) + (ny * matrix.m23) + (nz * matrix.m33);

                return new Vector3(x, y, z);
            })
            .add([Vector3, Matrix, Vector3], function (normal, matrix, result) {
                const nx = normal.#x, ny = normal.#y, nz = normal.#z;

                result.#x = (nx * matrix.m11) + (ny * matrix.m21) + (nz * matrix.m31);
                result.#y = (nx * matrix.m12) + (ny * matrix.m22) + (nz * matrix.m32);
                result.#z = (nx * matrix.m13) + (ny * matrix.m23) + (nz * matrix.m33);
            })
            .add([List.T(Vector3), Number, Matrix, List.T(Vector3), Number, Number], function (sourceArray, sourceIndex, matrix, destinationArray, destinationIndex, length) {
                const apply = compiled.get(Vector3, Matrix);
                transformRange<Vector3>(sourceArray, sourceIndex, destinationArray, destinationIndex, length,
                    value => apply(value, matrix));
            })
            .add([List.T(Vector3), Matrix, List.T(Vector3)], function (sourceArray, matrix, destinationArray) {
                Vector3.transformNormal(sourceArray, 0, matrix, destinationArray, 0, sourceArray.length);
            }).compile();

        Vector3.transformNormal = compiled as typeof Vector3.transformNormal;

        return Vector3.transformNormal.apply(this, params);
    }

    /**
     * 对传入的矢量取反，返回各分量取负后的新矢量。
     * @param other 用于取反的矢量。
     * @returns 取反后的新 Vector3。
     */
    public static ["-"](other: Vector3): Vector3;
    /**
     * 静态一元取负运算符 `-` 的重载分派实现：编译并缓存分派后返回 `other` 的取反结果。
     * @param params 按重载签名接收的实参列表。
     * @returns 取反后的新 Vector3。
     */
    public static ["-"](...params: any): any {
        Vector3["-"] = overload([Vector3], function (other) {
            return Vector3.negate(other);
        }).compile();

        return Vector3["-"].apply(this, params);
    }

    /**
     * 将当前矢量与另一个矢量逐分量相加。
     * @param other 用于相加的矢量。
     * @returns 相加后的新 Vector3。
     */
    public ["+"](other: Vector3): Vector3;
    /**
     * 实例加法运算符 `+` 的重载分派实现：编译并缓存分派后计算当前矢量与 `other` 的和。
     * @param params 按重载签名接收的实参列表。
     * @returns 相加后的新 Vector3。
     */
    public ["+"](...params: any): any {
        Vector3.prototype["+"] = overload([Vector3], function (this: Vector3, other) {
            return Vector3.add(this, other);
        }).compile();

        return Vector3.prototype["+"].apply(this, params);
    }

    /**
     * 将当前矢量逐分量减去另一个矢量。
     * @param other 作为减数的矢量。
     * @returns 相减后的新 Vector3。
     */
    public ["-"](other: Vector3): Vector3;
    /**
     * 实例减法运算符 `-` 的重载分派实现：编译并缓存分派后计算当前矢量与 `other` 的差。
     * @param params 按重载签名接收的实参列表。
     * @returns 相减后的新 Vector3。
     */
    public ["-"](...params: any): any {
        Vector3.prototype["-"] = overload([Vector3], function (this: Vector3, other) {
            return Vector3.subtract(this, other);
        }).compile();

        return Vector3.prototype["-"].apply(this, params);
    }

    /**
     * 将当前矢量与另一个矢量逐分量相乘。
     * @param other 用于相乘的矢量。
     * @returns 相乘后的新 Vector3。
     */
    public ["*"](other: Vector3): Vector3;
    /**
     * 实例乘法运算符 `*` 的重载分派实现：编译并缓存分派后计算当前矢量与 `other` 的逐分量乘积。
     * @param params 按重载签名接收的实参列表。
     * @returns 相乘后的新 Vector3。
     */
    public ["*"](...params: any): any {
        Vector3.prototype["*"] = overload([Vector3], function (this: Vector3, other) {
            return Vector3.multiply(this, other);
        }).compile();

        return Vector3.prototype["*"].apply(this, params);
    }

    /**
     * 将当前矢量逐分量除以另一个矢量。
     * @param other 作为除数的矢量。
     * @returns 相除后的新 Vector3。
     */
    public ["/"](other: Vector3): Vector3;
    /**
     * 实例除法运算符 `/` 的重载分派实现：编译并缓存分派后计算当前矢量与 `other` 的逐分量商。
     * @param params 按重载签名接收的实参列表。
     * @returns 相除后的新 Vector3。
     */
    public ["/"](...params: any): any {
        Vector3.prototype["/"] = overload([Vector3], function (this: Vector3, other) {
            return Vector3.divide(this, other);
        }).compile();

        return Vector3.prototype["/"].apply(this, params);
    }

    /**
     * 判断指定矢量是否与当前矢量三个分量完全相等。
     * @param other 用于与当前矢量比较的矢量。
     * @returns 三个分量均严格相等时返回真，否则返回假。
     */
    public ["=="](other: Vector3): boolean;
    /**
     * 相等运算符 `==` 的重载分派实现：编译并缓存分派后调用 `equals` 比较当前矢量与 `other`。
     * @param params 按重载签名接收的实参列表。
     * @returns 两者分量严格相等时返回真，否则返回假。
     */
    public ["=="](...params: any): any {
        Vector3.prototype["=="] = overload([Vector3], function (this: Vector3, other) {
            return this.equals(other);
        }).compile();

        return Vector3.prototype["=="].apply(this, params);
    }

    /**
     * 判断指定矢量是否与当前矢量不相等。
     * @param other 用于与当前矢量比较的矢量。
     * @returns 任一分量不严格相等时返回真，否则返回假。
     */
    public ["!="](other: Vector3): boolean;
    /**
     * 不等运算符 `!=` 的重载分派实现：编译并缓存分派后返回 `equals` 比较结果的逻辑非。
     * @param params 按重载签名接收的实参列表。
     * @returns 两者分量不完全相等时返回真，否则返回假。
     */
    public ["!="](...params: any): any {
        Vector3.prototype["!="] = overload([Vector3], function (this: Vector3, other) {
            return !this.equals(other);
        }).compile();

        return Vector3.prototype["!="].apply(this, params);
    }

    /**
     * 判断指定矢量是否与当前矢量三个分量完全相等（严格相等）。
     * @param other 用于与当前矢量比较的矢量。
     * @returns 三个分量均严格相等时返回真；参数不是合法的 Vector3 时返回假。
     */
    public equals(other: Vector3): boolean;
    /**
     * `equals` 的重载分派实现：编译并缓存分派后比较当前矢量与 `other` 的分量。
     * @param params 按重载签名接收的实参列表。
     * @returns 两者三个分量严格相等时返回真；参数不匹配时返回假。
     */
    public equals(...params: any): any {
        Vector3.prototype.equals = overload([Vector3], function (this: Vector3, other) {
            return this.#x === other.#x && this.#y === other.#y && this.#z === other.#z;
        }).any(() => false).compile();

        return Vector3.prototype.equals.apply(this, params);
    }

    /**
     * 计算当前矢量的欧几里得长度。
     * @returns 当前矢量的欧几里得长度。
     */
    public length(): number;
    /**
     * `length` 的重载分派实现：编译并缓存无参分派后计算当前矢量的欧几里得长度。
     * @param params 按重载签名接收的实参列表（无参数）。
     * @returns 当前矢量的欧几里得长度。
     */
    public length(...params: any): any {
        Vector3.prototype.length = overload([], function (this: Vector3) {
            return Math.sqrt(this.#x ** 2 + this.#y ** 2 + this.#z ** 2);
        }).compile();

        return Vector3.prototype.length.apply(this, params);
    }

    /**
     * 计算当前矢量欧几里得长度的平方。
     * @returns 当前矢量长度的平方。
     */
    public lengthSquared(): number;
    /**
     * `lengthSquared` 的重载分派实现：编译并缓存无参分派后计算当前矢量长度的平方。
     * @param params 按重载签名接收的实参列表（无参数）。
     * @returns 当前矢量长度的平方。
     */
    public lengthSquared(...params: any): any {
        Vector3.prototype.lengthSquared = overload([], function (this: Vector3) {
            return this.#x ** 2 + this.#y ** 2 + this.#z ** 2;
        }).compile();

        return Vector3.prototype.lengthSquared.apply(this, params);
    }

    /**
     * 原地将当前矢量单位化为与其原方向相同的单位矢量，不返回新对象。
     */
    public normalize(): void;
    /**
     * `normalize` 的重载分派实现：编译并缓存无参分派后原地单位化当前矢量。
     * @param params 按重载签名接收的实参列表（无参数）。
     * @returns 原地修改当前实例，无返回值。
     */
    public normalize(...params: any): any {
        Vector3.prototype.normalize = overload([], function (this: Vector3) {
            const factor = 1 / Math.sqrt(this.#x ** 2 + this.#y ** 2 + this.#z ** 2);
            this.#x *= factor;
            this.#y *= factor;
            this.#z *= factor;
        }).compile();

        return Vector3.prototype.normalize.apply(this, params);
    }

    /**
     * 返回当前矢量的字符串表示（JSON 文本）。
     * @returns 当前对象的 JSON 字符串表示。
     */
    public toString(): string;
    /**
     * `toString` 的重载分派实现：编译并缓存无参分派后返回当前矢量的 JSON 字符串。
     * @param params 按重载签名接收的实参列表（无参数）。
     * @returns 当前矢量的 JSON 字符串表示。
     */
    public toString(...params: any): any {
        Vector3.prototype.toString = overload([], function (this: Vector3) {
            return JSON.stringify(this);
        }).compile();

        return Vector3.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 Vector3 的 JSON 表示形式。
     * @returns 包含 x、y、z 三个分量的普通对象。
     */
    public toJSON(): object {
        return {
            /** x 分量。 */
            x: this.#x,
            /** y 分量。 */
            y: this.#y,
            /** z 分量。 */
            z: this.#z
        };
    }
}

export default Vector3;
