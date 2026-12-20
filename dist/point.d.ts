declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 定义二维空间中的点，坐标以 32 位有符号整数存储。
 * @class
 */
export default class Point {
    #private;
    /**
     * 返回位于原点的点 `(0, 0)`。
     * @returns 坐标为 `(0, 0)` 的新 Point 实例。
     */
    static get zero(): Point;
    /**
     * 获取 Point 的 x 方向坐标。
     * @returns 当前点的 x 坐标（32 位有符号整数）。
     */
    get x(): number;
    /**
     * 设置 Point 的 x 方向坐标。
     * @param value 新的 x 轴坐标；写入时会被截断为 32 位有符号整数。
     */
    set x(value: number);
    /**
     * 获取 Point 的 y 方向坐标。
     * @returns 当前点的 y 坐标（32 位有符号整数）。
     */
    get y(): number;
    /**
     * 设置 Point 的 y 方向坐标。
     * @param value 新的 y 轴坐标；写入时会被截断为 32 位有符号整数。
     */
    set y(value: number);
    /**
     * 创建位于原点 `(0, 0)` 的 Point 实例。
     */
    constructor();
    /**
     * 初始化新的 Point 实例。
     * @param x 初始 x 轴坐标；写入时会被截断为 32 位有符号整数。
     * @param y 初始 y 轴坐标；写入时会被截断为 32 位有符号整数。
     */
    constructor(x: number, y: number);
    /**
     * 结构化构造入口，返回位于原点的新 Point 实例。
     * @returns 坐标为 `(0, 0)` 的 Point 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): Point;
    /**
     * 配置按参数数量和类型分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 按 x、y 的顺序遍历点的坐标。
     * @returns 依次产出 x、y 坐标的迭代器。
     */
    [Symbol.iterator](): IterableIterator<number>;
    /**
     * 对传入的 Point 取反。
     * @param other 用于取反的 Point。
     * @returns 两个坐标分别取反后的新 Point。
     */
    static ["-"](other: Point): Point;
    /**
     * 将当前 Point 与另一个 Point 相加。
     * @param other 用于逐分量相加的 Point。
     * @returns 对应坐标相加后的新 Point，坐标仍按 32 位有符号整数存储。
     */
    ["+"](other: Point): Point;
    /**
     * 将当前 Point 与另一个 Point 相减。
     * @param other 作为减数的 Point。
     * @returns 对应坐标相减后的新 Point，坐标仍按 32 位有符号整数存储。
     */
    ["-"](other: Point): Point;
    /**
     * 将当前 Point 与另一个 Point 逐分量相乘。
     * @param other 用于逐分量相乘的 Point。
     * @returns 对应坐标相乘后的新 Point，坐标仍按 32 位有符号整数存储。
     */
    ["*"](other: Point): Point;
    /**
     * 将当前 Point 与另一个 Point 逐分量相除。
     * @param other 作为除数的 Point。
     * @returns 对应坐标相除后的新 Point，坐标仍按 32 位有符号整数存储。
     */
    ["/"](other: Point): Point;
    /**
     * 确定指定的 Point 是否等于当前 Point。
     * @param other 用于与当前 Point 比较的 Point。
     * @returns 坐标相等时返回 `true`，否则返回 `false`。
     */
    ["=="](other: Point): boolean;
    /**
     * 确定指定的 Point 是否不等于当前 Point。
     * @param other 用于与当前 Point 比较的 Point。
     * @returns 坐标不相等时返回 `true`，否则返回 `false`。
     */
    ["!="](other: Point): boolean;
    /**
     * 确定两个 Point 实例是否相等。
     * @param other 用于与此实例比较的 Point。
     * @returns 如果指定的 Point 与当前 Point 的 x、y 坐标均严格相等，则返回 `true`，否则返回 `false`。
     */
    equals(other: Point): boolean;
    /**
     * 返回当前 Point 的 JSON 字符串表示。
     * @returns 包含当前点 x、y 坐标的 JSON 字符串。
     */
    toString(): string;
    /**
     * 返回当前 Point 的 JSON 表示形式。
     * @returns 包含 x、y 坐标字段的普通对象。
     */
    toJSON(): object;
}
export {};
