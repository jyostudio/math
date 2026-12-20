import { Matrix } from '../matrix.js';
import { type DepthRange } from '../projection.js';
import { Vector2 } from '../vector2.js';
import { Vector3 } from '../vector3.js';
import { CameraIntrinsics } from './camera.js';
import { type XRRigidPoseLike, type XRNativeTransformLike } from './tracking.js';
import { EyeView } from './view.js';
export { XRDepthLUT, XRRayTable, XRPointCloudBuffer, XRDepthBuffer, XRDepthProcessor } from '../compute/xr-depth.js';
/** 设备 Z、以米表示的轴向深度，或到眼中心的直线距离。 */
export type XRDepthKind = 'device' | 'axial' | 'range';
/** 与 WebXR 深度数据兼容的 CPU 深度图快照。 */
export interface XRDepthMap {
    /** 深度图宽度（像素）。 */
    readonly width: number;
    /** 深度图高度（像素）。 */
    readonly height: number;
    /** 按行优先排列的深度值；有效长度须覆盖 `stride` 布局的最后一个元素。 */
    readonly data: ArrayLike<number>;
    /** 深度值的物理含义：设备归一化 Z、轴向米或到眼中心的径向米。 */
    readonly kind: XRDepthKind;
    /** 传感器原始值转米的比例，例如毫米为 0.001。设备 Z 不允许缩放。 */
    readonly rawValueToMeters?: number;
    /** 每行元素数，缺省等于宽度。 */
    readonly stride?: number;
    /** 无效像素的原始标记值，例如 65535。 */
    readonly invalidValue?: number;
    /** 视图 UV 到深度纹理 UV 的变换，不能直接把纹理坐标当成视图坐标。 */
    readonly normDepthBufferFromNormView?: XRNativeTransformLike;
}
/** WebXR CPU 深度帧的必要字段，不持有 GPU 纹理。 */
export interface XRCPUDepthLike {
    /** 深度图宽度（像素）。 */
    readonly width: number;
    /** 深度图高度（像素）。 */
    readonly height: number;
    /** 传感器深度数据的底层缓冲区；格式由调用方通过 `format` 指定。 */
    readonly data: ArrayBuffer;
    /** 原始深度值换算为米的比例。 */
    readonly rawValueToMeters: number;
    /** 视图 UV 到深度纹理 UV 的变换矩阵。 */
    readonly normDepthBufferFromNormView: XRNativeTransformLike;
}
/**
 * 将 CPU 传感器帧复制为脱离帧生命周期的快照。需明确设备给出的深度定义。
 * `luminance-alpha` 的 L 为低字节、A 为高字节，按小端读取；其它格式按本机类型读取。
 * @param info 传感器帧的宽高、数据缓冲区、比例与深度纹理 UV 变换。
 * @param format 输入数据布局：`luminance-alpha` 与 `unsigned-short` 为每像素 16 位，`float32` 为 32 位。
 * @param kind 原始深度语义；仅支持以米为单位的 `axial` 或 `range`。
 * @returns 独立的 `XRDepthMap` 快照；数据数组为拷贝，`invalidValue` 设为 `0`，UV 变换矩阵也按数值复制。
 */
export declare function depthMapFromXR(info: XRCPUDepthLike, format: 'luminance-alpha' | 'unsigned-short' | 'float32', kind: 'axial' | 'range'): XRDepthMap;
/**
 * 根据内参建立无畸变的离轴透视投影矩阵，主点坐标从图像左上边缘起算。
 * @param camera 相机内参与图像尺寸，焦距与主点均以像素计。
 * @param near 近裁剪面距离。
 * @param far 远裁剪面距离。
 * @param options 可选的深度范围约定与反向 Z 设置。
 * @returns 将相机空间点投影到目标视图的行主序透视投影矩阵。
 */
export declare function projectionFromIntrinsics(camera: CameraIntrinsics, near: number, far: number, options?: {
    /** 深度范围约定；缺省采用 `Projection.createPerspectiveOffCenter` 的默认值。 */
    depthRange?: DepthRange;
    /** 是否使用反向 Z 深度；缺省采用 `Projection.createPerspectiveOffCenter` 的默认值。 */
    reverseZ?: boolean;
}): Matrix;
/** 将相机标定与外参绑定。pose 是相机到世界的变换，不能直接传入世界到相机的外参。 */
export declare class CalibratedCamera {
    /** 相机内参与图像尺寸，供像素投影和反投影使用。 */
    readonly intrinsics: CameraIntrinsics;
    /** 相机局部坐标系到世界坐标系的刚体变换矩阵。 */
    readonly cameraToWorld: Matrix;
    /** 世界坐标系到相机局部坐标系的逆刚体变换矩阵。 */
    readonly worldToCamera: Matrix;
    /**
     * 绑定相机内参与相机到世界的刚体位姿。
     * @param intrinsics 相机内参与图像尺寸，作为只读字段保存。
     * @param pose 相机局部坐标系到世界坐标系的刚体位姿，不能传入世界到相机的逆向变换。
     */
    constructor(
    /** 相机内参与图像尺寸，供像素投影和反投影使用。 */
    intrinsics: CameraIntrinsics, pose: XRRigidPoseLike | XRNativeTransformLike);
    /**
     * 按 OpenCV 相机约定创建标定相机并转换到本库坐标约定。
     * R 为行主序 3×3，`Xcv = R Xworld + t`；相机 +Y 向下、+Z 向前，`t` 以米计。
     * @param intrinsics 相机内参与图像尺寸。
     * @param r 世界到 OpenCV 相机的行主序 3×3 旋转矩阵，共 9 个元素。
     * @param t 世界到 OpenCV 相机的平移向量（米），共 3 个元素。
     * @returns 已将 OpenCV 外参转换到本库相机坐标约定的新标定相机。
     */
    static fromOpenCV(intrinsics: CameraIntrinsics, r: ArrayLike<number>, t: ArrayLike<number>): CalibratedCamera;
    /**
     * 将世界点投影为含畸变的传感器像素坐标，背面点返回 `null`。
     * @param world 世界坐标系中的点。
     * @returns 传感器像素坐标；点不在相机前方（相机空间 `z >= 0`）时返回 `null`。
     */
    project(world: Vector3): Vector2 | null;
    /**
     * 由传感器像素和轴向深度（米）恢复世界坐标点。
     * @param pixel 传感器像素坐标，支持镜头畸变模型。
     * @param meters 相机轴向深度，单位为米。
     * @returns 恢复出的世界坐标系点。
     */
    unproject(pixel: Vector2, meters: number): Vector3;
}
/**
 * 根据 XR 深度值将视图 UV 恢复到世界空间；UV 原点在左上，设备 Z 使用 `[0,1]`，无效深度和无穷远返回 `null`。
 * @param eye 提供投影、逆投影和视图到世界变换的眼视图。
 * @param uv 归一化视图坐标，原点位于左上角。
 * @param depth 深度值：设备 Z 使用 `[0,1]`，轴向或径向深度使用米。
 * @param kind 深度语义，缺省为 `device`。
 * @param result 可选的输出向量，缺省新建；成功时原地写入并返回该实例。
 * @returns 恢复出的世界坐标点；深度无效、超出设备范围或位于无穷远时返回 `null`。
 */
export declare function unprojectXRDepth(eye: EyeView, uv: Vector2, depth: number, kind?: XRDepthKind, result?: Vector3): Vector3 | null;
/**
 * 从上一帧或另一眼深度投影到目标眼，返回目标 UV 和设备 Z，不裁剪视口外的点。
 * @param from 提供待重投影样本的源眼视图。
 * @param to 接收重投影结果的目标眼视图。
 * @param uv 源眼视图中的归一化坐标，原点位于左上角。
 * @param depth 源眼深度值，语义由 `kind` 指定。
 * @param kind 源深度语义，缺省为 `device`。
 * @param result 可选的输出向量，缺省新建；成功时原地写入并返回该实例。
 * @returns 目标眼的视图 UV 与设备 Z 打包成的三维向量，不裁剪视口外坐标；源深度无效时返回 `null`。
 */
export declare function reprojectXRDepth(from: EyeView, to: EyeView, uv: Vector2, depth: number, kind?: XRDepthKind, result?: Vector3): Vector3 | null;
/**
 * 由原始深度图创建紧密 XYZ 世界点云，像素中心为 `(i + 0.5, j + 0.5)`，无效点写入三个 `NaN`。
 * @param eye 提供投影与变换的眼视图，同时作为处理器缓存的键。
 * @param map 原始深度图，像素中心按 `(i + 0.5, j + 0.5)` 采样。
 * @param output 可选的点云输出缓冲区，长度至少为 `map.width * map.height * 3`；缺省新建 `Float32Array`。
 * @returns 写入世界坐标 XYZ 的点云缓冲区；有效点按 `x, y, z` 紧密排列，无效点写入三个 `NaN`。
 */
export declare function depthToPointCloud(eye: EyeView, map: XRDepthMap, output?: Float32Array | Float64Array): Float32Array | Float64Array;
/**
 * 将紧密 XYZ 世界点云正向投影到目标眼的设备深度图。按像素保留最近点，支持逆 Z；
 * 忽略视锥外样本，遮挡造成的空洞为 NaN，不擅自插值。输出尺寸默认等于目标眼视口尺寸。
 * @param eye 提供目标投影与视口深度约定的目标眼视图。
 * @param points 紧密排列的世界坐标 XYZ 点云，长度为 3 的倍数。
 * @param width 目标深度图宽度（像素），缺省为 `eye.viewport.width`。
 * @param height 目标深度图高度（像素），缺省为 `eye.viewport.height`。
 * @param output 可选的 `Float32Array` 输出缓冲区，长度至少为 `width * height`；缺省新建，已有内容会被覆盖。
 * @returns 写入设备深度（`[0,1]`）的 `output`；无样本覆盖的像素为 `NaN`。
 */
export declare function projectXRPointCloud(eye: EyeView, points: Float32Array | Float64Array, width?: number, height?: number, output?: Float32Array): Float32Array;
/**
 * 将源眼整张深度图重投影到目标眼设备深度；视口外样本忽略，空洞为 `NaN`。
 * @param from 提供原始深度图的源眼视图。
 * @param to 接收重投影结果的目标眼视图。
 * @param map 源眼原始深度图，可使用任意允许的深度语义。
 * @param width 目标深度图宽度（像素），缺省为 `to.viewport.width`。
 * @param height 目标深度图高度（像素），缺省为 `to.viewport.height`。
 * @param output 可选的目标 `Float32Array` 缓冲区，长度至少为 `width * height`；缺省新建。
 * @returns 写入目标眼设备深度的 `Float32Array`；视口外样本忽略，空洞为 `NaN`。
 */
export declare function reprojectXRDepthMap(from: EyeView, to: EyeView, map: XRDepthMap, width?: number, height?: number, output?: Float32Array): Float32Array;
/**
 * 用目标眼设备深度图检测世界坐标点是否被遮挡；`1` 为遮挡，无效点、视锥外或空洞写 `0`。
 * @param eye 提供检测投影和视口深度约定的目标眼视图。
 * @param points 紧密排列的世界坐标 XYZ 点云，须为 `Float32Array` 或 `Float64Array`。
 * @param depth 目标眼设备深度图，长度为至少 `width * height` 的 `Float32Array`，取值范围为 `[0,1]`。
 * @param width 目标深度图宽度（像素），缺省为 `eye.viewport.width`。
 * @param height 目标深度图高度（像素），缺省为 `eye.viewport.height`。
 * @param epsilon 深度遮挡容差，须为有限非负数，缺省为 `1e-5`。
 * @param output 可选的 `Uint32Array` 掩码缓冲区，长度至少为点数（`points.length / 3`）；缺省新建。
 * @returns 每个点对应一个 `u32` 的掩码：`1` 表示遮挡，`0` 表示无效点、视锥外、空洞或未遮挡。
 */
export declare function xrOcclusionTest(eye: EyeView, points: Float32Array | Float64Array, depth: Float32Array, width?: number, height?: number, epsilon?: number, output?: Uint32Array): Uint32Array;
/**
 * 构造从原帧裁剪坐标到目标帧裁剪坐标的行向量矩阵；仅旋转模式用于无深度时间扭曲，忽略相机平移。
 * @param from 源帧的眼视图。
 * @param to 目标帧的眼视图。
 * @param rotationOnly 是否仅保留旋转；为 `true` 时清零平移分量，用于无深度时间扭曲，缺省为 `false`。
 * @returns 可左乘行向量齐次裁剪坐标的重投影矩阵。
 */
export declare function xrReprojectionMatrix(from: EyeView, to: EyeView, rotationOnly?: boolean): Matrix;
/**
 * 只更新视角，不补偿平移；将目标屏幕 UV 逆映射回上一帧纹理，背向或无效方向返回 `null`。
 * @param previous 上一帧的眼视图。
 * @param current 当前帧的眼视图。
 * @param uv 当前帧中的归一化屏幕坐标，原点位于左上角。
 * @returns 上一帧中的纹理坐标；方向位于相机背面或无效时返回 `null`。
 */
export declare function timewarpUV(previous: EyeView, current: EyeView, uv: Vector2): Vector2 | null;
