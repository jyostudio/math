import { Vector2 } from "./vector2.js";
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 三次贝塞尔曲线。
 * @class
 */
export default class CubicBezier {
    #private;
    /**
     * 获取以相同速度开始至结束的三次贝塞尔曲线。
     * @returns 以相同速度开始至结束的三次贝塞尔曲线。
     */
    static get linear(): CubicBezier;
    /**
     * 获取慢速开始，然后变快，然后慢速结束的三次贝塞尔曲线。
     * @returns 慢速开始，然后变快，然后慢速结束的三次贝塞尔曲线。
     */
    static get ease(): CubicBezier;
    /**
     * 获取以慢速开始的三次贝塞尔曲线。
     * @returns 以慢速开始的三次贝塞尔曲线。
     */
    static get easeIn(): CubicBezier;
    /**
     * 获取以慢速结束的三次贝塞尔曲线。
     * @returns 以慢速结束的三次贝塞尔曲线。
     */
    static get easeOut(): CubicBezier;
    /**
     * 获取以慢速开始和结束的三次贝塞尔曲线。
     * @returns 以慢速开始和结束的三次贝塞尔曲线。
     */
    static get easeInOut(): CubicBezier;
    /**
     * 获取正弦缓动（Sine）的三次贝塞尔曲线（慢速开始）。
     * @returns 正弦缓动（Sine）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInSine(): CubicBezier;
    /**
     * 获取正弦缓动（Sine）的三次贝塞尔曲线（慢速结束）。
     * @returns 正弦缓动（Sine）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutSine(): CubicBezier;
    /**
     * 获取正弦缓动（Sine）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 正弦缓动（Sine）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutSine(): CubicBezier;
    /**
     * 获取二次方缓动（Quad）的三次贝塞尔曲线（慢速开始）。
     * @returns 二次方缓动（Quad）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInQuad(): CubicBezier;
    /**
     * 获取二次方缓动（Quad）的三次贝塞尔曲线（慢速结束）。
     * @returns 二次方缓动（Quad）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutQuad(): CubicBezier;
    /**
     * 获取二次方缓动（Quad）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 二次方缓动（Quad）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutQuad(): CubicBezier;
    /**
     * 获取三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始）。
     * @returns 三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInCubic(): CubicBezier;
    /**
     * 获取三次方缓动（Cubic）的三次贝塞尔曲线（慢速结束）。
     * @returns 三次方缓动（Cubic）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutCubic(): CubicBezier;
    /**
     * 获取三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutCubic(): CubicBezier;
    /**
     * 获取四次方缓动（Quart）的三次贝塞尔曲线（慢速开始）。
     * @returns 四次方缓动（Quart）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInQuart(): CubicBezier;
    /**
     * 获取四次方缓动（Quart）的三次贝塞尔曲线（慢速结束）。
     * @returns 四次方缓动（Quart）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutQuart(): CubicBezier;
    /**
     * 获取四次方缓动（Quart）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 四次方缓动（Quart）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutQuart(): CubicBezier;
    /**
     * 获取五次方缓动（Quint）的三次贝塞尔曲线（慢速开始）。
     * @returns 五次方缓动（Quint）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInQuint(): CubicBezier;
    /**
     * 获取五次方缓动（Quint）的三次贝塞尔曲线（慢速结束）。
     * @returns 五次方缓动（Quint）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutQuint(): CubicBezier;
    /**
     * 获取五次方缓动（Quint）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 五次方缓动（Quint）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutQuint(): CubicBezier;
    /**
     * 获取指数缓动（Expo）的三次贝塞尔曲线（慢速开始）。
     * @returns 指数缓动（Expo）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInExpo(): CubicBezier;
    /**
     * 获取指数缓动（Expo）的三次贝塞尔曲线（慢速结束）。
     * @returns 指数缓动（Expo）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutExpo(): CubicBezier;
    /**
     * 获取指数缓动（Expo）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 指数缓动（Expo）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutExpo(): CubicBezier;
    /**
     * 获取圆形缓动（Circ）的三次贝塞尔曲线（慢速开始）。
     * @returns 圆形缓动（Circ）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInCirc(): CubicBezier;
    /**
     * 获取圆形缓动（Circ）的三次贝塞尔曲线（慢速结束）。
     * @returns 圆形缓动（Circ）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutCirc(): CubicBezier;
    /**
     * 获取圆形缓动（Circ）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 圆形缓动（Circ）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutCirc(): CubicBezier;
    /**
     * 获取回退缓动（Back）的三次贝塞尔曲线（慢速开始）。
     * @returns 回退缓动（Back）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInBack(): CubicBezier;
    /**
     * 获取回退缓动（Back）的三次贝塞尔曲线（慢速结束）。
     * @returns 回退缓动（Back）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutBack(): CubicBezier;
    /**
     * 获取回退缓动（Back）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 回退缓动（Back）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutBack(): CubicBezier;
    /**
     * 获取弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始）。
     * @returns 弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInElastic(): CubicBezier;
    /**
     * 获取弹性缓动（Elastic）的三次贝塞尔曲线（慢速结束）。
     * @returns 弹性缓动（Elastic）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutElastic(): CubicBezier;
    /**
     * 获取弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutElastic(): CubicBezier;
    /**
     * 获取弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始）。
     * @returns 弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInBounce(): CubicBezier;
    /**
     * 获取弹跳缓动（Bounce）的三次贝塞尔曲线（慢速结束）。
     * @returns 弹跳缓动（Bounce）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutBounce(): CubicBezier;
    /**
     * 获取弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutBounce(): CubicBezier;
    /**
     * 获取第一个控制点 P1 的 x 轴坐标。
     * @returns 控制点 P1 的 x 轴坐标。
     */
    get x1(): number;
    /**
     * 设置第一个控制点 P1 的 x 轴坐标，并重新计算多项式系数。
     * @param value 新的 x 轴坐标；写入时会被限制在 [0, 1] 内。
     */
    set x1(value: number);
    /**
     * 获取第一个控制点 P1 的 y 轴坐标。
     * @returns 控制点 P1 的 y 轴坐标。
     */
    get y1(): number;
    /**
     * 设置第一个控制点 P1 的 y 轴坐标，并重新计算多项式系数。
     * @param value 新的 y 轴坐标。
     */
    set y1(value: number);
    /**
     * 获取第二个控制点 P2 的 x 轴坐标。
     * @returns 控制点 P2 的 x 轴坐标。
     */
    get x2(): number;
    /**
     * 设置第二个控制点 P2 的 x 轴坐标，并重新计算多项式系数。
     * @param value 新的 x 轴坐标；写入时会被限制在 [0, 1] 内。
     */
    set x2(value: number);
    /**
     * 获取第二个控制点 P2 的 y 轴坐标。
     * @returns 控制点 P2 的 y 轴坐标。
     */
    get y2(): number;
    /**
     * 设置第二个控制点 P2 的 y 轴坐标，并重新计算多项式系数。
     * @param value 新的 y 轴坐标。
     */
    set y2(value: number);
    /**
     * 获取三次贝塞尔曲线起点向量坐标 (P0)。
     * @returns 坐标为 `(0, 0)` 的新 Vector2 实例。
     */
    get p0(): Vector2;
    /**
     * 获取三次贝塞尔曲线第一个控制点向量坐标 (P1)。
     * @returns 坐标为 `(x1, y1)` 的新 Vector2 实例。
     */
    get p1(): Vector2;
    /**
     * 获取三次贝塞尔曲线第二个控制点向量坐标 (P2)。
     * @returns 坐标为 `(x2, y2)` 的新 Vector2 实例。
     */
    get p2(): Vector2;
    /**
     * 获取三次贝塞尔曲线终点向量坐标 (P3)。
     * @returns 坐标为 `(1, 1)` 的新 Vector2 实例。
     */
    get p3(): Vector2;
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
     * 结构化构造入口，返回使用默认控制点的新 CubicBezier 实例。
     * @returns 使用默认参数创建的 CubicBezier 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): CubicBezier;
    /**
     * 配置按参数数量和类型分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 确定指定的 CubicBezier 是否等于当前 CubicBezier。
     * @param other 用于与当前 CubicBezier 比较的 CubicBezier。
     * @returns 两个控制点 P1、P2 的坐标均相同时返回 `true`，否则返回 `false`。
     */
    ["=="](other: CubicBezier): boolean;
    /**
     * 确定指定的 CubicBezier 是否不等于当前 CubicBezier。
     * @param other 用于与当前 CubicBezier 比较的 CubicBezier。
     * @returns 两个控制点 P1、P2 的坐标不完全相同时返回 `true`，否则返回 `false`。
     */
    ["!="](other: CubicBezier): boolean;
    /**
     * 求取贝塞尔曲线在参数 `t` 处的 x 轴坐标。
     * @param t 曲线参数，通常位于 [0, 1] 区间内。
     * @returns 参数 `t` 对应的 x 轴坐标。
     */
    getX(t: number): number;
    /**
     * 求取贝塞尔曲线在参数 `t` 处的 y 轴坐标。
     * @param t 曲线参数，通常位于 [0, 1] 区间内。
     * @returns 参数 `t` 对应的 y 轴坐标。
     */
    getY(t: number): number;
    /**
     * 在给定 x 轴坐标处求解贝塞尔曲线的 y 轴坐标。
     * @param x x 轴坐标。
     * @returns 曲线上与该 x 轴坐标对应的 y 轴坐标。
     */
    solve(x: number): number;
    /**
     * 确定指定的三次贝塞尔曲线是否等于当前三次贝塞尔曲线。
     * @param value 用于与当前三次贝塞尔曲线进行比较的三次贝塞尔曲线。
     * @returns 两个控制点 P1、P2 的坐标均相同时返回 `true`，否则返回 `false`。
     */
    equals(value: CubicBezier): boolean;
    /**
     * 返回当前三次贝塞尔曲线的字符串表示。
     * @returns 包含当前三次贝塞尔曲线数据的 JSON 字符串。
     */
    toString(): string;
    /**
     * 返回当前三次贝塞尔曲线的 JSON 格式表示。
     * @returns 包含 `p0`、`p1`、`p2`、`p3` 四个点 JSON 表示的普通对象。
     */
    toJSON(): object;
}
export {};
