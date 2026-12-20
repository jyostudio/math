/** XR 数学仅描述位姿、坐标、相机和数据变换，不提供会话、传感器、合成器或跟踪运行时。 */
export * from './xr/tracking.js';
export * from './xr/view.js';
export * from './xr/camera.js';
export * from './xr/depth.js';
export * from './xr/interaction.js';
export * from './compute/xr-async.js';
export * from './compute/optics.js';
export { StereoFrustum, StereoCulling, MultiViewCulling, EyeVisibility,
    type FrustumSource, type BoxBounds, type SphereBounds, type VisibilityBuffer } from './compute/culling.js';
export type { XRGPUDepthMap } from './compute/xr-gpu.js';
export * from './compute/pose.js';
