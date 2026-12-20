import { BoxIndex, type Bounds, type Box, type Entry, type Point3 } from './common.js';
/** 射线与叶子实际包围盒的命中；distance 为起点到交点的世界空间距离。 */
export interface SpatialRayHit<T> {
    /** 被命中的对象键。 */
    item: T;
    /** 射线起点到实际包围盒交点的世界空间距离。 */
    distance: number;
}
/** 三维空间中的有向射线。 */
type Ray3 = {
    /** 射线起点坐标。 */
    readonly position: Point3;
    /** 射线方向；无需单位化，零方向按点查询处理。 */
    readonly direction: Point3;
};
/** 对外导出的三维射线类型。 */
export type { Ray3 as SpatialRay };
/** 包围盒层次节点。 */
declare class Node<T> {
    box: Box;
    readonly entry?: Entry<T> | undefined;
    /** 指向父节点的反向链接；根节点无父节点。 */
    parent?: Node<T>;
    /** 左子节点；叶节点上未初始化。 */
    left: Node<T>;
    /** 右子节点；叶节点上未初始化。 */
    right: Node<T>;
    /** 以当前节点为根的子树高度，叶子为 0。 */
    height: number;
    /**
     * 创建树的叶节点或内部节点。
     * @param box 当前节点聚合的包围盒。
     * @param entry 可选的叶节点对象记录；内部节点省略此项。
     */
    constructor(box: Box, entry?: Entry<T> | undefined);
    /**
     * 同时维护向上的指针、高度与聚合范围。
     * @param left 左子节点。
     * @param right 右子节点。
     * @returns 无返回值。
     */
    join(left: Node<T>, right: Node<T>): void;
}
/** 层次包围结构共用的查询与射线遍历实现。 */
declare abstract class Hierarchy<T> extends BoxIndex<T, Point3> {
    /** 当前层次结构根节点；空树时为 `undefined`。 */
    protected root?: Node<T>;
    /** 初始化无界三维空间索引。 */
    protected constructor();
    /** 子类可在此处延迟重建结构。 */
    protected prepare(): void;
    /**
     * 根到最深叶子的边数；空树为 0。
     * @returns 当前树高。
     */
    get height(): number;
    /**
     * 遍历树节点，收集与查询盒重叠的叶子对象。
     * @param box 已规范化的内部查询包围盒。
     * @returns 实际包围盒与查询盒相交的对象键数组。
     */
    protected search(box: Box): T[];
    /**
     * 按世界距离递增返回全部命中。起点在盒内时距离为 0；零方向按点查询。
     * @param ray 世界空间射线。
     * @param maxDistance 允许的最大命中距离，默认无穷大。
     * @returns 命中的对象与距离记录，按距离升序排列。
     * @throws {RangeError} 当最大距离为负或射线坐标无效时抛出。
     */
    raycast(ray: Ray3, maxDistance?: number): SpatialRayHit<T>[];
    /**
     * 先遍历近子树，用当前最近命中裁剪远子树；未命中返回 null。
     * @param ray 世界空间射线。
     * @param maxDistance 允许的最大命中距离，默认无穷大。
     * @returns 最近的命中记录，未找到时为 `null`。
     * @throws {RangeError} 当最大距离为负或射线坐标无效时抛出。
     */
    raycastFirst(ray: Ray3, maxDistance?: number): SpatialRayHit<T> | null;
    /**
     * 按最近优先顺序遍历子树，并记录所有命中或首个命中。
     * @param ray 世界空间射线。
     * @param limit 初始最大搜索距离。
     * @param first 是否只保留最近的一次命中。
     * @returns 命中记录；`first` 为真时至多一条。
     * @throws {RangeError} 当最大距离为负或射线坐标无效时抛出。
     */
    private trace;
}
/** 三维静态层次包围盒。沿最长轴按质心中位数划分；批量修改后首次查询时重建。 */
export declare class BVH<T = unknown> extends Hierarchy<T> {
    /**
     * 创建静态 BVH，并在提供初始条目时立即登记它们。
     * @param entries 可选的初始对象迭代器；每项提供对象键及其包围盒。
     */
    constructor(entries?: Iterable<{
        /** 对象的唯一键。 */
        item: T;
        /** 对象的三维包围盒。 */
        bounds: Bounds<Point3>;
    }>);
    /** 标记索引待重建，实际重建延迟至下次查询。 */
    protected add(): void;
    /** 标记索引待重建，实际重建延迟至下次查询。 */
    protected drop(): void;
    /** 清空根引用，等待按需重建。 */
    protected reset(): void;
    /** 在首次查询且树非空时构建平衡层次。 */
    protected prepare(): void;
    /**
     * 立即构建索引，可用于提前支付批量修改后的重建开销。
     * @returns 无返回值。
     */
    rebuild(): void;
}
/** 动态三维 AABB 树。按表面积增量选择兄弟节点，使用局部旋转保持高度平衡。 */
export declare class DynamicAABBTree<T = unknown> extends Hierarchy<T> {
    readonly margin: number;
    /** 对象条目到对应叶节点的映射。 */
    private readonly leaves;
    /**
     * margin 为各面扩张距离；在扩张范围内移动只更新精确包围盒。
     * @param margin 叶子包围盒各面的非负有限扩张距离，默认 `0.1`。
     * @throws {RangeError} 当扩张距离不是有限非负数时抛出。
     */
    constructor(margin?: number);
    /**
     * 从节点向根回溯并重新计算高度与盒，必要时执行局部旋转。
     * @param node 开始回溯的节点；省略时不做任何事。
     * @returns 无返回值。
     */
    private refit;
    /**
     * 创建带扩张边距的新叶子，并按表面积代价插入树中。
     * @param entry 新登记的索引记录。
     * @returns 无返回值。
     */
    protected add(entry: Entry<T>): void;
    /**
     * 新包围盒仍在叶子扩张盒内时仅更新精确盒，否则重新插入。
     * @param entry 要移动的索引记录。
     * @param box 新包围盒快照。
     * @returns 无返回值。
     */
    protected move(entry: Entry<T>, box: Box): void;
    /**
     * 删除叶子，并用其兄弟节点替代父节点位置。
     * @param entry 要移除的索引记录。
     * @returns 无返回值。
     */
    protected drop(entry: Entry<T>): void;
    /**
     * 清空根节点与叶子映射。
     * @returns 无返回值。
     */
    protected reset(): void;
}
