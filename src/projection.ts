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
 * 解析投影约定：以行向量右乘，深度端点和手性相互独立。
 * @param options 投影约定选项；未指定的字段分别默认使用右手系、深度范围 `"zero-to-one"` 和非逆 Z。
 * @returns 解析后的约定参数对象：`sign` 为手性符号，`zn` 为近裁剪面在 NDC 中的深度值，`zf` 为远裁剪面在 NDC 中的深度值。
 */
function convention(options: ProjectionOptions) {
    const { handedness = "right", depthRange = "zero-to-one", reverseZ = false } = options;
    if (handedness !== "right" && handedness !== "left") throw new RangeError("无效的投影手性。");
    if (depthRange !== "zero-to-one" && depthRange !== "negative-one-to-one") throw new RangeError("无效的深度范围。");
    const min = depthRange === "zero-to-one" ? 0 : -1;
    return {
        /** 手性符号：右手系为 -1，左手系为 1。 */
        sign: handedness === "right" ? -1 : 1,
        /** 映射到 NDC 近端深度值（逆 Z 时为 1）。 */
        zn: reverseZ ? 1 : min,
        /** 映射到 NDC 远端深度值（逆 Z 时为深度范围下限）。 */
        zf: reverseZ ? min : 1
    };
}

/**
 * 校验投影平面边界：四个边界必须为有限数，且宽度与高度不得为零；否则抛出 `RangeError`。
 * @param left 左边界。
 * @param right 右边界。
 * @param bottom 下边界。
 * @param top 上边界。
 */
function checkBounds(left: number, right: number, bottom: number, top: number): void {
    if (![left, right, bottom, top].every(Number.isFinite) || left === right || bottom === top) {
        throw new RangeError("投影边界必须有限，宽度和高度不得为零。");
    }
}

/**
 * 构造透视投影矩阵，将缩放与偏心参数写入 `out`；近远面非法时抛出 `RangeError`。
 * @param options 投影约定（手性、深度范围、逆 Z）。
 * @param near 近裁剪面距离，需满足 0 < near < far。
 * @param far 远裁剪面距离，需满足 far > near，可取 Infinity。
 * @param x 视体在 X 方向的缩放系数。
 * @param y 视体在 Y 方向的缩放系数。
 * @param cx X 方向的偏心平移项。
 * @param cy Y 方向的偏心平移项。
 * @param out 接收结果的矩阵，会被原地写入。
 * @returns 写入结果后的 `out` 矩阵（与 `out` 为同一引用）。
 */
function perspective(options: ProjectionOptions, near: number, far: number, x: number, y: number, cx: number, cy: number, out: Matrix): Matrix {
    if (!Number.isFinite(near) || near <= 0 || !(far > near) || (!Number.isFinite(far) && far !== Infinity)) {
        throw new RangeError("透视投影需要 0 < near < far，far 可取 Infinity。");
    }
    const { sign, zn, zf } = convention(options);
    // z_ndc = A + B / distance。写成 zf + 增量，逆 Z 时避免差值相消。
    const delta = (zf - zn) * near / (far - near);
    const a = zf + delta, b = (zn - zf - delta) * near;
    out.values.set([x, 0, 0, 0, 0, y, 0, 0, -sign * cx, -sign * cy, sign * a, sign, 0, 0, b, 0]);
    return out;
}

/**
 * 投影矩阵工厂。组合顺序为世界矩阵 · 视图矩阵 · 投影矩阵。
 * 透视支持无限远；正交投影必须保留两个有限裁剪面。
 */
export class Projection {
    /**
     * 从垂直视场角构造透视矩阵，默认右手、深度 [0, 1]。
     * @param options 透视参数，包含垂直视场角、宽高比、近远面及投影约定。
     * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
     * @returns 生成的透视投影矩阵（即 `out`）。
     */
    public static createPerspective(options: PerspectiveOptions, out = new Matrix()): Matrix {
        const { fieldOfView, aspectRatio, near, far } = options;
        if (!Number.isFinite(fieldOfView) || fieldOfView <= 0 || fieldOfView >= Math.PI || !Number.isFinite(aspectRatio) || aspectRatio <= 0) {
            throw new RangeError("垂直视场角必须在 (0, π)，宽高比必须为正有限数。");
        }
        const y = 1 / Math.tan(fieldOfView / 2);
        return perspective(options, near, far, y / aspectRatio, y, 0, 0, out);
    }

    /**
     * 从近面边界构造偏心透视投影，适用于非对称视锥。
     * @param options 偏心透视参数，包含近裁剪面上的四条边界、近远面及投影约定。
     * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
     * @returns 生成的偏心透视投影矩阵（即 `out`）。
     */
    public static createPerspectiveOffCenter(options: OffCenterOptions, out = new Matrix()): Matrix {
        const { left, right, bottom, top, near, far } = options;
        checkBounds(left, right, bottom, top);
        const w = right - left, h = top - bottom;
        return perspective(options, near, far, 2 * near / w, 2 * near / h, (left + right) / w, (bottom + top) / h, out);
    }

    /**
     * 从宽度和高度构造居中正交矩阵。
     * @param options 正交投影参数，包含视体宽度、高度、近远面及投影约定。
     * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
     * @returns 生成的居中正交投影矩阵（即 `out`）。
     */
    public static createOrthographic(options: OrthographicOptions, out = new Matrix()): Matrix {
        const { width, height } = options;
        return Projection.createOrthographicOffCenter({ ...options, left: -width / 2, right: width / 2, bottom: -height / 2, top: height / 2 }, out);
    }

    /**
     * 从边界构造偏心正交投影；允许翻转坐标轴。
     * @param options 偏心正交参数，包含四条边界、有限的近远面及投影约定。
     * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
     * @returns 生成的偏心正交投影矩阵（即 `out`）。
     */
    public static createOrthographicOffCenter(options: OffCenterOptions, out = new Matrix()): Matrix {
        const { left, right, bottom, top, near, far } = options;
        checkBounds(left, right, bottom, top);
        if (![near, far].every(Number.isFinite) || near === far) throw new RangeError("正交近远面必须有限且不同。");
        const { sign, zn, zf } = convention(options);
        const w = right - left, h = top - bottom, slope = (zf - zn) / (far - near);
        out.values.set([
            2 / w, 0, 0, 0,
            0, 2 / h, 0, 0,
            0, 0, sign * slope, 0,
            (right + left) / -w, (top + bottom) / -h, zn - near * slope, 1
        ]);
        return out;
    }

    /**
     * 用视空间平面替换近裁剪面，保留法线指向的半空间。适用于透视或正交矩阵。
     * options 的深度范围、逆 Z 必须与原矩阵一致。返回副本，不改写 projection。
     * @param projection 原始投影矩阵，不会被修改。
     * @param plane 视空间裁剪平面，法线指向保留的半空间（满足 normal·point + d ≥ 0）。
     * @param options 投影约定，需与生成 `projection` 时一致，默认按右手系、深度 [0, 1]、非逆 Z 处理。
     * @returns 修改近裁剪面后的新投影矩阵副本。
     */
    public static createObliqueProjection(projection: Matrix, plane: ClipPlane, options: ProjectionOptions = {}): Matrix {
        const { zn, zf } = convention(options);
        const { x, y, z } = plane.normal, d = plane.d;
        if (![x, y, z, d].every(Number.isFinite) || Math.hypot(x, y, z) === 0) throw new RangeError("裁剪面法线无效。");
        const inverse = new Matrix();
        if (!Matrix.tryInvert(projection, inverse, 0)) throw new RangeError("投影矩阵不可逆。");
        // 在齐次裁剪空间求 p' = P⁻¹p，取远面上距平面最远的角点，不对无限远点做除法。
        const m = inverse.values;
        /**
         * 计算裁剪平面与逆矩阵第 i 个行向量（从索引 i 起的连续 4 个分量）的点积。
         * @param i 逆矩阵行向量的起始索引（0、4、8 或 12）。
         * @returns 平面方程系数与该行向量的点积。
         */
        const dot = (i: number) => m[i] * x + m[i + 1] * y + m[i + 2] * z + m[i + 3] * d;
        const distance = Math.abs(dot(0)) + Math.abs(dot(4)) + zf * dot(8) + dot(12);
        if (!(distance > 0)) throw new RangeError("裁剪面未保留任何远面角点。");
        const k = (zf - zn) / distance;
        const result = new Matrix();
        result.values.set(projection.values);
        result.m13 = zn * projection.m14 + k * x;
        result.m23 = zn * projection.m24 + k * y;
        result.m33 = zn * projection.m34 + k * z;
        result.m43 = zn * projection.m44 + k * d;
        if (Matrix.isSingular(result, 0)) throw new RangeError("裁剪面使投影退化。");
        return result;
    }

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
    public static createJitteredProjection(projection: Matrix, dx: number, dy: number, width?: number, height?: number): Matrix {
        if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw new RangeError("抖动量必须有限。");
        if (width !== undefined || height !== undefined) {
            if (!width || !height || !Number.isFinite(width) || !Number.isFinite(height) || width < 0 || height < 0) {
                throw new RangeError("视口宽高必须为正有限数。");
            }
            dx *= 2 / width;
            dy *= -2 / height;
        }
        const result = new Matrix();
        const m = result.values;
        m.set(projection.values);
        for (let i = 0; i < 16; i += 4) {
            m[i] += dx * m[i + 3];
            m[i + 1] += dy * m[i + 3];
        }
        return result;
    }

    /**
     * 透视投影简写，等价于 `Projection.createPerspective`。
     * @param options 透视参数。
     * @param out 可选输出矩阵，默认新建 Matrix。
     * @returns 生成的透视投影矩阵。
     */
    public static readonly perspective = Projection.createPerspective;
    /**
     * 正交投影简写，等价于 `Projection.createOrthographic`。
     * @param options 正交投影参数。
     * @param out 可选输出矩阵，默认新建 Matrix。
     * @returns 生成的正交投影矩阵。
     */
    public static readonly orthographic = Projection.createOrthographic;
    /**
     * 斜裁剪投影简写，等价于 `Projection.createObliqueProjection`。
     * @param projection 原始投影矩阵。
     * @param plane 视空间裁剪平面。
     * @param options 投影约定，默认按右手系、深度 [0, 1]、非逆 Z 处理。
     * @returns 修改近裁剪面后的新投影矩阵副本。
     */
    public static readonly oblique = Projection.createObliqueProjection;
    /**
     * 抖动投影简写，等价于 `Projection.createJitteredProjection`。
     * @param projection 原始投影矩阵。
     * @param dx X 方向抖动量。
     * @param dy Y 方向抖动量。
     * @param width 可选视口宽度（像素）。
     * @param height 可选视口高度（像素）。
     * @returns 增加抖动后的新投影矩阵副本。
     */
    public static readonly jitter = Projection.createJitteredProjection;
}

export default Projection;
