import { BoxIndex, type Bounds, type Box, type Entry, type Point, type Point2, type Point3 } from './common.js';
/** 按网格原点量化为闭区间；二维索引的 z 单元固定为 0。 */
declare abstract class Grid<T, P extends Point> extends BoxIndex<T, P> {
    readonly cellSize: number;
    /** 单元键到该单元内对象记录集合的映射。 */
    private readonly cells;
    /**
     * 初始化网格索引。
     * @param d 坐标维度数。
     * @param cellSize 每个网格单元在世界坐标中的边长。
     * @param world 可选的世界范围包围盒。
     * @throws {RangeError} 当边长不是有限正数或世界范围无效时抛出。
     */
    protected constructor(d: 2 | 3, cellSize: number, world?: Box);
    /**
     * 将世界坐标数组量化为各轴的整数单元下标。
     * @param v 各轴世界坐标。
     * @returns 各轴对应的网格单元下标数组。
     */
    private quantize;
    /**
     * 计算包围盒覆盖的网格单元范围。
     * @param box 内部包围盒快照。
     * @returns 各轴起始、结束单元下标以及覆盖的单元总数。
     */
    private range;
    /**
     * 校验单个对象不覆盖超过允许的网格单元数。
     * @param box 待校验的包围盒快照。
     * @returns 无返回值。
     * @throws {RangeError} 当覆盖单元数超出上限时抛出。
     */
    protected validate(box: Box): void;
    /**
     * 按从低到高的顺序枚举范围内的每个单元键。
     * @param box 覆盖范围的内部包围盒。
     * @param visit 接收单元键的访问回调。
     * @returns 无返回值。
     */
    private eachCell;
    /**
     * 将对象加入其覆盖的每个单元桶。
     * @param entry 待加入的记录。
     * @returns 无返回值。
     */
    protected add(entry: Entry<T>): void;
    /**
     * 从对象覆盖的每个单元桶中移除记录，并清理空桶。
     * @param entry 待移除的记录。
     * @returns 无返回值。
     */
    protected drop(entry: Entry<T>): void;
    /** 清空全部单元桶。 */
    protected reset(): void;
    /**
     * 收集与查询盒重叠的单元桶中的对象并做精确过滤。
     * @param box 内部查询包围盒。
     * @returns 去重后的对象键数组。
     */
    protected search(box: Box): T[];
}
/** 二维空间哈希。单对象最多覆盖 2²⁰ 个单元，单元坐标须为安全整数。 */
export declare class SpatialHash2D<T = unknown> extends Grid<T, Point2> {
    /**
     * 创建无界二维空间哈希。
     * @param cellSize 单元边长（世界单位），默认 1；必须为有限正数。
     */
    constructor(cellSize?: number);
}
/** 三维空间哈希。单对象最多覆盖 2²⁰ 个单元，单元坐标须为安全整数。 */
export declare class SpatialHash3D<T = unknown> extends Grid<T, Point3> {
    /**
     * 创建无界三维空间哈希。
     * @param cellSize 单元边长（世界单位），默认 1；必须为有限正数。
     */
    constructor(cellSize?: number);
}
/** 有限范围的稀疏均匀网格，按世界边界推断维度，以 min 为原点。单对象最多覆盖 2²⁰ 个单元。 */
export declare class UniformGrid<T = unknown> extends Grid<T, Point> {
    /**
     * 创建有界均匀网格；维度由包围盒是否提供 z 分量决定。
     * @param bounds 世界边界，作为网格原点与范围限制。
     * @param cellSize 单元边长（世界单位），默认 1；必须为有限正数。
     */
    constructor(bounds: Bounds, cellSize?: number);
}
/** 跨分割面的对象停留在父节点；每个对象仅存放一次。 */
declare abstract class RegionTree<T, P extends Point> extends BoxIndex<T, P> {
    readonly capacity: number;
    readonly maxDepth: number;
    /** 区域树根节点。 */
    private root;
    /** 每条索引记录到其当前所在节点的映射。 */
    private readonly locations;
    /**
     * 初始化有限范围区域树。
     * @param d 空间维度数。
     * @param bounds 世界边界，作为根节点范围。
     * @param capacity 单个节点允许容纳的最大对象数，须为正整数。
     * @param maxDepth 最大细分深度，须为 0 到 64 的整数。
     * @throws {RangeError} 当边界、容量或最大深度无效时抛出。
     */
    protected constructor(d: 2 | 3, bounds: Bounds<P>, capacity: number, maxDepth: number);
    /**
     * 查找能完整容纳包围盒的下一层子分区。
     * @param node 已包含子节点的父分区。
     * @param box 待放置对象的包围盒。
     * @returns 合适的子分区；跨分割面或边界不合要求时为 `undefined`。
     */
    private child;
    /**
     * 将记录放入可容纳它的最深子分区，并在超容量时细分节点。
     * @param node 开始放置的节点。
     * @param entry 待放置的索引记录。
     * @returns 无返回值。
     */
    private place;
    /**
     * 将记录加入区域树。
     * @param entry 待加入的记录。
     * @returns 无返回值。
     */
    protected add(entry: Entry<T>): void;
    /**
     * 移除记录并清理因此变空的祖先子节点。
     * @param entry 待移除的记录。
     * @returns 无返回值。
     */
    protected drop(entry: Entry<T>): void;
    /**
     * 重置根节点并清空记录位置映射。
     * @returns 无返回值。
     */
    protected reset(): void;
    /**
     * 从根开始遍历与查询盒相交的节点及其对象。
     * @param box 内部查询包围盒。
     * @returns 与查询盒重叠的对象键数组。
     */
    protected search(box: Box): T[];
}
/** 固定范围四叉树。超出容量时细分，最大深度上限 64。 */
export declare class QuadTree<T = unknown> extends RegionTree<T, Point2> {
    /**
     * 创建固定范围四叉树。
     * @param bounds 二维世界边界。
     * @param capacity 单节点对象容量，默认 8。
     * @param maxDepth 最大细分深度，默认 12，不得超过 64。
     */
    constructor(bounds: Bounds<Point2>, capacity?: number, maxDepth?: number);
}
/** 固定范围八叉树。超出容量时细分，最大深度上限 64。 */
export declare class Octree<T = unknown> extends RegionTree<T, Point3> {
    /**
     * 创建固定范围八叉树。
     * @param bounds 三维世界边界。
     * @param capacity 单节点对象容量，默认 8。
     * @param maxDepth 最大细分深度，默认 12，不得超过 64。
     */
    constructor(bounds: Bounds<Point3>, capacity?: number, maxDepth?: number);
}
/** 沿指定轴维护有序端点。区间查询用二分定位，配对通过扫描活动区间完成。 */
export declare class SweepAndPrune<T = unknown> extends BoxIndex<T, Point> {
    readonly axis: number;
    /** 按扫描轴排序的各对象下界端点数组。 */
    private readonly starts;
    /** 按扫描轴排序的各对象上界端点数组。 */
    private readonly ends;
    /**
     * 创建扫描裁剪索引。
     * @param dimensions 空间维度数，默认 3。
     * @param axis 扫描轴下标，`0`、`1`、`2` 分别代表 x、y、z，默认 `0`。
     * @throws {RangeError} 当维度或扫描轴无效时抛出。
     */
    constructor(dimensions?: 2 | 3, axis?: number);
    /**
     * 在有序端点数组中二分查找插入位置。
     * @param list 已按扫描轴排序的端点数组。
     * @param side 比较包围盒的下界还是上界。
     * @param value 待比较的扫描轴坐标。
     * @param upper 是否使用上界插入规则（相等时放在后面）。
     * @returns 第一个应位于 `value` 之后的位置下标。
     */
    private bound;
    /**
     * 将记录的上下界分别插入两个有序端点数组。
     * @param e 待加入的记录。
     * @returns 无返回值。
     */
    protected add(e: Entry<T>): void;
    /**
     * 从有序端点数组中移除指定记录。
     * @param e 待移除的记录。
     * @returns 无返回值。
     */
    protected drop(e: Entry<T>): void;
    /** 清空两个端点数组。 */
    protected reset(): void;
    /**
     * 从活动端点较少的一侧筛选候选并精确测试 AABB 重叠。
     * @param box 内部查询包围盒。
     * @returns 与查询盒重叠的对象键数组。
     */
    protected search(box: Box): T[];
    /**
     * 返回所有实际 AABB 重叠对，每对只出现一次；相切也视为重叠。
     * @returns 无序但保证 `(a, b)` 只出现一次的对象键二元组数组。
     */
    queryPairs(): [T, T][];
}
export {};
