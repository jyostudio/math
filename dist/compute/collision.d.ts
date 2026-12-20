import type { NumericArray } from '../internal/batch-types.js';
/** 相交掩码缓冲区类型：每条记录一个 u32 或 u8 掩码。 */
type Mask = Uint32Array | Uint8Array;
/** 在与输入 `T` 相同精度前提下使用的浮点数组类型。 */
type PrecisionOf<T extends NumericArray> = T extends Float64Array ? Float64Array : Float32Array;
/**
 * 紧密 AoS 批查询：(左输入, 右输入, 可选输出)，同精度 Float32Array 或 Float64Array。
 * 两侧等长时逐对查询，否则单条记录自动广播到另一侧。返回写入的输出，可与输入重叠。
 * 射线为 [原点 xyz, 方向 xyz]，方向无需归一化；三角形为三个 xyz，球为 [中心 xyz, 半径]，
 * 盒为 [min xyz, max xyz]，胶囊为 [a xyz, b xyz, 半径]。射线输出世界距离，未命中为 +Infinity；
 * 实体内部或表面起射返回 0（含零方向）。相交含切触，默认 Uint32Array 的 0/1，亦可传 Uint8Array。
 * 非有限输入、负半径、倒置盒视为未命中；无效点或三角形的距离/最近点写 NaN。
 * Async 版本优先使用 WebGPU（仅 f32 且非 Uint8 输出），否则沿用同步路径。异步完成前勿修改数组。
 */
export declare class CollisionBatch {
    /**
     * 双面三角形，射线平行或三角形退化时未命中。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 写入每条射线世界距离的输出数组，未命中为 `Infinity`。
     */
    static readonly rayTriangle: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => PrecisionOf<T>;
    /**
     * 射线到球的入射距离。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 写入每条射线世界距离的输出数组，未命中为 `Infinity`。
     */
    static readonly raySphere: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => PrecisionOf<T>;
    /**
     * 射线到轴对齐盒的入射距离。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 写入每条射线世界距离的输出数组，未命中或包围盒倒置为 `Infinity`。
     */
    static readonly rayBox: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => PrecisionOf<T>;
    /**
     * 射线到胶囊的入射距离，两端重合时按球检测。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧胶囊数组，每条 `[a xyz, b xyz, 半径]`（7 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 写入每条射线世界距离的输出数组，未命中为 `Infinity`。
     */
    static readonly rayCapsule: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => PrecisionOf<T>;
    /**
     * 两个闭球的相交掩码。
     * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 每条记录一个 0/1 相交掩码的输出数组，相切计为相交。
     */
    static readonly sphereSphere: <T extends NumericArray, M extends Mask = Uint32Array<ArrayBufferLike>>(a: T, b: PrecisionOf<T>, out?: M) => M;
    /**
     * 球与轴对齐盒的相交掩码。
     * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 每条记录一个 0/1 相交掩码的输出数组，相切计为相交。
     */
    static readonly sphereBox: <T extends NumericArray, M extends Mask = Uint32Array<ArrayBufferLike>>(a: T, b: PrecisionOf<T>, out?: M) => M;
    /**
     * 两个轴对齐盒的相交掩码。
     * @param a 左侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 每条记录一个 0/1 相交掩码的输出数组，相切计为相交。
     */
    static readonly boxBox: <T extends NumericArray, M extends Mask = Uint32Array<ArrayBufferLike>>(a: T, b: PrecisionOf<T>, out?: M) => M;
    /**
     * 点 `xyz` 到闭三角形的欧氏距离。
     * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 写入每条点距离的输出数组；无效点或三角形输出 `NaN`。
     */
    static readonly pointTriangleDistance: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => PrecisionOf<T>;
    /**
     * 点 `xyz` 在闭三角形上的最近点 `xyz`；支持三点共线、重合。
     * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同，每条占 3 个元素；省略时自动分配。
     * @returns 写入每条最近点 `xyz` 的输出数组；无效点或三角形输出 `NaN`。
     */
    static readonly closestPointOnTriangle: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => PrecisionOf<T>;
    /**
     * 异步版 {@link rayTriangle}，优先尝试 WebGPU 路径。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
     */
    static readonly rayTriangleAsync: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => Promise<PrecisionOf<T>>;
    /**
     * 异步版 {@link raySphere}，优先尝试 WebGPU 路径。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
     */
    static readonly raySphereAsync: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => Promise<PrecisionOf<T>>;
    /**
     * 异步版 {@link rayBox}，优先尝试 WebGPU 路径。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
     */
    static readonly rayBoxAsync: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => Promise<PrecisionOf<T>>;
    /**
     * 异步版 {@link rayCapsule}，优先尝试 WebGPU 路径。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧胶囊数组，每条 `[a xyz, b xyz, 半径]`（7 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
     */
    static readonly rayCapsuleAsync: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => Promise<PrecisionOf<T>>;
    /**
     * 异步版 {@link sphereSphere}，优先尝试 WebGPU 路径。
     * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 解析为每条记录一个 0/1 相交掩码的输出数组的 Promise。
     */
    static readonly sphereSphereAsync: <T extends NumericArray, M extends Mask = Uint32Array<ArrayBufferLike>>(a: T, b: PrecisionOf<T>, out?: M) => Promise<M>;
    /**
     * 异步版 {@link sphereBox}，优先尝试 WebGPU 路径。
     * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 解析为每条记录一个 0/1 相交掩码的输出数组的 Promise。
     */
    static readonly sphereBoxAsync: <T extends NumericArray, M extends Mask = Uint32Array<ArrayBufferLike>>(a: T, b: PrecisionOf<T>, out?: M) => Promise<M>;
    /**
     * 异步版 {@link boxBox}，优先尝试 WebGPU 路径。
     * @param a 左侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 解析为每条记录一个 0/1 相交掩码的输出数组的 Promise。
     */
    static readonly boxBoxAsync: <T extends NumericArray, M extends Mask = Uint32Array<ArrayBufferLike>>(a: T, b: PrecisionOf<T>, out?: M) => Promise<M>;
    /**
     * 异步版 {@link pointTriangleDistance}，优先尝试 WebGPU 路径。
     * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 解析为写入每条点距离的输出数组的 Promise；无效点或三角形输出 `NaN`。
     */
    static readonly pointTriangleDistanceAsync: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => Promise<PrecisionOf<T>>;
    /**
     * 异步版 {@link closestPointOnTriangle}，优先尝试 WebGPU 路径。
     * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同，每条占 3 个元素；省略时自动分配。
     * @returns 解析为写入每条最近点 `xyz` 的输出数组的 Promise；无效点或三角形输出 `NaN`。
     */
    static readonly closestPointOnTriangleAsync: <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) => Promise<PrecisionOf<T>>;
}
export {};
