import type BoundingFrustum from '../bounding-frustum.js';
import type { BoundingBox } from '../bounding-box.js';
import type { BoundingSphere } from '../bounding-sphere.js';
import type { EyeView } from '../xr/view.js';
import { canGPU, measureJS, runGPU, trySIMD } from './runtime.js';

/** 双眼可见性。可用按位与判断某眼是否需要绘制。 */
export const EyeVisibility = Object.freeze({
    /** 双眼均不可见（0）。 */
    none: 0,
    /** 仅左眼可见（位 1）。 */
    left: 1,
    /** 仅右眼可见（位 2）。 */
    right: 2,
    /** 双眼均可见（位 3）。 */
    both: 3,
    /** `none` 的别名（0）。 */
    None: 0,
    /** `left` 的别名（1）。 */
    Left: 1,
    /** `right` 的别名（2）。 */
    Right: 2,
    /** `both` 的别名（3）。 */
    Both: 3
} as const);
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
/** 支持的裁剪查询方法名称。 */
type Shape = 'testBoxes' | 'testSpheres';

/**
 * 从 `EyeView` 或 `BoundingFrustum` 中取出包围视锥，并校验其包含有效的近远平面。
 * @param view 视锥来源；可为带 `frustum` 字段的 `EyeView`，或 `BoundingFrustum` 本身。
 * @returns 可供裁剪使用的 `BoundingFrustum`。
 */
function frustum(view: FrustumSource): BoundingFrustum {
    if (!view || typeof view !== 'object') throw new TypeError('需要 EyeView 或 BoundingFrustum。');
    const f = 'frustum' in view ? view.frustum : view;
    if (!f?.near || !f.far) throw new TypeError('需要 EyeView 或 BoundingFrustum。');
    return f;
}

/**
 * 提取每个视图的六个外法线视锥平面，供裁剪内核使用。
 *
 * 平面内部满足 `n·x+d≤0`；无限远平面写作常负不等式，不归一化零法线。
 * @internal
 * @param views 1 到 32 个视锥来源。
 * @param single 为 `true` 时返回 `Float32Array`，否则返回 `Float64Array`。
 * @returns 按视图依次排列的平面数组，每个平面 4 个分量 `(nx, ny, nz, d)`，每个视图共 24 个分量。
 */
export function cullingPlanes(views: Views, single: boolean): Floats {
    if (!Array.isArray(views) || !views.length || views.length > 32) throw new RangeError('需要 1 到 32 个视图。');
    const dst = single ? new Float32Array(24 * views.length) : new Float64Array(24 * views.length);
    let j = 0;
    for (const view of views) {
        const f = frustum(view);
        for (const p of [f.near, f.left, f.right, f.top, f.bottom, f.far]) {
            if (p === f.far && f.infiniteFar) {
                dst[j + 3] = -1;
            } else {
                const { x, y, z } = p.normal;
                dst[j] = x; dst[j + 1] = y; dst[j + 2] = z; dst[j + 3] = p.d;
                if (!Number.isFinite(x + y + z) || !(x || y || z) || !Number.isFinite(dst[j + 3])) {
                    throw new RangeError('退化或不可表示的视锥平面。');
                }
            }
            j += 4;
        }
    }
    return dst;
}

/**
 * 将边界对象数组转换为紧密 AoS 浮点数组；若已是浮点数组，则校验记录宽度后原样返回。
 * @param bounds 包围盒或包围球对象数组，或已按 AoS 排列的浮点数组。
 * @param box 为 `true` 时按包围盒处理（每条 6 个分量），否则按包围球处理（每条 4 个分量）。
 * @returns 紧密 AoS 排列的浮点边界数组，可能与输入为同一数组。
 */
function pack(bounds: BoxBounds | SphereBounds, box: boolean): Floats {
    const width = box ? 6 : 4;
    if (bounds instanceof Float32Array || bounds instanceof Float64Array) {
        if (bounds.length % width) throw new RangeError(`边界记录需要 ${width} 个分量。`);
        return bounds;
    }
    if (!Array.isArray(bounds)) throw new TypeError('需要边界对象数组或浮点数组。');
    const data = new Float64Array(width * bounds.length);
    for (let i = 0, j = 0; i < bounds.length; i++, j += width) {
        const b = bounds[i];
        const a = box ? b.min : b.center;
        data[j] = a.x; data[j + 1] = a.y; data[j + 2] = a.z;
        if (box) {
            data[j + 3] = b.max.x; data[j + 4] = b.max.y; data[j + 5] = b.max.z;
        } else data[j + 3] = b.radius;
    }
    return data;
}

/**
 * 打包边界、提取视锥平面、校验输出缓冲区，并汇总裁剪任务信息。
 * @param views 1 到 32 个视锥来源。
 * @param bounds 包围盒或包围球对象数组，或已按 AoS 排列的浮点数组。
 * @param out 可选的可见性输出缓冲区；省略时按立体/多视图模式自动分配。
 * @param shape 查询形状：`'testBoxes'` 或 `'testSpheres'`。
 * @param stereo 是否为左右眼双视图模式；影响默认输出类型与可用位宽。
 * @returns 裁剪任务对象，包含整理后的边界、视锥平面、输出缓冲区及运行时操作名。
 */
function prepare(views: Views, bounds: BoxBounds | SphereBounds, out: VisibilityBuffer | undefined, shape: Shape, stereo: boolean) {
    const box = shape === 'testBoxes', width = box ? 6 : 4;
    const data = pack(bounds, box), count = data.length / width;
    const planes = cullingPlanes(views, data instanceof Float32Array);
    const result = out ?? (stereo ? new Uint8Array(count) : new Uint32Array(count));
    if (!(result instanceof Uint8Array || result instanceof Uint32Array)) throw new TypeError('输出应为 Uint8Array 或 Uint32Array。');
    if (result.length < count || views.length > result.BYTES_PER_ELEMENT * 8) throw new RangeError('可见性输出容量或位宽不足。');
    for (let j = 0; j < data.length; j += width) {
        for (let k = j; k < j + width; k++) if (!Number.isFinite(data[k])) throw new RangeError('边界分量必须有限。');
        if (box ? data[j] > data[j + 3] || data[j + 1] > data[j + 4] || data[j + 2] > data[j + 5] : data[j + 3] < 0) {
            throw new RangeError('包围盒上下界颠倒或球半径为负。');
        }
    }
    const target = result.length === count ? result : result.subarray(0, count);
    return {
        /** 是否为包围盒查询（否则为包围球查询）。 */
        box,
        /** 每条记录的分量数：包围盒为 6，包围球为 4。 */
        width,
        /** 整理为浮点数组的边界数据。 */
        data,
        /** 记录数量。 */
        count,
        /** 已校验并打包的视锥平面数组。 */
        planes,
        /** 实际写入的可见性结果视图（输出较长时为前 `count` 项）。 */
        target,
        /** 调用方传入或新分配的输出缓冲区。 */
        result,
        /** 视图数量。 */
        views: views.length,
        /** 查询形状名称。 */
        shape,
        /** 运行时操作名。 */
        op: `culling.${shape}`
    };
}

/** 裁剪任务：`prepare` 的返回值，供 CPU 与 GPU 执行路径共享。 */
type Job = ReturnType<typeof prepare>;
/**
 * 使用 CPU 标量或 WASM SIMD 路径批量计算边界可见性掩码。
 * @param job 由 `prepare` 生成的裁剪任务。
 * @returns 写入可见性掩码的输出缓冲区。
 */
function cpu(job: Job) {
    const { box, width, data, count, planes, target, result, views, op } = job;
    const single = data instanceof Float32Array;
    if (single && trySIMD(op, count, box ? 'cull_boxes' : 'cull_spheres', [data, planes], [target],
        [count, views, target.BYTES_PER_ELEMENT])) return result;
    return measureJS(op, count, () => {
        const out = target.buffer === data.buffer ? target.slice() : target;
        const f = Math.fround;
        for (let i = 0, j = 0; i < count; i++, j += width) {
            let mask = 0;
            const radius = box ? 0 : data[j + 3];
            eye: for (let v = 0; v < views; v++) {
                for (let k = 24 * v, end = k + 24; k < end; k += 4) {
                    const nx = planes[k], ny = planes[k + 1], nz = planes[k + 2];
                    // 只在使外向有符号距离最小的顶点也位于面外时剔除。相切仍可见。
                    const x = nx * data[box && nx < 0 ? j + 3 : j];
                    const y = ny * data[box && ny < 0 ? j + 4 : j + 1];
                    const z = nz * data[box && nz < 0 ? j + 5 : j + 2];
                    const d = single ? f(f(f(f(x) + f(y)) + f(z)) + planes[k + 3]) : x + y + z + planes[k + 3];
                    if (d > radius) continue eye;
                }
                mask |= 1 << v;
            }
            out[i] = mask;
        }
        if (target !== out) target.set(out);
        return result;
    });
}

/**
 * 异步计算可见性：数据为 f32 且满足 GPU 条件时优先使用 WebGPU，否则回退 CPU 路径。
 * @param job 由 `prepare` 生成的裁剪任务。
 * @returns 解析为写入可见性掩码的输出缓冲区的 Promise。
 */
async function accelerated(job: Job) {
    const { op, data, planes, shape, target, count, result } = job;
    if (data instanceof Float32Array && canGPU(op, count)) {
        const { dispatchCulling } = await import('./culling-gpu.js');
        const words = target instanceof Uint32Array ? target : new Uint32Array(count);
        if (await runGPU(op, count, [data], words, (rec, [input], out) =>
            dispatchCulling(rec, shape, planes, input, out, count))) {
            if (words !== target) target.set(words);
            return result;
        }
    }
    return cpu(job);
}

/**
 * 校验数值为无符号 32 位整数并原样返回。
 * @internal
 * @param n 待校验的整数。
 * @returns 通过校验的输入整数 `n`。
 */
export function checkCullingUint(n: number): number {
    if (!Number.isInteger(n) || n < 0 || n > 0xffffffff) throw new RangeError('需要无符号 32 位整数。');
    return n;
}
/**
 * 校验 LOD 阈值数组：最多 255 个，且为严格递增的有限非负距离。
 * @internal
 * @param thresholds 待校验的 LOD 距离阈值数组。
 */
export function checkLOD(thresholds: ArrayLike<number>): void {
    if (thresholds.length > 255) throw new RangeError('最多支持 255 个 LOD 阈值。');
    for (let i = 0; i < thresholds.length; i++) {
        const t = thresholds[i];
        if (!Number.isFinite(t) || t < 0 || (i && t <= thresholds[i - 1])) throw new RangeError('LOD 阈值须为严格递增的有限非负距离。');
    }
}

/** 对可见性掩码做稳定筛选、构造绘制参数或选择细节级别。 */
class VisibilityTools {
    /**
     * 按输入顺序返回与 `viewMask` 有交集的索引。提供 `output` 时复用其存储，返回有效前缀视图。
     * @param visibility 每条记录的可见性位掩码缓冲区。
     * @param viewMask 参与筛选的视图位掩码，默认为 `0xffffffff`（所有视图）。
     * @param output 可选的索引输出缓冲区；提供时长度须不小于 `visibility.length`。
     * @returns 复用 `output` 或新分配缓冲区中前若干个有效索引组成的视图。
     */
    static visibleIndices(visibility: VisibilityBuffer, viewMask = 0xffffffff, output?: Uint32Array): Uint32Array {
        checkCullingUint(viewMask);
        const out = output ?? new Uint32Array(visibility.length);
        if (!(out instanceof Uint32Array) || out.length < visibility.length) throw new RangeError('索引缓冲区须容纳全部记录。');
        const input = out.buffer === visibility.buffer ? visibility.slice() : visibility;
        let n = 0;
        for (let i = 0; i < input.length; i++) if (input[i] & viewMask) out[n++] = i;
        return out.subarray(0, n);
    }
    /**
     * 构造 WebGPU `drawIndexedIndirect` 的五个 `u32` 参数；`baseVertex` 按 i32 的位模式写入。
     * @param visibleCount 可见记录数量。
     * @param indexCount 每个实例要绘制的索引数量。
     * @param firstIndex 起始索引偏移，默认 0。
     * @param baseVertex 顶点编号基址，取值须在 i32 范围内，默认 0。
     * @param firstInstance 起始实例编号，默认 0。
     * @returns 包含五个 `u32` 间接绘制参数的缓冲区。
     */
    static indirectDraw(visibleCount: number, indexCount: number, firstIndex = 0, baseVertex = 0, firstInstance = 0): Uint32Array {
        if (!Number.isInteger(baseVertex) || baseVertex < -2147483648 || baseVertex > 2147483647) throw new RangeError('baseVertex 超出 i32。');
        return new Uint32Array([checkCullingUint(indexCount), checkCullingUint(visibleCount), checkCullingUint(firstIndex),
            baseVertex, checkCullingUint(firstInstance)]);
    }
    /**
     * 按距离阈值选择细节级别：距离等于阈值时进入下一级，无阈值时全部为 0。
     * @param distances 每条记录的非负有限距离数组。
     * @param thresholds 严格递增的有限非负 LOD 阈值数组，最多 255 个。
     * @returns 每条记录对应 LOD 级别的 `Uint8Array`。
     */
    static selectLOD(distances: ArrayLike<number>, thresholds: ArrayLike<number>): Uint8Array {
        checkLOD(thresholds);
        const out = new Uint8Array(distances.length);
        for (let i = 0; i < out.length; i++) {
            if (!Number.isFinite(distances[i]) || distances[i] < 0) throw new RangeError('需要有限非负距离。');
            let level = 0;
            while (level < thresholds.length && distances[i] >= thresholds[level]) level++;
            out[i] = level;
        }
        return out;
    }
}

/** 每条边界写 1 个掩码；默认 Uint8Array。Float32 按 f32 裁剪，Float64 和对象数组使用双精度 JS。 */
export class StereoCulling extends VisibilityTools {
    /**
     * 同步测试多个包围盒在左右眼视锥中的可见性。
     * @param leftEye 左眼视锥来源。
     * @param rightEye 右眼视锥来源。
     * @param bounds 包围盒对象数组或紧密 AoS 浮点数组（每条 6 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint8Array` 分配。
     * @returns 每条包围盒一个位掩码的可见性结果缓冲区：左眼对应位 0，右眼对应位 1。
     */
    static testBoxes(leftEye: FrustumSource, rightEye: FrustumSource, bounds: BoxBounds, visibility?: VisibilityBuffer) {
        return cpu(prepare([leftEye, rightEye], bounds, visibility, 'testBoxes', true));
    }
    /**
     * 同步测试多个包围球在左右眼视锥中的可见性。
     * @param leftEye 左眼视锥来源。
     * @param rightEye 右眼视锥来源。
     * @param bounds 包围球对象数组或紧密 AoS 浮点数组（每条 4 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint8Array` 分配。
     * @returns 每条包围球一个位掩码的可见性结果缓冲区：左眼对应位 0，右眼对应位 1。
     */
    static testSpheres(leftEye: FrustumSource, rightEye: FrustumSource, bounds: SphereBounds, visibility?: VisibilityBuffer) {
        return cpu(prepare([leftEye, rightEye], bounds, visibility, 'testSpheres', true));
    }
    /**
     * 异步测试多个包围盒在左右眼视锥中的可见性。
     * @param leftEye 左眼视锥来源。
     * @param rightEye 右眼视锥来源。
     * @param bounds 包围盒对象数组或紧密 AoS 浮点数组（每条 6 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint8Array` 分配。
     * @returns 解析为每条包围盒一个位掩码的可见性结果缓冲区的 Promise。
     */
    static async testBoxesAsync(leftEye: FrustumSource, rightEye: FrustumSource, bounds: BoxBounds, visibility?: VisibilityBuffer) {
        return accelerated(prepare([leftEye, rightEye], bounds, visibility, 'testBoxes', true));
    }
    /**
     * 异步测试多个包围球在左右眼视锥中的可见性。
     * @param leftEye 左眼视锥来源。
     * @param rightEye 右眼视锥来源。
     * @param bounds 包围球对象数组或紧密 AoS 浮点数组（每条 4 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint8Array` 分配。
     * @returns 解析为每条包围球一个位掩码的可见性结果缓冲区的 Promise。
     */
    static async testSpheresAsync(leftEye: FrustumSource, rightEye: FrustumSource, bounds: SphereBounds, visibility?: VisibilityBuffer) {
        return accelerated(prepare([leftEye, rightEye], bounds, visibility, 'testSpheres', true));
    }
}

/** 1–32 个独立视图；视图 v 对应位 1<<v。默认每条记录写一个 Uint32。 */
export class MultiViewCulling extends VisibilityTools {
    /**
     * 同步测试多个包围盒在多个独立视图中的可见性。
     * @param views 1 到 32 个独立视图的视锥来源。
     * @param bounds 包围盒对象数组或紧密 AoS 浮点数组（每条 6 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint32Array` 分配。
     * @returns 每条包围盒一个位掩码的可见性结果缓冲区，第 v 个视图对应位 `1<<v`。
     */
    static testBoxes(views: Views, bounds: BoxBounds, visibility?: VisibilityBuffer) {
        return cpu(prepare(views, bounds, visibility, 'testBoxes', false));
    }
    /**
     * 同步测试多个包围球在多个独立视图中的可见性。
     * @param views 1 到 32 个独立视图的视锥来源。
     * @param bounds 包围球对象数组或紧密 AoS 浮点数组（每条 4 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint32Array` 分配。
     * @returns 每条包围球一个位掩码的可见性结果缓冲区，第 v 个视图对应位 `1<<v`。
     */
    static testSpheres(views: Views, bounds: SphereBounds, visibility?: VisibilityBuffer) {
        return cpu(prepare(views, bounds, visibility, 'testSpheres', false));
    }
    /**
     * 异步测试多个包围盒在多个独立视图中的可见性。
     * @param views 1 到 32 个独立视图的视锥来源。
     * @param bounds 包围盒对象数组或紧密 AoS 浮点数组（每条 6 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint32Array` 分配。
     * @returns 解析为每条包围盒一个位掩码的可见性结果缓冲区的 Promise。
     */
    static async testBoxesAsync(views: Views, bounds: BoxBounds, visibility?: VisibilityBuffer) {
        return accelerated(prepare(views, bounds, visibility, 'testBoxes', false));
    }
    /**
     * 异步测试多个包围球在多个独立视图中的可见性。
     * @param views 1 到 32 个独立视图的视锥来源。
     * @param bounds 包围球对象数组或紧密 AoS 浮点数组（每条 4 个分量）。
     * @param visibility 可选的输出可见性缓冲区；省略时按每条 `Uint32Array` 分配。
     * @returns 解析为每条包围球一个位掩码的可见性结果缓冲区的 Promise。
     */
    static async testSpheresAsync(views: Views, bounds: SphereBounds, visibility?: VisibilityBuffer) {
        return accelerated(prepare(views, bounds, visibility, 'testSpheres', false));
    }
}

/** 保留左右眼独立视锥，不用包围两眼的单一近似视锥。 */
export class StereoFrustum {
    /** 左眼视锥。 */
    readonly left: BoundingFrustum;
    /** 右眼视锥。 */
    readonly right: BoundingFrustum;
    /**
     * 创建保留左右眼独立视锥的立体视锥。
     * @param leftEye 左眼视锥来源（`EyeView` 或 `BoundingFrustum`）。
     * @param rightEye 右眼视锥来源（`EyeView` 或 `BoundingFrustum`）。
     */
    constructor(leftEye: FrustumSource, rightEye: FrustumSource) {
        this.left = frustum(leftEye);
        this.right = frustum(rightEye);
    }
    /**
     * 测试单个包围盒在立体视锥中的双眼可见性。
     * @param box 待测试的包围盒。
     * @returns 双眼可见性位掩码。
     */
    testBox(box: BoundingBox): EyeVisibility {
        return StereoCulling.testBoxes(this.left, this.right, [box])[0] as EyeVisibility;
    }
    /**
     * 测试单个包围球在立体视锥中的双眼可见性。
     * @param sphere 待测试的包围球。
     * @returns 双眼可见性位掩码。
     */
    testSphere(sphere: BoundingSphere): EyeVisibility {
        return StereoCulling.testSpheres(this.left, this.right, [sphere])[0] as EyeVisibility;
    }
}
