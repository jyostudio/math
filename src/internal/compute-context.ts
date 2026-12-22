/// <reference types="@webgpu/types" preserve="true" />
import { type NumericBuffer, Vector2Buffer, Vector3Buffer, Vector4Buffer } from '../buffers.js';
import { arrayType, safeSource, span, type NumericArray, type PairOperation, type Precision, type SimdBackend, type View } from './batch-types.js';
import { transformJS } from './transform.js';
import type { Matrix } from '../matrix.js';
import type { ComputeDevice, DeviceState } from '../compute/device.js';
import { bindCompute, canGPU, canSIMD, defaultThresholds, dropGPU, measureCPU, profiler, runGPU, tuningReport,
    validateOptions, type ComputeOptions, type OperationThresholds } from '../compute/runtime.js';

/** 可用的计算后端名称。 */
export type Backend = 'js' | 'simd' | 'webgpu';
/** 共享计算上下文的初始化选项。 */
export interface ComputeContextOptions extends ComputeOptions {
    /** 后端模式；`auto` 自动选择可用的最高级别后端，默认 `auto`。 */
    backend?: Backend | 'auto';
    /** 是否允许使用 SIMD 后端；设为 `false` 禁用，默认启用。 */
    simd?: boolean;
    /** 自动模式下仅在明确选择启用或提供了设备时才申请 WebGPU 设备。 */
    webgpu?: boolean;
    /** 调用方提供的 WebGPU 设备，供自动模式直接使用。 */
    device?: GPUDevice;
    /** 仅作为 `ComputeContext.allocate` 的默认精度；输入精度不会被静默改变。 */
    precision?: Precision;
    /** SIMD 路径的最小记录数阈值。 */
    simdThreshold?: number;
    /** WebGPU 路径的最小记录数阈值。 */
    gpuThreshold?: number;
}

let simd: SimdBackend | undefined;
let gpu: DeviceState | undefined;
let precision: Precision = 'float32';
let generation = 0;
let forced: Backend | 'auto' = 'auto';

/** 管理批量计算使用的后端、内存和性能统计。未调用 `initialize()` 时使用 JavaScript。 */
export class ComputeContext {
    /** 仅用于禁止外部实例化；通过静态属性与静态方法使用共享加速上下文。 */
    private constructor() {}

    /**
     * 获取当前可用的最高级别后端，不一定是某次具体调用实际使用的后端。
     * @returns 当前后端名称：`webgpu`、`simd` 或 `js`。
     */
    static get backend(): Backend { return gpu ? 'webgpu' : simd ? 'simd' : 'js'; }
    /**
     * 驻留 WebGPU 的运算接口，未初始化或设备丢失时为 undefined。所有缓冲区须来自同一设备，
     * 具有 STORAGE 用途且未映射，从字节 0 起紧密排列 f32 记录。除 transform 外，输出不能与输入共用。
     * 调用仅向设备队列提交工作，不回读、不回退 CPU；调用方负责同步、回读及释放自己的缓冲区。
     * @returns 当前设备上的 GPU 运算接口，不可用时返回 `undefined`。
     */
    static get gpu(): ComputeDevice | undefined { return gpu?.api; }
    /**
     * 查询 SIMD 后端当前是否已启用。
     * @returns 已初始化并启用 SIMD 时返回 `true`，否则返回 `false`。
     */
    static get simdEnabled(): boolean { return !!simd; }
    /**
     * 按运算和后端聚合的墙钟耗时、传输字节数与回退次数；默认关闭。
     * @returns 当前上下文的性能分析器对象。
     */
    static get profiler() { return profiler; }
    /**
     * 内置的各运算默认调度阈值只读快照；未列出的运算回退到全局阈值或内置兜底值。
     * 没有 WebGPU 内核的运算（如 `spline`）不会声明 `webgpu` 阈值。
     * @returns 按运算或运算组索引的只读阈值表。
     */
    static get defaultThresholds(): Readonly<Record<string, Readonly<OperationThresholds>>> {
        return defaultThresholds;
    }
    /**
     * 读取当前上下文的自适应采样结果。
     * @returns 各运算的自适应耗时估计，每个值为毫秒/条。
     */
    static getTuningReport() { return tuningReport(); }
    /**
     * 不申请设备，报告已启用的后端及池化内存的当前用量。
     * @returns 包含后端启用状态、Wasm 容量与用量、GPU 已用字节数及当前精度的信息对象。
     */
    static get capabilities() {
        return {
            /** SIMD 后端是否已启用。 */
            simd: !!simd,
            /** WebGPU 后端是否已启用且设备可用。 */
            webgpu: !!gpu,
            /** Wasm 内存池的总字节容量。 */
            wasmBytes: simd?.capacity ?? 0,
            /** Wasm 内存池当前已使用的字节数。 */
            wasmUsed: simd?.used ?? 0,
            /** WebGPU 上下文当前已使用的内存字节数。 */
            gpuUsed: gpu?.context.memoryUsage ?? 0,
            /** 当前上下文默认分配精度。 */
            precision
        };
    }

    /**
     * 初始化或重新配置加速后端。后发起的请求获胜：较早的异步初始化完成时会被丢弃。
     * 可选加速器获取失败时不会抛错，CPU 路径保持可用。
     * @param options 初始化选项，包括后端模式、精度、内存预算与 WebGPU 开关；默认为空对象。
     * @returns 解析为最终生效的最高可用后端的 Promise。
     */
    static async initialize(options: ComputeContextOptions = {}): Promise<Backend> {
        const mode = options.backend ?? 'auto';
        if (!['auto', 'js', 'simd', 'webgpu'].includes(mode)) throw new TypeError('无效的后端。');
        const format = options.precision ?? 'float32';
        arrayType(format);
        validateOptions(options);
        const wasmBytes = options.memory?.wasm ?? 64 * 1024 ** 2;
        const gpuBytes = options.memory?.gpu ?? 256 * 1024 ** 2;
        const ticket = ++generation;
        let nextSIMD: SimdBackend | undefined;
        let nextGPU: DeviceState | undefined;
        if (mode !== 'js' && wasmBytes > 0 && options.simd !== false && typeof WebAssembly !== 'undefined') {
            try {
                nextSIMD = simd && simd.capacity === Math.floor(wasmBytes / 65536) * 65536 ? simd
                    : await (await import('./simd.js')).createSimd(wasmBytes);
            } catch { /* 环境不支持 SIMD，或受到 CSP 限制。 */ }
        }
        if (ticket !== generation) return ComputeContext.backend;
        if (gpuBytes > 0 && options.webgpu !== false && (mode === 'webgpu' || (mode === 'auto' && (options.webgpu || options.device)))) {
            try {
                const { createGPU } = await import('../compute/device.js');
                let lost = false;
                nextGPU = await createGPU(options.device, gpuBytes, () => {
                    lost = true;
                    if (nextGPU && gpu === nextGPU) {
                        dropGPU(nextGPU.context);
                        gpu = undefined;
                    }
                });
                if (lost) nextGPU = undefined;
            } catch { /* 没有可用的适配器或设备，或缺少计算支持。 */ }
        }
        if (ticket !== generation) {
            nextGPU?.dispose();
            return ComputeContext.backend;
        }
        gpu?.dispose();
        gpu = nextGPU;
        simd = nextSIMD;
        bindCompute(options, simd, gpu?.context);
        precision = format;
        forced = mode;
        return ComputeContext.backend;
    }

    /**
     * 按指定长度分配元素数组；有可用 SIMD 后端时从 Wasm 内存池分配，否则使用普通类型化数组。
     * @param length 要分配的元素个数，必须是非负安全整数。
     * @param format 元素精度，默认沿用当前上下文精度（初始为 `float32`）。
     * @returns 新分配的可写数值数组。
     */
    static allocate(length: number, format: Precision = precision): NumericArray {
        if (!Number.isSafeInteger(length) || length < 0) throw new RangeError('无效的元素数量。');
        const ArrayType = arrayType(format);
        return simd ? simd.allocate(length, format) : new ArrayType(length);
    }

    /**
     * 归还本上下文分配的 Wasm 视图。归还后不得再使用原数组及其所有子视图。
     * @param data 先前由本上下文分配得到的数值数组。
     * @returns 确实归还了内存池中的数组时返回 `true`，否则返回 `false`。
     */
    static release(data: NumericArray): boolean { return simd?.release(data) ?? false; }

    /**
     * 释放当前上下文持有的 GPU 与 Wasm 资源，重置精度和后端状态。
     */
    static dispose(): void {
        generation++;
        gpu?.dispose();
        gpu = undefined;
        simd = undefined;
        bindCompute({});
        precision = 'float32';
    }
}

/** 批量向量运算支持的维度（每条记录的分量数）。 */
type Width = 2 | 3 | 4;
/** 批量向量变换接受的输入类型：已有数值缓冲区或底层数值数组。 */
type Input = NumericBuffer | NumericArray;

/**
 * 将数值数组或已有缓冲区规范化为指定维度的非复制视图，并校验维度与边界。
 * @param width 期望的向量维度（2、3 或 4）。
 * @param value 输入向量缓冲区或浮点数组。
 * @returns 与输入共享存储的视图对象。
 */
function view(width: Width, value: Input): View {
    const BufferType = width === 2 ? Vector2Buffer : width === 3 ? Vector3Buffer : Vector4Buffer;
    if (value instanceof Float32Array || value instanceof Float64Array) return new BufferType(value);
    if (!(value instanceof BufferType)) throw new TypeError('向量缓冲区维度不匹配。');
    if (value.offset + span(value) > value.data.length) throw new RangeError('缓冲区已分离或大小已改变。');
    return value;
}

/**
 * 在 CPU 上执行矩阵批量变换：满足条件时走 SIMD 内核，否则使用 JavaScript 路径。
 * @param src 已确保写入安全的源视图。
 * @param matrix 行主序 4×4 变换矩阵的 16 个分量。
 * @param dst 接收结果的输出视图。
 */
function onCPU(src: View, matrix: Float32Array, dst: View) {
    // AoS 打包开销可能超过计算本身，因此自动 SIMD 优先要求 SoA 布局。
    const active = simd;
    if (active && canSIMD('transform', src.count) && (forced === 'simd' || (src.stride === 1 && dst.stride === 1 &&
        active.owns(src.data) && active.owns(dst.data)))) {
        measureCPU('transform', 'simd', src.count, () => active.transform(src, matrix, dst));
    } else {
        measureCPU('transform', 'js', src.count, () => transformJS(src, matrix, dst));
    }
}

/**
 * 判断视图是否直接驻留在 SIMD 后端内存中并满足成对运算所需的连续布局。
 * @param backend SIMD 后端实例。
 * @param view 待检查的视图。
 * @returns 视图步长为 1、分量跨度为记录数且数据由该后端持有时返回 `true`。
 */
function resident(backend: SimdBackend, view: View) {
    return view.stride === 1 && view.componentStride === view.count && backend.owns(view.data);
}

/**
 * 在不拷贝数据的前提下尝试用 SIMD 后端执行成对运算。
 * 不要仅为执行短小的算术内核而打包多个操作数。
 * @param op 成对运算名称。
 * @param a 第一个输入视图。
 * @param b 第二个输入视图。
 * @param out 接收结果的输出视图。
 * @returns 如果已由 SIMD 执行则返回 `true`，否则返回 `false` 交由其他路径处理。
 */
export function tryPair(op: PairOperation, a: View, b: View, out: View): boolean {
    if (!simd || !canSIMD(op, a.count) ||
        !resident(simd, a) || !resident(simd, b) || !resident(simd, out)) return false;
    const active = simd;
    measureCPU(op, 'simd', a.count, () => active.pair(op, a, b, out));
    return true;
}

/**
 * 判断视图是否为紧密排列的 Float32 AoS 数据，可直接交给 GPU 内核。
 * @param v 待检查的视图。
 * @returns 数据为 Float32Array 且记录与分量均连续时返回 `true`。
 */
function packed32(v: View) {
    return v.data instanceof Float32Array && v.stride === v.width && v.componentStride === 1;
}

/**
 * 截取视图中有效记录覆盖的连续数据子数组，供 GPU 上传或写出。
 * @param view 源视图。
 * @returns 从 `view.offset` 开始、长度为记录数乘以宽度的子数组。
 */
function packedData(view: View) {
    return view.data.subarray(view.offset, view.offset + view.count * view.width);
}

/**
 * 尝试在 WebGPU 上执行成对运算。两个输入均在回读前上传；即使目标与输入部分重叠也无需预先复制。
 * @param op 成对运算名称。
 * @param a 第一个输入视图。
 * @param b 第二个输入视图；单目运算时为 `undefined`。
 * @param out 接收结果的输出视图。
 * @returns 解析为是否已由 GPU 路径执行的 Promise；条件不满足时解析为 `false`。
 */
export async function tryPairGPU(op: PairOperation, a: View, b: View | undefined, out: View): Promise<boolean> {
    if (!canGPU(op, a.count) ||
        !packed32(a) || (b && !packed32(b)) || !packed32(out)) return false;
    const { recordVector } = await import('./webgpu.js');
    return runGPU(op, a.count, b ? [packedData(a), packedData(b)] : [packedData(a)], packedData(out),
        (rec, [first, second], dst) => recordVector(rec, op, first, second, dst, a.count, a.width));
}

/**
 * 公开的 Vector2/3/4 批量方法共享的内部分派入口，按条件选择 WebGPU 或 CPU 路径。
 * @param width 向量维度，2、3 或 4。
 * @param input 输入向量缓冲区或浮点数组。
 * @param matrix 行主序 4×4 变换矩阵。
 * @param output 接收结果的输出缓冲区或浮点数组。
 * @param async 是否允许走异步 WebGPU 路径。
 * @returns 同步路径返回 `undefined`；异步 GPU 路径返回在完成后兑现的 Promise。
 */
export function transformBatch(width: Width, input: Input, matrix: Matrix, output: Input, async: boolean): void | Promise<void> {
    const src = view(width, input), dst = view(width, output);
    if (src.count !== dst.count) throw new RangeError('向量数量必须一致。');
    if (src.data.BYTES_PER_ELEMENT !== dst.data.BYTES_PER_ELEMENT) throw new TypeError('向量精度必须一致。');
    const m = matrix.values;
    if (!(m instanceof Float32Array) || m.length !== 16) throw new TypeError('期望 Matrix 类型的值。');
    if (!src.count) return;
    const source = safeSource(src, dst);
    if (async && canGPU('transform', src.count) && packed32(src) && packed32(dst)) {
        const snapshot = m.slice();
        return import('./webgpu.js').then(async ({ recordVector }) => {
            const ok = await runGPU('transform', src.count, [packedData(source)], packedData(dst),
                (rec, [input], out) => recordVector(rec, 'transform', input, undefined, out, src.count, width, snapshot));
            if (!ok) onCPU(source, snapshot, dst);
        });
    }
    onCPU(source, m, dst);
}
