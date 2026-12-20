import { Vector2 } from './vector2.js';
import { Vector3 } from './vector3.js';
/** 不可变二维整数坐标，不隐式截断为 32 位。 */
export declare class Vector2Int {
    /** X 坐标。 */
    readonly x: number;
    /** Y 坐标。 */
    readonly y: number;
    /**
     * 创建不可变二维整数坐标。
     * @param x X 坐标，必须为安全整数，默认 `0`。
     * @param y Y 坐标，必须为安全整数，默认 `0`。
     */
    constructor(
    /** X 坐标。 */
    x?: number, 
    /** Y 坐标。 */
    y?: number);
    /**
     * 返回原点坐标。
     * @returns 新的 `(0, 0)` 坐标实例。
     */
    static get zero(): Vector2Int;
    /**
     * 返回两个分量均为 1 的坐标。
     * @returns 新的 `(1, 1)` 坐标实例。
     */
    static get one(): Vector2Int;
    /**
     * 对浮点二维向量逐分量向下取整。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static floor(v: Vector2): Vector2Int;
    /**
     * 对浮点二维向量逐分量向上取整。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static ceil(v: Vector2): Vector2Int;
    /**
     * 对浮点二维向量逐分量四舍五入到最近整数。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static round(v: Vector2): Vector2Int;
    /**
     * 计算两个整数坐标逐分量相加。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 分量相加后的新坐标；结果不是安全整数时抛出 `RangeError`。
     */
    static add(a: Vector2Int, b: Vector2Int): Vector2Int;
    /**
     * 计算两个整数坐标逐分量相减。
     * @param a 被减坐标。
     * @param b 减去的坐标。
     * @returns 分量相减后的新坐标；结果不是安全整数时抛出 `RangeError`。
     */
    static subtract(a: Vector2Int, b: Vector2Int): Vector2Int;
    /**
     * 将整数坐标按整数标量缩放。
     * @param a 被乘坐标。
     * @param k 缩放系数，必须为安全整数。
     * @returns 分量缩放后的新坐标；乘积不是安全整数时抛出 `RangeError`。
     */
    static multiply(a: Vector2Int, k: number): Vector2Int;
    /**
     * 计算两个整数坐标的点积。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 分量乘积之和；中间结果或结果不是安全整数时抛出 `RangeError`。
     */
    static dot(a: Vector2Int, b: Vector2Int): number;
    /**
     * 计算两个整数坐标间的欧氏距离。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 两点间的欧氏距离。
     */
    static distance(a: Vector2Int, b: Vector2Int): number;
    /**
     * 计算两个整数坐标间的曼哈顿距离。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 各分量差绝对值之和；结果不是安全整数时抛出 `RangeError`。
     */
    static manhattanDistance(a: Vector2Int, b: Vector2Int): number;
    /**
     * 判断与另一个值是否坐标相同。
     * @param other 待比较的另一个值。
     * @returns `other` 为 `Vector2Int` 且两个分量都相等时为 `true`，否则为 `false`。
     */
    equals(other: Vector2Int): boolean;
    /**
     * 转换为浮点二维向量。
     * @returns 由当前坐标新建的 `Vector2` 副本。
     */
    toVector2(): Vector2;
    /**
     * 按 X、Y 顺序迭代坐标分量。
     * @returns 依次生成 `x`、`y` 的生成器。
     */
    [Symbol.iterator](): Generator<number, void, unknown>;
}
/** 不可变三维整数坐标，适用于体素与区块。 */
export declare class Vector3Int {
    /** X 坐标。 */
    readonly x: number;
    /** Y 坐标。 */
    readonly y: number;
    /** Z 坐标。 */
    readonly z: number;
    /**
     * 创建不可变三维整数坐标。
     * @param x X 坐标，必须为安全整数，默认 `0`。
     * @param y Y 坐标，必须为安全整数，默认 `0`。
     * @param z Z 坐标，必须为安全整数，默认 `0`。
     */
    constructor(
    /** X 坐标。 */
    x?: number, 
    /** Y 坐标。 */
    y?: number, 
    /** Z 坐标。 */
    z?: number);
    /**
     * 返回原点坐标。
     * @returns 新的 `(0, 0, 0)` 坐标实例。
     */
    static get zero(): Vector3Int;
    /**
     * 返回三个分量均为 1 的坐标。
     * @returns 新的 `(1, 1, 1)` 坐标实例。
     */
    static get one(): Vector3Int;
    /**
     * 对浮点三维向量逐分量向下取整。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static floor(v: Vector3): Vector3Int;
    /**
     * 对浮点三维向量逐分量向上取整。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static ceil(v: Vector3): Vector3Int;
    /**
     * 对浮点三维向量逐分量四舍五入到最近整数。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static round(v: Vector3): Vector3Int;
    /**
     * 计算两个整数坐标逐分量相加。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 分量相加后的新坐标；结果不是安全整数时抛出 `RangeError`。
     */
    static add(a: Vector3Int, b: Vector3Int): Vector3Int;
    /**
     * 计算两个整数坐标逐分量相减。
     * @param a 被减坐标。
     * @param b 减去的坐标。
     * @returns 分量相减后的新坐标；结果不是安全整数时抛出 `RangeError`。
     */
    static subtract(a: Vector3Int, b: Vector3Int): Vector3Int;
    /**
     * 将整数坐标按整数标量缩放。
     * @param a 被乘坐标。
     * @param k 缩放系数，必须为安全整数。
     * @returns 分量缩放后的新坐标；乘积不是安全整数时抛出 `RangeError`。
     */
    static multiply(a: Vector3Int, k: number): Vector3Int;
    /**
     * 计算两个整数坐标的点积。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 分量乘积之和；中间结果或结果不是安全整数时抛出 `RangeError`。
     */
    static dot(a: Vector3Int, b: Vector3Int): number;
    /**
     * 计算两个整数坐标间的欧氏距离。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 两点间的欧氏距离。
     */
    static distance(a: Vector3Int, b: Vector3Int): number;
    /**
     * 计算两个整数坐标间的曼哈顿距离。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 各分量差绝对值之和；结果不是安全整数时抛出 `RangeError`。
     */
    static manhattanDistance(a: Vector3Int, b: Vector3Int): number;
    /**
     * 判断与另一个值是否坐标相同。
     * @param other 待比较的另一个值。
     * @returns `other` 为 `Vector3Int` 且三个分量都相等时为 `true`，否则为 `false`。
     */
    equals(other: Vector3Int): boolean;
    /**
     * 转换为浮点三维向量。
     * @returns 由当前坐标新建的 `Vector3` 副本。
     */
    toVector3(): Vector3;
    /**
     * 按 X、Y、Z 顺序迭代坐标分量。
     * @returns 依次生成 `x`、`y`、`z` 的生成器。
     */
    [Symbol.iterator](): Generator<number, void, unknown>;
}
