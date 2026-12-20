/// <reference types="@webgpu/types" preserve="true" />
import { type GPURecorder } from './gpu.js';
/**
 * 创建常驻 WebGPU 空间批处理执行器，仅录制调度；输入、输出缓冲区需为互不冲突的 `STORAGE` 缓冲区，资源生命周期归调用者。
 * @param rec GPU 调度记录器。
 * @returns 包含 `raycastBVH`、`morton3D` 和 `hash3D` 方法的常驻空间执行器对象。
 */
export declare function createSpatialGPU(rec: GPURecorder): {
    /**
     * 在 `GPUBVH.packGPU().nodes` 常驻缓冲上遍历 BVH 进行批量射线求交；射线为 6 个 f32（`ox,oy,oz,dx,dy,dz`），
     * 输出每条 8 字节 `[item:i32,distance:f32]`，未命中为 -1、Infinity。所有输入坐标需有限。
     * @param nodes 只读 BVH 节点存储缓冲区（`GPUBVH.packGPU().nodes` 布局），每节点 32 字节。
     * @param nodeCount 节点数量。
     * @param rays 只读射线存储缓冲区，每条 6 个 f32（原点 xyz、方向 xyz）。
     * @param output 只写输出存储缓冲区，每条 8 字节（命中项 i32 与距离 f32）。
     * @param count 射线数量。
     * @param maxDistance 最大命中距离，须为非负数，默认 `Infinity`。
     */
    raycastBVH(nodes: GPUBuffer, nodeCount: number, rays: GPUBuffer, output: GPUBuffer, count: number, maxDistance?: number): void;
    /**
     * 将 `u32` 坐标三元组（每轴取低 10 位）编码为每点一个 `u32` Morton 键。
     * @param input 只读输入存储缓冲区，每点 3 个 u32（xyz）。
     * @param output 只写输出存储缓冲区，每点 1 个 u32 Morton 键。
     * @param count 点数量。
     */
    morton3D(input: GPUBuffer, output: GPUBuffer, count: number): void;
    /**
     * 将 `i32` 网格索引三元组编码为每格一个 `u32` 空间哈希值。
     * @param input 只读输入存储缓冲区，每格 3 个 i32（xyz）。
     * @param output 只写输出存储缓冲区，每格 1 个 u32 哈希值。
     * @param count 网格单元数量。
     */
    hash3D(input: GPUBuffer, output: GPUBuffer, count: number): void;
};
