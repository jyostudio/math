import overload from "@jyostudio/overload";
import { checkSetterType } from "@jyostudio/overload/decorator";

const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 定义二维空间中的点，坐标以 32 位有符号整数存储。
 * @class
 */
export default class Point {
    /**
     * 返回位于原点的点 `(0, 0)`。
     * @returns 坐标为 `(0, 0)` 的新 Point 实例。
     */
    public static get zero(): Point {
        return new Point(0, 0);
    }

    /**
     * 当前点的 x 轴坐标。
     */
    #x = 0;

    /**
     * 获取 Point 的 x 方向坐标。
     * @returns 当前点的 x 坐标（32 位有符号整数）。
     */
    public get x(): number {
        return this.#x;
    }

    /**
     * 设置 Point 的 x 方向坐标。
     * @param value 新的 x 轴坐标；写入时会被截断为 32 位有符号整数。
     */
    @checkSetterType(Number)
    public set x(value: number) {
        this.#x = value | 0;
    }

    /**
     * 当前点的 y 轴坐标。
     */
    #y = 0;

    /**
     * 获取 Point 的 y 方向坐标。
     * @returns 当前点的 y 坐标（32 位有符号整数）。
     */
    public get y(): number {
        return this.#y;
    }

    /**
     * 设置 Point 的 y 方向坐标。
     * @param value 新的 y 轴坐标；写入时会被截断为 32 位有符号整数。
     */
    @checkSetterType(Number)
    public set y(value: number) {
        this.#y = value | 0;
    }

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
     * 按重载签名分发构造参数，并写入点的初始坐标。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        Point[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 结构化构造入口，返回位于原点的新 Point 实例。
     * @returns 坐标为 `(0, 0)` 的 Point 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"](): Point {
        return Point.zero;
    }

    /**
     * 配置按参数数量和类型分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        Point[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function () { })
            .add([Number, Number], function (this: Point, x, y) {
                this.x = x;
                this.y = y;
            }).compile();

        return Point[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 按 x、y 的顺序遍历点的坐标。
     * @returns 依次产出 x、y 坐标的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<number> {
        yield this.#x;
        yield this.#y;
    }

    /**
     * 对传入的 Point 取反。
     * @param other 用于取反的 Point。
     * @returns 两个坐标分别取反后的新 Point。
     */
    public static ["-"](other: Point): Point;
    /**
     * 按重载签名分发静态取反运算。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个坐标分别取反后的新 Point。
     */
    public static ["-"](...params: any): any {
        Point["-"] = overload([Point], function (other) {
            return new Point(-other.x, -other.y);
        }).compile();

        return Point["-"].apply(this, params);
    }

    /**
     * 将当前 Point 与另一个 Point 相加。
     * @param other 用于逐分量相加的 Point。
     * @returns 对应坐标相加后的新 Point，坐标仍按 32 位有符号整数存储。
     */
    public ["+"](other: Point): Point;
    /**
     * 按重载签名分发当前点的加法运算。
     * @param params 按重载签名接收的实参列表。
     * @returns 对应坐标相加后的新 Point。
     */
    public ["+"](...params: any): any {
        Point.prototype["+"] = overload([Point], function (this: Point, other) {
            return new Point(this.#x + other.#x, this.#y + other.#y);
        }).compile();

        return Point.prototype["+"].apply(this, params);
    }

    /**
     * 将当前 Point 与另一个 Point 相减。
     * @param other 作为减数的 Point。
     * @returns 对应坐标相减后的新 Point，坐标仍按 32 位有符号整数存储。
     */
    public ["-"](other: Point): Point;
    /**
     * 按重载签名分发当前点的减法运算。
     * @param params 按重载签名接收的实参列表。
     * @returns 对应坐标相减后的新 Point。
     */
    public ["-"](...params: any): any {
        Point.prototype["-"] = overload([Point], function (this: Point, other) {
            return new Point(this.#x - other.#x, this.#y - other.#y);
        }).compile();

        return Point.prototype["-"].apply(this, params);
    }

    /**
     * 将当前 Point 与另一个 Point 逐分量相乘。
     * @param other 用于逐分量相乘的 Point。
     * @returns 对应坐标相乘后的新 Point，坐标仍按 32 位有符号整数存储。
     */
    public ["*"](other: Point): Point;
    /**
     * 按重载签名分发当前点的乘法运算；运行时同时支持传入单个数值标量，将两个坐标分别乘以该标量。
     * @param params 按重载签名接收的实参列表。
     * @returns 逐分量相乘或按标量缩放后的新 Point。
     */
    public ["*"](...params: any): any {
        Point.prototype["*"] = overload()
            .add([Number], function (this: Point, scalar) {
                return new Point(this.#x * scalar, this.#y * scalar);
            })
            .add([Point], function (this: Point, other) {
                return new Point(this.#x * other.#x, this.#y * other.#y);
            }).compile();

        return Point.prototype["*"].apply(this, params);
    }

    /**
     * 将当前 Point 与另一个 Point 逐分量相除。
     * @param other 作为除数的 Point。
     * @returns 对应坐标相除后的新 Point，坐标仍按 32 位有符号整数存储。
     */
    public ["/"](other: Point): Point;
    /**
     * 按重载签名分发当前点的除法运算；运行时同时支持传入单个数值标量，将两个坐标分别除以该标量。
     * @param params 按重载签名接收的实参列表。
     * @returns 逐分量相除或按标量缩放后的新 Point。
     */
    public ["/"](...params: any): any {
        Point.prototype["/"] = overload()
            .add([Number], function (this: Point, scalar) {
                return new Point(this.#x / scalar, this.#y / scalar);
            })
            .add([Point], function (this: Point, other) {
                return new Point(this.#x / other.x, this.#y / other.y);
            }).compile();

        return Point.prototype["/"].apply(this, params);
    }

    /**
     * 确定指定的 Point 是否等于当前 Point。
     * @param other 用于与当前 Point 比较的 Point。
     * @returns 坐标相等时返回 `true`，否则返回 `false`。
     */
    public ["=="](other: Point): boolean;
    /**
     * 通过 `equals` 判断当前点与指定点是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 坐标相等时返回 `true`；实参不是 `Point` 时返回 `false`。
     */
    public ["=="](...params: any): any {
        Point.prototype["=="] = overload([Point], function (this: Point, other) {
            return this.equals(other);
        }).any(() => false).compile();

        return Point.prototype["=="].apply(this, params);
    }

    /**
     * 确定指定的 Point 是否不等于当前 Point。
     * @param other 用于与当前 Point 比较的 Point。
     * @returns 坐标不相等时返回 `true`，否则返回 `false`。
     */
    public ["!="](other: Point): boolean;
    /**
     * 通过取反 `equals` 的结果判断当前点与指定点是否不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 坐标不相等时返回 `true`；实参不是 `Point` 时返回 `true`。
     */
    public ["!="](...params: any): any {
        Point.prototype["!="] = overload([Point], function (this: Point, other) {
            return !this.equals(other);
        }).any(() => true).compile();

        return Point.prototype["!="].apply(this, params);
    }

    /**
     * 确定两个 Point 实例是否相等。
     * @param other 用于与此实例比较的 Point。
     * @returns 如果指定的 Point 与当前 Point 的 x、y 坐标均严格相等，则返回 `true`，否则返回 `false`。
     */
    public equals(other: Point): boolean;
    /**
     * 比较当前点与指定点的存储坐标是否严格相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个坐标均相等时返回 `true`；实参不是 `Point` 时返回 `false`。
     */
    public equals(...params: any): any {
        Point.prototype.equals = overload([Point], function (this: Point, other) {
            return this.#x === other.#x && this.#y === other.#y;
        }).any(() => false).compile();

        return Point.prototype.equals.apply(this, params);
    }

    /**
     * 返回当前 Point 的 JSON 字符串表示。
     * @returns 包含当前点 x、y 坐标的 JSON 字符串。
     */
    public toString(): string;
    /**
     * 通过 JSON 序列化生成当前点的字符串表示。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前点的 JSON 字符串。
     */
    public toString(...params: any): any {
        Point.prototype.toString = overload([], function (this: Point) {
            return JSON.stringify(this);
        }).compile();

        return Point.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 Point 的 JSON 表示形式。
     * @returns 包含 x、y 坐标字段的普通对象。
     */
    public toJSON(): object {
        return {
            /** 当前点的 x 轴坐标。 */
            x: this.x,
            /** 当前点的 y 轴坐标。 */
            y: this.y
        }
    }
}
