/** 批量运算支持的浮点类型化数组类型。 */
export type NumericArray = Float32Array | Float64Array;
/** 批量存储支持的浮点精度名称。 */
export type Precision = 'float32' | 'float64';

/** 记录视图的布局描述；偏移量与步长均以元素为单位，不使用字节。 */
export interface View {
    /** 底层浮点数组。 */
    readonly data: NumericArray;
    /** 每条记录的分量数。 */
    readonly width: number;
    /** 记录数量。 */
    readonly count: number;
    /** 第一条记录在 `data` 中的元素偏移量。 */
    readonly offset: number;
    /** 相邻记录起始位置之间的元素步长。 */
    readonly stride: number;
    /** 同一记录相邻分量（或 SoA 下相邻分量平面）之间的元素跨度。 */
    readonly componentStride: number;
}

/** 成对向量或矩阵批量运算的操作名称。 */
export type PairOperation = 'add' | 'normalize' | 'dot' | 'cross' | 'rotate' | 'matrix' | 'quaternion';
/** SIMD 后端对上层暴露的统一接口。 */
export interface SimdBackend {
    /** Wasm 内存池的总字节容量。 */
    readonly capacity: number;
    /** 当前已分配且尚未归还的字节数。 */
    readonly used: number;
    /**
     * 归还由本后端分配的内存块。
     * @param data 先前由 `allocate` 分配的数值数组。
     * @returns 成功归还时返回 `true`；数组不属于本后端或已归还时返回 `false`。
     */
    release(data: NumericArray): boolean;
    /**
     * 调用具名 Wasm 内核，并按需在内存池临时区与外部数组之间复制数据。
     * @param kernel 内核导出函数名称。
     * @param inputs 只读输入视图列表。
     * @param outputs 只写输出视图列表。
     * @param args 追加在内核地址参数之后的数值参数。
     * @param onTransfer 可选的传输统计回调，接收复制字节数与传输耗时（毫秒）。
     * @returns 内核存在、参数校验通过且成功执行时返回 `true`。
     */
    invoke(kernel: string, inputs: readonly ArrayBufferView[], outputs: readonly ArrayBufferView[], args: readonly number[],
           onTransfer?: (bytes: number, milliseconds: number) => void): boolean;
    /**
     * 判断数组是否由本后端内存池持有。
     * @param data 待检查的浮点数组。
     * @returns 位于本后端内存池数据区时返回 `true`。
     */
    owns(data: NumericArray): boolean;
    /**
     * 在 SIMD 内核上执行成对运算。
     * @param op 成对运算名称。
     * @param a 第一个输入视图。
     * @param b 第二个输入视图。
     * @param out 接收结果的输出视图。
     */
    pair(op: PairOperation, a: View, b: View, out: View): void;
    /**
     * 对视图中的每条记录应用 4×4 矩阵变换。
     * @param source 输入源视图。
     * @param matrix 4×4 矩阵的 16 个分量。
     * @param destination 接收结果的输出视图。
     */
    transform(source: View, matrix: ArrayLike<number>, destination: View): void;
    /**
     * 从 Wasm 内存池分配数值数组；池空间不足时可能回退为普通堆分配。
     * @param length 要分配的元素个数。
     * @param precision 元素精度。
     * @returns 新分配的可写数值数组。
     */
    allocate(length: number, precision: Precision): NumericArray;
}

/**
 * 根据精度名称返回对应的浮点类型化数组构造器。
 * @param precision 精度名称：`float32` 或 `float64`。
 * @returns `Float32Array` 或 `Float64Array` 构造器。
 */
export function arrayType(precision: Precision) {
    if (precision === 'float32') return Float32Array;
    if (precision === 'float64') return Float64Array;
    throw new TypeError('期望 float32 或 float64。');
}

/**
 * 计算视图从第一条记录首分量到最后一条记录末分量所需的元素跨度。
 * @param v 不含数据数组的视图布局信息。
 * @returns 覆盖全部有效分量所需的元素个数；记录数为 0 时返回 0。
 */
export function span(v: Omit<View, 'data'>): number {
    return v.count === 0 ? 0 : (v.count - 1) * v.stride + (v.width - 1) * v.componentStride + 1;
}

/**
 * 当同一缓冲区的不同切片发生重叠时，复制源数据以保留尚未读取的输入。
 * @param source 源视图。
 * @param destination 目标视图。
 * @returns 与目标不冲突时返回 `source` 本身，否则返回持有源切片副本的新视图。
 */
export function safeSource(source: View, destination: View): View {
    const a = source.data, b = destination.data;
    if (!source.count || a.buffer !== b.buffer) return source;
    const from = a.byteOffset + source.offset * a.BYTES_PER_ELEMENT;
    const to = b.byteOffset + destination.offset * b.BYTES_PER_ELEMENT;
    if (from === to && a.BYTES_PER_ELEMENT === b.BYTES_PER_ELEMENT &&
        source.width === destination.width && source.stride === destination.stride &&
        source.componentStride === destination.componentStride) return source;
    const size = span(source);
    if (from + size * a.BYTES_PER_ELEMENT <= to || to + span(destination) * b.BYTES_PER_ELEMENT <= from) return source;
    return { ...source, data: a.slice(source.offset, source.offset + size), offset: 0 };
}
