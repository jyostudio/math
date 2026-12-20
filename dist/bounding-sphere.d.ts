import type { WithResult } from "./internal/overload.js";
import List from "@jyostudio/list";
import { BoundingBox } from "./bounding-box.js";
import BoundingFrustum from "./bounding-frustum.js";
import ContainmentType from "./containment-type.js";
import { Matrix } from "./matrix.js";
import { Plane } from "./plane.js";
import PlaneIntersectionType from "./plane-intersection-type.js";
import Ray from "./ray.js";
import { Vector3 } from "./vector3.js";
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 定义一个球体。
 * @class
 */
export declare class BoundingSphere {
    #private;
    /**
     * 获取球体的中心点。
     * @returns 当前球心 Vector3 的引用。
     */
    get center(): Vector3;
    /**
     * 设置球体的中心点。
     * @param value 新的球心，直接保存引用而不复制。
     */
    set center(value: Vector3);
    /**
     * 获取球形半径。
     * @returns 当前球体半径。
     */
    get radius(): number;
    /**
     * 设置球形半径。
     * @param value 新的球体半径。
     */
    set radius(value: number);
    /**
     * 新建一个空的 BoundingSphere 实例。
     */
    constructor();
    /**
     * 新建 BoundingSphere 实例。
     * @param center 创建球形点。
     * @param radius 球形半径。
     */
    constructor(center: Vector3, radius: number);
    /**
     * 结构化构造函数。
     * @returns 一个新的空 BoundingSphere 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): BoundingSphere;
    /**
     * 构造重载分派器，支持无参或由球心与半径构造。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 按球心、半径的顺序迭代球体数据。
     * @returns 依次产出 center 与 radius 的迭代器。
     */
    [Symbol.iterator](): IterableIterator<Vector3 | number>;
    /**
     * 创建可包含一个指定 BoundingBox 的最小 BoundingSphere。
     * @param box 用于创建 BoundingSphere 的 BoundingBox。
     * @returns 包含该包围盒的新 BoundingSphere 实例。
     */
    static createFromBoundingBox(box: BoundingBox): BoundingSphere;
    /**
     * 创建可包含一个指定 BoundingBox 的最小 BoundingSphere，并将结果写入现有实例。
     * @param box 用于创建 BoundingSphere 的 BoundingBox。
     * @param result [OutAttribute] 接收创建结果的 BoundingSphere，会被原地写入。
     */
    static createFromBoundingBox(box: BoundingBox, result: BoundingSphere): void;
    /**
     * 创建可包含一个指定 BoundingFrustum 的最小 BoundingSphere。
     * @param frustum 用于创建 BoundingSphere 的 BoundingFrustum。
     * @returns 包含该视锥所有角点的新 BoundingSphere 实例。
     */
    static createFromFrustum(frustum: BoundingFrustum): BoundingSphere;
    /**
     * 创建一个可包含指定的点列表的 BoundingSphere。
     * @param points BoundingSphere 必须包含的点的列表，不能为空，否则抛出 `Error`。
     * @returns 包含所有给定点的 BoundingSphere 实例。
     */
    static createFromPoints(points: List<Vector3>): BoundingSphere;
    /**
     * 创建包含两个指定 BoundingSphere 实例的 BoundingSphere。
     * 省略 `result` 时返回新实例；传入 `result` 时原地写入并返回 `void`。
     * @param original 要合并的 BoundingSphere。
     * @param additional 要合并的另一个 BoundingSphere。
     * @param result [OutAttribute] 接收合并结果的 BoundingSphere，会被原地写入。
     * @returns 省略 `result` 时返回合并后的新 BoundingSphere 实例；提供 `result` 时返回 `void`。
     */
    static createMerged: WithResult<[original: BoundingSphere, additional: BoundingSphere], BoundingSphere>;
    /**
     * 确定指定的 BoundingSphere 是否等于当前 BoundingSphere。
     * @param other 用于与当前 BoundingSphere 比较的 BoundingSphere。
     * @returns 两个 BoundingSphere 是否相等。
     */
    ["=="](other: BoundingSphere): boolean;
    /**
     * 确定指定的 BoundingSphere 是否不等于当前 BoundingSphere。
     * @param other 用于与当前 BoundingSphere 比较的 BoundingSphere。
     * @returns 两个 BoundingSphere 是否不相等。
     */
    ["!="](other: BoundingSphere): boolean;
    /**
     * 检查当前 BoundingSphere 中是否包含指定的 BoundingBox。
     * @param box 根据当前 BoundingSphere 检查的 BoundingBox。
     * @returns 测试包含结果。
     */
    contains(box: BoundingBox): ContainmentType;
    /**
     * 检查当前 BoundingSphere 中是否包含指定的 BoundingFrustum。
     * @param frustum 根据当前 BoundingSphere 检查的 BoundingFrustum。
     * @returns 测试包含结果。
     */
    contains(frustum: BoundingFrustum): ContainmentType;
    /**
     * 检查当前 BoundingSphere 中是否包含指定的 BoundingSphere。
     * @param sphere 根据当前 BoundingSphere 检查的 BoundingSphere。
     * @returns 测试包含结果。
     */
    contains(sphere: BoundingSphere): ContainmentType;
    /**
     * 检查当前 BoundingSphere 中是否包含指定的点。
     * @param point 根据当前 BoundingSphere 检查的点。
     * @returns 测试包含结果。
     */
    contains(point: Vector3): ContainmentType;
    /**
     * 确定指定的 BoundingSphere 是否等于当前 BoundingSphere。
     * @param other 用于与当前 BoundingSphere 比较的 BoundingSphere。
     * @returns 球心与半径是否均相等。
     */
    equals(other: BoundingSphere): boolean;
    /**
     * 检查当前 BoundingSphere 是否与指定的 Plane 相交。
     * @param plane 用于与当前 BoundingSphere 做相交测试的 Plane。
     * @returns 指示球体位于平面前方、后方还是与平面相交的枚举值。
     */
    intersects(plane: Plane): PlaneIntersectionType;
    /**
     * 检查当前 BoundingSphere 是否与指定的 BoundingBox 相交。
     * @param box 要检查与当前 BoundingSphere 是否相交的 BoundingBox。
     * @returns 是否相交。
     */
    intersects(box: BoundingBox): boolean;
    /**
     * 检查当前 BoundingSphere 是否与指定的 BoundingFrustum 相交。
     * @param frustum 要检查与当前 BoundingSphere 是否相交的 BoundingFrustum。
     * @returns 是否相交。
     */
    intersects(frustum: BoundingFrustum): boolean;
    /**
     * 检查当前 BoundingSphere 是否与指定的 BoundingSphere 相交。
     * @param sphere 要检查与当前 BoundingSphere 是否相交的 BoundingSphere。
     * @returns 是否相交。
     */
    intersects(sphere: BoundingSphere): boolean;
    /**
     * 检查当前 BoundingSphere 是否与指定的 Ray 相交。
     * @param ray 要检查与当前 BoundingSphere 是否相交的 Ray。
     * @returns 如果相交则返回沿射线方向的距离参数，否则为 null。
     */
    intersects(ray: Ray): number | null;
    /**
     * 使用给定 Matrix 平移和缩放 BoundingSphere。
     * @param matrix 可能包含平移、旋转或均匀缩放的变换矩阵。如果矩阵中存在非均匀缩放、切变或其他异常变换，结果将不正确，因为球体无法保持自身形状。
     * @returns 变换后的新 BoundingSphere 实例。
     */
    transform(matrix: Matrix): BoundingSphere;
    /**
     * 使用给定 Matrix 平移和缩放 BoundingSphere，并将结果写入现有实例。
     * @param matrix 可能包含平移、旋转或均匀缩放的变换矩阵。如果矩阵中存在非均匀缩放、切变或其他异常变换，结果将不正确，因为球体无法保持自身形状。
     * @param result [OutAttribute] 接收变换结果的 BoundingSphere，会被原地写入。
     */
    transform(matrix: Matrix, result: BoundingSphere): void;
    /**
     * 返回当前 BoundingSphere 的字符串表示。
     * @returns 当前 BoundingSphere 的 JSON 字符串表示。
     */
    toString(): string;
    /**
     * 返回当前 BoundingSphere 的 JSON 表示形式。
     * @returns 包含 center 和 radius 字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    toJSON(): object;
}
export default BoundingSphere;
