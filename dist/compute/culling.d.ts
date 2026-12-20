import type BoundingFrustum from '../bounding-frustum.js';
import type { BoundingBox } from '../bounding-box.js';
import type { BoundingSphere } from '../bounding-sphere.js';
import type { EyeView } from '../xr/view.js';
/** 双眼可见性。可用按位与判断某眼是否需要绘制。 */
export declare const EyeVisibility: Readonly<{
    /** 双眼均不可见（0）。 */
    readonly none: 0;
    /** 仅左眼可见（位 1）。 */
    readonly left: 1;
    /** 仅右眼可见（位 2）。 */
    readonly right: 2;
    /** 双眼均可见（位 3）。 */
    readonly both: 3;
    /** `none` 的别名（0）。 */
    readonly None: 0;
    /** `left` 的别名（1）。 */
    readonly Left: 1;
    /** `right` 的别名（2）。 */
    readonly Right: 2;
    /** `both` 的别名（3）。 */
    readonly Both: 3;
}>;
/** 双眼可见性位掩码的取值类型。 */
export type EyeVisibility = typeof EyeVisibility[keyof typeof EyeVisibility];
/** 可提供视锥的来源：包围视锥本身，或包含 `frustum` 字段的眼视图。 */
export type FrustumSource = BoundingFrustum | Pick<EyeView, 'frustum'>;
/** 单精度或双精度浮点数组类型。 */
type Floats = Float32Array | Float64Array;
/** 紧密 AoS：minX, minY, minZ, maxX, maxY, maxZ。 */
export type BoxBounds = readonly BoundingBox[] | Floats;
/** 紧密 AoS：centerX, centerY, centerZ, radius。 */
export type SphereBounds = readonly BoundingSphere[] | Floats;
/** 可见性缓冲区：每条记录一个 8 位或 32 位无符号位掩码。 */
export type VisibilityBuffer = Uint8Array | Uint32Array;
/** 视图来源只读列表。 */
type Views = readonly FrustumSource[];
/**
 * 提取每个视图的六个外法线视锥平面，供裁剪内核使用。
 *
 * 平面内部满足 `n·x+d≤0`；无限远平面写作常负不等式，不归一化零法线。
 * @internal
 * @param views 1 到 32 个视锥来源。
 * @param single 为 `true` 时返回 `Float32Array`，否则返回 `Float64Array`。
 * @returns 按视图依次排列的平面数组，每个平面 4 个分量 `(nx, ny, nz, d)`，每个视图共 24 个分量。
 */
export declare function cullingPlanes(views: Views, single: boolean): Floats;
/**
 * 校验数值为无符号 32 位整数并原样返回。
 * @internal
 * @param n 待校验的整数。
 * @returns 通过校验的输入整数 `n`。
 */
export declare function checkCullingUint(n: number): number;
/**
 * 校验 LOD 阈值数组：最多 255 个，且为严格递增的有限非负距离。
 * @internal
 * @param thresholds 待校验的 LOD 距离阈值数组。
 */
export declare function checkLOD(thresholds: ArrayLike<number>): void;
/** 对可见性掩码做稳定筛选、构造绘制参数或选择细节级别。 */
declare class VisibilityTools {
    /**
     * 按输入顺序返回与 `viewMask` 有交集的索引。提供 `output` 时复用其存储，返回有效前缀视图。
     * @param visibility 每条记录的可见性位掩码缓冲区。
     * @param viewMask 参与筛选的视图位掩码，默认为 `0xffffffff`（所有视图）。
     * @param output 可选的索引输出缓冲区；提供时长度须不小于 `visibility.length`。
     * @returns 复用 `output` 或新分配缓冲区中前若干个有效索引组成的视图。
     */
    static visibleIndices(visibility: VisibilityBuffer, viewMask?: number, output?: Uint32Array): Uint32Array;
    /**
     * 构造 WebGPU `drawIndexedIndirect` 的五个 `u32` 参数；`baseVertex` 按 i32 的位模式写入。
     * @param visibleCount 可见记录数量。
     * @param indexCount 每个实例要绘制的索引数量。
     * @param firstIndex 起始索引偏移，默认 0。
     * @param baseVertex 顶点编号基址，取值须在 i32 范围内，默认 0。
     * @param firstInstance 起始实例编号，默认 0。
     * @returns 包含五个 `u32` 间接绘制参数的缓冲区。
     */
    static indirectDraw(visibleCount: number, indexCount: number, firstIndex?: number, baseVertex?: number, firstInstance?: number): Uint32Array;
    /**
     * 按距离阈值选择细节级别：距离等于阈值时进入下一级，无阈值时全部为 0。
     * @param distances 每条记录的非负有限距离数组。
     * @param thresholds 严格递增的有限非负 LOD 阈值数组，最多 255 个。
     * @returns 每条记录对应 LOD 级别的 `Uint8Array`。
     */
    static selectLOD(distances: ArrayLike<number>, thresholds: ArrayLike<number>): Uint8Array;
}
/** 每条边界写 1 个掩码；默认 Uint8Array。Float32 按 f32 裁剪，Float64 和对象数组使用双精度 JS。 */
export declare class StereoCulling extends VisibilityTools {
    /**
     * 同步测试多个包围盒在左右眼视锥中的可见性。
     * @param leftEye 左眼视锥来源。
     * @param rightEye 右眼视锥来源。
     * @param bounds 包围盒对象数组或紧密 AoS 浮点数组（每条 6 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint8Array` 分配。
     * @returns 每条包围盒一个位掩码的可见性结果缓冲区：左眼对应位 0，右眼对应位 1。
     */
    static testBoxes(leftEye: FrustumSource, rightEye: FrustumSource, bounds: BoxBounds, visibility?: VisibilityBuffer): VisibilityBuffer;
    /**
     * 同步测试多个包围球在左右眼视锥中的可见性。
     * @param leftEye 左眼视锥来源。
     * @param rightEye 右眼视锥来源。
     * @param bounds 包围球对象数组或紧密 AoS 浮点数组（每条 4 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint8Array` 分配。
     * @returns 每条包围球一个位掩码的可见性结果缓冲区：左眼对应位 0，右眼对应位 1。
     */
    static testSpheres(leftEye: FrustumSource, rightEye: FrustumSource, bounds: SphereBounds, visibility?: VisibilityBuffer): VisibilityBuffer;
    /**
     * 异步测试多个包围盒在左右眼视锥中的可见性。
     * @param leftEye 左眼视锥来源。
     * @param rightEye 右眼视锥来源。
     * @param bounds 包围盒对象数组或紧密 AoS 浮点数组（每条 6 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint8Array` 分配。
     * @returns 解析为每条包围盒一个位掩码的可见性结果缓冲区的 Promise。
     */
    static testBoxesAsync(leftEye: FrustumSource, rightEye: FrustumSource, bounds: BoxBounds, visibility?: VisibilityBuffer): Promise<VisibilityBuffer>;
    /**
     * 异步测试多个包围球在左右眼视锥中的可见性。
     * @param leftEye 左眼视锥来源。
     * @param rightEye 右眼视锥来源。
     * @param bounds 包围球对象数组或紧密 AoS 浮点数组（每条 4 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint8Array` 分配。
     * @returns 解析为每条包围球一个位掩码的可见性结果缓冲区的 Promise。
     */
    static testSpheresAsync(leftEye: FrustumSource, rightEye: FrustumSource, bounds: SphereBounds, visibility?: VisibilityBuffer): Promise<VisibilityBuffer>;
}
/** 1–32 个独立视图；视图 v 对应位 1<<v。默认每条记录写一个 Uint32。 */
export declare class MultiViewCulling extends VisibilityTools {
    /**
     * 同步测试多个包围盒在多个独立视图中的可见性。
     * @param views 1 到 32 个独立视图的视锥来源。
     * @param bounds 包围盒对象数组或紧密 AoS 浮点数组（每条 6 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint32Array` 分配。
     * @returns 每条包围盒一个位掩码的可见性结果缓冲区，第 v 个视图对应位 `1<<v`。
     */
    static testBoxes(views: Views, bounds: BoxBounds, visibility?: VisibilityBuffer): VisibilityBuffer;
    /**
     * 同步测试多个包围球在多个独立视图中的可见性。
     * @param views 1 到 32 个独立视图的视锥来源。
     * @param bounds 包围球对象数组或紧密 AoS 浮点数组（每条 4 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint32Array` 分配。
     * @returns 每条包围球一个位掩码的可见性结果缓冲区，第 v 个视图对应位 `1<<v`。
     */
    static testSpheres(views: Views, bounds: SphereBounds, visibility?: VisibilityBuffer): VisibilityBuffer;
    /**
     * 异步测试多个包围盒在多个独立视图中的可见性。
     * @param views 1 到 32 个独立视图的视锥来源。
     * @param bounds 包围盒对象数组或紧密 AoS 浮点数组（每条 6 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint32Array` 分配。
     * @returns 解析为每条包围盒一个位掩码的可见性结果缓冲区的 Promise。
     */
    static testBoxesAsync(views: Views, bounds: BoxBounds, visibility?: VisibilityBuffer): Promise<VisibilityBuffer>;
    /**
     * 异步测试多个包围球在多个独立视图中的可见性。
     * @param views 1 到 32 个独立视图的视锥来源。
     * @param bounds 包围球对象数组或紧密 AoS 浮点数组（每条 4 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint32Array` 分配。
     * @returns 解析为每条包围球一个位掩码的可见性结果缓冲区的 Promise。
     */
    static testSpheresAsync(views: Views, bounds: SphereBounds, visibility?: VisibilityBuffer): Promise<VisibilityBuffer>;
}
/** 保留左右眼独立视锥，不用包围两眼的单一近似视锥。 */
export declare class StereoFrustum {
    /** 左眼视锥。 */
    readonly left: BoundingFrustum;
    /** 右眼视锥。 */
    readonly right: BoundingFrustum;
    /**
     * 创建保留左右眼独立视锥的立体视锥。
     * @param leftEye 左眼视锥来源（`EyeView` 或 `BoundingFrustum`）。
     * @param rightEye 右眼视锥来源（`EyeView` 或 `BoundingFrustum`）。
     */
    constructor(leftEye: FrustumSource, rightEye: FrustumSource);
    /**
     * 测试单个包围盒在立体视锥中的双眼可见性。
     * @param box 待测试的包围盒。
     * @returns 双眼可见性位掩码。
     */
    testBox(box: BoundingBox): EyeVisibility;
    /**
     * 测试单个包围球在立体视锥中的双眼可见性。
     * @param sphere 待测试的包围球。
     * @returns 双眼可见性位掩码。
     */
    testSphere(sphere: BoundingSphere): EyeVisibility;
}
export {};
