import type { Point2, Point3 } from './spatial/common.js';
/** 同时提供绝对和相对误差的容差策略。 */
export declare class Tolerance {
    /** 绝对误差的固定下限，使用与输入相同的尺度单位。 */
    readonly absolute: number;
    /** 相对于问题尺度的误差比例系数。 */
    readonly relative: number;
    /**
     * 创建同时支持绝对与相对误差的容差策略。
     * @param absolute 非负有限绝对误差下限，默认 `1e-12`。
     * @param relative 非负有限相对误差系数，默认 `1e-12`。
     * @throws {RangeError} 当任一参数不是有限非负数时抛出。
     */
    constructor(absolute?: number, relative?: number);
    /**
     * 计算在给定尺度下允许的最大误差。
     * @param scale 参与比较的数值尺度，默认 1。
     * @returns `max(absolute, relative × |scale|)`。
     */
    limit(scale?: number): number;
    /**
     * 按较大的绝对值定标判断两个数是否在容差内相等。相同无穷值相等，NaN 与任何值均不相等。
     * @param a 第一个待比较的数值。
     * @param b 第二个待比较的数值。
     * @param scale 相对误差参照尺度，默认取 `|a|` 与 `|b|` 的较大值。
     * @returns 若两数在给定容差内相等则为 `true`。
     */
    equals(a: number, b: number, scale?: number): boolean;
    /**
     * 判断数值是否在零的容差范围内。默认只用绝对误差；可传入问题尺度以启用相对误差。
     * @param value 待判断的数值。
     * @param scale 相对误差参照尺度，默认 0。
     * @returns 若 `value` 与 0 在容差内相等则为 `true`。
     */
    zero(value: number, scale?: number): boolean;
    /**
     * 判断 `a` 是否明确小于 `b`，容差内的相等不视为小于。
     * @param a 左侧数值。
     * @param b 右侧数值。
     * @param scale 可选相对误差参照尺度；省略时取两数绝对值的较大值。
     * @returns 若 `a < b` 且二者不相等则为 `true`。
     */
    less(a: number, b: number, scale?: number): boolean;
    /**
     * 判断 `a` 是否明确大于 `b`，容差内的相等不视为大于。
     * @param a 左侧数值。
     * @param b 右侧数值。
     * @param scale 可选相对误差参照尺度；省略时取两数绝对值的较大值。
     * @returns 若 `a > b` 且二者不相等则为 `true`。
     */
    greater(a: number, b: number, scale?: number): boolean;
    /**
     * 在容差意义下比较两个数。
     * @param a 左侧数值。
     * @param b 右侧数值。
     * @param scale 可选相对误差参照尺度。
     * @returns 容差内返回 0，否则按数值顺序返回 `-1` 或 `1`。
     * @throws {RangeError} 当任一输入为 NaN 时抛出。
     */
    compare(a: number, b: number, scale?: number): 0 | 1 | -1;
}
/** 有向符号：负、零、正分别表示为 `-1`、`0`、`1`。 */
type Sign = -1 | 0 | 1;
/** 对外导出的几何方向符号类型。 */
export type { Sign as OrientationSign };
/** 自适应精度的常用几何符号谓词。结果为 -1、0、1。 */
export declare class Predicates {
    /**
     * 计算二维有向面积的符号：逆时针为正，顺时针为负，共线为零。
     * @param a 第一个点。
     * @param b 第二个点。
     * @param c 第三个点。
     * @returns 定向符号：`-1` 为顺时针，`0` 为共线，`1` 为逆时针。
     */
    static orient2d(a: Point2, b: Point2, c: Point2): Sign;
    /**
     * 计算右手系三重积 `((b-a)×(c-a))·(d-a)` 的符号。
     * @param a 三角形的第一个顶点。
     * @param b 三角形的第二个顶点。
     * @param c 三角形的第三个顶点。
     * @param d 参与定向的第四个点；位于法向一侧时结果为正。
     * @returns 负、零或正对应的方向符号。
     */
    static orient3d(a: Point3, b: Point3, c: Point3, d: Point3): Sign;
    /**
     * 判断二维或三维共线；三维点须在三个坐标平面上的投影均共线。
     * @param a 第一个点。
     * @param b 第二个点。
     * @param c 第三个点。
     * @returns 三点共线时为 `true`。
     * @throws {TypeError} 当三个点的维度不一致时抛出。
     */
    static collinear(a: Point2 | Point3, b: Point2 | Point3, c: Point2 | Point3): boolean;
    /**
     * 判断四个三维点是否共面，含退化情形。
     * @param a 第一个点。
     * @param b 第二个点。
     * @param c 第三个点。
     * @param d 第四个点。
     * @returns 四点共面时为 `true`。
     */
    static coplanar(a: Point3, b: Point3, c: Point3, d: Point3): boolean;
    /**
     * 闭半空间测试；在平面上的点视作同时位于两侧。
     * @param a 第一个待测试点。
     * @param b 第二个待测试点。
     * @param planeA 定义有向平面的第一个点。
     * @param planeB 定义有向平面的第二个点。
     * @param planeC 定义有向平面的第三个点。
     * @returns 若两点位于同一闭半空间（含平面本身）则为 `true`。
     */
    static sameSide(a: Point3, b: Point3, planeA: Point3, planeB: Point3, planeC: Point3): boolean;
    /**
     * 判断二维点是否在非退化三角形内部或边上。
     * @param point 待测试的点。
     * @param a 三角形的第一个顶点。
     * @param b 三角形的第二个顶点。
     * @param c 三角形的第三个顶点。
     * @returns 点位于三角形内部或边上时为 `true`；退化三角形返回 `false`。
     */
    static pointInTriangle(point: Point2, a: Point2, b: Point2, c: Point2): boolean;
}
