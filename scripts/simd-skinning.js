// 一个 SIMD 寄存器保存矩阵的一行或一个四元数。xyz 记录紧密排列：
// 64 位和 32 位通道访问都不会跨越记录边界。
/**
 * 生成读取指定局部变量的 WAT 表达式。
 * @param name 局部变量名。
 * @returns `local.get` 表达式。
 */
const get = name => `(local.get $${name})`;
/**
 * 生成 f32x4 逐通道加法表达式。
 * @param x 左操作数表达式。
 * @param y 右操作数表达式。
 * @returns 加法表达式。
 */
const add = (x,y) => `(f32x4.add ${x} ${y})`;
/**
 * 生成 f32x4 逐通道减法表达式。
 * @param x 被减数表达式。
 * @param y 减数表达式。
 * @returns 减法表达式。
 */
const sub = (x,y) => `(f32x4.sub ${x} ${y})`;
/**
 * 生成 f32x4 逐通道乘法表达式。
 * @param x 左乘数表达式。
 * @param y 右乘数表达式。
 * @returns 乘法表达式。
 */
const mul = (x,y) => `(f32x4.mul ${x} ${y})`;
/**
 * 从向量表达式中提取指定通道的标量。
 * @param x 向量表达式。
 * @param i 通道索引（0–3）。
 * @returns 提取标量的表达式。
 */
const lane = (x,i) => `(f32x4.extract_lane ${i} ${x})`;
/**
 * 将标量表达式广播到四个 f32 通道。
 * @param x 标量表达式。
 * @returns `f32x4.splat` 表达式。
 */
const splat = x => `(f32x4.splat ${x})`;
const zero = '(v128.const i32x4 0 0 0 0)';
/**
 * 生成将指针局部变量按字节增量推进的 WAT 指令。
 * @param x 指针局部变量名。
 * @param n 地址增量（字节，可为负）。
 * @returns `local.set` 指针更新指令文本。
 */
const next = (x,n) => `(local.set $${x} (i32.add ${get(x)} (i32.const ${n})))`;
/**
 * 计算行向量与矩阵各行的加权和（行向量左乘矩阵）。
 * @param row 行向量表达式（通常为 `v128.load`）。
 * @param matrix 矩阵基址的 WAT 表达式。
 * @returns 四通道乘积累加后的 f32x4 表达式。
 */
const rowProduct = (row, matrix) => [0,1,2,3].map(i =>
    mul(splat(lane(row,i)), `(v128.load offset=${16*i} ${matrix})`)).reduce(add);
/**
 * 按指定的通道顺序重排单个向量。
 * @param v 向量表达式。
 * @param axes 依次选入四个输出通道的源通道索引数组。
 * @returns `i8x16.shuffle` 混洗表达式。
 */
const shuffle = (v, axes) => `(i8x16.shuffle ${axes.flatMap(a => [0,1,2,3].map(i => 4*a+i)).join(' ')} ${v} ${v})`;
/**
 * 将向量通道循环左移为 (y, z, x, w)。
 * @param v 向量表达式。
 * @returns 重排后的混洗表达式。
 */
const yzx = v => shuffle(v,[1,2,0,3]);
/**
 * 将向量通道循环左移为 (z, x, y, w)。
 * @param v 向量表达式。
 * @returns 重排后的混洗表达式。
 */
const zxy = v => shuffle(v,[2,0,1,3]);
/**
 * 计算两个四通道向量的三维叉积。
 * @param x 左向量表达式。
 * @param y 右向量表达式。
 * @returns 叉积向量表达式。
 */
const cross = (x,y) => sub(mul(yzx(x),zxy(y)),mul(zxy(x),yzx(y)));
/**
 * 生成对向量四个通道求和的标量表达式。
 * @param v 向量表达式。
 * @returns 四次 f32.add 累加表达式。
 */
const sum = v => [0,1,2,3].map(i => lane(v,i)).reduce((a,b) => `(f32.add ${a} ${b})`);

const R = get('real'), D = get('dual'), P = get('pos'), T = get('temp');
const accumulateDual = `
    (local.set $r (v128.load (local.get $bone)))
    (if (i32.eqz (local.get $seen)) (then
        (local.set $reference (local.get $r))
        (local.set $seen (i32.const 1))))
    (local.set $temp ${mul(get('reference'),get('r'))})
    (if (f32.lt ${sum(T)} (f32.const 0)) (then
        (local.set $weight (f32.neg (local.get $weight)))))
    (local.set $real ${add(R,mul(splat(get('weight')),get('r')))})
    (local.set $dual ${add(D,mul(splat(get('weight')),'(v128.load offset=16 (local.get $bone))'))})`;

const finishDual = `
    (local.set $temp ${mul(R,R)})
    (local.set $length (f32.sqrt ${sum(T)}))
    (if (f32.gt (local.get $length) (f32.const 0)) (then
        (local.set $scale (f32x4.splat (f32.div (f32.const 1) (local.get $length))))
        (local.set $real ${mul(R,get('scale'))})
        (local.set $dual ${mul(D,get('scale'))})
        (local.set $temp ${mul(R,D)})
        (local.set $dual ${sub(D,mul(R,splat(sum(T))))})
        (local.set $temp ${add(cross(R,P),D)})
        (local.set $temp ${sub(add(mul(splat(lane(R,3)),T),cross(R,T)),mul(splat(lane(D,3)),R))})
        (local.set $pos ${add(P,add(T,T))})))`;

const accumulateLinear = `
    (local.set $temp ${rowProduct(P,get('bone'))})
    (local.set $real ${add(R,mul(splat(get('weight')),T))})
    (local.set $total (f32.add (local.get $total) (local.get $weight)))`;
const finishLinear = `
    (if (f32.gt (local.get $total) (f32.const 0)) (then
        (local.set $pos (f32x4.div (local.get $real) (f32x4.splat (local.get $total))))))`;

/**
 * 生成顶点蒙皮的导出函数。
 * @param dual 为 `true` 时生成双四元数蒙皮（DQS）内核，否则生成线性混合蒙皮（LBS）内核。
 * @returns 导出函数 `skinningDQS` 或 `skinningLBS` 的 WAT 文本。
 */
function skin(dual) {
    return `(func (export "${dual ? 'skinningDQS' : 'skinningLBS'}")
    (param $p i32) (param $indices i32) (param $weights i32) (param $palette i32)
    (param $out i32) (param $count i32) (param $stride i32) (param $bones i32)
    (local $left i32) (local $bone i32) (local $seen i32)
    (local $weight f32) (local $total f32) (local $length f32)
    (local $pos v128) (local $real v128) (local $dual v128) (local $r v128)
    (local $reference v128) (local $temp v128) (local $scale v128)
    (block $done (loop $vertex
        (br_if $done (i32.eqz (local.get $count)))
        (local.set $pos (v128.load32_lane offset=8 2 (local.get $p) (v128.load64_zero (local.get $p))))
        ${dual ? '' : `(local.set $pos (f32x4.replace_lane 3 ${P} (f32.const 1)))`}
        (local.set $real ${zero}) (local.set $dual ${zero})
        (local.set $total (f32.const 0)) (local.set $seen (i32.const 0))
        (local.set $left (local.get $stride))
        (block $finish (loop $influence
            (br_if $finish (i32.eqz (local.get $left)))
            (local.set $weight (f32.load (local.get $weights)))
            (if (f32.gt (local.get $weight) (f32.const 0)) (then
                (local.set $bone (i32.load (local.get $indices)))
                (if (i32.lt_u (local.get $bone) (local.get $bones)) (then
                    (local.set $bone (i32.add (local.get $palette) (i32.shl (local.get $bone) (i32.const ${dual ? 5 : 6}))))
                    ${dual ? accumulateDual : accumulateLinear}))))
            ${next('indices',4)} ${next('weights',4)} ${next('left',-1)} (br $influence)))
        ${dual ? finishDual : finishLinear}
        (v128.store64_lane 0 (local.get $out) (local.get $pos))
        (v128.store32_lane offset=8 2 (local.get $out) (local.get $pos))
        ${next('p',12)} ${next('out',12)} ${next('count',-1)} (br $vertex))))`;
}

// 主机已预先校验输入顺序，并按拓扑顺序完成排序。
const hierarchy = `(func (export "skinningHierarchy")
    (param $local i32) (param $parents i32) (param $order i32) (param $out i32) (param $count i32)
    (local $node i32) (local $parent i32) (local $src i32) (local $dst i32) (local $row v128)
    (block $done (loop $bone
        (br_if $done (i32.eqz (local.get $count)))
        (local.set $node (i32.load (local.get $order)))
        (local.set $parent (i32.load (i32.add (local.get $parents) (i32.shl (local.get $node) (i32.const 2)))))
        (local.set $node (i32.shl (local.get $node) (i32.const 6)))
        (local.set $src (i32.add (local.get $local) (local.get $node)))
        (local.set $dst (i32.add (local.get $out) (local.get $node)))
        (if (i32.eq (local.get $parent) (i32.const -1))
            (then (memory.copy (local.get $dst) (local.get $src) (i32.const 64)))
            (else
                (local.set $parent (i32.add (local.get $out) (i32.shl (local.get $parent) (i32.const 6))))
                ${[0,16,32,48].map(offset => `
                (local.set $row (v128.load offset=${offset} (local.get $src)))
                (v128.store offset=${offset} (local.get $dst) ${rowProduct(get('row'),get('parent'))})`).join('')}
            ))
        ${next('order',4)} ${next('count',-1)} (br $bone))))`;

export default [skin(false), skin(true), hierarchy].join('\n');
