import type { WithResult } from "./internal/overload.js";
import List from "@jyostudio/list";
import BoundingFrustum from "./bounding-frustum.js";
import { BoundingSphere } from "./bounding-sphere.js";
import ContainmentType from "./containment-type.js";
import { Plane } from "./plane.js";
import PlaneIntersectionType from "./plane-intersection-type.js";
import Ray from "./ray.js";
import { Vector3 } from "./vector3.js";
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 定义通过轴对齐的盒形 3D 物体。
 * @class
 */
export declare class BoundingBox {
    #private;
    /**
     * 指定 BoundingBox 中的角点总数 (8)。
     * @returns 角点总数，恒为 8。
     */
    static get cornerCount(): number;
    /**
     * 获取 BoundingBox 包含的最多点。
     * @returns 当前最大角点 Vector3 的引用。
     */
    get max(): Vector3;
    /**
     * 设置 BoundingBox 包含的最多点。
     * @param value 新的最大角点，直接保存引用而不复制。
     */
    set max(value: Vector3);
    /**
     * 获取 BoundingBox 包含的最少点。
     * @returns 当前最小角点 Vector3 的引用。
     */
    get min(): Vector3;
    /**
     * 设置 BoundingBox 包含的最少点。
     * @param value 新的最小角点，直接保存引用而不复制。
     */
    set min(value: Vector3);
    /**
     * 新建一个空的 BoundingBox 实例。
     */
    constructor();
    /**
     * 创建 BoundingBox 的实例。
     * @param min BoundingBox 包含的最少点。
     * @param max BoundingBox 包含的最多点。
     */
    constructor(min: Vector3, max: Vector3);
    /**
     * 结构化构造函数。
     * @returns 一个新的空 BoundingBox 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): BoundingBox;
    /**
     * 构造重载分派器，支持无参或由 min、max 两个 Vector3 构造。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 按 min、max 的顺序迭代 BoundingBox 的两个边界点。
     * @returns 依次产出最小点与最大点的迭代器。
     */
    [Symbol.iterator](): IterableIterator<Vector3>;
    /**
     * 创建包含一个点组的最小 BoundingBox。
     * @param points BoundingBox 应包含的点的列表，不能为空，否则抛出 `RangeError`。
     * @returns 包含所有给定点的最小 BoundingBox 实例。
     */
    static createFromPoints(points: List<Vector3>): BoundingBox;
    /**
     * 创建包含指定 BoundingSphere 的最小 BoundingBox。
     * @param sphere 要包含的 BoundingSphere。
     * @returns 包含该球体的最小 BoundingBox 实例。
     */
    static createFromSphere(sphere: BoundingSphere): BoundingBox;
    /**
     * 创建包含指定 BoundingSphere 的最小 BoundingBox，并将结果写入现有实例。
     * @param sphere 要包含的 BoundingSphere。
     * @param result [OutAttribute] 接收创建结果的 BoundingBox，会被原地写入。
     */
    static createFromSphere(sphere: BoundingSphere, result: BoundingBox): void;
    /**
     * 创建包含两个指定 BoundingBox 实例的最小 BoundingBox。
     * 省略 `result` 时返回新实例；传入 `result` 时原地写入并返回 `void`。
     * @param original 要包含的一个 BoundingBox。
     * @param additional 要包含的另一个 BoundingBox。
     * @param result [OutAttribute] 接收合并结果的 BoundingBox，会被原地写入。
     * @returns 省略 `result` 时返回合并后的新 BoundingBox 实例；提供 `result` 时返回 `void`。
     */
    static createMerged: WithResult<[original: BoundingBox, additional: BoundingBox], BoundingBox>;
    /**
     * 确定指定的 BoundingBox 是否等于当前 BoundingBox。
     * @param other 用于与当前 BoundingBox 比较的 BoundingBox。
     * @returns 两个 BoundingBox 是否相等。
     */
    ["=="](other: BoundingBox): boolean;
    /**
     * 确定指定的 BoundingBox 是否不等于当前 BoundingBox。
     * @param other 用于与当前 BoundingBox 比较的 BoundingBox。
     * @returns 两个 BoundingBox 是否不相等。
     */
    ["!="](other: BoundingBox): boolean;
    /**
     * 测试 BoundingBox 中是否包含其他 BoundingBox。
     * @param box 用于重叠测试的 BoundingBox。
     * @returns 测试包含的结果。
     */
    contains(box: BoundingBox): ContainmentType;
    /**
     * 测试 BoundingBox 中是否包含 BoundingFrustum。
     * @param frustum 用于重叠测试的 BoundingFrustum。
     * @returns 测试包含的结果。
     */
    contains(frustum: BoundingFrustum): ContainmentType;
    /**
     * 测试 BoundingBox 中是否包含 BoundingSphere。
     * @param sphere 用于重叠测试的 BoundingSphere。
     * @returns 测试包含的结果。
     */
    contains(sphere: BoundingSphere): ContainmentType;
    /**
     * 测试 BoundingBox 中是否包含点。
     * @param point 用于重叠测试的点。
     * @returns 测试包含的结果。
     */
    contains(point: Vector3): ContainmentType;
    /**
     * 确定指定的 BoundingBox 是否等于当前 BoundingBox。
     * @param other 用于与当前 BoundingBox 比较的 BoundingBox。
     * @returns min 与 max 是否均相等。
     */
    equals(other: BoundingBox): boolean;
    /**
     * 获取组成 BoundingBox 角点的数据点数组。
     * @returns 按固定顺序包含 8 个角点的新 List。
     */
    getCorners(): List<Vector3>;
    /**
     * 获取组成 BoundingBox 角点的数据点数组，并写入提供的列表。
     * @param corners 至少具备 8 个 Vector3 数据点的现有数组；前 8 个元素会被原地写入角点坐标，缺失元素时自动补建 Vector3。
     */
    getCorners(corners: List<Vector3>): void;
    /**
     * 检查当前 BoundingBox 是否与其他 BoundingBox 相交。
     * @param box 用于相交检查的 BoundingBox。
     * @returns 是否相交。
     */
    intersects(box: BoundingBox): boolean;
    /**
     * 检查当前 BoundingBox 是否与某个 BoundingFrustum 相交。
     * @param frustum 用于相交检查的 BoundingFrustum。
     * @returns 是否相交。
     */
    intersects(frustum: BoundingFrustum): boolean;
    /**
     * 检查当前 BoundingBox 是否与某个 BoundingSphere 相交。
     * @param sphere 用于相交检查的 BoundingSphere。
     * @returns 是否相交。
     */
    intersects(sphere: BoundingSphere): boolean;
    /**
     * 检查当前 BoundingBox 是否与某个 Plane 相交。
     * @param plane 用于相交检查的 Plane。
     * @returns 测试相交结果。
     */
    intersects(plane: Plane): PlaneIntersectionType;
    /**
     * 检查当前 BoundingBox 是否与某个 Ray 相交。
     * @param ray 用于相交检查的 Ray。
     * @returns 如果相交则返回长度，否则为 null。
     */
    intersects(ray: Ray): number | null;
    /**
     * 返回当前 BoundingBox 的字符串表示。
     * @returns 当前 BoundingBox 的 JSON 字符串表示。
     */
    toString(): string;
    /**
     * 返回当前 BoundingBox 的 JSON 表示形式。
     * @returns 包含 min 和 max 字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    toJSON(): object;
}
export default BoundingBox;
