import { Matrix } from './matrix.js';
import { Vector3 } from './vector3.js';
import type { Vector2 } from './vector2.js';
import Ray from './ray.js';
/** 与构造投影矩阵时的裁剪空间约定保持一致。 */
export interface ViewportOptions {
    /** 裁剪空间深度范围约定，默认 `'zero-to-one'`。 */
    depthRange?: 'zero-to-one' | 'negative-one-to-one';
    /** 是否使用反向 Z（近裁剪面对应较大深度值），默认 `false`。 */
    reverseZ?: boolean;
    /** 深度映射区间的下界，对应归一化深度 0，默认 0。 */
    minDepth?: number;
    /** 深度映射区间的上界，对应归一化深度 1，默认 1，须大于 `minDepth`。 */
    maxDepth?: number;
}
/** 屏幕原点在左上，Y 轴向下。归一化视口的深度始终为 [0,1]。 */
export declare class Viewport {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    /** 深度映射区间的下界，对应归一化深度 0。 */
    readonly minDepth: number;
    /** 深度映射区间的上界，对应归一化深度 1。 */
    readonly maxDepth: number;
    /** 是否启用反向 Z（近裁剪面对应较大深度值）。 */
    readonly reverseZ: boolean;
    /** 构造投影矩阵时采用的裁剪空间深度范围约定。 */
    readonly depthRange: 'zero-to-one' | 'negative-one-to-one';
    /**
     * 创建以像素 `(x, y)` 为左上角、指定宽高的视口，并校验参数。
     * @param x 视口左上角的屏幕 X 坐标（像素）。
     * @param y 视口左上角的屏幕 Y 坐标（像素）。
     * @param width 视口宽度（像素），须为正有限数。
     * @param height 视口高度（像素），须为正有限数。
     * @param options 可选的深度范围、反向 Z 与深度映射上下界，默认 `{ depthRange: 'zero-to-one', reverseZ: false, minDepth: 0, maxDepth: 1 }`。
     */
    constructor(x: number, y: number, width: number, height: number, options?: ViewportOptions);
    /**
     * 视口宽高比。
     * @returns 视口宽度除以高度的比值。
     */
    get aspectRatio(): number;
    /**
     * 将点经变换矩阵投影到裁剪空间，并映射为左上原点的归一化视口坐标与 [0,1] 深度。
     * @param point 待投影的输入点。
     * @param transform 组合后的行向量变换矩阵。
     * @param result 接收结果的向量。
     * @returns 写入并返回的 `result`。
     */
    private normalized;
    /**
     * 将归一化视口坐标与归一化深度经逆变换还原为原始空间坐标。
     * @param x 归一化视口 X（0 为左边缘，1 为右边缘）。
     * @param y 归一化视口 Y（0 为上边缘，1 为下边缘）。
     * @param z 归一化深度（0 到 1）。
     * @param inv 组合变换矩阵的逆矩阵。
     * @param result 接收结果的向量。
     * @returns 写入并返回的 `result`。
     */
    private unprojectNormalized;
    /**
     * 将局部坐标映射到像素坐标；参数顺序与 XNA 的投影、视图、世界矩阵约定一致。
     * @param point 局部空间点。
     * @param projection 投影矩阵。
     * @param view 视图矩阵。
     * @param world 可选的世界矩阵，提供时按 `world × view × projection` 组合变换。
     * @param result 接收结果的向量，默认新建 `Vector3`。
     * @returns 写入并返回的 `result`，包含像素 X/Y 以及映射到 `[minDepth, maxDepth]` 的深度。
     */
    project(point: Vector3, projection: Matrix, view: Matrix, world?: Matrix, result?: Vector3): Vector3;
    /**
     * 将像素坐标及深度还原至局部坐标；省略 world 时返回世界坐标。
     * @param point 像素坐标与深度。
     * @param projection 投影矩阵。
     * @param view 视图矩阵。
     * @param world 可选的世界矩阵，提供时按 `world × view × projection` 求逆还原到局部空间。
     * @param result 接收结果的向量，默认新建 `Vector3`。
     * @returns 写入并返回的 `result`；组合矩阵不可逆时抛出 `RangeError`。
     */
    unproject(point: Vector3, projection: Matrix, view: Matrix, world?: Matrix, result?: Vector3): Vector3;
    /**
     * 世界坐标转换为屏幕像素和深度。
     * @param point 世界坐标点。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @param result 可选的结果向量，省略时新建 `Vector3`。
     * @returns 屏幕像素 X/Y 与深度组成的向量。
     */
    worldToScreen(point: Vector3, view: Matrix, projection: Matrix, result?: Vector3): Vector3;
    /**
     * 屏幕像素和深度转换为世界坐标。
     * @param point 屏幕像素 X/Y 与深度。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @param result 可选的结果向量，省略时新建 `Vector3`。
     * @returns 世界坐标向量。
     */
    screenToWorld(point: Vector3, view: Matrix, projection: Matrix, result?: Vector3): Vector3;
    /**
     * 世界坐标转换为归一化视口坐标，不裁切视口之外的点。
     * @param point 世界坐标点。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @param result 接收结果的向量，默认新建 `Vector3`。
     * @returns 归一化视口坐标向量（X/Y 为左上原点的 [0,1] 范围，Z 为 [0,1] 深度）。
     */
    worldToViewport(point: Vector3, view: Matrix, projection: Matrix, result?: Vector3): Vector3;
    /**
     * 归一化视口坐标转换为世界坐标。
     * @param point 归一化视口坐标与深度。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @param result 接收结果的向量，默认新建 `Vector3`。
     * @returns 世界坐标向量；组合矩阵不可逆时抛出 `RangeError`。
     */
    viewportToWorld(point: Vector3, view: Matrix, projection: Matrix, result?: Vector3): Vector3;
    /**
     * 从归一化视口的指定位置沿视线方向构造世界空间拾取射线，起点位于近裁剪面。
     * @param x 归一化视口 X 坐标（0 为左边缘，1 为右边缘）。
     * @param y 归一化视口 Y 坐标（0 为上边缘，1 为下边缘）。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @returns 起点在近裁剪面、方向单位化的射线；投影退化时抛出 `RangeError`。
     */
    private ray;
    /**
     * 屏幕拾取射线，起点在近裁剪面。
     * @param point 屏幕像素坐标（相对视口原点）。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @returns 起点在近裁剪面的世界空间单位方向射线。
     */
    screenPointToRay(point: Vector2, view: Matrix, projection: Matrix): Ray;
    /**
     * 从归一化坐标发出拾取射线。
     * @param point 归一化视口坐标（0 到 1，左上原点）。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @returns 起点在近裁剪面的世界空间单位方向射线。
     */
    viewportPointToRay(point: Vector2, view: Matrix, projection: Matrix): Ray;
}
