# @jyostudio/math

面向游戏引擎的独立 TypeScript 数学库。提供向量、变换、几何查询、空间索引、动画、程序化生成和图形数据布局，支持可选的 Wasm SIMD 与 WebGPU 批量计算。发布格式为 ESM，包含 TypeScript 声明。

## 安装

### 浏览器 (ES Modules)

```html
<script type="importmap">
  {
    "imports": {
      "@jyostudio/math": "https://unpkg.com/@jyostudio/math"
    }
  }
</script>
```

### Node.js

```bash
npm install @jyostudio/math
```

Node.js 22+ 或支持 ES2020 的浏览器。CDN 使用单文件入口，npm 和打包工具还可使用下列子路径；不同子路径共享同一份构造器。

| 子路径（以 `@jyostudio/math/` 开头） | 主要能力 |
| --- | --- |
| `core` | `MathHelper`、`Range`、`Tolerance`、`Predicates`、`Random`、`List` |
| `algebra` | 向量、整数坐标、矩阵、`Quaternion`、`Euler`、`Basis`、TRS、`WorldOrigin` 与双精度类型 |
| `primitives`、`primitives/2d`、`primitives/3d` | 基础图元、圆与多边形、线段、三角形、胶囊、OBB、QuickHull 凸包和网格边界 |
| `collision` | `Intersection`、`RaycastHit`、`Distance`、`ClosestPoint`、`Intersection2D`、`Distance2D`、`ClosestPoint2D`、`SAT`、`GJK`、`EPA`、`Sweep`、闵可夫斯基和 |
| `spatial` | 空间哈希、网格、四叉树、八叉树、BVH、动态 AABB 树、KD 树、Sweep and Prune、Morton 编码 |
| `graphics` | `Projection`、`Viewport`、`BoundingFrustum`、颜色空间、HDR、GPU 格式和布局 |
| `animation` | `Curve`、贝塞尔、Catmull-Rom、Hermite、B 样条、路径、双四元数、蒙皮、IK |
| `procedural` | PCG32、Xoshiro、几何采样、Perlin、Simplex、Worley、分形、域扭曲与旋度噪声 |
| `memory` | `NumericBuffer` 及其具体缓冲区、压缩与布局 |
| `backends` | `ComputeContext`、`Batch` 和 WebGPU 计算接口 |
| `compute` | XR、颜色、碰撞、蒙皮、噪声等批量计算 |
| `xr` | WebXR 位姿、OpenXR 视角、单眼/双眼视图、参考空间、相机标定、点云、深度重投影、手势和注视 |

## 示例

```typescript
import { Vector3, Matrix } from "@jyostudio/math";

// 向量运算
const v1 = new Vector3(1, 2, 3);
const v2 = new Vector3(4, 5, 6);
const v3 = Vector3.add(v1, v2); // Vector3(5, 7, 9)

// 矩阵变换
const position = new Vector3(10, 0, 0);
const matrix = Matrix.createRotationY(Math.PI / 2);
const transformed = Vector3.transform(position, matrix);
```

### 坐标、视口与鼠标拾取

行向量右乘，变换顺序是 `world × view × projection`，平移在 `m41…m43`。默认右手系，前方为 −Z，Y 向上；角度用弧度。屏幕和归一化视口从左上角向下计 Y。默认 NDC 深度为 `[0,1]`。使用 `[-1,1]` 或 Reverse-Z 时，视口和视锥必须使用匹配的配置。

```ts
import { Matrix, Vector2, Vector3 } from '@jyostudio/math/algebra';
import { Ray, Triangle3, BoundingFrustum } from '@jyostudio/math/primitives';
import { Viewport } from '@jyostudio/math/graphics';
import { Intersection } from '@jyostudio/math/collision';

const options = { reverseZ: true, near: 0.1, far: Infinity, fieldOfView: Math.PI / 3, aspectRatio: 16 / 9 };
const projection = Matrix.createPerspective(options);
const view = Matrix.identity;
const viewport = new Viewport(0, 0, 1920, 1080, options);
const ray = Ray.fromScreenPoint(new Vector2(960, 540), viewport, view, projection);
const triangle = new Triangle3(new Vector3(-1, -1, -3), new Vector3(1, -1, -3), new Vector3(0, 1, -3));
const hit = Intersection.rayTriangle(ray, triangle, { algorithm: 'watertight' });
console.log(hit?.distance); // 约 2.9，从近裁剪面出发
const frustum = BoundingFrustum.fromMatrix(Matrix.multiply(view, projection), options);
```

无限远视锥支持裁剪和射线查询，但不能取得八个有限角点。使用 `Vector3.transformNormalInverseTranspose` 处理非均匀缩放下的表面法线。`Transform3D.combineMatrix` 和 `inverseMatrix` 可保留剪切，而要求精确 TRS 的 `combine`、`inverse` 在无法分解时抛错。

### 空间查询与动画

```ts
import { BoundingBox, Vector3, Ray, BVH, Curve, CurveKey, CurveTangent } from '@jyostudio/math';

const tree = new BVH<string>();
tree.insert('crate', new BoundingBox(new Vector3(-1), new Vector3(1)));
const nearest = tree.raycastFirst(new Ray(new Vector3(0, 0, 5), Vector3.forward));
console.log(nearest?.distance); // 4，命中叶子包围盒而非网格表面

const curve = new Curve();
curve.keys.addRange([new CurveKey(0, 0), new CurveKey(2, 10)]);
curve.computeTangents(CurveTangent.linear);
const sample = curve.createSampler(); // 对有序关键帧做快照，随机访问二分查找
console.log(sample(1)); // 5
```

动态物体变动后通过 `update` 同步索引；静态 BVH 和 KD 树可在批量更新后调用 `rebuild()`。`GJK.closestPoints()` 提供 `converged`，未收敛时距离仅为上界。`Sweep.convex` 处理相对匀速平移，不包含角速度积分。`Curve.evaluate()` 实时读取可变列表，`createSampler()` 快照需在编辑后重建。空间样条的 `t` 范围是 `[0,1]`，匀速运动使用 `sampleByDistance()`。

`Skinning.composeHierarchy` 采用局部矩阵乘父世界矩阵，根索引为 −1。蒙皮调色板需要预先合入逆绑定变换；双四元数蒙皮只用于刚体变换。`IK.twoBone`、`IK.fabrik`、`IK.ccd` 返回求解位置、误差及收敛状态，铰链角限制使用 CCD。

### 可复现随机流与图形数据

```ts
import { Random, Noise, Color, createLayout } from '@jyostudio/math';

const random = new Random(42, 'pcg32');
const state = random.save();
const height = Noise.fbm(random.next(), 0.3, { octaves: 4, seed: 42 });
random.restore(state);
const linear = Color.fromHex('#ff8030').toLinear();
const layout = createLayout({ position: 'vec3f', weight: 'f32' }, 'wgsl-storage');
const bytes = layout.write({ position: [1, 2, 3], weight: 0.5 });
```

`Color32` 使用字节通道，`Color` 为浮点；HSV/HSL 的色相按圈，OKLCH 按弧度。布局计算支持 `std140`、`std430`、`wgsl-uniform`、`wgsl-storage` 的标量、向量、浮点矩阵和定长数组，矩阵按列写入，不支持嵌套结构体。布局偏移以字节计。几何谓词的精确回退针对已有的有限 binary64 坐标，不能恢复输入时已经丢失的精度。

### 枚举和批量变换

```typescript
import { ContainmentType, List, Matrix, Vector3 } from "@jyostudio/math";

const Points = List.T(Vector3);
const source = new Points([Vector3.zero, Vector3.one]);
const result = new Points(source.length);
Vector3.transform(source, Matrix.identity, result);

ContainmentType.contains.valueOf(); // 1
ContainmentType.getByValue(1) === ContainmentType.contains; // true
```

枚举成员是对象，比较时用成员本身，读取数值用 `valueOf()`。`List` 可以保存 `null`，但参与计算的源向量和曲线关键点不能为空。npm 入口与调用方共享 `@jyostudio/list`。CDN 入口已打包依赖，请从 `@jyostudio/math` 导入 `List`，避免重复加载造成类型不匹配。

## AR、VR 与 XR

`@jyostudio/math/xr` 包含 `xr/tracking`、`xr/view`、`xr/camera`、`xr/depth` 和 `xr/interaction` 五个子入口。根入口也导出这些符号。运行时不需要 DOM 或 WebXR 全局对象，可以离线处理录制数据。**库只计算已经获得的观测数据**，不创建 XR 会话、不获取传感器权限，也不接管系统追踪、畸变合成或帧调度。

### 每眼视图与参考空间

坐标系为右手、−Z 前向、+Y 向上，位置单位为米。WebXR 的列主序列向量矩阵与本库的行主序行向量矩阵在平坦数组中有相同的排列，`matrixFromXR` 直接复制 16 个元素，不要再次转置。`EyeView.transform` 为眼到世界的矩阵，`view` 为其逆；每眼单独保留投影。快照中的矩阵和向量请视为只读，更新相机时调用 `withPose` 或读取新帧。

```ts
import { readXRFrame, readXRPose } from '@jyostudio/math/xr';

// 浏览器环境，XRFrame 等类型来自开发依赖 @types/webxr。
function sampleFrame(frame: XRFrame, space: XRReferenceSpace, layer: XRWebGLLayer, grip: XRSpace) {
    const views = readXRFrame(frame, space, layer);
    if (!views) return null; // 失去追踪时不生成虚构的单位位姿
    const controller = readXRPose(frame, grip, space, frame.predictedDisplayTime);
    return { views, controller }; // 单视图 AR 的 eye 可以是 'none'
}
```

`XRStereoView.fromWebXR(viewerPose, layer)` 按眼别配对，要求左右各一眼；多视图用 `readXRViews`。`fromHead` 只用于给定瞳距的平行双目预览，不替代设备提供的眼位。`projectionFromXRFov` 使用 OpenXR 四个有符号角度（弧度）。WebXR/WebGL 默认 NDC 深度 `[-1,1]`，其他后端按实际投影显式设置 `depthRange`、`reverseZ`。像素和眼内 UV 以左上为原点；`readXRViews` 读取带 `framebufferHeight` 的 WebGL 层时会转换 Y，其他来源可指定 `viewportOrigin`。

`XRSpaceAlignment.fromAnchor(local, world)` 要求同一锚点的完整位置和朝向。参考空间重置后调用 `alignment.rebase(oldAnchor, newAnchor)` 获取新的配准。`composePoses(parent, local)` 先应用局部再应用父级，`relativePose` 做逆向转换。`estimatePoseVelocity`、`samplePoseAt`、`predictPose` 使用同一时钟的毫秒时间戳，速度是世界系米/秒、弧度/秒。仅对短时间恒速运动使用预测；对于运行时已经预测到显示时刻的位姿，不应再次外推。

### 深度与标定

```ts
import { Quaternion, Vector3, Viewport } from '@jyostudio/math';
import { CameraIntrinsics, EyeView, projectionFromIntrinsics, depthToPointCloud,
    projectXRPointCloud } from '@jyostudio/math/xr';

const lens = new CameraIntrinsics(320, 320, 320, 240, 640, 480);
const eye = new EyeView('none', { position: Vector3.zero, orientation: Quaternion.identity },
    projectionFromIntrinsics(lens, 0.1, 100), new Viewport(0, 0, 640, 480));
const xyz = depthToPointCloud(eye, { width: 2, height: 2, data: new Uint16Array([1000, 1000, 0, 1500]),
    kind: 'axial', rawValueToMeters: 0.001 });
const depth = projectXRPointCloud(eye, xyz, 2, 2); // 最近点遮挡测试，未覆盖像素为 NaN
```

- `device` 是硬件深度缓冲的 `[0,1]` 值，`axial` 是沿 −Z 的正距离，`range` 是离眼中心的直线距离。后两者用 `rawValueToMeters` 转米，不应把传感器深度直接当成硬件深度。`depthMapFromXR` 可复制 `XRCPUDepthInformation` 的 `float32`、`unsigned-short` 或 `luminance-alpha` 格式，按数据源明确选择轴向或径向。请使用深度数据对应的相机视图和投影。深度纹理 UV 与视图 UV 的差异由 `normDepthBufferFromNormView` 处理。
- `reprojectXRDepth` 把单个像素映射到另一眼或下一帧；`xrReprojectionMatrix` 可用于裁剪空间矩阵转换。`timewarpUV` 从当前 UV 反查上一帧 UV，仅补偿旋转，不能还原平移带来的遮挡。点云正向投影只做深度测试，不填洞。
- `CameraIntrinsics` 支持 Brown–Conrady 和等距鱼眼畸变、逆解及标定误差统计；`CalibratedCamera.fromOpenCV` 接收行主序世界到相机的 R 和米制 t。线性投影矩阵只表示针孔模型，未去畸变的传感器图像应先用镜头模型校正。`reprojectionErrors` 和 `validateCoverage` 用于核查已有标定，不是相机参数求解器。

### 手部与注视

`readXRHand(hand, frame, space, handedness)` 按 25 个标准关节生成稀疏快照，缺少关节时不臆造骨段。`pinch` 支持前一帧状态和迟滞阈值，`grab`、`fingerCurl`、`extendedFingers` 为几何启发式判断。`eyeRay` 需传入真实注视姿态；普通眼相机只提供视轴。`gazeConvergence` 对近乎平行或反向的射线返回 `null`，其 `distance` 表示两条视线的最近距离，`fixationDistance` 才是会聚点离双眼中点的距离。

## 批量计算和硬件加速

`ComputeContext` 管理整个库共享的批量计算后端、内存池和性能统计。可从根入口、`@jyostudio/math/backends` 或 `@jyostudio/math/compute` 导入；常规数学运算不需要初始化它。

对象和 `List` 的变换接口是同步的。处理连续数据时，可直接传入 `Float32Array` 或 `Float64Array`，无需创建逐点对象，也不必先初始化后端：

```ts
import { Matrix, Vector3 } from '@jyostudio/math';

const xyz = new Float64Array([1, 2, 3, 4, 5, 6]);
Vector3.transformBatch(xyz, Matrix.createTranslation(10, 0, 0), xyz);
// xyz = [11, 2, 3, 14, 5, 6]
```

`Vector2`、`Vector3`、`Vector4` 都提供 `transformBatch(source, matrix, destination)` 和 `transformBatchAsync(...)`，分别返回目标对象和解析为目标对象的 Promise。原始数组按 `xy`、`xyz` 或 `xyzw` 紧密排列；2D/3D 点的齐次分量为 1，4D 使用输入 w。允许原地写入，部分重叠时会暂存未读取的输入。输入、输出必须等长、同精度。异步完成前不要改写或转移底层数组。

### 复用 Wasm SIMD 内存

```ts
import { ComputeContext, Vector3Buffer, Vector3, Matrix, Batch } from '@jyostudio/math';

await ComputeContext.initialize({ backend: 'auto', precision: 'float32' });
const n = 65536;
const points = new Vector3Buffer(ComputeContext.allocate(3 * n), { layout: 'soa' });
const result = new Vector3Buffer(ComputeContext.allocate(3 * n), { layout: 'soa' });
points.set(0, 0, 1); // 第 0 个点的 x 分量；也可直接填充 points.data
Vector3.transform(points, Matrix.createRotationY(0.5), result);
const lengthsSquared = Batch.dot(result, result, ComputeContext.allocate(n));
// 下一帧复用上面的输入、输出和 lengthsSquared，不必重复分配。
ComputeContext.dispose(); // 不再使用加速后端时释放上下文
```

`Vector2Buffer`、`Vector3Buffer`、`Vector4Buffer`、`QuaternionBuffer`、`MatrixBuffer` 都继承自 `NumericBuffer`，可按记录数分配内存，或包装已有浮点数组。构造选项 `offset`、`stride` 的单位是**元素而不是字节**。`count` 是记录数。`layout: 'aos'`（默认）按 `xyzxyz…` 排列，`stride` 为相邻记录距离；`'soa'` 按 `xxx…yyy…zzz…` 排列，`stride` 为相邻分量平面的距离。直接分配的缓冲区默认 `float32`，可显式指定 `precision: 'float64'`。`ComputeContext.initialize` 的精度设置只影响 `ComputeContext.allocate` 的默认值。

| 操作 | 输入及输出 |
| --- | --- |
| `Batch.add(a, b, out)`、`Batch.normalize(a, out)` | 同维 2D、3D 或 4D 向量缓冲区 |
| `Batch.dot(a, b, out)` | 每对向量写一个标量，输出为同精度浮点数组 |
| `Batch.cross(a, b, out)`、`Batch.rotate(a, q, out)` | 3D 叉积、逐点四元数旋转；`q` 为等长 `QuaternionBuffer` |
| `Batch.multiplyMatrices(a, b, out)`、`Batch.multiplyQuaternions(a, b, out)` | 逐对计算 4×4 行主序矩阵或 xyzw 四元数乘积 |
| `Batch.boundingBox(points)` | 从非空 3D 点集归约出 `BoundingBox` |
| `Batch.intersectsBoxes(minA, maxA, minB, maxB, mask)` | 逐对判断相交，接触也算，`Uint8Array` 写入 0 或 1 |

前四行运算在操作数和输出均位于同一 Wasm 内存、采用无填充 SoA 且满足调度条件时使用 SIMD；其他布局及包围盒运算使用 JS。`ComputeContext.allocate` 的长度是浮点元素个数。SIMD 使用固定容量的 Wasm 内存（默认 64 MiB，含工作区），不会扩容使旧视图失效；空间耗尽后返回普通数组。请复用视图并遵守其 `byteOffset` 和 `length`，不要将整块共享的 `.buffer` 当作单个数组使用。

### WebGPU 和自动调度

```ts
import { ComputeContext, Matrix, Vector3 } from '@jyostudio/math';

const backend = await ComputeContext.initialize({ backend: 'auto', webgpu: true });
const src = new Float32Array(3 * 600000);
const dst = new Float32Array(src.length);
await Vector3.transformBatchAsync(src, Matrix.identity, dst); // 含上传和读回
```

- 不初始化时只用 JS。`auto` 默认探测 Wasm SIMD，只有 `webgpu: true` 或传入 `device` 时才启用 WebGPU。`ComputeContext.backend` 报告可用的最高后端，并不表示每次都使用它。
- 自动模式下按运算的实际默认阈值调度（记录数）；`ComputeContext.defaultThresholds` 返回这份只读默认表的快照，`thresholds` 可按运算名或前缀分组覆盖，`simdThreshold`/`gpuThreshold` 提供全局兜底（默认 64 / 524288）。没有对应内核的运算不会因全局阈值而启用该后端。阈值可按本机基准调整，不是通用性能保证。

| 运算/分组 | SIMD 默认阈值 | WebGPU 默认阈值 |
| --- | --- | --- |
| `depthToPointCloud` | 256 | 131072 |
| `projectXRPointCloud`、`reprojectXRDepthMap` | — | 131072 |
| `xr.occlusionTest` | — | 65536 |
| `xr.transformUVBatch`、`camera` | 256 | 65536 |
| `skinning` | 256 | 32768 |
| `noise` | — | 16384 |
| `collision`、`culling` | 128 | 65536 |
| `spatial`、`color`、`packing` | 256 | 131072 |
| `spline` | 128 | 无 GPU 后端 |

`SplineBatch` 只有 CPU/SIMD 路径，没有 WebGPU 内核：`evaluate`、`tangent` 和二维 `normal` 在内置多项式样条（次数不超过 3）上满足阈值时使用 Wasm SIMD，其余操作与含自定义 `SplineCurve` 段的快照使用 CPU 逐段求值。`SplinePath.compile()` 接受任意 `SplineCurve` 段：内置样条被展平为多项式与弧长表，自定义段按路径等分参数委托原对象的 `evaluate`/`tangent`/`normal`/`curvature`/`arcLength`/`sampleByDistance` 求值（其内部状态不会被快照，含自定义段时 `SplineBatch` 不启用 SIMD）。
- `NoiseBatch` 的 WebGPU 内核只覆盖基于 Perlin 的模式（`perlin`、`fbm`、`ridged`、`turbulence`，含点列、网格与 `ComputeContext.gpu.noise` 常驻接口）。`simplex2`/`simplex3`/`simplex4`、`worley2`/`worley3`、`domainWarp`、`curlNoise` 的 `*Async` 方法与 `mode: 'simplex' | 'worley'` 的网格异步生成走分块让出事件循环的 CPU 异步路径，不承诺 GPU 加速；GPU 浮点舍入可能与 CPU 双精度中间值不同，需要逐位一致时使用同步方法。
- `Batch.addAsync`、`dotAsync`、`normalizeAsync`、`crossAsync`、`rotateAsync`、`multiplyMatricesAsync`、`multiplyQuaternionsAsync` 参数与同步版本相同。`ComputeContext.gpu` 下的对应常驻方法去掉 `Async`，在缓冲区参数后传记录数，通用向量方法再传维度。驻留版除 `transform` 外要求独立输出缓冲区。
- `backend: 'simd'` 使矩阵变换也能通过分块拷贝处理外部数组，但打包开销可能大于加速收益。`backend: 'webgpu'` 对符合格式的异步变换跳过规模阈值。GPU 不可用时回退到 CPU；SIMD 不可用时回退 JS。`backend: 'js'` 明确关闭加速。
- SIMD 单精度、GPU 与 JS 的中间舍入可能不同，边界测试请使用合适容差。Float64 向量不走 GPU；`Matrix` 使用 Float32 存储系数，`MatrixBuffer` 可保留双精度矩阵元素。
- 对已有 `GPUDevice`，使用 `await ComputeContext.initialize({ device })`，再通过 `ComputeContext.gpu?.transform(srcGPU, matrix, dstGPU, count, 3)` 提交命令，无 CPU 回读。两个缓冲区须来自同一设备、未映射且带 `STORAGE` 用途，末参数可为 2、3、4，默认 3。支持同一缓冲区原地变换。需要等待时调用 `device.queue.onSubmittedWorkDone()`。设备丢失后重新初始化并重建 GPU 资源；`dispose()` 不销毁调用方传入的设备。

## 构建与测试

```bash
npm ci
npm run build            # npm 和 CDN 的 ESM 产物、类型声明及 AOT 报告
npm test                 # 重建并检查类型、AOT 命中和两个发布入口
npm run build:benchmark  # 构建浏览器基准测试包
npm run bench:batch      # 构建后运行批量变换对照，报告每批耗时中位数（μs）
npm run bench:math       # 比较曲线查找、BVH、射线、求逆及噪声
npm run bench:xr         # 复用 CPU 缓冲区，测量深度图与点云的双向转换
npm run doc              # 生成中文 API 文档
npm pack                 # 通过 prepack 重建后仅生成本地 npm 压缩包
```

`npm run build:simd` 使用开发依赖 `wabt` 从可审阅的生成脚本重建 Wasm 字节。npm 构建按需加载加速模块；CDN 单文件内嵌它们，但初始化前不会编译 Wasm 或请求设备。没有 `navigator.gpu` 的环境会以 pending 跳过真实设备测试。要测 GPU，可在支持 WebGPU 的浏览器中通过本地 HTTP 服务以 ES 模块加载 `benchmark/batch.js` 并配置 npm 依赖的 import map，或在提供 WebGPU 全局对象的 Node 环境运行基准。GPU 往返耗时包含读回，常驻耗时为每 16 次提交等待一次队列后折算的均值。

三个构建入口均使用 `@jyostudio/overload/esbuild`。固定签名以 `.compile()` 结束；可提前初始化的静态重载使用类字段，跨模块优化使用相对路径具名导入。涉及循环引用的签名在首次调用时注册并编译。

构建报告中 `declarations` 是识别到的声明数，`direct` 和 `guarded` 是直接改写和带运行时检查的调用点数，`crossFile` 是 `guarded` 中的跨模块调用点数。`fallback` 保留运行时分派。使用发布包无需配置插件。

## 文档

本库使用 TypeScript 编写，包含完整的类型定义和 JSDoc 注释。在使用支持 TypeScript 的编辑器（如 VS Code）时，可以获得完善的代码提示。

## 许可证

MIT License

Copyright (c) 2026 nivk

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
