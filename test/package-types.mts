import List from '@jyostudio/list';
import { MathHelper, Range } from '@jyostudio/math/core';
import { Matrix4x4, Transform3D, Vector3Double } from '@jyostudio/math/algebra';
import { Ray, type BoundingVolume } from '@jyostudio/math/primitives';
import { Circle } from '@jyostudio/math/primitives/2d';
import { Triangle3 } from '@jyostudio/math/primitives/3d';
import { Intersection, RaycastHit } from '@jyostudio/math/collision';
import { BVH } from '@jyostudio/math/spatial';
import { Viewport, Projection, Color } from '@jyostudio/math/graphics';
import { Curve, DualQuaternion } from '@jyostudio/math/animation';
import { Noise, Random } from '@jyostudio/math/procedural';
import { PackedNormal, type NumericBuffer } from '@jyostudio/math/memory';
import { ComputeContext, type Backend, type ComputeContextOptions } from '@jyostudio/math/backends';
import { BoundingBox, ContainmentType, Matrix, Vector2, Vector3 } from '../dist/index.js';
import { Batch, Vector2Buffer, Vector3Buffer, Vector4Buffer, QuaternionBuffer, Vector4 } from '../dist/index.js';

const points = new (List.T(Vector3))([Vector3.one]);
const result: Vector3 = Vector3.add(Vector3.zero, Vector3.one);
const written: void = Vector3.multiply(result, 2, result);
const scaled: Vector3 = Vector3.multiply(result, Vector3.one);
const matrix: Matrix = Matrix.createRotationY(1);
Vector3.transform(points, matrix, points);
const state: ContainmentType = BoundingBox.createFromPoints(points).contains(result);
const value: 1 = ContainmentType.contains.valueOf();
const options: ComputeContextOptions = { backend: 'auto', webgpu: false };
const initialized: Promise<Backend> = ComputeContext.initialize(options);
const volume: BoundingVolume = new BoundingBox();
const ray = Ray.fromScreenPoint(new Vector2(1), new Viewport(0, 0, 2, 2), Matrix4x4.identity,
    Projection.createPerspective({ near: .1, far: Infinity, aspectRatio: 1, fieldOfView: Math.PI / 3 }));
const hit: RaycastHit | null = Intersection.rayTriangle(ray, new Triangle3(Vector3.zero, Vector3.unitX, Vector3.unitY));
const tree = new BVH<string>();
tree.insert('character', volume);
const sample: (t: number) => number = new Curve().createSampler();
const mask: number = PackedNormal.pack(Vector3.unitZ);
const meshHeight: number = Noise.perlin2(1, new Random(42).next());

// @ts-expect-error 带输出参数的重载会写入 result 并返回 void。
const invalid: Vector3 = Vector3.add(result, result, result);
// @ts-expect-error 列表的元素类型不可互换。
BoundingBox.createFromPoints(new List(Vector2));

const data = new Vector3Buffer(ComputeContext.allocate(12, 'float64'), { layout: 'soa' });
const numericBuffer: NumericBuffer<3> = data;
const same: Vector3Buffer = Vector3.transformBatch(data, matrix, data);
Vector3.transform(data, matrix, same);
const pending: Promise<Float64Array> = Vector3.transformBatchAsync(data, matrix, new Float64Array(12));
Batch.cross(data, same, data);
// @ts-expect-error 三维运算不能使用二维输入。
Vector3.transformBatch(new Vector2Buffer(4), matrix, data);
// @ts-expect-error 四元数缓冲区不是齐次坐标缓冲区。
Vector4.transformBatch(new QuaternionBuffer(4), matrix, new Vector4Buffer(4));

import { EyeView, XRStereoView, type XRPose, type XRViewLike, readXRFrame, poseFromXR } from '@jyostudio/math/xr';
import { CameraIntrinsics } from '@jyostudio/math/xr/camera';
import { depthToPointCloud, projectionFromIntrinsics } from '@jyostudio/math/xr/depth';
import { XRSpaceAlignment } from '@jyostudio/math/xr/tracking';
import { pinch, sampleXRHand } from '@jyostudio/math/xr/interaction';
import { projectionFromXRFov } from '@jyostudio/math/xr/view';
const camera = new CameraIntrinsics(400, 400, 320, 240, 640, 480);
const origin: XRPose = poseFromXR({ matrix: Matrix.identity.values }, 0);
const lens = projectionFromIntrinsics(camera, .1, 100);
const viewport = new Viewport(0, 0, 640, 480);
const stereo = XRStereoView.fromHead(origin, .064, lens, lens, viewport, viewport);
const xrCloud = depthToPointCloud(stereo.left, { kind: 'range', data: [1], width: 1, height: 1 });
const frameViews: EyeView[] | null = readXRFrame({
    /**
     * 模拟不提供视口姿态的 XR 帧。
     * @returns null，表示当前参考空间没有可用的视口姿态。
     */
    getViewerPose: () => null
}, {});
const aligned: XRPose = XRSpaceAlignment.fromAnchor(origin, origin).toWorld(origin);
const strength = pinch(sampleXRHand({ 'thumb-tip': origin }));
// @ts-expect-error 纹理深度必须与米制深度区分。
depthToPointCloud(stereo.left, { data: [1], width: 1, height: 1 });

// 用浏览器的 WebXR 类型验证结构兼容性；库自身不依赖 WebXR 全局类型。
import { readXRPose, readXRHand, depthMapFromXR } from '@jyostudio/math/xr';
declare const xrFrame: XRFrame, reference: XRReferenceSpace, layer: XRWebGLLayer;
declare const hand: XRHand, xrSpace: XRSpace, joint: XRJointPose, sensor: XRCPUDepthInformation;
const viewer = xrFrame.getViewerPose(reference);
if (viewer) {
    XRStereoView.fromWebXR(viewer, layer);
    EyeView.fromWebXR(viewer.views[0], layer.getViewport(viewer.views[0]));
    poseFromXR(viewer, xrFrame.predictedDisplayTime);
}
readXRFrame(xrFrame, reference, layer);
readXRPose(xrFrame, xrSpace, reference, xrFrame.predictedDisplayTime);
readXRHand(hand, xrFrame, reference, 'left');
sampleXRHand({ wrist: joint });
depthMapFromXR(sensor, 'float32', 'axial');

// 批量计算子路径、内部声明及浏览器入口的导入检查（不依赖修改 package.json）。
import * as compute from '@jyostudio/math/compute';
import { checkStorage } from '@jyostudio/math/compute/gpu';
import { XRDepthProcessor } from '@jyostudio/math/compute/xr-depth';
import { NoiseBatch as ComputeNoiseBatch, noiseOptions, type NoiseBatchOptions } from '@jyostudio/math/compute/noise';
import { SplineBatch as ComputeSplineBatch, CompiledSpline as ComputeCompiledSpline } from '@jyostudio/math/compute/splines';
import { SplinePath2, type SplineCurve, type CompiledSpline as AnimationCompiledSpline } from '@jyostudio/math/animation';
import * as browser from '@jyostudio/math/browser';
const browserVector: Vector3 = browser.Vector3.zero;
const browserSampler: (t: number) => number = new browser.Curve().createSampler();
const browserBackend: string = browser.ComputeContext.backend;
const computeBackend: string = compute.ComputeContext.backend;
const computeThresholds: Readonly<Record<string, Readonly<{ simd?: number; webgpu?: number }>>> = compute.ComputeContext.defaultThresholds;
const storageCheck: typeof checkStorage = checkStorage;
declare const depthProcessor: XRDepthProcessor;
const processorClass: typeof XRDepthProcessor = depthProcessor.constructor as typeof XRDepthProcessor;
declare const noisePoints: Float32Array;
const noiseSettings: NoiseBatchOptions = { mode: 'ridged', octaves: 4, seed: 1 };
const resolvedNoise: ReturnType<typeof noiseOptions> = noiseOptions(noiseSettings, 'perlin');
const simplex2: Promise<Float32Array> = ComputeNoiseBatch.simplex2Async(noisePoints, undefined, 1);
const simplex3: Promise<Float32Array> = ComputeNoiseBatch.simplex3Async(noisePoints);
const simplex4: Promise<Float32Array> = ComputeNoiseBatch.simplex4Async(noisePoints);
const worley2: Promise<Float32Array> = ComputeNoiseBatch.worley2Async(noisePoints);
const worley3: Promise<Float32Array> = ComputeNoiseBatch.worley3Async(noisePoints);
const ridged: Promise<Float32Array> = ComputeNoiseBatch.ridgedAsync(noisePoints, undefined, { dimension: 2 });
const turbulence: Promise<Float32Array> = ComputeNoiseBatch.turbulenceAsync(noisePoints, undefined, { dimension: 3 });
const warp: Promise<Float32Array> = ComputeNoiseBatch.domainWarpAsync(noisePoints, undefined, { dimension: 2, strength: .5, seed: 1 });
const curl: Promise<Float32Array> = ComputeNoiseBatch.curlNoiseAsync(noisePoints, undefined, { dimension: 3, seed: 1 });
const noiseGrid: Promise<Float32Array> = ComputeNoiseBatch.generateTexture2DAsync(2, 2, noiseSettings);
declare const curveSnapshot: ComputeCompiledSpline;
const splineValues: Float64Array | Float32Array = ComputeSplineBatch.evaluate(curveSnapshot, new Float64Array([0]));
declare const customSegment: SplineCurve<Vector2>;
const customCompiled: AnimationCompiledSpline<Vector2> = new SplinePath2().add(customSegment).compile();
declare const depthMap: import('@jyostudio/math/xr/depth').XRDepthMap;
const reprojected: Promise<Float32Array> = compute.reprojectXRDepthMapAsync(stereo.left, stereo.left, depthMap);
const occlusion: Promise<Uint32Array> = compute.xrOcclusionTestAsync(stereo.left, noisePoints, new Float32Array(1));
import * as computeCollision from '@jyostudio/math/compute/collision';
import * as computeColor from '@jyostudio/math/compute/color';
import * as computeCulling from '@jyostudio/math/compute/culling';
import * as computeOptics from '@jyostudio/math/compute/optics';
import * as computePacking from '@jyostudio/math/compute/packing';
import * as computePose from '@jyostudio/math/compute/pose';
import * as computeSkinning from '@jyostudio/math/compute/skinning';
import * as computeSpatial from '@jyostudio/math/compute/spatial';
import { depthToPointCloudAsync, projectXRPointCloudAsync } from '@jyostudio/math/compute/xr-async';
const computeSubpaths = [computeCollision, computeColor, computeCulling, computeOptics, computePacking,
    computePose, computeSkinning, computeSpatial];
const asyncDepth: Promise<Float32Array | Float64Array> = depthToPointCloudAsync(stereo.left, depthMap);
const asyncProjection: Promise<Float32Array> = projectXRPointCloudAsync(stereo.left, noisePoints);
