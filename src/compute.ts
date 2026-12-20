/** 批量计算入口。仅在显式初始化或发起相应的异步操作时加载计算着色器。 */
export * from './backends.js';
export * from './compute/xr-depth.js';
export * from './compute/xr-async.js';
export * from './compute/optics.js';
export { StereoFrustum, StereoCulling, MultiViewCulling, EyeVisibility,
    type FrustumSource, type BoxBounds, type SphereBounds, type VisibilityBuffer } from './compute/culling.js';
export * from './compute/skinning.js';
export * from './compute/pose.js';
export * from './compute/collision.js';
export { NoiseBatch, type NoiseBatchOptions, type NoisePointOptions } from './compute/noise.js';
export * from './compute/color.js';
export * from './compute/packing.js';
export * from './compute/splines.js';
export * from './compute/spatial.js';
export type { XRGPUDepthMap } from './compute/xr-gpu.js';
export type { CollisionBroadcast } from './compute/collision-gpu.js';
