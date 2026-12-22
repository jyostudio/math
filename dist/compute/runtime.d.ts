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
/** 全局性能分析器：按需开启统计，按运算与实际执行后端聚合调用数据。 */
export declare const profiler: {
    /** 开启性能统计。 */
    enable(): void;
    /** 关闭性能统计。 */
    disable(): void;
    /**
     * 获取当前是否已开启性能统计。
     * @returns 已开启时为 `true`，否则为 `false`。
     */
    readonly enabled: boolean;
    /** 清空已累计的统计数据。 */
    reset(): void;
    /**
     * 获取当前统计快照，按运算和实际执行后端聚合。
     * @returns 统计记录副本组成的数组，修改副本不会影响内部统计数据。
     */
    getStats(): OperationStats[];
};
/**
 * 内置的各运算默认调度阈值只读快照（按运算或运算组分组）。
 * 未列出的运算回退到全局阈值或内置兜底值；修改返回值不会影响运行时配置。
 */
export declare const defaultThresholds: Readonly<Record<string, Readonly<OperationThresholds>>>;
/** 运行时使用的计算选项、后端模式和全局调度阈值。 */
type Config = ComputeOptions & {
    /** 强制指定后端，`'auto'` 或省略时按阈值自动选择。 */
    backend?: ComputeBackend | 'auto';
    /** 全局 SIMD 调度阈值（记录数）。 */
    simdThreshold?: number;
    /** 全局 WebGPU 调度阈值（记录数）。 */
    gpuThreshold?: number;
};
/**
 * 校验计算选项中的阈值与内存上限配置。
 * @param options 待校验的计算配置。
 */
export declare function validateOptions(options: Config): void;
/**
 * 绑定新的计算配置、SIMD 后端与 GPU 上下文，并清空调优采样。
 * @param options 计算配置与阈值设置。
 * @param wasm 可选的 SIMD 后端实例。
 * @param context 可选的 GPU 计算上下文。
 */
export declare function bindCompute(options: Config, wasm?: SimdBackend, context?: GPUComputeContext): void;
/**
 * 释放与给定上下文匹配的 GPU 上下文绑定。
 * @param context 待解除绑定的 GPU 计算上下文。
 */
export declare function dropGPU(context: GPUComputeContext): void;
/**
 * 判断指定运算与记录数当前是否可使用 GPU 后端。
 * @param operation 运算名称。
 * @param elements 本次运算的记录数。
 * @returns 已绑定 GPU 且阈值与调优判定允许时为 `true`。
 */
export declare function canGPU(operation: string, elements: number): boolean;
/**
 * 判断指定运算与记录数当前是否可使用 SIMD 后端。
 * @param operation 运算名称。
 * @param elements 本次运算的记录数。
 * @returns 已绑定 SIMD 后端且阈值与调优判定允许时为 `true`。
 */
export declare function canSIMD(operation: string, elements: number): boolean;
/**
 * 输出当前调优采样报告。仅输出已有采样的记录数区间，单位为每条记录的毫秒数。
 * @returns 每项包含 `key`（分桶键）以及 `js`、`simd`、`webgpu`（对应后端每条记录的中位耗时，毫秒；无样本时为 `undefined`）。
 */
export declare function tuningReport(): {
    key: string;
    js: number | undefined;
    simd: number | undefined;
    webgpu: number | undefined;
}[];
/**
 * 在 JS 后端上执行并计时一次运算。
 * @param operation 运算名称。
 * @param elements 处理的记录数。
 * @param fn 实际执行的运算函数。
 * @returns `fn` 的返回值。
 */
export declare function measureJS<T>(operation: string, elements: number, fn: () => T): T;
/**
 * 在 JS 后端上异步执行并计时一次运算；用于分块让出事件循环的 CPU 异步路径。
 * @param operation 运算名称。
 * @param elements 处理的记录数。
 * @param fn 返回待等待结果的异步运算函数。
 * @returns 解析为 `fn` 返回值的 Promise。
 */
export declare function measureJSAsync<T>(operation: string, elements: number, fn: () => Promise<T>): Promise<T>;
/**
 * 在 CPU 后端（JS 或 SIMD）上执行并计时一次运算；未开启分析与调优时不额外计时。
 * @param operation 运算名称。
 * @param backend 实际 CPU 后端。
 * @param elements 处理的记录数。
 * @param fn 实际执行的运算函数。
 * @returns `fn` 的返回值。
 */
export declare function measureCPU<T>(operation: string, backend: 'js' | 'simd', elements: number, fn: () => T): T;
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
export declare function trySIMD(operation: string, elements: number, kernel: string, inputs: readonly ArrayBufferView[], outputs: readonly ArrayBufferView[], args: readonly number[]): boolean;
/**
 * 在满足阈值与可用性时通过 GPU 上下文异步执行一次运算。
 * @param operation 运算名称。
 * @param elements 处理的记录数。
 * @param inputs 只读输入缓冲区列表。
 * @param output 可写输出缓冲区。
 * @param encode 向 GPU 记录器编码计算管线的回调。
 * @returns 解析为是否成功在 GPU 上完成；未启用、未达阈值或上下文失效时回退为 `false`。
 */
export declare function runGPU(operation: string, elements: number, inputs: readonly ArrayBufferView[], output: ArrayBufferView, encode: (rec: GPURecorder, inputs: GPUBuffer[], out: GPUBuffer) => void): Promise<boolean>;
export {};
