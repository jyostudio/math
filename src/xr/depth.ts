import { Matrix } from '../matrix.js';
import { Projection, type DepthRange } from '../projection.js';
import { Vector2 } from '../vector2.js';
import { Vector3 } from '../vector3.js';
import { CameraIntrinsics } from './camera.js';
import { matrixFromXR, poseFromXR, type XRRigidPoseLike, type XRNativeTransformLike } from './tracking.js';
import { EyeView } from './view.js';
import { XRDepthProcessor } from '../compute/xr-depth.js';
import { measureJS } from '../compute/runtime.js';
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
export function depthMapFromXR(info: XRCPUDepthLike, format: 'luminance-alpha' | 'unsigned-short' | 'float32',
    kind: 'axial' | 'range'): XRDepthMap {
    const { width, height, rawValueToMeters: scale } = info;
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0 ||
        !Number.isSafeInteger(width * height) || !(scale > 0) || !Number.isFinite(scale) ||
        !['unsigned-short', 'luminance-alpha', 'float32'].includes(format) || !['axial', 'range'].includes(kind)) {
        throw new RangeError('无效的传感器尺寸、深度比例或格式。');
    }
    const bytes = info.data;
    if (bytes.byteLength !== width * height * (format === 'float32' ? 4 : 2)) throw new RangeError('深度数据长度不匹配。');
    let data: Float32Array | Uint16Array;
    if (format === 'luminance-alpha') {
        const raw = new DataView(bytes);
        data = new Uint16Array(width * height);
        for (let i = 0; i < data.length; i++) data[i] = raw.getUint16(2 * i, true);
    } else data = format === 'float32' ? new Float32Array(bytes).slice() : new Uint16Array(bytes).slice();
    return { width, height, data, kind, rawValueToMeters: scale, invalidValue: 0,
        normDepthBufferFromNormView: { matrix: matrixFromXR(info.normDepthBufferFromNormView.matrix).values } };
}

/**
 * 根据内参建立无畸变的离轴透视投影矩阵，主点坐标从图像左上边缘起算。
 * @param camera 相机内参与图像尺寸，焦距与主点均以像素计。
 * @param near 近裁剪面距离。
 * @param far 远裁剪面距离。
 * @param options 可选的深度范围约定与反向 Z 设置。
 * @returns 将相机空间点投影到目标视图的行主序透视投影矩阵。
 */
export function projectionFromIntrinsics(camera: CameraIntrinsics, near: number, far: number,
    options: {
        /** 深度范围约定；缺省采用 `Projection.createPerspectiveOffCenter` 的默认值。 */
        depthRange?: DepthRange;
        /** 是否使用反向 Z 深度；缺省采用 `Projection.createPerspectiveOffCenter` 的默认值。 */
        reverseZ?: boolean;
    } = {}): Matrix {
    return Projection.createPerspectiveOffCenter({ near, far, ...options,
        left: -camera.cx * near / camera.fx, right: (camera.width - camera.cx) * near / camera.fx,
        top: camera.cy * near / camera.fy, bottom: (camera.cy - camera.height) * near / camera.fy });
}

/** 将相机标定与外参绑定。pose 是相机到世界的变换，不能直接传入世界到相机的外参。 */
export class CalibratedCamera {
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
        readonly intrinsics: CameraIntrinsics,
        pose: XRRigidPoseLike | XRNativeTransformLike) {
        const camera = poseFromXR(pose);
        this.cameraToWorld = Matrix.createFromQuaternion(camera.orientation);
        this.cameraToWorld.translation = camera.position;
        this.worldToCamera = Matrix.invertRigid(this.cameraToWorld);
    }

    /**
     * 按 OpenCV 相机约定创建标定相机并转换到本库坐标约定。
     * R 为行主序 3×3，`Xcv = R Xworld + t`；相机 +Y 向下、+Z 向前，`t` 以米计。
     * @param intrinsics 相机内参与图像尺寸。
     * @param r 世界到 OpenCV 相机的行主序 3×3 旋转矩阵，共 9 个元素。
     * @param t 世界到 OpenCV 相机的平移向量（米），共 3 个元素。
     * @returns 已将 OpenCV 外参转换到本库相机坐标约定的新标定相机。
     */
    static fromOpenCV(intrinsics: CameraIntrinsics, r: ArrayLike<number>, t: ArrayLike<number>): CalibratedCamera {
        if (r.length !== 9 || t.length !== 3) throw new RangeError('需要 3×3 旋转和三分量平移。');
        const view = new Matrix(r[0], -r[3], -r[6], 0, r[1], -r[4], -r[7], 0, r[2], -r[5], -r[8], 0,
            t[0], -t[1], -t[2], 1);
        return new CalibratedCamera(intrinsics, { matrix: Matrix.invertRigid(view).values });
    }

    /**
     * 将世界点投影为含畸变的传感器像素坐标，背面点返回 `null`。
     * @param world 世界坐标系中的点。
     * @returns 传感器像素坐标；点不在相机前方（相机空间 `z >= 0`）时返回 `null`。
     */
    project(world: Vector3): Vector2 | null {
        const p = Vector3.transform(world, this.worldToCamera);
        return p.z < 0 ? this.intrinsics.project(p) : null;
    }

    /**
     * 由传感器像素和轴向深度（米）恢复世界坐标点。
     * @param pixel 传感器像素坐标，支持镜头畸变模型。
     * @param meters 相机轴向深度，单位为米。
     * @returns 恢复出的世界坐标系点。
     */
    unproject(pixel: Vector2, meters: number): Vector3 {
        return Vector3.transform(this.intrinsics.unproject(pixel, meters), this.cameraToWorld);
    }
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
export function unprojectXRDepth(eye: EyeView, uv: Vector2, depth: number, kind: XRDepthKind = 'device',
    result = new Vector3()): Vector3 | null {
    return reconstruct(eye, uv.x, uv.y, depth, kind, result);
}

/**
 * CPU 深度反投影的公共实现，按深度语义把视图 UV 转换为世界坐标。
 * @param eye 提供投影与视图到世界变换的眼视图。
 * @param u 归一化水平视图坐标，原点在左侧。
 * @param v 归一化垂直视图坐标，原点在顶部。
 * @param depth 待恢复的深度值；`device` 范围为 `[0,1]`，`axial` 与 `range` 以米计且须为正。
 * @param kind 深度语义，未知取值会抛出 `RangeError`。
 * @param result 接收世界坐标的输出向量；成功时原地写入并返回。
 * @returns 世界坐标点 `result`；无效深度或位于相机背面时返回 `null`。
 */
function reconstruct(eye: EyeView, u: number, v: number, depth: number, kind: XRDepthKind, result: Vector3) {
    if (!Number.isFinite(depth)) return null;
    if (kind === 'device') return depth < 0 || depth > 1 ? null : eye.unproject(u, v, depth, result);
    if (kind !== 'axial' && kind !== 'range') throw new RangeError('未知深度单位。');
    if (depth <= 0) return null;
    if (eye.projection.m44 !== 0) throw new RangeError('传感器深度需要透视投影。');
    const p = eye.viewPoint(u, v, .5, result);
    if (!p || p.z >= 0) return null;
    const scale = depth / (kind === 'range' ? Math.hypot(p.x, p.y, p.z) : -p.z);
    const m = eye.transform.values, x = p.x * scale, y = p.y * scale, z = p.z * scale;
    result.x = m[0] * x + m[4] * y + m[8] * z + m[12];
    result.y = m[1] * x + m[5] * y + m[9] * z + m[13];
    result.z = m[2] * x + m[6] * y + m[10] * z + m[14];
    return result;
}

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
export function reprojectXRDepth(from: EyeView, to: EyeView, uv: Vector2, depth: number, kind: XRDepthKind = 'device',
    result = new Vector3()): Vector3 | null {
    const world = unprojectXRDepth(from, uv, depth, kind, result);
    return world && to.project(world, result);
}

// 不保留深度数据；每个视图只缓存一份标定，视图失效时可随之回收。
const processors = new WeakMap<EyeView, XRDepthProcessor>();

/**
 * 由原始深度图创建紧密 XYZ 世界点云，像素中心为 `(i + 0.5, j + 0.5)`，无效点写入三个 `NaN`。
 * @param eye 提供投影与变换的眼视图，同时作为处理器缓存的键。
 * @param map 原始深度图，像素中心按 `(i + 0.5, j + 0.5)` 采样。
 * @param output 可选的点云输出缓冲区，长度至少为 `map.width * map.height * 3`；缺省新建 `Float32Array`。
 * @returns 写入世界坐标 XYZ 的点云缓冲区；有效点按 `x, y, z` 紧密排列，无效点写入三个 `NaN`。
 */
export function depthToPointCloud(eye: EyeView, map: XRDepthMap, output?: Float32Array | Float64Array): Float32Array | Float64Array {
    let processor = processors.get(eye);
    if (!processor) {
        processor = new XRDepthProcessor(eye);
        processors.set(eye, processor);
    }
    return processor.process(map, output);
}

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
export function projectXRPointCloud(eye: EyeView, points: Float32Array | Float64Array,
    width = eye.viewport.width, height = eye.viewport.height, output?: Float32Array): Float32Array {
    return measureJS('projectXRPointCloud', points.length / 3, () => projectPoints(eye, points, width, height, output));
}

/**
 * CPU 点云光栅化实现：清空目标深度后写入最近样本，并按逆 Z 约定选择极值。
 * @param eye 提供目标投影、视口与深度约定的眼视图。
 * @param points 紧密排列的 XYZ 世界点云，长度为 3 的倍数。
 * @param width 目标深度图宽度（像素），须为正安全整数。
 * @param height 目标深度图高度（像素），须为正安全整数。
 * @param output 可选的目标深度缓冲区，长度至少为 `width * height`；缺省新建。
 * @returns 设备深度值为 `[0,1]` 的 `Float32Array`；输入与输出共享缓冲区时会先复制输入。
 */
function projectPoints(eye: EyeView, points: Float32Array | Float64Array,
    width: number, height: number, output?: Float32Array): Float32Array {
    const size = width * height;
    if (!Number.isSafeInteger(width) || width < 1 || !Number.isSafeInteger(height) || height < 1 ||
        !Number.isSafeInteger(size) || points.length % 3 || (output && output.length < size)) throw new RangeError('点云或输出尺寸无效。');
    const out = output ?? new Float32Array(size);
    if (points.buffer === out.buffer) points = points.slice();
    out.fill(NaN, 0, size);
    const m = eye.viewProjection.values, reverse = eye.viewport.reverseZ;
    const symmetric = eye.viewport.depthRange === 'negative-one-to-one';
    for (let i = 0; i < points.length; i += 3) {
        const x = points[i], y = points[i + 1], z = points[i + 2];
        const w = x * m[3] + y * m[7] + z * m[11] + m[15];
        if (!(w > 0) || !Number.isFinite(w)) continue;
        const u = .5 + .5 * (x * m[0] + y * m[4] + z * m[8] + m[12]) / w;
        const v = .5 - .5 * (x * m[1] + y * m[5] + z * m[9] + m[13]) / w;
        if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
        const ndc = (x * m[2] + y * m[6] + z * m[10] + m[14]) / w;
        const depth = symmetric ? .5 + .5 * ndc : ndc;
        if (!(depth >= 0 && depth <= 1)) continue;
        const index = Math.floor(v * height) * width + Math.floor(u * width);
        if (Number.isNaN(out[index]) || (reverse ? depth > out[index] : depth < out[index])) out[index] = depth;
    }
    return out;
}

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
export function reprojectXRDepthMap(from: EyeView, to: EyeView, map: XRDepthMap,
    width = to.viewport.width, height = to.viewport.height, output?: Float32Array): Float32Array {
    const size = width * height;
    if (!Number.isSafeInteger(width) || width < 1 || !Number.isSafeInteger(height) || height < 1 ||
        !Number.isSafeInteger(size) || (output && (!(output instanceof Float32Array) || output.length < size))) {
        throw new RangeError('目标深度尺寸或缓冲区无效。');
    }
    return measureJS('reprojectXRDepthMap', map.width * map.height, () =>
        projectPoints(to, depthToPointCloud(from, map, new Float64Array(map.width * map.height * 3)), width, height, output));
}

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
export function xrOcclusionTest(eye: EyeView, points: Float32Array | Float64Array, depth: Float32Array,
    width = eye.viewport.width, height = eye.viewport.height, epsilon = 1e-5, output?: Uint32Array): Uint32Array {
    const size = width * height, count = points.length / 3;
    if (!(points instanceof Float32Array || points instanceof Float64Array) ||
        !(depth instanceof Float32Array) || (output && !(output instanceof Uint32Array))) {
        throw new TypeError('需要连续的浮点点云、f32 深度图及可选的 u32 掩码。');
    }
    if (![width, height, size, count].every(Number.isSafeInteger) || width < 1 || height < 1 || depth.length < size ||
        (output && output.length < count) || !(epsilon >= 0) || !Number.isFinite(epsilon)) {
        throw new RangeError('遮挡检测尺寸或容差无效。');
    }
    const out = output ?? new Uint32Array(count);
    const xyz = points.buffer === out.buffer ? points.slice() : points;
    const image = depth.buffer === out.buffer ? depth.slice(0, size) : depth;
    const m = eye.viewProjection.values, sign = eye.viewport.reverseZ ? -1 : 1;
    const symmetric = eye.viewport.depthRange === 'negative-one-to-one';
    return measureJS('xr.occlusionTest', count, () => {
        for (let i = 0, j = 0; i < count; ++i, j += 3) {
            out[i] = 0;
            const x = xyz[j], y = xyz[j + 1], z = xyz[j + 2];
            const w = x * m[3] + y * m[7] + z * m[11] + m[15];
            if (!(w > 0) || !Number.isFinite(w)) continue;
            const u = .5 + .5 * (x * m[0] + y * m[4] + z * m[8] + m[12]) / w;
            const v = .5 - .5 * (x * m[1] + y * m[5] + z * m[9] + m[13]) / w;
            if (!(u >= 0 && u < 1 && v >= 0 && v < 1)) continue;
            const ndc = (x * m[2] + y * m[6] + z * m[10] + m[14]) / w;
            const d = symmetric ? .5 + .5 * ndc : ndc;
            if (!(d >= 0 && d <= 1)) continue;
            const surface = image[Math.floor(v * height) * width + Math.floor(u * width)];
            out[i] = Number(surface >= 0 && surface <= 1 && sign * (d - surface) > epsilon);
        }
        return out;
    });
}

/**
 * 构造从原帧裁剪坐标到目标帧裁剪坐标的行向量矩阵；仅旋转模式用于无深度时间扭曲，忽略相机平移。
 * @param from 源帧的眼视图。
 * @param to 目标帧的眼视图。
 * @param rotationOnly 是否仅保留旋转；为 `true` 时清零平移分量，用于无深度时间扭曲，缺省为 `false`。
 * @returns 可左乘行向量齐次裁剪坐标的重投影矩阵。
 */
export function xrReprojectionMatrix(from: EyeView, to: EyeView, rotationOnly = false): Matrix {
    const relative = Matrix.multiply(from.transform, to.view);
    if (rotationOnly) relative.m41 = relative.m42 = relative.m43 = 0;
    return Matrix.multiply(Matrix.multiply(from.inverseProjection, relative), to.projection);
}

/**
 * 只更新视角，不补偿平移；将目标屏幕 UV 逆映射回上一帧纹理，背向或无效方向返回 `null`。
 * @param previous 上一帧的眼视图。
 * @param current 当前帧的眼视图。
 * @param uv 当前帧中的归一化屏幕坐标，原点位于左上角。
 * @returns 上一帧中的纹理坐标；方向位于相机背面或无效时返回 `null`。
 */
export function timewarpUV(previous: EyeView, current: EyeView, uv: Vector2): Vector2 | null {
    if (previous.projection.m44 !== 0 || current.projection.m44 !== 0) throw new RangeError('时间扭曲需要透视投影。');
    const m = xrReprojectionMatrix(current, previous, true).values;
    const x = uv.x * 2 - 1, y = 1 - uv.y * 2, z = current.viewport.depthRange === 'zero-to-one' ? .5 : 0;
    const w = x * m[3] + y * m[7] + z * m[11] + m[15];
    if (!(w > 0) || !Number.isFinite(w)) return null;
    return new Vector2(.5 + .5 * (x * m[0] + y * m[4] + z * m[8] + m[12]) / w,
        .5 - .5 * (x * m[1] + y * m[5] + z * m[9] + m[13]) / w);
}
