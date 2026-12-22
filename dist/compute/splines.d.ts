import { Vector2 } from '../vector2.js';
import { Vector3 } from '../vector3.js';
/** 样条编译选项。 */
export interface SplineCompileOptions {
    /** 归一化参数上的弧长表区间数，默认 512；须为 1 至 1048576 的整数，各分段至少分配一个区间。 */
    arcLengthSamples?: number;
}
/** 样条运算使用的二维或三维向量。 */
type Point = Vector2 | Vector3;
/** 三维坐标元组 `[x, y, z]`。 */
type XYZ = [number, number, number];
/** 单精度或双精度浮点数组。 */
type Floats = Float32Array | Float64Array;
/** 批量查询的输入参数或距离数组。 */
type Parameters = Floats | readonly number[];
/** 待编译的单个多项式区间描述。 */
interface Source {
    /** 区间在整条曲线上的起始归一化参数。 */
    start: number;
    /** 区间在整条曲线上的结束归一化参数。 */
    end: number;
    /** 当前区间的多项式次数。 */
    degree: number;
    /**
     * 计算区间局部参数处的指定阶导数。
     * @param u 区间内归一化参数，范围为 [0, 1]。
     * @param order 导数阶数；0 为位置，1 为速度，更高阶依次递增。
     * @returns 当前参数处的 `[x, y, z]` 导数向量。
     */
    at(u: number, order: number): XYZ;
}
/** 自定义曲线段返回的最小向量结构。 */
interface DelegatedPoint {
    /** 横坐标。 */
    readonly x: number;
    /** 纵坐标。 */
    readonly y: number;
    /** 竖坐标；二维曲线可省略。 */
    readonly z?: number;
}
/**
 * 编译快照委托给自定义 SplineCurve 段的求值接口。
 * 与公开 SplineCurve 的求值子集结构兼容，不复制其内部状态。
 */
interface CustomCurve {
    /** 取归一化参数处的点。 */
    evaluate(t: number): DelegatedPoint;
    /** 取归一化参数处的单位切向量。 */
    tangent(t: number): DelegatedPoint;
    /** 取归一化参数处的单位法向量。 */
    normal(t: number): DelegatedPoint;
    /** 取归一化参数处的曲率。 */
    curvature(t: number): number;
    /** 取曲线总弧长。 */
    length(): number;
    /** 取起点至指定参数的弧长。 */
    arcLength(t: number): number;
    /** 沿累计距离取点。 */
    sampleByDistance(distance: number): DelegatedPoint;
}
/** 路径展平时自定义段的编译输入：覆盖全局归一化参数区间并委托原始曲线。 */
interface CustomInput {
    /** 区间在整条曲线上的起始归一化参数。 */
    readonly start: number;
    /** 区间在整条曲线上的结束归一化参数。 */
    readonly end: number;
    /** 被委托的自定义曲线段。 */
    readonly curve: CustomCurve;
}
/** 编译输入：内置多项式源区间或自定义段委托。 */
type CompiledInput = Source | CustomInput;
/**
 * 固定的二维或三维样条快照。通过 curve.compile() 或 SplinePath.compile() 创建；修改内置曲线后须重新编译。
 * 内置样条被展开为多项式与弧长表；路径中的自定义 SplineCurve 段按全局参数区间委托原对象求值，不复制其内部状态。
 */
export declare class CompiledSpline<P extends Point = Point> {
    /** 曲线维度：二维为 2，三维为 3。 */
    readonly dimension: 2 | 3;
    /** 编译时请求的归一化参数弧长表区间数，默认 512。 */
    readonly arcLengthSamples: number;
    /** 编译快照包含的非零参数区间数量；每个自定义段计为一个区间。 */
    readonly segmentCount: number;
    /** 整条曲线的预计算总弧长，不计不连续区间之间的空隙。 */
    readonly totalLength: number;
    /**
     * 由内置样条提供的归一化区间与局部导数，或路径展平后的自定义段委托构造编译快照。
     * @internal
     * @param zero 与曲线同维度的零向量，用于判定曲线维度。
     * @param spans 按参数顺序提供非零参数区间（多项式源或自定义段委托）的可迭代对象；构造时会立即遍历一次，不会留存。
     * @param options 弧长表编译选项；默认使用 512 个采样区间。
     */
    constructor(zero: P, spans: Iterable<CompiledInput>, options?: SplineCompileOptions);
    /**
     * 执行单次查询并将结果包装为对应维度的向量。
     * @param op 查询操作类型。
     * @param x 归一化参数或累计弧长，取决于 `op`。
     * @returns 查询得到的二维或三维向量。
     */
    private vector;
    /**
     * 按归一化参数取点。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 参数对应的曲线点。
     */
    evaluate(t: number): P;
    /**
     * 取归一化参数处的单位切向量，驻点处返回零向量。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 单位切向量；驻点为零向量。
     */
    tangent(t: number): P;
    /**
     * 取归一化参数处的法向量：二维为左法线，三维为主法线。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 单位法向量；驻点为零向量。
     */
    normal(t: number): P;
    /**
     * 取归一化参数处的非负曲率。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 曲率大小；驻点处约定为零。
     */
    curvature(t: number): number;
    /**
     * 获取编译时预计算的总弧长。
     * @returns 整条曲线的总弧长。
     */
    length(): number;
    /**
     * 查表并计算从起点到参数 `t` 的累计弧长。
     * @param t 归一化终点参数，默认为 1；非正值取 0，大于等于 1 时返回总弧长，NaN 抛出 `RangeError`。
     * @returns 从起点到 `t` 的弧长。
     */
    arcLength(t?: number): number;
    /**
     * 按累计距离查表取点，越界时取对应端点。
     * @param distance 距起点的目标累计弧长；非正值返回起点，超过总长返回终点，NaN 抛出 `RangeError`。
     * @returns 对应累计距离处的曲线点。
     */
    sampleByDistance(distance: number): P;
}
/**
 * 连续批量查询。输入为一维参数/距离；输出为交错 xy、xyz 或每点一个曲率。
 * 未指定输出时，Float32Array 输入返回 Float32Array，其他输入返回 Float64Array。允许重叠视图。
 * 只有 CPU/SIMD 路径：内置多项式样条在满足调度条件时使用 SIMD，其余情况与含自定义 `SplineCurve` 段的快照走 CPU。
 */
export declare class SplineBatch {
    /**
     * 按归一化参数批量求值，每个参数输出一个二维或三维点。
     * @param curve 已编译的样条快照。
     * @param ts 归一化参数序列，元素不能为 NaN；输出按 `xy` 或 `xyz` 交错排列。
     * @param out 可选的输出浮点数组；省略时自动分配，传入时长度须为 `ts.length * curve.dimension`。
     * @returns 包含交错点坐标的浮点数组。
     */
    static evaluate(curve: CompiledSpline, ts: Parameters, out?: Floats): Floats;
    /**
     * 批量计算单位切向量，驻点处输出零向量。
     * @param curve 已编译的样条快照。
     * @param ts 归一化参数序列，元素不能为 NaN；输出按 `xy` 或 `xyz` 交错排列。
     * @param out 可选的输出浮点数组；省略时自动分配，传入时长度须为 `ts.length * curve.dimension`。
     * @returns 包含交错单位切向量的浮点数组。
     */
    static tangent(curve: CompiledSpline, ts: Parameters, out?: Floats): Floats;
    /**
     * 批量计算法向量：二维输出左法线，三维输出主法线。
     * @param curve 已编译的样条快照。
     * @param ts 归一化参数序列，元素不能为 NaN；输出按 `xy` 或 `xyz` 交错排列。
     * @param out 可选的输出浮点数组；省略时自动分配，传入时长度须为 `ts.length * curve.dimension`。
     * @returns 包含交错单位法向量的浮点数组。
     */
    static normal(curve: CompiledSpline, ts: Parameters, out?: Floats): Floats;
    /**
     * 批量计算非负曲率，每个参数输出一个曲率值。
     * @param curve 已编译的样条快照。
     * @param ts 归一化参数序列，元素不能为 NaN。
     * @param out 可选的输出浮点数组；省略时自动分配，传入时长度须为 `ts.length`。
     * @returns 每个参数对应一个曲率值的浮点数组。
     */
    static curvature(curve: CompiledSpline, ts: Parameters, out?: Floats): Floats;
    /**
     * 按实际累计距离批量查表取点，越界距离取对应端点。
     * @param curve 已编译的样条快照。
     * @param distances 累计弧长序列，元素不能为 NaN；输出按 `xy` 或 `xyz` 交错排列。
     * @param out 可选的输出浮点数组；省略时自动分配，传入时长度须为 `distances.length * curve.dimension`。
     * @returns 包含交错点坐标的浮点数组。
     */
    static sampleByDistance(curve: CompiledSpline, distances: Parameters, out?: Floats): Floats;
}
export {};
