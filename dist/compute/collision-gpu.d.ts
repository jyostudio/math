/// <reference types="@webgpu/types" preserve="true" />
import { type GPURecorder } from './gpu.js';
/** 单条记录在左侧、右侧，或两侧均为 count 条。 */
export type CollisionBroadcast = 'left' | 'right' | 'none';
/**
 * 创建常驻 GPU 碰撞查询执行器：(左缓冲, 右缓冲, 输出缓冲, count, broadcast = 'none')。
 * 所有缓冲须含 `STORAGE` 用途，输入为与 `CollisionBatch` 相同的紧密 f32 记录；输出为 f32 距离/坐标或 u32 掩码，不能与输入相同。
 * 传 `'left'` 用一条左记录测试 `count` 个右形体，`'right'` 则相反；不从缓冲容量猜测记录数。
 * @param rec GPU 调度记录器。
 * @returns 包含九种常驻碰撞查询方法的对象；每个方法接收左缓冲、右缓冲、输出缓冲、记录数及可选广播模式。
 */
export declare function createCollisionGPU(rec: GPURecorder): {
    /**
     * 射线与双面三角形 → f32 世界距离，未命中 +Infinity。
     * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
     * @param right 只读右输入缓冲区，每条三角形 9 个 f32（三个顶点 xyz）。
     * @param out 只写输出缓冲区，每条 1 个 f32 距离。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    rayTriangle: (left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast) => void;
    /**
     * 射线与球 → f32 世界距离。
     * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
     * @param right 只读右输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
     * @param out 只写输出缓冲区，每条 1 个 f32 距离。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    raySphere: (left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast) => void;
    /**
     * 射线与轴对齐盒 → f32 世界距离。
     * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
     * @param right 只读右输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
     * @param out 只写输出缓冲区，每条 1 个 f32 距离。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    rayBox: (left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast) => void;
    /**
     * 射线与胶囊 → f32 世界距离。
     * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
     * @param right 只读右输入缓冲区，每条胶囊 7 个 f32（两端点 xyz 与半径）。
     * @param out 只写输出缓冲区，每条 1 个 f32 距离。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    rayCapsule: (left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast) => void;
    /**
     * 球与球 → u32 相交掩码。
     * @param left 只读左输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
     * @param right 只读右输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
     * @param out 只写输出缓冲区，每条 1 个 u32 掩码。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    sphereSphere: (left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast) => void;
    /**
     * 球与轴对齐盒 → u32 相交掩码。
     * @param left 只读左输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
     * @param right 只读右输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
     * @param out 只写输出缓冲区，每条 1 个 u32 掩码。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    sphereBox: (left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast) => void;
    /**
     * 轴对齐盒与轴对齐盒 → u32 相交掩码。
     * @param left 只读左输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
     * @param right 只读右输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
     * @param out 只写输出缓冲区，每条 1 个 u32 掩码。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    boxBox: (left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast) => void;
    /**
     * 点与三角形 → f32 距离。
     * @param left 只读左输入缓冲区，每条点 3 个 f32（xyz）。
     * @param right 只读右输入缓冲区，每条三角形 9 个 f32（三个顶点 xyz）。
     * @param out 只写输出缓冲区，每条 1 个 f32 距离。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    pointTriangleDistance: (left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast) => void;
    /**
     * 点与三角形 → 每条 3 个 f32 最近点坐标。
     * @param left 只读左输入缓冲区，每条点 3 个 f32（xyz）。
     * @param right 只读右输入缓冲区，每条三角形 9 个 f32（三个顶点 xyz）。
     * @param out 只写输出缓冲区，每条 3 个 f32（最近点 xyz）。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    closestPointOnTriangle: (left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast) => void;
};
