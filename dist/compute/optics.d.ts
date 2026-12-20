import { Vector2 } from '../vector2.js';
import { type CameraIntrinsics, type CameraPixel, type CameraArray } from '../xr/camera.js';
import type { EyeView } from '../xr/view.js';
import type { Matrix } from '../matrix.js';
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
export declare class CameraBatch {
    readonly camera: CameraIntrinsics;
    /**
     * 为指定相机内参创建批处理器。
     * @param camera 相机内参与畸变模型，后续批处理均使用该标定。
     */
    constructor(camera: CameraIntrinsics);
    /**
     * 按像素中心预计算反投影；可传 Float64Array 目标以保留双精度。
     * @param width 射线表宽度（像素），默认为相机标定宽度。
     * @param height 射线表高度（像素），默认为相机标定高度。
     * @param output 可选的输出数组（通常为 `Float64Array` 以保留双精度），长度至少为 `width × height × 2`，会被写入斜率并作为结果的 `slopes`。
     * @returns 包含宽、高和交错斜率的可离线保存射线表。
     */
    createLUT(width?: number, height?: number, output?: CameraArray): CameraRayLUT;
    /**
     * 使用预计算斜率恢复连续深度帧，不再逐帧求逆畸变。深度是沿 -Z 的正距离（米）。
     * @param table 预计算的射线表，宽高乘积须与深度点数一致。
     * @param depths 每像素沿 -Z 的正轴向深度（米），长度须等于 `table.width × table.height`。
     * @param output 可选输出数组，长度至少为点数 × 3；省略时按 `depths` 的精度新建。
     * @returns 长度为点数 × 3 的相机空间 XYZ 数组（米）；深度非正、非有限或反投影失败的点整项为 NaN。
     */
    unprojectLUT(table: CameraRayLUT, depths: CameraArray, output?: CameraArray): CameraArray;
    /**
     * 观测像素 XY 和 -Z 轴向深度（米）→ 相机 XYZ；可统一指定深度或逐点指定。
     * @param pixels 观测像素 XY 坐标数组，每点 2 项。
     * @param depth 沿 -Z 的正轴向深度（米）：所有点共用的数值，或长度为点数 × 1 的逐点数组。
     * @param output 可选输出数组，长度至少为点数 × 3；省略时按 `pixels` 的精度新建。
     * @returns 长度为点数 × 3 的相机空间 XYZ 数组（米）；深度无效、坐标非有限或无法反解畸变的点整项为 NaN。
     */
    unproject(pixels: CameraArray, depth: number | CameraArray, output?: CameraArray): CameraArray;
    /**
     * 归一化图像平面上的理想 XY → 畸变 XY（非纹理 UV）。
     * @param input 归一化图像平面上的理想 XY 数组，每点 2 项。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时按输入精度新建。
     * @returns 畸变后的归一化 XY 数组；单点抛出 `RangeError` 时该点写为 NaN。
     */
    distort(input: CameraArray, output?: CameraArray): CameraArray;
    /**
     * 归一化图像平面上的畸变 XY → 理想 XY。
     * @param input 归一化图像平面上的畸变 XY 数组，每点 2 项。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时按输入精度新建。
     * @returns 理想归一化 XY 数组；单点反解抛出 `RangeError` 时该点写为 NaN。
     */
    undistort(input: CameraArray, output?: CameraArray): CameraArray;
    /**
     * 纹理 UV 的正向镜头畸变，与 createUndistortionMap 的采样方向相同。
     * @param input 纹理 UV 数组（左上原点），每点 2 项。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时按输入精度新建。
     * @returns 畸变后的纹理 UV 数组；单点失败时该点写为 NaN。
     */
    distortUV(input: CameraArray, output?: CameraArray): CameraArray;
    /**
     * 内置镜头的大批量单精度 UV 可自动走 WebGPU。自定义模型和双精度使用 CPU。
     * @param input 纹理 UV 数组（左上原点），每点 2 项；单精度且批量足够大时尝试 WebGPU。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时新建单精度数组。
     * @returns 解析为畸变后纹理 UV 数组的 Promise；GPU 不可用或不满足条件时回退到同步 CPU 路径。
     */
    distortUVAsync(input: CameraArray, output?: CameraArray): Promise<CameraArray>;
    /**
     * 在纹理 UV 上反解镜头畸变。
     * @param input 畸变的纹理 UV 数组（左上原点），每点 2 项。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时按输入精度新建。
     * @returns 理想纹理 UV 数组；单点反解失败时该点写为 NaN。
     */
    undistortUV(input: CameraArray, output?: CameraArray): CameraArray;
    /**
     * 在归一化坐标或纹理 UV 空间批量施加或反解镜头畸变，并逐点捕获 `RangeError` 写入 NaN。
     * @param input 交错 XY 输入数组，每点 2 项。
     * @param inverse 为 `true` 时反解畸变，否则施加正向畸变。
     * @param uv 为 `true` 时按纹理 UV 解释输入与输出，否则按归一化图像平面坐标。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时按输入精度新建。
     * @returns 与输入等长的结果数组；单点失败时该点的一对分量写为 NaN。
     */
    private map;
    /**
     * 相机 XYZ（米）→ 观测像素 XY，视口外不截断。
     * @param points 相机空间 XYZ 点数组（米，-Z 向前，Y 向上），每点 3 项。
     * @param output 可选输出数组，长度至少为点数 × 2；省略时按 `points` 的精度新建。
     * @returns 观测像素 XY 数组（左上原点）；位于相机后方、坐标非有限或畸变失败的点写为 NaN 对。
     */
    project(points: CameraArray, output?: CameraArray): CameraArray;
}
/** 无深度时间扭曲：当前眼 UV → 上一帧纹理 UV。预计算旋转矩阵，忽略眼睛平移。 */
export declare class XRReprojection {
    readonly matrix: Matrix;
    readonly clipZ: number;
    /**
     * 创建预计算的无深度时间扭曲重投影器，请通过 {@link XRReprojection.create} 获取实例。
     * @param matrix 当前裁剪空间到上一帧裁剪空间的行向量变换矩阵。
     * @param clipZ 采样使用的裁剪空间深度（`zero-to-one` 为 0.5，`negative-one-to-one` 为 0）。
     */
    private constructor();
    /**
     * 每对透视视图调用一次；矩阵为当前裁剪空间到上一帧裁剪空间的行向量变换。
     * @param previous 上一帧的眼视图。
     * @param current 当前帧的眼视图。
     * @returns 预计算旋转重投影的实例；两者均须使用透视投影（投影矩阵 `m44` 为 0）。
     */
    static create(previous: EyeView, current: EyeView): XRReprojection;
    /**
     * 交错 UV，允许原地运行；背向或无效方向写入 NaN 对。
     * @param input 当前眼的交错纹理 UV 数组（左上原点），每点 2 项。
     * @param output 可选输出数组，长度不少于 `input.length`，可与 `input` 为同一数组。
     * @returns 上一帧纹理 UV 数组；`w <= 0`、非有限结果或无效方向写为 NaN 对。
     */
    transformUVBatch(input: CameraArray, output?: CameraArray): CameraArray;
    /**
     * 大批量单精度自动尝试 WebGPU，其他情况使用相同的同步 CPU 逻辑。
     * @param input 当前眼的交错纹理 UV 数组，每点 2 项；单精度且批量足够大时尝试 WebGPU。
     * @param output 可选输出数组，长度不少于 `input.length`；省略时新建单精度数组。
     * @returns 解析为上一帧纹理 UV 数组的 Promise；GPU 不可用或不满足条件时回退到同步 CPU 路径。
     */
    transformUVBatchAsync(input: CameraArray, output?: CameraArray): Promise<CameraArray>;
    /**
     * 屏幕坐标左上为原点。背向和非有限结果返回 null，其余不裁切。
     * @param uv 当前眼的纹理或屏幕 UV 坐标（左上原点）。
     * @param result 接收结果的向量，默认新建 `Vector2`。
     * @returns 映射到上一帧纹理的 UV 向量（即 `result`）；背向或非有限结果返回 `null`。
     */
    transformUV(uv: CameraPixel, result?: Vector2): Vector2 | null;
}
