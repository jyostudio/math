/// <reference types="@webgpu/types" preserve="true" />
import type { Matrix } from '../matrix.js';
import type { PairOperation } from './batch-types.js';
import { type GPURecorder } from '../compute/gpu.js';
/**
 * 供即时调用、常驻命令批和 CPU 异步读回共用的内核：记录一次向量或矩阵批量运算所需的 GPU 派发。
 * @param rec GPU 命令记录器。
 * @param operation 要执行的运算：成对运算名称或 `transform`。
 * @param source 第一个输入 GPUBuffer。
 * @param right 第二个输入 GPUBuffer；`normalize` 与 `transform` 等单目运算传 `undefined`。
 * @param out 接收结果的输出 GPUBuffer；除 `transform` 原地模式外须与输入独立。
 * @param count 记录数量；为 0 时不提交任何工作。
 * @param width 每条记录的分量数，须为 2、3、4 或 16。
 * @param matrix 可选的 4×4 矩阵的 16 个分量，供 `transform` 运算使用。
 */
export declare function recordVector(rec: GPURecorder, operation: PairOperation | 'transform', source: GPUBuffer, right: GPUBuffer | undefined, out: GPUBuffer, count: number, width: number, matrix?: ArrayLike<number>): void;
/** 向量与矩阵批量运算支持的记录宽度。 */
type Width = 2 | 3 | 4;
/**
 * 为给定 GPU 命令记录器创建向量与矩阵批量运算接口。
 * @param rec 接收计算派发的 GPU 记录器。
 * @returns 提供 `transform`、`add`、`dot`、`normalize`、`cross`、`rotate`、`multiplyMatrices` 与 `multiplyQuaternions` 方法的运算对象。
 */
export declare function createVectorGPU(rec: GPURecorder): {
    /**
     * 记录批量 4×4 矩阵变换。
     * @param source 输入 GPUBuffer。
     * @param matrix 4×4 矩阵或含 16 个分量的数组（如带 `values` 的 Matrix）。
     * @param out 接收结果的输出 GPUBuffer；允许与 `source` 相同以原地写入。
     * @param count 记录数量。
     * @param width 每条记录的分量数，默认 3。
     */
    transform(source: GPUBuffer, matrix: Matrix | ArrayLike<number>, out: GPUBuffer, count: number, width?: Width): void;
    /**
     * 记录批量向量加法 `a + b`。
     * @param a 第一个输入 GPUBuffer。
     * @param b 第二个输入 GPUBuffer。
     * @param out 接收结果的输出 GPUBuffer，须与输入独立。
     * @param count 记录数量。
     * @param width 每条记录的分量数，默认 3。
     */
    add(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number, width?: Width): void;
    /**
     * 记录批量向量点积，每对记录向输出写入一个 f32 标量。
     * @param a 第一个输入 GPUBuffer。
     * @param b 第二个输入 GPUBuffer。
     * @param out 接收标量结果的输出 GPUBuffer，须与输入独立。
     * @param count 记录数量。
     * @param width 每条记录的分量数，默认 3。
     */
    dot(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number, width?: Width): void;
    /**
     * 记录批量向量归一化；零向量写入 NaN 位模式。
     * @param source 输入 GPUBuffer。
     * @param out 接收结果的输出 GPUBuffer，须与输入独立。
     * @param count 记录数量。
     * @param width 每条记录的分量数，默认 3。
     */
    normalize(source: GPUBuffer, out: GPUBuffer, count: number, width?: Width): void;
    /**
     * 记录批量三维叉积。
     * @param a 左侧三维向量输入 GPUBuffer。
     * @param b 右侧三维向量输入 GPUBuffer。
     * @param out 接收结果的输出 GPUBuffer，须与输入独立。
     * @param count 记录数量。
     */
    cross(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number): void;
    /**
     * 记录用四元数批量旋转三维点。
     * @param points 待旋转的三维点输入 GPUBuffer。
     * @param rotations xyzw 四元数输入 GPUBuffer。
     * @param out 接收结果的输出 GPUBuffer，须与输入独立。
     * @param count 记录数量。
     */
    rotate(points: GPUBuffer, rotations: GPUBuffer, out: GPUBuffer, count: number): void;
    /**
     * 记录批量行主序 4×4 矩阵乘法。
     * @param a 左侧矩阵输入 GPUBuffer。
     * @param b 右侧矩阵输入 GPUBuffer。
     * @param out 接收结果的输出 GPUBuffer，须与输入独立。
     * @param count 记录数量。
     */
    multiplyMatrices(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number): void;
    /**
     * 记录批量 xyzw 四元数 Hamilton 乘法。
     * @param a 左侧四元数输入 GPUBuffer。
     * @param b 右侧四元数输入 GPUBuffer。
     * @param out 接收结果的输出 GPUBuffer，须与输入独立。
     * @param count 记录数量。
     */
    multiplyQuaternions(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number): void;
};
export {};
