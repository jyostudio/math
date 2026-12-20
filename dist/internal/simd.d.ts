import type { SimdBackend } from './batch-types.js';
/**
 * 创建基于内嵌 Wasm 模块的 SIMD 后端，并从给定字节预算中划出内存池。
 * @param budget Wasm 内存预算（字节），默认 64 MiB；内部按 65536 字节页向下取整。
 * @returns 解析为已初始化的 SIMD 后端对象的 Promise。
 */
export declare function createSimd(budget?: number): Promise<SimdBackend>;
