import type { WithResult } from "./internal/overload.js";
import Point from "./point.js";
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 定义一个矩形。
 * @class
 */
export declare class Rectangle {
    #private;
    /**
     * 返回所有值均设置为零的 Rectangle。
     * @returns 一个新的空 Rectangle 实例，其 x、y、width、height 均为 0。
     */
    static get empty(): Rectangle;
    /**
     * 获取矩形的 x 方向坐标。
     * @returns 矩形左边界的 x 坐标（32 位整数）。
     */
    get x(): number;
    /**
     * 设置矩形的 x 方向坐标。
     * @param value 新的 x 坐标，写入时通过按位或 0 截断为 32 位整数。
     */
    set x(value: number);
    /**
     * 获取矩形的 y 方向坐标。
     * @returns 矩形顶部的 y 坐标（32 位整数）。
     */
    get y(): number;
    /**
     * 设置矩形的 y 方向坐标。
     * @param value 新的 y 坐标，写入时通过按位或 0 截断为 32 位整数。
     */
    set y(value: number);
    /**
     * 获取矩形的宽度。
     * @returns 矩形的宽度（32 位整数）。
     */
    get width(): number;
    /**
     * 设置矩形的宽度。
     * @param value 新的宽度，写入时通过按位或 0 截断为 32 位整数。
     */
    set width(value: number);
    /**
     * 获取矩形的高度。
     * @returns 矩形的高度（32 位整数）。
     */
    get height(): number;
    /**
     * 设置矩形的高度。
     * @param value 新的高度，写入时通过按位或 0 截断为 32 位整数。
     */
    set height(value: number);
    /**
     * 获取矩形的位置。
     * @returns 根据矩形左上角坐标新建的 Point 实例。
     */
    get location(): Point;
    /**
     * 设置矩形的位置。
     * @param value 提供新 x、y 坐标的 Point；两个分量写入时均按 32 位整数截断。
     */
    set location(value: Point);
    /**
     * 获取矩形的大小。
     * @returns 根据矩形宽度和高度新建的 Point 实例。
     */
    get size(): Point;
    /**
     * 设置矩形的大小。
     * @param value 提供新宽度和高度的 Point；两个分量写入时均按 32 位整数截断。
     */
    set size(value: Point);
    /**
     * 获取一个指示 Rectangle 是否为空的值。
     * @returns 当 x、y、width、height 全部为 0 时返回 true，否则返回 false。
     */
    get isEmpty(): boolean;
    /**
     * 返回矩形底部的 y 方向坐标。
     * @returns 矩形底边的 y 坐标，即 y + height。
     */
    get bottom(): number;
    /**
     * 获取指定矩形中心的 Point。
     * @returns 位于矩形中心 (x + width / 2, y + height / 2) 的新 Point 实例。
     */
    get center(): Point;
    /**
     * 返回矩形左边的 x 方向坐标。
     * @returns 矩形左边界的 x 坐标，即 x。
     */
    get left(): number;
    /**
     * 返回矩形右侧的 x 方向坐标。
     * @returns 矩形右边界的 x 坐标，即 x + width。
     */
    get right(): number;
    /**
     * 返回矩形顶部的 y 方向坐标。
     * @returns 矩形顶边的 y 坐标，即 y。
     */
    get top(): number;
    /**
     * 新建一个空的 Rectangle 实例。
     */
    constructor();
    /**
     * 初始化新的 Rectangle 实例。
     * @param x 矩形的 x 方向坐标。
     * @param y 矩形的 y 方向坐标。
     * @param width 矩形宽度。
     * @param height 矩形高度。
     */
    constructor(x: number, y: number, width: number, height: number);
    /**
     * 结构化构造函数。
     * @returns 一个新的空 Rectangle 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): Rectangle;
    /**
     * 构造重载分派器，按参数类型选择无参或四数值构造方式。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 按 x、y、width、height 的顺序迭代矩形的四个分量。
     * @returns 依次产出 x、y、width、height 的迭代器。
     */
    [Symbol.iterator](): IterableIterator<number>;
    /**
     * 创建一个 Rectangle，用于定义一个矩形与另一个矩形重叠的区域。
     * 省略 `result` 时返回新矩形；传入 `result` 时原地写入重叠区域并在无重叠时清零。
     * @param value1 要比较的第一个 Rectangle。
     * @param value2 要比较的第二个 Rectangle。
     * @param result [OutAttribute] 前两个参数重叠的区域；提供时会被原地写入，重叠时写入交集，否则各字段清零。
     * @returns 省略 `result` 时返回表示重叠区域的新 Rectangle（无重叠时为空矩形）；提供 `result` 时返回 `void`。
     */
    static intersect: WithResult<[value1: Rectangle, value2: Rectangle], Rectangle>;
    /**
     * 创建一个完全包含两个其他矩形的新 Rectangle。
     * 省略 `result` 时返回新矩形；传入 `result` 时原地写入并集并返回 `void`。
     * @param value1 要包含的第一个 Rectangle。
     * @param value2 要包含的第二个 Rectangle。
     * @param result [OutAttribute] 接收前两个矩形并集的 Rectangle，会被原地写入。
     * @returns 省略 `result` 时返回完全包含两个矩形的新 Rectangle；提供 `result` 时返回 `void`。
     */
    static union: WithResult<[value1: Rectangle, value2: Rectangle], Rectangle>;
    /**
     * 确定指定的 Rectangle 是否等于当前 Rectangle。
     * @param other 用于与当前 Rectangle 比较的 Rectangle。
     * @returns 是否相等。
     */
    ["=="](other: Rectangle): boolean;
    /**
     * 确定指定的 Rectangle 是否不等于当前 Rectangle。
     * @param other 用于与当前 Rectangle 比较的 Rectangle。
     * @returns 是否不相等。
     */
    ["!="](other: Rectangle): boolean;
    /**
     * 确定该 Rectangle 中是否包含以 x 和 y 坐标呈现的指定点（左闭右开）。
     * @param x 指定点的 x 方向坐标。
     * @param y 指定点的 y 方向坐标。
     * @returns 当 x 位于 [left, right) 且 y 位于 [top, bottom) 时返回 true。
     */
    contains(x: number, y: number): boolean;
    /**
     * 确定该 Rectangle 中是否包含指定的 Point（左闭右开）。
     * @param value 要求值的 Point。
     * @returns 当 `value.x` 位于 [left, right) 且 `value.y` 位于 [top, bottom) 时返回 true。
     */
    contains(value: Point): boolean;
    /**
     * 确定当前 Rectangle 是否完全包含指定的 Rectangle。
     * @param value 要求值的 Rectangle。
     * @returns 当 `value` 的四条边均位于当前矩形范围内时返回 true。
     */
    contains(value: Rectangle): boolean;
    /**
     * 确定指定的 Rectangle 是否等于当前 Rectangle。
     * @param other 用于与当前 Rectangle 比较的 Rectangle。
     * @returns 两个 Rectangle 的 x、y、width、height 是否全部相等。
     */
    equals(other: Rectangle): boolean;
    /**
     * 按指定的水平和垂直值向外推动 Rectangle 的边缘。
     * @param horizontalAmount 水平方向每侧扩展的量，负值表示收缩。
     * @param verticalAmount 垂直方向每侧扩展的量，负值表示收缩。
     */
    inflate(horizontalAmount: number, verticalAmount: number): void;
    /**
     * 确定指定的 Rectangle 是否与该 Rectangle 相交。
     * @param value 要求值的 Rectangle。
     * @returns 指定的 Rectangle 是否与该 Rectangle 相交；仅边界相接不算相交。
     */
    intersects(value: Rectangle): boolean;
    /**
     * 更改 Rectangle 的位置。
     * @param offsetX 更改 x 位置。
     * @param offsetY 更改 y 位置。
     */
    offset(offsetX: number, offsetY: number): void;
    /**
     * 更改 Rectangle 的位置。
     * @param amount 要调整 Rectangle 位置的值。
     */
    offset(amount: Point): void;
    /**
     * 检索当前对象的字符串呈现。
     * @returns 当前 Rectangle 的 JSON 字符串表示。
     */
    toString(): string;
    /**
     * 返回当前 Rectangle 的 JSON 表示形式。
     * @returns 包含 x、y、width 和 height 字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    toJSON(): object;
}
export default Rectangle;
