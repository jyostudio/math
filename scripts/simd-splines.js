// 每段为 20 个 f64：start, end, (c0..c3).xyz, endpoint.xyz, velocity.xyz。
// 每次同时处理 x、y 两个分量；z 按需单独求值。无需向末端补齐或读取下一条记录。
/**
 * 生成三次多项式（或其导数）的 Horner 求值表达式。
 * @param z 是否单独求值 z 分量（`true` 用标量 f64，`false` 用 f64x2 同时求 x、y）。
 * @param derivative 是否需要一阶导数。
 * @returns 求值表达式的 WAT 文本。
 */
function horner(z, derivative) {
    const type = z ? 'f64' : 'f64x2';
    /**
     * 加载指定索引的三次系数。
     * @param i 系数索引（0–3）。
     * @returns 系数加载表达式（x、y 成对或 z 标量）。
     */
    const load = i => `(${z ? 'f64' : 'v128'}.load offset=${16 + 24 * i + (z ? 16 : 0)} (local.get $p))`;
    const u = `(local.get $${z ? 'u' : 'uv'})`;
    /**
     * 获取参与求和的系数；求导时高次项乘以对应指数。
     * @param i 系数索引（0–3）。
     * @returns 系数乘权后的表达式。
     */
    const coeff = i => derivative && i > 1
        ? `(${type}.mul ${load(i)} ${z ? `(f64.const ${i})` : `(v128.const f64x2 ${i} ${i})`})` : load(i);
    let value = coeff(3);
    for (let i = 2; i >= +derivative; i--)
        value = `(${type}.add (${type}.mul ${value} ${u}) ${coeff(i)})`;
    return value;
}

/**
 * 生成按输出位宽写回单个分量的存储指令。
 * @param axis 输出分量轴索引（0–2）。
 * @param value 待写入的 f64 值表达式。
 * @returns f32 或 f64 存储指令的 WAT 文本。
 */
function store(axis, value) {
    return `(if (i32.eq (local.get $ob) (i32.const 4))
        (then (f32.store offset=${axis * 4} (local.get $out) (f32.demote_f64 ${value})))
        (else (f64.store offset=${axis * 8} (local.get $out) ${value})))`;
}

export default `
(func (export "splineEval") (param $ts i32) (param $table i32) (param $out i32)
    (param $n i32) (param $dim i32) (param $ib i32) (param $ob i32) (param $parts i32) (param $op i32)
    (local $lo i32) (local $hi i32) (local $mid i32) (local $p i32) (local $is3 i32)
    (local $t f64) (local $u f64) (local $uv v128) (local $xy v128) (local $z f64)
    (local $scale f64) (local $tmp v128)
    (local.set $is3 (i32.eq (local.get $dim) (i32.const 3)))
    (block $done (loop $sample
        (br_if $done (i32.eqz (local.get $n)))
        (local.set $t (if (result f64) (i32.eq (local.get $ib) (i32.const 4))
            (then (f64.promote_f32 (f32.load (local.get $ts)))) (else (f64.load (local.get $ts)))))
        (local.set $lo (i32.const 0))
        (local.set $hi (i32.sub (local.get $parts) (i32.const 1)))
        (block $located (loop $search
            (br_if $located (i32.ge_u (local.get $lo) (local.get $hi)))
            (local.set $mid (i32.shr_u (i32.add (local.get $lo) (local.get $hi)) (i32.const 1)))
            (local.set $p (i32.add (local.get $table) (i32.mul (local.get $mid) (i32.const 160))))
            (if (f64.lt (local.get $t) (f64.load offset=8 (local.get $p)))
                (then (local.set $hi (local.get $mid)))
                (else (local.set $lo (i32.add (local.get $mid) (i32.const 1)))))
            (br $search)))
        (local.set $p (i32.add (local.get $table) (i32.mul (local.get $lo) (i32.const 160))))
        (local.set $u (f64.max (f64.const 0) (f64.div
            (f64.sub (local.get $t) (f64.load (local.get $p)))
            (f64.sub (f64.load offset=8 (local.get $p)) (f64.load (local.get $p))))))
        (local.set $uv (f64x2.splat (local.get $u)))
        (if (f64.ge (local.get $u) (f64.const 1))
            (then
                (if (local.get $op) (then (local.set $p (i32.add (local.get $p) (i32.const 24)))))
                (local.set $xy (v128.load offset=112 (local.get $p)))
                (if (local.get $is3) (then (local.set $z (f64.load offset=128 (local.get $p))))))
            (else (if (local.get $op)
                (then (local.set $xy ${horner(false, true)})
                    (if (local.get $is3) (then (local.set $z ${horner(true, true)}))))
                (else (local.set $xy ${horner(false, false)})
                    (if (local.get $is3) (then (local.set $z ${horner(true, false)})))))))
        (if (local.get $op) (then
            (local.set $tmp (f64x2.abs (local.get $xy)))
            (local.set $scale (f64.max (f64.abs (local.get $z))
                (f64.max (f64x2.extract_lane 0 (local.get $tmp)) (f64x2.extract_lane 1 (local.get $tmp)))))
            (if (f64.gt (local.get $scale) (f64.const 0)) (then
                (local.set $xy (f64x2.div (local.get $xy) (f64x2.splat (local.get $scale))))
                (local.set $z (f64.div (local.get $z) (local.get $scale)))
                (local.set $tmp (f64x2.mul (local.get $xy) (local.get $xy)))
                (local.set $scale (f64.sqrt (f64.add (f64.mul (local.get $z) (local.get $z))
                    (f64.add (f64x2.extract_lane 0 (local.get $tmp)) (f64x2.extract_lane 1 (local.get $tmp))))))
                (local.set $xy (f64x2.div (local.get $xy) (f64x2.splat (local.get $scale))))
                (local.set $z (f64.div (local.get $z) (local.get $scale)))
                (if (i32.eq (local.get $op) (i32.const 2)) (then
                    (local.set $xy (f64x2.mul (v128.const f64x2 -1 1)
                        (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $xy) (local.get $xy))))))))))
        ${store(0, '(f64x2.extract_lane 0 (local.get $xy))')}
        ${store(1, '(f64x2.extract_lane 1 (local.get $xy))')}
        (if (local.get $is3) (then ${store(2, '(local.get $z)')}))
        (local.set $ts (i32.add (local.get $ts) (local.get $ib)))
        (local.set $out (i32.add (local.get $out) (i32.mul (local.get $dim) (local.get $ob))))
        (local.set $n (i32.sub (local.get $n) (i32.const 1)))
        (br $sample))))`;
