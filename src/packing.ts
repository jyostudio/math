/**
 * 四舍六入，恰好一半时取最近的偶数。
 * @param value 要取整的数值。
 * @returns 取整后的整数。
 */
function nearestEven(value: number): number {
    const n = Math.floor(value);
    return value - n === 0.5 ? n + (n & 1) : Math.round(value);
}

/** IEEE 754 binary16 位模式转换；不依赖浏览器的 Float16Array 支持。 */
export class Float16 {
    /**
     * 直接从双精度舍入，保留负零、次正规数、无穷与 NaN。
     * @param value 要编码的数值。
     * @returns 16 位无符号半精度位模式。
     */
    static encode(value: number): number {
        if (Number.isNaN(value)) return 0x7e00;
        const sign = value < 0 || Object.is(value, -0) ? 0x8000 : 0;
        const x = Math.abs(value);
        if (x >= 65520) return sign | 0x7c00;
        if (x < 2 ** -14) return sign | nearestEven(x * 2 ** 24);
        const exponent = Math.floor(Math.log2(x));
        return sign | ((exponent + 14) * 1024 + nearestEven(x * 2 ** (10 - exponent)));
    }

    /**
     * 将低 16 位解码成 JS 数值。
     * @param bits 半精度位模式，只使用低 16 位。
     * @returns 解码得到的数值。
     */
    static decode(bits: number): number {
        const sign = bits & 0x8000 ? -1 : 1;
        const e = (bits >>> 10) & 31,
            m = bits & 1023;
        if (e === 31) return m ? NaN : sign * Infinity;
        return sign * (e ? (1024 + m) * 2 ** (e - 25) : m * 2 ** -24);
    }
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
 * 将四分量输入统一转为 `[x, y, z, w]` 元组。
 * @param v 四维向量输入，可为类数组或带 `x`、`y`、`z`、`w` 属性的对象。
 * @returns 按 x、y、z、w 顺序排列的四元组。
 */
function four(v: XYZW): Four {
    return 'x' in v ? [v.x, v.y, v.z, v.w] : [v[0], v[1], v[2], v[3]];
}

/**
 * 将两个半精度分量存入一个无符号整数，x 在低位。
 * @param x 第一个（x）分量；也可传入二维向量输入而省略 `y`。
 * @param y 第二个（y）分量；当 `x` 为数值时必填，否则抛出 `TypeError`。
 * @returns 无符号 32 位整数，低 16 位存 x、高 16 位存 y。
 */
export function packHalf2x16(x: number | XY, y?: number): number {
    if (typeof x !== 'number') return 'x' in x ? packHalf2x16(x.x, x.y) : packHalf2x16(x[0], x[1]);
    if (y === undefined) throw new TypeError('缺少 y 分量');
    return (Float16.encode(x) | (Float16.encode(y) << 16)) >>> 0;
}

/**
 * 按 x、y 顺序还原两个半精度分量。
 * @param bits 包含两个半精度分量的 32 位位模式。
 * @returns 依次为 x、y 解码值的二元组。
 */
export function unpackHalf2x16(bits: number): [number, number] {
    return [Float16.decode(bits), Float16.decode(bits >>> 16)];
}

/**
 * 把四分量裁剪到归一化区间后量化为 8 位字节，并按分量顺序从低位到高位打包。
 * @param v 四个待打包分量。
 * @param signed 为 `true` 时按 SNORM8（[-1,1]）量化，否则按 UNORM8（[0,1]）量化。
 * @returns 打包后的无符号 32 位整数。
 */
function packBytes(v: XYZW, signed: boolean): number {
    const values = four(v);
    let bits = 0;
    for (let i = 0; i < 4; i++) {
        const n = Math.min(1, Math.max(signed ? -1 : 0, values[i]));
        bits |= (Math.round(n * (signed ? 127 : 255)) & 255) << (i * 8);
    }
    return bits >>> 0;
}

/**
 * 按分量从低位到高位写入 4 个 UNORM8。
 * @param v 四个待打包分量，超出 [0,1] 的值会被钳制。
 * @returns 打包后的无符号 32 位整数。
 */
export function packUnorm4x8(v: XYZW): number {
    return packBytes(v, false);
}

/**
 * 还原 [0,1] 区间的分量。
 * @param bits 打包的 4 个 UNORM8 位模式。
 * @returns 按 x、y、z、w 顺序排列、位于 [0,1] 的分量。
 */
export function unpackUnorm4x8(bits: number): Four {
    return [(bits & 255) / 255, ((bits >>> 8) & 255) / 255, ((bits >>> 16) & 255) / 255, (bits >>> 24) / 255];
}

/**
 * 按分量从低位到高位写入 4 个 SNORM8。
 * @param v 四个待打包分量，超出 [-1,1] 的值会被钳制。
 * @returns 打包后的无符号 32 位整数。
 */
export function packSnorm4x8(v: XYZW): number {
    return packBytes(v, true);
}

/**
 * 符号扩展后解码，-128 和 -127 均映射到 -1。
 * @param bits 打包的 4 个 SNORM8 位模式。
 * @returns 按 x、y、z、w 顺序排列、位于 [-1,1] 的分量。
 */
export function unpackSnorm4x8(bits: number): Four {
    /**
     * 读取并解码指定字节的 SNORM8 分量。
     * @param shift 左移位数，把目标字节移到 32 位有符号整数的高位。
     * @returns 解码到 [-1,1] 的分量值。
     */
    const read = (shift: number) => Math.max(-1, ((bits << shift) >> 24) / 127);
    return [read(24), read(16), read(8), read(0)];
}

/**
 * 将非零法线投影到八面体并展开至 [-1,1]²。
 * @param value 法线向量（对象或类数组），或直接传入 x 分量。
 * @param y 当 `value` 为 x 分量时使用的 y 分量，省略时按 0 处理。
 * @param z 当 `value` 为 x 分量时使用的 z 分量，省略时按 0 处理。
 * @returns 展开到 [-1,1]² 的八面体坐标 `[u, v]`；法线非有限或为零时抛出 `RangeError`。
 */
export function encodeOctahedralNormal(value: XYZ | number, y?: number, z?: number): [number, number] {
    const [a, b, c] =
        typeof value === 'number'
            ? [value, y ?? 0, z ?? 0]
            : 'x' in value
              ? [value.x, value.y, value.z]
              : [value[0], value[1], value[2]];
    const scale = Math.max(Math.abs(a), Math.abs(b), Math.abs(c));
    if (!Number.isFinite(scale) || !scale) throw new RangeError('法线必须有限且非零');
    const length = Math.abs(a / scale) + Math.abs(b / scale) + Math.abs(c / scale);
    const u = a / scale / length,
        v = b / scale / length;
    return c >= 0 ? [u, v] : [(1 - Math.abs(v)) * (u < 0 ? -1 : 1), (1 - Math.abs(u)) * (v < 0 ? -1 : 1)];
}

/**
 * 从八面体坐标恢复单位法线。
 * @param value 八面体坐标（对象或类数组），或直接传入 u 分量。
 * @param v 当 `value` 为 u 分量时使用的 v 分量，省略时按 0 处理。
 * @returns 归一化的三维单位法线 `[x, y, z]`。
 */
export function decodeOctahedralNormal(value: XY | number, v?: number): [number, number, number] {
    const [u, w] =
        typeof value === 'number' ? [value, v ?? 0] : 'x' in value ? [value.x, value.y] : [value[0], value[1]];
    const z = 1 - Math.abs(u) - Math.abs(w),
        t = Math.max(-z, 0);
    const x = u + (u < 0 ? t : -t),
        y = w + (w < 0 ? t : -t);
    const length = Math.hypot(x, y, z);
    return [x / length, y / length, z / length];
}

/**
 * 归一化四元数，低 2 位存最大分量索引，其余三个分量各占 10 位。q 与 -q 编码相同。
 * @param value 四元数分量（对象或类数组，顺序为 x、y、z、w）；无需预先归一化。
 * @returns 无符号 32 位 smallest-three 编码；四元数非有限或为零时抛出 `RangeError`。
 */
export function encodeQuaternionSmallestThree(value: XYZW): number {
    const q = four(value);
    let max = 0;
    for (let i = 1; i < 4; i++) if (Math.abs(q[i]) > Math.abs(q[max])) max = i;
    if (!q[max] || !q.every(Number.isFinite)) throw new RangeError('四元数必须有限且非零');
    const scale = q[max];
    for (let i = 0; i < 4; i++) q[i] /= scale;
    const factor = (511 * Math.SQRT2) / Math.hypot(...q);
    let bits = max,
        shift = 2;
    for (let i = 0; i < 4; i++) {
        if (i === max) continue;
        bits |= (Math.round(q[i] * factor) & 1023) << shift;
        shift += 10;
    }
    return bits >>> 0;
}

/**
 * 解码单位四元数，省略分量选择正根；返回顺序为 x、y、z、w。
 * @param bits 32 位 smallest-three 编码。
 * @returns 按 x、y、z、w 顺序排列的单位四元数。
 */
export function decodeQuaternionSmallestThree(bits: number): Four {
    const q: Four = [0, 0, 0, 0],
        max = bits & 3;
    let sum = 0,
        shift = 2;
    for (let i = 0; i < 4; i++) {
        if (i === max) continue;
        q[i] = (((bits >>> shift) << 22) >> 22) / (511 * Math.SQRT2);
        sum += q[i] ** 2;
        shift += 10;
    }
    q[max] = Math.sqrt(Math.max(0, 1 - sum));
    return q;
}

/** 两个半精度分量，共 32 位。 */
export class PackedVector2 {
    /**
     * 包装已有的 32 位打包结果。
     * @param bits 低 16 位为 x、高 16 位为 y 的半精度位模式。
     */
    constructor(public readonly bits: number) {}
    /**
     * 将二维向量打包为两个半精度分量。
     * @param value 包含 x、y 分量的二维向量输入。
     * @returns 打包后的 32 位无符号整数。
     */
    static pack(value: XY): number {
        return packHalf2x16(value);
    }
    /**
     * 从 32 位位模式还原两个半精度分量。
     * @param bits 打包后的 32 位位模式。
     * @returns 依次为 x、y 解码值的二元组。
     */
    static unpack(bits: number) {
        return unpackHalf2x16(bits);
    }
    /**
     * 还原当前实例存储的两个半精度分量。
     * @returns 依次为 x、y 解码值的二元组。
     */
    unpack() {
        return PackedVector2.unpack(this.bits);
    }
}

/** 三个半精度分量，按 x、y、z 顺序存放。 */
export class PackedVector3 {
    /**
     * 包装已有的三维打包结果。
     * @param bits 按 x、y、z 顺序存放的三个半精度位模式。
     */
    constructor(public readonly bits: Uint16Array) {}
    /**
     * 将三维向量打包为三个半精度分量。
     * @param value 包含 x、y、z 分量的三维向量输入。
     * @returns 按 x、y、z 顺序存放三个半精度位模式的 `Uint16Array`。
     */
    static pack(value: XYZ): Uint16Array {
        const v = 'x' in value ? [value.x, value.y, value.z] : value;
        return new Uint16Array([Float16.encode(v[0]), Float16.encode(v[1]), Float16.encode(v[2])]);
    }
    /**
     * 从三个半精度位模式还原三维向量。
     * @param bits 含至少三个元素的半精度位模式序列。
     * @returns 按 x、y、z 顺序排列的解码值。
     */
    static unpack(bits: ArrayLike<number>): [number, number, number] {
        return [Float16.decode(bits[0]), Float16.decode(bits[1]), Float16.decode(bits[2])];
    }
    /**
     * 还原当前实例存储的三个半精度分量。
     * @returns 按 x、y、z 顺序排列的解码值。
     */
    unpack() {
        return PackedVector3.unpack(this.bits);
    }
}

/** 32 位 smallest-three 四元数。 */
export class PackedQuaternion {
    /**
     * 包装已有的 32 位四元数编码。
     * @param bits smallest-three 编码的 32 位位模式。
     */
    constructor(public readonly bits: number) {}
    /**
     * 将四元数编码为 32 位 smallest-three 位模式。
     * @param value 四元数分量（对象或类数组，顺序为 x、y、z、w）。
     * @returns 无符号 32 位编码。
     */
    static pack(value: XYZW): number {
        return encodeQuaternionSmallestThree(value);
    }
    /**
     * 从 32 位 smallest-three 编码解码单位四元数。
     * @param bits 32 位编码。
     * @returns 按 x、y、z、w 顺序排列的单位四元数。
     */
    static unpack(bits: number) {
        return decodeQuaternionSmallestThree(bits);
    }
    /**
     * 解码当前实例存储的四元数。
     * @returns 按 x、y、z、w 顺序排列的单位四元数。
     */
    unpack() {
        return PackedQuaternion.unpack(this.bits);
    }
}

/** 八面体法线，两个 SNORM16 分量打包成一个无符号整数。 */
export class PackedNormal {
    /**
     * 包装已有的法线打包结果。
     * @param bits 低 16 位为 u、高 16 位为 v 的 SNORM16 位模式。
     */
    constructor(public readonly bits: number) {}
    /**
     * 将三维法线编码为两个 SNORM16 八面体分量。
     * @param value 三维法线向量。
     * @returns 打包后的无符号 32 位整数；法线非有限或为零时抛出 `RangeError`。
     */
    static pack(value: XYZ): number {
        const [x, y] = encodeOctahedralNormal(value);
        return ((Math.round(x * 32767) & 65535) | (Math.round(y * 32767) << 16)) >>> 0;
    }
    /**
     * 从两个 SNORM16 八面体分量还原单位法线。
     * @param bits 打包后的 32 位位模式。
     * @returns 归一化的三维单位法线 `[x, y, z]`。
     */
    static unpack(bits: number) {
        return decodeOctahedralNormal(Math.max(-1, ((bits << 16) >> 16) / 32767), Math.max(-1, (bits >> 16) / 32767));
    }
    /**
     * 还原当前实例存储的单位法线。
     * @returns 归一化的三维单位法线 `[x, y, z]`。
     */
    unpack() {
        return PackedNormal.unpack(this.bits);
    }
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
    write(
        values: Record<string, number | ArrayLike<number> | {
            /**
             * 将对象内容转为可读取的数值数组。
             * @returns 按分量顺序排列的数值数组。
             */
            toArray(): ArrayLike<number>;
        }>,
        target?: ArrayBuffer | ArrayBufferView
    ): Uint8Array;
}
/**
 * 将 `n` 向上取整到最接近的 `a` 的倍数。
 * @param n 要取整的数值。
 * @param a 对齐倍数。
 * @returns 不小于 `n` 且为 `a` 倍数的数值。
 */
const alignTo = (n: number, a: number) => Math.ceil(n / a) * a;
/**
 * 解析 GPU 类型字符串，计算其规范化标量种类、行列数、对齐、列跨度与大小。
 * @param type 类型字符串，支持 `f32`/`u32`/`i32`、`float`/`uint`/`int`、`vec2/3/4` 及其整数与显式精度变体、`matCxR` 矩阵。
 * @param mode 布局模式，决定矩阵与向量的对齐规则。
 * @returns 规范化后的类型信息；不支持的类型抛出 `RangeError`。
 */
function typeInfo(type: string, mode: LayoutMode) {
    const vec = /^([iu]?)vec([234])(?:<(f32|i32|u32)>|([fiu]))?$/.exec(type);
    const mat = /^mat([234])(?:x([234]))?(?:<f32>|f)?$/.exec(type);
    let kind = type,
        rows = 1,
        cols = 1;
    if (vec && !(vec[1] && (vec[3] || vec[4]))) {
        rows = Number(vec[2]);
        kind = vec[3] || (vec[1] || vec[4] || 'f') + '32';
    } else if (mat) {
        cols = Number(mat[1]);
        rows = Number(mat[2] || mat[1]);
        kind = 'f32';
    } else if (type === 'float') kind = 'f32';
    else if (type === 'uint') kind = 'u32';
    else if (type === 'int') kind = 'i32';
    else if (!['f32', 'u32', 'i32'].includes(type)) throw new RangeError(`不支持的 GPU 类型: ${type}`);
    const align = mat && mode === 'std140' ? 16 : rows === 1 ? 4 : rows === 2 ? 8 : 16;
    const columnStride = alignTo(rows * 4, align);
    return {
        /** 规范化后的标量种类：`f32`、`i32` 或 `u32`。 */
        kind,
        /** 向量或矩阵的行数。 */
        rows,
        /** 矩阵列数；非矩阵为 1。 */
        cols,
        /** 相邻列之间的字节跨度。 */
        columnStride,
        /** 对齐字节数。 */
        align,
        /** 单个成员（不含数组）占用的字节数。 */
        size: mat ? cols * columnStride : rows * 4
    };
}

/**
 * 计算 std140/std430/WGSL 布局；vec3 始终按 16 字节对齐。
 * @param fields 字段声明记录或成员描述数组。
 * @param mode 布局模式，默认是 `std140`。
 * @returns 布局描述与写入方法；模式未知或成员声明非法时抛出 `RangeError`。
 */
export function createLayout(fields: LayoutFields, mode: LayoutMode = 'std140'): Layout {
    if (!['std140', 'std430', 'wgsl-uniform', 'wgsl-storage'].includes(mode)) throw new RangeError('未知的布局模式');
    const list: readonly {
        /** 成员名称。 */
        name: string;
        /** 成员类型字符串。 */
        type: string;
        /** 数组元素个数。 */
        count?: number;
    }[] = Array.isArray(fields)
        ? fields
        : Object.entries(fields).map(([name, type]) => ({ name, type }));
    const uniform = mode === 'std140' || mode === 'wgsl-uniform';
    const names = new Set<string>();
    let cursor = 0,
        maxAlign = 1;
    const members = list.map(({ name, type, count }) => {
        if (!name || names.has(name)) throw new RangeError(`重复或无效的成员名: ${name}`);
        names.add(name);
        const array = /^(.+)\[(\d+)\]$/.exec(type);
        if (array) {
            if (count !== undefined) throw new RangeError('重复指定数组长度');
            type = array[1];
            count = Number(array[2]);
        }
        const info = typeInfo(type, mode),
            align = uniform && count !== undefined ? 16 : info.align;
        const stride = alignTo(info.size, align);
        const size = count === undefined ? info.size : count * stride;
        if (!Number.isSafeInteger(count ?? 1) || size < 1 || !Number.isSafeInteger(size))
            throw new RangeError('无效的数组长度');
        cursor = alignTo(cursor, align);
        const member = {
            /** 成员名称。 */
            name,
            /** 去除数组后缀后的类型字符串。 */
            type,
            /** 成员起始字节偏移。 */
            offset: cursor,
            /** 成员占用总字节数。 */
            size,
            /** 成员对齐字节数。 */
            align,
            /** 数组元素个数。 */
            count: count ?? 1,
            /** 数组元素之间的字节步长。 */
            stride,
            /** 矩阵列之间的字节步长。 */
            columnStride: info.columnStride
        };
        cursor += size;
        maxAlign = Math.max(maxAlign, align);
        return member;
    });
    const alignment = uniform ? Math.max(16, maxAlign) : maxAlign;
    const size = alignTo(cursor, alignment);
    const plans = members.map((member) => ({ member, ...typeInfo(member.type, mode) }));
    return {
        /** 按声明顺序排列的成员布局。 */
        members,
        /** 布局总字节数（含末尾填充）。 */
        size,
        /** 布局起始对齐字节数。 */
        alignment,
        /**
         * 按布局将各成员写入目标缓冲区，并保留目标原有的填充字节。
         * @param values 以成员名为键的待写入值；可为数值、类数组或提供 `toArray()` 的对象。
         * @param target 可选的写入目标；省略时创建新的 `Uint8Array`。
         * @returns 写入后的字节视图。
         */
        write(values, target) {
            if (target && target.byteLength < size) throw new RangeError('写入目标过短');
            const bytes = !target
                ? new Uint8Array(size)
                : target instanceof ArrayBuffer
                  ? new Uint8Array(target, 0, size)
                  : new Uint8Array(target.buffer, target.byteOffset, size);
            const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
            for (const { member, kind, rows, cols } of plans) {
                const input = values[member.name];
                if (input === undefined) throw new RangeError(`缺少成员 ${member.name}`);
                const data = typeof input === 'number' ? [input] : 'toArray' in input ? input.toArray() : input;
                if (data.length !== member.count * rows * cols)
                    throw new RangeError(`成员 ${member.name} 分量数不匹配`);
                let i = 0;
                for (let element = 0; element < member.count; element++) {
                    for (let column = 0; column < cols; column++) {
                        const base = member.offset + element * member.stride + column * member.columnStride;
                        for (let row = 0; row < rows; row++) {
                            const offset = base + row * 4,
                                value = data[i++];
                            if (kind === 'u32') view.setUint32(offset, value, true);
                            else if (kind === 'i32') view.setInt32(offset, value, true);
                            else view.setFloat32(offset, value, true);
                        }
                    }
                }
            }
            return bytes;
        }
    };
}
/**
 * 以 std140 规则计算字段布局。
 * @param fields 字段声明记录或成员描述数组。
 * @returns 对应的布局描述与写入方法。
 */
export const layoutStd140 = (fields: Parameters<typeof createLayout>[0]) => createLayout(fields, 'std140');
/**
 * 以 std430 规则计算字段布局。
 * @param fields 字段声明记录或成员描述数组。
 * @returns 对应的布局描述与写入方法。
 */
export const layoutStd430 = (fields: Parameters<typeof createLayout>[0]) => createLayout(fields, 'std430');
/**
 * 以 WGSL uniform 规则计算字段布局，数组步长按 16 字节对齐。
 * @param fields 字段声明记录或成员描述数组。
 * @returns 对应的布局描述与写入方法。
 */
export const layoutWgslUniform = (fields: Parameters<typeof createLayout>[0]) => createLayout(fields, 'wgsl-uniform');
/**
 * 以 WGSL storage 规则计算字段布局。
 * @param fields 字段声明记录或成员描述数组。
 * @returns 对应的布局描述与写入方法。
 */
export const layoutWgslStorage = (fields: Parameters<typeof createLayout>[0]) => createLayout(fields, 'wgsl-storage');
