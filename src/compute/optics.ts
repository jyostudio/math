import { Vector2 } from '../vector2.js';
import { BrownConradyDistortion, FisheyeDistortion, type CameraIntrinsics, type CameraPixel, type CameraArray } from '../xr/camera.js';
import { xrReprojectionMatrix } from '../xr/depth.js';
import type { EyeView } from '../xr/view.js';
import type { Matrix } from '../matrix.js';
import { canGPU, runGPU, measureJS } from './runtime.js';

/**
 * 校验相机数组类型与分量步长，并返回其中的项数。
 * @param arr 输入或输出数组，须为 Float32Array 或 Float64Array。
 * @param stride 每项的分量数，数组长度须能被它整除。
 * @returns 数组包含的项数。
 */
function countOf(arr: CameraArray, stride: number): number {
    if (!(arr instanceof Float32Array || arr instanceof Float64Array) || arr.length % stride) {
        throw new RangeError(`输入应为每项 ${stride} 个分量的 Float32Array 或 Float64Array。`);
    }
    return arr.length / stride;
}

/**
 * 为结果分配与输入同精度的新数组，或校验并复用调用方提供的输出数组。
 * @param arr 用于决定新分配数组精度的输入数组。
 * @param length 结果所需的元素个数。
 * @param output 可选的输出数组，须为浮点类型且长度不少于 `length`。
 * @returns 可写入的结果数组：新分配的数组或传入的 `output`。
 */
function destination(arr: CameraArray, length: number, output?: CameraArray): CameraArray {
    if (!output) return arr instanceof Float64Array ? new Float64Array(length) : new Float32Array(length);
    if (countOf(output, 1) < length) throw new RangeError('目标缓冲长度不足。');
    return output;
}

/**
 * 支持重叠的偏移视图；同一视图且读写步长一致时无需复制。
 * @param src 只读输入数组。
 * @param dst 即将写入的目标数组。
 * @param equalStride 输入与输出是否使用相同的分量步长；相同时同一视图可安全原地读写。
 * @returns 可安全读取的数组：无缓冲重叠或步长一致的同视图返回原数组，缓冲区域重叠时返回 `src` 的副本。
 */
function safeRead(src: CameraArray, dst: CameraArray, equalStride: boolean): CameraArray {
    if (src === dst && equalStride) return src;
    return src.buffer === dst.buffer && src.byteOffset < dst.byteOffset + dst.byteLength &&
        dst.byteOffset < src.byteOffset + src.byteLength ? src.slice() : src;
}

/** 可离线保存的密集轴向射线表。每像素按行排列 X/-Z、Y/-Z，直接乘正轴向深度得到相机 XY。 */
export interface CameraRayLUT {
    /** 射线表宽度（像素）。 */
    readonly width: number;
    /** 射线表高度（像素）。 */
    readonly height: number;
    /** 交错斜率数组，每像素依次为 X/-Z 与 Y/-Z，长度须为 `width × height × 2`。 */
    readonly slopes: CameraArray;
}

/** 连续相机坐标批处理。默认输出与输入同精度。位于相机后方、无效深度或无法反解的点整项置 NaN。 */
export class CameraBatch {
    /**
     * 为指定相机内参创建批处理器。
     * @param camera 相机内参与畸变模型，后续批处理均使用该标定。
     */
    constructor(readonly camera: CameraIntrinsics) {}

    /**
     * 按像素中心预计算反投影；可传 Float64Array 目标以保留双精度。
     * @param width 射线表宽度（像素），默认为相机标定宽度。
     * @param height 射线表高度（像素），默认为相机标定高度。
     * @param output 可选的输出数组（通常为 `Float64Array` 以保留双精度），长度至少为 `width × height × 2`，会被写入斜率并作为结果的 `slopes`。
     * @returns 包含宽、高和交错斜率的可离线保存射线表。
     */
    createLUT(width = this.camera.width, height = this.camera.height, output?: CameraArray): CameraRayLUT {
        const c = this.camera;
        const map = output ? c.createDistortionMap(width, height, output) : c.createDistortionMap(width, height);
        const slopes = map.subarray(0, width * height * 2);
        for (let i = 0; i < slopes.length; i += 2) {
            slopes[i] = (slopes[i] * c.width - c.cx) / c.fx;
            slopes[i + 1] = (c.cy - slopes[i + 1] * c.height) / c.fy;
        }
        return { width, height, slopes };
    }

    /**
     * 使用预计算斜率恢复连续深度帧，不再逐帧求逆畸变。深度是沿 -Z 的正距离（米）。
     * @param table 预计算的射线表，宽高乘积须与深度点数一致。
     * @param depths 每像素沿 -Z 的正轴向深度（米），长度须等于 `table.width × table.height`。
     * @param output 可选输出数组，长度至少为点数 × 3；省略时按 `depths` 的精度新建。
     * @returns 长度为点数 × 3 的相机空间 XYZ 数组（米）；深度非正、非有限或反投影失败的点整项为 NaN。
     */
    unprojectLUT(table: CameraRayLUT, depths: CameraArray, output?: CameraArray): CameraArray {
        const count = countOf(depths, 1), { width, height, slopes } = table;
        if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1 ||
            width * height !== count || countOf(slopes, 2) !== count) throw new RangeError('深度与射线表尺寸不匹配。');
        const out = destination(depths, count * 3, output);
        const rays = safeRead(slopes, out, false), src = safeRead(depths, out, false);
        return measureJS('camera.unprojectLUT', count, () => {
            for (let i = 0; i < count; i++) {
                const d = src[i], x = rays[i * 2] * d, y = rays[i * 2 + 1] * d;
                if (d > 0 && Number.isFinite(x) && Number.isFinite(y)) {
                    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = -d;
                } else out.fill(NaN, 3 * i, 3 * i + 3);
            }
            return out;
        });
    }

    /**
     * 观测像素 XY 和 -Z 轴向深度（米）→ 相机 XYZ；可统一指定深度或逐点指定。
     * @param pixels 观测像素 XY 坐标数组，每点 2 项。
     * @param depth 沿 -Z 的正轴向深度（米）：所有点共用的数值，或长度为点数 × 1 的逐点数组。
     * @param output 可选输出数组，长度至少为点数 × 3；省略时按 `pixels` 的精度新建。
     * @returns 长度为点数 × 3 的相机空间 XYZ 数组（米）；深度无效、坐标非有限或无法反解畸变的点整项为 NaN。
     */
    unproject(pixels: CameraArray, depth: number | CameraArray, output?: CameraArray): CameraArray {
        const count = countOf(pixels, 2), out = destination(pixels, count * 3, output);
        if (typeof depth !== 'number' && countOf(depth, 1) !== count) throw new RangeError('深度数应与像素数相同。');
        const src = safeRead(pixels, out, false), cam = this.camera, n = { x: 0, y: 0 };
        const depths = typeof depth === 'number' ? depth : safeRead(depth, out, false);
        return measureJS('camera.unproject', count, () => {
            for (let i = 0; i < count; i++) {
                const d = typeof depths === 'number' ? depths : depths[i];
                n.x = (src[i * 2] - cam.cx) / cam.fx; n.y = (src[i * 2 + 1] - cam.cy) / cam.fy;
                if (!(d > 0 && Number.isFinite(d) && Number.isFinite(n.x) && Number.isFinite(n.y))) {
                    out.fill(NaN, 3 * i, 3 * i + 3);
                    continue;
                }
                try {
                    const p = cam.undistort(n);
                    out[i * 3] = p.x * d; out[i * 3 + 1] = -p.y * d; out[i * 3 + 2] = -d;
                } catch (error) {
                    if (!(error instanceof RangeError)) throw error;
                    out.fill(NaN, 3 * i, 3 * i + 3);
                }
            }
            return out;
        });
    }

    /**
     * 归一化图像平面上的理想 XY → 畸变 XY（非纹理 UV）。
     * @param input 归一化图像平面上的理想 XY 数组，每点 2 项。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时按输入精度新建。
     * @returns 畸变后的归一化 XY 数组；单点抛出 `RangeError` 时该点写为 NaN。
     */
    distort(input: CameraArray, output?: CameraArray): CameraArray {
        return this.map(input, false, false, output);
    }

    /**
     * 归一化图像平面上的畸变 XY → 理想 XY。
     * @param input 归一化图像平面上的畸变 XY 数组，每点 2 项。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时按输入精度新建。
     * @returns 理想归一化 XY 数组；单点反解抛出 `RangeError` 时该点写为 NaN。
     */
    undistort(input: CameraArray, output?: CameraArray): CameraArray {
        return this.map(input, true, false, output);
    }

    /**
     * 纹理 UV 的正向镜头畸变，与 createUndistortionMap 的采样方向相同。
     * @param input 纹理 UV 数组（左上原点），每点 2 项。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时按输入精度新建。
     * @returns 畸变后的纹理 UV 数组；单点失败时该点写为 NaN。
     */
    distortUV(input: CameraArray, output?: CameraArray): CameraArray {
        return this.map(input, false, true, output);
    }

    /**
     * 内置镜头的大批量单精度 UV 可自动走 WebGPU。自定义模型和双精度使用 CPU。
     * @param input 纹理 UV 数组（左上原点），每点 2 项；单精度且批量足够大时尝试 WebGPU。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时新建单精度数组。
     * @returns 解析为畸变后纹理 UV 数组的 Promise；GPU 不可用或不满足条件时回退到同步 CPU 路径。
     */
    async distortUVAsync(input: CameraArray, output?: CameraArray): Promise<CameraArray> {
        const n = countOf(input, 2), out = destination(input, input.length, output);
        const op = 'camera.distortUV', lens = this.camera.distortion;
        if (n && input instanceof Float32Array && out instanceof Float32Array && canGPU(op, n) &&
            (lens.constructor === BrownConradyDistortion || lens.constructor === FisheyeDistortion)) {
            const { createOpticsGPU } = await import('./optics-gpu.js');
            if (await runGPU(op, n, [input], out.subarray(0, input.length), (rec, [a], b) =>
                createOpticsGPU(rec).distortUVBatch(a, b, n, this.camera))) return out;
        }
        return this.distortUV(input, out);
    }

    /**
     * 在纹理 UV 上反解镜头畸变。
     * @param input 畸变的纹理 UV 数组（左上原点），每点 2 项。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时按输入精度新建。
     * @returns 理想纹理 UV 数组；单点反解失败时该点写为 NaN。
     */
    undistortUV(input: CameraArray, output?: CameraArray): CameraArray {
        return this.map(input, true, true, output);
    }

    /**
     * 在归一化坐标或纹理 UV 空间批量施加或反解镜头畸变，并逐点捕获 `RangeError` 写入 NaN。
     * @param input 交错 XY 输入数组，每点 2 项。
     * @param inverse 为 `true` 时反解畸变，否则施加正向畸变。
     * @param uv 为 `true` 时按纹理 UV 解释输入与输出，否则按归一化图像平面坐标。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时按输入精度新建。
     * @returns 与输入等长的结果数组；单点失败时该点的一对分量写为 NaN。
     */
    private map(input: CameraArray, inverse: boolean, uv: boolean, output?: CameraArray): CameraArray {
        const count = countOf(input, 2), out = destination(input, input.length, output);
        const src = safeRead(input, out, true), n = { x: 0, y: 0 }, c = this.camera;
        return measureJS(`camera.${inverse ? 'undistort' : 'distort'}${uv ? 'UV' : ''}`, count, () => {
            for (let i = 0; i < src.length; i += 2) {
                n.x = uv ? (src[i] * c.width - c.cx) / c.fx : src[i];
                n.y = uv ? (src[i + 1] * c.height - c.cy) / c.fy : src[i + 1];
                try {
                    const p = inverse ? c.undistort(n) : c.distort(n);
                    out[i] = uv ? (p.x * c.fx + c.cx) / c.width : p.x;
                    out[i + 1] = uv ? (p.y * c.fy + c.cy) / c.height : p.y;
                } catch (error) {
                    if (!(error instanceof RangeError)) throw error;
                    out[i] = out[i + 1] = NaN;
                }
            }
            return out;
        });
    }

    /**
     * 相机 XYZ（米）→ 观测像素 XY，视口外不截断。
     * @param points 相机空间 XYZ 点数组（米，-Z 向前，Y 向上），每点 3 项。
     * @param output 可选输出数组，长度至少为点数 × 2；省略时按 `points` 的精度新建。
     * @returns 观测像素 XY 数组（左上原点）；位于相机后方、坐标非有限或畸变失败的点写为 NaN 对。
     */
    project(points: CameraArray, output?: CameraArray): CameraArray {
        const count = countOf(points, 3), out = destination(points, count * 2, output);
        const src = safeRead(points, out, false), cam = this.camera, n = { x: 0, y: 0 };
        return measureJS('camera.project', count, () => {
            for (let i = 0; i < count; i++) {
                const z = src[i * 3 + 2];
                n.x = src[i * 3] / -z; n.y = src[i * 3 + 1] / z;
                if (!(z < 0 && Number.isFinite(z) && Number.isFinite(n.x) && Number.isFinite(n.y))) {
                    out[i * 2] = out[i * 2 + 1] = NaN;
                    continue;
                }
                try {
                    const p = cam.distort(n);
                    out[i * 2] = p.x * cam.fx + cam.cx;
                    out[i * 2 + 1] = p.y * cam.fy + cam.cy;
                } catch (error) {
                    if (!(error instanceof RangeError)) throw error;
                    out[i * 2] = out[i * 2 + 1] = NaN;
                }
            }
            return out;
        });
    }
}

/** 无深度时间扭曲：当前眼 UV → 上一帧纹理 UV。预计算旋转矩阵，忽略眼睛平移。 */
export class XRReprojection {
    /**
     * 创建预计算的无深度时间扭曲重投影器，请通过 {@link XRReprojection.create} 获取实例。
     * @param matrix 当前裁剪空间到上一帧裁剪空间的行向量变换矩阵。
     * @param clipZ 采样使用的裁剪空间深度（`zero-to-one` 为 0.5，`negative-one-to-one` 为 0）。
     */
    private constructor(readonly matrix: Matrix, readonly clipZ: number) {}

    /**
     * 每对透视视图调用一次；矩阵为当前裁剪空间到上一帧裁剪空间的行向量变换。
     * @param previous 上一帧的眼视图。
     * @param current 当前帧的眼视图。
     * @returns 预计算旋转重投影的实例；两者均须使用透视投影（投影矩阵 `m44` 为 0）。
     */
    static create(previous: EyeView, current: EyeView): XRReprojection {
        if (previous.projection.m44 !== 0 || current.projection.m44 !== 0) throw new RangeError('时间扭曲需要透视投影。');
        const matrix = xrReprojectionMatrix(current, previous, true);
        return new XRReprojection(matrix, current.viewport.depthRange === 'zero-to-one' ? .5 : 0);
    }

    /**
     * 交错 UV，允许原地运行；背向或无效方向写入 NaN 对。
     * @param input 当前眼的交错纹理 UV 数组（左上原点），每点 2 项。
     * @param output 可选输出数组，长度不少于 `input.length`，可与 `input` 为同一数组。
     * @returns 上一帧纹理 UV 数组；`w <= 0`、非有限结果或无效方向写为 NaN 对。
     */
    transformUVBatch(input: CameraArray, output?: CameraArray): CameraArray {
        const count = countOf(input, 2), out = destination(input, input.length, output);
        const src = safeRead(input, out, true), m = this.matrix.values, z = this.clipZ;
        return measureJS('xr.transformUVBatch', count, () => {
            for (let i = 0; i < src.length; i += 2) {
                const x = src[i] * 2 - 1, y = 1 - src[i + 1] * 2;
                const w = x * m[3] + y * m[7] + z * m[11] + m[15];
                const u = .5 + .5 * (x * m[0] + y * m[4] + z * m[8] + m[12]) / w;
                const v = .5 - .5 * (x * m[1] + y * m[5] + z * m[9] + m[13]) / w;
                if (!(w > 0) || !Number.isFinite(w) || !Number.isFinite(u) || !Number.isFinite(v)) {
                    out[i] = out[i + 1] = NaN;
                } else {
                    out[i] = u; out[i + 1] = v;
                }
            }
            return out;
        });
    }

    /**
     * 大批量单精度自动尝试 WebGPU，其他情况使用相同的同步 CPU 逻辑。
     * @param input 当前眼的交错纹理 UV 数组，每点 2 项；单精度且批量足够大时尝试 WebGPU。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时新建单精度数组。
     * @returns 解析为上一帧纹理 UV 数组的 Promise；GPU 不可用或不满足条件时回退到同步 CPU 路径。
     */
    async transformUVBatchAsync(input: CameraArray, output?: CameraArray): Promise<CameraArray> {
        const n = countOf(input, 2), out = destination(input, input.length, output);
        const op = 'xr.transformUVBatch';
        if (n && input instanceof Float32Array && out instanceof Float32Array && canGPU(op, n)) {
            const { createOpticsGPU } = await import('./optics-gpu.js');
            if (await runGPU(op, n, [input], out.subarray(0, input.length), (rec, [a], b) =>
                createOpticsGPU(rec).transformUVBatch(a, b, n, this))) return out;
        }
        return this.transformUVBatch(input, out);
    }

    /**
     * 屏幕坐标左上为原点。背向和非有限结果返回 null，其余不裁切。
     * @param uv 当前眼的纹理或屏幕 UV 坐标（左上原点）。
     * @param result 接收结果的向量，默认新建 `Vector2`。
     * @returns 映射到上一帧纹理的 UV 向量（即 `result`）；背向或非有限结果返回 `null`。
     */
    transformUV(uv: CameraPixel, result = new Vector2()): Vector2 | null {
        const m = this.matrix.values, z = this.clipZ, x = uv.x * 2 - 1, y = 1 - uv.y * 2;
        const w = x * m[3] + y * m[7] + z * m[11] + m[15];
        if (!(w > 0) || !Number.isFinite(w)) return null;
        const u = .5 + .5 * (x * m[0] + y * m[4] + z * m[8] + m[12]) / w;
        const v = .5 - .5 * (x * m[1] + y * m[5] + z * m[9] + m[13]) / w;
        if (!Number.isFinite(u) || !Number.isFinite(v)) return null;
        result.x = u; result.y = v;
        return result;
    }
}
