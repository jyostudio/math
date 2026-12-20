import type { View, SimdBackend } from './batch-types.js';
import { arrayType } from './batch-types.js';
import { wasmBase64 } from './wasm-bytes.js';

const PAGE = 65536;
const MATRIX_BYTES = 16 * Float64Array.BYTES_PER_ELEMENT;
const BLOCK = 8192;
const RESERVED = MATRIX_BYTES + BLOCK * 4 * Float64Array.BYTES_PER_ELEMENT;
/**
 * SIMD 内核导出函数的统一调用签名。
 * @param src 源数据在 Wasm 内存中的起始字节偏移。
 * @param srcPitch 源相邻记录或分量的字节步长。
 * @param dst 目标数据在 Wasm 内存中的起始字节偏移。
 * @param dstPitch 目标相邻记录或分量的字节步长。
 * @param count 要处理的记录数量。
 */
type Kernel = (src: number, srcPitch: number, dst: number, dstPitch: number, count: number) => void;

/**
 * 按固定页数实例化 Wasm 模块，并创建矩阵参数视图与打包暂存区视图。
 * @param module 已编译的 WebAssembly 模块。
 * @param pages 分配的内存页数，每页 65536 字节。
 * @returns 包含内存缓冲、导出内核与各类内存视图的对象。
 */
function instantiate(module: WebAssembly.Module, pages: number) {
    // 增长非共享内存会使先前返回的所有类型化数组失效。
    const memory = new WebAssembly.Memory({ initial: pages, maximum: pages });
    const { exports } = new WebAssembly.Instance(module, { env: { memory } });
    const { buffer } = memory;
    return {
        /** 底层 WebAssembly 线性内存缓冲。 */
        buffer,
        /** 模块导出的内核函数表。 */
        kernels: exports as Record<string, Kernel>,
        /** 用于存放 f32 矩阵参数的视图。 */
        f32: new Float32Array(buffer, 0, 16),
        /** 用于存放 f64 矩阵参数的视图。 */
        f64: new Float64Array(buffer, 0, 16),
        /** f32 打包暂存区。 */
        scratch32: new Float32Array(buffer, MATRIX_BYTES, 4 * BLOCK),
        /** f64 打包暂存区。 */
        scratch64: new Float64Array(buffer, MATRIX_BYTES, 4 * BLOCK)
    };
}

/**
 * 在视图与打包 SoA 暂存块之间搬运指定区段的记录。
 * @param view 来源或目标视图。
 * @param scratch 连续 SoA 打包暂存区。
 * @param first 起始记录下标。
 * @param count 要搬运的记录数量。
 * @param toScratch 为 `true` 时从视图写入暂存区，否则从暂存区写回视图。
 */
function transfer(view: View, scratch: View['data'], first: number, count: number, toScratch: boolean) {
    // 暂存块存放打包后的 SoA 数据，其输入可被原地覆盖。
    const { data, width, offset, stride, componentStride } = view;
    for (let j = 0; j < width; ++j) {
        let start = offset + first * stride + j * componentStride;
        const base = j * count;
        if (stride === 1) {
            if (toScratch) scratch.set(data.subarray(start, start + count), base);
            else data.set(scratch.subarray(base, base + count), start);
        } else if (toScratch) {
            for (let i = 0; i < count; ++i, start += stride) scratch[base + i] = data[start];
        } else {
            for (let i = 0; i < count; ++i, start += stride) data[start] = scratch[base + i];
        }
    }
}

/**
 * 创建基于内嵌 Wasm 模块的 SIMD 后端，并从给定字节预算中划出内存池。
 * @param budget Wasm 内存预算（字节），默认 64 MiB；内部按 65536 字节页向下取整。
 * @returns 解析为已初始化的 SIMD 后端对象的 Promise。
 */
export async function createSimd(budget = 64 * 1024 ** 2): Promise<SimdBackend> {
    const bytes = Uint8Array.from(atob(wasmBase64), c => c.charCodeAt(0));
    const module = await WebAssembly.compile(bytes);
    const pages = Math.floor(budget / PAGE);
    if (pages * PAGE < RESERVED) throw new RangeError('Wasm 内存不足以容纳工作区。');
    const arena = instantiate(module, pages);
    let next = RESERVED;
    const free: {
        /** 空闲块在内存池中的起始字节偏移。 */
        start: number;
        /** 空闲块的字节长度。 */
        size: number;
    }[] = [];
    const allocations = new WeakMap<ArrayBufferView, number>();
    /**
     * 将字节数向上对齐到 16 字节边界。
     * @param n 待对齐的字节数。
     * @returns 对齐后的字节数。
     */
    const align = (n: number) => Math.ceil(n / 16) * 16;
    const storage = new Uint8Array(arena.buffer);
    const kernels = arena.kernels as Record<string, (...args: number[]) => void>;
    let privateScratch: typeof arena | undefined;

    /**
     * 判断数组是否指向 Wasm 内存池中被保留的矩阵或暂存区。
     * @param data 待检查的浮点数组。
     * @returns 数组位于 Wasm 缓冲且起始偏移落在保留区内时返回 `true`。
     */
    function overlapsScratch(data: View['data']) {
        return data.buffer === arena.buffer && data.byteOffset < RESERVED;
    }

    return {
        /** Wasm 内存池的总字节容量。 */
        capacity: arena.buffer.byteLength,
        /**
         * 读取当前已分配但尚未归还的字节数。
         * @returns 池化分配占用的字节数。
         */
        get used() { return next - free.reduce((sum, block) => sum + block.size, 0); },
        /**
         * 判断数组是否由本后端内存池的数据区持有。
         * @param data 待检查的浮点数组。
         * @returns 数组位于本内存池且不在保留区时返回 `true`。
         */
        owns(data) {
            return data.buffer === arena.buffer && data.byteOffset >= RESERVED;
        },

        /**
         * 调用对应的 f32/f64 成对运算内核，地址直接按视图偏移计算。
         * @param op 成对运算名称。
         * @param a 第一个输入视图。
         * @param b 第二个输入视图。
         * @param out 接收结果的输出视图。
         */
        pair(op, a, b, out) {
            const size = a.data.BYTES_PER_ELEMENT;
            const kernel = arena.kernels[`f${size * 8}_${op}_${a.width}`];
            kernel(a.data.byteOffset + a.offset * size, b.data.byteOffset + b.offset * size,
                out.data.byteOffset + out.offset * size, a.count * size, a.count);
        },

        /**
         * 从内存池按 16 字节对齐分配数组；无可用空闲块且尾部空间不足时回退到普通堆分配。
         * @param length 元素数量。
         * @param precision 元素精度。
         * @returns 新分配并清零的数值数组。
         */
        allocate(length, precision) {
            const ArrayType = arrayType(precision);
            const size = align(length * ArrayType.BYTES_PER_ELEMENT);
            if (!size) return new ArrayType(0);
            const i = free.findIndex(block => block.size >= size);
            let start = next;
            if (i >= 0) {
                const block = free[i];
                start = block.start;
                block.start += size;
                block.size -= size;
                if (!block.size) free.splice(i, 1);
            } else {
                if (next + size > arena.buffer.byteLength) return new ArrayType(length);
                next += size;
            }
            // 先前的派发可能将该区域用作临时暂存空间。
            storage.fill(0, start, start + size);
            const data = new ArrayType(arena.buffer, start, length);
            allocations.set(data, size);
            return data;
        },

        /**
         * 归还先前分配的数组占用的内存块，并合并相邻空闲块、回收尾部空间。
         * @param data 待归还的数值数组。
         * @returns 成功归还时返回 `true`；不属于本后端或已归还时返回 `false`。
         */
        release(data) {
            const size = allocations.get(data);
            if (!size) return false;
            allocations.delete(data);
            free.push({ start: data.byteOffset, size });
            free.sort((a, b) => a.start - b.start);
            for (let i = free.length - 1; i > 0; i--) {
                if (free[i - 1].start + free[i - 1].size === free[i].start) {
                    free[i - 1].size += free[i].size;
                    free.splice(i, 1);
                }
            }
            const last = free[free.length - 1];
            if (last.start + last.size === next) {
                next = last.start;
                free.pop();
            }
            return true;
        },

        /**
         * 调用具名 Wasm 内核；内存池中的输入可直接传入，其余数据先复制到本次调用的临时区。
         * @param name 内核导出函数名称。
         * @param inputs 只读输入视图列表。
         * @param outputs 只写输出视图列表。
         * @param args 追加在内核地址参数之后的数值参数。
         * @param onTransfer 可选的传输统计回调，接收复制字节数与上传/回写耗时（毫秒）。
         * @returns 内核不存在、视图越界或临时区空间不足时返回 `false`，成功执行返回 `true`。
         */
        invoke(name, inputs, outputs, args, onTransfer) {
            const fn = kernels[name];
            if (typeof fn !== 'function') return false;
            // 临时空间只在单次同步调用中占用，既不会移动已分配视图也不消耗后续帧预算。
            let cursor = next, copied = 0;
            const params: number[] = [];
            const transfers: [Uint8Array, number, boolean][] = [];
            /**
             * 判断两个视图的字节区间是否重叠。
             * @param a 第一个视图。
             * @param b 第二个视图。
             * @returns 共享同一缓冲且字节区间相交时返回 `true`。
             */
            const overlaps = (a: ArrayBufferView, b: ArrayBufferView) => a.buffer === b.buffer &&
                a.byteOffset < b.byteOffset + b.byteLength && b.byteOffset < a.byteOffset + a.byteLength;
            for (const data of [...inputs, ...outputs]) {
                if (data.buffer === arena.buffer && (data.byteOffset < RESERVED || data.byteOffset + data.byteLength > next)) return false;
            }
            /**
             * 为内核参数追加一个地址：池内且无需拷贝的视图直接使用原偏移，否则指向临时区并登记传输。
             * @param data 输入或输出视图。
             * @param output 该视图是否为输出。
             */
            function address(data: ArrayBufferView, output: boolean) {
                if (data.buffer === arena.buffer && (output || !outputs.some(out => overlaps(data, out)))) {
                    params.push(data.byteOffset);
                } else {
                    params.push(cursor);
                    transfers.push([new Uint8Array(data.buffer, data.byteOffset, data.byteLength), cursor, output]);
                    copied += data.byteLength;
                    cursor += align(data.byteLength);
                }
            }
            for (const v of inputs) address(v, false);
            for (const v of outputs) address(v, true);
            if (cursor > storage.length) return false;
            const start = onTransfer ? performance.now() : 0;
            for (const [v, ptr, output] of transfers) if (!output) storage.set(v, ptr);
            const upload = onTransfer ? performance.now() - start : 0;
            fn(...params, ...args);
            const download = onTransfer ? performance.now() : 0;
            for (const [v, ptr, output] of transfers) if (output) v.set(storage.subarray(ptr, ptr + v.byteLength));
            onTransfer?.(copied, copied ? upload + performance.now() - download : 0);
            return true;
        },

        /**
         * 对每条记录应用 4×4 矩阵变换；视图触及保留区时改用私有 Wasm 实例避免污染参数区。
         * @param source 输入源视图。
         * @param matrix 4×4 矩阵的 16 个分量。
         * @param destination 接收结果的输出视图。
         */
        transform(source, matrix, destination) {
            const { width, count } = source;
            if (!count) return;
            // 调用方可能用某次分配的整个 `.buffer` 构造新视图。
            // 若任一视图覆盖保留字节，绝不能将该缓冲区用作工作区。
            const state = overlapsScratch(source.data) || overlapsScratch(destination.data)
                ? (privateScratch ??= instantiate(module, Math.ceil(RESERVED / PAGE))) : arena;
            const size = source.data.BYTES_PER_ELEMENT;
            const single = size === 4;
            (single ? state.f32 : state.f64).set(matrix);
            const kernel = state.kernels[`${single ? 'f32' : 'f64'}_${width}`];
            const directIn = source.stride === 1 && source.data.buffer === state.buffer;
            const directOut = destination.stride === 1 && destination.data.buffer === state.buffer;
            const src = source.data.byteOffset + source.offset * size;
            const dst = destination.data.byteOffset + destination.offset * size;
            if (directIn && directOut) {
                kernel(src, source.componentStride * size, dst, destination.componentStride * size, count);
                return;
            }

            // 按块在暂存区与目标之间打包或解包 SoA 数据。
            const scratch = single ? state.scratch32 : state.scratch64;
            for (let first = 0; first < count; first += BLOCK) {
                const n = Math.min(BLOCK, count - first);
                if (!directIn) transfer(source, scratch, first, n, true);
                kernel(directIn ? src + first * size : MATRIX_BYTES, (directIn ? source.componentStride : n) * size,
                    directOut ? dst + first * size : MATRIX_BYTES, (directOut ? destination.componentStride : n) * size, n);
                if (!directOut) transfer(destination, scratch, first, n, false);
            }
        }
    };
}
