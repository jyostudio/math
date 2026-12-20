export { SpatialHash2D, SpatialHash3D, UniformGrid, QuadTree, Octree, SweepAndPrune } from './spatial/partition.js';
export { BVH, DynamicAABBTree, type SpatialRayHit } from './spatial/bvh.js';
export { KDTree } from './spatial/kd.js';
export * from './compute/spatial.js';
export type { Point2 as PointLike2, Point3 as PointLike3, Point as SpatialPoint, Bounds as SpatialBounds } from './spatial/common.js';
export type { SpatialRay } from './spatial/bvh.js';

/**
 * 校验数值是否为指定比特宽度的非负无符号整数。
 * @param value 待校验的数值。
 * @param bits 无符号位宽，合法范围为 `[0, 2 ** bits)`。
 * @returns 校验通过后的原数值。
 */
function unsigned(value: number, bits: number): number {
    if (!Number.isInteger(value) || value < 0 || value >= 2 ** bits) {
        throw new RangeError(`需要 ${bits} 位无符号整数`);
    }
    return value;
}

/**
 * 将多轴坐标从低位到高位交错编码为 Morton 码。
 * @param values 按轴顺序排列的无符号整数坐标数组。
 * @param bits 每个坐标允许的位宽。
 * @returns 交错后的无符号 32 位整数编码。
 */
function interleave(values: number[], bits: number): number {
    let code = 0;
    for (let axis = 0; axis < values.length; axis++) {
        const n = unsigned(values[axis], bits);
        for (let i = 0; i < bits; i++) code |= ((n >>> i) & 1) << (i * values.length + axis);
    }
    return code >>> 0;
}

/**
 * 从交织编码中提取指定轴对应的坐标位。
 * @param code 交织后的整数编码。
 * @param axis 要提取的轴序号（从 0 开始）。
 * @param dimensions 坐标维度数（2 或 3），决定位步长与参与提取的编码位数。
 * @returns 提取出的该轴无符号整数坐标。
 */
function extract(code: number, axis: number, dimensions: number): number {
    let n = 0;
    for (let i = axis; i < (dimensions === 2 ? 32 : 30); i += dimensions) {
        n |= ((code >>> i) & 1) << ((i - axis) / dimensions);
    }
    return n;
}

/** Morton（Z 序）编码。各轴从低位开始交错，x 占最低位。 */
export class MortonCode {
    /**
     * 将两个 16 位无符号坐标编码为无符号 32 位数。
     * @param x x 轴坐标，范围 0 到 65535。
     * @param y y 轴坐标，范围 0 到 65535。
     * @returns 按 x 占最低位交错排列的 32 位 Morton 码。
     */
    static encode2D(x: number, y: number): number { return interleave([x, y], 16); }

    /**
     * 还原二维无符号整数坐标。
     * @param code 待解码的 32 位 Morton 码，须为非负的 32 位无符号整数。
     * @returns 包含 `x`、`y` 坐标的解码结果对象。
     */
    static decode2D(code: number) {
        unsigned(code, 32);
        return {
            /** 解码得到的 x 轴坐标（16 位无符号整数）。 */
            x: extract(code, 0, 2),
            /** 解码得到的 y 轴坐标（16 位无符号整数）。 */
            y: extract(code, 1, 2)
        };
    }

    /**
     * 将三个 10 位无符号坐标编码为无符号 30 位数。
     * @param x x 轴坐标，范围 0 到 1023。
     * @param y y 轴坐标，范围 0 到 1023。
     * @param z z 轴坐标，范围 0 到 1023。
     * @returns 按 x 占最低位交错排列的 30 位 Morton 码。
     */
    static encode3D(x: number, y: number, z: number): number { return interleave([x, y, z], 10); }

    /**
     * 还原三维无符号整数坐标。
     * @param code 待解码的 30 位 Morton 码，须为非负的 30 位无符号整数。
     * @returns 包含 `x`、`y`、`z` 坐标的解码结果对象。
     */
    static decode3D(code: number) {
        unsigned(code, 30);
        return {
            /** 解码得到的 x 轴坐标（10 位无符号整数）。 */
            x: extract(code, 0, 3),
            /** 解码得到的 y 轴坐标（10 位无符号整数）。 */
            y: extract(code, 1, 3),
            /** 解码得到的 z 轴坐标（10 位无符号整数）。 */
            z: extract(code, 2, 3)
        };
    }
}
