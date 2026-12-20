import { type MatrixPalette, type DualPalette } from '../skeleton.js';
import type { NumericArray } from '../internal/batch-types.js';
/** 数值序列类型：类型化数组、普通数组或任意类数组对象。 */
type Values = ArrayLike<number>;
/** 连续数组批量蒙皮。同步路径可使用 Wasm SIMD；异步路径优先尝试已启用的 WebGPU。 */
export declare class SkinningBatch {
    /**
     * 线性混合蒙皮：连续 `xyz` 位置、顶点等宽索引与非负权重、行主序 4×4 骨骼矩阵。自动推断影响数并按顶点归一化。
     * @param positions 顶点位置连续数组，每顶点 3 个 `xyz` 分量。
     * @param indices 骨骼索引数组；长度须为顶点数乘以影响数。
     * @param weights 与 `indices` 等长的非负权重数组。
     * @param palette 行主序 4×4 骨骼矩阵调色板。
     * @param destination 可选的输出数组，长度须与 `positions` 相同；省略时按输入精度分配。
     * @returns 写入蒙皮结果的输出数组；提供 `destination` 时复用该数组。
     */
    static linearBlend(positions: Values, indices: Values, weights: Values, palette: MatrixPalette, destination?: NumericArray): NumericArray;
    /**
     * 对偶四元数蒙皮：每个骨骼四元数由实部 `xyzw`、对偶部 `xyzw` 组成；先归一化调色板，再按首个非零权重对齐半球。零权重保留原位置。
     * @param positions 顶点位置连续数组，每顶点 3 个 `xyz` 分量。
     * @param indices 骨骼索引数组；长度须为顶点数乘以影响数。
     * @param weights 与 `indices` 等长的非负权重数组。
     * @param palette 对偶四元数调色板，每骨骼 8 个分量（实部 `xyzw`、对偶部 `xyzw`）。
     * @param destination 可选的输出数组，长度须与 `positions` 相同；省略时按输入精度分配。
     * @returns 写入蒙皮结果的输出数组；提供 `destination` 时复用该数组。
     */
    static dualQuaternion(positions: Values, indices: Values, weights: Values, palette: DualPalette, destination?: NumericArray): NumericArray;
    /**
     * 异步线性混合蒙皮，布局与 `linearBlend` 相同；优先尝试 WebGPU，不可用或精度不匹配时回退。异步完成前不要修改输入或输出。
     * @param positions 顶点位置连续数组，每顶点 3 个 `xyz` 分量。
     * @param indices 骨骼索引数组；长度须为顶点数乘以影响数。
     * @param weights 与 `indices` 等长的非负权重数组。
     * @param palette 行主序 4×4 骨骼矩阵调色板。
     * @param destination 可选的输出数组，长度须与 `positions` 相同；省略时按输入精度分配。
     * @returns 解析为写入蒙皮结果的输出数组的 Promise。
     */
    static linearBlendAsync(positions: Values, indices: Values, weights: Values, palette: MatrixPalette, destination?: NumericArray): Promise<NumericArray>;
    /**
     * 异步对偶四元数蒙皮，布局与 `dualQuaternion` 相同；优先尝试 WebGPU，不可用或精度不匹配时回退。异步完成前不要修改输入或输出。
     * @param positions 顶点位置连续数组，每顶点 3 个 `xyz` 分量。
     * @param indices 骨骼索引数组；长度须为顶点数乘以影响数。
     * @param weights 与 `indices` 等长的非负权重数组。
     * @param palette 对偶四元数调色板，每骨骼 8 个分量（实部 `xyzw`、对偶部 `xyzw`）。
     * @param destination 可选的输出数组，长度须与 `positions` 相同；省略时按输入精度分配。
     * @returns 解析为写入蒙皮结果的输出数组的 Promise。
     */
    static dualQuaternionAsync(positions: Values, indices: Values, weights: Values, palette: DualPalette, destination?: NumericArray): Promise<NumericArray>;
    /**
     * 按 `local × parentWorld` 组合任意编号的骨骼森林。每骨骼 16 个元素，根的父编号为 -1。
     * @param local 局部变换连续数组，每骨骼 16 个元素（行主序 4×4 矩阵）。
     * @param parents 每根骨骼的父编号数组，根节点编号为 -1。
     * @param destination 可选的输出数组，长度须与 `local` 相同；省略时按 `local` 精度分配。
     * @returns 写入组合结果的输出数组；提供 `destination` 时复用该数组。
     */
    static composeHierarchy(local: NumericArray, parents: Values, destination?: NumericArray): NumericArray;
    /**
     * 异步组合骨骼层级，连续布局与 `composeHierarchy` 相同；GPU 以倍增方式并行合并祖先链，不可用时回退 CPU。
     * @param local 局部变换连续数组，每骨骼 16 个元素（行主序 4×4 矩阵）。
     * @param parents 每根骨骼的父编号数组，根节点编号为 -1。
     * @param destination 可选的输出数组，长度须与 `local` 相同；省略时按 `local` 精度分配。
     * @returns 解析为写入组合结果的输出数组的 Promise。
     */
    static composeHierarchyAsync(local: NumericArray, parents: Values, destination?: NumericArray): Promise<NumericArray>;
}
export {};
