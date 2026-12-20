import { BoxIndex, type Bounds, type Box, type Point3 } from '../spatial/common.js';
import type { SpatialRay, SpatialRayHit } from '../spatial/bvh.js';
/** 建树条目来源：可迭代对象，每项包含载荷与三维包围盒。 */
type Seed<T> = Iterable<{
    /** 存入节点的用户载荷。 */
    item: T;
    /** 该载荷的三维包围盒。 */
    bounds: Bounds<Point3>;
}>;
/** 分支节点最多容纳的子节点数。 */
type Width = 2 | 4 | 8;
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
/** 扁平前序包围盒树的抽象基类，提供构建、空间查询与射线检测。 */
declare abstract class FlatBVH<T> extends BoxIndex<T, Point3> {
    readonly width: Width;
    /** 缓存的内部树，编辑后置空并在下次查询时重建。 */
    private built?;
    /**
     * 创建扁平 BVH 实例，并可选地写入初始条目。
     * @param width 分支节点宽度。
     * @param entries 可选的初始建树条目。
     */
    protected constructor(width: Width, entries?: Seed<T>);
    /** 在插入条目后使缓存的树失效。 */
    protected add(): void;
    /** 在删除条目后使缓存的树失效。 */
    protected drop(): void;
    /** 在清空全部条目后使缓存的树失效。 */
    protected reset(): void;
    /** 预先构建；否则编辑后首次查询自动重建。 */
    rebuild(): void;
    /**
     * 获取当前内部树，尚未构建时先自动重建。
     * @returns 最新的内部树结构。
     */
    protected get tree(): Tree<T>;
    /**
     * 获取树高，按边数计，空树为 0。
     * @returns 树的高度。
     */
    get height(): number;
    /**
     * 获取节点总数。
     * @returns 当前树的节点数量。
     */
    get nodeCount(): number;
    /**
     * 查询包围盒与给定盒相交的全部载荷。
     * @param box 查询用三维包围盒。
     * @returns 与查询盒相交的载荷列表，顺序为树的前序遍历顺序。
     */
    protected search(box: Box): T[];
    /**
     * 计算射线与所有包围盒的交点，全部命中按世界距离、插入顺序排序。零方向为点查询。
     * @param ray 查询射线，起点与方向支持任意可迭代坐标形式。
     * @param maxDistance 最大命中距离，默认 `Infinity`。
     * @returns 按距离升序排列的命中列表，每项包含 `item` 与 `distance`。
     */
    raycast(ray: SpatialRay, maxDistance?: number): SpatialRayHit<T>[];
    /**
     * 查询射线最近的一次命中；最近命中会缩短对后续子树的最大搜索距离。
     * @param ray 查询射线，起点与方向支持任意可迭代坐标形式。
     * @param maxDistance 最大命中距离，默认 `Infinity`。
     * @returns 最近命中项；没有命中时返回 `null`。
     */
    raycastFirst(ray: SpatialRay, maxDistance?: number): SpatialRayHit<T> | null;
    /**
     * 批量查询射线，每条射线只返回最近命中。输入按 ox,oy,oz,dx,dy,dz 紧密排列。
     * @param rays 六元组紧密排列的 `Float32Array` 射线数组。
     * @param maxDistance 最大命中距离，默认 `Infinity`。
     * @returns 包含载荷列表、命中下标与命中距离的批处理结果。
     */
    raycastBatch(rays: Float32Array, maxDistance?: number): SpatialRayBatchResult<T>;
    /**
     * 异步批量查询射线：GPU 以 f32 计算；未启用、低于阈值或预算不足时按调用时的树快照回退 CPU。
     * @param rays 六元组紧密排列的 `Float32Array` 射线数组。
     * @param maxDistance 最大命中距离，默认 `Infinity`；需能被 float32 表示才走 GPU。
     * @returns 解析为每条射线最近命中的批处理结果。
     */
    raycastBatchAsync(rays: Float32Array, maxDistance?: number): Promise<SpatialRayBatchResult<T>>;
}
/** 最长质心轴等分的四叉 BVH。 */
export declare class BVH4<T = unknown> extends FlatBVH<T> {
    /**
     * 创建四叉 BVH 实例。
     * @param entries 可选的初始建树条目。
     */
    constructor(entries?: Seed<T>);
}
/** 最长质心轴等分的八叉 BVH。 */
export declare class BVH8<T = unknown> extends FlatBVH<T> {
    /**
     * 创建八叉 BVH 实例。
     * @param entries 可选的初始建树条目。
     */
    constructor(entries?: Seed<T>);
}
/** 三维 Morton 基数排序、公共前缀划分、紧凑前序节点的二叉 LBVH。 */
export declare class LinearBVH<T = unknown> extends FlatBVH<T> {
    /**
     * 创建二叉 LBVH 实例。
     * @param entries 可选的初始建树条目。
     */
    constructor(entries?: Seed<T>);
}
/** 可导出常驻 GPU 遍历数据的 LBVH。调用方上传一次，树编辑后重新打包上传。 */
export declare class GPUBVH<T = unknown> extends LinearBVH<T> {
    /**
     * 返回独立快照；坐标舍入为 float32。
     * @returns 可上传至 GPU 的打包节点数据快照。
     */
    packGPU(): PackedBVH<T>;
}
/** 紧密排列的网格坐标批处理。同步自动选择 SIMD/JS，异步优先按配置尝试 GPU。 */
export declare class SpatialBatch {
    /**
     * 计算三维 Morton 码：每个坐标 0..1023，x 占最低位，与 MortonCode.encode3D 一致。
     * @param xyz 紧密排列的无符号整数 xyz 三元组，各分量范围 `0..1023`。
     * @param output 可选输出数组，长度为点数；省略时自动新建。
     * @returns 每个点一个 30 位 Morton 码的输出数组。
     */
    static morton3D(xyz: Uint32Array, output?: Uint32Array): Uint32Array;
    /**
     * 异步计算三维 Morton 码，允许时优先使用 GPU。
     * @param xyz 紧密排列的无符号整数 xyz 三元组，各分量范围 `0..1023`。
     * @param output 可选输出数组，长度为点数；省略时自动新建。
     * @returns 解析为每个点一个 Morton 码的输出数组。
     */
    static morton3DAsync(xyz: Uint32Array, output?: Uint32Array): Promise<Uint32Array>;
    /**
     * 对有符号网格索引按三轴素数乘积异或计算三维哈希。哈希可碰撞，不能单独作为相等判断。
     * @param xyz 紧密排列的有符号整数 xyz 三元组。
     * @param output 可选输出数组，长度为点数；省略时自动新建。
     * @returns 每个点一个 32 位哈希值的输出数组。
     */
    static hash3D(xyz: Int32Array, output?: Uint32Array): Uint32Array;
    /**
     * 异步计算三维哈希键，允许时优先使用 GPU。
     * @param xyz 紧密排列的有符号整数 xyz 三元组。
     * @param output 可选输出数组，长度为点数；省略时自动新建。
     * @returns 解析为每个点一个哈希值的输出数组。
     */
    static hash3DAsync(xyz: Int32Array, output?: Uint32Array): Promise<Uint32Array>;
}
export {};
