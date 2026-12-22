/// <reference types="@webgpu/types" preserve="true" />
import { checkStorage, type GPURecorder } from './gpu.js';
import { noiseOptions, noiseSize, type NoiseBatchOptions, type NoisePointOptions } from './noise.js';

/** GPU 噪声支持的维度：2 表示二维，3 表示三维。 */
type Dim = 2 | 3;
/** 噪声 GPU 输出路径类型：点列、连续网格缓冲或存储纹理。 */
type Kind = 'points' | 'grid' | 'texture';

// 与 Noise.hash 保持同一组乘数和位移。先将坐标转换为有符号整数，再按位重解释，
// 使负格点的哈希与 JS 的 Math.imul / 位运算完全一致。w 始终为 0，但仍须执行乘法。
const core = `
struct Params {
    count: u32, width: u32, height: u32, seed: u32,
    octaves: u32, mode: u32, gain: f32, lacunarity: f32,
    offset: vec3f, scale: f32
}
fn hash(cell: vec3i) -> u32 {
    let c = bitcast<vec3u>(cell);
    var h = p.seed * 0x9e3779b1u + 0x165667b1u;
    h = (h ^ c.x) * 0x85ebca77u;
    h = (h ^ c.y) * 0xc2b2ae3du;
    h = (h ^ c.z) * 0x27d4eb2fu;
    h *= 0x165667b1u;
    h = (h ^ (h >> 16u)) * 0x7feb352du;
    h = (h ^ (h >> 15u)) * 0x846ca68bu;
    return h ^ (h >> 16u);
}
fn fade(t: f32) -> f32 { return t*t*t * (t*(t*6.0-15.0)+10.0); }
fn lerp(a: f32, b: f32, t: f32) -> f32 { return a + (b-a)*t; }
fn gradient2(c: vec2i, f: vec2f) -> f32 {
    let h = hash(vec3i(c, 0));
    let a = select(f.x, -f.x, (h & 1u) != 0u);
    let b = select(f.y, -f.y, (h & 2u) != 0u);
    return select(select(b, a, (h & 8u) != 0u), (a+b)*0.7071067811865476, (h & 4u) != 0u);
}
fn gradient3(c: vec3i, f: vec3f) -> f32 {
    let h = hash(c);
    let axis = (h >> 2u) % 3u;
    let a = select(f.x, f.y, axis == 0u);
    let b = select(f.z, f.y, axis == 2u);
    return select(a, -a, (h & 1u) != 0u) + select(b, -b, (h & 2u) != 0u);
}
fn perlin2(v: vec2f) -> f32 {
    let cell = floor(v);
    let c = vec2i(cell);
    let f = v - cell;
    let u = fade(f.x);
    let a = lerp(gradient2(c, f), gradient2(c+vec2i(1,0), f-vec2f(1,0)), u);
    let b = lerp(gradient2(c+vec2i(0,1), f-vec2f(0,1)), gradient2(c+vec2i(1,1), f-vec2f(1,1)), u);
    return lerp(a,b,fade(f.y)) * 0.70710678;
}
fn plane(c: vec3i, f: vec3f, u: f32, v: f32) -> f32 {
    let a = lerp(gradient3(c, f), gradient3(c+vec3i(1,0,0), f-vec3f(1,0,0)), u);
    let b = lerp(gradient3(c+vec3i(0,1,0), f-vec3f(0,1,0)), gradient3(c+vec3i(1,1,0), f-vec3f(1,1,0)), u);
    return lerp(a,b,v);
}
fn perlin3(v: vec3f) -> f32 {
    let cell = floor(v);
    let c = vec3i(cell);
    let f = v - cell;
    let u = fade(f.x);
    let t = fade(f.y);
    return lerp(plane(c,f,u,t), plane(c+vec3i(0,0,1),f-vec3f(0,0,1),u,t), fade(f.z)) * 0.57735027;
}`;

/**
 * 按维度与输出类型生成噪声 WGSL 计算着色器源码。
 * @param dim 空间维度（2 或 3）。
 * @param kind 输出类型：points 为点列采样，grid 为连续网格写入，texture 为存储纹理写入。
 * @returns 完整拼接的 WGSL 计算着色器源码字符串。
 */
function shader(dim: Dim, kind: Kind) {
    const points = kind === 'points', texture = kind === 'texture';
    const coord = dim === 2 ? 'xy' : 'xyz';
    return `${core}
${points ? '@group(0) @binding(0) var<storage,read> src: array<f32>;' : ''}
@group(0) @binding(${points ? 1 : 0}) ${texture ? `var dst: texture_storage_${dim}d<r32float,write>;`
        : 'var<storage,read_write> dst: array<f32>;'}
@group(0) @binding(${points ? 2 : 1}) var<uniform> p: Params;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
    let i = id.y * groups.x * 64u + id.x;
    if (i >= p.count) { return; }
    ${points ? `let k = i * ${dim}u;
    let pos = vec${dim}f(src[k],src[k+1u]${dim === 3 ? ',src[k+2u]' : ''});` : `let q = vec3u(i % p.width, (i / p.width) % p.height, i / (p.width * p.height));
    let pos = (vec${dim}f(q.${coord}) + p.offset.${coord}) * p.scale;`}
    var total = 0.0;
    var weight = 0.0;
    var amplitude = 1.0;
    var frequency = 1.0;
    for (var octave = 0u; octave < p.octaves; octave++) {
        let v = perlin${dim}(pos * frequency);
        var signal = v;
        if (p.mode == 1u) { let ridge = 1.0 - abs(v); signal = ridge * ridge; }
        if (p.mode == 2u) { signal = abs(v); }
        total += signal * amplitude;
        weight += amplitude;
        amplitude *= p.gain;
        frequency *= p.lacunarity;
    }
    let result = total / weight;
    ${texture ? `textureStore(dst, vec${dim}i(q.${coord}), vec4f(result,0,0,1));` : 'dst[i] = result;'}
}`;
}

/**
 * 录制常驻噪声内核。坐标和结果均为 f32；网格不上传坐标，纹理路径不申请中间缓冲。
 * @param rec GPU 录制器，提供设备限制、存储校验与计算调度能力。
 * @returns 噪声 GPU 录制接口对象，包含点列、纹理、网格高度图与密度场写入方法。
 */
export function createNoiseGPU(rec: GPURecorder) {
    /**
     * 校验噪声参数与调度规模，并录制一次计算调度。
     * @param dim 空间维度（2 或 3）。
     * @param kind 输出路径类型。
     * @param bindings 按绑定序号排列的缓冲区或纹理视图。
     * @param w 网格宽度；点列路径下为采样点数量。
     * @param h 网格高度；点列路径固定为 1。
     * @param d 网格深度；点列路径固定为 1。
     * @param options 调用方噪声选项。
     * @param defaultMode 未指定 mode 时采用的默认模式。
     */
    function dispatch(dim: Dim, kind: Kind, bindings: (GPUBuffer | GPUTextureView)[], w: number, h: number, d: number,
        options: NoiseBatchOptions, defaultMode: 'fbm' | 'perlin') {
        const { mode, seed, octaves, gain, lacunarity, offsetX, offsetY, offsetZ, scale } = noiseOptions(options, defaultMode);
        if (mode === 'simplex' || mode === 'worley') throw new RangeError('GPU 噪声仅支持基于 Perlin 的模式。');
        const count = noiseSize(w, h, d);
        const layers = mode === 'perlin' ? 1 : octaves;
        const params = new Uint32Array(12);
        params.set([count, w, h, seed, layers, mode === 'ridged' ? 1 : mode === 'turbulence' ? 2 : 0]);
        const f = new Float32Array(params.buffer, 24);
        f.set([gain, lacunarity, offsetX, offsetY, offsetZ, scale]);
        if (!f.every(Number.isFinite) || !f[1] || !Number.isFinite(Math.fround(Math.max(1, f[0], f[1]) ** (layers - 1) * layers))) {
            throw new RangeError('噪声参数超出 f32 范围。');
        }
        const groups = Math.ceil(count / 64), max = rec.device.limits.maxComputeWorkgroupsPerDimension;
        const gx = Math.min(groups, max), gy = Math.ceil(groups / gx);
        if (gy > max || gx * gy * 64 > 2 ** 32) throw new RangeError('噪声调度规模过大。');
        rec.dispatch({ key: `noise.${kind}${dim}`, code: shader(dim, kind), bindings, params, groups: [gx, gy] });
    }
    /**
     * 录制点列采样，把输入坐标的标量噪声结果写入独立输出缓冲区。
     * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 xy/xyz 点，容量至少 count * dim 个 f32。
     * @param output 输出结果存储缓冲区，容量至少 count 个 f32，必须与 input 为不同缓冲区。
     * @param count 采样点数量。
     * @param dim 点列维度（2 或 3）。
     * @param options 噪声选项，默认 {}；默认模式为 perlin。
     */
    function sample(input: GPUBuffer, output: GPUBuffer, count: number, dim: Dim, options: NoiseBatchOptions = {}) {
        if (dim !== 2 && dim !== 3 || !Number.isSafeInteger(count) || count < 0 || count * dim > 0xffffffff) {
            throw new RangeError('无效的噪声点布局。');
        }
        if (input === output) throw new TypeError('噪声输入与输出必须使用不同的缓冲区。');
        checkStorage(input, count * dim * 4);
        checkStorage(output, count * 4);
        if (count) dispatch(dim, 'points', [input, output], count, 1, 1, options, 'perlin');
    }
    /**
     * 录制网格噪声并直接写入 r32float 存储纹理。
     * @param dim 纹理维度（2 或 3）。
     * @param out 目标 r32float 存储纹理，须具备 STORAGE_BINDING 用途、sampleCount 为 1；二维纹理深度须为 1。
     * @param options 调用方噪声选项。
     */
    function texture(dim: Dim, out: GPUTexture, options: NoiseBatchOptions) {
        if (out.format !== 'r32float' || out.dimension !== `${dim}d` || !(out.usage & 8) || out.sampleCount !== 1 ||
            (dim === 2 && out.depthOrArrayLayers !== 1)) throw new TypeError(`期望 ${dim}D r32float STORAGE_BINDING 纹理。`);
        dispatch(dim, 'texture', [out.createView({ mipLevelCount: 1 })], out.width, out.height, out.depthOrArrayLayers, options, 'perlin');
    }
    return {
        /**
         * 输入为紧密 xy/xyz，输出为 count 个 f32；坐标不缩放、不偏移。
         * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 点坐标。
         * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
         * @param count 采样点数量。
         * @param dim 点列维度（2 或 3）。
         * @param options 噪声选项，默认 {}。
         */
        sample,
        /**
         * 二维 Perlin 点列采样。
         * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 xy 点。
         * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
         * @param count 采样点数量。
         * @param seed 噪声种子，默认 0。
         */
        perlin2(input: GPUBuffer, output: GPUBuffer, count: number, seed = 0) {
            sample(input, output, count, 2, { seed });
        },
        /**
         * 三维 Perlin 点列采样。
         * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 xyz 点。
         * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
         * @param count 采样点数量。
         * @param seed 噪声种子，默认 0。
         */
        perlin3(input: GPUBuffer, output: GPUBuffer, count: number, seed = 0) {
            sample(input, output, count, 3, { seed });
        },
        /**
         * 分形点列采样，默认二维。
         * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 点坐标。
         * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
         * @param count 采样点数量。
         * @param options 点列分形选项，包括 dimension 与 seed 等，默认 {}。
         */
        fbm(input: GPUBuffer, output: GPUBuffer, count: number, options: NoisePointOptions = {}) {
            sample(input, output, count, options.dimension ?? 2, { ...options, mode: 'fbm' });
        },
        /**
         * 分形山脊点列采样，默认二维；由基于 Perlin 的分形内核实现。
         * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 点坐标。
         * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
         * @param count 采样点数量。
         * @param options 点列分形选项，包括 dimension 与 seed 等，默认 {}。
         */
        ridged(input: GPUBuffer, output: GPUBuffer, count: number, options: NoisePointOptions = {}) {
            sample(input, output, count, options.dimension ?? 2, { ...options, mode: 'ridged' });
        },
        /**
         * 分形湍流点列采样，默认二维；由基于 Perlin 的分形内核实现。
         * @param input 输入坐标存储缓冲区，内容为紧密排列的 f32 点坐标。
         * @param output 输出结果存储缓冲区，容量至少 count 个 f32，须与 input 为不同缓冲区。
         * @param count 采样点数量。
         * @param options 点列分形选项，包括 dimension 与 seed 等，默认 {}。
         */
        turbulence(input: GPUBuffer, output: GPUBuffer, count: number, options: NoisePointOptions = {}) {
            sample(input, output, count, options.dimension ?? 2, { ...options, mode: 'turbulence' });
        },
        /**
         * 直接写 2D r32float 存储纹理第零 mip，默认 Perlin。
         * @param out 目标二维 r32float 存储纹理，尺寸决定写入范围。
         * @param options 网格采样选项，默认 mode 为 'perlin'。
         */
        generateTexture2D(out: GPUTexture, options: NoiseBatchOptions = {}) { texture(2, out, options); },
        /**
         * 直接写 3D r32float 存储纹理第零 mip，密度纹理可指定 mode: 'fbm'。
         * @param out 目标三维 r32float 存储纹理，尺寸决定写入范围。
         * @param options 网格采样选项，默认 mode 为 'perlin'；密度纹理可指定 'fbm'。
         */
        generateTexture3D(out: GPUTexture, options: NoiseBatchOptions = {}) { texture(3, out, options); },
        /**
         * 写 width × height 个连续 f32，x 变化最快，默认 fbm。
         * @param out 目标存储缓冲区，容量至少 width * height 个 f32。
         * @param width 网格宽度（正整数）。
         * @param height 网格高度（正整数）。
         * @param options 网格采样选项，默认 mode 为 'fbm'。
         */
        generateHeightMap(out: GPUBuffer, width: number, height: number, options: NoiseBatchOptions = {}) {
            checkStorage(out, noiseSize(width, height, 1) * 4);
            dispatch(2, 'grid', [out], width, height, 1, options, 'fbm');
        },
        /**
         * 写 width × height × depth 个连续 f32，x 变化最快，默认 fbm。
         * @param out 目标存储缓冲区，容量至少 width * height * depth 个 f32。
         * @param width 网格宽度（正整数）。
         * @param height 网格高度（正整数）。
         * @param depth 网格深度（正整数）。
         * @param options 网格采样选项，默认 mode 为 'fbm'。
         */
        generateDensityField(out: GPUBuffer, width: number, height: number, depth: number, options: NoiseBatchOptions = {}) {
            checkStorage(out, noiseSize(width, height, depth) * 4);
            dispatch(3, 'grid', [out], width, height, depth, options, 'fbm');
        }
    };
}
