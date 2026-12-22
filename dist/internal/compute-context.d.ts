/// <reference types="@webgpu/types" preserve="true" />
import { type NumericBuffer } from '../buffers.js';
import { type NumericArray, type PairOperation, type Precision, type View } from './batch-types.js';
import type { Matrix } from '../matrix.js';
import type { ComputeDevice } from '../compute/device.js';
import { type ComputeOptions, type OperationThresholds } from '../compute/runtime.js';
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
/** 管理批量计算使用的后端、内存和性能统计。未调用 `initialize()` 时使用 JavaScript。 */
export declare class ComputeContext {
    /** 仅用于禁止外部实例化；通过静态属性与静态方法使用共享加速上下文。 */
    private constructor();
    /**
     * 获取当前可用的最高级别后端，不一定是某次具体调用实际使用的后端。
     * @returns 当前后端名称：`webgpu`、`simd` 或 `js`。
     */
    static get backend(): Backend;
    /**
     * 驻留 WebGPU 的运算接口，未初始化或设备丢失时为 undefined。所有缓冲区须来自同一设备，
     * 具有 STORAGE 用途且未映射，从字节 0 起紧密排列 f32 记录。除 transform 外，输出不能与输入共用。
     * 调用仅向设备队列提交工作，不回读、不回退 CPU；调用方负责同步、回读及释放自己的缓冲区。
     * @returns 当前设备上的 GPU 运算接口，不可用时返回 `undefined`。
     */
    static get gpu(): ComputeDevice | undefined;
    /**
     * 查询 SIMD 后端当前是否已启用。
     * @returns 已初始化并启用 SIMD 时返回 `true`，否则返回 `false`。
     */
    static get simdEnabled(): boolean;
    /**
     * 按运算和后端聚合的墙钟耗时、传输字节数与回退次数；默认关闭。
     * @returns 当前上下文的性能分析器对象。
     */
    static get profiler(): {
        enable(): void;
        disable(): void;
        readonly enabled: boolean;
        reset(): void;
        getStats(): import("../backends.js").OperationStats[];
    };
    /**
     * 内置的各运算默认调度阈值只读快照；未列出的运算回退到全局阈值或内置兜底值。
     * 没有 WebGPU 内核的运算（如 `spline`）不会声明 `webgpu` 阈值。
     * @returns 按运算或运算组索引的只读阈值表。
     */
    static get defaultThresholds(): Readonly<Record<string, Readonly<OperationThresholds>>>;
    /**
     * 读取当前上下文的自适应采样结果。
     * @returns 各运算的自适应耗时估计，每个值为毫秒/条。
     */
    static getTuningReport(): {
        key: string;
        js: number | undefined;
        simd: number | undefined;
        webgpu: number | undefined;
    }[];
    /**
     * 不申请设备，报告已启用的后端及池化内存的当前用量。
     * @returns 包含后端启用状态、Wasm 容量与用量、GPU 已用字节数及当前精度的信息对象。
     */
    static get capabilities(): {
        /** SIMD 后端是否已启用。 */
        simd: boolean;
        /** WebGPU 后端是否已启用且设备可用。 */
        webgpu: boolean;
        /** Wasm 内存池的总字节容量。 */
        wasmBytes: number;
        /** Wasm 内存池当前已使用的字节数。 */
        wasmUsed: number;
        /** WebGPU 上下文当前已使用的内存字节数。 */
        gpuUsed: number;
        /** 当前上下文默认分配精度。 */
        precision: Precision;
    };
    /**
     * 初始化或重新配置加速后端。后发起的请求获胜：较早的异步初始化完成时会被丢弃。
     * 可选加速器获取失败时不会抛错，CPU 路径保持可用。
     * @param options 初始化选项，包括后端模式、精度、内存预算与 WebGPU 开关；默认为空对象。
     * @returns 解析为最终生效的最高可用后端的 Promise。
     */
    static initialize(options?: ComputeContextOptions): Promise<Backend>;
    /**
     * 按指定长度分配元素数组；有可用 SIMD 后端时从 Wasm 内存池分配，否则使用普通类型化数组。
     * @param length 要分配的元素个数，必须是非负安全整数。
     * @param format 元素精度，默认沿用当前上下文精度（初始为 `float32`）。
     * @returns 新分配的可写数值数组。
     */
    static allocate(length: number, format?: Precision): NumericArray;
    /**
     * 归还本上下文分配的 Wasm 视图。归还后不得再使用原数组及其所有子视图。
     * @param data 先前由本上下文分配得到的数值数组。
     * @returns 确实归还了内存池中的数组时返回 `true`，否则返回 `false`。
     */
    static release(data: NumericArray): boolean;
    /**
     * 释放当前上下文持有的 GPU 与 Wasm 资源，重置精度和后端状态。
     */
    static dispose(): void;
}
/** 批量向量运算支持的维度（每条记录的分量数）。 */
type Width = 2 | 3 | 4;
/** 批量向量变换接受的输入类型：已有数值缓冲区或底层数值数组。 */
type Input = NumericBuffer | NumericArray;
/**
 * 在不拷贝数据的前提下尝试用 SIMD 后端执行成对运算。
 * 不要仅为执行短小的算术内核而打包多个操作数。
 * @param op 成对运算名称。
 * @param a 第一个输入视图。
 * @param b 第二个输入视图。
 * @param out 接收结果的输出视图。
 * @returns 如果已由 SIMD 执行则返回 `true`，否则返回 `false` 交由其他路径处理。
 */
export declare function tryPair(op: PairOperation, a: View, b: View, out: View): boolean;
/**
 * 尝试在 WebGPU 上执行成对运算。两个输入均在回读前上传；即使目标与输入部分重叠也无需预先复制。
 * @param op 成对运算名称。
 * @param a 第一个输入视图。
 * @param b 第二个输入视图；单目运算时为 `undefined`。
 * @param out 接收结果的输出视图。
 * @returns 解析为是否已由 GPU 路径执行的 Promise；条件不满足时解析为 `false`。
 */
export declare function tryPairGPU(op: PairOperation, a: View, b: View | undefined, out: View): Promise<boolean>;
/**
 * 公开的 Vector2/3/4 批量方法共享的内部分派入口，按条件选择 WebGPU 或 CPU 路径。
 * @param width 向量维度，2、3 或 4。
 * @param input 输入向量缓冲区或浮点数组。
 * @param matrix 行主序 4×4 变换矩阵。
 * @param output 接收结果的输出缓冲区或浮点数组。
 * @param async 是否允许走异步 WebGPU 路径。
 * @returns 同步路径返回 `undefined`；异步 GPU 路径返回在完成后兑现的 Promise。
 */
export declare function transformBatch(width: Width, input: Input, matrix: Matrix, output: Input, async: boolean): void | Promise<void>;
export {};
