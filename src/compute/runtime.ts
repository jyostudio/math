import type { SimdBackend } from '../internal/batch-types.js';
import type { GPUComputeContext, GPURecorder } from './gpu.js';

/** 计算后端标识：纯 JS、SIMD 或 WebGPU。 */
export type ComputeBackend = 'js' | 'simd' | 'webgpu';
/** 调度阈值以记录数计。每个运算可单独覆盖全局设置。 */
export interface OperationThresholds {
    /** 启用 SIMD 所需的最小记录数。 */
    simd?: number;
    /** 启用 WebGPU 所需的最小记录数。 */
    webgpu?: number;
}
/** 计算子系统的全局选项。 */
export interface ComputeOptions {
    /** 仅在 auto 模式下按实际调用采样，不在启动阶段制造 GPU 负载。 */
    autoTune?: boolean;
    /** 按运算名覆盖的调度阈值表。 */
    thresholds?: Readonly<Record<string, OperationThresholds>>;
    /** 上限单位为字节。Wasm 包括内部暂存区，GPU 不计入调用方自行创建的资源。 */
    memory?: {
        /** Wasm 内存上限（字节），省略时不限制。 */
        wasm?: number;
        /** GPU 内存上限（字节），省略时不限制。 */
        gpu?: number;
    };
}

/** 单个运算在某个后端上的累计执行统计。 */
export interface OperationStats {
    /** 运算名称。 */
    operation: string;
    /** 实际执行的计算后端。 */
    backend: ComputeBackend;
    /** 成功执行的调用次数，不含回退。 */
    calls: number;
    /** 累计处理的记录数。 */
    elements: number;
    /** 墙钟总时间（毫秒），异步路径包含排队和上传下载。 */
    executionTime: number;
    /** 仅统计可独立计时的 CPU 内存复制；GPU 端时间不可拆分时为 null。 */
    transferTime: number | null;
    /** 累计传输的字节数。 */
    transferBytes: number;
    /** 回退到较低级后端的次数。 */
    fallbackCount: number;
}

const stats = new Map<string, OperationStats>();
let profiling = false;
/** 全局性能分析器：按需开启统计，按运算与实际执行后端聚合调用数据。 */
export const profiler = {
    /** 开启性能统计。 */
    enable(): void { profiling = true; },
    /** 关闭性能统计。 */
    disable(): void { profiling = false; },
    /**
     * 获取当前是否已开启性能统计。
     * @returns 已开启时为 `true`，否则为 `false`。
     */
    get enabled() { return profiling; },
    /** 清空已累计的统计数据。 */
    reset(): void { stats.clear(); },
    /**
     * 获取当前统计快照，按运算和实际执行后端聚合。
     * @returns 统计记录副本组成的数组，修改副本不会影响内部统计数据。
     */
    getStats(): OperationStats[] { return Array.from(stats.values(), entry => ({ ...entry })); }
};

const defaults: Record<string, OperationThresholds> = {
    depthToPointCloud: { simd: 256, webgpu: 131072 },
    projectXRPointCloud: { webgpu: 131072 },
    reprojectXRDepthMap: { webgpu: 131072 },
    'xr.occlusionTest': { webgpu: 65536 },
    'xr.transformUVBatch': { simd: 256, webgpu: 65536 },
    camera: { simd: 256, webgpu: 65536 },
    skinning: { simd: 256, webgpu: 32768 },
    noise: { webgpu: 16384 },
    collision: { simd: 128, webgpu: 65536 },
    culling: { simd: 128, webgpu: 65536 },
    spatial: { simd: 256, webgpu: 131072 },
    color: { simd: 256, webgpu: 131072 },
    packing: { simd: 256, webgpu: 131072 },
    // SplineBatch 只有 JS/SIMD 内核，不存在 WebGPU 路径，因此不配置 webgpu 阈值。
    spline: { simd: 128 }
};

/**
 * 内置的各运算默认调度阈值只读快照（按运算或运算组分组）。
 * 未列出的运算回退到全局阈值或内置兜底值；修改返回值不会影响运行时配置。
 */
export const defaultThresholds: Readonly<Record<string, Readonly<OperationThresholds>>> = Object.freeze(
    Object.fromEntries(Object.entries(defaults).map(([operation, thresholds]) => [operation, Object.freeze({ ...thresholds })])));

/** 运行时使用的计算选项、后端模式和全局调度阈值。 */
type Config = ComputeOptions & {
    /** 强制指定后端，`'auto'` 或省略时按阈值自动选择。 */
    backend?: ComputeBackend | 'auto';
    /** 全局 SIMD 调度阈值（记录数）。 */
    simdThreshold?: number;
    /** 全局 WebGPU 调度阈值（记录数）。 */
    gpuThreshold?: number;
};
let config: Config = {};
let simd: SimdBackend | undefined;
let gpu: GPUComputeContext | undefined;
let epoch = 0;
/** 按后端分组保存的每条记录耗时样本（毫秒）。 */
type Times = Partial<Record<ComputeBackend, number[]>>;
const timings = new Map<string, Times>();

/**
 * 校验调度阈值是否为非负安全整数，`undefined` 视为未设置。
 * @param value 待校验的阈值。
 */
function checkThreshold(value: number | undefined) {
    if (value !== undefined && (!Number.isSafeInteger(value) || value < 0)) throw new RangeError('阈值须为非负安全整数。');
}

/**
 * 校验计算选项中的阈值与内存上限配置。
 * @param options 待校验的计算配置。
 */
export function validateOptions(options: Config) {
    checkThreshold(options.simdThreshold);
    checkThreshold(options.gpuThreshold);
    for (const entry of Object.values(options.thresholds ?? {})) {
        checkThreshold(entry.simd);
        checkThreshold(entry.webgpu);
    }
    for (const bytes of Object.values(options.memory ?? {})) checkThreshold(bytes);
    if ((options.memory?.wasm ?? 0) > 2 ** 31) throw new RangeError('Wasm 内存上限为 2 GiB。');
}

/**
 * 绑定新的计算配置、SIMD 后端与 GPU 上下文，并清空调优采样。
 * @param options 计算配置与阈值设置。
 * @param wasm 可选的 SIMD 后端实例。
 * @param context 可选的 GPU 计算上下文。
 */
export function bindCompute(options: Config, wasm?: SimdBackend, context?: GPUComputeContext): void {
    epoch++;
    config = { ...options, thresholds: Object.fromEntries(Object.entries(options.thresholds ?? {}).map(([k,v]) => [k, { ...v }])) };
    simd = wasm;
    gpu = context;
    timings.clear();
}

/**
 * 释放与给定上下文匹配的 GPU 上下文绑定。
 * @param context 待解除绑定的 GPU 计算上下文。
 */
export function dropGPU(context: GPUComputeContext): void { if (gpu === context) gpu = undefined; }

/**
 * 解析指定运算在指定后端上的调度阈值。
 * @param operation 运算名称，支持按完整名称或前缀分组查表。
 * @param backend 目标加速后端。
 * @returns 生效的记录数阈值，依次回退到全局配置、默认表与内置兜底值。
 */
function limit(operation: string, backend: 'simd' | 'webgpu'): number {
    const group = operation.split(/[.-]/, 1)[0];
    const explicit = config.thresholds?.[operation]?.[backend] ?? config.thresholds?.[group]?.[backend];
    return explicit ?? (backend === 'simd' ? config.simdThreshold : config.gpuThreshold) ??
        defaults[operation]?.[backend] ?? defaults[group]?.[backend] ?? (backend === 'simd' ? 64 : 524288);
}

/**
 * 判断当前是否处于自动调优模式。
 * @returns 启用 `autoTune` 且未强制指定非 auto 后端时为 `true`。
 */
function tuning() { return config.autoTune && (!config.backend || config.backend === 'auto'); }
/**
 * 计算调优采样桶的键名，按记录数的二进制数量级分桶。
 * @param operation 运算名称。
 * @param elements 本次运算的记录数。
 * @returns 形如 `运算名:指数` 的分桶键。
 */
function bucket(operation: string, elements: number) { return `${operation}:${Math.floor(Math.log2(Math.max(1, elements)))}`; }
/**
 * 求数值样本数组的中位数（上中位数）。
 * @param a 数值样本数组，不会被修改。
 * @returns 排序后的中位数。
 */
function median(a: number[]) { const sorted = a.slice().sort((a,b) => a-b); return sorted[sorted.length >> 1]; }

/**
 * 从真实调用的最近样本中选择较快路径。先采集基线，再采集可用的加速路径。
 * @param operation 运算名称。
 * @param n 本次运算的记录数。
 * @param backend 候选加速后端。
 * @returns 是否应使用该加速后端。
 */
function prefer(operation: string, n: number, backend: 'simd' | 'webgpu'): boolean {
    if (n < 1) return false;
    if (config.backend === backend) return true;
    const threshold = limit(operation, backend);
    if (!tuning()) return n >= threshold;
    if (n < threshold) return false;
    const times = timings.get(bucket(operation, n));
    if (!times?.js || times.js.length < 3) return false;
    const samples = times[backend];
    if (!samples || samples.length < 3) return true;
    const baseline = backend === 'webgpu' && times.simd?.length ? Math.min(median(times.js), median(times.simd)) : median(times.js);
    return median(samples) <= baseline * .97;
}

/**
 * 判断指定运算与记录数当前是否可使用 GPU 后端。
 * @param operation 运算名称。
 * @param elements 本次运算的记录数。
 * @returns 已绑定 GPU 且阈值与调优判定允许时为 `true`。
 */
export function canGPU(operation: string, elements: number): boolean {
    return !!gpu && prefer(operation, elements, 'webgpu');
}
/**
 * 判断指定运算与记录数当前是否可使用 SIMD 后端。
 * @param operation 运算名称。
 * @param elements 本次运算的记录数。
 * @returns 已绑定 SIMD 后端且阈值与调优判定允许时为 `true`。
 */
export function canSIMD(operation: string, elements: number): boolean {
    return !!simd && prefer(operation, elements, 'simd');
}

/**
 * 输出当前调优采样报告。仅输出已有采样的记录数区间，单位为每条记录的毫秒数。
 * @returns 每项包含 `key`（分桶键）以及 `js`、`simd`、`webgpu`（对应后端每条记录的中位耗时，毫秒；无样本时为 `undefined`）。
 */
export function tuningReport() {
    return Array.from(timings, ([key, values]) => ({ key,
        js: values.js?.length ? median(values.js) : undefined,
        simd: values.simd?.length ? median(values.simd) : undefined,
        webgpu: values.webgpu?.length ? median(values.webgpu) : undefined }));
}

/**
 * 记录一次运算的调优样本与性能统计。
 * @param operation 运算名称。
 * @param backend 实际执行后端。
 * @param elements 处理的记录数。
 * @param ms 墙钟耗时（毫秒）。
 * @param bytes 传输字节数，默认 0。
 * @param transfer 传输耗时（毫秒），默认 0。
 * @param fallback 是否为回退失败记录，默认 `false`；回退只计入 `fallbackCount`。
 */
function record(operation: string, backend: ComputeBackend, elements: number, ms: number, bytes = 0, transfer = 0, fallback = false) {
    if (tuning() && elements && !fallback) {
        const key = bucket(operation, elements), group: Times = timings.get(key) ?? {};
        const values = group[backend] ??= [];
        if (values.length === 9) values.shift();
        values.push(ms / elements);
        timings.set(key, group);
    }
    if (!profiling) return;
    const key = `${operation}:${backend}`;
    const entry = stats.get(key) ?? { operation, backend, calls: 0, elements: 0, executionTime: 0,
        transferBytes: 0, transferTime: backend === 'webgpu' ? null : 0, fallbackCount: 0 };
    if (fallback) entry.fallbackCount++;
    else {
        entry.calls++;
        entry.elements += elements;
        entry.executionTime += ms;
        entry.transferBytes += bytes;
        if (entry.transferTime !== null) entry.transferTime += transfer;
    }
    stats.set(key, entry);
}

/**
 * 在 JS 后端上执行并计时一次运算。
 * @param operation 运算名称。
 * @param elements 处理的记录数。
 * @param fn 实际执行的运算函数。
 * @returns `fn` 的返回值。
 */
export function measureJS<T>(operation: string, elements: number, fn: () => T): T {
    return measureCPU(operation, 'js', elements, fn);
}

/**
 * 在 JS 后端上异步执行并计时一次运算；用于分块让出事件循环的 CPU 异步路径。
 * @param operation 运算名称。
 * @param elements 处理的记录数。
 * @param fn 返回待等待结果的异步运算函数。
 * @returns 解析为 `fn` 返回值的 Promise。
 */
export async function measureJSAsync<T>(operation: string, elements: number, fn: () => Promise<T>): Promise<T> {
    if (!profiling && !tuning()) return fn();
    const time = performance.now();
    const value = await fn();
    record(operation, 'js', elements, performance.now() - time);
    return value;
}

/**
 * 在 CPU 后端（JS 或 SIMD）上执行并计时一次运算；未开启分析与调优时不额外计时。
 * @param operation 运算名称。
 * @param backend 实际 CPU 后端。
 * @param elements 处理的记录数。
 * @param fn 实际执行的运算函数。
 * @returns `fn` 的返回值。
 */
export function measureCPU<T>(operation: string, backend: 'js' | 'simd', elements: number, fn: () => T): T {
    if (!profiling && !tuning()) return fn();
    const time = performance.now();
    const value = fn();
    record(operation, backend, elements, performance.now() - time);
    return value;
}

/**
 * 在满足阈值与可用性时尝试调用 SIMD 内核。
 * @param operation 运算名称。
 * @param elements 处理的记录数。
 * @param kernel SIMD 内核标识。
 * @param inputs 只读输入缓冲区列表。
 * @param outputs 可写输出缓冲区列表。
 * @param args 传递给内核的数值参数列表。
 * @returns 内核成功执行时为 `true`，未启用、未达阈值或执行失败时为 `false`。
 */
export function trySIMD(operation: string, elements: number, kernel: string, inputs: readonly ArrayBufferView[],
    outputs: readonly ArrayBufferView[], args: readonly number[]): boolean {
    if (!simd || !canSIMD(operation, elements)) return false;
    const time = profiling || tuning() ? performance.now() : 0;
    let copied = 0, transfer = 0;
    const ok = simd.invoke(kernel, inputs, outputs, args, profiling ? (n, t) => { copied = n; transfer = t; } : undefined);
    if (profiling || tuning()) record(operation, 'simd', elements, performance.now() - time, copied, transfer, !ok);
    return ok;
}

/**
 * 在满足阈值与可用性时通过 GPU 上下文异步执行一次运算。
 * @param operation 运算名称。
 * @param elements 处理的记录数。
 * @param inputs 只读输入缓冲区列表。
 * @param output 可写输出缓冲区。
 * @param encode 向 GPU 记录器编码计算管线的回调。
 * @returns 解析为是否成功在 GPU 上完成；未启用、未达阈值或上下文失效时回退为 `false`。
 */
export async function runGPU(operation: string, elements: number, inputs: readonly ArrayBufferView[], output: ArrayBufferView,
    encode: (rec: GPURecorder, inputs: GPUBuffer[], out: GPUBuffer) => void): Promise<boolean> {
    if (!gpu || !canGPU(operation, elements)) return false;
    const context = gpu, generation = epoch, timed = profiling || tuning();
    const time = timed ? performance.now() : 0;
    try {
        await context.run(inputs, output, encode);
        if (timed && generation === epoch) record(operation, 'webgpu', elements, performance.now() - time,
            inputs.reduce((n, a) => n + a.byteLength, output.byteLength));
        return true;
    } catch (error) {
        if (context === gpu && !(error instanceof RangeError)) throw error;
        if (profiling) record(operation, 'webgpu', elements, 0, 0, 0, true);
        return false;
    }
}
