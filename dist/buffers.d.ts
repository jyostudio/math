import { type NumericArray, type Precision, type View } from './internal/batch-types.js';
/** 创建数值缓冲区时用于指定精度、内存布局与切片范围的选项。 */
export interface BufferOptions {
    /** 数据类型精度；包装已有数组时须与数组类型一致，默认 `float32`。 */
    precision?: Precision;
    /** 内存布局：`aos` 为记录交错排列，`soa` 为按分量分平面排列；默认 `aos`。 */
    layout?: 'aos' | 'soa';
    /** 第一个分量之前的元素偏移量（单位为元素，而非字节）。 */
    offset?: number;
    /** 相邻记录（AoS）或相邻分量平面（SoA）之间的元素距离。 */
    stride?: number;
    /** 包装已有数组的一部分时指定的记录数量。 */
    count?: number;
}
/** 不复制数据的记录视图。SoA 布局按 xxx…yyy…zzz… 存放，而非交错的 xyzxyz…。 */
export declare abstract class NumericBuffer<W extends number = number> implements View {
    /** 每条记录的分量数。 */
    readonly width: W;
    /** 底层存储数组。 */
    readonly data: NumericArray;
    /** 第一条记录在 `data` 中的元素偏移量。 */
    readonly offset: number;
    /** 视图包含的记录数量。 */
    readonly count: number;
    /** 相邻记录起始位置之间的元素步长（SoA 下恒为 1）。 */
    readonly stride: number;
    /** 同一记录相邻分量（或 SoA 下相邻分量平面）之间的元素跨度。 */
    readonly componentStride: number;
    /** 记录布局：`aos` 为交错排列，`soa` 为按分量分平面排列。 */
    readonly layout: 'aos' | 'soa';
    /**
     * 创建记录视图；传入元素个数时分配新数组，传入类型化数组时直接共享其存储。
     * @param width 每条记录的分量数。
     * @param storage 记录数量（用于分配新数组）或待包装的 Float32Array/Float64Array。
     * @param options 布局、精度、偏移、步长与记录数选项。
     */
    protected constructor(
    /** 每条记录的分量数。 */
    width: W, storage: number | NumericArray, options?: BufferOptions);
    /**
     * 按记录下标与分量下标计算底层数组中的元素位置。
     * @param index 记录下标，必须在 `[0, count)` 范围内。
     * @param component 分量下标，必须在 `[0, width)` 范围内。
     * @returns 对应元素在 `data` 中的下标。
     */
    private address;
    /**
     * 读取指定记录与分量的值。
     * @param index 记录下标，必须在 `[0, count)` 范围内。
     * @param component 分量下标，必须在 `[0, width)` 范围内。
     * @returns 该位置的数值。
     */
    get(index: number, component: number): number;
    /**
     * 写入指定记录与分量的值。
     * @param index 记录下标，必须在 `[0, count)` 范围内。
     * @param component 分量下标，必须在 `[0, width)` 范围内。
     * @param value 要写入的数值。
     */
    set(index: number, component: number, value: number): void;
}
/** 二维向量记录缓冲区。 */
export declare class Vector2Buffer extends NumericBuffer<2> {
    /**
     * 创建二维向量缓冲区。
     * @param storage 记录数量（用于分配新数组）或待包装的浮点数组。
     * @param options 可选的布局与切片选项。
     */
    constructor(storage: number | NumericArray, options?: BufferOptions);
}
/** 三维向量记录缓冲区。 */
export declare class Vector3Buffer extends NumericBuffer<3> {
    /**
     * 创建三维向量缓冲区。
     * @param storage 记录数量（用于分配新数组）或待包装的浮点数组。
     * @param options 可选的布局与切片选项。
     */
    constructor(storage: number | NumericArray, options?: BufferOptions);
}
/** 四维向量记录缓冲区。 */
export declare class Vector4Buffer extends NumericBuffer<4> {
    /** 仅用于在类型层面区分四维向量缓冲区与四元数缓冲区的名义标记，运行时不存在。 */
    private readonly vectorBrand;
    /**
     * 创建四维向量缓冲区。
     * @param storage 记录数量（用于分配新数组）或待包装的浮点数组。
     * @param options 可选的布局与切片选项。
     */
    constructor(storage: number | NumericArray, options?: BufferOptions);
}
/** xyzw 四元数记录缓冲区。 */
export declare class QuaternionBuffer extends NumericBuffer<4> {
    /** 仅用于在类型层面区分四元数缓冲区与四维向量缓冲区的名义标记，运行时不存在。 */
    private readonly quaternionBrand;
    /**
     * 创建四元数缓冲区。
     * @param storage 记录数量（用于分配新数组）或待包装的浮点数组。
     * @param options 可选的布局与切片选项。
     */
    constructor(storage: number | NumericArray, options?: BufferOptions);
}
/** 4×4 矩阵记录缓冲区，每条记录含 16 个分量。 */
export declare class MatrixBuffer extends NumericBuffer<16> {
    /**
     * 创建 4×4 矩阵缓冲区。
     * @param storage 记录数量（用于分配新数组）或待包装的浮点数组。
     * @param options 可选的布局与切片选项。
     */
    constructor(storage: number | NumericArray, options?: BufferOptions);
}
