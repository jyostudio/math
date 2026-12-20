import { Float16, packUnorm4x8, unpackUnorm4x8 } from './packing.js';

/** 归一化浮点颜色或按字节存储的 Color32。 */
export type ColorLike =
    | Color32
    | {
          /** 红色分量，通常为 `0`～`1`。 */
          r: number;
          /** 绿色分量，通常为 `0`～`1`。 */
          g: number;
          /** 蓝色分量，通常为 `0`～`1`。 */
          b: number;
          /** 可选透明度，通常为 `0`～`1`；省略时按不透明处理。 */
          a?: number;
      };

/**
 * 将数值限制到指定区间。
 * @param v 要限制的数值。
 * @param lo 区间下界，默认 `0`。
 * @param hi 区间上界，默认 `1`。
 * @returns 限制在 `[lo, hi]` 内的数值。
 */
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
/**
 * 将数值四舍五入并饱和为 `0`～`255` 的字节值。
 * @param x 要量化的数值。
 * @returns 量化后的整数；非数值或负零返回 `0`。
 */
const byte = (x: number) => Math.round(clamp(x, 0, 255)) || 0;
// 对超出 sRGB 色域的负值做奇对称扩展，便于宽色域数据往返。
/**
 * 将单个 sRGB 分量解码为线性分量，负值按奇对称扩展。
 * @param v sRGB 分量值。
 * @returns 解码后的线性分量。
 */
function srgbToLinear(v: number) {
    const x = Math.abs(v);
    return x <= 0.04045 ? v / 12.92 : Math.sign(v) * ((x + 0.055) / 1.055) ** 2.4;
}
/**
 * 将单个线性分量编码为 sRGB 分量，负值按奇对称扩展。
 * @param v 线性分量值。
 * @returns 编码后的 sRGB 分量。
 */
function linearToSrgb(v: number) {
    const x = Math.abs(v);
    return x <= 0.0031308 ? 12.92 * v : Math.sign(v) * (1.055 * x ** (1 / 2.4) - 0.055);
}

/** 浮点 RGBA，默认不透明黑。不自动裁剪；HSV、HSL、XYZ、OKLab 转换以 sRGB 为入口。 */
export class Color {
    /**
     * 创建浮点 RGBA 颜色。
     * @param r 红色分量，默认 `0`。
     * @param g 绿色分量，默认 `0`。
     * @param b 蓝色分量，默认 `0`。
     * @param a 透明度，默认 `1`。
     */
    constructor(
        /** 红色分量，默认 `0`。 */
        public r = 0,
        /** 绿色分量，默认 `0`。 */
        public g = 0,
        /** 蓝色分量，默认 `0`。 */
        public b = 0,
        /** 透明度，默认 `1`。 */
        public a = 1
    ) {}
    /**
     * 创建当前颜色的独立副本。
     * @returns 分量相同的新颜色实例。
     */
    clone() {
        return new Color(this.r, this.g, this.b, this.a);
    }
    /**
     * 将分量按 RGBA 顺序转换为数组。
     * @returns 包含 `[r, g, b, a]` 的新数组。
     */
    toArray(): [number, number, number, number] {
        return [this.r, this.g, this.b, this.a];
    }
    /**
     * 按 RGBA 顺序迭代当前颜色的四个分量。
     * @returns 依次产出 `r`、`g`、`b`、`a` 的迭代器。
     */
    *[Symbol.iterator]() {
        yield* this.toArray();
    }
    /**
     * 从数组的指定偏移处读取 RGBA 分量。
     * @param v 提供颜色分量的数组或类数组对象。
     * @param offset 起始元素偏移，默认 `0`。
     * @returns 新颜色实例；缺少第四个元素时透明度取 `1`。
     */
    static fromArray(v: ArrayLike<number>, offset = 0) {
        return new Color(v[offset], v[offset + 1], v[offset + 2], v[offset + 3] ?? 1);
    }
    /**
     * 将浮点颜色或 `Color32` 转换为浮点 `Color`。
     * @param c 浮点颜色或按字节存储的 `Color32`。
     * @returns 分量归一化的新 `Color` 实例。
     */
    static from(c: ColorLike) {
        return c instanceof Color32 ? c.toColor() : new Color(c.r, c.g, c.b, c.a);
    }
    /**
     * 使用归一化 RGB 构造不透明颜色。
     * @param r 红色分量。
     * @param g 绿色分量。
     * @param b 蓝色分量。
     * @returns 透明度为 `1` 的新颜色。
     */
    static fromRGB(r: number, g: number, b: number) {
        return new Color(r, g, b);
    }
    /**
     * 使用归一化 RGBA 构造颜色。
     * @param r 红色分量。
     * @param g 绿色分量。
     * @param b 蓝色分量。
     * @param a 透明度。
     * @returns 指定 RGBA 分量的新颜色。
     */
    static fromRGBA(r: number, g: number, b: number, a: number) {
        return new Color(r, g, b, a);
    }
    /**
     * 提取 RGB 三个分量。
     * @returns 包含 `[r, g, b]` 的新数组。
     */
    toRGB(): [number, number, number] {
        return [this.r, this.g, this.b];
    }
    /**
     * 提取 RGBA 四个分量。
     * @returns 包含 `[r, g, b, a]` 的新数组。
     */
    toRGBA() {
        return this.toArray();
    }
    /**
     * 不透明纯红色。
     * @returns 分量 `(1, 0, 0)` 的新颜色。
     */
    static get red() {
        return new Color(1, 0, 0);
    }
    /**
     * 不透明纯绿色。
     * @returns 分量 `(0, 1, 0)` 的新颜色。
     */
    static get green() {
        return new Color(0, 1, 0);
    }
    /**
     * 不透明纯蓝色。
     * @returns 分量 `(0, 0, 1)` 的新颜色。
     */
    static get blue() {
        return new Color(0, 0, 1);
    }
    /**
     * 不透明白色。
     * @returns 分量 `(1, 1, 1)` 的新颜色。
     */
    static get white() {
        return new Color(1, 1, 1);
    }
    /**
     * 不透明黑色。
     * @returns 分量 `(0, 0, 0, 1)` 的新颜色。
     */
    static get black() {
        return new Color();
    }
    /**
     * 透明黑色。
     * @returns 分量 `(0, 0, 0, 0)` 的新颜色。
     */
    static get transparent() {
        return new Color(0, 0, 0, 0);
    }

    /**
     * 解析 RGB、RGBA、RRGGBB 或 RRGGBBAA 十六进制颜色，可带 `#` 前缀。
     * @param hex 十六进制颜色字符串，支持三位、四位、六位与八位格式。
     * @returns 解析出的浮点颜色。
     */
    static fromHex(hex: string) {
        let s = hex.trim().replace(/^#/, '');
        if (!/^[0-9a-f]+$/i.test(s) || ![3, 4, 6, 8].includes(s.length)) throw new RangeError('无效的 Hex 颜色');
        if (s.length <= 4) s = [...s].map((c) => c + c).join('');
        if (s.length === 6) s += 'ff';
        return Color.fromArray([0, 2, 4, 6].map((i) => parseInt(s.slice(i, i + 2), 16) / 255));
    }
    /**
     * 输出 CSS 十六进制字符串，默认保留 Alpha。
     * @param includeAlpha 是否输出最后两个 Alpha 十六进制字符，默认 `true`。
     * @returns 小写 `#rgb`、`#rgba`、`#rrggbb` 或 `#rrggbbaa` 字符串。
     */
    toHex(includeAlpha = true) {
        const values = includeAlpha ? this.toArray() : this.toRGB();
        return (
            '#' +
            values
                .map((x) =>
                    byte(x * 255)
                        .toString(16)
                        .padStart(2, '0')
                )
                .join('')
        );
    }
    /**
     * 将当前 sRGB 分量解码为线性值，Alpha 不参与转换。
     * @returns 新的线性颜色实例。
     */
    toLinear() {
        return new Color(srgbToLinear(this.r), srgbToLinear(this.g), srgbToLinear(this.b), this.a);
    }
    /**
     * 将当前线性 RGB 编码为 sRGB，Alpha 保持不变。
     * @returns 新的 sRGB 颜色实例。
     */
    toSRGB() {
        return new Color(linearToSrgb(this.r), linearToSrgb(this.g), linearToSrgb(this.b), this.a);
    }
    /**
     * 将线性颜色转换为 sRGB 浮点颜色。
     * @param c 待转换的线性颜色。
     * @returns 编码为 sRGB 的新颜色实例。
     */
    static fromLinear(c: ColorLike) {
        return Color.from(c).toSRGB();
    }
    /**
     * 将 sRGB 颜色转换为线性浮点颜色。
     * @param c 待转换的 sRGB 颜色。
     * @returns 解码为线性值的新颜色实例。
     */
    static fromSRGB(c: ColorLike) {
        return Color.from(c).toLinear();
    }

    /**
     * 从 HSV 分量构造 sRGB 颜色；色相 `h` 以圈为单位并自动环绕，`s`、`v` 取 `0`～`1`。
     * @param h 色相圈数，可为任意数值并自动取小数部分。
     * @param s 饱和度。
     * @param v 明度值。
     * @param a 透明度，默认 `1`。
     * @returns 对应的新颜色实例。
     */
    static fromHSV(h: number, s: number, v: number, a = 1) {
        h -= Math.floor(h);
        /**
         * 计算 HSV 转换中一个颜色通道的值。
         * @param n 通道对应的色相偏移系数。
         * @returns 该通道的归一化颜色值。
         */
        const f = (n: number) => {
            const k = (n + h * 6) % 6;
            return v * (1 - s * clamp(Math.min(k, 4 - k)));
        };
        return new Color(f(5), f(3), f(1), a);
    }
    /**
     * 转换为 HSV 分量；返回的色相以圈为单位，灰色约定为 `0`。
     * @returns 包含 `{ h, s, v }` 的 HSV 分量对象。
     */
    toHSV() {
        const { r, g, b } = this,
            v = Math.max(r, g, b),
            d = v - Math.min(r, g, b);
        let h = 0;
        if (d) {
            h = (v === r ? (g - b) / d : v === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6;
            if (h < 0) h += 1;
        }
        return {
            /** 以圈表示的色相。 */
            h,
            /** 饱和度；明度为零时取 `0`。 */
            s: v === 0 ? 0 : d / v,
            /** 明度值，即 RGB 最大分量。 */
            v
        };
    }
    /**
     * 从 HSL 分量构造 sRGB 颜色；色相 `h` 以圈为单位并自动环绕，`s`、`l` 取 `0`～`1`。
     * @param h 色相圈数，可为任意数值并自动取小数部分。
     * @param s 饱和度。
     * @param l 亮度。
     * @param a 透明度，默认 `1`。
     * @returns 对应的新颜色实例。
     */
    static fromHSL(h: number, s: number, l: number, a = 1) {
        h -= Math.floor(h);
        /**
         * 计算 HSL 转换中一个颜色通道的值。
         * @param n 通道对应的色相偏移系数。
         * @returns 该通道的归一化颜色值。
         */
        const f = (n: number) => {
            const k = (n + h * 12) % 12;
            return l - s * Math.min(l, 1 - l) * clamp(Math.min(k - 3, 9 - k), -1, 1);
        };
        return new Color(f(0), f(8), f(4), a);
    }
    /**
     * 转换为 HSL 分量。
     * @returns 包含 `{ h, s, l }` 的 HSL 分量对象。
     */
    toHSL() {
        const max = Math.max(this.r, this.g, this.b),
            min = Math.min(this.r, this.g, this.b);
        const l = (max + min) / 2;
        return {
            /** 以圈表示的色相。 */
            h: this.toHSV().h,
            /** 饱和度；灰色时取 `0`。 */
            s: max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1)),
            /** 亮度，即 RGB 最大值与最小值的平均。 */
            l
        };
    }

    /**
     * 从 sRGB 转换为 D65 白点的 CIE XYZ（白色 Y=1）。
     * @returns 包含 `{ x, y, z }` 的 CIE XYZ 分量对象。
     */
    toXYZ() {
        const { r, g, b } = this.toLinear();
        return {
            /** CIE XYZ 的 X 分量。 */
            x: 0.4124564 * r + 0.3575761 * g + 0.1804375 * b,
            /** CIE XYZ 的 Y 分量（亮度）。 */
            y: 0.2126729 * r + 0.7151522 * g + 0.072175 * b,
            /** CIE XYZ 的 Z 分量。 */
            z: 0.0193339 * r + 0.119192 * g + 0.9503041 * b
        };
    }
    /**
     * 从 D65 XYZ 转换为 sRGB，不裁剪超出色域的分量。
     * @param x CIE XYZ 的 X 分量。
     * @param y CIE XYZ 的 Y 分量（亮度）。
     * @param z CIE XYZ 的 Z 分量。
     * @param a 透明度，默认 `1`。
     * @returns 对应的新 sRGB 颜色实例。
     */
    static fromXYZ(x: number, y: number, z: number, a = 1) {
        return new Color(
            3.2404542 * x - 1.5371385 * y - 0.4985314 * z,
            -0.969266 * x + 1.8760108 * y + 0.041556 * z,
            0.0556434 * x - 0.2040259 * y + 1.0572252 * z,
            a
        ).toSRGB();
    }
    /**
     * 从 sRGB 转换为 OKLab；返回值中的 `a` 是色轴而非透明度。
     * @returns 包含 `{ l, a, b }` 的 OKLab 分量对象。
     */
    toOKLab() {
        const { r, g, b } = this.toLinear();
        const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
        const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
        const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
        return {
            /** OKLab 的感知亮度 `L`。 */
            l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
            /** OKLab 的红绿对立色轴 `a`，不是透明度。 */
            a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
            /** OKLab 的黄蓝对立色轴 `b`。 */
            b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
        };
    }
    /**
     * 从 sRGB 转换为 OKLCH；色相以弧度表示。
     * @returns 包含 `{ l, c, h }` 的 OKLCH 分量对象。
     */
    toOKLCH() {
        const { l, a, b } = this.toOKLab();
        return {
            /** OKLCH 的感知亮度 `L`。 */
            l,
            /** 彩度，即 OKLab 色轴的模长。 */
            c: Math.hypot(a, b),
            /** 以弧度表示的色相角。 */
            h: Math.atan2(b, a)
        };
    }
    /**
     * 将感知均匀的 OKLab 转换为 sRGB。
     * @param l OKLab 的感知亮度 `L`。
     * @param a OKLab 的红绿对立色轴 `a`。
     * @param b OKLab 的黄蓝对立色轴 `b`。
     * @param alpha 透明度，默认 `1`。
     * @returns 对应的新 sRGB 颜色实例。
     */
    static fromOKLab(l: number, a: number, b: number, alpha = 1) {
        const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
        const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
        const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
        return new Color(
            4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
            -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
            -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
            alpha
        ).toSRGB();
    }
    /**
     * 将 OKLCH 转换为 sRGB；色相以弧度表示。
     * @param l 感知亮度 `L`。
     * @param c 彩度。
     * @param h 以弧度表示的色相角。
     * @param a 透明度，默认 `1`。
     * @returns 对应的新 sRGB 颜色实例。
     */
    static fromOKLCH(l: number, c: number, h: number, a = 1) {
        return Color.fromOKLab(l, c * Math.cos(h), c * Math.sin(h), a);
    }

    /**
     * 将 RGB 分量乘以 Alpha，返回预乘后的新颜色。
     * @returns 新的预乘 Alpha 颜色实例。
     */
    premultiply() {
        return new Color(this.r * this.a, this.g * this.a, this.b * this.a, this.a);
    }
    /**
     * 从预乘 Alpha 还原颜色；零 Alpha 返回透明黑。
     * @returns 新的非预乘颜色实例。
     */
    unpremultiply() {
        return this.a ? new Color(this.r / this.a, this.g / this.a, this.b / this.a, this.a) : Color.transparent;
    }
    /**
     * 在 RGB 与 Alpha 分量上做线性插值。
     * @param a 起点颜色。
     * @param b 终点颜色。
     * @param t 向终点颜色插值的权重；`0` 取起点，`1` 取终点。
     * @returns 各分量线性插值后的新颜色实例。
     */
    static lerp(a: ColorLike, b: ColorLike, t: number) {
        const x = Color.from(a),
            y = Color.from(b);
        return new Color(x.r + (y.r - x.r) * t, x.g + (y.g - x.g) * t, x.b + (y.b - x.b) * t, x.a + (y.a - x.a) * t);
    }
    /**
     * 按黑体色温估算 sRGB 颜色。
     * @param kelvin 色温（开尔文），计算前限制在 `1000`～`40000`。
     * @param alpha 透明度，默认 `1`。
     * @returns 估算出的新颜色实例。
     */
    static fromTemperature(kelvin: number, alpha = 1) {
        const t = clamp(kelvin, 1000, 40000) / 100;
        let r: number, g: number, b: number;
        if (t <= 66) {
            r = 255;
            g = 99.4708025861 * Math.log(t) - 161.1195681661;
            b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
        } else {
            r = 329.698727446 * (t - 60) ** -0.1332047592;
            g = 288.1221695283 * (t - 60) ** -0.0755148492;
            b = 255;
        }
        return new Color(clamp(r / 255), clamp(g / 255), clamp(b / 255), alpha);
    }
    /**
     * 对 RGB 应用幂律 gamma 校正，Alpha 原样保留。
     * @param c 待校正的颜色。
     * @param exponent gamma 指数，必须为有限正数，默认 `2.2`。
     * @returns 校正后的新颜色实例。
     */
    static gamma(c: ColorLike, exponent = 2.2) {
        if (!(exponent > 0) || !Number.isFinite(exponent)) throw new RangeError('Gamma 必须是有限正数');
        const x = Color.from(c);
        /**
         * 对单个分量应用幂律 gamma 校正。
         * @param v 待校正的数值分量。
         * @returns 校正后的分量值，保留原始符号。
         */
        const fn = (v: number) => Math.sign(v) * Math.abs(v) ** (1 / exponent);
        return new Color(fn(x.r), fn(x.g), fn(x.b), x.a);
    }
    /**
     * 对当前颜色的 RGB 分量应用幂律 gamma 校正，Alpha 原样保留。
     * @param exponent gamma 指数，必须为有限正数，默认 `2.2`。
     * @returns 校正后的新颜色实例。
     */
    gamma(exponent = 2.2) {
        return Color.gamma(this, exponent);
    }
    /**
     * 对当前颜色的 RGB 分量做 Reinhard 或 ACES 色调映射，输入可为 HDR 分量。
     * @param method 色调映射方式，默认 `'reinhard'`。
     * @returns 映射到 `[0, 1]` 的新颜色实例，Alpha 保持不变。
     */
    toneMap(method: 'reinhard' | 'aces' = 'reinhard') {
        /**
         * 对单个 RGB 分量应用选定的色调映射。
         * @param x 待映射的 HDR 分量。
         * @returns 映射到 `[0, 1]` 的分量。
         */
        const map = (x: number) => {
            if (x <= 0) return 0;
            if (method === 'aces') return x >= 8 ? 1 : clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14));
            return x === Infinity ? 1 : x / (1 + x);
        };
        return new Color(map(this.r), map(this.g), map(this.b), this.a);
    }
    /**
     * 按 GPU 内存顺序将颜色打包为 RGBA8 字，R 位于最低 8 位。
     * @param c 待打包的颜色。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    static pack(c: ColorLike) {
        return Color.from(c).packRGBA8();
    }
    /**
     * 将颜色转换为浮点颜色后打包为 RGBA8 字。
     * @param c 待打包的颜色。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    static packRGBA8(c: ColorLike) {
        return Color.from(c).packRGBA8();
    }
    /**
     * 按 GPU 内存顺序将当前颜色打包为 RGBA8 字，R 位于最低 8 位。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    packRGBA8() {
        return packUnorm4x8([this.r, this.g, this.b, this.a]);
    }
    /**
     * 从低位到高位依次解包 RGBA8 字。
     * @param bits 打包的 32 位 RGBA8 字。
     * @returns 四个归一化分量组成的新颜色实例。
     */
    static unpackRGBA8(bits: number) {
        const [r, g, b, a] = unpackUnorm4x8(bits);
        return new Color(r, g, b, a);
    }
    /**
     * 将当前颜色打包为 RGB10A2 UNORM，R 在低 10 位，Alpha 在高 2 位。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    packRGB10A2() {
        /**
         * 将归一化分量量化为 10 位整数。
         * @param x 待量化的归一化分量。
         * @returns `0`～`1023` 的量化值。
         */
        const q = (x: number) => Math.round(clamp(x) * 1023);
        return (q(this.r) | (q(this.g) << 10) | (q(this.b) << 20) | (Math.round(clamp(this.a) * 3) << 30)) >>> 0;
    }
    /**
     * 将颜色转换为浮点颜色后打包为 RGB10A2 UNORM。
     * @param c 待打包的颜色。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    static packRGB10A2(c: ColorLike) {
        return Color.from(c).packRGB10A2();
    }
    /**
     * 从低位到高位解包 RGB10A2 UNORM。
     * @param bits 打包的 RGB10A2 字。
     * @returns 归一化分量组成的新颜色实例。
     */
    static unpackRGB10A2(bits: number) {
        return new Color(
            (bits & 1023) / 1023,
            ((bits >>> 10) & 1023) / 1023,
            ((bits >>> 20) & 1023) / 1023,
            (bits >>> 30) / 3
        );
    }
    /**
     * 将 RGBA 四个分量编码为 binary16，并按顺序返回位模式。
     * @returns 长度为 `4`、依次存放 R、G、B、A 位模式的 `Uint16Array`。
     */
    packRGBA16F() {
        return new Uint16Array([
            Float16.encode(this.r),
            Float16.encode(this.g),
            Float16.encode(this.b),
            Float16.encode(this.a)
        ]);
    }
    /**
     * 将颜色转换为浮点颜色后编码为 RGBA binary16 位模式数组。
     * @param c 待编码的颜色。
     * @returns 长度为 `4`、依次存放 RGBA 位模式的 `Uint16Array`。
     */
    static packRGBA16F(c: ColorLike) {
        return Color.from(c).packRGBA16F();
    }
    /**
     * 将四个 binary16 位模式解码为 RGBA 颜色。
     * @param bits 按 RGBA 顺序提供四个 binary16 位模式的类数组对象。
     * @returns 解码后的新颜色实例。
     */
    static unpackRGBA16F(bits: ArrayLike<number>) {
        return new Color(
            Float16.decode(bits[0]),
            Float16.decode(bits[1]),
            Float16.decode(bits[2]),
            Float16.decode(bits[3])
        );
    }
}

/** 四个 0～255 的字节通道，写入时四舍五入并饱和。 */
export class Color32 {
    /** 按 RGBA 顺序存储的四个 8 位无符号通道字节。 */
    readonly #bytes = new Uint8Array(4);
    /**
     * 创建按字节存储的 RGBA 颜色。
     * @param r 红色通道，默认 `0`；写入时四舍五入并限制到 `0`～`255`。
     * @param g 绿色通道，默认 `0`；写入时四舍五入并限制到 `0`～`255`。
     * @param b 蓝色通道，默认 `0`；写入时四舍五入并限制到 `0`～`255`。
     * @param a 透明度通道，默认 `255`；写入时四舍五入并限制到 `0`～`255`。
     */
    constructor(r = 0, g = 0, b = 0, a = 255) {
        this.r = r;
        this.g = g;
        this.b = b;
        this.a = a;
    }
    /**
     * 读取红色通道的字节值。
     * @returns `0`～`255` 的红色通道值。
     */
    get r() {
        return this.#bytes[0];
    }
    /**
     * 设置红色通道；数值四舍五入并饱和到 `0`～`255`。
     * @param v 新的红色通道值。
     */
    set r(v: number) {
        this.#bytes[0] = byte(v);
    }
    /**
     * 读取绿色通道的字节值。
     * @returns `0`～`255` 的绿色通道值。
     */
    get g() {
        return this.#bytes[1];
    }
    /**
     * 设置绿色通道；数值四舍五入并饱和到 `0`～`255`。
     * @param v 新的绿色通道值。
     */
    set g(v: number) {
        this.#bytes[1] = byte(v);
    }
    /**
     * 读取蓝色通道的字节值。
     * @returns `0`～`255` 的蓝色通道值。
     */
    get b() {
        return this.#bytes[2];
    }
    /**
     * 设置蓝色通道；数值四舍五入并饱和到 `0`～`255`。
     * @param v 新的蓝色通道值。
     */
    set b(v: number) {
        this.#bytes[2] = byte(v);
    }
    /**
     * 读取透明度通道的字节值。
     * @returns `0`～`255` 的透明度通道值。
     */
    get a() {
        return this.#bytes[3];
    }
    /**
     * 设置透明度通道；数值四舍五入并饱和到 `0`～`255`。
     * @param v 新的透明度通道值。
     */
    set a(v: number) {
        this.#bytes[3] = byte(v);
    }
    /**
     * 将四个通道复制为数组。
     * @returns 按 RGBA 顺序包含四个字节的新数组。
     */
    toArray() {
        return Array.from(this.#bytes);
    }
    /**
     * 将字节通道归一化为浮点颜色。
     * @returns 各分量除以 `255` 后的新 `Color` 实例。
     */
    toColor() {
        return new Color(this.r / 255, this.g / 255, this.b / 255, this.a / 255);
    }
    /**
     * 将四个字节通道按 RGBA 顺序打包，R 位于最低 8 位。
     * @returns 以无符号 32 位整数表示的打包结果。
     */
    packRGBA8() {
        return (this.r | (this.g << 8) | (this.b << 16) | (this.a << 24)) >>> 0;
    }
    /**
     * 从 RGBA8 打包字解包各字节通道。
     * @param bits 打包的 32 位 RGBA8 字。
     * @returns 新的 `Color32` 实例。
     */
    static fromPacked(bits: number) {
        return new Color32(bits & 255, (bits >>> 8) & 255, (bits >>> 16) & 255, bits >>> 24);
    }
    /**
     * 将任意颜色转换为按字节存储的 RGBA 颜色。
     * @param c 待转换的颜色。
     * @returns 经过饱和量化后的新 `Color32` 实例。
     */
    static fromColor(c: ColorLike) {
        return Color32.fromPacked(Color.packRGBA8(c));
    }
}

/** 可保存超过 1.0 的 HDR 颜色；方法继承自 Color。 */
export class ColorHDR extends Color {
    /**
     * 按曝光档数缩放线性光强，保留透明度。
     * @param stops 曝光档数；每档将光强乘以 `2`。
     * @returns 按 `2 ** stops` 缩放 RGB 后的新 `ColorHDR` 实例。
     */
    exposure(stops: number) {
        const gain = 2 ** stops;
        return new ColorHDR(this.r * gain, this.g * gain, this.b * gain, this.a);
    }
}
