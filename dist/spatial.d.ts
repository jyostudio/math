export { SpatialHash2D, SpatialHash3D, UniformGrid, QuadTree, Octree, SweepAndPrune } from './spatial/partition.js';
export { BVH, DynamicAABBTree, type SpatialRayHit } from './spatial/bvh.js';
export { KDTree } from './spatial/kd.js';
export * from './compute/spatial.js';
export type { Point2 as PointLike2, Point3 as PointLike3, Point as SpatialPoint, Bounds as SpatialBounds } from './spatial/common.js';
export type { SpatialRay } from './spatial/bvh.js';
/** Morton（Z 序）编码。各轴从低位开始交错，x 占最低位。 */
export declare class MortonCode {
    /**
     * 将两个 16 位无符号坐标编码为无符号 32 位数。
     * @param x x 轴坐标，范围 0 到 65535。
     * @param y y 轴坐标，范围 0 到 65535。
     * @returns 按 x 占最低位交错排列的 32 位 Morton 码。
     */
    static encode2D(x: number, y: number): number;
    /**
     * 还原二维无符号整数坐标。
     * @param code 待解码的 32 位 Morton 码，须为非负的 32 位无符号整数。
     * @returns 包含 `x`、`y` 坐标的解码结果对象。
     */
    static decode2D(code: number): {
        /** 解码得到的 x 轴坐标（16 位无符号整数）。 */
        x: number;
        /** 解码得到的 y 轴坐标（16 位无符号整数）。 */
        y: number;
    };
    /**
     * 将三个 10 位无符号坐标编码为无符号 30 位数。
     * @param x x 轴坐标，范围 0 到 1023。
     * @param y y 轴坐标，范围 0 到 1023。
     * @param z z 轴坐标，范围 0 到 1023。
     * @returns 按 x 占最低位交错排列的 30 位 Morton 码。
     */
    static encode3D(x: number, y: number, z: number): number;
    /**
     * 还原三维无符号整数坐标。
     * @param code 待解码的 30 位 Morton 码，须为非负的 30 位无符号整数。
     * @returns 包含 `x`、`y`、`z` 坐标的解码结果对象。
     */
    static decode3D(code: number): {
        /** 解码得到的 x 轴坐标（10 位无符号整数）。 */
        x: number;
        /** 解码得到的 y 轴坐标（10 位无符号整数）。 */
        y: number;
        /** 解码得到的 z 轴坐标（10 位无符号整数）。 */
        z: number;
    };
}
