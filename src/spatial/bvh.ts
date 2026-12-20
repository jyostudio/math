import { BoxIndex, contains, coordinates, overlaps, type Bounds, type Box, type Entry, type Point3 } from './common.js';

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

/**
 * 合并两个内部包围盒，生成同时包住两者的最小盒。
 * @param a 第一个包围盒。
 * @param b 第二个包围盒。
 * @returns 各轴分别取最小下界与最大上界的新包围盒。
 */
function union(a: Box, b: Box): Box {
    return {
        lo: a.lo.map((v, i) => Math.min(v, b.lo[i])),
        hi: a.hi.map((v, i) => Math.max(v, b.hi[i]))
    };
}

/**
 * 计算盒三组相对面面积和的一半比例（用于表面积启发式代价比较）。
 * @param box 待计算的三维内部包围盒。
 * @returns 半表面积的未乘系数值，可安全用于相对比较。
 */
function area(box: Box): number {
    const x = box.hi[0] - box.lo[0], y = box.hi[1] - box.lo[1], z = box.hi[2] - box.lo[2];
    return x * y + y * z + z * x;
}

/**
 * 逐轴裁剪参数区间；平行轴单独处理，避免 0 × Infinity。
 * @param box 待测试的三维内部包围盒。
 * @param origin 射线原点三个分量。
 * @param direction 射线方向三个分量；可为零向量。
 * @param limit 允许的最大射线参数（世界距离）。
 * @returns 首次进入盒子的参数值；未命中时返回 `Infinity`。
 */
function slab(box: Box, origin: number[], direction: number[], limit: number): number {
    let near = 0, far = limit;
    for (let i = 0; i < 3; i++) {
        if (direction[i] === 0) {
            if (origin[i] < box.lo[i] || origin[i] > box.hi[i]) return Infinity;
            continue;
        }
        const a = (box.lo[i] - origin[i]) / direction[i], b = (box.hi[i] - origin[i]) / direction[i];
        near = Math.max(near, Math.min(a, b));
        far = Math.min(far, Math.max(a, b));
        if (near > far) return Infinity;
    }
    return near;
}

/** 包围盒层次节点。 */
class Node<T> {
    /** 指向父节点的反向链接；根节点无父节点。 */
    parent?: Node<T>;
    /** 左子节点；叶节点上未初始化。 */
    left!: Node<T>;
    /** 右子节点；叶节点上未初始化。 */
    right!: Node<T>;
    /** 以当前节点为根的子树高度，叶子为 0。 */
    height = 0;

    /**
     * 创建树的叶节点或内部节点。
     * @param box 当前节点聚合的包围盒。
     * @param entry 可选的叶节点对象记录；内部节点省略此项。
     */
    constructor(public box: Box, readonly entry?: Entry<T>) {}

    /**
     * 同时维护向上的指针、高度与聚合范围。
     * @param left 左子节点。
     * @param right 右子节点。
     * @returns 无返回值。
     */
    join(left: Node<T>, right: Node<T>): void {
        this.left = left;
        this.right = right;
        left.parent = right.parent = this;
        this.height = 1 + Math.max(left.height, right.height);
        this.box = union(left.box, right.box);
    }
}

/**
 * 新建一个内部节点并连接两个已有子树。
 * @param a 第一个子节点。
 * @param b 第二个子节点。
 * @returns 已更新聚合范围的父节点。
 */
function branch<T>(a: Node<T>, b: Node<T>): Node<T> {
    const node = new Node<T>(a.box);
    node.join(a, b);
    return node;
}

/** 层次包围结构共用的查询与射线遍历实现。 */
abstract class Hierarchy<T> extends BoxIndex<T, Point3> {
    /** 当前层次结构根节点；空树时为 `undefined`。 */
    protected root?: Node<T>;

    /** 初始化无界三维空间索引。 */
    protected constructor() { super(3); }

    /** 子类可在此处延迟重建结构。 */
    protected prepare(): void {}

    /**
     * 根到最深叶子的边数；空树为 0。
     * @returns 当前树高。
     */
    get height(): number {
        this.prepare();
        return this.root?.height ?? 0;
    }

    /**
     * 遍历树节点，收集与查询盒重叠的叶子对象。
     * @param box 已规范化的内部查询包围盒。
     * @returns 实际包围盒与查询盒相交的对象键数组。
     */
    protected search(box: Box): T[] {
        this.prepare();
        const stack = this.root ? [this.root] : [], result: T[] = [];
        while (stack.length) {
            const node = stack.pop()!;
            if (!overlaps(box, node.box)) continue;
            if (!node.entry) stack.push(node.left, node.right);
            else if (overlaps(box, node.entry.box)) result.push(node.entry.item);
        }
        return result;
    }

    /**
     * 按世界距离递增返回全部命中。起点在盒内时距离为 0；零方向按点查询。
     * @param ray 世界空间射线。
     * @param maxDistance 允许的最大命中距离，默认无穷大。
     * @returns 命中的对象与距离记录，按距离升序排列。
     * @throws {RangeError} 当最大距离为负或射线坐标无效时抛出。
     */
    raycast(ray: Ray3, maxDistance = Infinity): SpatialRayHit<T>[] {
        return this.trace(ray, maxDistance, false).sort((a, b) => a.distance - b.distance);
    }

    /**
     * 先遍历近子树，用当前最近命中裁剪远子树；未命中返回 null。
     * @param ray 世界空间射线。
     * @param maxDistance 允许的最大命中距离，默认无穷大。
     * @returns 最近的命中记录，未找到时为 `null`。
     * @throws {RangeError} 当最大距离为负或射线坐标无效时抛出。
     */
    raycastFirst(ray: Ray3, maxDistance = Infinity): SpatialRayHit<T> | null {
        return this.trace(ray, maxDistance, true)[0] ?? null;
    }

    /**
     * 按最近优先顺序遍历子树，并记录所有命中或首个命中。
     * @param ray 世界空间射线。
     * @param limit 初始最大搜索距离。
     * @param first 是否只保留最近的一次命中。
     * @returns 命中记录；`first` 为真时至多一条。
     * @throws {RangeError} 当最大距离为负或射线坐标无效时抛出。
     */
    private trace(ray: Ray3, limit: number, first: boolean): SpatialRayHit<T>[] {
        if (!(limit >= 0)) throw new RangeError('最大射线距离必须非负');
        const origin = coordinates(ray.position, 3), direction = coordinates(ray.direction, 3);
        const length = Math.hypot(...direction);
        if (!Number.isFinite(length)) return [];
        if (length) for (let i = 0; i < 3; i++) direction[i] /= length;
        this.prepare();
        const hits: SpatialRayHit<T>[] = [];
        /**
         * 优先访问较近子树，并按当前最近距离裁剪较远子树。
         * @param node 当前访问的子树节点。
         * @param near 到达该节点包围盒的最近参数。
         * @returns 无返回值；命中结果写入外层 `hits`。
         */
        const visit = (node: Node<T>, near: number): void => {
            if (near === Infinity || near > limit || (first && hits.length && near >= limit)) return;
            if (node.entry) {
                const distance = slab(node.entry.box, origin, direction, limit);
                if (distance === Infinity || (first && hits.length && distance >= limit)) return;
                const hit = { item: node.entry.item, distance };
                if (first) {
                    hits[0] = hit;
                    limit = distance;
                } else hits.push(hit);
                return;
            }
            const a = slab(node.left.box, origin, direction, limit);
            const b = slab(node.right.box, origin, direction, limit);
            if (a <= b) {
                visit(node.left, a);
                visit(node.right, b);
            } else {
                visit(node.right, b);
                visit(node.left, a);
            }
        };
        if (this.root) visit(this.root, slab(this.root.box, origin, direction, limit));
        return hits;
    }
}

/** 三维静态层次包围盒。沿最长轴按质心中位数划分；批量修改后首次查询时重建。 */
export class BVH<T = unknown> extends Hierarchy<T> {
    /**
     * 创建静态 BVH，并在提供初始条目时立即登记它们。
     * @param entries 可选的初始对象迭代器；每项提供对象键及其包围盒。
     */
    constructor(entries?: Iterable<{
        /** 对象的唯一键。 */
        item: T;
        /** 对象的三维包围盒。 */
        bounds: Bounds<Point3>;
    }>) {
        super();
        if (entries) for (const e of entries) this.insert(e.item, e.bounds);
    }

    /** 标记索引待重建，实际重建延迟至下次查询。 */
    protected add(): void { this.root = undefined; }

    /** 标记索引待重建，实际重建延迟至下次查询。 */
    protected drop(): void { this.root = undefined; }

    /** 清空根引用，等待按需重建。 */
    protected reset(): void { this.root = undefined; }

    /** 在首次查询且树非空时构建平衡层次。 */
    protected prepare(): void { if (!this.root && this.size) this.rebuild(); }

    /**
     * 立即构建索引，可用于提前支付批量修改后的重建开销。
     * @returns 无返回值。
     */
    rebuild(): void {
        /**
         * 沿最长轴按质心中位数递归划分条目。
         * @param entries 当前子树负责的条目列表。
         * @returns 构建完成的子树根节点。
         */
        const build = (entries: Entry<T>[]): Node<T> => {
            if (entries.length === 1) return new Node(entries[0].box, entries[0]);
            let box = entries[0].box;
            for (let i = 1; i < entries.length; i++) box = union(box, entries[i].box);
            let axis = 0;
            for (let i = 1; i < 3; i++) if (box.hi[i] - box.lo[i] > box.hi[axis] - box.lo[axis]) axis = i;
            /**
             * 计算条目包围盒在当前最长轴上的中点坐标。
             * @param e 待计算中点的索引记录。
             * @returns 当前轴上的质心坐标。
             */
            const center = (e: Entry<T>) => e.box.lo[axis] / 2 + e.box.hi[axis] / 2;
            entries.sort((a, b) => center(a) - center(b));
            const mid = Math.floor(entries.length / 2);
            return branch(build(entries.slice(0, mid)), build(entries.slice(mid)));
        };
        this.root = this.size ? build([...this.entries.values()]) : undefined;
    }
}

/** 动态三维 AABB 树。按表面积增量选择兄弟节点，使用局部旋转保持高度平衡。 */
export class DynamicAABBTree<T = unknown> extends Hierarchy<T> {
    /** 对象条目到对应叶节点的映射。 */
    private readonly leaves = new Map<Entry<T>, Node<T>>();

    /**
     * margin 为各面扩张距离；在扩张范围内移动只更新精确包围盒。
     * @param margin 叶子包围盒各面的非负有限扩张距离，默认 `0.1`。
     * @throws {RangeError} 当扩张距离不是有限非负数时抛出。
     */
    constructor(readonly margin = 0.1) {
        super();
        if (!Number.isFinite(margin) || margin < 0) throw new RangeError('扩张距离必须是有限非负数');
    }

    /**
     * 从节点向根回溯并重新计算高度与盒，必要时执行局部旋转。
     * @param node 开始回溯的节点；省略时不做任何事。
     * @returns 无返回值。
     */
    private refit(node?: Node<T>): void {
        while (node) {
            const { left, right } = node;
            if (Math.abs(left.height - right.height) > 1) {
                // 将较高一侧的最高孙节点提升一级，另一孙节点与较低子树合并。
                const [tall, short] = left.height > right.height ? [left, right] : [right, left];
                const [up, down] = tall.left.height >= tall.right.height ? [tall.left, tall.right] : [tall.right, tall.left];
                tall.join(down, short);
                node.join(up, tall);
            } else node.join(left, right);
            node = node.parent;
        }
    }

    /**
     * 创建带扩张边距的新叶子，并按表面积代价插入树中。
     * @param entry 新登记的索引记录。
     * @returns 无返回值。
     */
    protected add(entry: Entry<T>): void {
        const box = { lo: entry.box.lo.map(v => v - this.margin), hi: entry.box.hi.map(v => v + this.margin) };
        const leaf = new Node(box, entry);
        this.leaves.set(entry, leaf);
        if (!this.root) {
            this.root = leaf;
            return;
        }
        let sibling = this.root;
        /**
         * 估算把指定子树与新叶子合并所增加的合并表面积。
         * @param n 候选兄弟子树节点。
         * @returns 合并后的表面积代价增量。
         */
        const cost = (n: Node<T>) => area(union(box, n.box)) - area(n.box);
        while (!sibling.entry) sibling = cost(sibling.left) < cost(sibling.right) ? sibling.left : sibling.right;
        const parent = sibling.parent, pair = branch(sibling, leaf);
        if (!parent) this.root = pair;
        else {
            if (parent.left === sibling) parent.left = pair;
            else parent.right = pair;
            pair.parent = parent;
            this.refit(parent);
        }
    }

    /**
     * 新包围盒仍在叶子扩张盒内时仅更新精确盒，否则重新插入。
     * @param entry 要移动的索引记录。
     * @param box 新包围盒快照。
     * @returns 无返回值。
     */
    protected move(entry: Entry<T>, box: Box): void {
        if (contains(this.leaves.get(entry)!.box, box)) entry.box = box;
        else super.move(entry, box);
    }

    /**
     * 删除叶子，并用其兄弟节点替代父节点位置。
     * @param entry 要移除的索引记录。
     * @returns 无返回值。
     */
    protected drop(entry: Entry<T>): void {
        const leaf = this.leaves.get(entry)!;
        this.leaves.delete(entry);
        const parent = leaf.parent;
        if (!parent) {
            this.root = undefined;
            return;
        }
        const sibling = parent.left === leaf ? parent.right : parent.left, grand = parent.parent;
        sibling.parent = grand;
        if (!grand) this.root = sibling;
        else {
            if (grand.left === parent) grand.left = sibling;
            else grand.right = sibling;
            this.refit(grand);
        }
    }

    /**
     * 清空根节点与叶子映射。
     * @returns 无返回值。
     */
    protected reset(): void {
        this.root = undefined;
        this.leaves.clear();
    }
}
