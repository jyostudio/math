import { BoxIndex, overlaps, snapshot, type Bounds, type Box, type Entry, type Point, type Point2, type Point3 } from './common.js';

const maxCells = 1 << 20;

/** 按网格原点量化为闭区间；二维索引的 z 单元固定为 0。 */
abstract class Grid<T, P extends Point> extends BoxIndex<T, P> {
    /** 单元键到该单元内对象记录集合的映射。 */
    private readonly cells = new Map<string, Set<Entry<T>>>();

    /**
     * 初始化网格索引。
     * @param d 坐标维度数。
     * @param cellSize 每个网格单元在世界坐标中的边长。
     * @param world 可选的世界范围包围盒。
     * @throws {RangeError} 当边长不是有限正数或世界范围无效时抛出。
     */
    protected constructor(d: 2 | 3, readonly cellSize: number, world?: Box) {
        super(d, world);
        if (!Number.isFinite(cellSize) || cellSize <= 0) throw new RangeError('单元边长必须是有限正数');
    }

    /**
     * 将世界坐标数组量化为各轴的整数单元下标。
     * @param v 各轴世界坐标。
     * @returns 各轴对应的网格单元下标数组。
     */
    private quantize(v: number[]): number[] {
        return v.map((n, i) => Math.floor((n - (this.world?.lo[i] ?? 0)) / this.cellSize));
    }

    /**
     * 计算包围盒覆盖的网格单元范围。
     * @param box 内部包围盒快照。
     * @returns 各轴起始、结束单元下标以及覆盖的单元总数。
     */
    private range(box: Box): {
        /** 各轴起始单元下标。 */
        lo: number[];
        /** 各轴结束单元下标，包含该单元。 */
        hi: number[];
        /** 覆盖的单元总数；下标非安全整数时为 `Infinity`。 */
        count: number;
    } {
        const lo = this.quantize(box.lo), hi = this.quantize(box.hi);
        let count = 1;
        for (let i = 0; i < lo.length; i++) {
            if (!Number.isSafeInteger(lo[i]) || !Number.isSafeInteger(hi[i])) return { lo, hi, count: Infinity };
            count *= hi[i] - lo[i] + 1;
        }
        return { lo, hi, count };
    }

    /**
     * 校验单个对象不覆盖超过允许的网格单元数。
     * @param box 待校验的包围盒快照。
     * @returns 无返回值。
     * @throws {RangeError} 当覆盖单元数超出上限时抛出。
     */
    protected validate(box: Box): void {
        if (this.range(box).count > maxCells) throw new RangeError('网格坐标越界或单个对象覆盖超过 2²⁰ 个单元，请增大 cellSize');
    }

    /**
     * 按从低到高的顺序枚举范围内的每个单元键。
     * @param box 覆盖范围的内部包围盒。
     * @param visit 接收单元键的访问回调。
     * @returns 无返回值。
     */
    private eachCell(box: Box, visit: (key: string) => void): void {
        const { lo, hi } = box;
        for (let z = lo[2] ?? 0; z <= (hi[2] ?? 0); z++) {
            for (let y = lo[1]; y <= hi[1]; y++) {
                for (let x = lo[0]; x <= hi[0]; x++) visit(`${x},${y},${z}`);
            }
        }
    }

    /**
     * 将对象加入其覆盖的每个单元桶。
     * @param entry 待加入的记录。
     * @returns 无返回值。
     */
    protected add(entry: Entry<T>): void {
        this.eachCell(this.range(entry.box), key => {
            let bucket = this.cells.get(key);
            if (!bucket) this.cells.set(key, bucket = new Set());
            bucket.add(entry);
        });
    }

    /**
     * 从对象覆盖的每个单元桶中移除记录，并清理空桶。
     * @param entry 待移除的记录。
     * @returns 无返回值。
     */
    protected drop(entry: Entry<T>): void {
        this.eachCell(this.range(entry.box), key => {
            const bucket = this.cells.get(key)!;
            bucket.delete(entry);
            if (!bucket.size) this.cells.delete(key);
        });
    }

    /** 清空全部单元桶。 */
    protected reset(): void { this.cells.clear(); }

    /**
     * 收集与查询盒重叠的单元桶中的对象并做精确过滤。
     * @param box 内部查询包围盒。
     * @returns 去重后的对象键数组。
     */
    protected search(box: Box): T[] {
        if (this.world) {
            if (!overlaps(this.world, box)) return [];
            box = {
                lo: box.lo.map((n, i) => Math.max(n, this.world!.lo[i])),
                hi: box.hi.map((n, i) => Math.min(n, this.world!.hi[i]))
            };
        }
        const span = this.range(box), result = new Set<T>();
        /**
         * 过滤单个单元桶中的记录并将重叠对象加入结果集。
         * @param bucket 待过滤的对象记录集合。
         * @returns 无返回值。
         */
        const visit = (bucket: Set<Entry<T>>) => {
            for (const e of bucket) if (overlaps(box, e.box)) result.add(e.item);
        };
        // 查询覆盖巨大空白时只访问范围内的已分配桶，避免枚举无界坐标。
        if (span.count > Math.max(64, this.cells.size * 4)) {
            for (const [key, bucket] of this.cells) {
                const cell = key.split(',').map(Number);
                if (span.lo.every((n, i) => cell[i] >= n && cell[i] <= span.hi[i])) visit(bucket);
            }
        } else {
            this.eachCell(span, key => {
                const bucket = this.cells.get(key);
                if (bucket) visit(bucket);
            });
        }
        return [...result];
    }
}

/** 二维空间哈希。单对象最多覆盖 2²⁰ 个单元，单元坐标须为安全整数。 */
export class SpatialHash2D<T = unknown> extends Grid<T, Point2> {
    /**
     * 创建无界二维空间哈希。
     * @param cellSize 单元边长（世界单位），默认 1；必须为有限正数。
     */
    constructor(cellSize = 1) { super(2, cellSize); }
}

/** 三维空间哈希。单对象最多覆盖 2²⁰ 个单元，单元坐标须为安全整数。 */
export class SpatialHash3D<T = unknown> extends Grid<T, Point3> {
    /**
     * 创建无界三维空间哈希。
     * @param cellSize 单元边长（世界单位），默认 1；必须为有限正数。
     */
    constructor(cellSize = 1) { super(3, cellSize); }
}

/** 有限范围的稀疏均匀网格，按世界边界推断维度，以 min 为原点。单对象最多覆盖 2²⁰ 个单元。 */
export class UniformGrid<T = unknown> extends Grid<T, Point> {
    /**
     * 创建有界均匀网格；维度由包围盒是否提供 z 分量决定。
     * @param bounds 世界边界，作为网格原点与范围限制。
     * @param cellSize 单元边长（世界单位），默认 1；必须为有限正数。
     */
    constructor(bounds: Bounds, cellSize = 1) {
        const d = bounds.min.z === undefined && bounds.max.z === undefined ? 2 : 3;
        super(d, cellSize, snapshot(bounds, d));
    }
}

/** 区域树节点，保存完全位于其分区中的对象及可选子分区。 */
class Region<T> {
    /** 停留在当前节点、未下移到子分区的对象记录。 */
    readonly items = new Set<Entry<T>>();
    /** 细分后的子分区数组；叶节点为 `undefined`。 */
    children?: Region<T>[];

    /**
     * 创建区域节点。
     * @param box 当前节点的空间范围。
     * @param depth 当前节点在树中的深度，根节点为 0。
     * @param parent 可选的父节点。
     */
    constructor(readonly box: Box, readonly depth: number, readonly parent?: Region<T>) {}
}

/** 跨分割面的对象停留在父节点；每个对象仅存放一次。 */
abstract class RegionTree<T, P extends Point> extends BoxIndex<T, P> {
    /** 区域树根节点。 */
    private root: Region<T>;
    /** 每条索引记录到其当前所在节点的映射。 */
    private readonly locations = new Map<Entry<T>, Region<T>>();

    /**
     * 初始化有限范围区域树。
     * @param d 空间维度数。
     * @param bounds 世界边界，作为根节点范围。
     * @param capacity 单个节点允许容纳的最大对象数，须为正整数。
     * @param maxDepth 最大细分深度，须为 0 到 64 的整数。
     * @throws {RangeError} 当边界、容量或最大深度无效时抛出。
     */
    protected constructor(d: 2 | 3, bounds: Bounds<P>, readonly capacity: number, readonly maxDepth: number) {
        const world = snapshot(bounds, d);
        super(d, world);
        if (!Number.isSafeInteger(capacity) || capacity < 1 || !Number.isInteger(maxDepth) || maxDepth < 0 || maxDepth > 64) {
            throw new RangeError('节点容量须为正整数，最大深度须为 0 到 64 的整数');
        }
        this.root = new Region(world, 0);
    }

    /**
     * 查找能完整容纳包围盒的下一层子分区。
     * @param node 已包含子节点的父分区。
     * @param box 待放置对象的包围盒。
     * @returns 合适的子分区；跨分割面或边界不合要求时为 `undefined`。
     */
    private child(node: Region<T>, box: Box): Region<T> | undefined {
        let index = 0;
        const mid = node.children![0].box.hi;
        for (let i = 0; i < this.dimensions; i++) {
            if (box.lo[i] >= mid[i]) index |= 1 << i;
            else if (box.hi[i] > mid[i]) return;
        }
        return node.children![index];
    }

    /**
     * 将记录放入可容纳它的最深子分区，并在超容量时细分节点。
     * @param node 开始放置的节点。
     * @param entry 待放置的索引记录。
     * @returns 无返回值。
     */
    private place(node: Region<T>, entry: Entry<T>): void {
        if (node.children) {
            const child = this.child(node, entry.box);
            if (child) return this.place(child, entry);
        }
        node.items.add(entry);
        this.locations.set(entry, node);
        if (node.children || node.items.size <= this.capacity || node.depth === this.maxDepth) return;
        const { lo, hi } = node.box;
        const mid = lo.map((n, i) => n / 2 + hi[i] / 2);
        if (mid.every((v, i) => v <= lo[i] || v >= hi[i])) return;
        node.children = Array.from({ length: 1 << this.dimensions }, (_, index) => new Region({
            lo: lo.map((v, i) => index & (1 << i) ? mid[i] : v),
            hi: hi.map((v, i) => index & (1 << i) ? v : mid[i])
        }, node.depth + 1, node));
        for (const current of node.items) {
            const child = this.child(node, current.box);
            if (!child) continue;
            node.items.delete(current);
            this.place(child, current);
        }
    }

    /**
     * 将记录加入区域树。
     * @param entry 待加入的记录。
     * @returns 无返回值。
     */
    protected add(entry: Entry<T>): void { this.place(this.root, entry); }

    /**
     * 移除记录并清理因此变空的祖先子节点。
     * @param entry 待移除的记录。
     * @returns 无返回值。
     */
    protected drop(entry: Entry<T>): void {
        const node = this.locations.get(entry)!;
        node.items.delete(entry);
        this.locations.delete(entry);
        for (let parent = node.parent; parent; parent = parent.parent) {
            if (parent.children!.some(c => c.items.size || c.children)) break;
            parent.children = undefined;
        }
    }

    /**
     * 重置根节点并清空记录位置映射。
     * @returns 无返回值。
     */
    protected reset(): void {
        this.root = new Region(this.root.box, 0);
        this.locations.clear();
    }

    /**
     * 从根开始遍历与查询盒相交的节点及其对象。
     * @param box 内部查询包围盒。
     * @returns 与查询盒重叠的对象键数组。
     */
    protected search(box: Box): T[] {
        const stack = [this.root], result: T[] = [];
        while (stack.length) {
            const node = stack.pop()!;
            if (!overlaps(node.box, box)) continue;
            for (const e of node.items) if (overlaps(e.box, box)) result.push(e.item);
            if (node.children) stack.push(...node.children);
        }
        return result;
    }
}

/** 固定范围四叉树。超出容量时细分，最大深度上限 64。 */
export class QuadTree<T = unknown> extends RegionTree<T, Point2> {
    /**
     * 创建固定范围四叉树。
     * @param bounds 二维世界边界。
     * @param capacity 单节点对象容量，默认 8。
     * @param maxDepth 最大细分深度，默认 12，不得超过 64。
     */
    constructor(bounds: Bounds<Point2>, capacity = 8, maxDepth = 12) { super(2, bounds, capacity, maxDepth); }
}

/** 固定范围八叉树。超出容量时细分，最大深度上限 64。 */
export class Octree<T = unknown> extends RegionTree<T, Point3> {
    /**
     * 创建固定范围八叉树。
     * @param bounds 三维世界边界。
     * @param capacity 单节点对象容量，默认 8。
     * @param maxDepth 最大细分深度，默认 12，不得超过 64。
     */
    constructor(bounds: Bounds<Point3>, capacity = 8, maxDepth = 12) { super(3, bounds, capacity, maxDepth); }
}

/** 沿指定轴维护有序端点。区间查询用二分定位，配对通过扫描活动区间完成。 */
export class SweepAndPrune<T = unknown> extends BoxIndex<T, Point> {
    /** 按扫描轴排序的各对象下界端点数组。 */
    private readonly starts: Entry<T>[] = [];
    /** 按扫描轴排序的各对象上界端点数组。 */
    private readonly ends: Entry<T>[] = [];

    /**
     * 创建扫描裁剪索引。
     * @param dimensions 空间维度数，默认 3。
     * @param axis 扫描轴下标，`0`、`1`、`2` 分别代表 x、y、z，默认 `0`。
     * @throws {RangeError} 当维度或扫描轴无效时抛出。
     */
    constructor(dimensions: 2 | 3 = 3, readonly axis = 0) {
        super(dimensions);
        if (!Number.isInteger(axis) || axis < 0 || axis >= dimensions) throw new RangeError('无效扫描轴');
    }

    /**
     * 在有序端点数组中二分查找插入位置。
     * @param list 已按扫描轴排序的端点数组。
     * @param side 比较包围盒的下界还是上界。
     * @param value 待比较的扫描轴坐标。
     * @param upper 是否使用上界插入规则（相等时放在后面）。
     * @returns 第一个应位于 `value` 之后的位置下标。
     */
    private bound(list: Entry<T>[], side: 'lo' | 'hi', value: number, upper = false): number {
        let begin = 0, end = list.length;
        while (begin < end) {
            const mid = Math.floor((begin + end) / 2), x = list[mid].box[side][this.axis];
            if (upper ? x <= value : x < value) begin = mid + 1;
            else end = mid;
        }
        return begin;
    }

    /**
     * 将记录的上下界分别插入两个有序端点数组。
     * @param e 待加入的记录。
     * @returns 无返回值。
     */
    protected add(e: Entry<T>): void {
        this.starts.splice(this.bound(this.starts, 'lo', e.box.lo[this.axis]), 0, e);
        this.ends.splice(this.bound(this.ends, 'hi', e.box.hi[this.axis]), 0, e);
    }

    /**
     * 从有序端点数组中移除指定记录。
     * @param e 待移除的记录。
     * @returns 无返回值。
     */
    protected drop(e: Entry<T>): void {
        this.starts.splice(this.starts.indexOf(e, this.bound(this.starts, 'lo', e.box.lo[this.axis])), 1);
        this.ends.splice(this.ends.indexOf(e, this.bound(this.ends, 'hi', e.box.hi[this.axis])), 1);
    }

    /** 清空两个端点数组。 */
    protected reset(): void { this.starts.length = this.ends.length = 0; }

    /**
     * 从活动端点较少的一侧筛选候选并精确测试 AABB 重叠。
     * @param box 内部查询包围盒。
     * @returns 与查询盒重叠的对象键数组。
     */
    protected search(box: Box): T[] {
        const end = this.bound(this.starts, 'lo', box.hi[this.axis], true);
        const begin = this.bound(this.ends, 'hi', box.lo[this.axis]);
        const candidates = end <= this.size - begin ? this.starts.slice(0, end) : this.ends.slice(begin);
        return candidates.filter(e => overlaps(e.box, box)).map(e => e.item);
    }

    /**
     * 返回所有实际 AABB 重叠对，每对只出现一次；相切也视为重叠。
     * @returns 无序但保证 `(a, b)` 只出现一次的对象键二元组数组。
     */
    queryPairs(): [T, T][] {
        const result: [T, T][] = [], active = new Set<Entry<T>>();
        let cursor = 0;
        for (const e of this.starts) {
            while (this.ends[cursor].box.hi[this.axis] < e.box.lo[this.axis]) active.delete(this.ends[cursor++]);
            for (const other of active) if (overlaps(e.box, other.box)) result.push([other.item, e.item]);
            active.add(e);
        }
        return result;
    }
}
