export { ComputeContext, type Backend, type ComputeContextOptions } from './internal/compute-context.js';
export { Batch, type VectorBuffer } from './batch-operations.js';
export type { PairOperation } from './internal/batch-types.js';
export { GPUComputeContext, type GPUCommandBatch, type GPUKernel, type GPURecorder } from './compute/gpu.js';
export type { ComputeDevice, ComputeCommandBatch, GPUOperations } from './compute/device.js';
export type { ComputeBackend, ComputeOptions, OperationStats, OperationThresholds } from './compute/runtime.js';
