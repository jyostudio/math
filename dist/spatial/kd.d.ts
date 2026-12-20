import { type Bounds, type Point } from './common.js';
/** 二维或三维点索引。保存坐标快照；多次修改后首次查询按轮换轴中位数重建。 */
export declare class KDTree<T = unknown> {
    readonly dimensions: 2 | 3;
    /** 以对象键映射到最新点样本的存储。 */
    private readonly samples;
    /** 延迟构建的平衡树根节点；修改后为 `undefined`。 */
    private root?;
    /** 单调递增的插入序号分配器。 */
    private order;
    /**
     * 创建指定维度的 KD 树。
     * @param dimensions 坐标维度，仅支持 2 或 3；默认 3。
     * @throws {RangeError} 当维度不是 2 或 3 时抛出。
     */
    constructor(dimensions?: 2 | 3);
    /**
     * 索引中的对象数。
     * @returns 当前保存的点数量。
     */
    get size(): number;
    /**
     * 是否存在指定对象。
     * @param item 要查询的对象键。
     * @returns 若该对象已插入则为 `true`。
     */
    has(item: T): boolean;
    /**
     * 新增点或替换同键对象的位置。
     * @param item 对象的唯一键。
     * @param point 新位置坐标，会被复制为快照。
     * @returns 当前 KD 树实例，便于链式调用。
     * @throws {RangeError} 当坐标无效时抛出。
     */
    insert(item: T, point: Point): this;
    /**
     * 更新已有点；不存在时返回 false。
     * @param item 要更新的对象键。
     * @param point 新位置坐标。
     * @returns 若对象存在并已更新则为 `true`，否则为 `false`。
     * @throws {RangeError} 当坐标无效时抛出。
     */
    update(item: T, point: Point): boolean;
    /**
     * 删除指定点。
     * @param item 要删除的对象键。
     * @returns 若找到并删除该点则为 `true`。
     */
    remove(item: T): boolean;
    /**
     * 清空所有点。
     * @returns 无返回值。
     */
    clear(): void;
    /**
     * 批量修改后可调用此方法提前建立平衡树。
     * @returns 无返回值。
     */
    rebuild(): void;
    /**
     * 首次查询前按需建立索引。
     * @returns 无返回值。
     */
    private prepare;
    /**
     * 查询落在闭包围盒内的对象。
     * @param bounds 查询包围盒，边界上的点也包含在内。
     * @returns 包围盒内的对象键数组，顺序未指定。
     */
    query(bounds: Bounds): T[];
    /**
     * 最近对象；等距时返回先插入者，半径内无对象时返回 null。
     * @param point 查询点坐标。
     * @param maxDistance 允许的最大欧氏距离，默认无穷大。
     * @returns 最近的对象键，未找到时为 `null`。
     * @throws {RangeError} 当坐标无效或搜索半径非法时抛出。
     */
    nearest(point: Point, maxDistance?: number): T | null;
    /**
     * 按距离从近到远返回半径内至多 k 个对象；等距时按插入顺序。
     * @param point 查询点坐标。
     * @param k 最多返回的对象数量，可为 0。
     * @param maxDistance 允许的最大欧氏距离，默认无穷大。
     * @returns 最近的对象键数组，长度不超过 `k`。
     * @throws {RangeError} 当 k 不是非负整数、半径非法或坐标无效时抛出。
     */
    kNearest(point: Point, k: number, maxDistance?: number): T[];
    /**
     * 返回闭圆或闭球内所有对象，按距离升序排列。
     * @param point 圆心或球心坐标。
     * @param radius 非负搜索半径。
     * @returns 半径内的所有对象键，按距离升序排列。
     * @throws {RangeError} 当半径非法或坐标无效时抛出。
     */
    queryRadius(point: Point, radius: number): T[];
}
