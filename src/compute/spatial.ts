import { BoxIndex, coordinates, type Bounds, type Box, type Entry, type Point3 } from '../spatial/common.js';
import type { SpatialRay, SpatialRayHit } from '../spatial/bvh.js';
import { canGPU, measureJS, runGPU, trySIMD } from './runtime.js';

/** 建树条目来源：可迭代对象，每项包含载荷与三维包围盒。 */
type Seed<T> = Iterable<{
    /** 存入节点的用户载荷。 */
    item: T;
    /** 该载荷的三维包围盒。 */
    bounds: Bounds<Point3>;
}>;
/** 分支节点最多容纳的子节点数。 */
type Width = 2 | 4 | 8;
const BRANCH = 0xffffffff;
const TRACE = 'spatial-raycast', MORTON = 'spatial-morton3d', HASH = 'spatial-hash3d';

/** indices 指向建树时按插入顺序排列的 items；未命中对应 -1 和 Infinity。 */
export interface SpatialRayBatchResult<T> {
    /** 建树时按插入顺序排列的原始载荷。 */
    readonly items: readonly T[];
    /** 每条射线命中的载荷下标，未命中为 `-1`。 */
    readonly indices: Int32Array;
    /** 每条射线的命中距离，未命中为 `Infinity`。 */
    readonly distances: Float32Array;
}

/** GPU 上传快照。每节点 32 字节：[min.xyz:f32, item:u32, max.xyz:f32, escape:u32]。
 * 内节点 item=0xffffffff；escape 为此子树外第一个节点的下标。 */
export interface PackedBVH<T = unknown> {
    /** 紧密排列的节点数据，每节点 8 个 32 位字（32 字节）。 */
    readonly nodes: Uint32Array;
    /** 节点总数。 */
    readonly nodeCount: number;
    /** 按插入顺序排列的原始载荷。 */
    readonly items: readonly T[];
}

// 深度优先前序。命中分支直接 +1；未命中跳至 escape，不保存子指针或遍历栈。
/** 扁平前序 BVH 的内部存储结构。 */
interface Tree<T> {
    /** 每节点 6 个 float64 包围盒分量，按 min.xyz、max.xyz 排列。 */
    bounds: Float64Array;
    /** 每个节点对应的逃逸下标：其子树之外第一个节点的位置。 */
    escape: Uint32Array;
    /** 叶节点保存载荷下标，分支节点为 `BRANCH`。 */
    leaf: Uint32Array;
    /** 按插入顺序排列的原始载荷。 */
    items: readonly T[];
    /** 树的高度，按边数计，空树为 0。 */
    height: number;
}

/**
 * 计算包围盒在第 `k` 轴上的中心坐标。
 * @param box 三维包围盒。
 * @param k 轴下标 0、1 或 2。
 * @returns 该轴上的中心坐标。
 */
function center(box: Box, k: number) { return box.lo[k] * .5 + box.hi[k] * .5; }

/**
 * 按质心三维 Morton 码对条目进行稳定基数排序，并原地更新 `order`。
 * @param entries 待排序的建树条目。
 * @param order 初始为插入顺序的下标数组，会被重排为 Morton 顺序。
 * @returns 按原始条目下标索引的 30 位 Morton 码数组。
 */
function mortonOrder<T>(entries: Entry<T>[], order: Uint32Array): Uint32Array {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const {box} of entries) for (let k = 0; k < 3; k++) {
        const x = center(box, k);
        lo[k] = Math.min(lo[k], x);
        hi[k] = Math.max(hi[k], x);
    }
    const xyz = new Uint32Array(entries.length * 3);
    for (let i = 0; i < entries.length; i++) for (let k = 0; k < 3; k++) {
        const x = center(entries[i].box, k), range = hi[k] - lo[k];
        // 跨越正负极大坐标时，先缩放避免跨度溢出。
        const t = !range ? 0 : Number.isFinite(range) ? (x - lo[k]) / range :
            (x * .5 - lo[k] * .5) / (hi[k] * .5 - lo[k] * .5);
        xyz[3 * i + k] = Math.min(1023, Math.floor(t * 1024));
    }
    const codes = SpatialBatch.morton3D(xyz);
    // 30 位键，三趟稳定基数排序，重码保持插入顺序。
    let src = order, dst: Uint32Array = new Uint32Array(order.length);
    const bins = new Uint32Array(1024);
    for (let shift = 0; shift < 30; shift += 10) {
        bins.fill(0);
        for (const id of src) bins[(codes[id] >>> shift) & 1023]++;
        let offset = 0;
        for (let i = 0; i < bins.length; i++) {
            const n = bins[i]; bins[i] = offset; offset += n;
        }
        for (const id of src) dst[bins[(codes[id] >>> shift) & 1023]++] = id;
        [src, dst] = [dst, src];
    }
    order.set(src);
    return codes;
}

// 按两端 Morton 键的最高不同位划分；重码区间二分，避免退化为单链。
/**
 * 按区间两端 Morton 码的最高不同位划分区间；重码区间直接二分以避免退化。
 * @param order 按 Morton 码排序的载荷下标数组。
 * @param codes 各载荷对应的 Morton 码。
 * @param first 区间起始下标（含）。
 * @param end 区间结束下标（不含）。
 * @returns 左右子区间之间的分界下标。
 */
function split(order: Uint32Array, codes: Uint32Array, first: number, end: number) {
    const diff = codes[order[first]] ^ codes[order[end - 1]];
    if (!diff) return first + Math.floor((end - first) / 2);
    const bit = 1 << (31 - Math.clz32(diff));
    let low = first, high = end - 1;
    while (high - low > 1) {
        const mid = low + Math.floor((high - low) / 2);
        if (codes[order[mid]] & bit) high = mid;
        else low = mid;
    }
    return high;
}

/**
 * 按指定分叉宽度构建扁平前序包围盒树。
 * @param entries 建树条目列表。
 * @param width 分支节点宽度，2 表示使用 Morton 码划分的二叉树。
 * @returns 构建完成的内部树结构，载荷数组已冻结。
 */
function build<T>(entries: Entry<T>[], width: Width): Tree<T> {
    const n = entries.length;
    if (n > 0x7fffffff) throw new RangeError('BVH 对象过多');
    const order = new Uint32Array(n);
    for (let i = 0; i < n; i++) order[i] = i;
    const codes = width === 2 && n > 1 ? mortonOrder(entries, order) : null;
    // 等分的宽树在每层最多只有两种区间长度。按长度记忆化，精确分配节点。
    const sizes = new Map<number, number>();
    /**
     * 估算包含 `m` 个条目的子树所需节点数，并按条目数记忆化。
     * @param m 子树叶条目数。
     * @returns 该子树占用的节点总数。
     */
    function count(m: number): number {
        if (m <= 1) return m;
        if (width === 2) return 2 * m - 1;
        const cached = sizes.get(m);
        if (cached !== undefined) return cached;
        const groups = Math.min(width, m), q = Math.floor(m / groups), r = m % groups;
        const size = 1 + (groups - r) * count(q) + (r ? r * count(q + 1) : 0);
        sizes.set(m, size);
        return size;
    }
    const size = count(n), bounds = new Float64Array(6 * size);
    const escape = new Uint32Array(size), leaf = new Uint32Array(size);
    let cursor = 0, height = 0;
    /**
     * 前序写入一个子树节点并递归构建其子节点。
     * @param first 当前区间起始下标（含）。
     * @param end 当前区间结束下标（不含）。
     * @param depth 当前节点深度，用于统计树高。
     */
    function visit(first: number, end: number, depth: number): void {
        const node = cursor++, p = node * 6, m = end - first;
        if (m === 1) {
            const id = order[first], box = entries[id].box;
            leaf[node] = id;
            bounds.set(box.lo, p); bounds.set(box.hi, p + 3);
            height = Math.max(height, depth);
        } else {
            leaf[node] = BRANCH;
            if (codes) {
                const mid = split(order, codes, first, end);
                visit(first, mid, depth + 1);
                visit(mid, end, depth + 1);
            } else {
                const groups = Math.min(width, m);
                if (groups < m) {
                    let axis = 0, widest = -1;
                    for (let k = 0; k < 3; k++) {
                        let lo = Infinity, hi = -Infinity;
                        for (let i = first; i < end; i++) {
                            const x = center(entries[order[i]].box, k);
                            lo = Math.min(lo, x); hi = Math.max(hi, x);
                        }
                        if (hi - lo > widest) { widest = hi - lo; axis = k; }
                    }
                    order.subarray(first, end).sort((a, b) => center(entries[a].box, axis) - center(entries[b].box, axis));
                }
                let start = first;
                for (let g = 1; g <= groups; g++) {
                    const stop = first + Math.floor(m * g / groups);
                    visit(start, stop, depth + 1);
                    start = stop;
                }
            }
            // 聚合只读直接子节点，LBVH 即使前缀不均衡也只访问每条边一次。
            bounds.copyWithin(p, p + 6, p + 12);
            for (let child = escape[node + 1]; child < cursor; child = escape[child]) {
                for (let k = 0; k < 3; k++) {
                    bounds[p + k] = Math.min(bounds[p + k], bounds[6 * child + k]);
                    bounds[p + 3 + k] = Math.max(bounds[p + 3 + k], bounds[6 * child + 3 + k]);
                }
            }
        }
        escape[node] = cursor;
    }
    if (n) visit(0, n, 0);
    return { bounds, escape, leaf, height, items: Object.freeze(entries.map(e => e.item)) };
}

/**
 * 将内部树打包为 GPU 可直接上传的 32 字节节点快照。
 * @param tree 待打包的内部树。
 * @returns 节点数据已按 float32 坐标舍入的 GPU 快照。
 */
function pack<T>(tree: Tree<T>): PackedBVH<T> {
    const nodeCount = tree.leaf.length, nodes = new Uint32Array(nodeCount * 8);
    const f = new Float32Array(nodes.buffer);
    for (let i = 0; i < nodeCount; i++) {
        for (let k = 0; k < 6; k++) {
            const x = Math.fround(tree.bounds[6 * i + k]);
            if (!Number.isFinite(x)) throw new RangeError('GPU BVH 坐标超出 float32 范围');
            f[8 * i + k + (k >= 3 ? 1 : 0)] = x;
        }
        nodes[8 * i + 3] = tree.leaf[i];
        nodes[8 * i + 7] = tree.escape[i];
    }
    return { nodes, nodeCount, items: tree.items };
}

/**
 * 校验最大射线距离是否为非负数。
 * @param d 待校验的最大距离。
 */
function distanceLimit(d: number) {
    if (typeof d !== 'number' || !(d >= 0)) throw new RangeError('最大射线距离必须非负');
}
/**
 * 校验批处理射线数组的格式与分量有限性，并返回射线数量。
 * @param rays 紧密排列的六元组射线数组 `ox,oy,oz,dx,dy,dz`。
 * @param limit 最大射线距离，必须为非负数。
 * @returns 射线数量。
 */
function checkRays(rays: Float32Array, limit: number) {
    distanceLimit(limit);
    if (!(rays instanceof Float32Array) || rays.length % 6) throw new RangeError('射线必须是六元组 Float32Array');
    for (const x of rays) if (!Number.isFinite(x)) throw new RangeError('射线分量必须有限');
    return rays.length / 6;
}

/** 单条射线的命中记录。 */
type Hit = {
    /** 命中的载荷下标，未命中为 `-1`。 */
    index: number;
    /** 命中距离，未命中为 `Infinity`。 */
    distance: number;
};
/**
 * 遍历 BVH 求单条射线的命中结果；提供 `all` 时收集全部命中，否则只保留最近的命中。
 * @param tree 待遍历的内部树。
 * @param rays 射线数组，`p` 指向当前射线的起点与方向分量。
 * @param p 当前射线六元组在 `rays` 中的起始下标。
 * @param limit 最大搜索距离。
 * @param best 接收最近命中的可变记录；多个命中距离相同时取载荷下标较小者。
 * @param all 可选收集数组，提供时所有位于 `limit` 内的命中都会追加到其中。
 */
function trace<T>(tree: Tree<T>, rays: ArrayLike<number>, p: number, limit: number, best: Hit, all?: Hit[]) {
    const { bounds, escape, leaf } = tree;
    let dx = rays[p + 3], dy = rays[p + 4], dz = rays[p + 5];
    let length = Math.hypot(dx, dy, dz);
    if (!Number.isFinite(length)) {
        const s = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
        dx /= s; dy /= s; dz /= s;
        length = Math.hypot(dx, dy, dz);
    }
    if (length) { dx /= length; dy /= length; dz /= length; }
    best.index = -1; best.distance = Infinity;
    traversal: for (let i = 0; i < leaf.length;) {
        let near = 0, far = limit;
        for (let k = 0; k < 3; k++) {
            const d = k === 0 ? dx : k === 1 ? dy : dz, o = rays[p + k];
            const lo = bounds[6 * i + k], hi = bounds[6 * i + k + 3];
            if (d === 0) {
                if (o >= lo && o <= hi) continue;
            } else {
                const a = (lo - o) / d, b = (hi - o) / d;
                near = Math.max(near, Math.min(a, b));
                far = Math.min(far, Math.max(a, b));
                if (near <= far && near !== Infinity) continue;
            }
            i = escape[i];
            continue traversal;
        }
        const id = leaf[i++];
        if (id === BRANCH) continue;
        if (all) all.push({ index: id, distance: near });
        else if (near < best.distance || (near === best.distance && id < best.index)) {
            best.index = id;
            best.distance = limit = near;
        }
    }
}

/**
 * 在 CPU 上批量追踪射线，返回每条射线的最近命中。
 * @param tree 待遍历的内部树。
 * @param rays 紧密排列的六元组射线数组。
 * @param n 射线数量。
 * @param limit 最大搜索距离。
 * @returns 包含原始载荷、命中下标与命中距离的批处理结果。
 */
function batch<T>(tree: Tree<T>, rays: Float32Array, n: number, limit: number): SpatialRayBatchResult<T> {
    return measureJS(TRACE, n, () => {
        const indices = new Int32Array(n), distances = new Float32Array(n);
        const hit = { index: -1, distance: Infinity };
        for (let i = 0; i < n; i++) {
            trace(tree, rays, 6 * i, limit, hit);
            indices[i] = hit.index;
            distances[i] = hit.distance;
        }
        return { items: tree.items, indices, distances };
    });
}

/** 扁平前序包围盒树的抽象基类，提供构建、空间查询与射线检测。 */
abstract class FlatBVH<T> extends BoxIndex<T, Point3> {
    /** 缓存的内部树，编辑后置空并在下次查询时重建。 */
    private built?: Tree<T>;
    /**
     * 创建扁平 BVH 实例，并可选地写入初始条目。
     * @param width 分支节点宽度。
     * @param entries 可选的初始建树条目。
     */
    protected constructor(readonly width: Width, entries?: Seed<T>) {
        super(3);
        if (entries) for (const { item, bounds } of entries) this.insert(item, bounds);
    }
    /** 在插入条目后使缓存的树失效。 */
    protected add() { this.built = undefined; }
    /** 在删除条目后使缓存的树失效。 */
    protected drop() { this.built = undefined; }
    /** 在清空全部条目后使缓存的树失效。 */
    protected reset() { this.built = undefined; }
    /** 预先构建；否则编辑后首次查询自动重建。 */
    rebuild(): void { this.built = build([...this.entries.values()], this.width); }
    /**
     * 获取当前内部树，尚未构建时先自动重建。
     * @returns 最新的内部树结构。
     */
    protected get tree(): Tree<T> {
        if (!this.built) this.rebuild();
        return this.built!;
    }
    /**
     * 获取树高，按边数计，空树为 0。
     * @returns 树的高度。
     */
    get height(): number { return this.tree.height; }
    /**
     * 获取节点总数。
     * @returns 当前树的节点数量。
     */
    get nodeCount(): number { return this.tree.leaf.length; }
    /**
     * 查询包围盒与给定盒相交的全部载荷。
     * @param box 查询用三维包围盒。
     * @returns 与查询盒相交的载荷列表，顺序为树的前序遍历顺序。
     */
    protected search(box: Box): T[] {
        const { bounds, escape, leaf, items } = this.tree;
        const output: T[] = [];
        for (let i = 0; i < leaf.length;) {
            const p = 6 * i;
            if (bounds[p] > box.hi[0] || bounds[p + 3] < box.lo[0] ||
                bounds[p + 1] > box.hi[1] || bounds[p + 4] < box.lo[1] ||
                bounds[p + 2] > box.hi[2] || bounds[p + 5] < box.lo[2]) {
                i = escape[i];
            } else {
                const id = leaf[i++];
                if (id !== BRANCH) output.push(items[id]);
            }
        }
        return output;
    }
    /**
     * 计算射线与所有包围盒的交点，全部命中按世界距离、插入顺序排序。零方向为点查询。
     * @param ray 查询射线，起点与方向支持任意可迭代坐标形式。
     * @param maxDistance 最大命中距离，默认 `Infinity`。
     * @returns 按距离升序排列的命中列表，每项包含 `item` 与 `distance`。
     */
    raycast(ray: SpatialRay, maxDistance = Infinity): SpatialRayHit<T>[] {
        distanceLimit(maxDistance);
        const tree = this.tree, hits: Hit[] = [];
        trace(tree, [...coordinates(ray.position, 3), ...coordinates(ray.direction, 3)], 0, maxDistance,
            {index: -1, distance: Infinity}, hits);
        return hits.sort((a, b) => a.distance - b.distance || a.index - b.index)
            .map(({ index, distance }) => ({ item: tree.items[index], distance }));
    }
    /**
     * 查询射线最近的一次命中；最近命中会缩短对后续子树的最大搜索距离。
     * @param ray 查询射线，起点与方向支持任意可迭代坐标形式。
     * @param maxDistance 最大命中距离，默认 `Infinity`。
     * @returns 最近命中项；没有命中时返回 `null`。
     */
    raycastFirst(ray: SpatialRay, maxDistance = Infinity): SpatialRayHit<T> | null {
        distanceLimit(maxDistance);
        const tree = this.tree, best = { index: -1, distance: Infinity };
        trace(tree, [...coordinates(ray.position, 3), ...coordinates(ray.direction, 3)], 0, maxDistance, best);
        return best.index < 0 ? null : { item: tree.items[best.index], distance: best.distance };
    }
    /**
     * 批量查询射线，每条射线只返回最近命中。输入按 ox,oy,oz,dx,dy,dz 紧密排列。
     * @param rays 六元组紧密排列的 `Float32Array` 射线数组。
     * @param maxDistance 最大命中距离，默认 `Infinity`。
     * @returns 包含载荷列表、命中下标与命中距离的批处理结果。
     */
    raycastBatch(rays: Float32Array, maxDistance = Infinity): SpatialRayBatchResult<T> {
        const n = checkRays(rays, maxDistance);
        return batch(this.tree, rays, n, maxDistance);
    }
    /**
     * 异步批量查询射线：GPU 以 f32 计算；未启用、低于阈值或预算不足时按调用时的树快照回退 CPU。
     * @param rays 六元组紧密排列的 `Float32Array` 射线数组。
     * @param maxDistance 最大命中距离，默认 `Infinity`；需能被 float32 表示才走 GPU。
     * @returns 解析为每条射线最近命中的批处理结果。
     */
    async raycastBatchAsync(rays: Float32Array, maxDistance = Infinity): Promise<SpatialRayBatchResult<T>> {
        const n = checkRays(rays, maxDistance), tree = this.tree;
        if (tree.leaf.length && canGPU(TRACE, n) && (maxDistance === Infinity || Number.isFinite(Math.fround(maxDistance))) &&
            tree.bounds.every(x => Number.isFinite(Math.fround(x)))) {
            const { createSpatialGPU } = await import('./spatial-gpu.js');
            const { nodes, nodeCount } = pack(tree), out = new Uint32Array(n * 2);
            if (await runGPU(TRACE, n, [nodes, rays], out, (rec, [b, r], dst) =>
                createSpatialGPU(rec).raycastBVH(b, nodeCount, r, dst, n, maxDistance))) {
                const indices = new Int32Array(n), distances = new Float32Array(n), f = new Float32Array(out.buffer);
                for (let i = 0; i < n; i++) {
                    indices[i] = out[i * 2]; distances[i] = f[i * 2 + 1];
                }
                return { items: tree.items, indices, distances };
            }
        }
        return batch(tree, rays, n, maxDistance);
    }
}

/** 最长质心轴等分的四叉 BVH。 */
export class BVH4<T = unknown> extends FlatBVH<T> {
    /**
     * 创建四叉 BVH 实例。
     * @param entries 可选的初始建树条目。
     */
    constructor(entries?: Seed<T>) { super(4, entries); }
}
/** 最长质心轴等分的八叉 BVH。 */
export class BVH8<T = unknown> extends FlatBVH<T> {
    /**
     * 创建八叉 BVH 实例。
     * @param entries 可选的初始建树条目。
     */
    constructor(entries?: Seed<T>) { super(8, entries); }
}
/** 三维 Morton 基数排序、公共前缀划分、紧凑前序节点的二叉 LBVH。 */
export class LinearBVH<T = unknown> extends FlatBVH<T> {
    /**
     * 创建二叉 LBVH 实例。
     * @param entries 可选的初始建树条目。
     */
    constructor(entries?: Seed<T>) { super(2, entries); }
}
/** 可导出常驻 GPU 遍历数据的 LBVH。调用方上传一次，树编辑后重新打包上传。 */
export class GPUBVH<T = unknown> extends LinearBVH<T> {
    /**
     * 返回独立快照；坐标舍入为 float32。
     * @returns 可上传至 GPU 的打包节点数据快照。
     */
    packGPU(): PackedBVH<T> { return pack(this.tree); }
}

/**
 * 将 10 位整数分量按位展开并间隔插入零位，得到三维 Morton 码的单轴部分。
 * @param x 10 位无符号整数坐标分量。
 * @returns 位展开后的部分 Morton 码。
 */
function spread(x: number) {
    x = (x | x << 16) & 0x030000ff;
    x = (x | x << 8) & 0x0300f00f;
    x = (x | x << 4) & 0x030c30c3;
    return (x | x << 2) & 0x09249249;
}

/** 键计算函数接受的紧密排列整数坐标三元组数组。 */
type Grid = Uint32Array | Int32Array;
/**
 * 校验坐标批量输入的数组类型、长度与取值范围，并返回输出数组。
 * @param input 紧密排列的 xyz 整数三元组数组。
 * @param morton 是否计算 Morton 码；为真时要求 `Uint32Array` 且各分量不超过 1023。
 * @param output 可选输出数组，长度须等于点数。
 * @returns 通过校验的输出数组；未提供时自动新建。
 */
function validateKeys(input: Grid, morton: boolean, output?: Uint32Array) {
    if (!(morton ? input instanceof Uint32Array : input instanceof Int32Array) || input.length % 3)
        throw new RangeError('需要紧密排列的整数 xyz 三元组');
    if (morton) for (const x of input) if (x > 1023) throw new RangeError('Morton 各轴需为 10 位无符号整数');
    if (output && (!(output instanceof Uint32Array) || output.length !== input.length / 3))
        throw new RangeError('输出应为每点一个 Uint32');
    return output ?? new Uint32Array(input.length / 3);
}

/**
 * 同步计算 Morton 码或三维哈希键，优先尝试 SIMD 内核，否则走 JS 实现。
 * @param input 紧密排列的 xyz 整数三元组数组。
 * @param out 接收键值的输出数组。
 * @param morton 为真时计算 Morton 码，否则计算三轴素数乘积异或哈希。
 * @returns 写入键值后的 `out`。
 */
function keys(input: Grid, out: Uint32Array, morton: boolean) {
    const op = morton ? MORTON : HASH, n = out.length;
    if (trySIMD(op, n, morton ? 'spatialMorton3D' : 'spatialHash3D', [input], [out], [n])) return out;
    return measureJS(op, n, () => {
        const xyz = input.buffer === out.buffer && out.byteOffset > input.byteOffset &&
            out.byteOffset < input.byteOffset + input.byteLength ? input.slice() : input;
        for (let i = 0; i < n; i++) {
            const x = xyz[i * 3], y = xyz[i * 3 + 1], z = xyz[i * 3 + 2];
            out[i] = morton ? spread(x) | spread(y) << 1 | spread(z) << 2 :
                Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
        }
        return out;
    });
}
/**
 * 异步计算 Morton 码或三维哈希键，允许时优先使用 GPU，否则回退同步路径。
 * @param input 紧密排列的 xyz 整数三元组数组。
 * @param morton 为真时计算 Morton 码，否则计算三维哈希。
 * @param output 可选输出数组，长度须等于点数。
 * @returns 解析为写入键值的输出数组。
 */
async function keysAsync(input: Grid, morton: boolean, output?: Uint32Array) {
    const out = validateKeys(input, morton, output), op = morton ? MORTON : HASH;
    if (canGPU(op, out.length)) {
        const { createSpatialGPU } = await import('./spatial-gpu.js');
        if (await runGPU(op, out.length, [input], out, (rec, [xyz], dst) =>
            createSpatialGPU(rec)[morton ? 'morton3D' : 'hash3D'](xyz, dst, out.length))) return out;
    }
    return keys(input, out, morton);
}

/** 紧密排列的网格坐标批处理。同步自动选择 SIMD/JS，异步优先按配置尝试 GPU。 */
export class SpatialBatch {
    /**
     * 计算三维 Morton 码：每个坐标 0..1023，x 占最低位，与 MortonCode.encode3D 一致。
     * @param xyz 紧密排列的无符号整数 xyz 三元组，各分量范围 `0..1023`。
     * @param output 可选输出数组，长度为点数；省略时自动新建。
     * @returns 每个点一个 30 位 Morton 码的输出数组。
     */
    static morton3D(xyz: Uint32Array, output?: Uint32Array): Uint32Array {
        return keys(xyz, validateKeys(xyz, true, output), true);
    }
    /**
     * 异步计算三维 Morton 码，允许时优先使用 GPU。
     * @param xyz 紧密排列的无符号整数 xyz 三元组，各分量范围 `0..1023`。
     * @param output 可选输出数组，长度为点数；省略时自动新建。
     * @returns 解析为每个点一个 Morton 码的输出数组。
     */
    static morton3DAsync(xyz: Uint32Array, output?: Uint32Array): Promise<Uint32Array> {
        return keysAsync(xyz, true, output);
    }
    /**
     * 对有符号网格索引按三轴素数乘积异或计算三维哈希。哈希可碰撞，不能单独作为相等判断。
     * @param xyz 紧密排列的有符号整数 xyz 三元组。
     * @param output 可选输出数组，长度为点数；省略时自动新建。
     * @returns 每个点一个 32 位哈希值的输出数组。
     */
    static hash3D(xyz: Int32Array, output?: Uint32Array): Uint32Array {
        return keys(xyz, validateKeys(xyz, false, output), false);
    }
    /**
     * 异步计算三维哈希键，允许时优先使用 GPU。
     * @param xyz 紧密排列的有符号整数 xyz 三元组。
     * @param output 可选输出数组，长度为点数；省略时自动新建。
     * @returns 解析为每个点一个哈希值的输出数组。
     */
    static hash3DAsync(xyz: Int32Array, output?: Uint32Array): Promise<Uint32Array> {
        return keysAsync(xyz, false, output);
    }
}
