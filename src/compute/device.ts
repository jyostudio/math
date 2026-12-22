/// <reference types="@webgpu/types" preserve="true" />
import { GPUComputeContext, type GPUCommandBatch, type GPURecorder } from './gpu.js';
import { createVectorGPU } from '../internal/webgpu.js';
import { createXRGPU } from './xr-gpu.js';
import { createOpticsGPU } from './optics-gpu.js';
import { createCullingGPU } from './culling-gpu.js';
import { createSkinningGPU } from './skinning-gpu.js';
import { createCollisionGPU } from './collision-gpu.js';
import { createNoiseGPU } from './noise-gpu.js';
import { createColorGPU } from './color-gpu.js';
import { createSpatialGPU } from './spatial-gpu.js';
import type { Matrix } from '../matrix.js';
import type { CameraIntrinsics } from '../xr/camera.js';
import type { EyeView } from '../xr/view.js';
import type { XRReprojection } from './optics.js';
import type { XRGPUDepthMap } from './xr-gpu.js';
import type { FrustumSource } from './culling.js';
import type { NoiseBatchOptions, NoisePointOptions } from './noise.js';
import type { CollisionBroadcast } from './collision-gpu.js';

/** 向量与矩阵批量 GPU 运算集合；输入输出均为紧密 f32 存储缓冲。 */
interface VectorGPUOperations {
    /**
     * 对每条记录应用 4×4 矩阵变换。
     * @param source 输入向量存储缓冲，每条记录 `width` 个 f32。
     * @param matrix 4×4 变换矩阵（`Matrix` 或长度 16 的行主序数组）。
     * @param out 输出存储缓冲，可与 `source` 相同以原地变换。
     * @param count 记录数量。
     * @param width 每条记录的分量数，2、3 或 4，默认 3。
     */
    transform(source: GPUBuffer, matrix: Matrix | ArrayLike<number>, out: GPUBuffer, count: number, width?: 2 | 3 | 4): void;
    /**
     * 逐记录分量相加。
     * @param a 第一个输入存储缓冲。
     * @param b 第二个输入存储缓冲。
     * @param out 输出存储缓冲，须与输入独立。
     * @param count 记录数量。
     * @param width 每条记录的分量数，2、3 或 4，默认 3。
     */
    add(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number, width?: 2 | 3 | 4): void;
    /**
     * 逐记录点积，输出每条记录一个 f32。
     * @param a 第一个输入存储缓冲。
     * @param b 第二个输入存储缓冲。
     * @param out 输出存储缓冲（每条 1 个 f32），须与输入独立。
     * @param count 记录数量。
     * @param width 每条输入记录的分量数，2、3 或 4，默认 3。
     */
    dot(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number, width?: 2 | 3 | 4): void;
    /**
     * 逐记录单位化向量；零长度记录写入 NaN。
     * @param source 输入向量存储缓冲。
     * @param out 输出单位向量存储缓冲，须与 `source` 独立。
     * @param count 记录数量。
     * @param width 每条记录的分量数，2、3 或 4，默认 3。
     */
    normalize(source: GPUBuffer, out: GPUBuffer, count: number, width?: 2 | 3 | 4): void;
    /**
     * 逐记录计算三维叉积。
     * @param a 第一个三维向量输入存储缓冲，每条 3 个 f32。
     * @param b 第二个三维向量输入存储缓冲，每条 3 个 f32。
     * @param out 输出存储缓冲（每条 3 个 f32），须与输入独立。
     * @param count 记录数量。
     */
    cross(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number): void;
    /**
     * 用单位四元数逐记录旋转三维点（公式 `v + w*t + cross(xyz, t)`）。
     * @param points 输入点存储缓冲，每条 3 个 f32。
     * @param rotations 四元数存储缓冲，每条 4 个 f32（xyzw）。
     * @param out 输出点存储缓冲（每条 3 个 f32），须与输入独立。
     * @param count 记录数量。
     */
    rotate(points: GPUBuffer, rotations: GPUBuffer, out: GPUBuffer, count: number): void;
    /**
     * 逐对计算 4×4 行主序矩阵乘积 `A × B`。
     * @param a 左矩阵输入存储缓冲，每条 16 个 f32。
     * @param b 右矩阵输入存储缓冲，每条 16 个 f32。
     * @param out 输出矩阵存储缓冲（每条 16 个 f32），须与输入独立。
     * @param count 矩阵对数。
     */
    multiplyMatrices(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number): void;
    /**
     * 逐对计算四元数乘积（xyzw 布局）。
     * @param a 第一组四元数存储缓冲，每条 4 个 f32。
     * @param b 第二组四元数存储缓冲，每条 4 个 f32。
     * @param out 输出四元数存储缓冲（每条 4 个 f32），须与输入独立。
     * @param count 四元数对数。
     */
    multiplyQuaternions(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number): void;
}

/** XR 深度、点云与光学 GPU 运算集合。 */
interface XROperations {
    /**
     * 将当前眼的交错 f32 纹理 UV 通过旋转时间扭曲重投影到上一帧纹理 UV。
     * @param input 当前眼 UV 的只读存储缓冲，每点 2 个 f32。
     * @param output 上一帧 UV 的读写存储缓冲，不得与 `input` 相同。
     * @param count UV 点对数。
     * @param warp 预计算的时间扭曲重投影器。
     */
    transformUVBatch(input: GPUBuffer, output: GPUBuffer, count: number, warp: XRReprojection): void;
    /**
     * 将理想纹理 UV 变换为畸变纹理 UV，仅支持内置 Brown–Conrady 或鱼眼标定。
     * @param input 理想纹理 UV 的只读存储缓冲，每点 2 个 f32。
     * @param output 畸变纹理 UV 的读写存储缓冲，不得与 `input` 相同。
     * @param count UV 点对数。
     * @param camera 相机内参，畸变模型须为内置 Brown–Conrady 或鱼眼标定。
     */
    distortUVBatch(input: GPUBuffer, output: GPUBuffer, count: number, camera: CameraIntrinsics): void;
    /**
     * 按相机标定校正原始畸变图像；可改变输出分辨率，输入与输出不可为同一纹理。
     * @param input 原始畸变图像的源纹理。
     * @param output 校正后的目标纹理。
     * @param camera 相机内参，畸变模型须为内置 Brown–Conrady 或鱼眼标定。
     */
    undistortTexture(input: GPUTexture, output: GPUTexture, camera: CameraIntrinsics): void;
    /**
     * 将上一帧颜色按预编译的旋转时间扭曲映射到当前眼。
     * @param input 上一帧颜色的源纹理。
     * @param output 当前眼的目标纹理，不得与 `input` 相同。
     * @param warp 预计算的时间扭曲重投影器。
     */
    timewarpTexture(input: GPUTexture, output: GPUTexture, warp: XRReprojection): void;
    /**
     * 使用 f32 离线 LUT 对纹理重采样：每输出像素 1 对源 UV，或 R/G/B 各一对（三色时取绿色通道的 alpha）。
     * @param input 源纹理。
     * @param output 目标纹理，不得与 `input` 相同。
     * @param map 只读 f32 LUT 存储缓冲，每输出像素含 `channels` 对源 UV。
     * @param channels LUT 通道数：1 表示每像素一对源 UV，3 表示 R/G/B 各一对，默认 1。
     */
    remapTexture(input: GPUTexture, output: GPUTexture, map: GPUBuffer, channels?: 1 | 3): void;
    /**
     * 将 GPU 深度图反投影为紧密排列的世界坐标 XYZ（f32）；每个无效点输出三个 NaN。
     * @param eye 提供深度重建所需投影、逆投影、变换与深度范围约定的源眼视图。
     * @param map GPU 深度图描述（原始深度数据位于 `data` 缓冲，支持 uint16 或 float32 格式）。
     * @param output 接收紧密 f32 世界 XYZ 的存储缓冲，不得与 `map.data` 相同。
     */
    depthToPointCloud(eye: EyeView, map: XRGPUDepthMap, output: GPUBuffer): void;
    /**
     * 将 `count` 个紧密 f32 XYZ 点投影到目标眼设备深度图：按目标眼 Z 方向原子保留最近设备深度（f32），空洞填 NaN。
     * @param eye 提供目标投影与视口深度约定的目标眼视图。
     * @param points 输入紧密 f32 XYZ 点云的存储缓冲。
     * @param count 待投影点数。
     * @param output 接收 f32 设备深度的存储缓冲，不得与 `points` 相同。
     * @param width 目标深度图宽度（像素），默认 `eye.viewport.width`。
     * @param height 目标深度图高度（像素），默认 `eye.viewport.height`。
     */
    projectPointCloud(eye: EyeView, points: GPUBuffer, count: number, output: GPUBuffer, width?: number, height?: number): void;
    /**
     * 从源眼深度图直接重投影到目标眼 f32 设备深度图，无需中间点云。
     * @param from 提供源深度与投影参数的源眼视图。
     * @param to 接收重投影结果的目标眼视图。
     * @param map 源眼的 GPU 深度图。
     * @param output 接收目标眼 f32 设备深度的存储缓冲，不得与 `map.data` 相同。
     * @param width 目标深度图宽度（像素），默认 `to.viewport.width`。
     * @param height 目标深度图高度（像素），默认 `to.viewport.height`。
     */
    reprojectDepth(from: EyeView, to: EyeView, map: XRGPUDepthMap, output: GPUBuffer, width?: number, height?: number): void;
    /**
     * 用目标眼设备深度图（f32）检测世界 XYZ 点是否被遮挡：遮挡写 u32 1，无效、视锥外或未遮挡写 0。
     * @param eye 提供检测投影与视口深度约定的目标眼视图。
     * @param points 输入紧密 f32 XYZ 点云的存储缓冲。
     * @param count 待检测点数。
     * @param depth 目标眼 f32 设备深度图存储缓冲，长度为 `width × height`。
     * @param result 输出 u32 遮挡掩码的存储缓冲，不得与 `points` 或 `depth` 相同。
     * @param width 深度图宽度（像素），默认 `eye.viewport.width`。
     * @param height 深度图高度（像素），默认 `eye.viewport.height`。
     * @param epsilon 设备 Z 遮挡容差（须为非负有限 f32），默认 `1e-5`。
     */
    occlusionTest(eye: EyeView, points: GPUBuffer, count: number, depth: GPUBuffer, result: GPUBuffer,
        width?: number, height?: number, epsilon?: number): void;
}

/** 批量视锥剔除、可见索引压缩与 LOD 选择 GPU 运算集合。 */
interface CullingOperations {
    /**
     * 测试多个 AABB 在各视图视锥中的可见性，结果写为每条记录一个 u32 可见性位掩码。
     * @param views 视锥来源（`BoundingFrustum` 或带 `frustum` 的 `EyeView`）；单眼传一个，双眼传 `[leftEye, rightEye]`，位 0 对应左眼、位 1 对应右眼。
     * @param bounds 输入 AABB 存储缓冲，每条 6 个 f32（minXYZ、maxXYZ）。
     * @param visibility 输出 u32 可见性掩码存储缓冲，不得与 `bounds` 相同。
     * @param count 包围盒数量。
     */
    testBoxes(views: readonly FrustumSource[], bounds: GPUBuffer, visibility: GPUBuffer, count: number): void;
    /**
     * 测试多个包围球在各视图视锥中的可见性，结果写为每条记录一个 u32 可见性位掩码。
     * @param views 视锥来源（`BoundingFrustum` 或带 `frustum` 的 `EyeView`），每个视图对应结果的一位。
     * @param bounds 输入包围球存储缓冲，每条 4 个 f32（centerXYZ、非负 radius）。
     * @param visibility 输出 u32 可见性掩码存储缓冲，不得与 `bounds` 相同。
     * @param count 包围球数量。
     */
    testSpheres(views: readonly FrustumSource[], bounds: GPUBuffer, visibility: GPUBuffer, count: number): void;
    /**
     * 按输入顺序把可见记录下标稳定压缩到 `indices` 的有效前缀，并写入完整的 `drawIndexedIndirect` 五字参数
     * （`[indexCount, 可见数, firstIndex, baseVertex, firstInstance]`）。
     * @param visibility 输入 u32 可见性位掩码存储缓冲。
     * @param indices 输出 u32 索引存储缓冲，不得与 `visibility` 相同。
     * @param indirect 输出间接绘制参数存储缓冲（5 个 u32），须具有 `STORAGE | INDIRECT` 用途且独立于输入。
     * @param count 可见性记录数量。
     * @param viewMask 参与筛选的视图位掩码，默认 `0xffffffff`（所有视图）。
     * @param indexCount 每个实例绘制的索引数量，默认 0。
     * @param firstIndex 起始索引偏移，默认 0。
     * @param baseVertex 顶点编号基址（i32 位模式），默认 0。
     * @param firstInstance 起始实例编号，默认 0。
     */
    visibleIndices(visibility: GPUBuffer, indices: GPUBuffer, indirect: GPUBuffer, count: number,
        viewMask?: number, indexCount?: number, firstIndex?: number, baseVertex?: number, firstInstance?: number): void;
    /**
     * 按距离阈值选择 LOD 级别：距离大于等于阈值时进入下一级，无阈值时全部为 0。
     * @param distances 输入 f32 距离存储缓冲，每条一个非负有限距离。
     * @param lods 输出 u32 LOD 级别存储缓冲，不得与 `distances` 相同。
     * @param count 距离记录数量。
     * @param thresholds 至多 255 个严格递增的有限非负阈值（按 f32 精度校验）。
     */
    selectLOD(distances: GPUBuffer, lods: GPUBuffer, count: number, thresholds: ArrayLike<number>): void;
}

/** 常驻 GPU 蒙皮与骨骼层级合成运算集合。 */
interface SkinningOperations {
    /**
     * 线性混合蒙皮（LBS）：位置/输出为 xyz f32，索引 u32，非负有限权重 f32，行主序矩阵每骨骼 16 个 f32。
     * 零权重跳过索引；设备端发现越界索引时保留该顶点；输出须独立。
     * @param positions 只读顶点位置存储缓冲，每顶点 3 个 f32。
     * @param indices 只读骨骼索引存储缓冲，每顶点 `influences` 个 u32。
     * @param weights 只读权重存储缓冲，每顶点 `influences` 个 f32。
     * @param palette 只读骨骼矩阵调色板存储缓冲，每骨骼 16 个 f32。
     * @param output 只写蒙皮结果存储缓冲，不能与任一输入相同。
     * @param vertexCount 顶点数量。
     * @param influences 每顶点影响项数量；为 0 时仅复制位置。
     * @param boneCount 骨骼数量；为 0 时仅复制位置。
     */
    linearBlend(positions: GPUBuffer, indices: GPUBuffer, weights: GPUBuffer, palette: GPUBuffer,
        output: GPUBuffer, vertexCount: number, influences: number, boneCount: number): void;
    /**
     * 对偶四元数蒙皮（DQS）：布局与 `linearBlend` 相同，但每骨骼调色板为实部 xyzw + 对偶部 xyzw 共 8 个 f32，可未归一化。
     * 零权重跳过索引；设备端发现越界索引时保留该顶点；输出须独立。
     * @param positions 只读顶点位置存储缓冲，每顶点 3 个 f32。
     * @param indices 只读骨骼索引存储缓冲，每顶点 `influences` 个 u32。
     * @param weights 只读权重存储缓冲，每顶点 `influences` 个 f32。
     * @param palette 只读对偶四元数调色板存储缓冲，每骨骼 8 个 f32。
     * @param output 只写蒙皮结果存储缓冲，不能与任一输入相同。
     * @param vertexCount 顶点数量。
     * @param influences 每顶点影响项数量；为 0 时仅复制位置。
     * @param boneCount 骨骼数量；为 0 时仅复制位置。
     */
    dualQuaternion(positions: GPUBuffer, indices: GPUBuffer, weights: GPUBuffer, palette: GPUBuffer,
        output: GPUBuffer, vertexCount: number, influences: number, boneCount: number): void;
    /**
     * 在命令批内按 `local × parentWorld` 合并骨骼层级。调用方须保证父表为无环森林；非法外部父编号视为根；无 CPU 回读。
     * @param local 只读局部矩阵存储缓冲，每骨骼 16 个行主序 f32。
     * @param parents 只读父骨骼编号存储缓冲，每骨骼一个 i32，根为 -1。
     * @param output 输出世界矩阵存储缓冲（每骨骼 16 个 f32），不得与 `local` 或 `parents` 相同。
     * @param boneCount 骨骼数量，为 0 时不录制计算。
     */
    composeHierarchy(local: GPUBuffer, parents: GPUBuffer, output: GPUBuffer, boneCount: number): void;
}

/** 批量碰撞查询 GPU 运算集合；每个方法均以 `(left, right, out, count, broadcast)` 调用，缓冲须具有 `STORAGE` 用途。 */
interface CollisionOperations {
    /**
     * 射线与双面三角形求交，输出每条 1 个 f32 世界距离，未命中为 `+Infinity`。
     * @param left 左输入缓冲，每条射线 6 个 f32（原点 xyz、方向 xyz）。
     * @param right 右输入缓冲，每条三角形 9 个 f32（三个顶点 xyz）。
     * @param out 输出缓冲，每条 1 个 f32 距离。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    rayTriangle(left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast): void;
    /**
     * 射线与球求交，输出每条 1 个 f32 世界距离，未命中为 `+Infinity`。
     * @param left 左输入缓冲，每条射线 6 个 f32（原点 xyz、方向 xyz）。
     * @param right 右输入缓冲，每条球 4 个 f32（中心 xyz、半径）。
     * @param out 输出缓冲，每条 1 个 f32 距离。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    raySphere(left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast): void;
    /**
     * 射线与轴对齐盒求交，输出每条 1 个 f32 世界距离，未命中为 `+Infinity`。
     * @param left 左输入缓冲，每条射线 6 个 f32（原点 xyz、方向 xyz）。
     * @param right 右输入缓冲，每条包围盒 6 个 f32（min xyz、max xyz）。
     * @param out 输出缓冲，每条 1 个 f32 距离。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    rayBox(left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast): void;
    /**
     * 射线与胶囊求交，输出每条 1 个 f32 世界距离，未命中为 `+Infinity`。
     * @param left 左输入缓冲，每条射线 6 个 f32（原点 xyz、方向 xyz）。
     * @param right 右输入缓冲，每条胶囊 7 个 f32（端点 A xyz、端点 B xyz、半径）。
     * @param out 输出缓冲，每条 1 个 f32 距离。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    rayCapsule(left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast): void;
    /**
     * 球与球相交测试，输出每条 1 个 u32 相交掩码（1 相交、0 不相交）。
     * @param left 左输入缓冲，每条球 4 个 f32（中心 xyz、半径）。
     * @param right 右输入缓冲，每条球 4 个 f32（中心 xyz、半径）。
     * @param out 输出缓冲，每条 1 个 u32 掩码。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    sphereSphere(left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast): void;
    /**
     * 球与轴对齐盒相交测试，输出每条 1 个 u32 相交掩码。
     * @param left 左输入缓冲，每条球 4 个 f32（中心 xyz、半径）。
     * @param right 右输入缓冲，每条包围盒 6 个 f32（min xyz、max xyz）。
     * @param out 输出缓冲，每条 1 个 u32 掩码。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    sphereBox(left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast): void;
    /**
     * 轴对齐盒与轴对齐盒相交测试，输出每条 1 个 u32 相交掩码。
     * @param left 左输入缓冲，每条包围盒 6 个 f32（min xyz、max xyz）。
     * @param right 右输入缓冲，每条包围盒 6 个 f32（min xyz、max xyz）。
     * @param out 输出缓冲，每条 1 个 u32 掩码。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    boxBox(left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast): void;
    /**
     * 点到三角形的最短距离，输出每条 1 个 f32 距离。
     * @param left 左输入缓冲，每条点 3 个 f32（xyz）。
     * @param right 右输入缓冲，每条三角形 9 个 f32（三个顶点 xyz）。
     * @param out 输出缓冲，每条 1 个 f32 距离。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    pointTriangleDistance(left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast): void;
    /**
     * 点到三角形的最近点，输出每条 3 个 f32 最近点坐标。
     * @param left 左输入缓冲，每条点 3 个 f32（xyz）。
     * @param right 右输入缓冲，每条三角形 9 个 f32（三个顶点 xyz）。
     * @param out 输出缓冲，每条 3 个 f32 最近点 xyz。
     * @param count 记录数量。
     * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
     */
    closestPointOnTriangle(left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast?: CollisionBroadcast): void;
}

/** GPU 噪声采样与纹理/网格生成运算集合；GPU 路径仅支持基于 Perlin 的模式（`perlin`、`fbm`、`ridged`、`turbulence`）。 */
interface NoiseOperations {
    /**
     * 对 `count` 个坐标点采样标量噪声，坐标不缩放、不偏移；默认 Perlin 模式。
     * @param input 输入坐标存储缓冲，紧密排列的 f32 xy/xyz 点。
     * @param output 输出标量存储缓冲（每条 1 个 f32），不得与 `input` 相同。
     * @param count 采样点数量。
     * @param dim 坐标维度：2 表示 xy，3 表示 xyz。
     * @param options 可选噪声选项，默认 `{}`（模式 `perlin`）；可含 `mode`、`scale`、`offsetX/Y/Z` 及分形参数 `octaves`（默认 5）、`lacunarity`（默认 2）、`gain`（默认 0.5）、`seed`。
     */
    sample(input: GPUBuffer, output: GPUBuffer, count: number, dim: 2 | 3, options?: NoiseBatchOptions): void;
    /**
     * 二维 Perlin 点列采样。
     * @param input 输入坐标存储缓冲，每点 2 个 f32。
     * @param output 输出标量存储缓冲，每点 1 个 f32，不得与 `input` 相同。
     * @param count 采样点数量。
     * @param seed 噪声种子（取低 32 位），默认 0。
     */
    perlin2(input: GPUBuffer, output: GPUBuffer, count: number, seed?: number): void;
    /**
     * 三维 Perlin 点列采样。
     * @param input 输入坐标存储缓冲，每点 3 个 f32。
     * @param output 输出标量存储缓冲，每点 1 个 f32，不得与 `input` 相同。
     * @param count 采样点数量。
     * @param seed 噪声种子（取低 32 位），默认 0。
     */
    perlin3(input: GPUBuffer, output: GPUBuffer, count: number, seed?: number): void;
    /**
     * 分形点列采样，默认二维。
     * @param input 输入坐标存储缓冲，每点 `dimension` 个 f32。
     * @param output 输出标量存储缓冲，每点 1 个 f32，不得与 `input` 相同。
     * @param count 采样点数量。
     * @param options 可选点列选项：`dimension`（2 或 3，默认 2）、`octaves`、`lacunarity`、`gain`、`seed`。
     */
    fbm(input: GPUBuffer, output: GPUBuffer, count: number, options?: NoisePointOptions): void;
    /**
     * 分形山脊点列采样，默认二维；由基于 Perlin 的分形内核实现。
     * @param input 输入坐标存储缓冲，每点 `dimension` 个 f32。
     * @param output 输出标量存储缓冲，每点 1 个 f32，不得与 `input` 相同。
     * @param count 采样点数量。
     * @param options 可选点列选项：`dimension`（2 或 3，默认 2）、`octaves`、`lacunarity`、`gain`、`seed`。
     */
    ridged(input: GPUBuffer, output: GPUBuffer, count: number, options?: NoisePointOptions): void;
    /**
     * 分形湍流点列采样，默认二维；由基于 Perlin 的分形内核实现。
     * @param input 输入坐标存储缓冲，每点 `dimension` 个 f32。
     * @param output 输出标量存储缓冲，每点 1 个 f32，不得与 `input` 相同。
     * @param count 采样点数量。
     * @param options 可选点列选项：`dimension`（2 或 3，默认 2）、`octaves`、`lacunarity`、`gain`、`seed`。
     */
    turbulence(input: GPUBuffer, output: GPUBuffer, count: number, options?: NoisePointOptions): void;
    /**
     * 直接将噪声写入二维 `r32float` 存储纹理第零 mip。
     * @param out 目标二维 `r32float` 存储纹理，须具有 `STORAGE_BINDING` 用途、`sampleCount` 为 1 且深度为 1。
     * @param options 可选网格选项，默认模式 `perlin`；可含 `mode`、`scale`（默认 1/64）、`offsetX/Y/Z` 与分形参数。
     */
    generateTexture2D(out: GPUTexture, options?: NoiseBatchOptions): void;
    /**
     * 直接将噪声写入三维 `r32float` 存储纹理第零 mip。
     * @param out 目标三维 `r32float` 存储纹理，须具有 `STORAGE_BINDING` 用途且 `sampleCount` 为 1。
     * @param options 可选网格选项，默认模式 `perlin`；可含 `mode`、`scale`（默认 1/64）、`offsetX/Y/Z` 与分形参数。
     */
    generateTexture3D(out: GPUTexture, options?: NoiseBatchOptions): void;
    /**
     * 写入 `width × height` 个连续 f32 高度值（x 变化最快），默认 `fbm` 模式。
     * @param out 输出存储缓冲，容量至少为 `width × height × 4` 字节。
     * @param width 网格宽度（x 方向格点数）。
     * @param height 网格高度（y 方向格点数）。
     * @param options 可选网格噪声选项，默认模式 `fbm`。
     */
    generateHeightMap(out: GPUBuffer, width: number, height: number, options?: NoiseBatchOptions): void;
    /**
     * 写入 `width × height × depth` 个连续 f32 密度值（x 变化最快，其次 y），默认 `fbm` 模式。
     * @param out 输出存储缓冲，容量至少为 `width × height × depth × 4` 字节。
     * @param width 网格宽度（x 方向格点数）。
     * @param height 网格高度（y 方向格点数）。
     * @param depth 网格深度（z 方向格点数）。
     * @param options 可选网格噪声选项，默认模式 `fbm`；可含 `mode: 'fbm'` 等设置。
     */
    generateDensityField(out: GPUBuffer, width: number, height: number, depth: number, options?: NoiseBatchOptions): void;
}

/** 颜色空间转换、色调映射、半精度转换与顶点数据打包运算集合；输入输出缓冲不得相同。 */
interface ColorOperations {
    /**
     * sRGB → 线性 RGB，保持 Alpha。
     * @param source 输入 RGBA `vec4f` 存储缓冲。
     * @param target 输出 RGBA `vec4f` 存储缓冲，不得与 `source` 相同。
     * @param count 颜色记录数。
     */
    sRGBToLinear(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * 线性 RGB → sRGB，保持 Alpha。
     * @param source 输入线性 RGBA `vec4f` 存储缓冲。
     * @param target 输出 RGBA `vec4f` 存储缓冲，不得与 `source` 相同。
     * @param count 颜色记录数。
     */
    linearToSRGB(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * RGBA → OKLabα。
     * @param source 输入 RGBA `vec4f` 存储缓冲。
     * @param target 输出 OKLabα `vec4f` 存储缓冲，不得与 `source` 相同。
     * @param count 颜色记录数。
     */
    rgbToOKLab(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * OKLabα → RGBA。
     * @param source 输入 OKLabα `vec4f` 存储缓冲。
     * @param target 输出 RGBA `vec4f` 存储缓冲，不得与 `source` 相同。
     * @param count 颜色记录数。
     */
    okLabToRGB(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * 预乘 Alpha。
     * @param source 输入 RGBA `vec4f` 存储缓冲。
     * @param target 输出预乘 RGBA `vec4f` 存储缓冲，不得与 `source` 相同。
     * @param count 颜色记录数。
     */
    premultiply(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * 反预乘 Alpha；零 Alpha 写透明黑。
     * @param source 输入预乘 RGBA `vec4f` 存储缓冲。
     * @param target 输出 RGBA `vec4f` 存储缓冲，不得与 `source` 相同。
     * @param count 颜色记录数。
     */
    unpremultiply(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * 用 Reinhard 或 ACES 曲线映射线性 RGBA。
     * @param src 输入线性 RGBA `vec4f` 存储缓冲。
     * @param out 输出 RGBA `vec4f` 存储缓冲，不得与 `src` 相同。
     * @param count 颜色记录数。
     * @param method 色调映射方式：`'reinhard'` 或 `'aces'`，默认 `'reinhard'`。
     */
    toneMap(src: GPUBuffer, out: GPUBuffer, count: number, method?: 'reinhard' | 'aces'): void;
    /**
     * binary32 → binary16；奇数尾字的高位清零。
     * @param source 输入存储缓冲，按 u32 字存放 binary32 标量。
     * @param target 输出存储缓冲，每字存放两个 binary16 值，不得与 `source` 相同。
     * @param count 标量数量。
     */
    float32ToFloat16(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * binary16 → binary32。
     * @param source 输入存储缓冲，每字存放两个 binary16 值。
     * @param target 输出存储缓冲，按 u32 字存放 binary32 标量位模式，不得与 `source` 相同。
     * @param count 标量数量。
     */
    float16ToFloat32(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * RGBA → 低位为 R 的 UNORM8 打包字；NaN 写零。
     * @param source 输入 RGBA `vec4f` 存储缓冲。
     * @param target 输出 u32 打包字存储缓冲，不得与 `source` 相同。
     * @param count 颜色记录数。
     */
    packRGBA8(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * UNORM8 打包字 → RGBA。
     * @param source 输入 u32 打包字存储缓冲。
     * @param target 输出 RGBA `vec4f` 存储缓冲，不得与 `source` 相同。
     * @param count 颜色记录数。
     */
    unpackRGBA8(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * 将有限非零向量编码为八面体 SNORM16×2（打包进一个 u32）。
     * @param source 输入 xyz 存储缓冲，每条 3 个 f32。
     * @param target 输出 u32 打包字存储缓冲，不得与 `source` 相同。
     * @param count 法线数量。
     */
    encodeNormals(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * 将八面体 SNORM16×2 解码为紧排单位 xyz。
     * @param source 输入 u32 打包字存储缓冲。
     * @param target 输出 xyz 存储缓冲（每条 3 个 f32），不得与 `source` 相同。
     * @param count 法线数量。
     */
    decodeNormals(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * 将有限非零四元数压缩为 smallest-three 格式（打包进一个 u32）。
     * @param source 输入 xyzw `vec4f` 存储缓冲。
     * @param target 输出 u32 打包字存储缓冲，不得与 `source` 相同。
     * @param count 四元数数量。
     */
    compressQuaternions(source: GPUBuffer, target: GPUBuffer, count: number): void;
    /**
     * 将 smallest-three 打包字解码为单位四元数 xyzw。
     * @param source 输入 u32 打包字存储缓冲。
     * @param target 输出 xyzw `vec4f` 存储缓冲，不得与 `source` 相同。
     * @param count 四元数数量。
     */
    decompressQuaternions(source: GPUBuffer, target: GPUBuffer, count: number): void;
}

/** 空间加速结构查询、Morton 编码与空间哈希 GPU 运算集合。 */
interface SpatialOperations {
    /**
     * 用常驻 BVH 节点缓冲对射线批做最近命中查询。输出每条 8 字节 `[item: i32, distance: f32]`，未命中为 `-1` 与 `Infinity`；所有输入坐标须有限。
     * @param nodes `GPUBVH.packGPU().nodes` 风格的常驻 BVH 节点存储缓冲，每节点 32 字节。
     * @param nodeCount BVH 节点数量。
     * @param rays 输入射线存储缓冲，每条 6 个 f32（原点 xyz、方向 xyz）。
     * @param output 输出结果存储缓冲（每条 8 字节），不得与输入相同。
     * @param count 射线数量。
     * @param maxDistance 最大命中距离（非负有限 f32），默认 `Infinity`（内部按 f32 最大值处理）。
     */
    raycastBVH(nodes: GPUBuffer, nodeCount: number, rays: GPUBuffer, output: GPUBuffer, count: number, maxDistance?: number): void;
    /**
     * 将 u32 xyz 三元组每轴取低 10 位，编码为每点一个 u32 Morton 键。
     * @param input 输入 u32 xyz 三元组存储缓冲，每点 3 个 u32（12 字节）。
     * @param output 输出 u32 键存储缓冲，每点 4 字节，不得与 `input` 相同。
     * @param count 点数。
     */
    morton3D(input: GPUBuffer, output: GPUBuffer, count: number): void;
    /**
     * 将 i32 网格索引 xyz 三元组哈希为每格一个 u32 哈希值。
     * @param input 输入 i32 xyz 三元组存储缓冲，每格 3 个 i32（12 字节）。
     * @param output 输出 u32 哈希存储缓冲，每格 4 字节，不得与 `input` 相同。
     * @param count 网格数量。
     */
    hash3D(input: GPUBuffer, output: GPUBuffer, count: number): void;
}

/**
 * 创建按命名空间分组的 GPU 操作集合，以下所有方法只向同一个编码器添加计算，不隐式等待或读回。
 * @param rec 共享的命令录制目标，所有操作都在调用时向它追加计算。
 * @returns 包含向量运算、`xr`（XR 与光学）、`culling`、`skinning`、`collision`、`noise`、`color`、`spatial` 命名空间的录制型操作集合。
 */
function kernels(rec: GPURecorder): GPUOperations {
    return {
        /** 向量与矩阵的批量 GPU 运算：`transform`、`add`、`dot`、`normalize`、`cross`、`rotate`、`multiplyMatrices`、`multiplyQuaternions`。 */
        ...createVectorGPU(rec),
        /** XR 与光学操作，合并 XR 深度/点云操作及镜头畸变、时间扭曲和 LUT 重映射操作。 */
        xr: {
            /** XR 深度图反投影、点云投影、深度重投影和遮挡测试操作。 */
            ...createXRGPU(rec),
            /** 镜头畸变 UV 批处理、纹理去畸变、时间扭曲纹理和 LUT 纹理重映射操作。 */
            ...createOpticsGPU(rec)
        },
        /** 视锥剔除、可见索引压缩和细节级别选择操作。 */
        culling: createCullingGPU(rec),
        /** 线性混合蒙皮、双四元数蒙皮和骨骼层级合成操作。 */
        skinning: createSkinningGPU(rec),
        /** 射线、球、轴对齐盒、胶囊和三角形之间的碰撞查询操作。 */
        collision: createCollisionGPU(rec),
        /** Perlin、分形噪声采样以及 2D/3D 噪声纹理与高度图生成操作。 */
        noise: createNoiseGPU(rec),
        /** 颜色空间转换、色调映射、半精度转换和顶点数据打包操作。 */
        color: createColorGPU(rec),
        /** BVH 射线查询、Morton 编码和空间哈希操作。 */
        spatial: createSpatialGPU(rec)
    };
}

/**
 * 完整 GPU 操作集合：继承顶层向量/矩阵操作，并按命名空间提供 `xr`、`culling`、`skinning`、`collision`、`noise`、`color`、`spatial` 操作。
 * 每个操作只向当前录制目标追加计算，不隐式等待或读回；缓冲布局、工作组与选项语义见各操作说明。
 */
export interface GPUOperations extends VectorGPUOperations {
    /** XR 与光学操作：深度/点云处理、时间扭曲、镜头畸变 UV 批处理及纹理采样。 */
    xr: XROperations;
    /** 视锥剔除、可见索引压缩和 LOD 选择操作。 */
    culling: CullingOperations;
    /** 线性混合蒙皮、双四元数蒙皮和骨骼层级合成操作。 */
    skinning: SkinningOperations;
    /** 射线、球、轴对齐盒、胶囊和三角形之间的批量碰撞查询操作。 */
    collision: CollisionOperations;
    /** Perlin/分形噪声点列采样以及噪声纹理、高度图和密度场生成操作。 */
    noise: NoiseOperations;
    /** 颜色空间转换、色调映射、半精度转换与顶点数据打包操作。 */
    color: ColorOperations;
    /** BVH 射线查询、Morton 编码和空间哈希操作。 */
    spatial: SpatialOperations;
}
/** 可同时录制全部计算操作并统一提交或丢弃的一次性命令批。 */
export type ComputeCommandBatch = GPUOperations & GPUCommandBatch;
/** 绑定具体设备的 GPU 计算接口：包含全部操作、设备信息、内存用量、命令批创建以及缓冲/纹理借用与归还方法。 */
export type ComputeDevice = GPUOperations & {
    /** 底层 WebGPU 设备。 */
    readonly device: GPUDevice;
    /** 当前计算环境持有的资源逻辑字节数（含空闲与借出资源）。 */
    readonly memoryUsage: number;
    /**
     * 创建同时携带全部 GPU 操作的一次性命令批。
     * @returns 可直接调用各计算操作并统一提交的命令批；提交或丢弃后自动归还临时缓冲。
     */
    createCommandBatch(): ComputeCommandBatch;
} & Pick<GPUComputeContext, 'acquireBuffer' | 'releaseBuffer' | 'acquireTexture' | 'releaseTexture'>;

/**
 * 将操作集合（可含嵌套对象）中的函数包装为即时提交入口：每次调用创建命令批、同步录制并提交，确保多遍运算的临时缓冲与 uniform 属于同一次提交。
 * @param items 要原地包装的操作集合，函数属性会被替换为即时录制版本。
 * @param context 用于创建和提交命令批的计算环境。
 * @param set 设置或清除当前活动命令批的回调；不在录制中时以 `undefined` 调用。
 * @returns 包装后的同一 `items` 对象。
 */
function immediate<T extends object>(items: T, context: GPUComputeContext, set: (rec?: GPUCommandBatch) => void): T {
    for (const key of Object.keys(items) as (keyof T)[]) {
        const operation = items[key];
        if (typeof operation === 'function') {
            items[key] = ((...args: unknown[]) => {
                const batch = context.createCommandBatch();
                set(batch);
                try {
                    const result = Reflect.apply(operation, items, args);
                    batch.submit();
                    return result;
                } catch (error) {
                    batch.discard();
                    throw error;
                } finally { set(); }
            }) as T[keyof T];
        } else if (operation && typeof operation === 'object') immediate(operation, context, set);
    }
    return items;
}

/** 显式 WebGPU 初始化返回的设备状态。 */
export interface DeviceState {
    /** 管理资源池、内存预算与命令批录制的计算上下文。 */
    readonly context: GPUComputeContext;
    /** 带全部 GPU 操作和资源管理方法的设备接口。 */
    readonly api: ComputeDevice;
    /** 释放计算环境及由本模块创建的设备；重复调用无效果。 */
    dispose(): void;
}

/**
 * 仅由显式 WebGPU 初始化动态导入；调用方传入的设备不归库所有。
 * @param external 外部提供的 GPU 设备；省略时通过 `navigator.gpu` 请求适配器与设备，该设备由本状态负责销毁。
 * @param budget 计算环境的内存预算（池中资源逻辑字节数上限）。
 * @param onLost 设备意外丢失且尚未主动释放时调用的回调。
 * @returns 解析为包含上下文、设备接口与释放函数的设备状态的 Promise；初始化失败时释放已创建资源并拒绝。
 */
export async function createGPU(external: GPUDevice | undefined, budget: number, onLost: () => void): Promise<DeviceState> {
    const device = external ?? await (await globalThis.navigator?.gpu?.requestAdapter())?.requestDevice();
    if (!device?.queue || !device.limits || !device.lost || !device.createComputePipeline) throw new Error('WebGPU 不可用');
    let disposed = false;
    const context = new GPUComputeContext(device, budget);
    /** 幂等释放：销毁计算环境，并仅在设备由本模块创建时销毁底层设备。 */
    const dispose = () => {
        if (disposed) return;
        disposed = true;
        context.dispose();
        if (!external) device.destroy();
    };
    void device.lost.then(() => {
        if (!disposed) { dispose(); onLost(); }
    });
    let current: GPUCommandBatch | undefined;
    const recorder: GPURecorder = {
        /** 录制目标使用的 GPU 设备。 */
        device,
        /**
         * 将内核追加到当前即时调用的活动命令批。
         * @param kernel 要录制的 GPU 内核描述。
         */
        dispatch(kernel) { current!.dispatch(kernel); },
        /**
         * 在当前即时调用的活动命令批中申请临时缓冲。
         * @param bytes 所需字节数。
         * @returns 当前命令批提供的临时缓冲；不在即时调用期间时因活动批次未定义而抛出错误。
         */
        temporary(bytes) { return current!.temporary(bytes); }
    };
    try {
        const api: ComputeDevice = {
            /** 全部自动录制并提交的即时 GPU 操作。 */
            ...immediate(kernels(recorder), context, rec => { current = rec; }),
            /** 底层 GPU 设备。 */
            device,
            /**
             * 当前计算环境持有的资源逻辑字节数。
             * @returns 池中空闲与借出资源的逻辑字节数之和。
             */
            get memoryUsage() { return context.memoryUsage; },
            /**
             * 创建同时携带全部 GPU 操作的命令批。
             * @returns 可统一录制并提交全部操作的命令批。
             */
            createCommandBatch() {
                const batch = context.createCommandBatch();
                return Object.assign(batch, kernels(batch));
            },
            /** 借出向上对齐到 4 字节的缓冲；包装自计算上下文的同名方法。 */
            acquireBuffer: context.acquireBuffer.bind(context),
            /** 将未映射缓冲归还到资源池；包装自计算上下文的同名方法。 */
            releaseBuffer: context.releaseBuffer.bind(context),
            /** 借出非压缩颜色纹理；包装自计算上下文的同名方法。 */
            acquireTexture: context.acquireTexture.bind(context),
            /** 归还纹理到资源池；包装自计算上下文的同名方法。 */
            releaseTexture: context.releaseTexture.bind(context)
        };
        return { context, api, dispose };
    } catch (error) {
        dispose();
        throw error;
    }
}
