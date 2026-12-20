import { BoundingBox } from "./bounding-box.js";
import BoundingFrustum from "./bounding-frustum.js";
import { BoundingSphere } from "./bounding-sphere.js";
import { Plane } from "./plane.js";
import { Vector3 } from "./vector3.js";
import type { Vector2 } from "./vector2.js";
import type { Matrix } from "./matrix.js";
import type { Viewport } from "./viewport.js";
/** 射线与几何体求交后的命中信息。 */
export interface RayIntersection {
    /** 起点到交点的世界空间距离。 */
    distance: number;
    /** `position + direction * t` 中的系数。 */
    t: number;
    /** 世界空间中的交点坐标。 */
    point: Vector3;
}
/** 射线可检测的目标几何体类型。 */
type Target = BoundingBox | BoundingSphere | BoundingFrustum | Plane;
export type { Target as RayTarget };
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 定义一条射线。
 * @class
 */
export default class Ray {
    #private;
    /**
     * 获取 Ray 的方向。
     * @returns 当前的方向向量，不要求为单位向量。
     */
    get direction(): Vector3;
    /**
     * 设置 Ray 的方向。
     * @param value 新的方向向量，直接保存其引用而不复制，不要求为单位向量。
     */
    set direction(value: Vector3);
    /**
     * 获取 Ray 的起点。
     * @returns 当前的起点向量。
     */
    get position(): Vector3;
    /**
     * 设置 Ray 的起点。
     * @param value 新的起点向量，直接保存其引用而不复制。
     */
    set position(value: Vector3);
    /**
     * 新建一个空的 Ray 实例，起点和方向均为零向量。
     */
    constructor();
    /**
     * 新建 Ray 实例。
     * @param position Ray 的起始点。
     * @param direction 描述 Ray 方向的矢量。相交距离不随其长度变化。
     */
    constructor(position: Vector3, direction: Vector3);
    /**
     * 结构化构造函数。
     * @returns Ray 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): Ray;
    /**
     * 编译重载构造函数并将本次构造参数分发给匹配的重载。
     * @param params 按重载签名接收的实参列表：无参时使用零向量，或依次为起点与方向。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 依次迭代射线的起点与方向。
     * @returns 依次产出起点与方向的迭代器。
     */
    [Symbol.iterator](): IterableIterator<Vector3>;
    /**
     * 从视口的近裁剪面向远处发出射线。
     * @param point 屏幕空间坐标点。
     * @param viewport 定义屏幕坐标映射的视口。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @returns 由视口计算得到、从近裁剪面发出的射线。
     */
    static fromScreenPoint(point: Vector2, viewport: Viewport, view: Matrix, projection: Matrix): Ray;
    /**
     * 从归一化视口坐标创建射线，左上角为 (0,0)。
     * @param point 归一化视口坐标，左上角为 `(0, 0)`。
     * @param viewport 定义视口坐标映射的视口。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @returns 由视口计算得到的射线。
     */
    static fromViewportPoint(point: Vector2, viewport: Viewport, view: Matrix, projection: Matrix): Ray;
    /**
     * 按射线参数（非距离）计算点。
     * @param t 射线参数，与方向向量长度成比例；方向归一化时才等于世界距离。
     * @param result 接收结果的输出向量，默认新建 `Vector3`；会被写入并返回。
     * @returns 点 `position + direction * t`。
     */
    at(t: number, result?: Vector3): Vector3;
    /**
     * 成功时一次性写入距离、射线参数和命中点；失败不修改 result。
     * @param target 待求交的目标几何体：包围盒、包围球、包围视锥或平面。
     * @param result 接收命中信息的对象；成功时写入 `distance`、`t` 并改写其 `point`。
     * @returns 相交时返回 `true`；不相交时返回 `false` 且不修改 `result`。
     */
    tryIntersect(target: Target, result: RayIntersection): boolean;
    /**
     * 确定指定的 Ray 是否等于当前 Ray。
     * @param other 用于与当前 Ray 比较的 Ray。
     * @returns 是否相等。
     */
    ["=="](other: Ray): boolean;
    /**
     * 确定指定的 Ray 是否不等于当前 Ray。
     * @param other 用于与当前 Ray 比较的 Ray。
     * @returns 是否不相等。
     */
    ["!="](other: Ray): boolean;
    /**
     * 检查 Ray 是否与指定的 BoundingBox 相交。
     * @param box 要检查与 Ray 是否相交的 BoundingBox。
     * @returns 如果相交则返回长度，否则为 null。
     */
    intersects(box: BoundingBox): number | null;
    /**
     * 检查 Ray 是否与指定的 BoundingFrustum 相交。
     * @param frustum 检查与 Ray 之间交集的 BoundingFrustum。
     * @returns 如果相交则返回长度，否则为 null。
     */
    intersects(frustum: BoundingFrustum): number | null;
    /**
     * 检查 Ray 是否与指定的 BoundingSphere 相交。
     * @param sphere 检查与 Ray 的相交性的 BoundingSphere。
     * @returns 如果相交则返回长度，否则为 null。
     */
    intersects(sphere: BoundingSphere): number | null;
    /**
     * 确定该 Ray 是否与指定的 Plane 相交。
     * @param plane 用于计算与该 Ray 交集的 Plane。
     * @returns 如果相交则返回长度，否则为 null。
     */
    intersects(plane: Plane): number | null;
    /**
     * 检查 Ray 是否与指定的目标几何体相交。
     * @param target 要检查与 Ray 是否相交的目标几何体。
     * @returns 如果相交则返回长度，否则为 null。
     */
    intersects(target: Target): number | null;
    /**
     * 确定指定的 Ray 是否等于当前 Ray。
     * @param other 用于与当前 Ray 比较的 Ray。
     * @returns 是否相等。
     */
    equals(other: Ray): boolean;
    /**
     * 返回呈现当前 Ray 的 String。
     * @returns 呈现当前 Ray 的 String。
     */
    toString(): string;
    /**
     * 返回当前 Ray 的 JSON 表示形式。
     * @returns 当前 Ray 的 JSON 表示形式。
     */
    toJSON(): {
        /** 射线起点。 */
        position: Vector3 | null;
        /** 射线方向。 */
        direction: Vector3 | null;
    };
}
