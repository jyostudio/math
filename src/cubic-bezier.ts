import overload from "@jyostudio/overload";
import { checkSetterType } from "@jyostudio/overload/decorator";
import { MathHelper } from "./math-helper.js";
import { Vector2 } from "./vector2.js";

const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 三次贝塞尔曲线。
 * @class
 */
export default class CubicBezier {
    /**
     * 获取以相同速度开始至结束的三次贝塞尔曲线。
     * @returns 以相同速度开始至结束的三次贝塞尔曲线。
     */
    public static get linear(): CubicBezier {
        return new CubicBezier(0, 0, 1, 1);
    }

    /**
     * 获取慢速开始，然后变快，然后慢速结束的三次贝塞尔曲线。
     * @returns 慢速开始，然后变快，然后慢速结束的三次贝塞尔曲线。
     */
    public static get ease(): CubicBezier {
        return new CubicBezier(0.25, 0.1, 0.25, 1);
    }

    /**
     * 获取以慢速开始的三次贝塞尔曲线。
     * @returns 以慢速开始的三次贝塞尔曲线。
     */
    public static get easeIn(): CubicBezier {
        return new CubicBezier(0.42, 0, 1, 1);
    }

    /**
     * 获取以慢速结束的三次贝塞尔曲线。
     * @returns 以慢速结束的三次贝塞尔曲线。
     */
    public static get easeOut(): CubicBezier {
        return new CubicBezier(0, 0, 0.58, 1);
    }

    /**
     * 获取以慢速开始和结束的三次贝塞尔曲线。
     * @returns 以慢速开始和结束的三次贝塞尔曲线。
     */
    public static get easeInOut(): CubicBezier {
        return new CubicBezier(0.42, 0, 0.58, 1);
    }

    /**
     * 获取正弦缓动（Sine）的三次贝塞尔曲线（慢速开始）。
     * @returns 正弦缓动（Sine）的三次贝塞尔曲线（慢速开始）。
     */
    public static get easeInSine(): CubicBezier {
        return new CubicBezier(0.12, 0, 0.39, 0);
    }

    /**
     * 获取正弦缓动（Sine）的三次贝塞尔曲线（慢速结束）。
     * @returns 正弦缓动（Sine）的三次贝塞尔曲线（慢速结束）。
     */
    public static get easeOutSine(): CubicBezier {
        return new CubicBezier(0.61, 1, 0.88, 1);
    }

    /**
     * 获取正弦缓动（Sine）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 正弦缓动（Sine）的三次贝塞尔曲线（慢速开始和结束）。
     */
    public static get easeInOutSine(): CubicBezier {
        return new CubicBezier(0.37, 0, 0.63, 1);
    }

    /**
     * 获取二次方缓动（Quad）的三次贝塞尔曲线（慢速开始）。
     * @returns 二次方缓动（Quad）的三次贝塞尔曲线（慢速开始）。
     */
    public static get easeInQuad(): CubicBezier {
        return new CubicBezier(0.11, 0, 0.5, 0);
    }

    /**
     * 获取二次方缓动（Quad）的三次贝塞尔曲线（慢速结束）。
     * @returns 二次方缓动（Quad）的三次贝塞尔曲线（慢速结束）。
     */
    public static get easeOutQuad(): CubicBezier {
        return new CubicBezier(0.5, 1, 0.89, 1);
    }

    /**
     * 获取二次方缓动（Quad）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 二次方缓动（Quad）的三次贝塞尔曲线（慢速开始和结束）。
     */
    public static get easeInOutQuad(): CubicBezier {
        return new CubicBezier(0.45, 0, 0.55, 1);
    }

    /**
     * 获取三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始）。
     * @returns 三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始）。
     */
    public static get easeInCubic(): CubicBezier {
        return new CubicBezier(0.32, 0, 0.67, 0);
    }

    /**
     * 获取三次方缓动（Cubic）的三次贝塞尔曲线（慢速结束）。
     * @returns 三次方缓动（Cubic）的三次贝塞尔曲线（慢速结束）。
     */
    public static get easeOutCubic(): CubicBezier {
        return new CubicBezier(0.33, 1, 0.68, 1);
    }

    /**
     * 获取三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始和结束）。
     */
    public static get easeInOutCubic(): CubicBezier {
        return new CubicBezier(0.65, 0, 0.35, 1);
    }

    /**
     * 获取四次方缓动（Quart）的三次贝塞尔曲线（慢速开始）。
     * @returns 四次方缓动（Quart）的三次贝塞尔曲线（慢速开始）。
     */
    public static get easeInQuart(): CubicBezier {
        return new CubicBezier(0.5, 0, 0.75, 0);
    }

    /**
     * 获取四次方缓动（Quart）的三次贝塞尔曲线（慢速结束）。
     * @returns 四次方缓动（Quart）的三次贝塞尔曲线（慢速结束）。
     */
    public static get easeOutQuart(): CubicBezier {
        return new CubicBezier(0.25, 1, 0.5, 1);
    }

    /**
     * 获取四次方缓动（Quart）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 四次方缓动（Quart）的三次贝塞尔曲线（慢速开始和结束）。
     */
    public static get easeInOutQuart(): CubicBezier {
        return new CubicBezier(0.76, 0, 0.24, 1);
    }

    /**
     * 获取五次方缓动（Quint）的三次贝塞尔曲线（慢速开始）。
     * @returns 五次方缓动（Quint）的三次贝塞尔曲线（慢速开始）。
     */
    public static get easeInQuint(): CubicBezier {
        return new CubicBezier(0.64, 0, 0.78, 0);
    }

    /**
     * 获取五次方缓动（Quint）的三次贝塞尔曲线（慢速结束）。
     * @returns 五次方缓动（Quint）的三次贝塞尔曲线（慢速结束）。
     */
    public static get easeOutQuint(): CubicBezier {
        return new CubicBezier(0.22, 1, 0.36, 1);
    }

    /**
     * 获取五次方缓动（Quint）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 五次方缓动（Quint）的三次贝塞尔曲线（慢速开始和结束）。
     */
    public static get easeInOutQuint(): CubicBezier {
        return new CubicBezier(0.83, 0, 0.17, 1);
    }

    /**
     * 获取指数缓动（Expo）的三次贝塞尔曲线（慢速开始）。
     * @returns 指数缓动（Expo）的三次贝塞尔曲线（慢速开始）。
     */
    public static get easeInExpo(): CubicBezier {
        return new CubicBezier(0.7, 0, 0.84, 0);
    }

    /**
     * 获取指数缓动（Expo）的三次贝塞尔曲线（慢速结束）。
     * @returns 指数缓动（Expo）的三次贝塞尔曲线（慢速结束）。
     */
    public static get easeOutExpo(): CubicBezier {
        return new CubicBezier(0.16, 1, 0.3, 1);
    }

    /**
     * 获取指数缓动（Expo）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 指数缓动（Expo）的三次贝塞尔曲线（慢速开始和结束）。
     */
    public static get easeInOutExpo(): CubicBezier {
        return new CubicBezier(0.87, 0, 0.13, 1);
    }

    /**
     * 获取圆形缓动（Circ）的三次贝塞尔曲线（慢速开始）。
     * @returns 圆形缓动（Circ）的三次贝塞尔曲线（慢速开始）。
     */
    public static get easeInCirc(): CubicBezier {
        return new CubicBezier(0.55, 0, 1, 0.45);
    }

    /**
     * 获取圆形缓动（Circ）的三次贝塞尔曲线（慢速结束）。
     * @returns 圆形缓动（Circ）的三次贝塞尔曲线（慢速结束）。
     */
    public static get easeOutCirc(): CubicBezier {
        return new CubicBezier(0, 0.55, 0.45, 1);
    }

    /**
     * 获取圆形缓动（Circ）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 圆形缓动（Circ）的三次贝塞尔曲线（慢速开始和结束）。
     */
    public static get easeInOutCirc(): CubicBezier {
        return new CubicBezier(0.85, 0, 0.15, 1);
    }

    /**
     * 获取回退缓动（Back）的三次贝塞尔曲线（慢速开始）。
     * @returns 回退缓动（Back）的三次贝塞尔曲线（慢速开始）。
     */
    public static get easeInBack(): CubicBezier {
        return new CubicBezier(0.36, 0, 0.66, -0.56);
    }

    /**
     * 获取回退缓动（Back）的三次贝塞尔曲线（慢速结束）。
     * @returns 回退缓动（Back）的三次贝塞尔曲线（慢速结束）。
     */
    public static get easeOutBack(): CubicBezier {
        return new CubicBezier(0.34, 1.56, 0.64, 1);
    }

    /**
     * 获取回退缓动（Back）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 回退缓动（Back）的三次贝塞尔曲线（慢速开始和结束）。
     */
    public static get easeInOutBack(): CubicBezier {
        return new CubicBezier(0.68, -0.6, 0.32, 1.6);
    }

    /**
     * 获取弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始）。
     * @returns 弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始）。
     */
    public static get easeInElastic(): CubicBezier {
        return new CubicBezier(0.7, -1, 0.84, 1);
    }

    /**
     * 获取弹性缓动（Elastic）的三次贝塞尔曲线（慢速结束）。
     * @returns 弹性缓动（Elastic）的三次贝塞尔曲线（慢速结束）。
     */
    public static get easeOutElastic(): CubicBezier {
        return new CubicBezier(0.16, -1, 0.3, 2);
    }

    /**
     * 获取弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始和结束）。
     */
    public static get easeInOutElastic(): CubicBezier {
        return new CubicBezier(0.87, -1, 0.13, 2);
    }

    /**
     * 获取弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始）。
     * @returns 弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始）。
     */
    public static get easeInBounce(): CubicBezier {
        return new CubicBezier(0.7, 1.56, 0.84, 1);
    }

    /**
     * 获取弹跳缓动（Bounce）的三次贝塞尔曲线（慢速结束）。
     * @returns 弹跳缓动（Bounce）的三次贝塞尔曲线（慢速结束）。
     */
    public static get easeOutBounce(): CubicBezier {
        return new CubicBezier(0.16, -0.56, 0.3, 1);
    }

    /**
     * 获取弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始和结束）。
     */
    public static get easeInOutBounce(): CubicBezier {
        return new CubicBezier(0.87, 1.56, 0.13, 1);
    }

    /**
     * 构造期间暂缓重新计算多项式系数的标志。
     */
    #dontCalc = false;

    /**
     * 第一个控制点 P1 的 x 轴坐标。
     */
    #x1 = 0;

    /**
     * 获取第一个控制点 P1 的 x 轴坐标。
     * @returns 控制点 P1 的 x 轴坐标。
     */
    public get x1(): number {
        return this.#x1;
    }

    /**
     * 设置第一个控制点 P1 的 x 轴坐标，并重新计算多项式系数。
     * @param value 新的 x 轴坐标；写入时会被限制在 [0, 1] 内。
     */
    @checkSetterType(Number)
    public set x1(value: number) {
        this.#x1 = MathHelper.clamp(value, 0, 1);
        this.#calc();
    }

    /**
     * 第一个控制点 P1 的 y 轴坐标。
     */
    #y1 = 0;

    /**
     * 获取第一个控制点 P1 的 y 轴坐标。
     * @returns 控制点 P1 的 y 轴坐标。
     */
    public get y1(): number {
        return this.#y1;
    }

    /**
     * 设置第一个控制点 P1 的 y 轴坐标，并重新计算多项式系数。
     * @param value 新的 y 轴坐标。
     */
    @checkSetterType(Number)
    public set y1(value: number) {
        this.#y1 = value;
        this.#calc();
    }

    /**
     * 第二个控制点 P2 的 x 轴坐标。
     */
    #x2 = 0;

    /**
     * 获取第二个控制点 P2 的 x 轴坐标。
     * @returns 控制点 P2 的 x 轴坐标。
     */
    public get x2(): number {
        return this.#x2;
    }

    /**
     * 设置第二个控制点 P2 的 x 轴坐标，并重新计算多项式系数。
     * @param value 新的 x 轴坐标；写入时会被限制在 [0, 1] 内。
     */
    @checkSetterType(Number)
    public set x2(value: number) {
        this.#x2 = MathHelper.clamp(value, 0, 1);
        this.#calc();
    }

    /**
     * 第二个控制点 P2 的 y 轴坐标。
     */
    #y2 = 0;

    /**
     * 获取第二个控制点 P2 的 y 轴坐标。
     * @returns 控制点 P2 的 y 轴坐标。
     */
    public get y2(): number {
        return this.#y2;
    }

    /**
     * 设置第二个控制点 P2 的 y 轴坐标，并重新计算多项式系数。
     * @param value 新的 y 轴坐标。
     */
    @checkSetterType(Number)
    public set y2(value: number) {
        this.#y2 = value;
        this.#calc();
    }

    /**
     * 多项式展开后 x、y 分量的三次项系数向量。
     */
    #v1: Vector2 = null!;

    /**
     * 多项式展开后 x、y 分量的二次项系数向量。
     */
    #v2: Vector2 = null!;

    /**
     * 多项式展开后 x、y 分量的一次项系数向量。
     */
    #v3: Vector2 = null!;

    /**
     * 获取三次贝塞尔曲线起点向量坐标 (P0)。
     * @returns 坐标为 `(0, 0)` 的新 Vector2 实例。
     */
    public get p0(): Vector2 {
        return new Vector2(0, 0);
    }

    /**
     * 获取三次贝塞尔曲线第一个控制点向量坐标 (P1)。
     * @returns 坐标为 `(x1, y1)` 的新 Vector2 实例。
     */
    public get p1(): Vector2 {
        return new Vector2(this.#x1, this.#y1);
    }

    /**
     * 获取三次贝塞尔曲线第二个控制点向量坐标 (P2)。
     * @returns 坐标为 `(x2, y2)` 的新 Vector2 实例。
     */
    public get p2(): Vector2 {
        return new Vector2(this.#x2, this.#y2);
    }

    /**
     * 获取三次贝塞尔曲线终点向量坐标 (P3)。
     * @returns 坐标为 `(1, 1)` 的新 Vector2 实例。
     */
    public get p3(): Vector2 {
        return new Vector2(1, 1);
    }

    /**
     * 使用默认控制点 `(0, 0)` 和 `(1, 1)` 初始化三次贝塞尔曲线。
     */
    constructor();
    /**
     * 使用两个向量控制点初始化三次贝塞尔曲线，起点固定为 `(0, 0)`、终点固定为 `(1, 1)`。
     * @param p1 第一个控制点 P1 的向量坐标。
     * @param p2 第二个控制点 P2 的向量坐标。
     */
    constructor(p1: Vector2, p2: Vector2);
    /**
     * 使用控制点坐标初始化三次贝塞尔曲线；坐标直接写入，不应用 setter 对 x 坐标的 `[0, 1]` 限制。
     * @param x1 第一个控制点 P1 的 x 轴坐标。
     * @param y1 第一个控制点 P1 的 y 轴坐标。
     * @param x2 第二个控制点 P2 的 x 轴坐标。
     * @param y2 第二个控制点 P2 的 y 轴坐标。
     */
    constructor(x1: number, y1: number, x2: number, y2: number);
    /**
     * 按重载签名分发构造参数，并初始化控制点及多项式系数。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        CubicBezier[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 结构化构造入口，返回使用默认控制点的新 CubicBezier 实例。
     * @returns 使用默认参数创建的 CubicBezier 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"](): CubicBezier {
        return new CubicBezier();
    }

    /**
     * 配置按参数数量和类型分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        CubicBezier[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function (this: CubicBezier) {
                CubicBezier[CONSTRUCTOR_SYMBOL].call(this, 0, 0, 1, 1);
            })
            .add([Vector2, Vector2], function (this: CubicBezier, p1, p2) {
                CubicBezier[CONSTRUCTOR_SYMBOL].call(this, p1.x, p1.y, p2.x, p2.y);
            })
            .add([Number, Number, Number, Number], function (this: CubicBezier, x1, y1, x2, y2) {
                this.#dontCalc = true;
                this.#x1 = x1;
                this.#y1 = y1;
                this.#x2 = x2;
                this.#y2 = y2;
                this.#v1 = new Vector2();
                this.#v2 = new Vector2();
                this.#v3 = new Vector2();
                this.#dontCalc = false;
                this.#calc();
            }).compile();

        return CubicBezier[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 根据控制点坐标重新计算三次多项式的系数向量；构造期间由 `#dontCalc` 暂缓执行。
     */
    #calc() {
        if (this.#dontCalc) return;

        this.#v3.x = 3 * this.#x1;
        this.#v3.y = 3 * this.#y1;
        this.#v2.x = 3 * (this.#x2 - this.#x1) - this.#v3.x;
        this.#v2.y = 3 * (this.#y2 - this.#y1) - this.#v3.y;
        this.#v1.x = 1 - this.#v3.x - this.#v2.x;
        this.#v1.y = 1 - this.#v3.y - this.#v2.y;
    }

    /**
     * 确定指定的 CubicBezier 是否等于当前 CubicBezier。
     * @param other 用于与当前 CubicBezier 比较的 CubicBezier。
     * @returns 两个控制点 P1、P2 的坐标均相同时返回 `true`，否则返回 `false`。
     */
    public ["=="](other: CubicBezier): boolean;
    /**
     * 通过 `equals` 判断当前曲线与指定曲线是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线相等时返回 `true`；实参不是 `CubicBezier` 时返回 `false`。
     */
    public ["=="](...params: any): any {
        CubicBezier.prototype["=="] = overload([CubicBezier], function (this: CubicBezier, other) {
            return this.equals(other);
        }).any(() => false).compile();

        return CubicBezier.prototype["=="].apply(this, params);
    }

    /**
     * 确定指定的 CubicBezier 是否不等于当前 CubicBezier。
     * @param other 用于与当前 CubicBezier 比较的 CubicBezier。
     * @returns 两个控制点 P1、P2 的坐标不完全相同时返回 `true`，否则返回 `false`。
     */
    public ["!="](other: CubicBezier): boolean;
    /**
     * 通过取反 `equals` 的结果判断当前曲线与指定曲线是否不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线不相等时返回 `true`；实参不是 `CubicBezier` 时返回 `true`。
     */
    public ["!="](...params: any): any {
        CubicBezier.prototype["!="] = overload([CubicBezier], function (this: CubicBezier, other) {
            return !this.equals(other);
        }).any(() => true).compile();

        return CubicBezier.prototype["!="].apply(this, params);
    }

    /**
     * 求取贝塞尔曲线在参数 `t` 处的 x 轴坐标。
     * @param t 曲线参数，通常位于 [0, 1] 区间内。
     * @returns 参数 `t` 对应的 x 轴坐标。
     */
    public getX(t: number): number;
    /**
     * 使用 x 分量的三次多项式求值。
     * @param params 按重载签名接收的实参列表。
     * @returns 参数 `t` 对应的 x 轴坐标。
     */
    public getX(...params: any): any {
        CubicBezier.prototype.getX = overload([Number], function (this: CubicBezier, t) {
            return ((this.#v1.x * t + this.#v2.x) * t + this.#v3.x) * t;
        }).compile();

        return CubicBezier.prototype.getX.apply(this, params);
    }

    /**
     * 求取贝塞尔曲线在参数 `t` 处的 y 轴坐标。
     * @param t 曲线参数，通常位于 [0, 1] 区间内。
     * @returns 参数 `t` 对应的 y 轴坐标。
     */
    public getY(t: number): number;
    /**
     * 使用 y 分量的三次多项式求值。
     * @param params 按重载签名接收的实参列表。
     * @returns 参数 `t` 对应的 y 轴坐标。
     */
    public getY(...params: any): any {
        CubicBezier.prototype.getY = overload()
            .add([Number], function (this: CubicBezier, t) {
                return ((this.#v1.y * t + this.#v2.y) * t + this.#v3.y) * t;
            }).compile();

        return CubicBezier.prototype.getY.apply(this, params);
    }

    /**
     * 在给定 x 轴坐标处求解贝塞尔曲线的 y 轴坐标。
     * @param x x 轴坐标。
     * @returns 曲线上与该 x 轴坐标对应的 y 轴坐标。
     */
    public solve(x: number): number;
    /**
     * 对 x 分量进行牛顿迭代以反解参数 `t`，再返回对应的 y 分量；端点 `x = 0` 和 `x = 1` 直接取 `getY(x)`。
     * @param params 按重载签名接收的实参列表。
     * @returns 求解得到的 y 轴坐标。
     */
    public solve(...params: any): any {
        CubicBezier.prototype.solve = overload()
            .add([Number], function (this: CubicBezier, x) {
                if (x === 0 || x === 1) return this.getY(x);

                let t = x;
                for (let i = 0; i < 8; i++) {
                    const g = this.getX(t) - x;
                    if (Math.abs(g) < Number.EPSILON) return this.getY(t);

                    const d = (3 * this.#v1.x * t + 2 * this.#v2.x) * t + this.#v3.x;
                    if (Math.abs(d) < Number.EPSILON) break;

                    t -= g / d;
                }

                return this.getY(t);
            }).compile();

        return CubicBezier.prototype.solve.apply(this, params);
    }

    /**
     * 确定指定的三次贝塞尔曲线是否等于当前三次贝塞尔曲线。
     * @param value 用于与当前三次贝塞尔曲线进行比较的三次贝塞尔曲线。
     * @returns 两个控制点 P1、P2 的坐标均相同时返回 `true`，否则返回 `false`。
     */
    public equals(value: CubicBezier): boolean;
    /**
     * 比较当前曲线与指定曲线的两个控制点坐标是否相同。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线的控制点坐标均相同时返回 `true`；实参不是 `CubicBezier` 时返回 `false`。
     */
    public equals(...params: any): any {
        CubicBezier.prototype.equals = overload([CubicBezier], function (this: CubicBezier, cubicBezier) {
            return this.p1.equals(cubicBezier.p1) && this.p2.equals(cubicBezier.p2);
        }).any(() => false).compile();

        return CubicBezier.prototype.equals.apply(this, params);
    }

    /**
     * 返回当前三次贝塞尔曲线的字符串表示。
     * @returns 包含当前三次贝塞尔曲线数据的 JSON 字符串。
     */
    public toString(): string;
    /**
     * 通过 JSON 序列化生成当前曲线的字符串表示。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前曲线的 JSON 字符串。
     */
    public toString(...params: any): any {
        CubicBezier.prototype.toString = overload([], function (this: CubicBezier) {
            return JSON.stringify(this);
        }).compile();

        return CubicBezier.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前三次贝塞尔曲线的 JSON 格式表示。
     * @returns 包含 `p0`、`p1`、`p2`、`p3` 四个点 JSON 表示的普通对象。
     */
    public toJSON(): object {
        return {
            /** 起点 P0 的 JSON 表示。 */
            p0: this.p0.toJSON(),
            /** 第一个控制点 P1 的 JSON 表示。 */
            p1: this.p1.toJSON(),
            /** 第二个控制点 P2 的 JSON 表示。 */
            p2: this.p2.toJSON(),
            /** 终点 P3 的 JSON 表示。 */
            p3: this.p3.toJSON()
        }
    }
}
