// 每次处理一整条 RGBA；半浮点内核一次处理四个标量，末尾用单 lane 读写。
const load = '(v128.load (local.get $src))';
const x = '(local.get $x)', y = '(local.get $y)', a = '(local.get $a)';
/**
 * 生成将浮点常量广播到四个 f32 通道的 WAT 表达式。
 * @param n 要广播的数值。
 * @returns `f32x4.splat` 形式的 WAT 表达式。
 */
const fv = n => `(f32x4.splat (f32.const ${n}))`;
/**
 * 生成将整数常量广播到四个 i32 通道的 WAT 表达式。
 * @param n 要广播的整数（允许十六进制字符串）。
 * @returns `i32x4.splat` 形式的 WAT 表达式。
 */
const iv = n => `(i32x4.splat (i32.const ${n}))`;
const alphaMask = '(v128.const i32x4 0 0 0 -1)';
/**
 * 生成保留原记录 alpha 通道、替换 RGB 通道的位选择表达式。
 * @param result 新颜色通道的 WAT 表达式。
 * @returns `v128.bitselect` 选择表达式。
 */
const keepAlpha = result => `(v128.bitselect ${x} ${result} ${alphaMask})`;
/**
 * 生成向目标地址写入整条 v128 的存储指令。
 * @param result 待写回的表达式。
 * @returns 存储指令文本。
 */
const store = result => `(v128.store (local.get $dst) ${result})`;
/**
 * 生成推进源/目标指针并递减剩余记录数的 WAT 语句。
 * @param src 源指针字节增量。
 * @param dst 目标指针字节增量。
 * @param step 剩余记录数的递减量。
 * @returns 推进指针与计数的 WAT 文本。
 */
const advance = (src, dst, step) => `
    (local.set $src (i32.add (local.get $src) (i32.const ${src})))
    (local.set $dst (i32.add (local.get $dst) (i32.const ${dst})))
    (local.set $n (i32.sub (local.get $n) (i32.const ${step})))`;
/**
 * 生成按记录逐个处理并写出结果的导出函数。
 * @param name 导出函数名。
 * @param body 处理单条记录的 WAT 指令文本。
 * @param src 每条记录的源步长（字节，默认 `16`）。
 * @param dst 每条记录的目标步长（字节，默认 `16`）。
 * @returns 导出函数的 WAT 文本。
 */
function record(name, body, src = 16, dst = 16) {
    return `
(func (export "${name}") (param $src i32) (param $dst i32) (param $n i32)
  (local $x v128) (local $a v128) (local $y v128) (local $z v128)
  (if (i32.eqz (local.get $n)) (then return))
  (loop $records
    ${body}
    ${advance(src, dst, 1)}
        (br_if $records (local.get $n))))`;
}
/**
 * 生成保留 alpha 通道的 RGBA 颜色变换导出函数。
 * @param name 颜色操作名称（导出为 `color_<name>`）。
 * @param body 对 `$x` 进行变换并写入 `$y` 的指令文本。
 * @returns 导出函数的 WAT 文本。
 */
function rgba(name, body) {
    return record('color_' + name, `(local.set $x ${load})
    ${body}
    ${store(keepAlpha(y))}`);
}

const alpha = `(local.set $a (f32x4.splat (f32x4.extract_lane 3 ${x})))`;
const tone = `(local.set $a (f32x4.max ${x} ${fv(0)}))`;

// 正数 pow：由 binary32 指数和尾数分离求 log2，用 atanh 级数 (|z|<=1/3)，
// 再将 exp2 缩减至 [-0.5,0.5] 并用 Horner 多项式逼近。低段直接使用线性分支。
/**
 * 生成 Horner 方案的多项式求值 WAT 表达式。
 * @param v 自变量的 WAT 表达式。
 * @param coeffs 从常数项开始依次排列的系数数组。
 * @returns 多项式求值表达式。
 */
function poly(v, coeffs) {
    return coeffs.map(fv).reduceRight((acc, c) => `(f32x4.add ${c} (f32x4.mul ${v} ${acc}))`);
}
const logp = poly('(local.get $zz)', [1, 3, 5, 7, 9, 11, 13].map(k => 2 / (Math.LN2 * k)));
const expp = poly('(local.get $f)', [1, 1, 2, 6, 24, 120, 720, 5040].map((n, k) => Math.LN2 ** k / n));
const power = `
(func $color_pow (param $x v128) (param $k v128) (result v128)
  (local $m v128) (local $z v128) (local $zz v128) (local $f v128) (local $e v128)
  (local.set $m (v128.or (v128.and ${x} ${iv('0x007fffff')}) ${fv(1)}))
  (local.set $z (f32x4.div (f32x4.sub (local.get $m) ${fv(1)}) (f32x4.add (local.get $m) ${fv(1)})))
  (local.set $zz (f32x4.mul (local.get $z) (local.get $z)))
  (local.set $e (f32x4.convert_i32x4_s (i32x4.sub (i32x4.shr_u ${x} (i32.const 23)) ${iv(127)})))
  (local.set $f (f32x4.mul (local.get $k) (f32x4.add (local.get $e) (f32x4.mul (local.get $z) ${logp}))))
  (local.set $e (f32x4.nearest (local.get $f)))
  (local.set $f (f32x4.sub (local.get $f) (local.get $e)))
  (local.set $e (i32x4.add (i32x4.trunc_sat_f32x4_s (local.get $e)) ${iv(127)}))
  (local.set $m (f32x4.mul ${expp} (i32x4.shl (i32x4.min_s (local.get $e) ${iv(254)}) (i32.const 23))))
  (v128.bitselect (f32x4.mul (local.get $m) ${fv(2)}) (local.get $m) (i32x4.ge_s (local.get $e) ${iv(255)})))`;
/**
 * 生成 sRGB 与线性颜色空间互换的 WAT 函数及导出包装。
 * @param decode 为 `true` 时生成 sRGB 到线性的解码函数，否则生成线性到 sRGB 的编码函数。
 * @returns 内部编码/解码函数与对应导出函数的 WAT 文本。
 */
function srgb(decode) {
    const low = decode ? `(f32x4.div ${x} ${fv(12.92)})` : `(f32x4.mul ${x} ${fv(12.92)})`;
    const high = decode ? `(call $color_pow (f32x4.div (f32x4.add ${a} ${fv(.055)}) ${fv(1.055)}) ${fv(2.4)})`
        : `(f32x4.sub (f32x4.mul ${fv(1.055)} (call $color_pow ${a} ${fv(1 / 2.4)})) ${fv(.055)})`;
    const fn = decode ? '$color_decode' : '$color_encode';
    return `(func ${fn} (param $x v128) (result v128) (local $a v128) (local $y v128)
    (local.set $a (f32x4.abs ${x}))
    (local.set $y (v128.or ${high} (v128.and ${x} ${iv('0x80000000')})))
    (local.set $y (v128.bitselect ${y} ${low} (f32x4.gt ${a} ${fv(decode ? .04045 : .0031308)})))
    (local.set $y (v128.bitselect ${x} ${y} (f32x4.eq ${a} ${fv('inf')})))
    ${y})` + rgba(decode ? 'sRGBToLinear' : 'linearToSRGB', `(local.set $y (call ${fn} ${x}))`);
}

// 列向量乘分量广播，第四个 lane 不参与颜色矩阵运算。
/**
 * 生成将颜色向量乘以 3×3 矩阵并写回 `$y` 的 WAT 语句。
 * @param rows 按行组织的 3×3 矩阵。
 * @returns 矩阵乘法并对各列求和的 WAT 语句。
 */
function matrix(rows) {
    const cols = rows.map((_, i) => `(f32x4.mul (f32x4.splat (f32x4.extract_lane ${i} ${y}))
        (v128.const f32x4 ${rows.map(r => r[i]).join(' ')} 0))`);
    return `(local.set $y (f32x4.add (f32x4.add ${cols[0]} ${cols[1]}) ${cols[2]}))`;
}
const toLab = rgba('rgbToOKLab', `
    (local.set $y (call $color_decode ${x}))
    ${matrix([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])}
    (local.set $a (f32x4.abs ${y}))
    (local.set $y (v128.bitselect
        (v128.or (call $color_pow ${a} ${fv(1/3)}) (v128.and ${y} ${iv('0x80000000')})) ${y}
        (v128.and (f32x4.gt ${a} ${fv(0)}) (f32x4.lt ${a} ${fv('inf')}))))
    ${matrix([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])}`);
const fromLab = rgba('okLabToRGB', `
    (local.set $y ${x})
    ${matrix([[1,.3963377774,.2158037573],[1,-.1055613458,-.0638541728],[1,-.0894841775,-1.291485548]])}
    (local.set $y (f32x4.mul (f32x4.mul ${y} ${y}) ${y}))
    ${matrix([[4.0767416621,-3.3077115913,.2309699292],[-1.2684380046,2.6097574011,-.3413193965],[-.0041960863,-.7034186147,1.707614701]])}
    (local.set $y (call $color_encode ${y}))`);

// 使用 f64x2 计算 x * 255 + 0.5，准确匹配 JS 双精度 Math.round 的半整数边界。
/**
 * 生成将 f32 向量量化为 0–255 无符号整数的 WAT 表达式。
 * @param v 待量化的浮点向量表达式。
 * @returns 在 f64x2 中加 0.5 并截断为无符号整数的表达式。
 */
const quantize = v => `(i32x4.trunc_sat_f64x2_u_zero (f64x2.add (f64x2.splat (f64.const 0.5))
    (f64x2.mul (f64x2.promote_low_f32x4 ${v}) (f64x2.splat (f64.const 255)))))`;
const pack = record('packing_packRGBA8', `
    (local.set $x (f32x4.min ${load} ${fv(1)}))
    (local.set $y ${quantize(x)})
    (local.set $a ${quantize(`(i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 ${x} ${x})`)})
    (v128.store32_lane 0 (local.get $dst)
        (i8x16.shuffle 0 4 16 20 0 0 0 0 0 0 0 0 0 0 0 0 ${y} ${a}))`, 16, 4);
const unpack = record('packing_unpackRGBA8', store(`(f32x4.div (f32x4.convert_i32x4_u
    (i32x4.extend_low_i16x8_u (i16x8.extend_low_i8x16_u (v128.load32_zero (local.get $src))))) ${fv(255)})`), 4, 16);

// binary16 次正规数的量化步长是 2^-24，即 0.5 附近 binary32 的一个 ULP。
// 加 0.5 执行 ties-to-even，再取出最低有效位；正常数用舍入偏置 4095 + lsb。
const halves = `
(func $color_toHalf (param $x v128) (result v128)
  (local $a v128) (local $y v128)
  (local.set $a (f32x4.abs ${x}))
  (local.set $y (i32x4.shr_u (i32x4.add (i32x4.sub ${a} ${iv('0x38000000')})
    (i32x4.add ${iv(4095)} (v128.and (i32x4.shr_u ${a} (i32.const 13)) ${iv(1)}))) (i32.const 13)))
  (local.set $y (v128.bitselect (i32x4.sub (f32x4.add ${a} ${fv(.5)}) ${fv(.5)}) ${y}
    (f32x4.lt ${a} ${fv(2 ** -14)})))
  (local.set $y (v128.bitselect ${iv('0x7c00')} ${y} (f32x4.ge ${a} ${fv(65520)})))
  (local.set $y (v128.or ${y} (v128.and (i32x4.shr_u ${x} (i32.const 16)) ${iv('0x8000')})))
  (v128.bitselect ${iv('0x7e00')} ${y} (f32x4.ne ${a} ${a})))
(func $color_fromHalf (param $x v128) (result v128)
  (local $a v128) (local $y v128)
  (local.set $a (v128.and ${x} ${iv('0x7fff')}))
  (local.set $y (i32x4.add (i32x4.shl ${a} (i32.const 13))
    (v128.bitselect ${iv('0x70000000')} ${iv('0x38000000')} (i32x4.ge_u ${a} ${iv('0x7c00')}))))
  (local.set $y (v128.bitselect (f32x4.mul (f32x4.convert_i32x4_u ${a}) ${fv(2 ** -24)}) ${y}
    (i32x4.lt_u ${a} ${iv(1024)})))
  (v128.or ${y} (i32x4.shl (v128.and ${x} ${iv('0x8000')}) (i32.const 16))))`;
/**
 * 生成 float32 与 float16 批量互转的导出函数。
 * @param encode 为 `true` 时生成 float32→float16 编码函数，否则生成 float16→float32 解码函数。
 * @returns 导出函数 `packing_*` 的 WAT 文本。
 */
function halfLoop(encode) {
    const input = encode ? 4 : 2, output = encode ? 2 : 4;
    /**
     * 生成一次批量或尾部标量处理指令。
     * @param tail 是否处理不足四个元素的尾部单元素。
     * @returns 单步处理的 WAT 指令文本。
     */
    const process = tail => {
        if (!encode) return `(v128.store${tail ? '32_lane 0' : ''} (local.get $dst) (call $color_fromHalf
            ${tail ? `(i32x4.splat (i32.load16_u (local.get $src)))` : '(v128.load16x4_u (local.get $src))'}))`;
        return `(local.set $v (call $color_toHalf (v128.load${tail ? '32_zero' : ''} (local.get $src))))
        (v128.store${tail ? 16 : 64}_lane 0 (local.get $dst) (i16x8.narrow_i32x4_u (local.get $v) (local.get $v)))`;
    };
    return `
(func (export "packing_${encode ? 'float32ToFloat16' : 'float16ToFloat32'}")
  (param $src i32) (param $dst i32) (param $n i32) (local $v v128)
  (block $end (loop $bulk
    (br_if $end (i32.lt_u (local.get $n) (i32.const 4)))
    ${process(false)} ${advance(input * 4, output * 4, 4)} (br $bulk)))
  (if (local.get $n) (then (loop $tail
    ${process(true)} ${advance(input, output, 1)} (br_if $tail (local.get $n))))))`;
}

export default [
    power, srgb(true), srgb(false), toLab, fromLab,
    rgba('premultiply', `${alpha} (local.set $y (f32x4.mul ${x} ${a}))`),
    record('color_unpremultiply', `(local.set $x ${load}) ${alpha}
        (local.set $y ${keepAlpha(`(f32x4.div ${x} ${a})`)})
        ${store(`(v128.and ${y} (f32x4.gt (f32x4.abs ${a}) ${fv(0)}))`)}`),
    rgba('reinhard', `${tone}
        (local.set $y (v128.bitselect ${fv(1)} (f32x4.div ${a} (f32x4.add ${a} ${fv(1)})) (f32x4.eq ${a} ${fv('inf')})))`),
    rgba('aces', `${tone} (local.set $a (f32x4.min ${a} ${fv(8)}))
        (local.set $y (f32x4.min ${fv(1)} (f32x4.div
            (f32x4.mul ${a} (f32x4.add (f32x4.mul ${a} ${fv(2.51)}) ${fv(.03)}))
            (f32x4.add (f32x4.mul ${a} (f32x4.add (f32x4.mul ${a} ${fv(2.43)}) ${fv(.59)})) ${fv(.14)}))))`),
    pack, unpack, halves, halfLoop(true), halfLoop(false)
].join('\n');
