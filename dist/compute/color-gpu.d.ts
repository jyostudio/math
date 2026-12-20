/// <reference types="@webgpu/types" preserve="true" />
import { type GPURecorder } from './gpu.js';
/**
 * 工厂返回常驻 GPU 的颜色及压缩操作。参数均为 (输入、输出、记录数)，输入输出不能为同一个缓冲。
 * 颜色/四元数每条 16 字节、法线每条 12 字节、打包字每条 4 字节。半精度按标量计数，
 * 两个值共一字，奇数尾部需补齐至 4 字节。常驻输入的有效性由调用者保证。
 * @param rec GPU 记录器，用于校验缓冲区并按设备上限提交计算分派。
 * @returns 包含颜色转换、色调映射及打包压缩操作的常驻 GPU 对象。
 */
export declare function createColorGPU(rec: GPURecorder): {
    /**
     * sRGB → 线性 RGB，保持 Alpha。
     * @param source 输入 GPU 缓冲区，每条记录为 RGBA `vec4f`。
     * @param target 输出 GPU 缓冲区，不能与 source 相同。
     * @param count 颜色记录数。
     */
    sRGBToLinear: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * 线性 RGB → sRGB，保持 Alpha。
     * @param source 输入 GPU 缓冲区，每条记录为 RGBA `vec4f`。
     * @param target 输出 GPU 缓冲区，不能与 source 相同。
     * @param count 颜色记录数。
     */
    linearToSRGB: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * RGBA → OKLabα。
     * @param source 输入 GPU 缓冲区，每条记录为 RGBA `vec4f`。
     * @param target 输出 GPU 缓冲区，不能与 source 相同。
     * @param count 颜色记录数。
     */
    rgbToOKLab: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * OKLabα → RGBA。
     * @param source 输入 GPU 缓冲区，每条记录为 OKLabα `vec4f`。
     * @param target 输出 GPU 缓冲区，不能与 source 相同。
     * @param count 颜色记录数。
     */
    okLabToRGB: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * 预乘 Alpha。
     * @param source 输入 GPU 缓冲区，每条记录为 RGBA `vec4f`。
     * @param target 输出 GPU 缓冲区，不能与 source 相同。
     * @param count 颜色记录数。
     */
    premultiply: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * 反预乘 Alpha，零 Alpha 写透明黑。
     * @param source 输入 GPU 缓冲区，每条记录为预乘 RGBA `vec4f`。
     * @param target 输出 GPU 缓冲区，不能与 source 相同。
     * @param count 颜色记录数。
     */
    unpremultiply: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * Reinhard 或 ACES 映射线性 RGBA。
     * @param src 输入 GPU 缓冲区，每条记录为线性 RGBA `vec4f`。
     * @param out 输出 GPU 缓冲区，不能与 src 相同。
     * @param count 颜色记录数。
     * @param method 色调映射方式，默认 `'reinhard'`。
     */
    toneMap(src: GPUBuffer, out: GPUBuffer, count: number, method?: "reinhard" | "aces"): void;
    /**
     * binary32 → binary16，奇数尾字高位清零。
     * @param source 输入 GPU 缓冲区，按 `u32` 字存放 binary32 标量。
     * @param target 输出 GPU 缓冲区，每字存放两个 binary16 值。
     * @param count 输入的 binary32 标量数量。
     */
    float32ToFloat16: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * binary16 → binary32。
     * @param source 输入 GPU 缓冲区，每字存放两个 binary16 值。
     * @param target 输出 GPU 缓冲区，按 `u32` 字存放 binary32 标量。
     * @param count 输出的 binary32 标量数量。
     */
    float16ToFloat32: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * RGBA → 低位为 R 的 UNORM8 字，NaN 写零。
     * @param source 输入 GPU 缓冲区，每条记录为 RGBA `vec4f`。
     * @param target 输出 GPU 缓冲区，每个记录写入一个打包字。
     * @param count 输入颜色记录数。
     */
    packRGBA8: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * UNORM8 字 → RGBA。
     * @param source 输入 GPU 缓冲区，每个记录读取一个打包字。
     * @param target 输出 GPU 缓冲区，每条记录为 RGBA `vec4f`。
     * @param count 待解包的颜色记录数。
     */
    unpackRGBA8: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * 有限非零 xyz → 八面体 SNORM16×2。
     * @param source 输入 GPU 缓冲区，每条记录紧排三个 `f32` 分量。
     * @param target 输出 GPU 缓冲区，每条记录写入一个打包字。
     * @param count 待编码的法线向量数。
     */
    encodeNormals: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * 八面体 SNORM16×2 → 紧排单位 xyz。
     * @param source 输入 GPU 缓冲区，每个记录读取一个打包字。
     * @param target 输出 GPU 缓冲区，每条记录紧排三个 `f32` 分量。
     * @param count 待解码的法线向量数。
     */
    decodeNormals: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * 有限非零 xyzw → smallest-three。
     * @param source 输入 GPU 缓冲区，每条记录为 `vec4f`。
     * @param target 输出 GPU 缓冲区，每条记录写入一个 32 位打包字。
     * @param count 待压缩的四元数数量。
     */
    compressQuaternions: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
    /**
     * smallest-three → 单位 xyzw。
     * @param source 输入 GPU 缓冲区，每个记录读取一个 32 位打包字。
     * @param target 输出 GPU 缓冲区，每条记录为单位四元数 `vec4f`。
     * @param count 待解压的四元数数量。
     */
    decompressQuaternions: (source: GPUBuffer, target: GPUBuffer, count: number) => void;
};
