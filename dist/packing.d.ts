/** IEEE 754 binary16 位模式转换；不依赖浏览器的 Float16Array 支持。 */
export declare class Float16 {
    /**
     * 直接从双精度舍入，保留负零、次正规数、无穷与 NaN。
     * @param value 要编码的数值。
     * @returns 16 位无符号半精度位模式。
     */
    static encode(value: number): number;
    /**
     * 将低 16 位解码成 JS 数值。
     * @param bits 半精度位模式，只使用低 16 位。
     * @returns 解码得到的数值。
     */
    static decode(bits: number): number;
}
/** 二维向量输入：类数组按索引 0、1 读取，对象按 `x`、`y` 属性读取。 */
type XY = ArrayLike<number> | {
    /** X 分量。 */
    x: number;
    /** Y 分量。 */
    y: number;
};
/** 三维向量输入：类数组按索引 0、1、2 读取，对象按 `x`、`y`、`z` 属性读取。 */
type XYZ = ArrayLike<number> | {
    /** X 分量。 */
    x: number;
    /** Y 分量。 */
    y: number;
    /** Z 分量。 */
    z: number;
};
/** 四维向量输入：类数组按索引 0、1、2、3 读取，对象按 `x`、`y`、`z`、`w` 属性读取。 */
type XYZW = ArrayLike<number> | {
    /** X 分量。 */
    x: number;
    /** Y 分量。 */
    y: number;
    /** Z 分量。 */
    z: number;
    /** W 分量。 */
    w: number;
};
/** 按 x、y、z、w 顺序排列的四个数值。 */
type Four = [number, number, number, number];
export type { Four as PackedComponents4, XY as PackInput2, XYZ as PackInput3, XYZW as PackInput4 };
/**
 * 将两个半精度分量存入一个无符号整数，x 在低位。
 * @param x 第一个（x）分量；也可传入二维向量输入而省略 `y`。
 * @param y 第二个（y）分量；当 `x` 为数值时必填，否则抛出 `TypeError`。
 * @returns 无符号 32 位整数，低 16 位存 x、高 16 位存 y。
 */
export declare function packHalf2x16(x: number | XY, y?: number): number;
/**
 * 按 x、y 顺序还原两个半精度分量。
 * @param bits 包含两个半精度分量的 32 位位模式。
 * @returns 依次为 x、y 解码值的二元组。
 */
export declare function unpackHalf2x16(bits: number): [number, number];
/**
 * 按分量从低位到高位写入 4 个 UNORM8。
 * @param v 四个待打包分量，超出 [0,1] 的值会被钳制。
 * @returns 打包后的无符号 32 位整数。
 */
export declare function packUnorm4x8(v: XYZW): number;
/**
 * 还原 [0,1] 区间的分量。
 * @param bits 打包的 4 个 UNORM8 位模式。
 * @returns 按 x、y、z、w 顺序排列、位于 [0,1] 的分量。
 */
export declare function unpackUnorm4x8(bits: number): Four;
/**
 * 按分量从低位到高位写入 4 个 SNORM8。
 * @param v 四个待打包分量，超出 [-1,1] 的值会被钳制。
 * @returns 打包后的无符号 32 位整数。
 */
export declare function packSnorm4x8(v: XYZW): number;
/**
 * 符号扩展后解码，-128 和 -127 均映射到 -1。
 * @param bits 打包的 4 个 SNORM8 位模式。
 * @returns 按 x、y、z、w 顺序排列、位于 [-1,1] 的分量。
 */
export declare function unpackSnorm4x8(bits: number): Four;
/**
 * 将非零法线投影到八面体并展开至 [-1,1]²。
 * @param value 法线向量（对象或类数组），或直接传入 x 分量。
 * @param y 当 `value` 为 x 分量时使用的 y 分量，省略时按 0 处理。
 * @param z 当 `value` 为 x 分量时使用的 z 分量，省略时按 0 处理。
 * @returns 展开到 [-1,1]² 的八面体坐标 `[u, v]`；法线非有限或为零时抛出 `RangeError`。
 */
export declare function encodeOctahedralNormal(value: XYZ | number, y?: number, z?: number): [number, number];
/**
 * 从八面体坐标恢复单位法线。
 * @param value 八面体坐标（对象或类数组），或直接传入 u 分量。
 * @param v 当 `value` 为 u 分量时使用的 v 分量，省略时按 0 处理。
 * @returns 归一化的三维单位法线 `[x, y, z]`。
 */
export declare function decodeOctahedralNormal(value: XY | number, v?: number): [number, number, number];
/**
 * 归一化四元数，低 2 位存最大分量索引，其余三个分量各占 10 位。q 与 -q 编码相同。
 * @param value 四元数分量（对象或类数组，顺序为 x、y、z、w）；无需预先归一化。
 * @returns 无符号 32 位 smallest-three 编码；四元数非有限或为零时抛出 `RangeError`。
 */
export declare function encodeQuaternionSmallestThree(value: XYZW): number;
/**
 * 解码单位四元数，省略分量选择正根；返回顺序为 x、y、z、w。
 * @param bits 32 位 smallest-three 编码。
 * @returns 按 x、y、z、w 顺序排列的单位四元数。
 */
export declare function decodeQuaternionSmallestThree(bits: number): Four;
/** 两个半精度分量，共 32 位。 */
export declare class PackedVector2 {
    readonly bits: number;
    /**
     * 包装已有的 32 位打包结果。
     * @param bits 低 16 位为 x、高 16 位为 y 的半精度位模式。
     */
    constructor(bits: number);
    /**
     * 将二维向量打包为两个半精度分量。
     * @param value 包含 x、y 分量的二维向量输入。
     * @returns 打包后的 32 位无符号整数。
     */
    static pack(value: XY): number;
    /**
     * 从 32 位位模式还原两个半精度分量。
     * @param bits 打包后的 32 位位模式。
     * @returns 依次为 x、y 解码值的二元组。
     */
    static unpack(bits: number): [number, number];
    /**
     * 还原当前实例存储的两个半精度分量。
     * @returns 依次为 x、y 解码值的二元组。
     */
    unpack(): [number, number];
}
/** 三个半精度分量，按 x、y、z 顺序存放。 */
export declare class PackedVector3 {
    readonly bits: Uint16Array;
    /**
     * 包装已有的三维打包结果。
     * @param bits 按 x、y、z 顺序存放的三个半精度位模式。
     */
    constructor(bits: Uint16Array);
    /**
     * 将三维向量打包为三个半精度分量。
     * @param value 包含 x、y、z 分量的三维向量输入。
     * @returns 按 x、y、z 顺序存放三个半精度位模式的 `Uint16Array`。
     */
    static pack(value: XYZ): Uint16Array;
    /**
     * 从三个半精度位模式还原三维向量。
     * @param bits 含至少三个元素的半精度位模式序列。
     * @returns 按 x、y、z 顺序排列的解码值。
     */
    static unpack(bits: ArrayLike<number>): [number, number, number];
    /**
     * 还原当前实例存储的三个半精度分量。
     * @returns 按 x、y、z 顺序排列的解码值。
     */
    unpack(): [number, number, number];
}
/** 32 位 smallest-three 四元数。 */
export declare class PackedQuaternion {
    readonly bits: number;
    /**
     * 包装已有的 32 位四元数编码。
     * @param bits smallest-three 编码的 32 位位模式。
     */
    constructor(bits: number);
    /**
     * 将四元数编码为 32 位 smallest-three 位模式。
     * @param value 四元数分量（对象或类数组，顺序为 x、y、z、w）。
     * @returns 无符号 32 位编码。
     */
    static pack(value: XYZW): number;
    /**
     * 从 32 位 smallest-three 编码解码单位四元数。
     * @param bits 32 位编码。
     * @returns 按 x、y、z、w 顺序排列的单位四元数。
     */
    static unpack(bits: number): Four;
    /**
     * 解码当前实例存储的四元数。
     * @returns 按 x、y、z、w 顺序排列的单位四元数。
     */
    unpack(): Four;
}
/** 八面体法线，两个 SNORM16 分量打包成一个无符号整数。 */
export declare class PackedNormal {
    readonly bits: number;
    /**
     * 包装已有的法线打包结果。
     * @param bits 低 16 位为 u、高 16 位为 v 的 SNORM16 位模式。
     */
    constructor(bits: number);
    /**
     * 将三维法线编码为两个 SNORM16 八面体分量。
     * @param value 三维法线向量。
     * @returns 打包后的无符号 32 位整数；法线非有限或为零时抛出 `RangeError`。
     */
    static pack(value: XYZ): number;
    /**
     * 从两个 SNORM16 八面体分量还原单位法线。
     * @param bits 打包后的 32 位位模式。
     * @returns 归一化的三维单位法线 `[x, y, z]`。
     */
    static unpack(bits: number): [number, number, number];
    /**
     * 还原当前实例存储的单位法线。
     * @returns 归一化的三维单位法线 `[x, y, z]`。
     */
    unpack(): [number, number, number];
}
/** GPU 块布局。WGSL uniform 的数组按 16 字节倍数填充，着色器侧也需声明同样的步长。 */
export type LayoutMode = 'std140' | 'std430' | 'wgsl-uniform' | 'wgsl-storage';
/** 布局字段声明：可以为“成员名 → 类型字符串”的记录，或带可选数组长度的成员描述数组。 */
export type LayoutFields = Record<string, string> | readonly {
    /** 成员名称。 */
    name: string;
    /** 类型字符串，如 `f32`、`vec3`、`mat4`，可用 `type[count]` 表示数组。 */
    type: string;
    /** 数组元素个数；省略时按非数组处理。 */
    count?: number;
}[];
/** 各种偏移、步长与大小均以字节为单位。 */
export interface LayoutMember {
    /** 成员名称。 */
    name: string;
    /** 去除数组后缀后的类型字符串。 */
    type: string;
    /** 相对布局起始处的字节偏移。 */
    offset: number;
    /** 成员占用的总字节数。 */
    size: number;
    /** 成员对齐字节数。 */
    align: number;
    /** 数组元素个数；非数组成员为 1。 */
    count: number;
    /** 数组相邻元素之间的字节步长。 */
    stride: number;
    /** 矩阵相邻列之间的字节步长；非矩阵为按对齐取整的行跨度。 */
    columnStride: number;
}
/** 计算得到的 GPU 内存布局，包含成员偏移、总大小、对齐和写入方法。 */
export interface Layout {
    /** 按声明顺序排列的成员布局列表。 */
    members: LayoutMember[];
    /** 布局总字节数（含末尾填充）。 */
    size: number;
    /** 布局起始地址的对齐字节数。 */
    alignment: number;
    /**
     * 依次写入标量或展平的数组，矩阵按列排列；保留传入视图的填充字节。
     * @param values 以成员名为键的待写入值；可为数值、类数组或提供 `toArray()` 的对象。
     * @param target 可选的写入目标（`ArrayBuffer` 或视图）；省略时新建 `Uint8Array`，过短时抛出 `RangeError`。
     * @returns 写入后涵盖整个布局的 `Uint8Array` 视图。
     */
    write(values: Record<string, number | ArrayLike<number> | {
        /**
         * 将对象内容转为可读取的数值数组。
         * @returns 按分量顺序排列的数值数组。
         */
        toArray(): ArrayLike<number>;
    }>, target?: ArrayBuffer | ArrayBufferView): Uint8Array;
}
/**
 * 计算 std140/std430/WGSL 布局；vec3 始终按 16 字节对齐。
 * @param fields 字段声明记录或成员描述数组。
 * @param mode 布局模式，默认是 `std140`。
 * @returns 布局描述与写入方法；模式未知或成员声明非法时抛出 `RangeError`。
 */
export declare function createLayout(fields: LayoutFields, mode?: LayoutMode): Layout;
/**
 * 以 std140 规则计算字段布局。
 * @param fields 字段声明记录或成员描述数组。
 * @returns 对应的布局描述与写入方法。
 */
export declare const layoutStd140: (fields: Parameters<typeof createLayout>[0]) => Layout;
/**
 * 以 std430 规则计算字段布局。
 * @param fields 字段声明记录或成员描述数组。
 * @returns 对应的布局描述与写入方法。
 */
export declare const layoutStd430: (fields: Parameters<typeof createLayout>[0]) => Layout;
/**
 * 以 WGSL uniform 规则计算字段布局，数组步长按 16 字节对齐。
 * @param fields 字段声明记录或成员描述数组。
 * @returns 对应的布局描述与写入方法。
 */
export declare const layoutWgslUniform: (fields: Parameters<typeof createLayout>[0]) => Layout;
/**
 * 以 WGSL storage 规则计算字段布局。
 * @param fields 字段声明记录或成员描述数组。
 * @returns 对应的布局描述与写入方法。
 */
export declare const layoutWgslStorage: (fields: Parameters<typeof createLayout>[0]) => Layout;
