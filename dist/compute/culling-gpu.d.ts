/// <reference types="@webgpu/types" preserve="true" />
import { type GPURecorder } from './gpu.js';
import { type FrustumSource } from './culling.js';
/** 按查询形状缓存的两个裁剪 WGSL 内核。 */
declare const kernels: {
    testBoxes: string;
    testSpheres: string;
};
/**
 * 调度一次裁剪计算：校验缓冲区并写入固定大小的 uniform 参数。
 *
 * 固定大小 uniform 可避免为不同视图数重建管线。
 * @internal
 * @param rec GPU 调度记录器。
 * @param op 裁剪运算名称：`'testBoxes'` 或 `'testSpheres'`。
 * @param planes 由 `cullingPlanes` 生成的视锥平面数组（单精度路径）。
 * @param bounds 边界数据只读存储缓冲区。
 * @param visibility 可见性掩码读写存储缓冲区，不能与 `bounds` 相同。
 * @param count 记录数量。
 */
export declare function dispatchCulling(rec: GPURecorder, op: keyof typeof kernels, planes: Float32Array | Float64Array, bounds: GPUBuffer, visibility: GPUBuffer, count: number): void;
/**
 * 创建常驻 WebGPU 批量裁剪执行器；所有缓冲区均为紧密 AoS，输入须为有限且合法的有序边界，输出每条一个 u32。
 * @param rec GPU 调度记录器。
 * @returns 包含 `testBoxes`、`testSpheres`、`visibleIndices` 和 `selectLOD` 方法的常驻裁剪执行器对象。
 */
export declare function createCullingGPU(rec: GPURecorder): {
    /**
     * 测试多条 AABB 在视图中的可见性，每条输入为 6 个 f32：`minXYZ`、`maxXYZ`。双眼传 `[leftEye, rightEye]`。
     * @param views 视图来源列表；立体裁剪时传 `[leftEye, rightEye]`。
     * @param bounds 只读边界存储缓冲区，每条 6 个 f32。
     * @param visibility 可见性输出存储缓冲区，每条 1 个 u32 掩码。
     * @param count 记录数量。
     */
    testBoxes(views: readonly FrustumSource[], bounds: GPUBuffer, visibility: GPUBuffer, count: number): void;
    /**
     * 测试多个包围球在视图中的可见性，每条输入为 4 个 f32：`centerXYZ`、非负 `radius`。
     * @param views 视图来源列表；立体裁剪时传 `[leftEye, rightEye]`。
     * @param bounds 只读边界存储缓冲区，每条 4 个 f32。
     * @param visibility 可见性输出存储缓冲区，每条 1 个 u32 掩码。
     * @param count 记录数量。
     */
    testSpheres(views: readonly FrustumSource[], bounds: GPUBuffer, visibility: GPUBuffer, count: number): void;
    /**
     * 稳定压缩出与 `viewMask` 有交集的索引到 `indices` 的有效前缀，并写全 `drawIndexedIndirect` 的五个参数。
     * `indirect` 需具备 `STORAGE | INDIRECT` 用途。
     * @param visibility 每条记录一个 u32 的可见性掩码输入缓冲区。
     * @param indices 输出索引缓冲区，不能与 `visibility` 相同。
     * @param indirect 间接绘制参数缓冲区，需独立且同时具备 `STORAGE` 与 `INDIRECT` 用途。
     * @param count 记录数量。
     * @param viewMask 参与筛选的视图位掩码，默认 `0xffffffff`。
     * @param indexCount 每个实例要绘制的索引数量，默认 0。
     * @param firstIndex 起始索引偏移，默认 0。
     * @param baseVertex 顶点编号基址，按 i32 位模式写入，默认 0。
     * @param firstInstance 起始实例编号，默认 0。
     */
    visibleIndices(visibility: GPUBuffer, indices: GPUBuffer, indirect: GPUBuffer, count: number, viewMask?: number, indexCount?: number, firstIndex?: number, baseVertex?: number, firstInstance?: number): void;
    /**
     * 按距离阈值选择细节级别：输入为 f32 距离，输出为 u32 级别，阈值在 f32 精度下须严格递增。
     * @param distances 每条记录一个 f32 的距离输入缓冲区。
     * @param lods 每条记录一个 u32 的细节级别输出缓冲区，不能与 `distances` 相同。
     * @param count 记录数量。
     * @param thresholds 严格递增的有限非负阈值数组，最多 255 个。
     */
    selectLOD(distances: GPUBuffer, lods: GPUBuffer, count: number, thresholds: ArrayLike<number>): void;
};
export {};
