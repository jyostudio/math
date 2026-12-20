import { canGPU, measureJS, runGPU, trySIMD } from './runtime.js';

/** 支持的色调映射方式。 */
type Tone = 'reinhard' | 'aces';
/** 颜色批处理支持的操作名称。 */
type Transform = 'sRGBToLinear' | 'linearToSRGB' | 'rgbToOKLab' | 'okLabToRGB' | 'premultiply' | 'unpremultiply' | 'toneMap';

/**
 * 将单个 sRGB 分量解码为线性分量，负值按奇对称扩展。
 * @param v sRGB 分量值。
 * @returns 解码后的线性分量。
 */
function decode(v: number) {
    const x = Math.abs(v);
    return x <= 0.04045 ? v / 12.92 : Math.sign(v) * ((x + 0.055) / 1.055) ** 2.4;
}
/**
 * 将单个线性分量编码为 sRGB 分量，负值按奇对称扩展。
 * @param v 线性分量值。
 * @returns 编码后的 sRGB 分量。
 */
function encode(v: number) {
    const x = Math.abs(v);
    return x <= 0.0031308 ? 12.92 * v : Math.sign(v) * (1.055 * x ** (1 / 2.4) - 0.055);
}
/**
 * 对单个 HDR 分量应用 Reinhard 映射。
 * @param x 待映射的分量。
 * @returns 映射到 `[0, 1]` 的分量。
 */
function reinhard(x: number) { return x <= 0 ? 0 : x === Infinity ? 1 : x / (1 + x); }
/**
 * 对单个 HDR 分量应用 ACES 色调映射。
 * @param x 待映射的分量。
 * @returns 映射到 `[0, 1]` 的分量。
 */
function aces(x: number) {
    return x <= 0 ? 0 : x >= 8 ? 1 : Math.min(1, x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14));
}

/**
 * 校验颜色批处理参数并准备执行上下文。
 * @param op 要执行的颜色操作。
 * @param source 输入 RGBA 或 Labα 浮点数组，长度必须为 4 的倍数。
 * @param target 可选输出数组；省略时分配与输入等长的新数组，传入时长度必须与输入一致。
 * @param method 色调映射方式，默认 `'reinhard'`。
 * @returns 包含操作、映射方式、输入输出数组、任务键和记录数的执行上下文对象。
 */
function prepare(op: Transform, source: Float32Array, target?: Float32Array, method: Tone = 'reinhard') {
    if (!(source instanceof Float32Array)) throw new TypeError('颜色必须为 Float32Array');
    if (source.length % 4) throw new RangeError('颜色记录必须包含四个分量');
    if (method !== 'reinhard' && method !== 'aces') throw new RangeError('未知色调映射方式');
    const out = target === undefined ? new Float32Array(source.length) : target;
    if (!(out instanceof Float32Array)) throw new TypeError('颜色输出必须为 Float32Array');
    if (out.length !== source.length) throw new RangeError('颜色输出长度不匹配');
    return {
        /** 要执行的颜色操作。 */
        op,
        /** 色调映射方式。 */
        method,
        /** 输入颜色数组。 */
        source,
        /** 接收结果的输出颜色数组。 */
        out,
        /** 用于调度 SIMD 或 GPU 实现的任务标识。 */
        key: `color.${op}`,
        /** 输入中的颜色记录数。 */
        count: source.length / 4
    };
}

/**
 * 使用 SIMD 或 JavaScript 回退在 CPU 上执行颜色批处理。
 * @param job 由 `prepare` 生成的输入输出与操作上下文。
 * @returns 写入结果后的输出数组。
 */
function cpu(job: ReturnType<typeof prepare>) {
    const { op, method, source, out, count, key } = job;
    const kernel = op === 'toneMap' ? method : op;
    if (trySIMD(key, count, `color_${kernel}`, [source], [out], [count])) return out;
    return measureJS(key, count, () => {
        const src = source.buffer === out.buffer && source.byteOffset !== out.byteOffset &&
            source.byteOffset < out.byteOffset + out.byteLength && out.byteOffset < source.byteOffset + source.byteLength
            ? source.slice() : source;
        const channel = op === 'sRGBToLinear' ? decode : op === 'linearToSRGB' ? encode : method === 'aces' ? aces : reinhard;
        for (let i = 0; i < src.length; i += 4) {
            const x = src[i], y = src[i + 1], z = src[i + 2], alpha = src[i + 3];
            out[i + 3] = alpha;
            switch (op) {
                case 'premultiply':
                    out[i] = x * alpha; out[i + 1] = y * alpha; out[i + 2] = z * alpha;
                    break;
                case 'unpremultiply':
                    if (!alpha) out[i] = out[i + 1] = out[i + 2] = out[i + 3] = 0;
                    else { out[i] = x / alpha; out[i + 1] = y / alpha; out[i + 2] = z / alpha; }
                    break;
                case 'rgbToOKLab': {
                    const r = decode(x), g = decode(y), b = decode(z);
                    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
                    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
                    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
                    out[i] = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
                    out[i + 1] = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
                    out[i + 2] = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
                    break;
                }
                case 'okLabToRGB': {
                    const l = (x + 0.3963377774 * y + 0.2158037573 * z) ** 3;
                    const m = (x - 0.1055613458 * y - 0.0638541728 * z) ** 3;
                    const s = (x - 0.0894841775 * y - 1.291485548 * z) ** 3;
                    out[i] = encode(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
                    out[i + 1] = encode(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
                    out[i + 2] = encode(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
                    break;
                }
                default:
                    out[i] = channel(x); out[i + 1] = channel(y); out[i + 2] = channel(z);
            }
        }
        return out;
    });
}

/**
 * 异步执行颜色批处理，优先尝试 GPU，不可用时回退到 CPU。
 * @param op 要执行的颜色操作。
 * @param src 输入 RGBA 或 Labα 浮点数组。
 * @param out 可选输出数组；省略时分配等长新数组。
 * @param method 色调映射方式，省略时默认 `'reinhard'`。
 * @returns 完成计算后解析为输出数组的 Promise。
 */
async function dispatch(op: Transform, src: Float32Array, out?: Float32Array, method?: Tone) {
    const job = prepare(op, src, out, method);
    if (canGPU(job.key, job.count)) {
        const { createColorGPU } = await import('./color-gpu.js');
        if (await runGPU(job.key, job.count, [src], job.out, (rec, [a], b) => {
            const gpu = createColorGPU(rec);
            if (op === 'sRGBToLinear') gpu.sRGBToLinear(a, b, job.count);
            else if (op === 'linearToSRGB') gpu.linearToSRGB(a, b, job.count);
            else if (op === 'rgbToOKLab') gpu.rgbToOKLab(a, b, job.count);
            else if (op === 'okLabToRGB') gpu.okLabToRGB(a, b, job.count);
            else if (op === 'premultiply') gpu.premultiply(a, b, job.count);
            else if (op === 'unpremultiply') gpu.unpremultiply(a, b, job.count);
            else gpu.toneMap(a, b, job.count, job.method);
        })) return job.out;
    }
    return cpu(job);
}

/**
 * 连续 Float32 RGBA / Labα，每条四个分量，除反预乘的透明黑情况外保留 Alpha。
 * 省略 out 分配新数组；支持原地与部分交叠。Async 优先 WebGPU，完成前勿修改缓冲。
 * JS 使用双精度中间值；SIMD 和 GPU 使用 f32，幂函数、极小数和相消处不保证逐位一致。
 * 超出 [0,1] 的颜色不自动裁剪；需要 IEEE 非有限值传播时宜选 CPU 而非 WebGPU。
 */
export class ColorBatch {
    /**
     * 将 sRGB 解码为线性 RGB；负数按奇对称扩展。
     * @param src 输入 sRGB RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 线性 RGBA 输出数组。
     */
    static sRGBToLinear(src: Float32Array, out?: Float32Array) { return cpu(prepare('sRGBToLinear', src, out)); }
    /**
     * 将线性 RGB 编码为 sRGB。
     * @param src 输入线性 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns sRGB RGBA 输出数组。
     */
    static linearToSRGB(src: Float32Array, out?: Float32Array) { return cpu(prepare('linearToSRGB', src, out)); }
    /**
     * 将 sRGB 转换为 OKLab；色轴 a 和透明度分列第二、第四分量。
     * @param src 输入 sRGB RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns OKLabα 输出数组。
     */
    static rgbToOKLab(src: Float32Array, out?: Float32Array) { return cpu(prepare('rgbToOKLab', src, out)); }
    /**
     * 将 OKLabα 转换为 sRGB。
     * @param src 输入 OKLabα 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns sRGB RGBA 输出数组。
     */
    static okLabToRGB(src: Float32Array, out?: Float32Array) { return cpu(prepare('okLabToRGB', src, out)); }
    /**
     * 将 HDR 颜色映射到 `[0, 1]`；默认使用 Reinhard，允许省略 out 直接传入 `'aces'`。
     * @param src 输入 HDR RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组，也可直接传入 `'reinhard'` 或 `'aces'` 指定映射方式。
     * @param method 色调映射方式，默认 `'reinhard'`；当 out 为映射方式字符串时忽略。
     * @returns 映射后的 RGBA 输出数组。
     */
    static toneMap(src: Float32Array, out?: Float32Array | Tone, method?: Tone) {
        return cpu(typeof out === 'string' ? prepare('toneMap', src, undefined, out) : prepare('toneMap', src, out, method));
    }
    /**
     * 将 RGB 分量乘以 Alpha，Alpha 保持不变。
     * @param src 输入 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 预乘 Alpha 后的 RGBA 输出数组。
     */
    static premultiply(src: Float32Array, out?: Float32Array) { return cpu(prepare('premultiply', src, out)); }
    /**
     * 将 RGB 分量除以 Alpha；Alpha 为零或 NaN 时写透明黑。
     * @param src 输入预乘 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 反预乘后的 RGBA 输出数组。
     */
    static unpremultiply(src: Float32Array, out?: Float32Array) { return cpu(prepare('unpremultiply', src, out)); }

    /**
     * 异步将 sRGB 解码为线性 RGB，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入 sRGB RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为线性 RGBA 输出数组的 Promise。
     */
    static sRGBToLinearAsync(src: Float32Array, out?: Float32Array) { return dispatch('sRGBToLinear', src, out); }
    /**
     * 异步将线性 RGB 编码为 sRGB，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入线性 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为 sRGB RGBA 输出数组的 Promise。
     */
    static linearToSRGBAsync(src: Float32Array, out?: Float32Array) { return dispatch('linearToSRGB', src, out); }
    /**
     * 异步将 sRGB 转换为 OKLabα，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入 sRGB RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为 OKLabα 输出数组的 Promise。
     */
    static rgbToOKLabAsync(src: Float32Array, out?: Float32Array) { return dispatch('rgbToOKLab', src, out); }
    /**
     * 异步将 OKLabα 转换为 sRGB，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入 OKLabα 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为 sRGB RGBA 输出数组的 Promise。
     */
    static okLabToRGBAsync(src: Float32Array, out?: Float32Array) { return dispatch('okLabToRGB', src, out); }
    /**
     * 异步将 HDR 颜色映射到 `[0, 1]`，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入 HDR RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组，也可直接传入 `'reinhard'` 或 `'aces'` 指定映射方式。
     * @param method 色调映射方式，默认 `'reinhard'`；当 out 为映射方式字符串时忽略。
     * @returns 解析为映射后 RGBA 输出数组的 Promise。
     */
    static toneMapAsync(src: Float32Array, out?: Float32Array | Tone, method?: Tone) {
        return typeof out === 'string' ? dispatch('toneMap', src, undefined, out) : dispatch('toneMap', src, out, method);
    }
    /**
     * 异步将 RGB 乘以 Alpha，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为预乘 Alpha 后 RGBA 输出数组的 Promise。
     */
    static premultiplyAsync(src: Float32Array, out?: Float32Array) { return dispatch('premultiply', src, out); }
    /**
     * 异步将预乘 RGB 除以 Alpha，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入预乘 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为反预乘后 RGBA 输出数组的 Promise。
     */
    static unpremultiplyAsync(src: Float32Array, out?: Float32Array) { return dispatch('unpremultiply', src, out); }
}
