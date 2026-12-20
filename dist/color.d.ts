/** 归一化浮点颜色或按字节存储的 Color32。 */
export type ColorLike = Color32 | {
    /** 红色分量，通常为 `0`～`1`。 */
    r: number;
    /** 绿色分量，通常为 `0`～`1`。 */
    g: number;
    /** 蓝色分量，通常为 `0`～`1`。 */
    b: number;
    /** 可选透明度，通常为 `0`～`1`；省略时按不透明处理。 */
    a?: number;
};
/** 浮点 RGBA，默认不透明黑。不自动裁剪；HSV、HSL、XYZ、OKLab 转换以 sRGB 为入口。 */
export declare class Color {
    /** 红色分量，默认 `0`。 */
    r: number;
    /** 绿色分量，默认 `0`。 */
    g: number;
    /** 蓝色分量，默认 `0`。 */
    b: number;
    /** 透明度，默认 `1`。 */
    a: number;
    /**
     * 创建浮点 RGBA 颜色。
     * @param r 红色分量，默认 `0`。
     * @param g 绿色分量，默认 `0`。
     * @param b 蓝色分量，默认 `0`。
     * @param a 透明度，默认 `1`。
     */
    constructor(
    /** 红色分量，默认 `0`。 */
    r?: number, 
    /** 绿色分量，默认 `0`。 */
    g?: number, 
    /** 蓝色分量，默认 `0`。 */
    b?: number, 
    /** 透明度，默认 `1`。 */
    a?: number);
    /**
     * 创建当前颜色的独立副本。
     * @returns 分量相同的新颜色实例。
     */
    clone(): Color;
    /**
     * 将分量按 RGBA 顺序转换为数组。
     * @returns 包含 `[r, g, b, a]` 的新数组。
     */
    toArray(): [number, number, number, number];
    /**
     * 按 RGBA 顺序迭代当前颜色的四个分量。
     * @returns 依次产出 `r`、`g`、`b`、`a` 的迭代器。
     */
    [Symbol.iterator](): Generator<number, void, unknown>;
    /**
     * 从数组的指定偏移处读取 RGBA 分量。
     * @param v 提供颜色分量的数组或类数组对象。
     * @param offset 起始元素偏移，默认 `0`。
     * @returns 新颜色实例；缺少第四个元素时透明度取 `1`。
     */
    static fromArray(v: ArrayLike<number>, offset?: number): Color;
    /**
     * 将浮点颜色或 `Color32` 转换为浮点 `Color`。
     * @param c 浮点颜色或按字节存储的 `Color32`。
     * @returns 分量归一化的新 `Color` 实例。
     */
    static from(c: ColorLike): Color;
    /**
     * 使用归一化 RGB 构造不透明颜色。
     * @param r 红色分量。
     * @param g 绿色分量。
     * @param b 蓝色分量。
     * @returns 透明度为 `1` 的新颜色。
     */
    static fromRGB(r: number, g: number, b: number): Color;
    /**
     * 使用归一化 RGBA 构造颜色。
     * @param r 红色分量。
     * @param g 绿色分量。
     * @param b 蓝色分量。
     * @param a 透明度。
     * @returns 指定 RGBA 分量的新颜色。
     */
    static fromRGBA(r: number, g: number, b: number, a: number): Color;
    /**
     * 提取 RGB 三个分量。
     * @returns 包含 `[r, g, b]` 的新数组。
     */
    toRGB(): [number, number, number];
    /**
     * 提取 RGBA 四个分量。
     * @returns 包含 `[r, g, b, a]` 的新数组。
     */
    toRGBA(): [number, number, number, number];
    /**
     * 不透明纯红色。
     * @returns 分量 `(1, 0, 0)` 的新颜色。
     */
    static get red(): Color;
    /**
     * 不透明纯绿色。
     * @returns 分量 `(0, 1, 0)` 的新颜色。
     */
    static get green(): Color;
    /**
     * 不透明纯蓝色。
     * @returns 分量 `(0, 0, 1)` 的新颜色。
     */
    static get blue(): Color;
    /**
     * 不透明白色。
     * @returns 分量 `(1, 1, 1)` 的新颜色。
     */
    static get white(): Color;
    /**
     * 不透明黑色。
     * @returns 分量 `(0, 0, 0, 1)` 的新颜色。
     */
    static get black(): Color;
    /**
     * 透明黑色。
     * @returns 分量 `(0, 0, 0, 0)` 的新颜色。
     */
    static get transparent(): Color;
    /**
     * 解析 RGB、RGBA、RRGGBB 或 RRGGBBAA 十六进制颜色，可带 `#` 前缀。
     * @param hex 十六进制颜色字符串，支持三位、四位、六位与八位格式。
     * @returns 解析出的浮点颜色。
     */
    static fromHex(hex: string): Color;
    /**
     * 输出 CSS 十六进制字符串，默认保留 Alpha。
     * @param includeAlpha 是否输出最后两个 Alpha 十六进制字符，默认 `true`。
     * @returns 小写 `#rgb`、`#rgba`、`#rrggbb` 或 `#rrggbbaa` 字符串。
     */
    toHex(includeAlpha?: boolean): string;
    /**
     * 将当前 sRGB 分量解码为线性值，Alpha 不参与转换。
     * @returns 新的线性颜色实例。
     */
    toLinear(): Color;
    /**
     * 将当前线性 RGB 编码为 sRGB，Alpha 保持不变。
     * @returns 新的 sRGB 颜色实例。
     */
    toSRGB(): Color;
    /**
     * 将线性颜色转换为 sRGB 浮点颜色。
     * @param c 待转换的线性颜色。
     * @returns 编码为 sRGB 的新颜色实例。
     */
    static fromLinear(c: ColorLike): Color;
    /**
     * 将 sRGB 颜色转换为线性浮点颜色。
     * @param c 待转换的 sRGB 颜色。
     * @returns 解码为线性值的新颜色实例。
     */
    static fromSRGB(c: ColorLike): Color;
    /**
     * 从 HSV 分量构造 sRGB 颜色；色相 `h` 以圈为单位并自动环绕，`s`、`v` 取 `0`～`1`。
     * @param h 色相圈数，可为任意数值并自动取小数部分。
     * @param s 饱和度。
     * @param v 明度值。
     * @param a 透明度，默认 `1`。
     * @returns 对应的新颜色实例。
     */
    static fromHSV(h: number, s: number, v: number, a?: number): Color;
    /**
     * 转换为 HSV 分量；返回的色相以圈为单位，灰色约定为 `0`。
     * @returns 包含 `{ h, s, v }` 的 HSV 分量对象。
     */
    toHSV(): {
        /** 以圈表示的色相。 */
        h: number;
        /** 饱和度；明度为零时取 `0`。 */
        s: number;
        /** 明度值，即 RGB 最大分量。 */
        v: number;
    };
    /**
     * 从 HSL 分量构造 sRGB 颜色；色相 `h` 以圈为单位并自动环绕，`s`、`l` 取 `0`～`1`。
     * @param h 色相圈数，可为任意数值并自动取小数部分。
     * @param s 饱和度。
     * @param l 亮度。
     * @param a 透明度，默认 `1`。
     * @returns 对应的新颜色实例。
     */
    static fromHSL(h: number, s: number, l: number, a?: number): Color;
    /**
     * 转换为 HSL 分量。
     * @returns 包含 `{ h, s, l }` 的 HSL 分量对象。
     */
    toHSL(): {
        /** 以圈表示的色相。 */
        h: number;
        /** 饱和度；灰色时取 `0`。 */
        s: number;
        /** 亮度，即 RGB 最大值与最小值的平均。 */
        l: number;
    };
    /**
     * 从 sRGB 转换为 D65 白点的 CIE XYZ（白色 Y=1）。
     * @returns 包含 `{ x, y, z }` 的 CIE XYZ 分量对象。
     */
    toXYZ(): {
        /** CIE XYZ 的 X 分量。 */
        x: number;
        /** CIE XYZ 的 Y 分量（亮度）。 */
        y: number;
        /** CIE XYZ 的 Z 分量。 */
        z: number;
    };
    /**
     * 从 D65 XYZ 转换为 sRGB，不裁剪超出色域的分量。
     * @param x CIE XYZ 的 X 分量。
     * @param y CIE XYZ 的 Y 分量（亮度）。
     * @param z CIE XYZ 的 Z 分量。
     * @param a 透明度，默认 `1`。
     * @returns 对应的新 sRGB 颜色实例。
     */
    static fromXYZ(x: number, y: number, z: number, a?: number): Color;
    /**
     * 从 sRGB 转换为 OKLab；返回值中的 `a` 是色轴而非透明度。
     * @returns 包含 `{ l, a, b }` 的 OKLab 分量对象。
     */
    toOKLab(): {
        /** OKLab 的感知亮度 `L`。 */
        l: number;
        /** OKLab 的红绿对立色轴 `a`，不是透明度。 */
        a: number;
        /** OKLab 的黄蓝对立色轴 `b`。 */
        b: number;
    };
    /**
     * 从 sRGB 转换为 OKLCH；色相以弧度表示。
     * @returns 包含 `{ l, c, h }` 的 OKLCH 分量对象。
     */
    toOKLCH(): {
        /** OKLCH 的感知亮度 `L`。 */
        l: number;
        /** 彩度，即 OKLab 色轴的模长。 */
        c: number;
        /** 以弧度表示的色相角。 */
        h: number;
    };
    /**
     * 将感知均匀的 OKLab 转换为 sRGB。
     * @param l OKLab 的感知亮度 `L`。
     * @param a OKLab 的红绿对立色轴 `a`。
     * @param b OKLab 的黄蓝对立色轴 `b`。
     * @param alpha 透明度，默认 `1`。
     * @returns 对应的新 sRGB 颜色实例。
     */
    static fromOKLab(l: number, a: number, b: number, alpha?: number): Color;
    /**
     * 将 OKLCH 转换为 sRGB；色相以弧度表示。
     * @param l 感知亮度 `L`。
     * @param c 彩度。
     * @param h 以弧度表示的色相角。
     * @param a 透明度，默认 `1`。
     * @returns 对应的新 sRGB 颜色实例。
     */
    static fromOKLCH(l: number, c: number, h: number, a?: number): Color;
    /**
     * 将 RGB 分量乘以 Alpha，返回预乘后的新颜色。
     * @returns 新的预乘 Alpha 颜色实例。
     */
    premultiply(): Color;
    /**
     * 从预乘 Alpha 还原颜色；零 Alpha 返回透明黑。
     * @returns 新的非预乘颜色实例。
     */
    unpremultiply(): Color;
    /**
     * 在 RGB 与 Alpha 分量上做线性插值。
     * @param a 起点颜色。
     * @param b 终点颜色。
     * @param t 向终点颜色插值的权重；`0` 取起点，`1` 取终点。
     * @returns 各分量线性插值后的新颜色实例。
     */
    static lerp(a: ColorLike, b: ColorLike, t: number): Color;
    /**
     * 按黑体色温估算 sRGB 颜色。
     * @param kelvin 色温（开尔文），计算前限制在 `1000`～`40000`。
     * @param alpha 透明度，默认 `1`。
     * @returns 估算出的新颜色实例。
     */
    static fromTemperature(kelvin: number, alpha?: number): Color;
    /**
     * 对 RGB 应用幂律 gamma 校正，Alpha 原样保留。
     * @param c 待校正的颜色。
     * @param exponent gamma 指数，必须为有限正数，默认 `2.2`。
     * @returns 校正后的新颜色实例。
     */
    static gamma(c: ColorLike, exponent?: number): Color;
    /**
     * 对当前颜色的 RGB 分量应用幂律 gamma 校正，Alpha 原样保留。
     * @param exponent gamma 指数，必须为有限正数，默认 `2.2`。
     * @returns 校正后的新颜色实例。
     */
    gamma(exponent?: number): Color;
    /**
     * 对当前颜色的 RGB 分量做 Reinhard 或 ACES 色调映射，输入可为 HDR 分量。
     * @param method 色调映射方式，默认 `'reinhard'`。
     * @returns 映射到 `[0, 1]` 的新颜色实例，Alpha 保持不变。
     */
    toneMap(method?: 'reinhard' | 'aces'): Color;
    /**
     * 按 GPU 内存顺序将颜色打包为 RGBA8 字，R 位于最低 8 位。
     * @param c 待打包的颜色。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    static pack(c: ColorLike): number;
    /**
     * 将颜色转换为浮点颜色后打包为 RGBA8 字。
     * @param c 待打包的颜色。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    static packRGBA8(c: ColorLike): number;
    /**
     * 按 GPU 内存顺序将当前颜色打包为 RGBA8 字，R 位于最低 8 位。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    packRGBA8(): number;
    /**
     * 从低位到高位依次解包 RGBA8 字。
     * @param bits 打包的 32 位 RGBA8 字。
     * @returns 四个归一化分量组成的新颜色实例。
     */
    static unpackRGBA8(bits: number): Color;
    /**
     * 将当前颜色打包为 RGB10A2 UNORM，R 在低 10 位，Alpha 在高 2 位。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    packRGB10A2(): number;
    /**
     * 将颜色转换为浮点颜色后打包为 RGB10A2 UNORM。
     * @param c 待打包的颜色。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    static packRGB10A2(c: ColorLike): number;
    /**
     * 从低位到高位解包 RGB10A2 UNORM。
     * @param bits 打包的 RGB10A2 字。
     * @returns 归一化分量组成的新颜色实例。
     */
    static unpackRGB10A2(bits: number): Color;
    /**
     * 将 RGBA 四个分量编码为 binary16，并按顺序返回位模式。
     * @returns 长度为 `4`、依次存放 R、G、B、A 位模式的 `Uint16Array`。
     */
    packRGBA16F(): Uint16Array<ArrayBuffer>;
    /**
     * 将颜色转换为浮点颜色后编码为 RGBA binary16 位模式数组。
     * @param c 待编码的颜色。
     * @returns 长度为 `4`、依次存放 RGBA 位模式的 `Uint16Array`。
     */
    static packRGBA16F(c: ColorLike): Uint16Array<ArrayBuffer>;
    /**
     * 将四个 binary16 位模式解码为 RGBA 颜色。
     * @param bits 按 RGBA 顺序提供四个 binary16 位模式的类数组对象。
     * @returns 解码后的新颜色实例。
     */
    static unpackRGBA16F(bits: ArrayLike<number>): Color;
}
/** 四个 0～255 的字节通道，写入时四舍五入并饱和。 */
export declare class Color32 {
    #private;
    /**
     * 创建按字节存储的 RGBA 颜色。
     * @param r 红色通道，默认 `0`；写入时四舍五入并限制到 `0`～`255`。
     * @param g 绿色通道，默认 `0`；写入时四舍五入并限制到 `0`～`255`。
     * @param b 蓝色通道，默认 `0`；写入时四舍五入并限制到 `0`～`255`。
     * @param a 透明度通道，默认 `255`；写入时四舍五入并限制到 `0`～`255`。
     */
    constructor(r?: number, g?: number, b?: number, a?: number);
    /**
     * 读取红色通道的字节值。
     * @returns `0`～`255` 的红色通道值。
     */
    get r(): number;
    /**
     * 设置红色通道；数值四舍五入并饱和到 `0`～`255`。
     * @param v 新的红色通道值。
     */
    set r(v: number);
    /**
     * 读取绿色通道的字节值。
     * @returns `0`～`255` 的绿色通道值。
     */
    get g(): number;
    /**
     * 设置绿色通道；数值四舍五入并饱和到 `0`～`255`。
     * @param v 新的绿色通道值。
     */
    set g(v: number);
    /**
     * 读取蓝色通道的字节值。
     * @returns `0`～`255` 的蓝色通道值。
     */
    get b(): number;
    /**
     * 设置蓝色通道；数值四舍五入并饱和到 `0`～`255`。
     * @param v 新的蓝色通道值。
     */
    set b(v: number);
    /**
     * 读取透明度通道的字节值。
     * @returns `0`～`255` 的透明度通道值。
     */
    get a(): number;
    /**
     * 设置透明度通道；数值四舍五入并饱和到 `0`～`255`。
     * @param v 新的透明度通道值。
     */
    set a(v: number);
    /**
     * 将四个通道复制为数组。
     * @returns 按 RGBA 顺序包含四个字节的新数组。
     */
    toArray(): number[];
    /**
     * 将字节通道归一化为浮点颜色。
     * @returns 各分量除以 `255` 后的新 `Color` 实例。
     */
    toColor(): Color;
    /**
     * 将四个字节通道按 RGBA 顺序打包，R 位于最低 8 位。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    packRGBA8(): number;
    /**
     * 从 RGBA8 打包字解包各字节通道。
     * @param bits 打包的 32 位 RGBA8 字。
     * @returns 新的 `Color32` 实例。
     */
    static fromPacked(bits: number): Color32;
    /**
     * 将任意颜色转换为按字节存储的 RGBA 颜色。
     * @param c 待转换的颜色。
     * @returns 经过饱和量化后的新 `Color32` 实例。
     */
    static fromColor(c: ColorLike): Color32;
}
/** 可保存超过 1.0 的 HDR 颜色；方法继承自 Color。 */
export declare class ColorHDR extends Color {
    /**
     * 按曝光档数缩放线性光强，保留透明度。
     * @param stops 曝光档数；每档将光强乘以 `2`。
     * @returns 按 `2 ** stops` 缩放 RGB 后的新 `ColorHDR` 实例。
     */
    exposure(stops: number): ColorHDR;
}
