import BoundingBox from './bounding-box.js';
import { Vector2Buffer, Vector3Buffer, Vector4Buffer, QuaternionBuffer, MatrixBuffer } from './buffers.js';
import { type NumericArray } from './internal/batch-types.js';
/** 2/3/4 维向量批量缓冲区类型的联合。 */
export type VectorBuffer = Vector2Buffer | Vector3Buffer | Vector4Buffer;
/**
 * 批量运算要求记录数与浮点精度一致，允许混用布局、原地写入或部分重叠。
 * Async 版本对达到 gpuThreshold 的紧密 Float32 AoS 使用 WebGPU（强制 webgpu 模式忽略阈值）。
 * 无设备、超出存储绑定限制、Float64、SoA 或带填充的记录都沿用同步 SIMD/JS 路径，不降精度。
 * WebGPU 使用 f32 中间值，舍入、融合乘加及极小数处理可能与 CPU 不同。异步完成前勿修改或分离相关数组。
 */
export declare class Batch {
    /**
     * 异步逐对相加 2/3/4 维向量，优先尝试 WebGPU，完成后返回 out。
     * @param left 左侧向量缓冲区。
     * @param right 右侧向量缓冲区，须与左侧维度、记录数和精度一致。
     * @param out 接收逐对相加结果的输出缓冲区，可与输入部分重叠或原地写入。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static addAsync<T extends VectorBuffer>(left: T, right: NoInfer<T>, out: NoInfer<T>): Promise<T>;
    /**
     * 异步逐对点积；out 为与 2/3/4 维输入等精度的连续数组，每对写入一个标量。
     * @param left 左侧向量缓冲区。
     * @param right 右侧向量缓冲区，须与左侧维度、记录数和精度一致。
     * @param out 接收点积标量的浮点数组，长度须等于记录数。
     * @returns 解析为写入点积结果后的输出数组 `out` 的 Promise。
     */
    static dotAsync<T extends VectorBuffer, D extends NumericArray>(left: T, right: NoInfer<T>, out: D): Promise<D>;
    /**
     * 异步逐条归一化 2/3/4 维向量；零向量各分量写入 NaN。
     * @param source 待归一化的向量缓冲区。
     * @param out 接收归一化结果的输出缓冲区，可与输入部分重叠或原地写入。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static normalizeAsync<T extends VectorBuffer>(source: T, out: NoInfer<T>): Promise<T>;
    /**
     * 异步逐对计算三维叉积 left × right。
     * @param left 左侧三维向量缓冲区。
     * @param right 右侧三维向量缓冲区，须与左侧记录数和精度一致。
     * @param out 接收叉积结果的输出三维向量缓冲区。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static crossAsync(left: Vector3Buffer, right: Vector3Buffer, out: Vector3Buffer): Promise<Vector3Buffer>;
    /**
     * 异步用每条 xyzw 四元数旋转对应的 xyz 点，不自动归一化四元数。
     * @param points 待旋转的三维点缓冲区。
     * @param rotations 四元数缓冲区，须与点缓冲区记录数和精度一致。
     * @param out 接收旋转后三维点的输出缓冲区。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static rotateAsync(points: Vector3Buffer, rotations: QuaternionBuffer, out: Vector3Buffer): Promise<Vector3Buffer>;
    /**
     * 异步逐对计算行主序 4×4 矩阵乘积，顺序同 Matrix.multiply。
     * @param left 左侧矩阵缓冲区。
     * @param right 右侧矩阵缓冲区，须与左侧记录数和精度一致。
     * @param out 接收矩阵乘积的输出缓冲区。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static multiplyMatricesAsync(left: MatrixBuffer, right: MatrixBuffer, out: MatrixBuffer): Promise<MatrixBuffer>;
    /**
     * 异步逐对计算 xyzw 四元数的 Hamilton 积，顺序同 Quaternion.multiply。
     * @param left 左侧四元数缓冲区。
     * @param right 右侧四元数缓冲区，须与左侧记录数和精度一致。
     * @param out 接收四元数乘积的输出缓冲区。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static multiplyQuaternionsAsync(left: QuaternionBuffer, right: QuaternionBuffer, out: QuaternionBuffer): Promise<QuaternionBuffer>;
    /**
     * 逐对相加对应的 2D、3D 或 4D 向量。
     * @param left 左侧向量缓冲区。
     * @param right 右侧向量缓冲区，须与左侧维度、记录数和精度一致。
     * @param out 接收逐对相加结果的输出缓冲区，可与输入部分重叠或原地写入。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static add<T extends VectorBuffer>(left: T, right: NoInfer<T>, out: NoInfer<T>): T;
    /**
     * 为每一对向量写入一个点积标量，输出数组须与输入精度一致且记录连续。
     * @param left 左侧向量缓冲区。
     * @param right 右侧向量缓冲区，须与左侧维度、记录数和精度一致。
     * @param out 接收点积标量的浮点数组，长度须等于记录数；允许与输入存储重叠。
     * @returns 写入点积结果后的输出数组 `out`。
     */
    static dot<T extends VectorBuffer, D extends NumericArray>(left: T, right: NoInfer<T>, out: D): D;
    /**
     * 逐条归一化向量；与标量 API 一致，零向量的各分量结果为 NaN。
     * @param source 待归一化的向量缓冲区。
     * @param out 接收归一化结果的输出缓冲区，可与输入部分重叠或原地写入。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static normalize<T extends VectorBuffer>(source: T, out: NoInfer<T>): T;
    /**
     * 逐对计算三维向量叉积 left × right。
     * @param left 左侧三维向量缓冲区。
     * @param right 右侧三维向量缓冲区，须与左侧记录数和精度一致。
     * @param out 接收叉积结果的输出三维向量缓冲区。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static cross(left: Vector3Buffer, right: Vector3Buffer, out: Vector3Buffer): Vector3Buffer;
    /**
     * 用每条 (x, y, z, w) 四元数变换对应的向量，不自动归一化四元数。
     * @param points 待旋转的三维点缓冲区。
     * @param rotations 四元数缓冲区，须与点缓冲区记录数和精度一致。
     * @param out 接收旋转后三维点的输出缓冲区。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static rotate(points: Vector3Buffer, rotations: QuaternionBuffer, out: Vector3Buffer): Vector3Buffer;
    /**
     * 按 Matrix.multiply 的顺序逐对相乘行主序 4×4 矩阵。
     * @param left 左侧矩阵缓冲区。
     * @param right 右侧矩阵缓冲区，须与左侧记录数和精度一致。
     * @param out 接收矩阵乘积的输出缓冲区。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static multiplyMatrices(left: MatrixBuffer, right: MatrixBuffer, out: MatrixBuffer): MatrixBuffer;
    /**
     * 按 Quaternion.multiply 的顺序逐对计算 Hamilton 积。
     * @param left 左侧四元数缓冲区。
     * @param right 右侧四元数缓冲区，须与左侧记录数和精度一致。
     * @param out 接收四元数乘积的输出缓冲区。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static multiplyQuaternions(left: QuaternionBuffer, right: QuaternionBuffer, out: QuaternionBuffer): QuaternionBuffer;
    /**
     * 将非空点集归约为一个轴对齐包围盒。
     * @param points 待计算包围盒的三维点缓冲区，记录数至少为 1。
     * @returns 包含最小角点与最大角点的新包围盒。
     */
    static boundingBox(points: Vector3Buffer): BoundingBox;
    /**
     * 逐对判断两个轴对齐包围盒是否相交（接触也视为相交），相交写 1，否则写 0。
     * @param minA 第一组包围盒的最小角点缓冲区。
     * @param maxA 第一组包围盒的最大角点缓冲区，须与 `minA` 记录数和精度一致。
     * @param minB 第二组包围盒的最小角点缓冲区，须与 `minA` 记录数和精度一致。
     * @param maxB 第二组包围盒的最大角点缓冲区，须与 `minA` 记录数和精度一致。
     * @param out 接收 0/1 掩码的 Uint8Array，长度须等于记录数；允许与输入存储重叠。
     * @returns 写入掩码后的输出数组 `out`。
     */
    static intersectsBoxes(minA: Vector3Buffer, maxA: Vector3Buffer, minB: Vector3Buffer, maxB: Vector3Buffer, out: Uint8Array): Uint8Array;
}
