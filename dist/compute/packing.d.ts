/**
 * 紧排缓冲编解码。省略 out 时分配新数组，传入时必须长度精确匹配，可交叠。
 * Async 优先尝试 WebGPU，回退到 SIMD/JS；完成前不要再修改输入或输出。
 * 法线/四元数须有限且非零；GPU 以 f32 归一化，量化边界可能与 CPU 相差一个单位。
 */
export declare class PackingBatch {
    /**
     * binary32 → binary16 位模式，最近偶数舍入，保留 ±0、次正规数、±∞，NaN 统一为 0x7e00。
     * @param src 输入的 Float32Array，每条记录一个浮点数。
     * @param out 可选的 Uint16Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 保存 binary16 位模式的输出数组。
     */
    static float32ToFloat16(src: Float32Array, out?: Uint16Array): Uint16Array<ArrayBufferLike>;
    /**
     * 精确展开 binary16，NaN 不保证载荷。
     * @param src 输入的 Uint16Array，每条记录一个 binary16 位模式。
     * @param out 可选的 Float32Array 输出数组，长度须与输入相同；省略时分配新数组。
     * @returns 保存展开后单精度浮点数的输出数组。
     */
    static float16ToFloat32(src: Uint16Array, out?: Float32Array): Float32Array<ArrayBufferLike>;
    /**
     * RGBA → 一字，R 在低八位。饱和到 [0,1] 后四舍五入，NaN 写零。
     * @param src 输入的 Float32Array，每条记录包含四个 RGBA 分量。
     * @param out 可选的 Uint32Array 输出数组，长度须为记录数；省略时分配新数组。
     * @returns 保存打包后 32 位 RGBA 字的输出数组。
     */
    static packRGBA8(src: Float32Array, out?: Uint32Array): Uint32Array<ArrayBufferLike>;
    /**
     * 一字 → RGBA，分量在 [0,1]。
     * @param src 输入的 Uint32Array，每条记录一个打包的 RGBA 字。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的四倍；省略时分配新数组。
     * @returns 保存解包后 RGBA 分量的输出数组。
     */
    static unpackRGBA8(src: Uint32Array, out?: Float32Array): Float32Array<ArrayBufferLike>;
    /**
     * xyz → PackedNormal（八面体投影，2×SNORM16）。
     * @param src 输入的 Float32Array，每条记录三个 xyz 分量，且须有限非零。
     * @param out 可选的 Uint32Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 保存 PackedNormal 的输出数组。
     */
    static encodeNormals(src: Float32Array, out?: Uint32Array): Uint32Array<ArrayBufferLike>;
    /**
     * PackedNormal → 单位 xyz，每条三个浮点数。
     * @param src 输入的 Uint32Array，每条记录一个 PackedNormal。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的三倍；省略时分配新数组。
     * @returns 保存单位向量 xyz 分量的输出数组。
     */
    static decodeNormals(src: Uint32Array, out?: Float32Array): Float32Array<ArrayBufferLike>;
    /**
     * xyzw → PackedQuaternion，索引占最低两位，q 与 −q 编码相同。
     * @param src 输入的 Float32Array，每条记录四个 xyzw 四元数分量，且须有限非零。
     * @param out 可选的 Uint32Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 保存 PackedQuaternion 的输出数组。
     */
    static compressQuaternions(src: Float32Array, out?: Uint32Array): Uint32Array<ArrayBufferLike>;
    /**
     * PackedQuaternion → xyzw，被省略的分量取非负根。
     * @param src 输入的 Uint32Array，每条记录一个 PackedQuaternion。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的四倍；省略时分配新数组。
     * @returns 保存还原后 xyzw 四元数的输出数组。
     */
    static decompressQuaternions(src: Uint32Array, out?: Float32Array): Float32Array<ArrayBufferLike>;
    /**
     * 异步执行 binary32 → binary16 编码，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Float32Array，每条记录一个浮点数。
     * @param out 可选的 Uint16Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 解析为保存 binary16 位模式的输出数组的 Promise。
     */
    static float32ToFloat16Async(src: Float32Array, out?: Uint16Array): Promise<Uint16Array<ArrayBufferLike>>;
    /**
     * 异步执行 binary16 → binary32 解码，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Uint16Array，每条记录一个 binary16 位模式。
     * @param out 可选的 Float32Array 输出数组，长度须与输入相同；省略时分配新数组。
     * @returns 解析为保存展开后单精度浮点数的输出数组的 Promise。
     */
    static float16ToFloat32Async(src: Uint16Array, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步将 RGBA 分量的每条记录打包为一个 32 位字，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Float32Array，每条记录包含四个 RGBA 分量。
     * @param out 可选的 Uint32Array 输出数组，长度须为记录数；省略时分配新数组。
     * @returns 解析为保存打包后 32 位 RGBA 字的输出数组的 Promise。
     */
    static packRGBA8Async(src: Float32Array, out?: Uint32Array): Promise<Uint32Array<ArrayBufferLike>>;
    /**
     * 异步将每个打包的 RGBA 字解包为四个浮点分量，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Uint32Array，每条记录一个打包的 RGBA 字。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的四倍；省略时分配新数组。
     * @returns 解析为保存解包后 RGBA 分量的输出数组的 Promise。
     */
    static unpackRGBA8Async(src: Uint32Array, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步将每个单位 xyz 向量编码为 PackedNormal，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Float32Array，每条记录三个 xyz 分量，且须有限非零。
     * @param out 可选的 Uint32Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 解析为保存 PackedNormal 的输出数组的 Promise。
     */
    static encodeNormalsAsync(src: Float32Array, out?: Uint32Array): Promise<Uint32Array<ArrayBufferLike>>;
    /**
     * 异步将每个 PackedNormal 解码为单位 xyz 向量，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Uint32Array，每条记录一个 PackedNormal。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的三倍；省略时分配新数组。
     * @returns 解析为保存单位向量 xyz 分量的输出数组的 Promise。
     */
    static decodeNormalsAsync(src: Uint32Array, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
    /**
     * 异步将每条 xyzw 四元数压缩为 PackedQuaternion，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Float32Array，每条记录四个 xyzw 四元数分量，且须有限非零。
     * @param out 可选的 Uint32Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 解析为保存 PackedQuaternion 的输出数组的 Promise。
     */
    static compressQuaternionsAsync(src: Float32Array, out?: Uint32Array): Promise<Uint32Array<ArrayBufferLike>>;
    /**
     * 异步将每个 PackedQuaternion 还原为 xyzw 四元数，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Uint32Array，每条记录一个 PackedQuaternion。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的四倍；省略时分配新数组。
     * @returns 解析为保存还原后 xyzw 四元数的输出数组的 Promise。
     */
    static decompressQuaternionsAsync(src: Uint32Array, out?: Float32Array): Promise<Float32Array<ArrayBufferLike>>;
}
