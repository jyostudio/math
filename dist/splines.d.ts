import { Vector2 } from './vector2.js';
import { Vector3 } from './vector3.js';
import { CompiledSpline, type SplineCompileOptions } from './compute/splines.js';
export { CompiledSpline, SplineBatch, type SplineCompileOptions } from './compute/splines.js';
/** 参数范围为 [0, 1]；距离和弧长均使用控制点的坐标单位。 */
export interface SplineCurve<P> {
    /**
     * 取曲线上的点。
     * @param t 归一化曲线参数，范围为 [0, 1]。
     * @returns 参数对应的曲线点。
     */
    evaluate(t: number): P;
    /**
     * 取曲线上的单位切向量。
     * @param t 归一化曲线参数，范围为 [0, 1]。
     * @returns 单位切向量；驻点处返回零向量。
     */
    tangent(t: number): P;
    /**
     * 取曲线上的单位法向量。
     * @param t 归一化曲线参数，范围为 [0, 1]。
     * @returns 二维为左法线，三维为主法线；驻点处返回零向量。
     */
    normal(t: number): P;
    /**
     * 取曲线上的曲率。
     * @param t 归一化曲线参数，范围为 [0, 1]。
     * @returns 非负曲率，驻点处约定为零。
     */
    curvature(t: number): number;
    /**
     * 获取曲线总弧长。
     * @returns 总弧长，单位与控制点坐标一致。
     */
    length(): number;
    /**
     * 计算起点至指定参数的弧长。
     * @param t 归一化终点参数，范围为 [0, 1]。
     * @returns 起点至 `t` 的弧长。
     */
    arcLength(t: number): number;
    /**
     * 沿弧长取曲线上的点。
     * @param distance 距起点的目标弧长。
     * @returns 对应距离处的曲线点；超出范围时取相应端点。
     */
    sampleByDistance(distance: number): P;
    /**
     * 查找距离查询点最近的曲线点（数值近似）。
     * @param point 查询点。
     * @returns 曲线上离查询点最近的点。
     */
    closestPoint(point: P): P;
    /**
     * 查找最近点的归一化参数（数值近似）。
     * @param point 查询点。
     * @returns 最近点对应的归一化曲线参数。
     */
    closestParameter(point: P): number;
}
/** 样条运算使用的二维或三维向量。 */
type Point = Vector2 | Vector3;
/** 三维坐标元组 `[x, y, z]`；二维点以 z = 0 参与运算。 */
type XYZ = [number, number, number];
/**
 * 非零节点区间内的局部多项式段描述。
 * 每个非零节点区间单独求导、积分，避免在折角或重复节点两侧混用导数。
 */
interface Span {
    /** 区间在整条曲线上的起始归一化参数。 */
    start: number;
    /** 区间在整条曲线上的结束归一化参数。 */
    end: number;
    /** 当前多项式段的次数。 */
    degree: number;
    /**
     * 计算段内参数处的指定阶导数。
     * @param u 段内归一化参数，范围为 [0, 1]。
     * @param order 导数阶数；0 为位置，1 为速度，更高阶依次递增。
     * @returns 当前参数处的 `[x, y, z]` 导数向量。
     */
    at(u: number, order: number): XYZ;
}
/**
 * 路径编译时一次展平所有非零节点区间，保留各层路径等分参数的语义。
 * 内置样条产出多项式区间；自定义 SplineCurve 段产出委托区间，由编译快照按其公开求值接口调用。
 */
declare const source: unique symbol;
/** 自定义段展平后的编译输入：覆盖路径等分后的全局参数区间并委托原始曲线段。 */
interface CustomSpan<P extends Point> {
    /** 区间在整条路径上的起始归一化参数。 */
    readonly start: number;
    /** 区间在整条路径上的结束归一化参数。 */
    readonly end: number;
    /** 被委托的自定义曲线段。 */
    readonly curve: SplineCurve<P>;
}
/** 路径展平产出的单个编译区间：内置多项式段或自定义段委托。 */
type CompiledSpan<P extends Point> = Span | CustomSpan<P>;
/** 样条曲线的公共抽象基类，统一处理参数夹取、数值积分与最近点查询。 */
declare abstract class Curve<P extends Point> implements SplineCurve<P> {
    /**
     * 将三维坐标转换为对应维度的公开向量类型。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 第三坐标，供三维实现使用。
     * @returns 指定维度的向量实例。
     */
    protected abstract vector(x: number, y: number, z: number): P;
    /**
     * 返回当前控制点对应的局部多项式段迭代器。
     * 只在一次查询中复用局部控制多边形，不跨调用缓存可变控制点或路径的弧长。
     * @returns 按参数递增顺序生成多项式段。
     */
    protected abstract spans(): Iterable<Span>;
    /**
     * 供路径展平逻辑读取内部多项式段。
     * @returns 当前曲线生成的多项式段迭代器。
     */
    [source](): Iterable<Span>;
    /**
     * 固定当前控制点、切向量及节点，生成可重复批量查询的独立快照。
     * @param options 弧长表的编译选项；省略时使用默认采样数。
     * @returns 包含多项式系数和弧长表的独立编译快照。
     */
    compile(options?: SplineCompileOptions): CompiledSpline<P>;
    /**
     * 查询归一化参数处的指定阶导数，并将参数夹取到 [0, 1]。
     * @param t 归一化曲线参数。
     * @param order 导数阶数；0 为位置，1 为速度，2 及以上为高阶导数。
     * @returns 对应阶数的 `[x, y, z]` 向量；无可用区间时返回零向量。
     */
    private at;
    /**
     * 取点，超出 [0, 1] 时取相应端点。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 参数对应的曲线点。
     */
    evaluate(t: number): P;
    /**
     * 取单位切向量；内部节点取右侧导数，驻点处返回零向量。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 单位切向量；驻点为零向量。
     */
    tangent(t: number): P;
    /**
     * 取单位法向量：二维为左法线，三维为主法线；退化时选择稳定的正交方向。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 单位法向量；驻点为零向量。
     */
    normal(t: number): P;
    /**
     * 取曲率大小 |v × a| / |v|³，驻点处约定为零。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 非负曲率。
     */
    curvature(t: number): number;
    /**
     * 获取曲线总弧长。
     * @returns 从起点到终点的总弧长。
     */
    length(): number;
    /**
     * 计算从起点到 `t` 的弧长，逐段自适应积分。
     * @param t 归一化终点参数，默认为 1，内部夹取到 [0, 1]。
     * @returns 从起点到 `t` 的弧长。
     */
    arcLength(t?: number): number;
    /**
     * 按距离定位所在区间，再二分反求局部参数。
     * @param distance 距起点的目标弧长；非正值返回起点，超出总长返回终点，NaN 抛出 `RangeError`。
     * @returns 对应距离处的曲线点。
     */
    sampleByDistance(distance: number): P;
    /**
     * 比较各段最近点的参数；极接近的多个驻点可能落在同一搜索格内。
     * @param point 查询点。
     * @returns 最近点对应的归一化曲线参数。
     */
    closestParameter(point: P): number;
    /**
     * 返回最近参数所对应的曲线点。
     * @param point 查询点。
     * @returns 曲线上离 `point` 最近的点。
     */
    closestPoint(point: P): P;
}
/** 三次 Bézier 曲线的抽象基类。 */
declare abstract class Bezier<P extends Point> extends Curve<P> {
    /** 四个控制点的只读列表，顺序为起点、两个内部点、终点。 */
    readonly points: readonly P[];
    /**
     * 创建三次 Bézier 曲线。
     * @param args 四个控制点，或包含恰好四个控制点的只读数组；仅传入一个数组时会直接作为 `points` 属性保存。
     */
    constructor(...args: [P, P, P, P] | [readonly P[]]);
    /**
     * 获取第一个控制点。
     * @returns 曲线起点 `p0`。
     */
    get p0(): P;
    /**
     * 获取第二个控制点。
     * @returns 第一个内部控制点 `p1`。
     */
    get p1(): P;
    /**
     * 获取第三个控制点。
     * @returns 第二个内部控制点 `p2`。
     */
    get p2(): P;
    /**
     * 获取第四个控制点。
     * @returns 曲线终点 `p3`。
     */
    get p3(): P;
    /**
     * 将四个 Bézier 控制点转换为单段三次多项式。
     * @returns 包含唯一一段 `[0, 1]` 三次多项式的迭代器。
     */
    protected spans(): Iterable<Span>;
}
/** 二次 Bézier 曲线的抽象基类。 */
declare abstract class QuadraticBezier<P extends Point> extends Curve<P> {
    /** 三个控制点的只读列表，顺序为起点、控制点、终点。 */
    readonly points: readonly P[];
    /**
     * 创建二次 Bézier 曲线。
     * @param args 三个控制点，或包含恰好三个控制点的只读数组；仅传入一个数组时会直接作为 `points` 属性保存。
     */
    constructor(...args: [P, P, P] | [readonly P[]]);
    /**
     * 获取第一个控制点。
     * @returns 曲线起点 `p0`。
     */
    get p0(): P;
    /**
     * 获取第二个控制点。
     * @returns 内部控制点 `p1`。
     */
    get p1(): P;
    /**
     * 获取第三个控制点。
     * @returns 曲线终点 `p2`。
     */
    get p2(): P;
    /**
     * 将二次 Bézier 控制点转换为等价的三次多项式段。
     * @returns 包含唯一一段 `[0, 1]` 多项式段的迭代器。
     */
    protected spans(): Iterable<Span>;
}
/** 支持开放与闭合模式的 Catmull-Rom 样条抽象基类。 */
declare abstract class CatmullRom<P extends Point> extends Curve<P> {
    /** 控制点列表；按当前顺序参与曲线构造。 */
    readonly points: readonly P[];
    /** 是否将首尾控制点闭合，默认 `false`。 */
    closed: boolean;
    /** 相邻点差向量的缩放系数，标准值为 `0.5`。 */
    tension: number;
    /**
     * 创建 Catmull-Rom 样条。
     * 默认开放，端点复制；tension 为相邻点差向量的系数，标准值 0.5。
     * @param points 控制点列表；调用方后续修改该数组会影响求值和编译结果。
     * @param closed 是否将首尾控制点闭合，默认 `false`。
     * @param tension 相邻点差向量的缩放系数，标准值 `0.5`。
     */
    constructor(
    /** 控制点列表；按当前顺序参与曲线构造。 */
    points: readonly P[], 
    /** 是否将首尾控制点闭合，默认 `false`。 */
    closed?: boolean, 
    /** 相邻点差向量的缩放系数，标准值为 `0.5`。 */
    tension?: number);
    /**
     * 按开放或闭合规则展开各控制点区间，并应用张力系数。
     * @returns 按参数递增顺序生成局部三次多项式段。
     */
    protected spans(): Iterable<Span>;
}
/** 分段三次 Hermite 样条的抽象基类，使用端点位置与局部切向量构造多项式。 */
declare abstract class Hermite<P extends Point> extends Curve<P> {
    /** 各段端点的位置列表。 */
    readonly points: readonly P[];
    /** 各端点处相对于局部参数的切向量列表，与 `points` 一一对应。 */
    readonly tangents: readonly P[];
    /**
     * 使用位置数组与对应的切向量数组创建分段 Hermite 样条；每个位置对应一个相对于局部参数的切向量。
     * @param points 非空的端点位置列表；传入数组会直接作为 `points` 属性保存。
     * @param tangents 与 `points` 等长的切向量列表；传入数组会直接作为 `tangents` 属性保存。
     */
    constructor(points: readonly P[], tangents: readonly P[]);
    /**
     * 使用单段四个参数创建 Hermite 样条，参数顺序与 `Vector2.hermite`、`Vector3.hermite` 一致。
     * @param p0 段起点位置。
     * @param tangent0 起点处相对于局部参数的切向量。
     * @param p1 段终点位置。
     * @param tangent1 终点处相对于局部参数的切向量。
     */
    constructor(p0: P, tangent0: P, p1: P, tangent1: P);
    /**
     * 将相邻位置与两端切向量展开为三次多项式段；单点输入退化为零导数段。
     * @returns 按参数递增顺序生成局部三次多项式段。
     */
    protected spans(): Iterable<Span>;
}
/** B 样条曲线的抽象基类，支持默认夹持均匀节点与自定义节点向量。 */
declare abstract class BSpline<P extends Point> extends Curve<P> {
    /** 控制点列表。 */
    readonly points: readonly P[];
    /** 曲线次数，默认取 `Math.min(3, points.length - 1)`。 */
    readonly degree: number;
    /** 归一化后的非递减节点向量，长度为 `points.length + degree + 1`。 */
    readonly knots: readonly number[];
    /**
     * 创建 B 样条曲线。
     * 默认使用夹持均匀节点；自定义节点需非递减、内部重数不超过次数。
     * @param points 控制点列表，至少包含一个点；传入数组会直接作为 `points` 属性保存。
     * @param degree 曲线次数，默认取不超过 3 且不超过点数减 1 的最大允许值。
     * @param knots 可选的自定义节点向量；省略时生成 `[0, 1]` 上的夹持均匀节点，传入数组会直接作为 `knots` 属性保存。
     */
    constructor(
    /** 控制点列表。 */
    points: readonly P[], 
    /** 曲线次数，默认取 `Math.min(3, points.length - 1)`。 */
    degree?: number, 
    /** 可选的自定义节点向量；省略时使用默认夹持均匀节点。 */
    knots?: readonly number[]);
    /**
     * 逐非零节点区间生成局部多项式段，并在段内通过 de Boor 递推求值。
     * @returns 按参数递增顺序生成各非零节点区间的多项式段。
     */
    protected spans(): Iterable<Span>;
}
/** 由多段样条曲线首尾拼接而成的路径抽象基类。 */
declare abstract class Path<P extends Point> implements SplineCurve<P> {
    /** 按连接顺序保存的曲线段列表，可由 `add` 原地追加。 */
    readonly segments: SplineCurve<P>[];
    /**
     * 创建路径。
     * 依次连接首尾相接的曲线段；各段参数等分 [0,1]，不自动补线。
     * @param segments 有序的曲线段列表；默认为空数组，传入数组会直接作为 `segments` 属性保存，空路径求值返回零向量。
     */
    constructor(
    /** 按连接顺序保存的曲线段列表，可由 `add` 原地追加。 */
    segments?: SplineCurve<P>[]);
    /**
     * 返回该维度的零向量，用于空路径或缺失结果。
     * @returns 分量全为零的向量。
     */
    protected abstract zero(): P;
    /**
     * 递归展平所有内置样条子段，并按路径层级重新分配归一化参数区间；自定义 SplineCurve 段按同样区间委托。
     * @param parents 当前递归路径上的祖先集合，用于检测循环引用；默认新建空集合，递归期间会临时加入并移出当前路径。
     * @returns 按参数递增顺序生成展平后的多项式段或自定义段委托。
     */
    [source](parents?: Set<Path<P>>): Iterable<CompiledSpan<P>>;
    /**
     * 编译路径为独立快照。内置样条被展平为多项式段并建立弧长表；自定义 SplineCurve 段按公开接口委托求值，
     * 因此其内部状态变化会反映到快照中，且含自定义段的快照不参与 SIMD 批量内核。弧长表不包含不连续段之间的空隙。
     * @param options 弧长表的编译选项；省略时使用默认采样数；自定义段仍按其自身弧长实现查询。
     * @returns 包含内置多项式段、自定义段委托和弧长表的独立编译快照。
     */
    compile(options?: SplineCompileOptions): CompiledSpline<P>;
    /**
     * 追加一段曲线，返回路径本身。任意 `SplineCurve` 均可加入；`compile()` 会展平内置样条，
     * 对自定义段按其公开求值接口委托，不再抛出“仅支持内置样条”的错误。
     * @param segment 追加到末尾的曲线段，按该段的参数区间参与后续查询。
     * @returns 当前路径实例，便于链式调用。
     */
    add(segment: SplineCurve<P>): this;
    /**
     * 将全局归一化参数映射到所在子段及其段内参数。
     * @param t 全局归一化参数，内部夹取到 [0, 1]；NaN 抛出 `RangeError`。
     * @returns 包含子段索引、子段引用及段内参数的对象。
     */
    private locate;
    /**
     * 按段等分参数取点；空路径返回零向量。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 对应子段上的点；空路径返回零向量。
     */
    evaluate(t: number): P;
    /**
     * 取路径的单位切向量；拼接点处使用后一段的切向量，空路径返回零向量。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 所在段的单位切向量；空路径返回零向量。
     */
    tangent(t: number): P;
    /**
     * 取所在段的单位法向量。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 所在段的单位法向量；空路径返回零向量。
     */
    normal(t: number): P;
    /**
     * 取所在段的曲率。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 所在段的非负曲率；空路径返回 0。
     */
    curvature(t: number): number;
    /**
     * 获取路径总弧长，不计段间空隙。
     * @returns 所有子段弧长之和。
     */
    length(): number;
    /**
     * 计算从路径起点到参数 `t` 的累计弧长。
     * @param t 全局归一化终点参数，默认为 1，内部夹取到 [0, 1]。
     * @returns 前面各段全长与当前段部分弧长之和，不计段间空隙。
     */
    arcLength(t?: number): number;
    /**
     * 按实际弧长定位曲线点，跳过零长段。
     * @param distance 距路径起点的目标弧长；非正值返回起点，超出总长返回终点，NaN 抛出 `RangeError`。
     * @returns 对应累计距离处的曲线点。
     */
    sampleByDistance(distance: number): P;
    /**
     * 遍历全部子段，查找离查询点最近的位置及全局参数。
     * @param point 查询点。
     * @returns 包含最近点全局参数与最近点坐标的对象；空路径返回参数 0 和零向量。
     */
    private nearest;
    /**
     * 遍历全部子段，返回最近点的全局参数。
     * @param point 查询点。
     * @returns 最近点对应的整条路径归一化参数。
     */
    closestParameter(point: P): number;
    /**
     * 遍历全部子段，返回最近点。
     * @param point 查询点。
     * @returns 路径上离 `point` 最近的点。
     */
    closestPoint(point: P): P;
}
/** 二维三次 Bézier，依次传入四个控制点或其数组。 */
export declare class Bezier2 extends Bezier<Vector2> {
    /**
     * 将坐标转换为二维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @returns 由 `x`、`y` 构造的二维向量。
     */
    protected vector(x: number, y: number): Vector2;
}
/** 三维三次 Bézier，依次传入四个控制点或其数组。 */
export declare class Bezier3 extends Bezier<Vector3> {
    /**
     * 将坐标转换为三维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 竖坐标。
     * @returns 由 `x`、`y`、`z` 构造的三维向量。
     */
    protected vector(x: number, y: number, z: number): Vector3;
}
/** 二维二次 Bézier，依次传入三个控制点或其数组。 */
export declare class QuadraticBezier2 extends QuadraticBezier<Vector2> {
    /**
     * 将坐标转换为二维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @returns 由 `x`、`y` 构造的二维向量。
     */
    protected vector(x: number, y: number): Vector2;
}
/** 三维二次 Bézier，依次传入三个控制点或其数组。 */
export declare class QuadraticBezier3 extends QuadraticBezier<Vector3> {
    /**
     * 将坐标转换为三维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 竖坐标。
     * @returns 由 `x`、`y`、`z` 构造的三维向量。
     */
    protected vector(x: number, y: number, z: number): Vector3;
}
/** 二维均匀 Catmull-Rom 样条，支持闭合。 */
export declare class CatmullRomSpline2 extends CatmullRom<Vector2> {
    /**
     * 将坐标转换为二维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @returns 由 `x`、`y` 构造的二维向量。
     */
    protected vector(x: number, y: number): Vector2;
}
/** 三维均匀 Catmull-Rom 样条，支持闭合。 */
export declare class CatmullRomSpline3 extends CatmullRom<Vector3> {
    /**
     * 将坐标转换为三维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 竖坐标。
     * @returns 由 `x`、`y`、`z` 构造的三维向量。
     */
    protected vector(x: number, y: number, z: number): Vector3;
}
/** 二维分段三次 Hermite 样条。 */
export declare class HermiteSpline2 extends Hermite<Vector2> {
    /**
     * 将坐标转换为二维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @returns 由 `x`、`y` 构造的二维向量。
     */
    protected vector(x: number, y: number): Vector2;
}
/** 三维分段三次 Hermite 样条。 */
export declare class HermiteSpline3 extends Hermite<Vector3> {
    /**
     * 将坐标转换为三维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 竖坐标。
     * @returns 由 `x`、`y`、`z` 构造的三维向量。
     */
    protected vector(x: number, y: number, z: number): Vector3;
}
/** 二维 B 样条，默认次数不超过三次。 */
export declare class BSpline2 extends BSpline<Vector2> {
    /**
     * 将坐标转换为二维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @returns 由 `x`、`y` 构造的二维向量。
     */
    protected vector(x: number, y: number): Vector2;
}
/** 三维 B 样条，默认次数不超过三次。 */
export declare class BSpline3 extends BSpline<Vector3> {
    /**
     * 将坐标转换为三维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 竖坐标。
     * @returns 由 `x`、`y`、`z` 构造的三维向量。
     */
    protected vector(x: number, y: number, z: number): Vector3;
}
/** 拼接二维曲线路径。 */
export declare class SplinePath2 extends Path<Vector2> {
    /**
     * 返回二维零向量。
     * @returns 分量全为零的二维向量。
     */
    protected zero(): Vector2;
}
/** 拼接三维曲线路径。 */
export declare class SplinePath3 extends Path<Vector3> {
    /**
     * 返回三维零向量。
     * @returns 分量全为零的三维向量。
     */
    protected zero(): Vector3;
}
