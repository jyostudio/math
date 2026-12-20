import { checkDimensions, coordinates, snapshot, type Bounds, type Point } from './common.js';

/** KD 树中保存的点样本。 */
type Sample<T> = {
    /** 样本对应的对象键。 */
    item: T;
    /** 按轴排列的坐标快照，长度等于树维度。 */
    position: number[];
    /** 稳定插入次序，用于距离相同时决定返回顺序。 */
    order: number;
};

/** KD 树的节点。 */
type Node<T> = {
    /** 当前节点作为分裂依据的点样本。 */
    sample: Sample<T>;
    /** 当前层使用的分裂轴下标（0 起始）。 */
    axis: number;
    /** 位于分裂平面较低一侧的左子树。 */
    left?: Node<T>;
    /** 位于分裂平面较高一侧的右子树。 */
    right?: Node<T>;
};

/** 最近邻搜索堆中的候选。 */
type Neighbor<T> = {
    /** 候选点样本。 */
    sample: Sample<T>;
    /** 查询点到候选点的欧氏距离，单位与坐标一致。 */
    distance: number;
};

/**
 * 比较两个最近邻候选的优先级：距离越近越小，距离相同时按插入顺序。
 * @param a 第一个候选。
 * @param b 第二个候选。
 * @returns 负数表示 `a` 优先，正数表示 `b` 优先，零表示完全并列。
 */
function compare<T>(a: Neighbor<T>, b: Neighbor<T>): number {
    return a.distance - b.distance || a.sample.order - b.sample.order;
}

/**
 * 维护至多 k 个候选的最大堆，堆顶提供当前搜索半径。
 * @param heap 原地修改的候选最大堆。
 * @param candidate 待加入的新候选。
 * @param k 最多保留的候选数量。
 * @returns 无返回值。
 */
function offer<T>(heap: Neighbor<T>[], candidate: Neighbor<T>, k: number): void {
    if (heap.length < k) {
        let i = heap.length;
        while (i > 0) {
            const parent = Math.floor((i - 1) / 2);
            if (compare(heap[parent], candidate) >= 0) break;
            heap[i] = heap[parent];
            i = parent;
        }
        heap[i] = candidate;
    } else if (compare(candidate, heap[0]) < 0) {
        let i = 0;
        while (i * 2 + 1 < heap.length) {
            let child = i * 2 + 1;
            if (child + 1 < heap.length && compare(heap[child + 1], heap[child]) > 0) child++;
            if (compare(candidate, heap[child]) >= 0) break;
            heap[i] = heap[child];
            i = child;
        }
        heap[i] = candidate;
    }
}

/** 二维或三维点索引。保存坐标快照；多次修改后首次查询按轮换轴中位数重建。 */
export class KDTree<T = unknown> {
    /** 以对象键映射到最新点样本的存储。 */
    private readonly samples = new Map<T, Sample<T>>();
    /** 延迟构建的平衡树根节点；修改后为 `undefined`。 */
    private root?: Node<T>;
    /** 单调递增的插入序号分配器。 */
    private order = 0;

    /**
     * 创建指定维度的 KD 树。
     * @param dimensions 坐标维度，仅支持 2 或 3；默认 3。
     * @throws {RangeError} 当维度不是 2 或 3 时抛出。
     */
    constructor(readonly dimensions: 2 | 3 = 3) { checkDimensions(dimensions); }

    /**
     * 索引中的对象数。
     * @returns 当前保存的点数量。
     */
    get size(): number { return this.samples.size; }

    /**
     * 是否存在指定对象。
     * @param item 要查询的对象键。
     * @returns 若该对象已插入则为 `true`。
     */
    has(item: T): boolean { return this.samples.has(item); }

    /**
     * 新增点或替换同键对象的位置。
     * @param item 对象的唯一键。
     * @param point 新位置坐标，会被复制为快照。
     * @returns 当前 KD 树实例，便于链式调用。
     * @throws {RangeError} 当坐标无效时抛出。
     */
    insert(item: T, point: Point): this {
        const position = coordinates(point, this.dimensions);
        this.samples.set(item, { item, position, order: this.samples.get(item)?.order ?? this.order++ });
        this.root = undefined;
        return this;
    }

    /**
     * 更新已有点；不存在时返回 false。
     * @param item 要更新的对象键。
     * @param point 新位置坐标。
     * @returns 若对象存在并已更新则为 `true`，否则为 `false`。
     * @throws {RangeError} 当坐标无效时抛出。
     */
    update(item: T, point: Point): boolean {
        if (!this.has(item)) return false;
        this.insert(item, point);
        return true;
    }

    /**
     * 删除指定点。
     * @param item 要删除的对象键。
     * @returns 若找到并删除该点则为 `true`。
     */
    remove(item: T): boolean {
        if (!this.samples.delete(item)) return false;
        this.root = undefined;
        return true;
    }

    /**
     * 清空所有点。
     * @returns 无返回值。
     */
    clear(): void {
        this.samples.clear();
        this.order = 0;
        this.root = undefined;
    }

    /**
     * 批量修改后可调用此方法提前建立平衡树。
     * @returns 无返回值。
     */
    rebuild(): void {
        /**
         * 递归以当前轴的坐标中位数构建平衡子树。
         * @param points 当前子树包含的点样本。
         * @param axis 当前分裂轴下标。
         * @returns 子树根节点；空数组返回 `undefined`。
         */
        const build = (points: Sample<T>[], axis: number): Node<T> | undefined => {
            if (!points.length) return;
            points.sort((a, b) => a.position[axis] - b.position[axis]);
            const mid = Math.floor(points.length / 2), next = (axis + 1) % this.dimensions;
            return {
                sample: points[mid], axis,
                left: build(points.slice(0, mid), next),
                right: build(points.slice(mid + 1), next)
            };
        };
        this.root = build([...this.samples.values()], 0);
    }

    /**
     * 首次查询前按需建立索引。
     * @returns 无返回值。
     */
    private prepare(): void { if (!this.root && this.size) this.rebuild(); }

    /**
     * 查询落在闭包围盒内的对象。
     * @param bounds 查询包围盒，边界上的点也包含在内。
     * @returns 包围盒内的对象键数组，顺序未指定。
     */
    query(bounds: Bounds): T[] {
        const { lo, hi } = snapshot(bounds, this.dimensions), result: T[] = [];
        this.prepare();
        /**
         * 按轴剪枝遍历子树并收集范围内的对象键。
         * @param node 当前访问的子树节点。
         * @returns 无返回值。
         */
        function visit(node: Node<T> | undefined): void {
            if (!node) return;
            const { axis, sample } = node;
            if (sample.position.every((n, i) => n >= lo[i] && n <= hi[i])) result.push(sample.item);
            if (lo[axis] <= sample.position[axis]) visit(node.left);
            if (hi[axis] >= sample.position[axis]) visit(node.right);
        }
        visit(this.root);
        return result;
    }

    /**
     * 最近对象；等距时返回先插入者，半径内无对象时返回 null。
     * @param point 查询点坐标。
     * @param maxDistance 允许的最大欧氏距离，默认无穷大。
     * @returns 最近的对象键，未找到时为 `null`。
     * @throws {RangeError} 当坐标无效或搜索半径非法时抛出。
     */
    nearest(point: Point, maxDistance = Infinity): T | null {
        const result = this.kNearest(point, 1, maxDistance);
        return result.length ? result[0] : null;
    }

    /**
     * 按距离从近到远返回半径内至多 k 个对象；等距时按插入顺序。
     * @param point 查询点坐标。
     * @param k 最多返回的对象数量，可为 0。
     * @param maxDistance 允许的最大欧氏距离，默认无穷大。
     * @returns 最近的对象键数组，长度不超过 `k`。
     * @throws {RangeError} 当 k 不是非负整数、半径非法或坐标无效时抛出。
     */
    kNearest(point: Point, k: number, maxDistance = Infinity): T[] {
        if (!Number.isSafeInteger(k) || k < 0) throw new RangeError('k 必须为非负整数');
        if (!(maxDistance >= 0)) throw new RangeError('搜索半径必须非负');
        const target = coordinates(point, this.dimensions), heap: Neighbor<T>[] = [];
        if (!k) return [];
        this.prepare();
        /**
         * 深度优先搜索并利用当前候选半径剪枝另一侧子树。
         * @param node 当前访问的子树节点。
         * @returns 无返回值。
         */
        function visit(node: Node<T> | undefined): void {
            if (!node) return;
            const { sample, axis } = node, p = sample.position;
            const delta = target[axis] - p[axis];
            const distance = Math.hypot(target[0] - p[0], target[1] - p[1], target.length === 3 ? target[2] - p[2] : 0);
            if (distance <= maxDistance) offer(heap, { sample, distance }, k);
            visit(delta <= 0 ? node.left : node.right);
            const limit = heap.length === k ? heap[0].distance : maxDistance;
            if (Math.abs(delta) <= limit) visit(delta <= 0 ? node.right : node.left);
        }
        visit(this.root);
        return heap.sort(compare).map(n => n.sample.item);
    }

    /**
     * 返回闭圆或闭球内所有对象，按距离升序排列。
     * @param point 圆心或球心坐标。
     * @param radius 非负搜索半径。
     * @returns 半径内的所有对象键，按距离升序排列。
     * @throws {RangeError} 当半径非法或坐标无效时抛出。
     */
    queryRadius(point: Point, radius: number): T[] { return this.kNearest(point, this.size, radius); }
}
