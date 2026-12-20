/** 支持的色调映射方式。 */
type Tone = 'reinhard' | 'aces';
/**
 * 连续 Float32 RGBA / Labα，每条四个分量，除反预乘的透明黑情况外保留 Alpha。
 * 省略 out 分配新数组；支持原地与部分交叠。Async 优先 WebGPU，完成前勿修改缓冲。
 * JS 使用双精度中间值；SIMD 和 GPU 使用 f32，幂函数、极小数和相消处不保证逐位一致。
 * 超出 [0,1] 的颜色不自动裁剪；需要 IEEE 非有限值传播时宜选 CPU 而非 WebGPU。
 */
export declare class ColorBatch {
    /**
     * 将 sRGB 解码为线性 RGB；负数按奇对称扩展。
     * @param src 输入 sRGB RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 线性 RGBA 输出数组。
     */
    static sRGBToLinear(src: Float32Array, out?: Float32Array): Float32Array<ArrayBufferLike>;
    /**
     * 将线性 RGB 编码为 sRGB。
     * @param src 输入线性 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns sRGB RGBA 输出数组。
     */
    static linearToSRGB(src: Float32Array, out?: Float32Array): Float32Array<ArrayBufferLike>;
    /**
     * 将 sRGB 转换为 OKLab；色轴 a 和透明度分列第二、第四分量。
     * @param src 输入 sRGB RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns OKLabα 输出数组。
     */
    static rgbToOKLab(src: Float32Array, out?: Float32Array): Float32Array<ArrayBufferLike>;
    /**
     * 将 OKLabα 转换为 sRGB。
     * @param src 输入 OKLabα 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns sRGB RGBA 输出数组。
     */
    static okLabToRGB(src: Float32Array, out?: Float32Array): Float32Array<ArrayBufferLike>;
    /**
     * 将 HDR 颜色映射到 `[0, 1]`；默认使用 Reinhard，允许省略 out 直接传入 `'aces'`。
     * @param src 输入 HDR RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组，也可直接传入 `'reinhard'` 或 `'aces'` 指定映射方式。
     * @param method 色调映射方式，默认 `'reinhard'`；当 out 为映射方式字符串时忽略。
     * @returns 映射后的 RGBA 输出数组。
     */
    static toneMap(src: Float32Array, out?: Float32Array | Tone, method?: Tone): Float32Array<ArrayBufferLike>;
    /**
     * 将 RGB 分量乘以 Alpha，Alpha 保持不变。
     * @param src 输入 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 预乘 Alpha 后的 RGBA 输出数组。
     */
    static premultiply(src: Float32Array, out?: Float32Array): Float32Array<ArrayBufferLike>;
    /**
     * 将 RGB 分量除以 Alpha；Alpha 为零或 NaN 时写透明黑。
     * @param src 输入预乘 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 反预乘后的 RGBA 输出数组。
     */
    static unpremultiply(src: Float32Array, out?: Float32Array): Float32Array<ArrayBufferLike>;
    /**
     * 异步将 sRGB 解码为线性 RGB，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入 sRGB RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为线性 RGBA 输出数组的 Promise。
     */
    static sRGBToLinearAsync(src: Float32Array, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步将线性 RGB 编码为 sRGB，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入线性 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为 sRGB RGBA 输出数组的 Promise。
     */
    static linearToSRGBAsync(src: Float32Array, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步将 sRGB 转换为 OKLabα，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入 sRGB RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为 OKLabα 输出数组的 Promise。
     */
    static rgbToOKLabAsync(src: Float32Array, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步将 OKLabα 转换为 sRGB，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入 OKLabα 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为 sRGB RGBA 输出数组的 Promise。
     */
    static okLabToRGBAsync(src: Float32Array, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步将 HDR 颜色映射到 `[0, 1]`，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入 HDR RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组，也可直接传入 `'reinhard'` 或 `'aces'` 指定映射方式。
     * @param method 色调映射方式，默认 `'reinhard'`；当 out 为映射方式字符串时忽略。
     * @returns 解析为映射后 RGBA 输出数组的 Promise。
     */
    static toneMapAsync(src: Float32Array, out?: Float32Array | Tone, method?: Tone): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步将 RGB 乘以 Alpha，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为预乘 Alpha 后 RGBA 输出数组的 Promise。
     */
    static premultiplyAsync(src: Float32Array, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步将预乘 RGB 除以 Alpha，优先使用 WebGPU，完成前勿修改缓冲。
     * @param src 输入预乘 RGBA 浮点数组，每条记录四个分量。
     * @param out 可选输出数组；省略时分配等长新数组。
     * @returns 解析为反预乘后 RGBA 输出数组的 Promise。
     */
    static unpremultiplyAsync(src: Float32Array, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
}
export {};
