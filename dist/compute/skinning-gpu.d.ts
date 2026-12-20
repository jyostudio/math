/// <reference types="@webgpu/types" preserve="true" />
import { type GPURecorder } from './gpu.js';
/**
 * 创建常驻 WebGPU 蒙皮执行器；由外层命令批统一提交，不读回设备数据。
 * @param rec GPU 调度记录器。
 * @returns 包含 `linearBlend`、`dualQuaternion` 和 `composeHierarchy` 方法的常驻蒙皮执行器对象。
 */
export declare function createSkinningGPU(rec: GPURecorder): {
    /**
     * 常驻线性混合蒙皮（LBS）。位置/输出为 `xyz` f32，索引 u32，非负有限权重 f32，行主序矩阵每骨骼 16 个 f32。
     * 索引与权重每顶点 `influences` 项。零权重跳过索引；设备端发现越界索引则保留该顶点。输出须独立。
     * @param positions 只读顶点位置存储缓冲区，每顶点 3 个 f32。
     * @param indices 只读骨骼索引存储缓冲区，每顶点 `influences` 个 u32。
     * @param weights 只读权重存储缓冲区，每顶点 `influences` 个 f32。
     * @param palette 只读骨骼矩阵调色板存储缓冲区，每骨骼 16 个 f32。
     * @param output 只写蒙皮结果存储缓冲区，不能与任一输入相同。
     * @param vertexCount 顶点数量。
     * @param influences 每顶点影响项数量。
     * @param boneCount 骨骼数量。
     */
    linearBlend(positions: GPUBuffer, indices: GPUBuffer, weights: GPUBuffer, palette: GPUBuffer, output: GPUBuffer, vertexCount: number, influences: number, boneCount: number): void;
    /**
     * 常驻对偶四元数蒙皮（DQS）。布局与 `linearBlend` 相同，但每骨骼为实部 `xyzw` + 对偶部 `xyzw` 共 8 个 f32，可未归一化。
     * @param positions 只读顶点位置存储缓冲区，每顶点 3 个 f32。
     * @param indices 只读骨骼索引存储缓冲区，每顶点 `influences` 个 u32。
     * @param weights 只读权重存储缓冲区，每顶点 `influences` 个 f32。
     * @param palette 只读对偶四元数调色板存储缓冲区，每骨骼 8 个 f32。
     * @param output 只写蒙皮结果存储缓冲区，不能与任一输入相同。
     * @param vertexCount 顶点数量。
     * @param influences 每顶点影响项数量。
     * @param boneCount 骨骼数量。
     */
    dualQuaternion(positions: GPUBuffer, indices: GPUBuffer, weights: GPUBuffer, palette: GPUBuffer, output: GPUBuffer, vertexCount: number, influences: number, boneCount: number): void;
    /**
     * 在命令批内按 `local × parentWorld` 合并层级。输入/输出为 16 个 f32 一组的矩阵，输出须独立；
     * 父编号为 i32，根为 -1。调用方保证设备端父表为无环森林；无 CPU 回读，非法外部父编号视为根。
     * @param local 只读局部矩阵存储缓冲区，每骨骼 16 个 f32。
     * @param parents 只读父编号存储缓冲区，每骨骼 1 个 i32，根为 -1。
     * @param output 只写组合结果存储缓冲区，不能与 `local` 或 `parents` 相同。
     * @param boneCount 骨骼数量。
     */
    composeHierarchy(local: GPUBuffer, parents: GPUBuffer, output: GPUBuffer, boneCount: number): void;
};
