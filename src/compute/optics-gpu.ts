/// <reference types="@webgpu/types" preserve="true" />
import { BrownConradyDistortion, FisheyeDistortion, type CameraIntrinsics } from '../xr/camera.js';
import type { XRReprojection } from './optics.js';
import type { GPURecorder } from './gpu.js';
import { checkStorage } from './gpu.js';

// 行向量矩阵以行主序上传；WGSL 按列读取后左乘列向量，效果等同于原行向量右乘。
const timewarp = `
struct Params { m: mat4x4f, z: f32, count: u32, invalid: u32, }
fn transform(uv: vec2f) -> vec2f {
    let p = params.m * vec4f(2.0*uv.x - 1.0, 1.0 - 2.0*uv.y, params.z, 1.0);
    if (!(p.w > 0.0)) {
        // 纹理走界外坐标，缓冲结果写 NaN；位模式从 uniform 读取，避免 WGSL 常量折叠非有限值。
        return vec2f(select(-1.0, bitcast<f32>(params.invalid), params.count != 0u));
    }
    return vec2f(0.5) + vec2f(0.5,-0.5)*p.xy/p.w;
}`;

const distort = `
struct Params { intr: vec4f, k: vec4f, tangent: vec2f, fisheye: f32, pad: f32, z: f32, count: u32, }
fn transform(uv: vec2f) -> vec2f {
    let p = (uv - params.intr.zw) / params.intr.xy;
    let k = params.k;
    let r2 = dot(p, p);
    var q: vec2f;
    if (params.fisheye > 0.0) {
        if (r2 == 0.0) { return uv; }
        let r = sqrt(r2);
        let theta = atan(r);
        let t = theta*theta;
        q = p * (theta * (1.0 + t*(k.x + t*(k.y + t*(k.z + t*k.w)))) / r);
    } else {
        let radial = 1.0 + r2*(k.x + r2*(k.y + r2*k.z));
        q = p * radial + 2.0 * p.x * p.y * params.tangent + (vec2f(r2) + 2.0*p*p)*params.tangent.yx;
    }
    return q * params.intr.xy + params.intr.zw;
}`;

/**
 * 将相机内参和内置畸变系数归一化打包为 WGSL uniform 参数；自定义畸变模型不受支持。
 * @param c 相机内参，其畸变模型须为 `BrownConradyDistortion` 或 `FisheyeDistortion`。
 * @returns 16 个 f32 的 uniform 参数数组：归一化焦距与主点、径向/切向系数以及鱼眼标志。
 */
function cameraParams(c: CameraIntrinsics): Float32Array {
    const lens = c.distortion;
    if (!(lens instanceof BrownConradyDistortion || lens instanceof FisheyeDistortion)) {
        throw new TypeError('自定义镜头请先生成查找表，并用 remapTexture 采样。');
    }
    const fish = lens instanceof FisheyeDistortion;
    const params = new Float32Array([c.fx / c.width, c.fy / c.height, c.cx / c.width, c.cy / c.height,
        lens.k1, lens.k2, lens.k3, fish ? lens.k4 : 0, fish ? 0 : lens.p1, fish ? 0 : lens.p2,
        fish ? 1 : 0, 0, 0, 0, 0, 0]);
    if (!(params[0] > 0 && params[1] > 0) || !params.every(Number.isFinite)) throw new RangeError('内参超出 f32 范围。');
    return params;
}

/**
 * 将时间扭曲的重投影矩阵与裁剪深度打包为 WGSL uniform 参数，并在预留槽写入 NaN 位模式。
 * @param warp 预计算的时间扭曲重投影器。
 * @returns 20 个 f32 的 uniform 参数数组：16 个矩阵元素、裁剪深度、计数槽及 NaN 位模式。
 */
function warpParams(warp: XRReprojection): Float32Array {
    const params = new Float32Array([...warp.matrix.values, warp.clipZ, 0, 0, 0]);
    if (params.length !== 20 || !params.every(Number.isFinite)) throw new RangeError('重投影矩阵无效。');
    new Uint32Array(params.buffer)[18] = 0x7fc00000;
    return params;
}

/**
 * 录制一次一维 UV 批处理计算内核：按 64 线程工作组并行变换 `count` 对交错 UV。
 * @param rec 命令录制目标。
 * @param input 输入 UV 的只读存储缓冲，每点 2 个 f32。
 * @param output 输出 UV 的读写存储缓冲，不得与 `input` 相同。
 * @param count UV 点对数，须为非负 32 位整数；为 0 时不录制。
 * @param params uniform 参数数组，函数会把 `count` 原地写入其计数槽。
 * @param transform WGSL 变换片段，须提供 `transform(uv: vec2f) -> vec2f`。
 * @param key 内核缓存键。
 */
function batch(rec: GPURecorder, input: GPUBuffer, output: GPUBuffer, count: number, params: Float32Array,
    transform: string, key: string): void {
    if (!Number.isSafeInteger(count) || count < 0 || count > 0xffffffff) throw new RangeError('UV 数量无效。');
    if (!count) return;
    if (input === output) throw new RangeError('GPU UV 输入与输出缓冲不能相同。');
    checkStorage(input, count * 8); checkStorage(output, count * 8);
    new Uint32Array(params.buffer)[params.length - 3] = count;
    const limit = rec.device.limits.maxComputeWorkgroupsPerDimension;
    const x = Math.min(Math.ceil(count / 64), limit), y = Math.ceil(count / (64 * x));
    if (y > limit) throw new RangeError('UV 数量超出设备工作组上限。');
    const code = `${transform}
@group(0) @binding(0) var<storage, read> src: array<vec2f>;
@group(0) @binding(1) var<storage, read_write> dst: array<vec2f>;
@group(0) @binding(2) var<uniform> params: Params;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
    let i = id.x + id.y * groups.x * 64u;
    if (i < params.count) { dst[i] = transform(src[i]); }
}`;
    rec.dispatch({ key, code, bindings: [input, output], params, groups: [x, y] });
}

// 仅注入 GPUDevice（例如 Node）时不要求浏览器提供全局枚举。
const GPUTextureUsage = { TEXTURE_BINDING: 0x04, STORAGE_BINDING: 0x08 };
const formats = ['rgba8unorm', 'rgba16float', 'rgba32float'];

/**
 * 录制一次纹理光学计算内核：按 8×8 工作组对输出纹理逐像素采样或变换。
 * @param rec 命令录制目标。
 * @param input 源二维纹理，须具有 `TEXTURE_BINDING` 用途。
 * @param output 目标二维纹理，须具有 `STORAGE_BINDING` 用途，且不得与 `input` 相同。
 * @param transform 使用 uniform 参数时提供的 WGSL 变换片段；LUT 重映射时可为空字符串。
 * @param key 内核缓存键前缀，实际键还会追加输出格式与通道数。
 * @param params 可选的 uniform 参数数组（未提供 LUT 时使用）。
 * @param map 可选的只读 LUT 存储缓冲，每输出像素含 1 对或 3 对源 UV。
 * @param channels LUT 通道数：1 表示每像素一对源 UV，3 表示 R/G/B 各一对，默认为 1。
 */
function texture(rec: GPURecorder, input: GPUTexture, output: GPUTexture, transform: string, key: string,
    params?: Float32Array, map?: GPUBuffer, channels: 1 | 3 = 1): void {
    checkTextures(input, output);
    const bindings: (GPUTextureView | GPUBuffer)[] = [input.createView({ mipLevelCount: 1 }), output.createView({ mipLevelCount: 1 })];
    if (map) bindings.push(map);
    const code = `${transform}
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var dst: texture_storage_2d<${output.format}, write>;
@group(0) @binding(2) ${map ? 'var<storage, read> lut: array<vec2f>;' : 'var<uniform> params: Params;'}

fn bilinear(uv: vec2f) -> vec4f {
    if (!(all(uv >= vec2f(0.0)) && all(uv <= vec2f(1.0)))) { return vec4f(0.0); }
    let size = vec2i(textureDimensions(src));
    let p = clamp(uv * vec2f(size) - 0.5, vec2f(0.0), vec2f(size - 1));
    let a = vec2i(p);
    let b = min(a + 1, size - 1);
    let t = fract(p);
    return mix(mix(textureLoad(src, a, 0), textureLoad(src, vec2i(b.x, a.y), 0), t.x),
               mix(textureLoad(src, vec2i(a.x, b.y), 0), textureLoad(src, b, 0), t.x), t.y);
}
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let size = textureDimensions(dst);
    if (any(id.xy >= size)) { return; }
    let i = (id.y * size.x + id.x) * ${channels}u;
    ${channels === 3 ? `let red = bilinear(lut[i]);
    let green = bilinear(lut[i+1]);
    let blue = bilinear(lut[i+2]);
    let color = vec4f(red.r, green.g, blue.b, green.a);` :
        `let color = bilinear(${map ? 'lut[i]' : 'transform((vec2f(id.xy) + 0.5) / vec2f(size))'});`}
    textureStore(dst, id.xy, color);
}`;
    rec.dispatch({ key: `${key}.${output.format}.${channels}`, code, bindings, params,
        groups: [Math.ceil(output.width / 8), Math.ceil(output.height / 8)] });
}

/**
 * 校验光学纹理操作的源/目标纹理：不可别名、须为非多重采样且宽高非零的单层二维纹理，并满足用途与格式约束。
 * @param input 源纹理，须具有 `TEXTURE_BINDING` 用途且格式受支持。
 * @param output 目标纹理，须具有 `STORAGE_BINDING` 用途且格式为 `rgba8unorm`、`rgba16float` 或 `rgba32float`。
 */
function checkTextures(input: GPUTexture, output: GPUTexture): void {
    if (input === output) throw new RangeError('纹理不可同时作为源和目标。');
    for (const t of [input, output]) {
        if (t.dimension !== '2d' || t.depthOrArrayLayers !== 1 || t.sampleCount !== 1 || !t.width || !t.height) {
            throw new RangeError('仅支持非多重采样的单层二维纹理。');
        }
    }
    if (!(input.usage & GPUTextureUsage.TEXTURE_BINDING) || !(output.usage & GPUTextureUsage.STORAGE_BINDING)) {
        throw new RangeError('源纹理需要 TEXTURE_BINDING，目标纹理需要 STORAGE_BINDING。');
    }
    if (!formats.includes(output.format) || ![...formats, 'bgra8unorm', 'rgba8unorm-srgb', 'bgra8unorm-srgb'].includes(input.format)) {
        throw new RangeError('不支持的光学纹理格式。');
    }
}

/**
 * 创建常驻光学内核。纹理按左上原点双线性采样，越界透明黑；输出支持 rgba8unorm、rgba16float、rgba32float。
 * @param rec 共享的命令录制目标，返回的所有内核都在调用时向它追加计算。
 * @returns 光学 GPU 操作集合：UV 批量变换与畸变、纹理去畸变、时间扭曲纹理以及 LUT 重映射。
 */
export function createOpticsGPU(rec: GPURecorder) {
    return {
        /**
         * 交错 f32 UV，当前眼到前一帧。输入和输出为两个独立的 STORAGE 缓冲。
         * @param input 当前眼 UV 的只读存储缓冲，每点 2 个 f32。
         * @param output 上一帧 UV 的读写存储缓冲，不得与 `input` 相同。
         * @param count UV 点对数。
         * @param warp 预计算的时间扭曲重投影器。
         */
        transformUVBatch(input: GPUBuffer, output: GPUBuffer, count: number, warp: XRReprojection): void {
            batch(rec, input, output, count, warpParams(warp), timewarp, 'xr.transformUVBatch');
        },
        /**
         * 理想纹理 UV → 畸变纹理 UV。仅限内置 Brown–Conrady 或鱼眼标定。
         * @param input 理想纹理 UV 的只读存储缓冲，每点 2 个 f32。
         * @param output 畸变纹理 UV 的读写存储缓冲，不得与 `input` 相同。
         * @param count UV 点对数。
         * @param camera 相机内参，畸变模型须为内置 Brown–Conrady 或鱼眼标定。
         */
        distortUVBatch(input: GPUBuffer, output: GPUBuffer, count: number, camera: CameraIntrinsics): void {
            batch(rec, input, output, count, cameraParams(camera), distort, 'xr.distortUVBatch');
        },
        /**
         * 按标定校正原始图像，可改变输出分辨率，输入和输出不可为同一纹理。
         * @param input 原始畸变图像的源纹理。
         * @param output 校正后的目标纹理，分辨率可与输入不同。
         * @param camera 相机内参，畸变模型须为内置 Brown–Conrady 或鱼眼标定。
         */
        undistortTexture(input: GPUTexture, output: GPUTexture, camera: CameraIntrinsics): void {
            texture(rec, input, output, distort, 'xr.undistortTexture', cameraParams(camera));
        },
        /**
         * 将上一帧颜色按预编译的旋转时间扭曲映射到当前眼。
         * @param input 上一帧颜色的源纹理。
         * @param output 当前眼的目标纹理，不得与 `input` 相同。
         * @param warp 预计算的时间扭曲重投影器。
         */
        timewarpTexture(input: GPUTexture, output: GPUTexture, warp: XRReprojection): void {
            texture(rec, input, output, timewarp, 'xr.timewarpTexture', warpParams(warp));
        },
        /**
         * 使用 f32 离线 LUT 重采样。每输出像素 1 对源 UV 或 R/G/B 各一对，三色时取绿色通道的 alpha。
         * @param input 源纹理。
         * @param output 目标纹理，不得与 `input` 相同。
         * @param map 只读 f32 LUT 存储缓冲，每输出像素含 1 对或 3 对源 UV。
         * @param channels LUT 通道数：1 表示每像素一对源 UV，3 表示 R/G/B 各一对，默认为 1。
         */
        remapTexture(input: GPUTexture, output: GPUTexture, map: GPUBuffer, channels: 1 | 3 = 1): void {
            if (channels !== 1 && channels !== 3) throw new RangeError('LUT 通道数必须为 1 或 3。');
            checkStorage(map, output.width * output.height * channels * 8);
            texture(rec, input, output, '', 'xr.remapTexture', undefined, map, channels);
        }
    };
}

/** 由 {@link createOpticsGPU} 推导出的常驻光学 GPU 内核集合类型。 */
export type OpticsGPU = ReturnType<typeof createOpticsGPU>;
