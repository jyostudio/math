import List from "@jyostudio/list";
import { BoundingBox } from "./bounding-box.js";
import { BoundingSphere } from "./bounding-sphere.js";
import ContainmentType from "./containment-type.js";
import { Matrix } from "./matrix.js";
import { Plane } from "./plane.js";
import PlaneIntersectionType from "./plane-intersection-type.js";
import Ray from "./ray.js";
import type { ProjectionOptions } from "./projection.js";
import { Vector3 } from "./vector3.js";
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 定义视锥并帮助确定图形是否与之相交。
 * @class
 */
export default class BoundingFrustum {
    #private;
    /**
     * 是否为无有限远裁剪面的视锥。
     * @returns 远裁剪面为无限远时返回 true，否则返回 false。
     */
    get infiniteFar(): boolean;
    /**
     * 从视图投影矩阵提取裁剪面。深度范围、逆 Z 需要与投影一致。
     * @param matrix 视图矩阵与投影矩阵的组合矩阵。
     * @param options 投影约定；未指定时按右手系、深度范围 [0, 1]、非逆 Z 处理。
     * @returns 根据该矩阵提取出平面与角点的新 BoundingFrustum 实例。
     */
    static fromMatrix(matrix: Matrix, options?: ProjectionOptions): BoundingFrustum;
    /**
     * 指定 BoundingFrustum 中的角点总数 (8)。
     * @returns 角点总数，恒为 8。
     */
    static get cornerCount(): number;
    /**
     * 获取描述此边界视锥的 Matrix。
     * @returns 当前视图投影组合矩阵的引用。
     */
    get matrix(): Matrix;
    /**
     * 设置描述此边界视锥的 Matrix，并立即重新计算裁剪面与角点。
     * @param value 新的视图投影组合矩阵。
     */
    set matrix(value: Matrix);
    /**
     * 获取 BoundingFrustum 的近处平面。
     * @returns 近裁剪面的 Plane 对象。
     */
    get near(): Plane;
    /**
     * 获取 BoundingFrustum 的远处平面。
     * @returns 远裁剪面的 Plane 对象。
     */
    get far(): Plane;
    /**
     * 获取 BoundingFrustum 的左侧平面。
     * @returns 左侧裁剪面的 Plane 对象。
     */
    get left(): Plane;
    /**
     * 获取 BoundingFrustum 的右侧平面。
     * @returns 右侧裁剪面的 Plane 对象。
     */
    get right(): Plane;
    /**
     * 获取 BoundingFrustum 的顶部平面。
     * @returns 顶部裁剪面的 Plane 对象。
     */
    get top(): Plane;
    /**
     * 获取 BoundingFrustum 的底部平面。
     * @returns 底部裁剪面的 Plane 对象。
     */
    get bottom(): Plane;
    /**
     * 新建 BoundingFrustum 实例。
     * @param value 通常用于视图 × 投影矩阵的组合矩阵。
     */
    constructor(value: Matrix);
    /**
     * 使用指定投影约定新建 BoundingFrustum 实例，以正确提取不同深度范围或逆 Z 投影的裁剪面。
     * @param value 视图矩阵与投影矩阵的组合矩阵。
     * @param options 投影约定，必须为对象，需与生成 `value` 的投影参数一致。
     */
    constructor(value: Matrix, options: ProjectionOptions);
    /**
     * 构造重载分派器，支持仅传矩阵，或传矩阵加投影约定对象两种方式。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 迭代当前视锥所基于的视图投影矩阵。
     * @returns 仅产出当前 matrix 的迭代器。
     */
    [Symbol.iterator](): IterableIterator<Matrix>;
    /**
     * 确定指定的 BoundingFrustum 是否等于当前 BoundingFrustum。
     * @param other 用于与当前 BoundingFrustum 比较的 BoundingFrustum。
     * @returns 两个 BoundingFrustum 是否相等。
     */
    ["=="](other: BoundingFrustum): boolean;
    /**
     * 确定指定的 BoundingFrustum 是否不等于当前 BoundingFrustum。
     * @param other 用于与当前 BoundingFrustum 比较的 BoundingFrustum。
     * @returns 两个 BoundingFrustum 是否不相等。
     */
    ["!="](other: BoundingFrustum): boolean;
    /**
     * 检查当前 BoundingFrustum 中是否包含指定的 BoundingBox。
     * @param box 根据当前 BoundingFrustum 检查的 BoundingBox。
     * @returns 测试包含的结果。
     */
    contains(box: BoundingBox): ContainmentType;
    /**
     * 检查当前 BoundingFrustum 中是否包含指定的 BoundingFrustum。
     * @param frustum 根据当前 BoundingFrustum 检查的 BoundingFrustum。
     * @returns 测试包含的结果。
     */
    contains(frustum: BoundingFrustum): ContainmentType;
    /**
     * 检查当前 BoundingFrustum 中是否包含指定的 BoundingSphere。
     * @param sphere 根据当前 BoundingFrustum 检查的 BoundingSphere。
     * @returns 测试包含的结果。
     */
    contains(sphere: BoundingSphere): ContainmentType;
    /**
     * 检查当前 BoundingFrustum 中是否包含指定的点。
     * @param point 根据当前 BoundingFrustum 检查的点。
     * @returns 测试包含的结果。
     */
    contains(point: Vector3): ContainmentType;
    /**
     * 确定指定的 BoundingFrustum 是否等于当前 BoundingFrustum。
     * @param other 用于与当前 BoundingFrustum 比较的 BoundingFrustum。
     * @returns 投影约定（逆 Z、对称深度）与矩阵是否均相等。
     */
    equals(other: BoundingFrustum): boolean;
    /**
     * 获取组成 BoundingFrustum 角点的数据点数组。
     * @returns 包含 8 个角点副本的新 List；无限远视锥没有有限角点，会抛出 `RangeError`。
     */
    getCorners(): List<Vector3>;
    /**
     * 获取组成 BoundingFrustum 角点的数据点数组，并写入提供的列表。
     * @param corners 至少具备 8 个 Vector3 数据点的现有数组；前 8 个元素会被原地写入角点坐标，缺失元素时自动补建 Vector3。
     */
    getCorners(corners: List<Vector3>): void;
    /**
     * 检查当前 BoundingFrustum 是否与指定的 Plane 相交。
     * @param plane 用于相交检查的 Plane。
     * @returns 指示视锥位于平面前方、后方还是与平面相交的枚举值。
     */
    intersects(plane: Plane): PlaneIntersectionType;
    /**
     * 检查当前 BoundingFrustum 是否与指定的 BoundingBox 相交。
     * @param box 用于相交检查的 BoundingBox。
     * @returns 是否相交。
     */
    intersects(box: BoundingBox): boolean;
    /**
     * 检查当前 BoundingFrustum 是否与指定的 BoundingFrustum 相交。
     * @param frustum 用于相交检查的 BoundingFrustum。
     * @returns 是否相交。
     */
    intersects(frustum: BoundingFrustum): boolean;
    /**
     * 检查当前 BoundingFrustum 是否与指定的 BoundingSphere 相交。
     * @param sphere 用于相交检查的 BoundingSphere。
     * @returns 是否相交。
     */
    intersects(sphere: BoundingSphere): boolean;
    /**
     * 检查当前 BoundingFrustum 是否与指定的 Ray 相交。
     * @param ray 用于相交检查的 Ray。
     * @returns 如果相交则返回长度，否则为 null。
     */
    intersects(ray: Ray): number | null;
    /**
     * 返回当前 BoundingFrustum 的字符串表示。
     * @returns 当前 BoundingFrustum 的 JSON 字符串表示。
     */
    toString(): string;
    /**
     * 返回当前 BoundingFrustum 的 JSON 表示形式。
     * @returns 包含六个裁剪面字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    toJSON(): object;
}
export {};
