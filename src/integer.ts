import { Vector2 } from './vector2.js';
import { Vector3 } from './vector3.js';

/**
 * 校验坐标值为安全整数，否则抛出 RangeError。
 * @param value 待校验的数值。
 * @returns 原样返回通过校验的数值。
 */
function int(value: number): number {
    if (!Number.isSafeInteger(value)) throw new RangeError('坐标必须为安全整数。');
    return value;
}

/** 不可变二维整数坐标，不隐式截断为 32 位。 */
export class Vector2Int {
    /**
     * 创建不可变二维整数坐标。
     * @param x X 坐标，必须为安全整数，默认 `0`。
     * @param y Y 坐标，必须为安全整数，默认 `0`。
     */
    constructor(
        /** X 坐标。 */
        readonly x = 0,
        /** Y 坐标。 */
        readonly y = 0
    ) {
        int(x);
        int(y);
        Object.freeze(this);
    }
    /**
     * 返回原点坐标。
     * @returns 新的 `(0, 0)` 坐标实例。
     */
    static get zero() {
        return new Vector2Int();
    }
    /**
     * 返回两个分量均为 1 的坐标。
     * @returns 新的 `(1, 1)` 坐标实例。
     */
    static get one() {
        return new Vector2Int(1, 1);
    }
    /**
     * 对浮点二维向量逐分量向下取整。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static floor(v: Vector2) {
        return new Vector2Int(Math.floor(v.x), Math.floor(v.y));
    }
    /**
     * 对浮点二维向量逐分量向上取整。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static ceil(v: Vector2) {
        return new Vector2Int(Math.ceil(v.x), Math.ceil(v.y));
    }
    /**
     * 对浮点二维向量逐分量四舍五入到最近整数。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static round(v: Vector2) {
        return new Vector2Int(Math.round(v.x), Math.round(v.y));
    }
    /**
     * 计算两个整数坐标逐分量相加。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 分量相加后的新坐标；结果不是安全整数时抛出 `RangeError`。
     */
    static add(a: Vector2Int, b: Vector2Int) {
        return new Vector2Int(a.x + b.x, a.y + b.y);
    }
    /**
     * 计算两个整数坐标逐分量相减。
     * @param a 被减坐标。
     * @param b 减去的坐标。
     * @returns 分量相减后的新坐标；结果不是安全整数时抛出 `RangeError`。
     */
    static subtract(a: Vector2Int, b: Vector2Int) {
        return new Vector2Int(a.x - b.x, a.y - b.y);
    }
    /**
     * 将整数坐标按整数标量缩放。
     * @param a 被乘坐标。
     * @param k 缩放系数，必须为安全整数。
     * @returns 分量缩放后的新坐标；乘积不是安全整数时抛出 `RangeError`。
     */
    static multiply(a: Vector2Int, k: number) {
        return new Vector2Int(a.x * int(k), a.y * k);
    }
    /**
     * 计算两个整数坐标的点积。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 分量乘积之和；中间结果或结果不是安全整数时抛出 `RangeError`。
     */
    static dot(a: Vector2Int, b: Vector2Int) {
        return int(int(a.x * b.x) + int(a.y * b.y));
    }
    /**
     * 计算两个整数坐标间的欧氏距离。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 两点间的欧氏距离。
     */
    static distance(a: Vector2Int, b: Vector2Int) {
        return Math.hypot(a.x - b.x, a.y - b.y);
    }
    /**
     * 计算两个整数坐标间的曼哈顿距离。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 各分量差绝对值之和；结果不是安全整数时抛出 `RangeError`。
     */
    static manhattanDistance(a: Vector2Int, b: Vector2Int) {
        return int(Math.abs(a.x - b.x) + Math.abs(a.y - b.y));
    }
    /**
     * 判断与另一个值是否坐标相同。
     * @param other 待比较的另一个值。
     * @returns `other` 为 `Vector2Int` 且两个分量都相等时为 `true`，否则为 `false`。
     */
    equals(other: Vector2Int) {
        return other instanceof Vector2Int && this.x === other.x && this.y === other.y;
    }
    /**
     * 转换为浮点二维向量。
     * @returns 由当前坐标新建的 `Vector2` 副本。
     */
    toVector2() {
        return new Vector2(this.x, this.y);
    }
    /**
     * 按 X、Y 顺序迭代坐标分量。
     * @returns 依次生成 `x`、`y` 的生成器。
     */
    *[Symbol.iterator]() {
        yield this.x;
        yield this.y;
    }
}

/** 不可变三维整数坐标，适用于体素与区块。 */
export class Vector3Int {
    /**
     * 创建不可变三维整数坐标。
     * @param x X 坐标，必须为安全整数，默认 `0`。
     * @param y Y 坐标，必须为安全整数，默认 `0`。
     * @param z Z 坐标，必须为安全整数，默认 `0`。
     */
    constructor(
        /** X 坐标。 */
        readonly x = 0,
        /** Y 坐标。 */
        readonly y = 0,
        /** Z 坐标。 */
        readonly z = 0
    ) {
        int(x);
        int(y);
        int(z);
        Object.freeze(this);
    }
    /**
     * 返回原点坐标。
     * @returns 新的 `(0, 0, 0)` 坐标实例。
     */
    static get zero() {
        return new Vector3Int();
    }
    /**
     * 返回三个分量均为 1 的坐标。
     * @returns 新的 `(1, 1, 1)` 坐标实例。
     */
    static get one() {
        return new Vector3Int(1, 1, 1);
    }
    /**
     * 对浮点三维向量逐分量向下取整。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static floor(v: Vector3) {
        return new Vector3Int(Math.floor(v.x), Math.floor(v.y), Math.floor(v.z));
    }
    /**
     * 对浮点三维向量逐分量向上取整。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static ceil(v: Vector3) {
        return new Vector3Int(Math.ceil(v.x), Math.ceil(v.y), Math.ceil(v.z));
    }
    /**
     * 对浮点三维向量逐分量四舍五入到最近整数。
     * @param v 待取整的浮点向量。
     * @returns 新的整数坐标。
     */
    static round(v: Vector3) {
        return new Vector3Int(Math.round(v.x), Math.round(v.y), Math.round(v.z));
    }
    /**
     * 计算两个整数坐标逐分量相加。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 分量相加后的新坐标；结果不是安全整数时抛出 `RangeError`。
     */
    static add(a: Vector3Int, b: Vector3Int) {
        return new Vector3Int(a.x + b.x, a.y + b.y, a.z + b.z);
    }
    /**
     * 计算两个整数坐标逐分量相减。
     * @param a 被减坐标。
     * @param b 减去的坐标。
     * @returns 分量相减后的新坐标；结果不是安全整数时抛出 `RangeError`。
     */
    static subtract(a: Vector3Int, b: Vector3Int) {
        return new Vector3Int(a.x - b.x, a.y - b.y, a.z - b.z);
    }
    /**
     * 将整数坐标按整数标量缩放。
     * @param a 被乘坐标。
     * @param k 缩放系数，必须为安全整数。
     * @returns 分量缩放后的新坐标；乘积不是安全整数时抛出 `RangeError`。
     */
    static multiply(a: Vector3Int, k: number) {
        return new Vector3Int(a.x * int(k), a.y * k, a.z * k);
    }
    /**
     * 计算两个整数坐标的点积。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 分量乘积之和；中间结果或结果不是安全整数时抛出 `RangeError`。
     */
    static dot(a: Vector3Int, b: Vector3Int) {
        return int(int(int(a.x * b.x) + int(a.y * b.y)) + int(a.z * b.z));
    }
    /**
     * 计算两个整数坐标间的欧氏距离。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 两点间的欧氏距离。
     */
    static distance(a: Vector3Int, b: Vector3Int) {
        return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    }
    /**
     * 计算两个整数坐标间的曼哈顿距离。
     * @param a 第一个坐标。
     * @param b 第二个坐标。
     * @returns 各分量差绝对值之和；结果不是安全整数时抛出 `RangeError`。
     */
    static manhattanDistance(a: Vector3Int, b: Vector3Int) {
        return int(Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z));
    }
    /**
     * 判断与另一个值是否坐标相同。
     * @param other 待比较的另一个值。
     * @returns `other` 为 `Vector3Int` 且三个分量都相等时为 `true`，否则为 `false`。
     */
    equals(other: Vector3Int) {
        return other instanceof Vector3Int && this.x === other.x && this.y === other.y && this.z === other.z;
    }
    /**
     * 转换为浮点三维向量。
     * @returns 由当前坐标新建的 `Vector3` 副本。
     */
    toVector3() {
        return new Vector3(this.x, this.y, this.z);
    }
    /**
     * 按 X、Y、Z 顺序迭代坐标分量。
     * @returns 依次生成 `x`、`y`、`z` 的生成器。
     */
    *[Symbol.iterator]() {
        yield this.x;
        yield this.y;
        yield this.z;
    }
}
