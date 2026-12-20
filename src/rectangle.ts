import type { WithResult } from "./internal/overload.js";
import overload from "@jyostudio/overload";
import { checkSetterType, lazyCheckSetterType } from "@jyostudio/overload/decorator";
import Point from "./point.js";

const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 定义一个矩形。
 * @class
 */
export class Rectangle {
    /**
     * 返回所有值均设置为零的 Rectangle。
     * @returns 一个新的空 Rectangle 实例，其 x、y、width、height 均为 0。
     */
    public static get empty(): Rectangle {
        return new Rectangle();
    }

    /**
     * 矩形的 x 方向坐标。
     */
    #x = 0;

    /**
     * 获取矩形的 x 方向坐标。
     * @returns 矩形左边界的 x 坐标（32 位整数）。
     */
    public get x(): number {
        return this.#x;
    }

    /**
     * 设置矩形的 x 方向坐标。
     * @param value 新的 x 坐标，写入时通过按位或 0 截断为 32 位整数。
     */
    @checkSetterType(Number)
    public set x(value: number) {
        this.#x = value | 0;
    }

    /**
     * 矩形的 y 方向坐标。
     */
    #y = 0;

    /**
     * 获取矩形的 y 方向坐标。
     * @returns 矩形顶部的 y 坐标（32 位整数）。
     */
    public get y(): number {
        return this.#y;
    }

    /**
     * 设置矩形的 y 方向坐标。
     * @param value 新的 y 坐标，写入时通过按位或 0 截断为 32 位整数。
     */
    @checkSetterType(Number)
    public set y(value: number) {
        this.#y = value | 0;
    }

    /**
     * 矩形的宽度。
     */
    #width = 0;

    /**
     * 获取矩形的宽度。
     * @returns 矩形的宽度（32 位整数）。
     */
    public get width(): number {
        return this.#width;
    }

    /**
     * 设置矩形的宽度。
     * @param value 新的宽度，写入时通过按位或 0 截断为 32 位整数。
     */
    @checkSetterType(Number)
    public set width(value: number) {
        this.#width = value | 0;
    }

    /**
     * 矩形的高度。
     */
    #height = 0;

    /**
     * 获取矩形的高度。
     * @returns 矩形的高度（32 位整数）。
     */
    public get height(): number {
        return this.#height;
    }

    /**
     * 设置矩形的高度。
     * @param value 新的高度，写入时通过按位或 0 截断为 32 位整数。
     */
    @checkSetterType(Number)
    public set height(value: number) {
        this.#height = value | 0;
    }

    /**
     * 获取矩形的位置。
     * @returns 根据矩形左上角坐标新建的 Point 实例。
     */
    public get location(): Point {
        return new Point(this.#x, this.#y);
    }

    /**
     * 设置矩形的位置。
     * @param value 提供新 x、y 坐标的 Point；两个分量写入时均按 32 位整数截断。
     */
    @lazyCheckSetterType(() => Point)
    public set location(value: Point) {
        this.#x = value.x | 0;
        this.#y = value.y | 0;
    }

    /**
     * 获取矩形的大小。
     * @returns 根据矩形宽度和高度新建的 Point 实例。
     */
    public get size(): Point {
        return new Point(this.#width, this.#height);
    }

    /**
     * 设置矩形的大小。
     * @param value 提供新宽度和高度的 Point；两个分量写入时均按 32 位整数截断。
     */
    @lazyCheckSetterType(() => Point)
    public set size(value: Point) {
        this.#width = value.x | 0;
        this.#height = value.y | 0;
    }

    /**
     * 获取一个指示 Rectangle 是否为空的值。
     * @returns 当 x、y、width、height 全部为 0 时返回 true，否则返回 false。
     */
    public get isEmpty(): boolean {
        return !this.#x && !this.#y && !this.#width && !this.#height;
    }

    /**
     * 返回矩形底部的 y 方向坐标。
     * @returns 矩形底边的 y 坐标，即 y + height。
     */
    public get bottom(): number {
        return this.#y + this.#height;
    }

    /**
     * 获取指定矩形中心的 Point。
     * @returns 位于矩形中心 (x + width / 2, y + height / 2) 的新 Point 实例。
     */
    public get center(): Point {
        return new Point(this.#x + this.#width / 2, this.#y + this.#height / 2);
    }

    /**
     * 返回矩形左边的 x 方向坐标。
     * @returns 矩形左边界的 x 坐标，即 x。
     */
    public get left(): number {
        return this.#x;
    }

    /**
     * 返回矩形右侧的 x 方向坐标。
     * @returns 矩形右边界的 x 坐标，即 x + width。
     */
    public get right(): number {
        return this.#x + this.#width;
    }

    /**
     * 返回矩形顶部的 y 方向坐标。
     * @returns 矩形顶边的 y 坐标，即 y。
     */
    public get top(): number {
        return this.#y;
    }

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
     * 按重载签名转发构造参数，初始化新的 Rectangle 实例。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        Rectangle[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 结构化构造函数。
     * @returns 一个新的空 Rectangle 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"](): Rectangle {
        return Rectangle.empty;
    }

    /**
     * 构造重载分派器，按参数类型选择无参或四数值构造方式。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        Rectangle[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function () { })
            .add([Number, Number, Number, Number], function (this: Rectangle, x, y, width, height) {
                this.x = x;
                this.y = y;
                this.width = width;
                this.height = height;
            }).compile();

        return Rectangle[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 按 x、y、width、height 的顺序迭代矩形的四个分量。
     * @returns 依次产出 x、y、width、height 的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<number> {
        yield this.#x;
        yield this.#y;
        yield this.#width;
        yield this.#height;
    }

    /**
     * 创建一个 Rectangle，用于定义一个矩形与另一个矩形重叠的区域。
     * 省略 `result` 时返回新矩形；传入 `result` 时原地写入重叠区域并在无重叠时清零。
     * @param value1 要比较的第一个 Rectangle。
     * @param value2 要比较的第二个 Rectangle。
     * @param result [OutAttribute] 前两个参数重叠的区域；提供时会被原地写入，重叠时写入交集，否则各字段清零。
     * @returns 省略 `result` 时返回表示重叠区域的新 Rectangle（无重叠时为空矩形）；提供 `result` 时返回 `void`。
     */
    public static intersect: WithResult<[value1: Rectangle, value2: Rectangle], Rectangle> =
        overload()
            .add([Rectangle, Rectangle], function (value1, value2) {
                if (value1.intersects(value2)) {
                    const x1 = value1.#x, y1 = value1.#y, w1 = value1.#width, h1 = value1.#height;
                    const x2 = value2.#x, y2 = value2.#y, w2 = value2.#width, h2 = value2.#height;

                    const rightSide = Math.min(x1 + w1, x2 + w2);
                    const leftSide = Math.max(x1, x2);
                    const topSide = Math.max(y1, y2);
                    const bottomSide = Math.min(y1 + h1, y2 + h2);

                    return new Rectangle(leftSide, topSide, rightSide - leftSide, bottomSide - topSide);
                }

                return Rectangle.empty;
            })
            .add([Rectangle, Rectangle, Rectangle], function (value1, value2, result) {
                if (value1.intersects(value2)) {
                    const x1 = value1.#x, y1 = value1.#y, w1 = value1.#width, h1 = value1.#height;
                    const x2 = value2.#x, y2 = value2.#y, w2 = value2.#width, h2 = value2.#height;

                    const rightSide = Math.min(x1 + w1, x2 + w2);
                    const leftSide = Math.max(x1, x2);
                    const topSide = Math.max(y1, y2);
                    const bottomSide = Math.min(y1 + h1, y2 + h2);

                    result.x = leftSide;
                    result.y = topSide;
                    result.width = rightSide - leftSide;
                    result.height = bottomSide - topSide;
                } else {
                    result.x = 0;
                    result.y = 0;
                    result.width = 0;
                    result.height = 0;
                }
            }).compile();

    /**
     * 创建一个完全包含两个其他矩形的新 Rectangle。
     * 省略 `result` 时返回新矩形；传入 `result` 时原地写入并集并返回 `void`。
     * @param value1 要包含的第一个 Rectangle。
     * @param value2 要包含的第二个 Rectangle。
     * @param result [OutAttribute] 接收前两个矩形并集的 Rectangle，会被原地写入。
     * @returns 省略 `result` 时返回完全包含两个矩形的新 Rectangle；提供 `result` 时返回 `void`。
     */
    public static union: WithResult<[value1: Rectangle, value2: Rectangle], Rectangle> =
        overload()
            .add([Rectangle, Rectangle], function (value1, value2) {
                const result = new Rectangle();
                Rectangle.union(value1, value2, result);
                return result;
            })
            .add([Rectangle, Rectangle, Rectangle], function (value1, value2, result) {
                const x = Math.min(value1.#x, value2.#x);
                const y = Math.min(value1.#y, value2.#y);
                const right = Math.max(value1.right, value2.right);
                const bottom = Math.max(value1.bottom, value2.bottom);
                result.x = x;
                result.y = y;
                result.width = right - x;
                result.height = bottom - y;
            }).compile();

    /**
     * 确定指定的 Rectangle 是否等于当前 Rectangle。
     * @param other 用于与当前 Rectangle 比较的 Rectangle。
     * @returns 是否相等。
     */
    public ["=="](other: Rectangle): boolean;
    /**
     * 相等运算符重载实现，将实参转发给 `equals` 进行比较。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 Rectangle 是否相等。
     */
    public ["=="](...params: any): any {
        Rectangle.prototype["=="] = overload([Rectangle], function (this: Rectangle, other) {
            return this.equals(other);
        }).compile();

        return Rectangle.prototype["=="].apply(this, params);
    }

    /**
     * 确定指定的 Rectangle 是否不等于当前 Rectangle。
     * @param other 用于与当前 Rectangle 比较的 Rectangle。
     * @returns 是否不相等。
     */
    public ["!="](other: Rectangle): boolean;
    /**
     * 不等运算符重载实现，将实参转发给 `equals` 后取反；非 Rectangle 参数返回 true。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 Rectangle 是否不相等。
     */
    public ["!="](...params: any): any {
        Rectangle.prototype["!="] = overload([Rectangle], function (this: Rectangle, other) {
            return !this.equals(other);
        }).any(() => true).compile();

        return Rectangle.prototype["!="].apply(this, params);
    }

    /**
     * 确定该 Rectangle 中是否包含以 x 和 y 坐标呈现的指定点（左闭右开）。
     * @param x 指定点的 x 方向坐标。
     * @param y 指定点的 y 方向坐标。
     * @returns 当 x 位于 [left, right) 且 y 位于 [top, bottom) 时返回 true。
     */
    public contains(x: number, y: number): boolean;
    /**
     * 确定该 Rectangle 中是否包含指定的 Point（左闭右开）。
     * @param value 要求值的 Point。
     * @returns 当 `value.x` 位于 [left, right) 且 `value.y` 位于 [top, bottom) 时返回 true。
     */
    public contains(value: Point): boolean;
    /**
     * 确定当前 Rectangle 是否完全包含指定的 Rectangle。
     * @param value 要求值的 Rectangle。
     * @returns 当 `value` 的四条边均位于当前矩形范围内时返回 true。
     */
    public contains(value: Rectangle): boolean;
    /**
     * 包含关系重载实现，按参数类型分派到坐标、Point 或 Rectangle 的包含判断。
     * @param params 按重载签名接收的实参列表。
     * @returns 包含判断结果。
     */
    public contains(...params: any): any {
        Rectangle.prototype.contains = overload()
            .add([Number, Number], function (this: Rectangle, x, y) {
                const withinXBounds = this.#x <= x && x < this.#x + this.#width;
                const withinYBounds = this.#y <= y && y < this.#y + this.#height;
                return withinXBounds && withinYBounds;
            })
            .add([Point], function (this: Rectangle, value) {
                const withinXBounds = (this.#x <= value.x) && (value.x < (this.#x + this.#width));
                const withinYBounds = (this.#y <= value.y) && (value.y < (this.#y + this.#height));
                return withinXBounds && withinYBounds;
            })
            .add([Rectangle], function (this: Rectangle, value) {
                const isXWithinBounds = this.#x <= value.#x && (value.#x + value.#width) <= (this.#x + this.#width);
                const isYWithinBounds = this.#y <= value.#y && (value.#y + value.#height) <= (this.#y + this.#height);
                return isXWithinBounds && isYWithinBounds;
            }).compile();

        return Rectangle.prototype.contains.apply(this, params);
    }

    /**
     * 确定指定的 Rectangle 是否等于当前 Rectangle。
     * @param other 用于与当前 Rectangle 比较的 Rectangle。
     * @returns 两个 Rectangle 的 x、y、width、height 是否全部相等。
     */
    public equals(other: Rectangle): boolean;
    /**
     * 相等比较重载实现，按参数类型分派；非 Rectangle 参数返回 false。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定的 Rectangle 是否等于当前 Rectangle。
     */
    public equals(...params: any): any {
        Rectangle.prototype.equals = overload([Rectangle], function (this: Rectangle, other) {
            const x = other.#x, y = other.#y, width = other.#width, height = other.#height;
            return this.#x === x && this.#y === y && this.#width === width && this.#height === height;
        }).any(() => false).compile();

        return Rectangle.prototype.equals.apply(this, params);
    }

    /**
     * 按指定的水平和垂直值向外推动 Rectangle 的边缘。
     * @param horizontalAmount 水平方向每侧扩展的量，负值表示收缩。
     * @param verticalAmount 垂直方向每侧扩展的量，负值表示收缩。
     */
    public inflate(horizontalAmount: number, verticalAmount: number): void;
    /**
     * 膨胀操作重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 无返回值（返回 `undefined`）。
     */
    public inflate(...params: any): any {
        Rectangle.prototype.inflate = overload([Number, Number], function (this: Rectangle, horizontalAmount, verticalAmount) {
            this.x -= horizontalAmount;
            this.y -= verticalAmount;
            this.width += horizontalAmount * 2;
            this.height += verticalAmount * 2;
        }).compile();

        return Rectangle.prototype.inflate.apply(this, params);
    }

    /**
     * 确定指定的 Rectangle 是否与该 Rectangle 相交。
     * @param value 要求值的 Rectangle。
     * @returns 指定的 Rectangle 是否与该 Rectangle 相交；仅边界相接不算相交。
     */
    public intersects(value: Rectangle): boolean;
    /**
     * 相交判断重载实现，按参数类型分派到已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 是否相交。
     */
    public intersects(...params: any): any {
        Rectangle.prototype.intersects = overload()
            .add([Rectangle], function (this: Rectangle, value) {
                const left = value.left, right = value.right, top = value.top, bottom = value.bottom;
                const thisLeft = this.left, thisRight = this.right, thisTop = this.top, thisBottom = this.bottom;
                return left < thisRight && thisLeft < right && top < thisBottom && thisTop < bottom;
            }).compile();

        return Rectangle.prototype.intersects.apply(this, params);
    }

    /**
     * 更改 Rectangle 的位置。
     * @param offsetX 更改 x 位置。
     * @param offsetY 更改 y 位置。
     */
    public offset(offsetX: number, offsetY: number): void;
    /**
     * 更改 Rectangle 的位置。
     * @param amount 要调整 Rectangle 位置的值。
     */
    public offset(amount: Point): void;
    /**
     * 偏移重载实现，按参数类型分派到坐标或 Point 重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 无返回值（返回 `undefined`）。
     */
    public offset(...params: any): any {
        Rectangle.prototype.offset = overload()
            .add([Number, Number], function (this: Rectangle, offsetX, offsetY) {
                this.x += offsetX;
                this.y += offsetY;
            })
            .add([Point], function (this: Rectangle, amount) {
                this.x += amount.x;
                this.y += amount.y;
            }).compile();

        return Rectangle.prototype.offset.apply(this, params);
    }

    /**
     * 检索当前对象的字符串呈现。
     * @returns 当前 Rectangle 的 JSON 字符串表示。
     */
    public toString(): string;
    /**
     * 字符串转换重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前 Rectangle 的 JSON 字符串表示。
     */
    public toString(...params: any): any {
        Rectangle.prototype.toString = overload([], function (this: Rectangle) {
            return JSON.stringify(this);
        }).compile();

        return Rectangle.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 Rectangle 的 JSON 表示形式。
     * @returns 包含 x、y、width 和 height 字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    public toJSON(): object {
        return {
            /** 矩形左上角的 x 坐标。 */
            x: this.#x,
            /** 矩形左上角的 y 坐标。 */
            y: this.#y,
            /** 矩形的宽度。 */
            width: this.#width,
            /** 矩形的高度。 */
            height: this.#height
        };
    }
}

export default Rectangle;
