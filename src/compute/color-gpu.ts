/// <reference types="@webgpu/types" preserve="true" />
import { checkStorage, type GPURecorder } from './gpu.js';

const transfer = `
fn decode(v: vec3f) -> vec3f {
    let a = abs(v);
    let hi = sign(v) * pow((a + 0.055) / 1.055, vec3f(2.4));
    return select(hi, v / 12.92, a <= vec3f(0.04045));
}
fn encode(v: vec3f) -> vec3f {
    let a = abs(v);
    let hi = sign(v) * (1.055 * pow(a, vec3f(1.0 / 2.4)) - 0.055);
    return select(hi, v * 12.92, a <= vec3f(0.0031308));
}`;

// 按位编解码，不需要 shader-f16；避免驱动冲零或为 NaN 选择不同载荷。
const half = `
fn toHalf(bits: u32) -> u32 {
    let mag = bits & 0x7fffffffu;
    let s = (bits >> 16u) & 0x8000u;
    if (mag > 0x7f800000u) { return 0x7e00u; }
    if (mag >= 0x477ff000u) { return s | 0x7c00u; }
    if (mag <= 0x33000000u) { return s; }
    if (mag < 0x38800000u) {
        let shift = 126u - (mag >> 23u);
        let m = (mag & 0x7fffffu) | 0x800000u;
        let bias = (1u << (shift - 1u)) - 1u + ((m >> shift) & 1u);
        return s | ((m + bias) >> shift);
    }
    return s | ((mag - 0x38000000u + 4095u + ((mag >> 13u) & 1u)) >> 13u);
}
fn fromHalf(h: u32) -> u32 {
    let s = (h & 0x8000u) << 16u;
    let m = h & 1023u;
    let e = (h >> 10u) & 31u;
    if (e == 0u) { return s | bitcast<u32>(f32(m) * 0x1p-24); }
    if (e == 31u) { return s | 0x7f800000u | (m << 13u); }
    return s | ((e + 112u) << 23u) | (m << 13u);
}`;

// 24 位有效数字乘 255 仍可放入 u32。先保留首个小数位再加一右移，
// 避免 f32 的乘法恰好把接近半整数的值舍入到半整数。
const byte = `
fn unorm8(x: u32) -> u32 {
    if (x > 0x7f800000u || x < 0x3b000000u) { return 0u; }
    if (x >= 0x3f800000u) { return 255u; }
    let m = (x & 0x7fffffu) | 0x800000u;
    return (((m * 255u) >> (149u - (x >> 23u))) + 1u) >> 1u;
}`;

const rgb = {
    sRGBToLinear: `let result = decode(c);`,
    linearToSRGB: `let result = encode(c);`,
    rgbToOKLab: `
        let r = decode(c);
        let lms = vec3f(dot(r, vec3f(0.4122214708, 0.5363325363, 0.0514459929)),
                        dot(r, vec3f(0.2119034982, 0.6806995451, 0.1073969566)),
                        dot(r, vec3f(0.0883024619, 0.2817188376, 0.6299787005)));
        let v = sign(lms) * pow(abs(lms), vec3f(1.0 / 3.0));
        let result = vec3f(dot(v, vec3f(0.2104542553, 0.793617785, -0.0040720468)),
                           dot(v, vec3f(1.9779984951, -2.428592205, 0.4505937099)),
                           dot(v, vec3f(0.0259040371, 0.7827717662, -0.808675766)));`,
    okLabToRGB: `
        let a = vec3f(dot(c, vec3f(1, 0.3963377774, 0.2158037573)),
                      dot(c, vec3f(1, -0.1055613458, -0.0638541728)),
                      dot(c, vec3f(1, -0.0894841775, -1.291485548)));
        let v = a * a * a;
        let result = encode(vec3f(dot(v, vec3f(4.0767416621, -3.3077115913, 0.2309699292)),
                                  dot(v, vec3f(-1.2684380046, 2.6097574011, -0.3413193965)),
                                  dot(v, vec3f(-0.0041960863, -0.7034186147, 1.707614701))));`,
    premultiply: `let result = c * v4.w;`,
    unpremultiply: `
        let bits = bitcast<u32>(v4.w) & 0x7fffffffu;
        if (bits == 0u || bits > 0x7f800000u) { dst[i] = vec4f(0); return; }
        let result = c / v4.w;`,
    reinhard: `
        let x = clamp(c, vec3f(0), vec3f(1e20));
        let result = x / (1.0 + x);`,
    aces: `
        let x = clamp(c, vec3f(0), vec3f(8));
        let result = min(vec3f(1), x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14));`
};

/** 计算着色器使用的存储格式。 */
type Format = 'u32' | 'f32' | 'vec4f' | 'vec4u' | 'xyz' | 'half';
const widths = { u32: 4, f32: 4, vec4f: 16, vec4u: 16, xyz: 12, half: 2 };
/**
 * 将逻辑存储格式映射为 WGSL 存储元素类型。
 * @param fmt 逻辑存储格式。
 * @returns 对应的 WGSL 存储类型名。
 */
const storage = (fmt: Format) => fmt === 'xyz' ? 'f32' : fmt === 'half' ? 'u32' : fmt;

/**
 * 工厂返回常驻 GPU 的颜色及压缩操作。参数均为 (输入、输出、记录数)，输入输出不能为同一个缓冲。
 * 颜色/四元数每条 16 字节、法线每条 12 字节、打包字每条 4 字节。半精度按标量计数，
 * 两个值共一字，奇数尾部需补齐至 4 字节。常驻输入的有效性由调用者保证。
 * @param rec GPU 记录器，用于校验缓冲区并按设备上限提交计算分派。
 * @returns 包含颜色转换、色调映射及打包压缩操作的常驻 GPU 对象。
 */
export function createColorGPU(rec: GPURecorder) {
    /**
     * 构建并编译一个 WGSL 计算内核的执行函数。
     * @param key 操作标识，用于记录器与内核调度。
     * @param input 输入存储格式。
     * @param output 输出存储格式。
     * @param body 每条记录对应的 WGSL 核心语句。
     * @param helpers 可选的 WGSL 辅助函数源码，默认空字符串。
     * @returns 接收输入缓冲区、输出缓冲区和记录数的 GPU 执行函数。
     */
    function kernel(key: string, input: Format, output: Format, body: string, helpers = '') {
        const code = `
@group(0) @binding(0) var<storage, read> src: array<${storage(input)}>;
@group(0) @binding(1) var<storage, read_write> dst: array<${storage(output)}>;
@group(0) @binding(2) var<uniform> params: vec4u;
${helpers}
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let i = id.x + id.y * params.z;
    if (i >= params.y) { return; }
    ${body}
}`;
        return (source: GPUBuffer, target: GPUBuffer, count: number) => {
            if (!Number.isSafeInteger(count) || count < 0 || count > 0x3fffffff) throw new RangeError('记录数无效');
            if (source === target) throw new RangeError('输入与输出 GPUBuffer 不能相同');
            checkStorage(source, 4 * Math.ceil(count * widths[input] / 4));
            checkStorage(target, 4 * Math.ceil(count * widths[output] / 4));
            if (!count) return;
            const n = output === 'half' ? Math.ceil(count / 2) : count;
            const groups = Math.ceil(n / 64), limit = rec.device.limits.maxComputeWorkgroupsPerDimension;
            const x = Math.min(groups, limit), y = Math.ceil(groups / x);
            if (y > limit) throw new RangeError('超出工作组数量限制');
            rec.dispatch({ key, code, bindings: [source, target], groups: [x, y], params: new Uint32Array([count, n, x * 64, 0]) });
        };
    }
    /**
     * 创建基于 `vec4f` 且保持 Alpha 分量的颜色操作执行函数。
     * @param op 颜色操作名称，对应 `rgb` 表中的 WGSL 转换或色调映射片段。
     * @returns 接收输入缓冲区、输出缓冲区和记录数的 GPU 执行函数。
     */
    function color(op: keyof typeof rgb) {
        return kernel(`color.${op}`, 'vec4f', 'vec4f', `
            let v4 = src[i]; let c = v4.xyz;
            ${rgb[op]}
            dst[i] = vec4f(result, v4.w);`, transfer);
    }
    const reinhard = color('reinhard'), aces = color('aces');
    return {
        /**
         * sRGB → 线性 RGB，保持 Alpha。
         * @param source 输入 GPU 缓冲区，每条记录为 RGBA `vec4f`。
         * @param target 输出 GPU 缓冲区，不能与 source 相同。
         * @param count 颜色记录数。
         */
        sRGBToLinear: color('sRGBToLinear'),
        /**
         * 线性 RGB → sRGB，保持 Alpha。
         * @param source 输入 GPU 缓冲区，每条记录为 RGBA `vec4f`。
         * @param target 输出 GPU 缓冲区，不能与 source 相同。
         * @param count 颜色记录数。
         */
        linearToSRGB: color('linearToSRGB'),
        /**
         * RGBA → OKLabα。
         * @param source 输入 GPU 缓冲区，每条记录为 RGBA `vec4f`。
         * @param target 输出 GPU 缓冲区，不能与 source 相同。
         * @param count 颜色记录数。
         */
        rgbToOKLab: color('rgbToOKLab'),
        /**
         * OKLabα → RGBA。
         * @param source 输入 GPU 缓冲区，每条记录为 OKLabα `vec4f`。
         * @param target 输出 GPU 缓冲区，不能与 source 相同。
         * @param count 颜色记录数。
         */
        okLabToRGB: color('okLabToRGB'),
        /**
         * 预乘 Alpha。
         * @param source 输入 GPU 缓冲区，每条记录为 RGBA `vec4f`。
         * @param target 输出 GPU 缓冲区，不能与 source 相同。
         * @param count 颜色记录数。
         */
        premultiply: color('premultiply'),
        /**
         * 反预乘 Alpha，零 Alpha 写透明黑。
         * @param source 输入 GPU 缓冲区，每条记录为预乘 RGBA `vec4f`。
         * @param target 输出 GPU 缓冲区，不能与 source 相同。
         * @param count 颜色记录数。
         */
        unpremultiply: color('unpremultiply'),
        /**
         * Reinhard 或 ACES 映射线性 RGBA。
         * @param src 输入 GPU 缓冲区，每条记录为线性 RGBA `vec4f`。
         * @param out 输出 GPU 缓冲区，不能与 src 相同。
         * @param count 颜色记录数。
         * @param method 色调映射方式，默认 `'reinhard'`。
         */
        toneMap(src: GPUBuffer, out: GPUBuffer, count: number, method: 'reinhard' | 'aces' = 'reinhard') {
            if (method !== 'reinhard' && method !== 'aces') throw new RangeError('未知色调映射方式');
            (method === 'aces' ? aces : reinhard)(src, out, count);
        },
        /**
         * binary32 → binary16，奇数尾字高位清零。
         * @param source 输入 GPU 缓冲区，按 `u32` 字存放 binary32 标量。
         * @param target 输出 GPU 缓冲区，每字存放两个 binary16 值。
         * @param count 输入的 binary32 标量数量。
         */
        float32ToFloat16: kernel('packing.float32ToFloat16', 'u32', 'half', `
            let j = i * 2u;
            var bits = toHalf(src[j]);
            if (j + 1u < params.x) { bits |= toHalf(src[j + 1u]) << 16u; }
            dst[i] = bits;`, half),
        /**
         * binary16 → binary32。
         * @param source 输入 GPU 缓冲区，每字存放两个 binary16 值。
         * @param target 输出 GPU 缓冲区，按 `u32` 字存放 binary32 标量。
         * @param count 输出的 binary32 标量数量。
         */
        float16ToFloat32: kernel('packing.float16ToFloat32', 'half', 'u32', `
            dst[i] = fromHalf((src[i >> 1u] >> ((i & 1u) * 16u)) & 65535u);`, half),
        /**
         * RGBA → 低位为 R 的 UNORM8 字，NaN 写零。
         * @param source 输入 GPU 缓冲区，每条记录为 RGBA `vec4f`。
         * @param target 输出 GPU 缓冲区，每个记录写入一个打包字。
         * @param count 输入颜色记录数。
         */
        packRGBA8: kernel('packing.packRGBA8', 'vec4u', 'u32', `
            let v = src[i];
            dst[i] = unorm8(v.x) | (unorm8(v.y) << 8u) | (unorm8(v.z) << 16u) | (unorm8(v.w) << 24u);`, byte),
        /**
         * UNORM8 字 → RGBA。
         * @param source 输入 GPU 缓冲区，每个记录读取一个打包字。
         * @param target 输出 GPU 缓冲区，每条记录为 RGBA `vec4f`。
         * @param count 待解包的颜色记录数。
         */
        unpackRGBA8: kernel('packing.unpackRGBA8', 'u32', 'vec4f', 'dst[i] = unpack4x8unorm(src[i]);'),
        /**
         * 有限非零 xyz → 八面体 SNORM16×2。
         * @param source 输入 GPU 缓冲区，每条记录紧排三个 `f32` 分量。
         * @param target 输出 GPU 缓冲区，每条记录写入一个打包字。
         * @param count 待编码的法线向量数。
         */
        encodeNormals: kernel('packing.encodeNormals', 'xyz', 'u32', `
            let j = 3u * i;
            let a = vec3f(src[j], src[j+1u], src[j+2u]);
            let v = a / max(max(abs(a.x), abs(a.y)), abs(a.z));
            let p = v.xy / dot(abs(v), vec3f(1));
            let folded = (1.0 - abs(p.yx)) * select(vec2f(1), vec2f(-1), a.xy < vec2f(0));
            let q = vec2u(vec2i(floor(select(p, folded, a.z < 0.0) * 32767.0 + 0.5)));
            dst[i] = (q.x & 65535u) | (q.y << 16u);`),
        /**
         * 八面体 SNORM16×2 → 紧排单位 xyz。
         * @param source 输入 GPU 缓冲区，每个记录读取一个打包字。
         * @param target 输出 GPU 缓冲区，每条记录紧排三个 `f32` 分量。
         * @param count 待解码的法线向量数。
         */
        decodeNormals: kernel('packing.decodeNormals', 'u32', 'xyz', `
            let p = unpack2x16snorm(src[i]);
            let z = 1.0 - abs(p.x) - abs(p.y);
            let t = vec2f(max(-z, 0.0));
            let n = normalize(vec3f(p + select(-t, t, p < vec2f(0)), z));
            let j = 3u * i;
            dst[j] = n.x; dst[j+1u] = n.y; dst[j+2u] = n.z;`),
        /**
         * 有限非零 xyzw → smallest-three。
         * @param source 输入 GPU 缓冲区，每条记录为 `vec4f`。
         * @param target 输出 GPU 缓冲区，每条记录写入一个 32 位打包字。
         * @param count 待压缩的四元数数量。
         */
        compressQuaternions: kernel('packing.compressQuaternions', 'vec4f', 'u32', `
            let a = src[i];
            var m = 0u;
            for (var k = 1u; k < 4u; k++) { if (abs(a[k]) > abs(a[m])) { m = k; } }
            let q = normalize(a / a[m]) * (511.0 * sqrt(2.0));
            var bits = m; var shift = 2u;
            for (var k = 0u; k < 4u; k++) {
                if (k != m) {
                    bits |= (u32(i32(floor(q[k] + 0.5))) & 1023u) << shift;
                    shift += 10u;
                }
            }
            dst[i] = bits;`),
        /**
         * smallest-three → 单位 xyzw。
         * @param source 输入 GPU 缓冲区，每个记录读取一个 32 位打包字。
         * @param target 输出 GPU 缓冲区，每条记录为单位四元数 `vec4f`。
         * @param count 待解压的四元数数量。
         */
        decompressQuaternions: kernel('packing.decompressQuaternions', 'u32', 'vec4f', `
            let bits = src[i]; let m = bits & 3u;
            var q = vec4f(0); var shift = 2u;
            for (var k = 0u; k < 4u; k++) {
                if (k != m) {
                    q[k] = f32(extractBits(i32(bits), shift, 10u)) / (511.0 * sqrt(2.0));
                    shift += 10u;
                }
            }
            q[m] = sqrt(max(0.0, 1.0 - dot(q, q)));
            dst[i] = q;`)
    };
}
