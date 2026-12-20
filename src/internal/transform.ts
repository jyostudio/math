import type { View } from './batch-types.js';

/**
 * 按行矢量约定变换一批矢量；原地变换时会先读取全部输入分量再写入。
 * @param input 输入视图，包含数据、偏移量、矢量数、分量宽度、分量步长与记录步长。
 * @param matrix 长度为 16、按行优先排列的变换矩阵。
 * @param output 输出视图，包含目标数据、偏移量、分量步长与记录步长；可与输入共用缓冲区。
 */
export function transformJS(input: View, matrix: ArrayLike<number>, output: View): void {
    const { data: src, count, width, componentStride: s, stride: step } = input;
    const { data: dst, componentStride: d, stride: advance } = output;
    const m11 = matrix[0], m12 = matrix[1], m13 = matrix[2], m14 = matrix[3];
    const m21 = matrix[4], m22 = matrix[5], m23 = matrix[6], m24 = matrix[7];
    const m31 = matrix[8], m32 = matrix[9], m33 = matrix[10], m34 = matrix[11];
    const m41 = matrix[12], m42 = matrix[13], m43 = matrix[14], m44 = matrix[15];
    let a = input.offset, b = output.offset;
    if (width === 2) {
        for (let i = 0; i < count; i++, a += step, b += advance) {
            const x = src[a], y = src[a + s];
            dst[b] = x * m11 + y * m21 + m41;
            dst[b + d] = x * m12 + y * m22 + m42;
        }
    } else if (width === 3) {
        for (let i = 0; i < count; i++, a += step, b += advance) {
            const x = src[a], y = src[a + s], z = src[a + 2 * s];
            dst[b] = x * m11 + y * m21 + z * m31 + m41;
            dst[b + d] = x * m12 + y * m22 + z * m32 + m42;
            dst[b + 2 * d] = x * m13 + y * m23 + z * m33 + m43;
        }
    } else {
        for (let i = 0; i < count; i++, a += step, b += advance) {
            const x = src[a], y = src[a + s], z = src[a + 2 * s], w = src[a + 3 * s];
            dst[b] = x * m11 + y * m21 + z * m31 + w * m41;
            dst[b + d] = x * m12 + y * m22 + z * m32 + w * m42;
            dst[b + 2 * d] = x * m13 + y * m23 + z * m33 + w * m43;
            dst[b + 3 * d] = x * m14 + y * m24 + z * m34 + w * m44;
        }
    }
}
