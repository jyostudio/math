import type { WithResult } from "./internal/overload.js";
import { BoundingBox } from "./bounding-box.js";
import BoundingFrustum from "./bounding-frustum.js";
import { BoundingSphere } from "./bounding-sphere.js";
import { Matrix } from "./matrix.js";
import PlaneIntersectionType from "./plane-intersection-type.js";
import { Quaternion } from "./quaternion.js";
import { Vector3 } from "./vector3.js";
import { Vector4 } from "./vector4.js";
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 定义一个平面。
 * @class
 */
export declare class Plane {
    #private;
    /**
     * 安全归一化平面系数；法线退化、非有限或距离无法表示时保持输出不变。
     * @param value 待归一化的平面，只读不修改。
     * @param result 接收归一化结果的平面，成功时会被原地写入。
     * @param epsilon 法线长度的最小阈值，默认 0；长度必须严格大于该值。
     * @returns 归一化成功返回 true；法线长度不大于 `epsilon`、非有限或 `d / length` 无法表示时返回 false 且不修改 `result`。
     */
    static tryNormalize(value: Plane, result: Plane, epsilon?: number): boolean;
    /**
     * 原地安全归一化当前平面。
     * @param epsilon 法线长度的最小阈值，默认 0；长度必须严格大于该值。
     * @returns 归一化成功返回 true 并原地更新 `normal` 与 `d`；失败返回 false 且保持原值不变。
     */
    tryNormalize(epsilon?: number): boolean;
    /**
     * 获取 Plane 的法线矢量。
     * @returns 当前法线 Vector3 的引用。
     */
    get normal(): Vector3;
    /**
     * 设置 Plane 的法线矢量。
     * @param value 新的法线矢量，直接保存引用而不复制。
     */
    set normal(value: Vector3);
    /**
     * 获取 Plane 从原点位置起沿法线方向的距离。
     * @returns 平面方程 n·p + d = 0 中的常数项 d。
     */
    get d(): number;
    /**
     * 设置 Plane 从原点位置起沿法线方向的距离。
     * @param value 新的距离常数 d。
     */
    set d(value: number);
    /**
     * 结构化构造函数。
     * @returns 一个新的空 Plane 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): Plane;
    /**
     * 新建一个空的 Plane 实例。
     */
    constructor();
    /**
     * 新建 Plane 实例。
     * @param a 定义 Plane 的法线 x 分量。
     * @param b 定义 Plane 的法线 y 分量。
     * @param c 定义 Plane 的法线 z 分量。
     * @param d Plane 从原点位置起沿法线方向的距离。
     */
    constructor(a: number, b: number, c: number, d: number);
    /**
     * 新建 Plane 实例。
     * @param normal Plane 的法线矢量。
     * @param d Plane 从原点位置起沿法线方向的距离。
     */
    constructor(normal: Vector3, d: number);
    /**
     * 新建 Plane 实例。
     * @param point1 一个定义 Plane 的三角形点。
     * @param point2 一个定义 Plane 的三角形点。
     * @param point3 一个定义 Plane 的三角形点。
     */
    constructor(point1: Vector3, point2: Vector3, point3: Vector3);
    /**
     * 新建 Plane 实例。
     * @param value 带有 X、Y 和 Z 分量（定义 Plane 的法线）的 Vector4。W 分量定义 Plane 从原点位置起沿法线方向的距离。
     */
    constructor(value: Vector4);
    /**
     * 构造重载分派器，支持四数值、法线与距离、三点、Vector4 四种构造方式。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 按法线矢量、距离的顺序迭代平面数据。
     * @returns 依次产出 normal 与 d 的迭代器。
     */
    [Symbol.iterator](): IterableIterator<Vector3 | number>;
    /**
     * 更改 Plane 的 Normal 矢量系数以使其成为单位长度，并按相同比例缩放距离。
     * 省略 `result` 时返回新平面；传入 `result` 时原地写入并返回 `void`。
     * @param value 要归一化的 Plane。
     * @param result [OutAttribute] 接收归一化结果的现有 Plane，会被原地写入。
     * @returns 省略 `result` 时返回归一化后的新 Plane；提供 `result` 时返回 `void`。
     */
    static normalize: WithResult<[value: Plane], Plane>;
    /**
     * 通过 Matrix 变换已归一化的 Plane。
     * @param plane 要变换的已归一化 Plane。该 Plane 必须已完成归一化，使 Normal 矢量为单位长度。
     * @param matrix 要应用到 Plane 的变换 Matrix。
     * @returns 变换后的新 Plane 实例。
     */
    static transform(plane: Plane, matrix: Matrix): Plane;
    /**
     * 通过 Matrix 变换已归一化的 Plane，并将结果写入现有平面。
     * @param plane 要变换的已归一化 Plane。该 Plane 必须已完成归一化，使 Normal 矢量为单位长度。
     * @param matrix 要应用到 Plane 的变换 Matrix。
     * @param result [OutAttribute] 接收变换结果的现有 Plane，会被原地写入。
     */
    static transform(plane: Plane, matrix: Matrix, result: Plane): void;
    /**
     * 通过 Quaternion 旋转变换已归一化的 Plane。
     * @param plane 要变换的已归一化 Plane。该 Plane 必须已完成归一化，使 Normal 矢量为单位长度。
     * @param rotation 要应用到 Plane 的 Quaternion 旋转。
     * @returns 变换后的新 Plane 实例。
     */
    static transform(plane: Plane, rotation: Quaternion): Plane;
    /**
     * 通过 Quaternion 旋转变换已归一化的 Plane，并将结果写入现有平面。
     * @param plane 要变换的已归一化 Plane。该 Plane 必须已完成归一化，使 Normal 矢量为单位长度。
     * @param rotation 要应用到 Plane 的 Quaternion 旋转。
     * @param result [OutAttribute] 接收旋转结果的现有 Plane，会被原地写入。
     */
    static transform(plane: Plane, rotation: Quaternion, result: Plane): void;
    /**
     * 确定指定的 Plane 是否等于当前 Plane。
     * @param other 用于与当前 Plane 比较的 Plane。
     * @returns 两个 Plane 是否相等。
     */
    ["=="](other: Plane): boolean;
    /**
     * 确定指定的 Plane 是否不等于当前 Plane。
     * @param other 用于与当前 Plane 比较的 Plane。
     * @returns 两个 Plane 是否不相等。
     */
    ["!="](other: Plane): boolean;
    /**
     * 计算指定的 Vector4 和此 Plane 的点积。
     * @param value 要乘以此 Plane 的 Vector4。
     * @returns 点积。
     */
    dot(value: Vector4): number;
    /**
     * 返回指定的 Vector3 和此 Plane 的 Normal 矢量的点积加上 Plane 的距离 (D) 值。
     * @param value 要乘以的 Vector3。
     * @returns 点积加上 Plane 的距离 (D) 值。
     */
    dotCoordinate(value: Vector3): number;
    /**
     * 返回指定的 Vector3 和此 Plane 的 Normal 矢量的点积。
     * @param value 要乘以的 Vector3。
     * @returns 点积。
     */
    dotNormal(value: Vector3): number;
    /**
     * 确定指定的 Plane 是否等于当前 Plane。
     * @param other 用于与当前 Plane 比较的 Plane。
     * @returns 法线与距离 d 是否均相等。
     */
    equals(other: Plane): boolean;
    /**
     * 检查当前 Plane 是否与指定的 BoundingBox 相交。
     * @param box 用于相交测试的 BoundingBox。
     * @returns 指示 BoundingBox 位于平面前方、后方还是与平面相交的枚举值。
     */
    intersects(box: BoundingBox): PlaneIntersectionType;
    /**
     * 检查当前 Plane 是否与指定的 BoundingFrustum 相交。
     * @param frustum 用于相交检查的 BoundingFrustum。
     * @returns 指示 BoundingFrustum 位于平面前方、后方还是与平面相交的枚举值。
     */
    intersects(frustum: BoundingFrustum): PlaneIntersectionType;
    /**
     * 检查当前 Plane 是否与指定的 BoundingSphere 相交。
     * @param sphere 用于相交检查的 BoundingSphere。
     * @returns 指示 BoundingSphere 位于平面前方、后方还是与平面相交的枚举值。
     */
    intersects(sphere: BoundingSphere): PlaneIntersectionType;
    /**
     * 检查当前 Plane 是否与指定的点相交。
     * @param vec3 用于相交检查的点。
     * @returns `distance > 0` 时为前方，`distance < 0` 时为后方，等于 0 时为相交。
     */
    intersects(vec3: Vector3): PlaneIntersectionType;
    /**
     * 更改该 Plane 的 Normal 矢量系数以使其成为单位长度，并按相同比例缩放距离 d。
     */
    normalize(): void;
    /**
     * 返回当前 Plane 的字符串表示。
     * @returns 当前 Plane 的 JSON 字符串表示。
     */
    toString(): string;
    /**
     * 返回当前 Plane 的 JSON 表示形式。
     * @returns 包含 normal 和 d 字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    toJSON(): object;
}
export default Plane;
