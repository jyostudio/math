import type { View } from './batch-types.js';
/**
 * 按行矢量约定变换一批矢量；原地变换时会先读取全部输入分量再写入。
 * @param input 输入视图，包含数据、偏移量、矢量数、分量宽度、分量步长与记录步长。
 * @param matrix 长度为 16、按行优先排列的变换矩阵。
 * @param output 输出视图，包含目标数据、偏移量、分量步长与记录步长；可与输入共用缓冲区。
 */
export declare function transformJS(input: View, matrix: ArrayLike<number>, output: View): void;
