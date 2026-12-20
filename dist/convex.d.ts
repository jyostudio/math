import { BoundingBox } from "./bounding-box.js";
import { BoundingSphere } from "./bounding-sphere.js";
import type { ConvexPolygon2 } from "./shapes2.js";
import { type OrientedBoundingBox } from "./shapes3.js";
import { Vector3 } from "./vector3.js";
/** 凸体在给定方向上点积最大的点，坐标均在世界空间。 */
export interface SupportMap {
    /**
     * 返回凸体在指定方向上的支持点。
     * @param direction 世界空间中的查询方向向量。
     * @returns 凸体上沿 `direction` 点积最大的世界空间点。
     */
    support(direction: Vector3): Vector3;
}
/** 也接受单独的支持函数，以及没有 support 方法的传统包围体。 */
export type ConvexShape = SupportMap | ((direction: Vector3) => Vector3) | BoundingBox | BoundingSphere;
/** 接触法线由 A 指向 B；将 A 沿负法线平移 penetration 即可消除穿透。 */
export declare class Contact {
    /** 凸体 A 上的接触见证点。 */
    readonly pointA: Vector3;
    /** 凸体 B 上的接触见证点。 */
    readonly pointB: Vector3;
    /** 由 A 指向 B 的单位接触法线。 */
    readonly normal: Vector3;
    /** 穿透深度；0 表示仅接触。 */
    readonly penetration: number;
    /**
     * 创建接触数据；各向量参数按引用保存，不进行复制。
     * @param pointA 凸体 A 上的接触见证点。
     * @param pointB 凸体 B 上的接触见证点。
     * @param normal 由 A 指向 B 的单位接触法线。
     * @param penetration 穿透深度；0 表示仅接触。
     */
    constructor(
    /** 凸体 A 上的接触见证点。 */
    pointA: Vector3, 
    /** 凸体 B 上的接触见证点。 */
    pointB: Vector3, 
    /** 由 A 指向 B 的单位接触法线。 */
    normal: Vector3, 
    /** 穿透深度；0 表示仅接触。 */
    penetration: number);
}
/** 最近点查询结果。分离时法线由 A 指向 B；相交时两见证点重合，法线不唯一。 */
export interface GJKResult {
    /** 两凸体是否在给定容差内相交或相切。 */
    readonly intersects: boolean;
    /** 两凸体的间距；在容差内相交时记为 0。 */
    readonly distance: number;
    /** 凸体 A 上距凸体 B 最近的世界空间见证点。 */
    readonly pointA: Vector3;
    /** 凸体 B 上距凸体 A 最近的世界空间见证点。 */
    readonly pointB: Vector3;
    /** 分离时为从 A 指向 B 的单位法线；相交时方向不唯一。 */
    readonly normal: Vector3;
    /** 实际执行的 GJK 迭代次数。 */
    readonly iterations: number;
    /** 达到迭代上限或数值停滞时为 false，此时 distance 仅为距离上界。 */
    readonly converged: boolean;
}
/** 首次接触的时刻与该时刻的世界空间接触数据。 */
export interface SweepHit extends Contact {
    /** 首次接触时刻；初始已相交时为 0，且不会超过查询的 `maxTime`。 */
    readonly time: number;
}
/** 惰性闵可夫斯基和 A+B，不需要显式生成所有顶点对。 */
export declare class MinkowskiSum implements SupportMap {
    /** 第一个加数凸体。 */
    readonly a: ConvexShape;
    /** 第二个加数凸体。 */
    readonly b: ConvexShape;
    /**
     * 创建两个凸体的惰性闵可夫斯基和。
     * @param a 第一个加数凸体。
     * @param b 第二个加数凸体。
     */
    constructor(
    /** 第一个加数凸体。 */
    a: ConvexShape, 
    /** 第二个加数凸体。 */
    b: ConvexShape);
    /**
     * 返回和集在指定方向上的支持点；和集的支持点等于两个加数支持点之和。
     * @param direction 世界空间中的查询方向。
     * @returns 两个加数支持点之和，封装为新的 `Vector3`。
     */
    support(direction: Vector3): Vector3;
    /**
     * 返回差集 A+(-B) 的支持映射，可用于配置空间查询。
     * @param a 被减凸体 A。
     * @param b 减去的凸体 B。
     * @returns 惰性支持映射，其 `support(d)` 给出 A 与 -B 支持点之差。
     */
    static difference(a: ConvexShape, b: ConvexShape): SupportMap;
}
/** 分离轴定理测试，边界接触视为相交。 */
export declare class SAT {
    /**
     * 使用分离轴定理测试两个有向盒是否相交，边界接触视为相交；覆盖 6 根面法线和 9 根棱叉积轴。
     * @param a 第一个有向包围盒。
     * @param b 第二个有向包围盒。
     * @returns 在全部候选轴上均不分离时返回 true；存在分离轴时返回 false。
     */
    static obbObb(a: OrientedBoundingBox, b: OrientedBoundingBox): boolean;
    /**
     * 使用分离轴定理测试按边界顺序排列的两个二维凸多边形是否相交或接触，绕向不限。
     * @param a 第一个二维凸多边形，顶点按边界顺序排列。
     * @param b 第二个二维凸多边形，顶点按边界顺序排列。
     * @returns 在坐标轴和全部边方向轴上均不分离时返回 true；任一多边形为空或存在分离轴时返回 false。
     */
    static polygonPolygon(a: ConvexPolygon2, b: ConvexPolygon2): boolean;
}
/** 三维 Gilbert–Johnson–Keerthi 距离算法，支持点、线段及共面凸体。 */
export declare class GJK {
    /**
     * 以世界单位的绝对容差计算两凸体的最近点、法线及相交信息。
     * @param a 凸体 A。
     * @param b 凸体 B。
     * @param tolerance 绝对容差，默认 `1e-9`；用于判断相交及距离上下界是否收敛。
     * @param maxIterations 最大迭代次数，默认 96。
     * @returns 包含相交状态、距离、两侧见证点、法线、迭代次数及收敛标志的查询结果。
     */
    static closestPoints(a: ConvexShape, b: ConvexShape, tolerance?: number, maxIterations?: number): GJKResult;
    /**
     * 计算两凸体的非负间距；在容差内相交或相切时返回 0。
     * @param a 凸体 A。
     * @param b 凸体 B。
     * @param tolerance 绝对容差，默认 `1e-9`。
     * @returns 非负最小距离；在容差内相交或相切时为 0。
     */
    static distance(a: ConvexShape, b: ConvexShape, tolerance?: number): number;
    /**
     * 判断两凸体在给定容差内是否相交或相切。
     * @param a 凸体 A。
     * @param b 凸体 B。
     * @param tolerance 绝对容差，默认 `1e-9`。
     * @returns 当间距不超过 `tolerance` 时返回 true，否则返回 false。
     */
    static intersects(a: ConvexShape, b: ConvexShape, tolerance?: number): boolean;
}
/** 扩展多面体算法。最靠近原点的面提供深度下界，沿其法线的支持平面提供上界。 */
export declare class EPA {
    /**
     * 返回接触见证点、方向与深度；分离返回 null。共面或低维相交时深度为 0。
     * 在给定的绝对误差内停止；达到迭代上限或无法维持闭合多面体时抛出异常，
     * 不把未收敛的结果当作分离。球和胶囊对以骨架膨胀求解，避免同心时全表面细分。
     * @param a 凸体 A。
     * @param b 凸体 B。
     * @param tolerance 绝对误差容差，默认 `1e-6`；内部 GJK 初始化使用更小的容差。
     * @param maxIterations EPA 扩展多面体的最大迭代次数，默认 256。
     * @returns 检测到相交或在容差内接触时返回接触数据；分离时返回 null。
     * @throws {Error} 当 GJK 初始化未收敛、初始四面体退化、无法恢复接触面、扩展面退化或达到迭代上限时抛出。
     * @throws {RangeError} 当容差或迭代上限无效时抛出。
     */
    static penetration(a: ConvexShape, b: ConvexShape, tolerance?: number, maxIterations?: number): Contact | null;
}
/** 匀速平移的连续碰撞检测；速度乘时间等于位移，不考虑旋转。 */
export declare class Sweep {
    /**
     * 在闭区间 `[0, maxTime]` 上求两个匀速平移轴对齐包围盒三个轴重叠时间的交集；初始相交返回时刻 0。
     * @param a 初始时刻的轴对齐包围盒 A。
     * @param b 初始时刻的轴对齐包围盒 B。
     * @param velocityA 包围盒 A 的速度向量，速度乘时间等于位移。
     * @param velocityB 包围盒 B 的速度向量，默认 `Vector3.zero`。
     * @param maxTime 查询的最大时间，默认 1；必须为有限非负数。
     * @returns 首次接触的 `SweepHit`，法线由 A 指向 B；闭区间内无接触时返回 null。
     */
    static aabbAabb(a: BoundingBox, b: BoundingBox, velocityA: Vector3, velocityB?: Vector3, maxTime?: number): SweepHit | null;
    /**
     * 解析求两球在匀速平移下的首次接触时间与接触数据；使用有理化的小根避免相减抵消。
     * @param a 初始时刻的球体 A。
     * @param b 初始时刻的球体 B。
     * @param velocityA 球体 A 的速度向量。
     * @param velocityB 球体 B 的速度向量，默认 `Vector3.zero`。
     * @param maxTime 查询的最大时间，默认 1；必须为有限非负数。
     * @returns 首次接触的 `SweepHit`；初始已接触时返回时刻 0，无接触或接触晚于 `maxTime` 时返回 null。
     */
    static sphereSphere(a: BoundingSphere, b: BoundingSphere, velocityA: Vector3, velocityB?: Vector3, maxTime?: number): SweepHit | null;
    /**
     * 支持映射的保守推进：用当前分离平面的间隙除以法向相对速度，不跨越首次接触。
     * 无碰撞返回 null，误差为世界空间距离 tolerance；数值停滞和超限时明确抛错。
     * @param a 凸体 A。
     * @param b 凸体 B。
     * @param velocityA 凸体 A 的速度向量，速度乘时间等于位移。
     * @param velocityB 凸体 B 的速度向量，默认 `Vector3.zero`。
     * @param maxTime 查询的最大时间，默认 1；必须为有限非负数。
     * @param tolerance 世界空间距离容差，默认 `1e-7`；必须为有限正数。
     * @param maxIterations 最大保守推进迭代次数，默认 64；必须为正整数。
     * @returns 首次接触的 `SweepHit`；无碰撞或接触晚于 `maxTime` 时返回 null。初始相交时在可用情况下返回 EPA 的真实接触深度。
     * @throws {Error} 无法确定分离平面、保守推进数值停滞或达到迭代上限时抛出。
     * @throws {RangeError} 当时间、容差或迭代上限无效时抛出。
     */
    static convex(a: ConvexShape, b: ConvexShape, velocityA: Vector3, velocityB?: Vector3, maxTime?: number, tolerance?: number, maxIterations?: number): SweepHit | null;
}
