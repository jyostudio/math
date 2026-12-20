import { Matrix } from "./matrix.js";
import type { Plane } from "./plane.js";
/** 视空间前向轴：右手系为 -Z，左手系为 +Z。 */
export type Handedness = "right" | "left";
/** 透视除法后可见的 Z 坐标范围。 */
export type DepthRange = "zero-to-one" | "negative-one-to-one";
/** 行向量投影约定，默认与传统 Matrix 投影一致。 */
export interface ProjectionOptions {
    /** 默认右手系。 */
    handedness?: Handedness;
    /** 默认 [0, 1]，也可选 [-1, 1]。 */
    depthRange?: DepthRange;
    /** 交换近远面的深度值，不交换 near 和 far 距离。 */
    reverseZ?: boolean;
}
/** 透视参数。裁剪距离沿相机前向轴度量，far 可取 Infinity。 */
export interface PerspectiveOptions extends ProjectionOptions {
    /** 垂直视场角（弧度），取值在 (0, π)。 */
    fieldOfView: number;
    /** 宽高比，必须为正有限数。 */
    aspectRatio: number;
    /** 近裁剪面距离，必须大于 0 且小于 far。 */
    near: number;
    /** 远裁剪面距离，必须大于 near，可取 Infinity。 */
    far: number;
}
/** 正交视体尺寸。近远面可跨越相机原点，距离必须有限且不同。 */
export interface OrthographicOptions extends ProjectionOptions {
    /** 正交视体的宽度，必须为非零有限数。 */
    width: number;
    /** 正交视体的高度，必须为非零有限数。 */
    height: number;
    /** 近裁剪面距离（沿相机前向轴度量），必须有限且不等于 far。 */
    near: number;
    /** 远裁剪面距离（沿相机前向轴度量），必须有限且不等于 near。 */
    far: number;
}
/** 在近裁剪面上指定非对称视体边界。 */
export interface OffCenterOptions extends ProjectionOptions {
    /** 近裁剪面上的左边界，必须为有限数且不等于 right。 */
    left: number;
    /** 近裁剪面上的右边界，必须为有限数且不等于 left。 */
    right: number;
    /** 近裁剪面上的下边界，必须为有限数且不等于 top。 */
    bottom: number;
    /** 近裁剪面上的上边界，必须为有限数且不等于 bottom。 */
    top: number;
    /** 近裁剪面距离；透视投影需满足 0 < near < far，正交投影需有限且不等于 far。 */
    near: number;
    /** 远裁剪面距离；透视投影可取 Infinity，正交投影必须有限且不等于 near。 */
    far: number;
}
/** 视空间的可见半空间满足 normal·point + d ≥ 0。 */
export type ClipPlane = Pick<Plane, "normal" | "d">;
/**
 * 投影矩阵工厂。组合顺序为世界矩阵 · 视图矩阵 · 投影矩阵。
 * 透视支持无限远；正交投影必须保留两个有限裁剪面。
 */
export declare class Projection {
    /**
     * 从垂直视场角构造透视矩阵，默认右手、深度 [0, 1]。
     * @param options 透视参数，包含垂直视场角、宽高比、近远面及投影约定。
     * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
     * @returns 生成的透视投影矩阵（即 `out`）。
     */
    static createPerspective(options: PerspectiveOptions, out?: Matrix): Matrix;
    /**
     * 从近面边界构造偏心透视投影，适用于非对称视锥。
     * @param options 偏心透视参数，包含近裁剪面上的四条边界、近远面及投影约定。
     * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
     * @returns 生成的偏心透视投影矩阵（即 `out`）。
     */
    static createPerspectiveOffCenter(options: OffCenterOptions, out?: Matrix): Matrix;
    /**
     * 从宽度和高度构造居中正交矩阵。
     * @param options 正交投影参数，包含视体宽度、高度、近远面及投影约定。
     * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
     * @returns 生成的居中正交投影矩阵（即 `out`）。
     */
    static createOrthographic(options: OrthographicOptions, out?: Matrix): Matrix;
    /**
     * 从边界构造偏心正交投影；允许翻转坐标轴。
     * @param options 偏心正交参数，包含四条边界、有限的近远面及投影约定。
     * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
     * @returns 生成的偏心正交投影矩阵（即 `out`）。
     */
    static createOrthographicOffCenter(options: OffCenterOptions, out?: Matrix): Matrix;
    /**
     * 用视空间平面替换近裁剪面，保留法线指向的半空间。适用于透视或正交矩阵。
     * options 的深度范围、逆 Z 必须与原矩阵一致。返回副本，不改写 projection。
     * @param projection 原始投影矩阵，不会被修改。
     * @param plane 视空间裁剪平面，法线指向保留的半空间（满足 normal·point + d ≥ 0）。
     * @param options 投影约定，需与生成 `projection` 时一致，默认按右手系、深度 [0, 1]、非逆 Z 处理。
     * @returns 修改近裁剪面后的新投影矩阵副本。
     */
    static createObliqueProjection(projection: Matrix, plane: ClipPlane, options?: ProjectionOptions): Matrix;
    /**
     * 给 NDC 增加 (dx, dy) 抖动，正方向为右、上。若给出视口宽高，偏移按像素计，Y 向下。
     * 只改变 X、Y 裁剪坐标，不改变深度及原矩阵。
     * @param projection 原始投影矩阵，不会被修改。
     * @param dx X 方向抖动量（NDC 单位）；提供视口尺寸时按像素计。
     * @param dy Y 方向抖动量（NDC 单位，向上为正）；提供视口尺寸时按像素计且 Y 向下。
     * @param width 可选视口宽度（像素）；只要 `width` 或 `height` 任一提供，两者都必须为正有限数。
     * @param height 可选视口高度（像素）；只要 `width` 或 `height` 任一提供，两者都必须为正有限数。
     * @returns 增加抖动后的新投影矩阵副本。
     */
    static createJitteredProjection(projection: Matrix, dx: number, dy: number, width?: number, height?: number): Matrix;
    /**
     * 透视投影简写，等价于 `Projection.createPerspective`。
     * @param options 透视参数。
     * @param out 可选输出矩阵，默认新建 Matrix。
     * @returns 生成的透视投影矩阵。
     */
    static readonly perspective: typeof Projection.createPerspective;
    /**
     * 正交投影简写，等价于 `Projection.createOrthographic`。
     * @param options 正交投影参数。
     * @param out 可选输出矩阵，默认新建 Matrix。
     * @returns 生成的正交投影矩阵。
     */
    static readonly orthographic: typeof Projection.createOrthographic;
    /**
     * 斜裁剪投影简写，等价于 `Projection.createObliqueProjection`。
     * @param projection 原始投影矩阵。
     * @param plane 视空间裁剪平面。
     * @param options 投影约定，默认按右手系、深度 [0, 1]、非逆 Z 处理。
     * @returns 修改近裁剪面后的新投影矩阵副本。
     */
    static readonly oblique: typeof Projection.createObliqueProjection;
    /**
     * 抖动投影简写，等价于 `Projection.createJitteredProjection`。
     * @param projection 原始投影矩阵。
     * @param dx X 方向抖动量。
     * @param dy Y 方向抖动量。
     * @param width 可选视口宽度（像素）。
     * @param height 可选视口高度（像素）。
     * @returns 增加抖动后的新投影矩阵副本。
     */
    static readonly jitter: typeof Projection.createJitteredProjection;
}
export default Projection;
