// 每行同时处理四个像素。轴向射线 x 按列查表，y 每行只读一次，z 恒为 -1。
/**
 * 生成读取指定局部变量的 WAT 表达式。
 * @param name 局部变量名。
 * @returns `local.get` 表达式。
 */
const get = name => `(local.get $${name})`;
const axes = ['x', 'y', 'z'];
const coefficients = [0, 1, 2, 3].flatMap(r => axes.map((_, c) => ({ id: `$m${r}${c}`, offset: 16 * r + 4 * c })));
/**
 * 按指定的通道索引串合并两个向量。
 * @param a 第一个源向量表达式。
 * @param b 第二个源向量表达式。
 * @param lanes 依次放入四个输出通道的源通道索引数组。
 * @returns `i8x16.shuffle` 表达式。
 */
const shuffle = (a, b, lanes) => `(i8x16.shuffle ${lanes.flatMap(i => [0, 1, 2, 3].map(j => 4 * i + j)).join(' ')} ${a} ${b})`;
// 交错写出 4 个 XYZ，恰好 48 字节，不需要临时点云或额外一次 JS 变换。
const stores = axes.map((_, j) => {
    const indices = [0, 1, 2, 3].map(i => 4 * j + i);
    const xy = shuffle(get('x'), get('y'), indices.map(i => (i % 3 === 1 ? 4 : 0) + Math.floor(i / 3)));
    const xyz = shuffle(xy, get('z'), indices.map((i, k) => i % 3 === 2 ? 4 + Math.floor(i / 3) : k));
    return `(v128.store offset=${j * 16} (local.get $dst) ${xyz})`;
});
/**
 * 生成一组像素（四个 SIMD 通道或一个标量尾部）的深度反投影循环。
 * @param lanes 每次处理的像素数（`4` 为向量模式，`1` 为标量模式）。
 * @returns 处理该组像素的 WAT 循环文本。
 */
function group(lanes) {
    const vector = lanes === 4, op = vector ? 'f32x4' : 'f32';
    const prefix = vector ? 'v' : 's';
    /**
     * 读取当前组对应轴分量的局部变量。
     * @param axis 轴键名（`x`、`y` 或 `d`）。
     * @returns 该局部变量的读取表达式。
     */
    const value = axis => get(prefix + axis);
    const world = axes.map((axis, c) => {
        /**
         * 读取世界矩阵第 r 行第 c 列系数。
         * @param r 矩阵行索引（0–3）。
         * @returns 向量模式取已广播的局部变量，标量模式从姿态基址加载对应系数。
         */
        const m = r => vector ? get(`m${r}${c}`) : `(f32.load offset=${16 * r + 4 * c} (local.get $pose))`;
        const result = `(${op}.add (${op}.sub (${op}.add (${op}.mul ${value('x')} ${m(0)})
            (${op}.mul ${value('y')} ${m(1)})) (${op}.mul ${value('d')} ${m(2)})) ${m(3)})`;
        return vector ? `(local.set $${axis} ${result})` : `(f32.store offset=${4 * c} (local.get $dst) ${result})`;
    });
    const load = vector ? `
        (local.set $raw (v128.load16x4_u (local.get $src)))
        (local.set $vd (v128.bitselect (f32x4.splat (f32.const nan))
            (f32x4.mul (f32x4.convert_i32x4_u (local.get $raw)) (f32x4.splat (local.get $scale)))
            (v128.or (i32x4.eq (local.get $raw) (i32x4.splat (i32.const 0)))
                     (i32x4.eq (local.get $raw) (i32x4.splat (local.get $invalid))))))
        (local.set $vx (f32x4.mul (local.get $vd) (v128.load (local.get $col))))
        (local.set $vy (f32x4.mul (local.get $vd) (local.get $rowY)))` : `
        (local.set $sr (i32.load16_u (local.get $src)))
        (local.set $sd (select (f32.const nan) (f32.mul (f32.convert_i32_u (local.get $sr)) (local.get $scale))
            (i32.or (i32.eqz (local.get $sr)) (i32.eq (local.get $sr) (local.get $invalid)))))
        (local.set $sx (f32.mul (local.get $sd) (f32.load (local.get $col))))
        (local.set $sy (f32.mul (local.get $sd) (f32x4.extract_lane 0 (local.get $rowY))))`;
    const enough = `(i32.ge_u (local.get $left) (i32.const ${lanes}))`;
    return `(if ${enough} (then (loop
        ${load}
        ${world.join('\n')}
        ${vector ? stores.join('\n') : ''}
        (local.set $src (i32.add (local.get $src) (i32.const ${2 * lanes})))
        (local.set $col (i32.add (local.get $col) (i32.const ${4 * lanes})))
        (local.set $dst (i32.add (local.get $dst) (i32.const ${12 * lanes})))
        (local.set $left (i32.sub (local.get $left) (i32.const ${lanes})))
        (br_if 0 ${enough})
    )))`;
}
export default `(func (export "xr_depth_u16_axial")
    (param $src i32) (param $rx i32) (param $ry i32) (param $pose i32) (param $dst i32)
    (param $width i32) (param $height i32) (param $padding i32) (param $scale f32) (param $invalid i32)
    (local $left i32) (local $col i32) (local $rowY v128)
    (local $raw v128) (local $vd v128) (local $vx v128) (local $vy v128)
    (local $x v128) (local $y v128) (local $z v128)
    (local $sr i32) (local $sd f32) (local $sx f32) (local $sy f32)
    ${coefficients.map(({ id }) => `(local ${id} v128)`).join('\n')}
    ${coefficients.map(({ id, offset }) => `(local.set ${id} (v128.load32_splat offset=${offset} (local.get $pose)))`).join('\n')}
    (if (local.get $height) (then (loop
        (local.set $left (local.get $width))
        (local.set $col (local.get $rx))
        (local.set $rowY (v128.load32_splat (local.get $ry)))
        ${group(4)}
        ${group(1)}
        (local.set $src (i32.add (local.get $src) (local.get $padding)))
        (local.set $ry (i32.add (local.get $ry) (i32.const 4)))
        (local.set $height (i32.sub (local.get $height) (i32.const 1)))
        (br_if 0 (local.get $height))
    )))
)`;
