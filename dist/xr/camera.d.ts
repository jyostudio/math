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
/** Brown–Conrady 畸变。位置参数顺序为 k1、k2、k3、p1、p2，也可传系数对象。 */
export declare class BrownConradyDistortion implements LensDistortion {
    /** 二阶径向畸变系数 k1。 */
    readonly k1: number;
    /** 四阶径向畸变系数 k2。 */
    readonly k2: number;
    /** 六阶径向畸变系数 k3。 */
    readonly k3: number;
    /** 切向畸变系数 p1。 */
    readonly p1: number;
    /** 切向畸变系数 p2。 */
    readonly p2: number;
    /**
     * 使用系数对象构造 Brown–Conrady 畸变模型。
     * @param values 径向与切向系数对象，省略的字段按零处理。
     */
    constructor(values: BrownConradyCoefficients);
    /**
     * 按位置参数构造 Brown–Conrady 畸变模型。
     * @param k1 二阶径向畸变系数，默认 `0`。
     * @param k2 四阶径向畸变系数，默认 `0`。
     * @param k3 六阶径向畸变系数，默认 `0`。
     * @param p1 切向畸变系数，默认 `0`。
     * @param p2 切向畸变系数，默认 `0`。
     */
    constructor(k1?: number, k2?: number, k3?: number, p1?: number, p2?: number);
    /**
     * 计算径向畸变的比例因子。
     * @param r2 归一化坐标到原点距离的平方 `r²`。
     * @returns 径向比例因子 `1 + k1 r² + k2 r⁴ + k3 r⁶`。
     */
    private radial;
    /**
     * 同时应用径向和切向畸变。
     * @param point 归一化图像平面上的理想坐标，`point.x` 向右、`point.y` 向下。
     * @returns 畸变后的归一化图像坐标；坐标分量非有限时抛出 `RangeError`。
     */
    forward(point: Point2): Vector2;
    /**
     * 从畸变点起步，用解析雅可比矩阵做二维 Newton 迭代；选项无效、奇异或未收敛时报错。
     * @param point 归一化图像平面上的畸变坐标，`point.x` 向右、`point.y` 向下。
     * @param maxIterations 最大迭代次数，默认 `20`，须为正整数。
     * @param tolerance 前向残差范数容差，默认 `1e-12`，须为正有限数。
     * @returns 反解得到的理想归一化图像坐标。
     */
    inverse(point: Point2, maxIterations?: number, tolerance?: number): Vector2;
}
/** 等距鱼眼加四项角度多项式，适用于前半球上单调的标定曲线。 */
export declare class FisheyeDistortion implements LensDistortion {
    /** 入射角三次幂项系数 k1。 */
    readonly k1: number;
    /** 入射角五次幂项系数 k2。 */
    readonly k2: number;
    /** 入射角七次幂项系数 k3。 */
    readonly k3: number;
    /** 入射角九次幂项系数 k4。 */
    readonly k4: number;
    /**
     * 使用系数对象构造鱼眼畸变模型。
     * @param values 角度多项式系数对象，省略的字段按零处理。
     */
    constructor(values: FisheyeCoefficients);
    /**
     * 按位置参数构造鱼眼畸变模型。
     * @param k1 入射角三次幂项系数，默认 `0`。
     * @param k2 入射角五次幂项系数，默认 `0`。
     * @param k3 入射角七次幂项系数，默认 `0`。
     * @param k4 入射角九次幂项系数，默认 `0`。
     */
    constructor(k1?: number, k2?: number, k3?: number, k4?: number);
    /**
     * 计算入射角对应的鱼眼成像半径。
     * @param theta 入射角（弧度）。
     * @returns 多项式修正后的成像半径 `θ(1 + k1 θ² + k2 θ⁴ + k3 θ⁶ + k4 θ⁸)`。
     */
    private radius;
    /**
     * 以 `atan(r)` 作为入射角；即使所有系数为零，仍是等距鱼眼而非针孔。
     * @param point 归一化图像平面上的理想坐标，`point.x` 向右、`point.y` 向下。
     * @returns 畸变后的归一化图像坐标；坐标分量非有限时抛出 `RangeError`。
     */
    forward(point: Point2): Vector2;
    /**
     * 以 Newton 法反解入射角，越出当前区间时改用二分；无前向解时抛出 RangeError。
     * 选项无效、像素超出前半球或迭代未收敛时同样抛出 `RangeError`。
     * @param point 归一化图像平面上的畸变坐标，`point.x` 向右、`point.y` 向下。
     * @param maxIterations 最大迭代次数，默认 `20`，须为正整数。
     * @param tolerance 成像半径残差容差，默认 `1e-12`，须为正有限数。
     * @returns 反解得到的理想归一化图像坐标。
     */
    inverse(point: Point2, maxIterations?: number, tolerance?: number): Vector2;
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
 * 相机内参以像素为单位，像素原点在左上角。相机为右手系，-Z 向前，Y 向上。
 * 投影先得到归一化图像点 (X/-Z, Y/Z)，再应用镜头畸变和内参矩阵。
 */
export declare class CameraIntrinsics {
    /** X 轴方向以像素为单位的焦距，须为正数。 */
    readonly fx: number;
    /** Y 轴方向以像素为单位的焦距，须为正数。 */
    readonly fy: number;
    /** 主点 X 像素坐标，原点在图像左上角。 */
    readonly cx: number;
    /** 主点 Y 像素坐标，原点在图像左上角。 */
    readonly cy: number;
    /** 图像宽度（像素），须为正数。 */
    readonly width: number;
    /** 图像高度（像素），须为正数。 */
    readonly height: number;
    /** 当前相机使用的镜头畸变模型。 */
    readonly distortion: LensDistortion;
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
    constructor(
    /** X 轴方向以像素为单位的焦距，须为正数。 */
    fx: number, 
    /** Y 轴方向以像素为单位的焦距，须为正数。 */
    fy: number, 
    /** 主点 X 像素坐标，原点在图像左上角。 */
    cx: number, 
    /** 主点 Y 像素坐标，原点在图像左上角。 */
    cy: number, 
    /** 图像宽度（像素），须为正数。 */
    width: number, 
    /** 图像高度（像素），须为正数。 */
    height: number, distortion?: LensDistortion | BrownConradyCoefficients);
    /**
     * 仅去除内参，不去畸变。归一化图像平面的 Y 仍向下。
     * @param point 像素坐标，`point.x` 向右、`point.y` 向下，原点在图像左上角。
     * @returns 去除焦距缩放和主点偏移后的归一化图像坐标；坐标分量非有限时抛出 `RangeError`。
     */
    pixelToNormalized(point: Point2): Vector2;
    /**
     * 仅应用内参，不额外施加畸变。
     * @param point 归一化图像坐标，`point.x` 向右、`point.y` 向下。
     * @returns 应用焦距缩放和主点偏移后的像素坐标；坐标分量非有限时抛出 `RangeError`。
     */
    normalizedToPixel(point: Point2): Vector2;
    /**
     * 对归一化图像坐标施加镜头畸变。
     * @param point 理想归一化图像坐标，`point.x` 向右、`point.y` 向下。
     * @returns 畸变后的归一化图像坐标。
     */
    distort(point: Point2): Vector2;
    /**
     * 反解归一化图像坐标的镜头畸变。
     * @param point 畸变的归一化图像坐标，`point.x` 向右、`point.y` 向下。
     * @param maxIterations 可选最大迭代次数，缺省采用畸变模型的默认值。
     * @param tolerance 可选收敛容差，缺省采用畸变模型的默认值。
     * @returns 反解得到的理想归一化图像坐标；模型不收敛时按其定义抛出错误。
     */
    undistort(point: Point2, maxIterations?: number, tolerance?: number): Vector2;
    /**
     * 投影相机前方的点；不裁剪超出图像范围的像素。
     * @param point 相机空间中的三维点，`point.x` 向右、`point.y` 向上、`point.z` 为深度轴且必须小于 `0`（位于相机前方）。
     * @returns 畸变并应用内参后的像素坐标，原点在图像左上角；坐标非有限或点不在相机前方时抛出 `RangeError`。
     */
    project(point: Point3): Vector2;
    /**
     * 反投影到相机空间，深度为沿 -Z 轴的正距离，不是到相机中心的距离。
     * @param pixel 像素坐标，`pixel.x` 向右、`pixel.y` 向下，原点在图像左上角。
     * @param depth 沿 -Z 轴的正距离（与相机坐标同单位），须为正有限数。
     * @returns 去畸变并反投影得到的相机空间三维点；深度或像素坐标无效时抛出 `RangeError`。
     */
    unproject(pixel: Point2, depth: number): Vector3;
    /**
     * 返回从相机中心出发、方向已单位化的相机空间射线。
     * @param pixel 像素坐标，`pixel.x` 向右、`pixel.y` 向下，原点在图像左上角。
     * @returns 原点为相机空间零向量、穿过指定像素的单位方向射线。
     */
    unprojectRay(pixel: Point2): Ray;
    /**
     * 行向量内参矩阵，满足 (x, y, 1) K = (u, v, 1)，主点位于第三行。
     * @returns 3×3 行向量内参矩阵（不含镜头畸变）。
     */
    intrinsicMatrix(): Matrix3x3;
    /**
     * 针孔水平视场角（弧度），考虑主点偏移，不含镜头畸变。
     * @returns 主点左右两侧水平视场角之和（弧度）。
     */
    get fovX(): number;
    /**
     * 针孔垂直视场角（弧度），考虑主点偏移，不含镜头畸变。
     * @returns 主点上下两侧垂直视场角之和（弧度）。
     */
    get fovY(): number;
    /**
     * 将内参转换到宽高均为 1 的图像，保留同一畸变模型。
     * @returns 新的 `CameraIntrinsics`，焦距与主点按宽高缩放，图像尺寸为 1×1。
     */
    normalized(): CameraIntrinsics;
    /**
     * 判断像素是否落在半开区间 `[0, width) × [0, height)`。
     * @param point 待判断的像素坐标，`point.x` 向右、`point.y` 向下，原点在图像左上角。
     * @returns 位于图像范围内返回 `true`，否则返回 `false`。
     */
    containsPixel(point: Point2): boolean;
    /**
     * 创建理想输出 → 畸变输入的像素中心源 UV 表，不裁切越界值。
     * @param width 输出表宽度（像素），省略时取当前相机宽度。
     * @param height 输出表高度（像素），省略时取当前相机高度。
     * @returns 长度为 `width * height * 2` 的 `Float32Array`，逐行存放归一化源 UV。
     */
    createUndistortionMap(width?: number, height?: number): Float32Array;
    /**
     * 创建理想输出 → 畸变输入的像素中心源 UV 表，并写入调用方提供的缓冲区。
     * @param width 输出表宽度（像素）。
     * @param height 输出表高度（像素）。
     * @param output 调用方提供的 `Float32Array` 或 `Float64Array`，长度至少为 `width * height * 2`；足够大时原样复用。
     * @returns 写入后的 `output` 缓冲区，类型与传入类型相同。
     */
    createUndistortionMap<T extends CameraArray>(width: number, height: number, output: T): T;
    /**
     * 创建畸变输出 → 理想输入的像素中心源 UV 表。
     * @param width 输出表宽度（像素），省略时取当前相机宽度。
     * @param height 输出表高度（像素），省略时取当前相机高度。
     * @returns 长度为 `width * height * 2` 的 `Float32Array`，逐行存放归一化源 UV；逆解失败的像素写入两个 `NaN`。
     */
    createDistortionMap(width?: number, height?: number): Float32Array;
    /**
     * 创建畸变输出 → 理想输入的像素中心源 UV 表，并写入调用方提供的缓冲区。
     * @param width 输出表宽度（像素）。
     * @param height 输出表高度（像素）。
     * @param output 调用方提供的 `Float32Array` 或 `Float64Array`，长度至少为 `width * height * 2`；足够大时原样复用。
     * @returns 写入后的 `output` 缓冲区，类型与传入类型相同；逆解失败的像素写入两个 `NaN`。
     */
    createDistortionMap<T extends CameraArray>(width: number, height: number, output: T): T;
    /**
     * 创建相机空间单位射线表，每像素按 XYZ 存放，Y 向上、-Z 向前。
     * @param width 输出表宽度（像素），省略时取当前相机宽度。
     * @param height 输出表高度（像素），省略时取当前相机高度。
     * @returns 长度为 `width * height * 3` 的 `Float32Array`；逆解不可用或失败的像素写入三个 `NaN`。
     */
    createRayMap(width?: number, height?: number): Float32Array;
    /**
     * 创建相机空间单位射线表并写入调用方提供的缓冲区，每像素按 XYZ 存放，Y 向上、-Z 向前。
     * @param width 输出表宽度（像素）。
     * @param height 输出表高度（像素）。
     * @param output 调用方提供的 `Float32Array` 或 `Float64Array`，长度至少为 `width * height * 3`；足够大时原样复用。
     * @returns 写入后的 `output` 缓冲区，类型与传入类型相同；逆解不可用或失败的像素写入三个 `NaN`。
     */
    createRayMap<T extends CameraArray>(width: number, height: number, output: T): T;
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
    private buildMap;
    /**
     * 色差校正表，理想输出 → 畸变输入；每像素连续 6 项 Ru,Rv,Gu,Gv,Bu,Bv。
     * @param models 三色通道畸变模型；未指定的颜色沿用相机自身的畸变模型。
     * @param width 输出表宽度（像素），默认当前相机宽度。
     * @param height 输出表高度（像素），默认当前相机高度。
     * @param output 可选的调用方输出缓冲区；省略时新建 `Float32Array`。
     * @returns 逐像素存放红、绿、蓝三个源 UV 的浮点数组，每像素共 6 个元素；越界值不裁切。
     */
    createChromaticAberrationMap(models: ChromaticAberration, width?: number, height?: number, output?: CameraArray): CameraArray;
    /**
     * 从普通或三色源 UV 表生成有效遮罩，每像素 0/1；任一通道超出闭区间 `[0,1]` 则无效。
     * 通道数或表长不匹配时抛出 `RangeError`。
     * @param map 展平的源 UV 表，每像素含 `channels * 2` 个分量；默认用当前相机生成去畸变表。
     * @param channels 每个像素包含的颜色通道数，允许 `1`（单通道）或 `3`（RGB），默认 `1`。
     * @returns `Uint8Array` 遮罩，长度为 `map.length / (channels * 2)`；逐像素取 `1` 表示全部 UV 分量均在 `[0,1]` 内，否则为 `0`。
     */
    createValidityMask(map?: CameraArray, channels?: 1 | 3): Uint8Array;
    /**
     * 规则校正网格，参数为格子数（非顶点数）。`inverse=true` 时用于给理想图模拟畸变。
     * @param columns 网格列数（格子数），默认 `32`；顶点列数为 `columns + 1`。
     * @param rows 网格行数（格子数），默认 `32`；顶点行数为 `rows + 1`。
     * @param inverse 为 `true` 时按畸变输出求理想输入，为 `false` 时按理想输出求畸变输入；默认 `false`。
     * @returns 校正网格，含规则顶点位置、逐顶点源 UV、逐顶点有效遮罩和三角形索引；UV 越界的顶点遮罩为 `0`。
     */
    createDistortionMesh(columns?: number, rows?: number, inverse?: boolean): CameraDistortionMesh;
    /**
     * 计算一一对应的相机空间点和观测像素的重投影残差，至少需要一对。
     * @param points 相机空间三维点数组，元素与 `pixels` 一一对应。
     * @param pixels 观测像素坐标数组，原点在左上角，长度与 `points` 相同且至少为 1。
     * @returns 重投影报告；误差符号为预测像素减观测像素，RMS 为二维残差长度的均方根；空数组或长度不一致时抛出 `RangeError`。
     */
    reprojectionErrors(points: readonly Point3[], pixels: readonly Point2[]): ReprojectionReport;
    /**
     * 计算观测像素占据的网格比例（0 到 1），忽略图像外点，同格只计一次。
     * @param pixels 观测像素坐标数组，坐标分量须为有限数。
     * @param columns 水平网格列数，默认 `4`，须为正安全整数。
     * @param rows 垂直网格行数，默认 `3`，须为正安全整数，且 `columns * rows` 须为安全整数。
     * @returns 被至少一个图像内像素占据的格子数除以总格数；行列非法时抛出 `RangeError`。
     */
    validateCoverage(pixels: readonly Point2[], columns?: number, rows?: number): number;
}
