import Ray from '../ray.js';
import { Matrix3x3 } from '../small-matrices.js';
import { Vector2 } from '../vector2.js';
import { Vector3 } from '../vector3.js';

/** 归一化图像平面或像素平面上的二维点，只读取 `x`、`y` 分量。 */
type Point2 = Readonly<Pick<Vector2, 'x' | 'y'>>;
/** 相机空间中的三维点，只读取 `x`、`y`、`z` 分量。 */
type Point3 = Readonly<Pick<Vector3, 'x' | 'y' | 'z'>>;
/** 导出二维像素坐标别名 `CameraPixel` 与三维相机空间点别名 `CameraPoint`。 */
export type { Point2 as CameraPixel, Point3 as CameraPoint };

/** 径向系数 k1/k2/k3 和切向系数 p1/p2，缺省为零。 */
export interface BrownConradyCoefficients {
    /** 二阶径向畸变系数 k1。 */
    k1?: number;
    /** 四阶径向畸变系数 k2。 */
    k2?: number;
    /** 六阶径向畸变系数 k3。 */
    k3?: number;
    /** 切向畸变系数 p1。 */
    p1?: number;
    /** 切向畸变系数 p2。 */
    p2?: number;
}
/** 鱼眼系数对应入射角的 3、5、7、9 次幂，缺省为零。 */
export interface FisheyeCoefficients {
    /** 入射角三次幂项系数 k1。 */
    k1?: number;
    /** 入射角五次幂项系数 k2。 */
    k2?: number;
    /** 入射角七次幂项系数 k3。 */
    k3?: number;
    /** 入射角九次幂项系数 k4。 */
    k4?: number;
}

/** 镜头模型在去除内参的图像平面上工作，X 向右，Y 向下。 */
export interface LensDistortion {
    /**
     * 从理想坐标计算畸变坐标。
     * @param point 归一化图像平面上的理想坐标，`point.x` 向右、`point.y` 向下。
     * @returns 畸变后的归一化图像坐标。
     */
    forward(point: Point2): Vector2;
    /**
     * 反解理想坐标，容差以归一化平面上的前向残差计。
     * @param point 归一化图像平面上的畸变坐标，`point.x` 向右、`point.y` 向下。
     * @param maxIterations 可选最大迭代次数，内置实现默认为 `20`，须为正整数。
     * @param tolerance 可选前向残差容差，内置实现默认为 `1e-12`，须为正有限数。
     * @returns 反解得到的理想归一化图像坐标。
     */
    inverse(point: Point2, maxIterations?: number, tolerance?: number): Vector2;
}

/**
 * 校验一组数值是否全部为有限数。
 * @param values 依次待校验的数值参数；任一数值非有限时抛出 `RangeError`。
 */
function checkFinite(...values: number[]): void {
    if (!values.every(Number.isFinite)) throw new RangeError('相机参数和坐标必须是有限数。');
}

/**
 * 校验坐标分量并构造新的二维向量。
 * @param x X 坐标分量。
 * @param y Y 坐标分量。
 * @returns 由已校验坐标组成的新 `Vector2`；任一分量非有限时抛出 `RangeError`。
 */
function checkedPoint(x: number, y: number): Vector2 {
    checkFinite(x, y);
    return new Vector2(x, y);
}

/**
 * 校验逆畸变迭代选项。
 * @param maxIterations 最大迭代次数，须为正安全整数。
 * @param tolerance 收敛容差，须为正有限数。
 */
function checkIteration(maxIterations: number, tolerance: number): void {
    if (!Number.isSafeInteger(maxIterations) || maxIterations < 1 || !Number.isFinite(tolerance) || tolerance <= 0) {
        throw new RangeError('迭代次数必须为正整数，容差必须为正有限数。');
    }
}

/** Brown–Conrady 畸变。位置参数顺序为 k1、k2、k3、p1、p2，也可传系数对象。 */
export class BrownConradyDistortion implements LensDistortion {
    /** 二阶径向畸变系数 k1。 */
    public readonly k1: number;
    /** 四阶径向畸变系数 k2。 */
    public readonly k2: number;
    /** 六阶径向畸变系数 k3。 */
    public readonly k3: number;
    /** 切向畸变系数 p1。 */
    public readonly p1: number;
    /** 切向畸变系数 p2。 */
    public readonly p2: number;

    /**
     * 使用系数对象构造 Brown–Conrady 畸变模型。
     * @param values 径向与切向系数对象，省略的字段按零处理。
     */
    public constructor(values: BrownConradyCoefficients);
    /**
     * 按位置参数构造 Brown–Conrady 畸变模型。
     * @param k1 二阶径向畸变系数，默认 `0`。
     * @param k2 四阶径向畸变系数，默认 `0`。
     * @param k3 六阶径向畸变系数，默认 `0`。
     * @param p1 切向畸变系数，默认 `0`。
     * @param p2 切向畸变系数，默认 `0`。
     */
    public constructor(k1?: number, k2?: number, k3?: number, p1?: number, p2?: number);
    /**
     * 构造 Brown–Conrady 畸变模型，可传系数对象或按位置传入各系数。所有系数必须为有限数，否则抛出 `RangeError`。
     * @param values 系数对象；若传入数值则作为 k1，此时其余参数依次作为 k2、k3、p1、p2。默认 `0`。
     * @param k2 四阶径向畸变系数（仅 `values` 为数值时使用），默认 `0`。
     * @param k3 六阶径向畸变系数（仅 `values` 为数值时使用），默认 `0`。
     * @param p1 切向畸变系数（仅 `values` 为数值时使用），默认 `0`。
     * @param p2 切向畸变系数（仅 `values` 为数值时使用），默认 `0`。
     */
    public constructor(values: number | BrownConradyCoefficients = 0, k2 = 0, k3 = 0, p1 = 0, p2 = 0) {
        const c = typeof values === 'number' ? { k1: values, k2, k3, p1, p2 } : values;
        const { k1 = 0, k2: b = 0, k3: d = 0, p1: p = 0, p2: q = 0 } = c;
        checkFinite(k1, b, d, p, q);
        this.k1 = k1; this.k2 = b; this.k3 = d; this.p1 = p; this.p2 = q;
    }

    /**
     * 计算径向畸变的比例因子。
     * @param r2 归一化坐标到原点距离的平方 `r²`。
     * @returns 径向比例因子 `1 + k1 r² + k2 r⁴ + k3 r⁶`。
     */
    private radial(r2: number): number {
        return 1 + r2 * (this.k1 + r2 * (this.k2 + r2 * this.k3));
    }

    /**
     * 同时应用径向和切向畸变。
     * @param point 归一化图像平面上的理想坐标，`point.x` 向右、`point.y` 向下。
     * @returns 畸变后的归一化图像坐标；坐标分量非有限时抛出 `RangeError`。
     */
    public forward(point: Point2): Vector2 {
        const { x, y } = point;
        const r2 = x * x + y * y, radial = this.radial(r2);
        return checkedPoint(x * radial + 2 * this.p1 * x * y + this.p2 * (r2 + 2 * x * x),
            y * radial + this.p1 * (r2 + 2 * y * y) + 2 * this.p2 * x * y);
    }

    /**
     * 从畸变点起步，用解析雅可比矩阵做二维 Newton 迭代；选项无效、奇异或未收敛时报错。
     * @param point 归一化图像平面上的畸变坐标，`point.x` 向右、`point.y` 向下。
     * @param maxIterations 最大迭代次数，默认 `20`，须为正整数。
     * @param tolerance 前向残差范数容差，默认 `1e-12`，须为正有限数。
     * @returns 反解得到的理想归一化图像坐标。
     */
    public inverse(point: Point2, maxIterations = 20, tolerance = 1e-12): Vector2 {
        checkIteration(maxIterations, tolerance);
        let { x, y } = point;
        for (let i = 0; i <= maxIterations; i++) {
            const f = this.forward({ x, y }), ex = f.x - point.x, ey = f.y - point.y;
            if (Math.hypot(ex, ey) <= tolerance) return new Vector2(x, y);
            if (i === maxIterations) break;
            const r2 = x * x + y * y, radial = this.radial(r2);
            // dr = 2 · d(radial)/d(r²)，两个非对角偏导相等。
            const dr = 2 * (this.k1 + r2 * (2 * this.k2 + r2 * 3 * this.k3));
            const a = radial + x * x * dr + 2 * this.p1 * y + 6 * this.p2 * x;
            const b = x * y * dr + 2 * (this.p1 * x + this.p2 * y);
            const d = radial + y * y * dr + 6 * this.p1 * y + 2 * this.p2 * x;
            const det = a * d - b * b;
            if (!Number.isFinite(det) || det <= 0) break;
            x -= (d * ex - b * ey) / det;
            y -= (a * ey - b * ex) / det;
        }
        throw new RangeError('Brown–Conrady 逆畸变遇到折叠、奇异点或迭代未收敛。');
    }
}

/** 等距鱼眼加四项角度多项式，适用于前半球上单调的标定曲线。 */
export class FisheyeDistortion implements LensDistortion {
    /** 入射角三次幂项系数 k1。 */
    public readonly k1: number;
    /** 入射角五次幂项系数 k2。 */
    public readonly k2: number;
    /** 入射角七次幂项系数 k3。 */
    public readonly k3: number;
    /** 入射角九次幂项系数 k4。 */
    public readonly k4: number;

    /**
     * 使用系数对象构造鱼眼畸变模型。
     * @param values 角度多项式系数对象，省略的字段按零处理。
     */
    public constructor(values: FisheyeCoefficients);
    /**
     * 按位置参数构造鱼眼畸变模型。
     * @param k1 入射角三次幂项系数，默认 `0`。
     * @param k2 入射角五次幂项系数，默认 `0`。
     * @param k3 入射角七次幂项系数，默认 `0`。
     * @param k4 入射角九次幂项系数，默认 `0`。
     */
    public constructor(k1?: number, k2?: number, k3?: number, k4?: number);
    /**
     * 构造鱼眼畸变模型，可传系数对象或按位置传入各系数。所有系数必须为有限数，否则抛出 `RangeError`。
     * @param values 系数对象；若传入数值则作为 k1，此时其余参数依次作为 k2、k3、k4。默认 `0`。
     * @param k2 入射角五次幂项系数（仅 `values` 为数值时使用），默认 `0`。
     * @param k3 入射角七次幂项系数（仅 `values` 为数值时使用），默认 `0`。
     * @param k4 入射角九次幂项系数（仅 `values` 为数值时使用），默认 `0`。
     */
    public constructor(values: number | FisheyeCoefficients = 0, k2 = 0, k3 = 0, k4 = 0) {
        const c = typeof values === 'number' ? { k1: values, k2, k3, k4 } : values;
        const { k1 = 0, k2: b = 0, k3: d = 0, k4: e = 0 } = c;
        checkFinite(k1, b, d, e);
        this.k1 = k1; this.k2 = b; this.k3 = d; this.k4 = e;
    }

    /**
     * 计算入射角对应的鱼眼成像半径。
     * @param theta 入射角（弧度）。
     * @returns 多项式修正后的成像半径 `θ(1 + k1 θ² + k2 θ⁴ + k3 θ⁶ + k4 θ⁸)`。
     */
    private radius(theta: number): number {
        const t = theta * theta;
        return theta * (1 + t * (this.k1 + t * (this.k2 + t * (this.k3 + t * this.k4))));
    }

    /**
     * 以 `atan(r)` 作为入射角；即使所有系数为零，仍是等距鱼眼而非针孔。
     * @param point 归一化图像平面上的理想坐标，`point.x` 向右、`point.y` 向下。
     * @returns 畸变后的归一化图像坐标；坐标分量非有限时抛出 `RangeError`。
     */
    public forward(point: Point2): Vector2 {
        const { x, y } = point;
        const r = Math.hypot(x, y);
        if (r === 0) return new Vector2();
        const scale = this.radius(Math.atan(r)) / r;
        return checkedPoint(x * scale, y * scale);
    }

    /**
     * 以 Newton 法反解入射角，越出当前区间时改用二分；无前向解时抛出 RangeError。
     * 选项无效、像素超出前半球或迭代未收敛时同样抛出 `RangeError`。
     * @param point 归一化图像平面上的畸变坐标，`point.x` 向右、`point.y` 向下。
     * @param maxIterations 最大迭代次数，默认 `20`，须为正整数。
     * @param tolerance 成像半径残差容差，默认 `1e-12`，须为正有限数。
     * @returns 反解得到的理想归一化图像坐标。
     */
    public inverse(point: Point2, maxIterations = 20, tolerance = 1e-12): Vector2 {
        const { x, y } = point;
        checkIteration(maxIterations, tolerance);
        const r = Math.hypot(x, y);
        if (r === 0) return new Vector2();
        let lo = 0, hi = Math.PI / 2;
        if (!Number.isFinite(r) || r >= this.radius(hi)) throw new RangeError('鱼眼像素超出相机前半球。');
        let theta = Math.min(r, hi);
        for (let i = 0; i <= maxIterations; i++) {
            const error = this.radius(theta) - r;
            if (Math.abs(error) <= tolerance && theta < Math.PI / 2) {
                const scale = Math.tan(theta) / r;
                return checkedPoint(x * scale, y * scale);
            }
            if (error < 0) lo = theta; else hi = theta;
            const t = theta * theta;
            const derivative = 1 + t * (3 * this.k1 + t * (5 * this.k2 + t * (7 * this.k3 + t * 9 * this.k4)));
            const next = theta - error / derivative;
            theta = next > lo && next < hi ? next : (lo + hi) / 2;
        }
        throw new RangeError('鱼眼逆畸变迭代未收敛。');
    }
}

/** 按点统计重投影残差，符号为预测减观测。RMS 是二维残差长度的均方根。 */
export interface ReprojectionReport {
    /** 像素误差向量，按输入顺序排列。 */
    readonly errors: Vector2[];
    /** 像素单位的 RMS。 */
    readonly rms: number;
    /** 误差的 X、Y 分别除以 fx、fy，不反解畸变。 */
    readonly normalizedErrors: Vector2[];
    /** 焦距归一化后的 RMS。 */
    readonly normalizedRms: number;
}

/** 相机查找表的浮点精度；传入双精度目标时不会经过单精度中间表。 */
export type CameraArray = Float32Array | Float64Array;

/** 三色镜头分别标定，缺省通道沿用相机自身模型。 */
export interface ChromaticAberration {
    /** 红色通道的畸变模型；省略时沿用相机自身的畸变模型。 */
    red?: LensDistortion;
    /** 绿色通道的畸变模型；省略时沿用相机自身的畸变模型。 */
    green?: LensDistortion;
    /** 蓝色通道的畸变模型；省略时沿用相机自身的畸变模型。 */
    blue?: LensDistortion;
}

/** 输出顶点位置为左上原点 UV，源纹理 UV 和遮罩逐顶点对应，索引每三项构成一个三角形。 */
export interface CameraDistortionMesh {
    /** 每个顶点的输出位置，按 `x`、`y` 成对存放，范围为 `[0, 1]`，原点在左上角。 */
    readonly positions: Float32Array;
    /** 每个顶点对应的源纹理归一化 UV，按 `u`、`v` 成对存放，不裁切越界值。 */
    readonly uvs: Float32Array;
    /** 每个顶点的有效性标记，`1` 表示 UV 均位于 `[0, 1]`，`0` 表示越界。 */
    readonly mask: Uint8Array;
    /** 三角形索引，每三个连续元素构成一个三角形。 */
    readonly indices: Uint32Array;
}

/**
 * 校验查找表尺寸并计算元素总数。
 * @param width 查找表宽度（像素），须为正安全整数。
 * @param height 查找表高度（像素），须为正安全整数。
 * @param components 每个像素占用的元素数。
 * @returns `width * height * components` 的元素总数；尺寸非法或总数超过 `2³²−1` 时抛出 `RangeError`。
 */
function mapSize(width: number, height: number, components: number): number {
    const size = width * height * components;
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1 || size > 0xffffffff) {
        throw new RangeError('查找表宽高必须为正整数，元素数不可超过 2³²−1。');
    }
    return size;
}

/**
 * 分配或校验查找表输出数组。
 * @param length 需要的最小元素数。
 * @param out 可选的调用方输出缓冲区，须为长度不少于 `length` 的 `Float32Array` 或 `Float64Array`。
 * @returns `out` 存在且合法时原样返回，否则新建长度为 `length` 的 `Float32Array`；缓冲区非法时抛出 `RangeError`。
 */
function mapOutput(length: number, out?: CameraArray): CameraArray {
    if (!out) return new Float32Array(length);
    if (!(out instanceof Float32Array || out instanceof Float64Array) || out.length < length) {
        throw new RangeError('需要足够大的 Float32Array 或 Float64Array。');
    }
    return out;
}

/**
 * 相机内参以像素为单位，像素原点在左上角。相机为右手系，-Z 向前，Y 向上。
 * 投影先得到归一化图像点 (X/-Z, Y/Z)，再应用镜头畸变和内参矩阵。
 */
export class CameraIntrinsics {
    /** 当前相机使用的镜头畸变模型。 */
    public readonly distortion: LensDistortion;

    /**
     * 构造相机内参。数值参数必须为有限数，焦距和图像尺寸必须为正数，否则抛出 `RangeError`；畸变模型未实现 `forward` 和 `inverse` 时抛出 `TypeError`。
     * @param fx X 轴方向以像素为单位的焦距，须为正数。
     * @param fy Y 轴方向以像素为单位的焦距，须为正数。
     * @param cx 主点 X 像素坐标，原点在图像左上角。
     * @param cy 主点 Y 像素坐标，原点在图像左上角。
     * @param width 图像宽度（像素），须为正数。
     * @param height 图像高度（像素），须为正数。
     * @param distortion 镜头畸变模型或 Brown–Conrady 系数对象；省略时使用全零系数。
     */
    public constructor(
        /** X 轴方向以像素为单位的焦距，须为正数。 */
        public readonly fx: number,
        /** Y 轴方向以像素为单位的焦距，须为正数。 */
        public readonly fy: number,
        /** 主点 X 像素坐标，原点在图像左上角。 */
        public readonly cx: number,
        /** 主点 Y 像素坐标，原点在图像左上角。 */
        public readonly cy: number,
        /** 图像宽度（像素），须为正数。 */
        public readonly width: number,
        /** 图像高度（像素），须为正数。 */
        public readonly height: number,
        distortion: LensDistortion | BrownConradyCoefficients = {}) {
        checkFinite(fx, fy, cx, cy, width, height);
        if (fx <= 0 || fy <= 0 || width <= 0 || height <= 0) throw new RangeError('焦距和图像尺寸必须为正数。');
        this.distortion = 'forward' in distortion ? distortion : new BrownConradyDistortion(distortion);
        if (typeof this.distortion.forward !== 'function' || typeof this.distortion.inverse !== 'function') {
            throw new TypeError('畸变模型必须实现 forward 和 inverse。');
        }
    }

    /**
     * 仅去除内参，不去畸变。归一化图像平面的 Y 仍向下。
     * @param point 像素坐标，`point.x` 向右、`point.y` 向下，原点在图像左上角。
     * @returns 去除焦距缩放和主点偏移后的归一化图像坐标；坐标分量非有限时抛出 `RangeError`。
     */
    public pixelToNormalized(point: Point2): Vector2 {
        const { x, y } = point;
        return checkedPoint((x - this.cx) / this.fx, (y - this.cy) / this.fy);
    }

    /**
     * 仅应用内参，不额外施加畸变。
     * @param point 归一化图像坐标，`point.x` 向右、`point.y` 向下。
     * @returns 应用焦距缩放和主点偏移后的像素坐标；坐标分量非有限时抛出 `RangeError`。
     */
    public normalizedToPixel(point: Point2): Vector2 {
        const { x, y } = point;
        return checkedPoint(this.fx * x + this.cx, this.fy * y + this.cy);
    }

    /**
     * 对归一化图像坐标施加镜头畸变。
     * @param point 理想归一化图像坐标，`point.x` 向右、`point.y` 向下。
     * @returns 畸变后的归一化图像坐标。
     */
    public distort(point: Point2): Vector2 { return this.distortion.forward(point); }

    /**
     * 反解归一化图像坐标的镜头畸变。
     * @param point 畸变的归一化图像坐标，`point.x` 向右、`point.y` 向下。
     * @param maxIterations 可选最大迭代次数，缺省采用畸变模型的默认值。
     * @param tolerance 可选收敛容差，缺省采用畸变模型的默认值。
     * @returns 反解得到的理想归一化图像坐标；模型不收敛时按其定义抛出错误。
     */
    public undistort(point: Point2, maxIterations?: number, tolerance?: number): Vector2 {
        return this.distortion.inverse(point, maxIterations, tolerance);
    }

    /**
     * 投影相机前方的点；不裁剪超出图像范围的像素。
     * @param point 相机空间中的三维点，`point.x` 向右、`point.y` 向上、`point.z` 为深度轴且必须小于 `0`（位于相机前方）。
     * @returns 畸变并应用内参后的像素坐标，原点在图像左上角；坐标非有限或点不在相机前方时抛出 `RangeError`。
     */
    public project(point: Point3): Vector2 {
        const { x, y, z } = point;
        checkFinite(x, y, z);
        if (z >= 0) throw new RangeError('投影点必须位于相机前方（z < 0）。');
        return this.normalizedToPixel(this.distort({ x: x / -z, y: y / z }));
    }

    /**
     * 反投影到相机空间，深度为沿 -Z 轴的正距离，不是到相机中心的距离。
     * @param pixel 像素坐标，`pixel.x` 向右、`pixel.y` 向下，原点在图像左上角。
     * @param depth 沿 -Z 轴的正距离（与相机坐标同单位），须为正有限数。
     * @returns 去畸变并反投影得到的相机空间三维点；深度或像素坐标无效时抛出 `RangeError`。
     */
    public unproject(pixel: Point2, depth: number): Vector3 {
        if (!Number.isFinite(depth) || depth <= 0) throw new RangeError('深度必须为正有限数。');
        const n = this.undistort(this.pixelToNormalized(pixel));
        return new Vector3(n.x * depth, -n.y * depth, -depth);
    }

    /**
     * 返回从相机中心出发、方向已单位化的相机空间射线。
     * @param pixel 像素坐标，`pixel.x` 向右、`pixel.y` 向下，原点在图像左上角。
     * @returns 原点为相机空间零向量、穿过指定像素的单位方向射线。
     */
    public unprojectRay(pixel: Point2): Ray {
        const direction = this.unproject(pixel, 1);
        direction.normalize();
        return new Ray(Vector3.zero, direction);
    }

    /**
     * 行向量内参矩阵，满足 (x, y, 1) K = (u, v, 1)，主点位于第三行。
     * @returns 3×3 行向量内参矩阵（不含镜头畸变）。
     */
    public intrinsicMatrix(): Matrix3x3 {
        return new Matrix3x3(this.fx, 0, 0, 0, this.fy, 0, this.cx, this.cy, 1);
    }

    /**
     * 针孔水平视场角（弧度），考虑主点偏移，不含镜头畸变。
     * @returns 主点左右两侧水平视场角之和（弧度）。
     */
    public get fovX(): number { return Math.atan2(this.cx, this.fx) + Math.atan2(this.width - this.cx, this.fx); }

    /**
     * 针孔垂直视场角（弧度），考虑主点偏移，不含镜头畸变。
     * @returns 主点上下两侧垂直视场角之和（弧度）。
     */
    public get fovY(): number { return Math.atan2(this.cy, this.fy) + Math.atan2(this.height - this.cy, this.fy); }

    /**
     * 将内参转换到宽高均为 1 的图像，保留同一畸变模型。
     * @returns 新的 `CameraIntrinsics`，焦距与主点按宽高缩放，图像尺寸为 1×1。
     */
    public normalized(): CameraIntrinsics {
        return new CameraIntrinsics(this.fx / this.width, this.fy / this.height,
            this.cx / this.width, this.cy / this.height, 1, 1, this.distortion);
    }

    /**
     * 判断像素是否落在半开区间 `[0, width) × [0, height)`。
     * @param point 待判断的像素坐标，`point.x` 向右、`point.y` 向下，原点在图像左上角。
     * @returns 位于图像范围内返回 `true`，否则返回 `false`。
     */
    public containsPixel(point: Point2): boolean {
        const { x, y } = point;
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }

    /**
     * 创建理想输出 → 畸变输入的像素中心源 UV 表，不裁切越界值。
     * @param width 输出表宽度（像素），省略时取当前相机宽度。
     * @param height 输出表高度（像素），省略时取当前相机高度。
     * @returns 长度为 `width * height * 2` 的 `Float32Array`，逐行存放归一化源 UV。
     */
    public createUndistortionMap(width?: number, height?: number): Float32Array;
    /**
     * 创建理想输出 → 畸变输入的像素中心源 UV 表，并写入调用方提供的缓冲区。
     * @param width 输出表宽度（像素）。
     * @param height 输出表高度（像素）。
     * @param output 调用方提供的 `Float32Array` 或 `Float64Array`，长度至少为 `width * height * 2`；足够大时原样复用。
     * @returns 写入后的 `output` 缓冲区，类型与传入类型相同。
     */
    public createUndistortionMap<T extends CameraArray>(width: number, height: number, output: T): T;
    /**
     * 创建理想输出到畸变输入的像素中心源 UV 表。宽度和高度默认取相机尺寸。
     * @param width 输出表宽度（像素），默认当前相机宽度。
     * @param height 输出表高度（像素），默认当前相机高度。
     * @param output 可选的调用方输出缓冲区；省略时新建 `Float32Array`。
     * @returns 逐行存放源 UV 的数组，共 `width * height * 2` 个元素；越界值不裁切。
     */
    public createUndistortionMap(width = this.width, height = this.height, output?: CameraArray): CameraArray {
        return this.buildMap(width, height, [this.distortion], false, output);
    }

    /**
     * 创建畸变输出 → 理想输入的像素中心源 UV 表。
     * @param width 输出表宽度（像素），省略时取当前相机宽度。
     * @param height 输出表高度（像素），省略时取当前相机高度。
     * @returns 长度为 `width * height * 2` 的 `Float32Array`，逐行存放归一化源 UV；逆解失败的像素写入两个 `NaN`。
     */
    public createDistortionMap(width?: number, height?: number): Float32Array;
    /**
     * 创建畸变输出 → 理想输入的像素中心源 UV 表，并写入调用方提供的缓冲区。
     * @param width 输出表宽度（像素）。
     * @param height 输出表高度（像素）。
     * @param output 调用方提供的 `Float32Array` 或 `Float64Array`，长度至少为 `width * height * 2`；足够大时原样复用。
     * @returns 写入后的 `output` 缓冲区，类型与传入类型相同；逆解失败的像素写入两个 `NaN`。
     */
    public createDistortionMap<T extends CameraArray>(width: number, height: number, output: T): T;
    /**
     * 创建畸变输出到理想输入的像素中心源 UV 表。宽度和高度默认取相机尺寸。
     * @param width 输出表宽度（像素），默认当前相机宽度。
     * @param height 输出表高度（像素），默认当前相机高度。
     * @param output 可选的调用方输出缓冲区；省略时新建 `Float32Array`。
     * @returns 逐行存放源 UV 的数组，共 `width * height * 2` 个元素；逆解失败的像素写入两个 `NaN`。
     */
    public createDistortionMap(width = this.width, height = this.height, output?: CameraArray): CameraArray {
        return this.buildMap(width, height, [this.distortion], true, output);
    }

    /**
     * 创建相机空间单位射线表，每像素按 XYZ 存放，Y 向上、-Z 向前。
     * @param width 输出表宽度（像素），省略时取当前相机宽度。
     * @param height 输出表高度（像素），省略时取当前相机高度。
     * @returns 长度为 `width * height * 3` 的 `Float32Array`；逆解不可用或失败的像素写入三个 `NaN`。
     */
    public createRayMap(width?: number, height?: number): Float32Array;
    /**
     * 创建相机空间单位射线表并写入调用方提供的缓冲区，每像素按 XYZ 存放，Y 向上、-Z 向前。
     * @param width 输出表宽度（像素）。
     * @param height 输出表高度（像素）。
     * @param output 调用方提供的 `Float32Array` 或 `Float64Array`，长度至少为 `width * height * 3`；足够大时原样复用。
     * @returns 写入后的 `output` 缓冲区，类型与传入类型相同；逆解不可用或失败的像素写入三个 `NaN`。
     */
    public createRayMap<T extends CameraArray>(width: number, height: number, output: T): T;
    /**
     * 创建相机空间单位射线表。宽度和高度默认取相机尺寸。
     * @param width 输出表宽度（像素），默认当前相机宽度。
     * @param height 输出表高度（像素），默认当前相机高度。
     * @param output 可选的调用方输出缓冲区；省略时新建 `Float32Array`。
     * @returns 逐行存放单位射线 XYZ 分量的数组，共 `width * height * 3` 个元素；逆解不可用或失败的像素写入三个 `NaN`。
     */
    public createRayMap(width = this.width, height = this.height, output?: CameraArray): CameraArray {
        return this.buildMap(width, height, [this.distortion], true, output, true);
    }

    /**
     * 按采样网格批量生成源 UV 或相机空间射线表。
     * @param width 输出网格宽度（列数）。
     * @param height 输出网格高度（行数）。
     * @param models 按通道顺序依次采样的畸变模型列表。
     * @param inverse 为 `true` 时调用各模型的 `inverse` 反解，否则调用 `forward`。
     * @param output 可选的调用方输出缓冲区；省略时新建 `Float32Array`。
     * @param ray 为 `true` 时每通道写入 3 个相机空间单位射线分量，否则写入 2 个源 UV 分量；默认 `false`。
     * @param corners 为 `true` 时在网格顶点（包含四角）采样，为 `false` 时在像素中心采样；默认 `false`。
     * @returns 写入全部通道数据的浮点数组；单个模型抛出 `RangeError` 时对应元素写入 `NaN`，其余错误继续抛出。
     */
    private buildMap(width: number, height: number, models: LensDistortion[], inverse: boolean,
        output?: CameraArray, ray = false, corners = false): CameraArray {
        const stride = ray ? 3 : 2, out = mapOutput(mapSize(width, height, stride * models.length), output);
        const n = { x: 0, y: 0 };
        let i = 0;
        for (let y = 0; y < height; y++) {
            const v = corners ? y / (height - 1) : (y + .5) / height;
            n.y = (v * this.height - this.cy) / this.fy;
            for (let x = 0; x < width; x++) {
                const u = corners ? x / (width - 1) : (x + .5) / width;
                n.x = (u * this.width - this.cx) / this.fx;
                for (const model of models) {
                    try {
                        const p = inverse ? model.inverse(n) : model.forward(n);
                        if (ray) {
                            const length = Math.hypot(p.x, p.y, 1);
                            out[i] = p.x / length; out[i + 1] = -p.y / length; out[i + 2] = -1 / length;
                        } else {
                            out[i] = (p.x * this.fx + this.cx) / this.width;
                            out[i + 1] = (p.y * this.fy + this.cy) / this.height;
                        }
                    } catch (error) {
                        if (!(error instanceof RangeError)) throw error;
                        out.fill(NaN, i, i + stride);
                    }
                    i += stride;
                }
            }
        }
        return out;
    }

    /**
     * 色差校正表，理想输出 → 畸变输入；每像素连续 6 项 Ru,Rv,Gu,Gv,Bu,Bv。
     * @param models 三色通道畸变模型；未指定的颜色沿用相机自身的畸变模型。
     * @param width 输出表宽度（像素），默认当前相机宽度。
     * @param height 输出表高度（像素），默认当前相机高度。
     * @param output 可选的调用方输出缓冲区；省略时新建 `Float32Array`。
     * @returns 逐像素存放红、绿、蓝三个源 UV 的浮点数组，每像素共 6 个元素；越界值不裁切。
     */
    public createChromaticAberrationMap(models: ChromaticAberration, width = this.width, height = this.height,
        output?: CameraArray): CameraArray {
        return this.buildMap(width, height, [models.red ?? this.distortion, models.green ?? this.distortion,
            models.blue ?? this.distortion], false, output);
    }

    /**
     * 从普通或三色源 UV 表生成有效遮罩，每像素 0/1；任一通道超出闭区间 `[0,1]` 则无效。
     * 通道数或表长不匹配时抛出 `RangeError`。
     * @param map 展平的源 UV 表，每像素含 `channels * 2` 个分量；默认用当前相机生成去畸变表。
     * @param channels 每个像素包含的颜色通道数，允许 `1`（单通道）或 `3`（RGB），默认 `1`。
     * @returns `Uint8Array` 遮罩，长度为 `map.length / (channels * 2)`；逐像素取 `1` 表示全部 UV 分量均在 `[0,1]` 内，否则为 `0`。
     */
    public createValidityMask(map: CameraArray = this.createUndistortionMap(), channels: 1 | 3 = 1): Uint8Array {
        const stride = channels * 2;
        if ((channels !== 1 && channels !== 3) || map.length % stride) throw new RangeError('源 UV 表长度或通道数错误。');
        const mask = new Uint8Array(map.length / stride);
        for (let i = 0; i < mask.length; i++) {
            let valid = 1;
            for (let k = 0; k < stride; k++) {
                const value = map[i * stride + k];
                if (!(value >= 0 && value <= 1)) { valid = 0; break; }
            }
            mask[i] = valid;
        }
        return mask;
    }

    /**
     * 规则校正网格，参数为格子数（非顶点数）。`inverse=true` 时用于给理想图模拟畸变。
     * @param columns 网格列数（格子数），默认 `32`；顶点列数为 `columns + 1`。
     * @param rows 网格行数（格子数），默认 `32`；顶点行数为 `rows + 1`。
     * @param inverse 为 `true` 时按畸变输出求理想输入，为 `false` 时按理想输出求畸变输入；默认 `false`。
     * @returns 校正网格，含规则顶点位置、逐顶点源 UV、逐顶点有效遮罩和三角形索引；UV 越界的顶点遮罩为 `0`。
     */
    public createDistortionMesh(columns = 32, rows = 32, inverse = false): CameraDistortionMesh {
        const count = mapSize(columns, rows, 6), width = columns + 1, height = rows + 1;
        const indices = new Uint32Array(count), positions = new Float32Array(mapSize(width, height, 2));
        const uvs = new Float32Array(positions.length);
        this.buildMap(width, height, [this.distortion], inverse, uvs, false, true);
        let i = 0;
        for (let y = 0; y <= rows; y++) {
            for (let x = 0; x <= columns; x++) {
                const a = y * width + x;
                positions[a * 2] = x / columns; positions[a * 2 + 1] = y / rows;
                if (x < columns && y < rows) {
                    indices[i++] = a; indices[i++] = a + width; indices[i++] = a + 1;
                    indices[i++] = a + 1; indices[i++] = a + width; indices[i++] = a + width + 1;
                }
            }
        }
        return { positions, uvs, indices, mask: this.createValidityMask(uvs) };
    }

    /**
     * 计算一一对应的相机空间点和观测像素的重投影残差，至少需要一对。
     * @param points 相机空间三维点数组，元素与 `pixels` 一一对应。
     * @param pixels 观测像素坐标数组，原点在左上角，长度与 `points` 相同且至少为 1。
     * @returns 重投影报告；误差符号为预测像素减观测像素，RMS 为二维残差长度的均方根；空数组或长度不一致时抛出 `RangeError`。
     */
    public reprojectionErrors(points: readonly Point3[], pixels: readonly Point2[]): ReprojectionReport {
        if (!points.length || points.length !== pixels.length) throw new RangeError('标定点和像素数组必须非空且等长。');
        const errors: Vector2[] = [], normalizedErrors: Vector2[] = [];
        let sum = 0, normalizedSum = 0;
        for (let i = 0; i < points.length; i++) {
            const p = this.project(points[i]), q = pixels[i];
            const e = checkedPoint(p.x - q.x, p.y - q.y), n = checkedPoint(e.x / this.fx, e.y / this.fy);
            errors.push(e); normalizedErrors.push(n);
            sum += e.x * e.x + e.y * e.y;
            normalizedSum += n.x * n.x + n.y * n.y;
        }
        return { errors, rms: Math.sqrt(sum / points.length), normalizedErrors, normalizedRms: Math.sqrt(normalizedSum / points.length) };
    }

    /**
     * 计算观测像素占据的网格比例（0 到 1），忽略图像外点，同格只计一次。
     * @param pixels 观测像素坐标数组，坐标分量须为有限数。
     * @param columns 水平网格列数，默认 `4`，须为正安全整数。
     * @param rows 垂直网格行数，默认 `3`，须为正安全整数，且 `columns * rows` 须为安全整数。
     * @returns 被至少一个图像内像素占据的格子数除以总格数；行列非法时抛出 `RangeError`。
     */
    public validateCoverage(pixels: readonly Point2[], columns = 4, rows = 3): number {
        if (!Number.isSafeInteger(columns) || columns < 1 || !Number.isSafeInteger(rows) || rows < 1 || !Number.isSafeInteger(columns * rows)) {
            throw new RangeError('网格行列和总格数必须为正安全整数。');
        }
        const occupied = new Set<number>();
        for (const p of pixels) {
            checkFinite(p.x, p.y);
            if (!this.containsPixel(p)) continue;
            const col = Math.min(columns - 1, Math.floor(p.x / this.width * columns));
            const row = Math.min(rows - 1, Math.floor(p.y / this.height * rows));
            occupied.add(row * columns + col);
        }
        return occupied.size / (columns * rows);
    }
}
