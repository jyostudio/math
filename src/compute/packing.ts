import { canGPU, measureJS, runGPU, trySIMD } from './runtime.js';
import { Float16, encodeOctahedralNormal, decodeOctahedralNormal,
    encodeQuaternionSmallestThree, decodeQuaternionSmallestThree } from '../packing.js';

/** 编解码接口接受的底层类型化数组。 */
type Storage = Float32Array | Uint16Array | Uint32Array;
const F = Float32Array, H = Uint16Array, U = Uint32Array;
/** 各编解码操作对应的输入数组类型、输入步宽、输出数组类型与输出步宽。 */
const formats = {
    float32ToFloat16: [F, 1, H, 1], float16ToFloat32: [H, 1, F, 1],
    packRGBA8: [F, 4, U, 1], unpackRGBA8: [U, 1, F, 4],
    encodeNormals: [F, 3, U, 1], decodeNormals: [U, 1, F, 3],
    compressQuaternions: [F, 4, U, 1], decompressQuaternions: [U, 1, F, 4]
} as const;
/** `formats` 中定义的编解码操作名称。 */
type Codec = keyof typeof formats;

/** 一次批量编解码任务的完整调度信息。 */
type Job<T extends Storage> = {
    /** 编解码操作名称。 */
    op: Codec;
    /** 运行时采样与调度使用的任务键，格式为 `packing.<op>`。 */
    key: string;
    /** 输入记录数量。 */
    count: number;
    /** 待处理的源数组。 */
    source: Storage;
    /** 接收编码或解码结果的输出数组。 */
    out: T;
    /** GPU 路径能否安全执行：输入有限、非零且不含会导致着色器下溢的极小分量。 */
    gpuSafe: boolean;
};

/**
 * 校验操作数类型、记录完整性与输出长度，并构造编解码任务。
 * @param op 编解码操作名称。
 * @param source 待处理的源数组。
 * @param target 可选复用的输出数组；省略时按输出类型与所需长度分配。
 * @returns 已校验参数的编解码任务。
 */
function prepare<T extends Storage>(op: Codec, source: Storage, target?: T): Job<T> {
    const [Input, width, Output, stride] = formats[op];
    if (!(source instanceof Input)) throw new TypeError(`${op}: 需要 ${Input.name}`);
    const count = source.length / width;
    if (!Number.isInteger(count)) throw new RangeError(`${op}: 不完整的输入记录`);
    const out = target === undefined ? new Output(count * stride) as T : target;
    if (!(out instanceof Output)) throw new TypeError(`${op}: 输出应为 ${Output.name}`);
    if (out.length !== count * stride) throw new RangeError(`${op}: 输出长度不匹配`);
    // GPU 不能在着色器中抛出 JS 异常，先验证整个输入，避免部分写入。
    let gpuSafe = true;
    if (op === 'encodeNormals' || op === 'compressQuaternions') {
        for (let i = 0; i < source.length; i += width) {
            let max = 0;
            for (let k = 0; k < width; k++) {
                const x = Math.abs(source[i + k]);
                max = Math.max(max, x);
                if (x !== 0 && x < 2 ** -126) gpuSafe = false;
            }
            if (!max || !Number.isFinite(max)) throw new RangeError(`${op}: 记录必须有限且非零`);
        }
    }
    return {
        /** 编解码操作名称。 */
        op,
        /** 运行时任务键。 */
        key: `packing.${op}`,
        /** 输入记录数量。 */
        count,
        /** 待处理的源数组。 */
        source,
        /** 接收结果的输出数组。 */
        out,
        /** GPU 路径是否可安全执行。 */
        gpuSafe
    };
}

/**
 * 将浮点分量饱和到 [0,1] 并四舍五入为 0..255 的字节值。
 * @param x 待量化的浮点分量。
 * @returns 0 到 255 之间的整数。
 */
const byte = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 255);

/**
 * 在 CPU 上执行编解码任务：优先尝试 SIMD 内核，否则运行逐元素 JavaScript 实现。
 * @param job 已校验参数的编解码任务。
 * @returns 写入结果后的输出数组 `job.out`。
 */
function cpu<T extends Storage>(job: Job<T>): T {
    const { op, key, count, source, out } = job;
    if (trySIMD(key, count, `packing_${op}`, [source], [out], [count])) return out;
    return measureJS(key, count, () => {
        const a = source.buffer === out.buffer && source.byteOffset < out.byteOffset + out.byteLength &&
            out.byteOffset < source.byteOffset + source.byteLength ? source.slice() : source;
        switch (op) {
            case 'float32ToFloat16':
                for (let i = 0; i < count; i++) out[i] = Float16.encode(a[i]);
                break;
            case 'float16ToFloat32':
                for (let i = 0; i < count; i++) out[i] = Float16.decode(a[i]);
                break;
            case 'packRGBA8':
                for (let i = 0, p = 0; i < count; i++, p += 4)
                    out[i] = byte(a[p]) | byte(a[p + 1]) << 8 | byte(a[p + 2]) << 16 | byte(a[p + 3]) << 24;
                break;
            case 'unpackRGBA8':
                for (let i = 0, p = 0; i < count; i++, p += 4) {
                    const v = a[i];
                    out[p] = (v & 255) / 255; out[p + 1] = ((v >>> 8) & 255) / 255;
                    out[p + 2] = ((v >>> 16) & 255) / 255; out[p + 3] = (v >>> 24) / 255;
                }
                break;
            case 'encodeNormals':
                for (let i = 0, p = 0; i < count; i++, p += 3) {
                    const [x, y] = encodeOctahedralNormal(a[p], a[p + 1], a[p + 2]);
                    out[i] = (Math.round(x * 32767) & 65535) | (Math.round(y * 32767) << 16);
                }
                break;
            case 'decodeNormals':
                for (let i = 0; i < count; i++) {
                    const v = a[i];
                    out.set(decodeOctahedralNormal(Math.max(-1, (v << 16 >> 16) / 32767),
                        Math.max(-1, (v >> 16) / 32767)), i * 3);
                }
                break;
            case 'compressQuaternions': {
                const q = [0, 0, 0, 0];
                for (let i = 0, p = 0; i < count; i++, p += 4) {
                    q[0] = a[p]; q[1] = a[p + 1]; q[2] = a[p + 2]; q[3] = a[p + 3];
                    out[i] = encodeQuaternionSmallestThree(q);
                }
                break;
            }
            case 'decompressQuaternions':
                for (let i = 0; i < count; i++) out.set(decodeQuaternionSmallestThree(a[i]), 4 * i);
        }
        return out;
    });
}

/**
 * 异步派发编解码任务：条件允许时优先在 WebGPU 上执行，否则回退到 CPU 路径。
 * @param op 编解码操作名称。
 * @param src 待处理的源数组。
 * @param out 可选复用的输出数组；省略时自动分配。
 * @returns 解析为写入结果后的输出数组的 Promise。
 */
async function dispatch<T extends Storage>(op: Codec, src: Storage, out?: T): Promise<T> {
    const job = prepare(op, src, out);
    if (job.gpuSafe && canGPU(job.key, job.count)) {
        const { createColorGPU } = await import('./color-gpu.js');
        if (await runGPU(job.key, job.count, [src], job.out, (rec, [a], b) =>
            createColorGPU(rec)[op](a, b, job.count))) return job.out;
    }
    return cpu(job);
}

/**
 * 紧排缓冲编解码。省略 out 时分配新数组，传入时必须长度精确匹配，可交叠。
 * Async 优先尝试 WebGPU，回退到 SIMD/JS；完成前不要再修改输入或输出。
 * 法线/四元数须有限且非零；GPU 以 f32 归一化，量化边界可能与 CPU 相差一个单位。
 */
export class PackingBatch {
    /**
     * binary32 → binary16 位模式，最近偶数舍入，保留 ±0、次正规数、±∞，NaN 统一为 0x7e00。
     * @param src 输入的 Float32Array，每条记录一个浮点数。
     * @param out 可选的 Uint16Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 保存 binary16 位模式的输出数组。
     */
    static float32ToFloat16(src: Float32Array, out?: Uint16Array) { return cpu(prepare('float32ToFloat16', src, out)); }
    /**
     * 精确展开 binary16，NaN 不保证载荷。
     * @param src 输入的 Uint16Array，每条记录一个 binary16 位模式。
     * @param out 可选的 Float32Array 输出数组，长度须与输入相同；省略时分配新数组。
     * @returns 保存展开后单精度浮点数的输出数组。
     */
    static float16ToFloat32(src: Uint16Array, out?: Float32Array) { return cpu(prepare('float16ToFloat32', src, out)); }
    /**
     * RGBA → 一字，R 在低八位。饱和到 [0,1] 后四舍五入，NaN 写零。
     * @param src 输入的 Float32Array，每条记录包含四个 RGBA 分量。
     * @param out 可选的 Uint32Array 输出数组，长度须为记录数；省略时分配新数组。
     * @returns 保存打包后 32 位 RGBA 字的输出数组。
     */
    static packRGBA8(src: Float32Array, out?: Uint32Array) { return cpu(prepare('packRGBA8', src, out)); }
    /**
     * 一字 → RGBA，分量在 [0,1]。
     * @param src 输入的 Uint32Array，每条记录一个打包的 RGBA 字。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的四倍；省略时分配新数组。
     * @returns 保存解包后 RGBA 分量的输出数组。
     */
    static unpackRGBA8(src: Uint32Array, out?: Float32Array) { return cpu(prepare('unpackRGBA8', src, out)); }
    /**
     * xyz → PackedNormal（八面体投影，2×SNORM16）。
     * @param src 输入的 Float32Array，每条记录三个 xyz 分量，且须有限非零。
     * @param out 可选的 Uint32Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 保存 PackedNormal 的输出数组。
     */
    static encodeNormals(src: Float32Array, out?: Uint32Array) { return cpu(prepare('encodeNormals', src, out)); }
    /**
     * PackedNormal → 单位 xyz，每条三个浮点数。
     * @param src 输入的 Uint32Array，每条记录一个 PackedNormal。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的三倍；省略时分配新数组。
     * @returns 保存单位向量 xyz 分量的输出数组。
     */
    static decodeNormals(src: Uint32Array, out?: Float32Array) { return cpu(prepare('decodeNormals', src, out)); }
    /**
     * xyzw → PackedQuaternion，索引占最低两位，q 与 −q 编码相同。
     * @param src 输入的 Float32Array，每条记录四个 xyzw 四元数分量，且须有限非零。
     * @param out 可选的 Uint32Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 保存 PackedQuaternion 的输出数组。
     */
    static compressQuaternions(src: Float32Array, out?: Uint32Array) { return cpu(prepare('compressQuaternions', src, out)); }
    /**
     * PackedQuaternion → xyzw，被省略的分量取非负根。
     * @param src 输入的 Uint32Array，每条记录一个 PackedQuaternion。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的四倍；省略时分配新数组。
     * @returns 保存还原后 xyzw 四元数的输出数组。
     */
    static decompressQuaternions(src: Uint32Array, out?: Float32Array) { return cpu(prepare('decompressQuaternions', src, out)); }

    /**
     * 异步执行 binary32 → binary16 编码，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Float32Array，每条记录一个浮点数。
     * @param out 可选的 Uint16Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 解析为保存 binary16 位模式的输出数组的 Promise。
     */
    static float32ToFloat16Async(src: Float32Array, out?: Uint16Array) { return dispatch('float32ToFloat16', src, out); }
    /**
     * 异步执行 binary16 → binary32 解码，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Uint16Array，每条记录一个 binary16 位模式。
     * @param out 可选的 Float32Array 输出数组，长度须与输入相同；省略时分配新数组。
     * @returns 解析为保存展开后单精度浮点数的输出数组的 Promise。
     */
    static float16ToFloat32Async(src: Uint16Array, out?: Float32Array) { return dispatch('float16ToFloat32', src, out); }
    /**
     * 异步将 RGBA 分量的每条记录打包为一个 32 位字，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Float32Array，每条记录包含四个 RGBA 分量。
     * @param out 可选的 Uint32Array 输出数组，长度须为记录数；省略时分配新数组。
     * @returns 解析为保存打包后 32 位 RGBA 字的输出数组的 Promise。
     */
    static packRGBA8Async(src: Float32Array, out?: Uint32Array) { return dispatch('packRGBA8', src, out); }
    /**
     * 异步将每个打包的 RGBA 字解包为四个浮点分量，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Uint32Array，每条记录一个打包的 RGBA 字。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的四倍；省略时分配新数组。
     * @returns 解析为保存解包后 RGBA 分量的输出数组的 Promise。
     */
    static unpackRGBA8Async(src: Uint32Array, out?: Float32Array) { return dispatch('unpackRGBA8', src, out); }
    /**
     * 异步将每个单位 xyz 向量编码为 PackedNormal，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Float32Array，每条记录三个 xyz 分量，且须有限非零。
     * @param out 可选的 Uint32Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 解析为保存 PackedNormal 的输出数组的 Promise。
     */
    static encodeNormalsAsync(src: Float32Array, out?: Uint32Array) { return dispatch('encodeNormals', src, out); }
    /**
     * 异步将每个 PackedNormal 解码为单位 xyz 向量，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Uint32Array，每条记录一个 PackedNormal。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的三倍；省略时分配新数组。
     * @returns 解析为保存单位向量 xyz 分量的输出数组的 Promise。
     */
    static decodeNormalsAsync(src: Uint32Array, out?: Float32Array) { return dispatch('decodeNormals', src, out); }
    /**
     * 异步将每条 xyzw 四元数压缩为 PackedQuaternion，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Float32Array，每条记录四个 xyzw 四元数分量，且须有限非零。
     * @param out 可选的 Uint32Array 输出数组，长度须等于记录数；省略时分配新数组。
     * @returns 解析为保存 PackedQuaternion 的输出数组的 Promise。
     */
    static compressQuaternionsAsync(src: Float32Array, out?: Uint32Array) { return dispatch('compressQuaternions', src, out); }
    /**
     * 异步将每个 PackedQuaternion 还原为 xyzw 四元数，优先尝试 WebGPU，不可用时回退 CPU。
     * @param src 输入的 Uint32Array，每条记录一个 PackedQuaternion。
     * @param out 可选的 Float32Array 输出数组，长度须为记录数的四倍；省略时分配新数组。
     * @returns 解析为保存还原后 xyzw 四元数的输出数组的 Promise。
     */
    static decompressQuaternionsAsync(src: Uint32Array, out?: Float32Array) { return dispatch('decompressQuaternions', src, out); }
}
