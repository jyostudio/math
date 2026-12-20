// 紧密 xyz 四点共三个 v128。先从前两块取通道，再与第三块合并。
/**
 * 生成从四条紧密排列的 xyz 记录中抽取同一轴分量的混洗表达式。
 * @param axis 轴索引（0 为 x，1 为 y，2 为 z）。
 * @returns 合并三个 v128 块并取出四通道结果的 `i8x16.shuffle` 表达式。
 */
function channel(axis) {
    const lanes = [axis, axis + 3, axis + 6, axis + 9];
    /**
     * 将通道索引数组展开为 `i8x16.shuffle` 的字节索引串。
     * @param ids 要选入输出的通道索引数组。
     * @returns 以空格分隔的字节索引字符串。
     */
    const shuffle = ids => ids.flatMap(i => [4*i, 4*i+1, 4*i+2, 4*i+3]).join(' ');
    const ab = shuffle(lanes.map(i => i & 7));
    const abc = shuffle(lanes.map((i, j) => i < 8 ? j : i - 4));
    return `(i8x16.shuffle ${abc} (i8x16.shuffle ${ab} (local.get $a) (local.get $b)) (local.get $c))`;
}
/**
 * 生成三维空间键计算的导出函数，包含四点 SIMD 主循环与标量尾循环。
 * @param morton 为 `true` 时生成 Morton 编码内核，否则生成空间哈希内核。
 * @returns 导出函数 `spatialMorton3D` 或 `spatialHash3D` 的 WAT 文本。
 */
function kernel(morton) {
    const name = morton ? 'spatialMorton3D' : 'spatialHash3D';
    const op = morton ? `(v128.or (call $spatialSpread (local.get $x))
        (v128.or (i32x4.shl (call $spatialSpread (local.get $y)) (i32.const 1))
                 (i32x4.shl (call $spatialSpread (local.get $z)) (i32.const 2))))` :
        `(v128.xor (i32x4.mul (local.get $x) (i32x4.splat (i32.const 73856093)))
        (v128.xor (i32x4.mul (local.get $y) (i32x4.splat (i32.const 19349663)))
                  (i32x4.mul (local.get $z) (i32x4.splat (i32.const 83492791)))))`;
    return `(func (export "${name}") (param $src i32) (param $dst i32) (param $n i32)
        (local $a v128) (local $b v128) (local $c v128)
        (local $x v128) (local $y v128) (local $z v128)
        (block $tail (loop $batch
            (br_if $tail (i32.lt_u (local.get $n) (i32.const 4)))
            (local.set $a (v128.load (local.get $src)))
            (local.set $b (v128.load offset=16 (local.get $src)))
            (local.set $c (v128.load offset=32 (local.get $src)))
            (local.set $x ${channel(0)})
            (local.set $y ${channel(1)})
            (local.set $z ${channel(2)})
            (v128.store (local.get $dst) ${op})
            (local.set $src (i32.add (local.get $src) (i32.const 48)))
            (local.set $dst (i32.add (local.get $dst) (i32.const 16)))
            (local.set $n (i32.sub (local.get $n) (i32.const 4)))
            (br $batch)))
        (block $end (loop $single
            (br_if $end (i32.eqz (local.get $n)))
            (local.set $x (v128.load32_splat (local.get $src)))
            (local.set $y (v128.load32_splat offset=4 (local.get $src)))
            (local.set $z (v128.load32_splat offset=8 (local.get $src)))
            (v128.store32_lane 0 (local.get $dst) ${op})
            (local.set $src (i32.add (local.get $src) (i32.const 12)))
            (local.set $dst (i32.add (local.get $dst) (i32.const 4)))
            (local.set $n (i32.sub (local.get $n) (i32.const 1)))
            (br $single))))`;
}
export default `(func $spatialSpread (param $x v128) (result v128)
    ${[[16,'0x030000ff'],[8,'0x0300f00f'],[4,'0x030c30c3'],[2,'0x09249249']].map(([shift, mask]) =>
        `(local.set $x (v128.and (v128.or (local.get $x) (i32x4.shl (local.get $x) (i32.const ${shift})))
            (i32x4.splat (i32.const ${mask}))))`).join('\n    ')}
    (local.get $x))
${kernel(true)}
${kernel(false)}`;
