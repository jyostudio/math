// 四条 AoS 记录合并为 SIMD 通道。尾部走同一公式的标量循环，绝不越界预读。
/**
 * 生成视锥剔除的 WAT 函数，同时包含四条记录的 SIMD 批循环与标量尾循环。
 * @param box 为 `true` 时生成包围盒剔除内核，否则生成包围球剔除内核。
 * @returns 导出函数 `cull_boxes` 或 `cull_spheres` 的 WAT 文本。
 */
function kernel(box) {
    const stride = box ? 24 : 16;
    const fields = box ? ['x', 'y', 'z', 'X', 'Y', 'Z'] : ['x', 'y', 'z', 'r'];
    /**
     * 生成指定宽度的剔除循环。
     * @param vector 是否生成 SIMD 向量批循环；为 `false` 时生成标量尾循环。
     * @returns 该循环的 WAT 文本。
     */
    function loop(vector) {
        const step = vector ? 4 : 1;
        const type = vector ? 'f32x4' : 'f32';
        /**
         * 将字段标识映射为当前循环模式的局部变量名。
         * @param id 字段标识（`x`、`y`、`z`、`r` 或包围盒的 `X`、`Y`、`Z`）。
         * @returns 带 `$` 前缀的局部变量名。
         */
        const name = id => `$${vector ? 'v' : 's'}${id}`;
        /**
         * 生成读取指定局部变量的 WAT 表达式。
         * @param id 字段标识。
         * @returns `local.get` 表达式。
         */
        const get = id => `(local.get ${name(id)})`;
        /**
         * 生成写入指定局部变量的 WAT 指令。
         * @param id 字段标识。
         * @param value 待写入的 WAT 表达式。
         * @returns `local.set` 指令表达式。
         */
        const set = (id, value) => `(local.set ${name(id)} ${value})`;
        /**
         * 从数据基址加载指定记录通道的标量字段。
         * @param j 字段索引。
         * @param lane 记录在批内的通道索引（0–3）。
         * @returns 标量加载 WAT 表达式。
         */
        const scalar = (j, lane) => `(f32.load offset=${j * 4 + lane * stride} (local.get $data))`;
        /**
         * 加载第 j 个字段的整批数据。
         * @param j 字段索引。
         * @returns 标量模式下的加载表达式，或向量模式下四个通道合并后的 v128 表达式。
         */
        const load = j => !vector ? scalar(j, 0) : [1, 2, 3].reduce((v, i) =>
            `(f32x4.replace_lane ${i} ${v} ${scalar(j, i)})`, `(v128.load32_splat offset=${j * 4} (local.get $data))`);
        /**
         * 读取当前视锥平面第 j 个系数。
         * @param j 平面系数索引（0–3）。
         * @returns 标量加载表达式。
         */
        const plane = j => `(f32.load offset=${j * 4} (local.get $p))`;
        /**
         * 计算第 j 个平面系数与点（或包围盒近/远平面选择值）的乘积。
         * @param id 字段标识。
         * @param j 轴/平面系数索引。
         * @returns 乘积表达式；包围盒按平面系数符号选择近端或远端坐标。
         */
        const product = (id, j) => {
            const point = box ? `(select ${get(id)} ${get(id.toUpperCase())} (f32.ge ${plane(j)} (f32.const 0)))` : get(id);
            return `(${type}.mul ${vector ? `(f32x4.splat ${plane(j)})` : plane(j)} ${point})`;
        };
        /**
         * 生成对应类型的加法指令表达式。
         * @param a 左操作数表达式。
         * @param b 右操作数表达式。
         * @returns 加法指令表达式。
         */
        const add = (a, b) => `(${type}.add ${a} ${b})`;
        const dist = [...['x', 'y', 'z'].map(product), vector ? `(f32x4.splat ${plane(3)})` : plane(3)].reduce(add);
        const radius = box ? (vector ? '(v128.const i32x4 0 0 0 0)' : '(f32.const 0)') : get('r');
        const outside = `(${type}.gt ${dist} ${radius})`;
        const update = vector ? `(local.set $live (v128.andnot (local.get $live) ${outside}))
            (br_if $next (i32.eqz (v128.any_true (local.get $live))))` : `(br_if $next ${outside})`;
        const mask = vector ? '(v128.and (local.get $live) (i32x4.splat (local.get $bit)))' : '(local.get $bit)';
        const store = Array.from({length: step}, (_, i) => {
            const value = vector ? `(i32x4.extract_lane ${i} ${get('mask')})` : get('mask');
            return `(if (i32.eq (local.get $width) (i32.const 1))
                (then (i32.store8 offset=${i} (local.get $out) ${value}))
                (else (i32.store offset=${4 * i} (local.get $out) ${value})))`;
        });
        return `(block $done (loop $batch
            (br_if $done (i32.lt_u (local.get $count) (i32.const ${step})))
            ${fields.map((id, j) => set(id, load(j))).join('\n')}
            ${set('mask', vector ? '(v128.const i32x4 0 0 0 0)' : '(i32.const 0)')}
            (local.set $view (local.get $planes))
            (local.set $bit (i32.const 1))
            (loop $eyes
                (local.set $p (local.get $view))
                (local.set $view (i32.add (local.get $view) (i32.const 96)))
                ${vector ? '(local.set $live (v128.const i32x4 -1 -1 -1 -1))' : ''}
                (block $next (loop $planesLoop
                    ${update}
                    (local.set $p (i32.add (local.get $p) (i32.const 16)))
                    (br_if $planesLoop (i32.ne (local.get $p) (local.get $view))))
                    ${set('mask', `(${vector ? 'v128' : 'i32'}.or ${get('mask')} ${mask})`)})
                (local.set $bit (i32.shl (local.get $bit) (i32.const 1)))
                (br_if $eyes (i32.ne (local.get $view) (local.get $end))))
            ${store.join('\n')}
            (local.set $data (i32.add (local.get $data) (i32.const ${step * stride})))
            (local.set $out (i32.add (local.get $out) (i32.mul (local.get $width) (i32.const ${step}))))
            (local.set $count (i32.sub (local.get $count) (i32.const ${step})))
            (br $batch)))`;
    }
    return `(func (export "${box ? 'cull_boxes' : 'cull_spheres'}")
        (param $data i32) (param $planes i32) (param $out i32) (param $count i32) (param $views i32) (param $width i32)
        (local $p i32) (local $end i32) (local $view i32) (local $bit i32)
        (local $live v128) (local $vmask v128) (local $smask i32)
        ${fields.map(x => `(local $v${x} v128) (local $s${x} f32)`).join('\n')}
        (local.set $end (i32.add (local.get $planes) (i32.mul (local.get $views) (i32.const 96))))
        ${loop(true)}
        ${loop(false)})`;
}
export default kernel(true) + '\n' + kernel(false);
