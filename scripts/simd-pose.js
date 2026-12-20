// xyz/xyzw 的各分量占一个 SIMD lane。每次恰好处理一条记录，不要求补齐记录数。
/**
 * 生成读取指定局部变量的 WAT 表达式。
 * @param name 局部变量名。
 * @returns `local.get` 表达式。
 */
const get = name => `(local.get $${name})`;
/**
 * 按四个分量的通道索引重排单个向量。
 * @param name 局部变量名。
 * @param indices 依次放入四个输出通道的源分量索引序列。
 * @returns `i8x16.shuffle` 混洗表达式。
 */
const shuffle = (name, ...indices) => `(i8x16.shuffle ${indices.flatMap(i => [0,1,2,3].map(b => i*4+b)).join(' ')} ${get(name)} ${get(name)})`;
/**
 * 将向量的第四个通道（w）广播到全部四个通道。
 * @param name 局部变量名。
 * @returns 广播 w 分量的混洗表达式。
 */
const splatW = name => shuffle(name, 3,3,3,3);
const helpers = `
(func $poseLoad3 (param $p i32) (result v128)
  (v128.load32_lane offset=8 2 (local.get $p) (v128.load64_zero (local.get $p))))
(func $poseStore3 (param $p i32) (param $v v128)
  (v128.store64_lane 0 (local.get $p) (local.get $v))
  (v128.store32_lane offset=8 2 (local.get $p) (local.get $v)))
(func $poseUnit (param $q v128) (result v128) (local $s v128)
  (local.set $s (f32x4.mul (local.get $q) (local.get $q)))
  (local.set $s (f32x4.add (local.get $s) ${shuffle('s',1,0,3,2)}))
  (f32x4.div (local.get $q) (f32x4.sqrt (f32x4.add (local.get $s) ${shuffle('s',2,3,0,1)}))))
(func $poseCross (param $a v128) (param $b v128) (result v128)
  (f32x4.sub (f32x4.mul ${shuffle('a',1,2,0,3)} ${shuffle('b',2,0,1,3)})
             (f32x4.mul ${shuffle('a',2,0,1,3)} ${shuffle('b',1,2,0,3)})))
(func $poseRotate (param $q v128) (param $v v128) (result v128) (local $t v128)
  (local.set $t (call $poseCross (local.get $q) (local.get $v)))
  (local.set $t (f32x4.add (local.get $t) (local.get $t)))
  (f32x4.add (local.get $v) (f32x4.add (f32x4.mul ${splatW('q')} (local.get $t))
    (call $poseCross (local.get $q) (local.get $t)))))
(func $poseMultiply (param $a v128) (param $b v128) (result v128) (local $p v128) (local $v v128)
  (local.set $p (f32x4.mul (local.get $a) (local.get $b)))
  (local.set $v (f32x4.add (call $poseCross (local.get $a) (local.get $b))
    (f32x4.add (f32x4.mul (local.get $a) ${splatW('b')}) (f32x4.mul (local.get $b) ${splatW('a')}))))
  (call $poseUnit (f32x4.replace_lane 3 (local.get $v)
    (f32.sub (f32x4.extract_lane 3 (local.get $p))
      (f32.add (f32.add (f32x4.extract_lane 0 (local.get $p)) (f32x4.extract_lane 1 (local.get $p)))
        (f32x4.extract_lane 2 (local.get $p)))))))`;

/**
 * 生成指定姿态运算的导出函数。
 * @param mode 姿态操作模式（`compose`、`inverse`、`relative` 或 `transformPoints`）。
 * @returns 导出函数 `pose_<mode>` 的 WAT 文本。
 */
function kernel(mode) {
    const points = mode === 'transformPoints', inverse = mode === 'inverse';
    const pair = !inverse && !points;
    const params = ['p', 'q', ...(!inverse ? ['other'] : []), ...(pair ? ['otherQ'] : []),
        'out', ...(!points ? ['outQ'] : []), 'n', ...(points ? ['step'] : [])];
    /**
     * 生成推进局部指针的 WAT 指令。
     * @param name 指针局部变量名。
     * @param bytes 每个元素推进的字节数。
     * @param broadcast 是否按 `$step` 的倍数推进（默认 `false`）。
     * @returns `local.set` 指针自增指令文本。
     */
    const advance = (name, bytes, broadcast = false) => `(local.set $${name} (i32.add ${get(name)} ${
        broadcast ? `(i32.mul (local.get $step) (i32.const ${bytes}))` : `(i32.const ${bytes})`}))`;
    const v = inverse ? '(f32x4.neg (local.get $pos))' : '(call $poseLoad3 (local.get $other))';
    const delta = mode === 'relative' ? `(f32x4.sub ${v} (local.get $pos))` : v;
    const rotated = `(call $poseRotate (local.get $rot) ${delta})`;
    const conjugate = mode === 'relative' || inverse;
    const product = pair ? `(call $poseMultiply (local.get $rot) (call $poseUnit (v128.load (local.get $otherQ))))` : '(local.get $rot)';
    return `
(func (export "pose_${mode}") ${params.map(name => `(param $${name} i32)`).join(' ')}
  (local $pos v128) (local $rot v128)
  (if (i32.eqz (local.get $n)) (then (return)))
  (loop $next
    (local.set $pos (call $poseLoad3 (local.get $p)))
    (local.set $rot (call $poseUnit (v128.load (local.get $q))))
    ${conjugate ? '(local.set $rot (f32x4.mul (local.get $rot) (v128.const f32x4 -1 -1 -1 1)))' : ''}
    (call $poseStore3 (local.get $out) ${conjugate ? rotated : `(f32x4.add (local.get $pos) ${rotated})`})
    ${points ? '' : `(v128.store (local.get $outQ) ${product})`}
    ${advance('p',12,points)} ${advance('q',16,points)}
    ${inverse ? '' : advance('other',12)} ${pair ? advance('otherQ',16) : ''}
    ${advance('out',12)} ${points ? '' : advance('outQ',16)}
    (br_if $next (local.tee $n (i32.sub (local.get $n) (i32.const 1))))))`;
}

export default helpers + ['compose', 'inverse', 'relative', 'transformPoints'].map(kernel).join('\n');
