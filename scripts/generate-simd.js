import { writeFile, readdir } from 'node:fs/promises';
import wabtFactory from 'wabt';

// 每个 SIMD 通道变换一个不同的向量。矩阵从字节零开始；
// 后端传入的其他地址和间距均以字节计。
/**
 * 生成按 SIMD 通道批量执行矩阵变换的 WAT 函数。
 * @param width 向量宽度（分量个数：2、3 或 4）。
 * @param bits 浮点标量位宽（32 或 64）。
 * @returns 导出函数 `<scalar>_<width>` 的 WAT 文本。
 */
function kernel(width, bits) {
    const size = bits / 8, lanes = 128 / bits;
    const scalar = `f${bits}`, vector = `${scalar}x${lanes}`;
    const axes = Array.from({ length: width }, (_, i) => i);
    const rows = width === 4 ? axes : [...axes, 3];
    const coefficients = rows.flatMap(row => axes.map(col => 4 * row + col));

    /**
     * 生成单个变换循环（SIMD 主循环或标量尾循环）。
     * @param simd 是否生成 SIMD 通道循环；为 `false` 时生成标量尾循环。
     * @returns 该循环的 WAT 文本。
     */
    function loop(simd) {
        const step = simd ? lanes : 1;
        const type = simd ? vector : scalar;
        const storage = simd ? 'v128' : scalar;
        /**
         * 计算指定输入或输出轴的字节地址表达式。
         * @param side 基址参数名（`src` 或 `dst`）。
         * @param i 轴索引。
         * @returns 带间距偏移的地址 WAT 表达式。
         */
        const address = (side, i) => i === 0 ? `(local.get $${side})` :
            `(i32.add (local.get $${side}) (i32.mul (local.get $${side}Pitch) (i32.const ${i})))`;
        /**
         * 读取矩阵系数表达式的引用。
         * @param i 系数索引（按 4×4 矩阵行主序扁平化）。
         * @returns 读取预广播系数局部变量或从矩阵基址加载系数的 WAT 表达式。
         */
        const coefficient = i => simd ? `(local.get $m${i})` : `(${scalar}.load (i32.const ${i * size}))`;

        // 在首次写入前读取所有输入，标量尾循环也遵循此规则。
        const loads = axes.map(i => `(local.set $${storage}_${i} (${storage}.load ${address('src', i)}))`);
        const stores = axes.map(col => {
            const terms = axes.map(row => `(${type}.mul (local.get $${storage}_${row}) ${coefficient(4 * row + col)})`);
            if (width < 4) terms.push(coefficient(12 + col)); // 齐次坐标的 w = 1
            const sum = terms.reduce((a, b) => `(${type}.add ${a} ${b})`);
            return `(${storage}.store ${address('dst', col)} ${sum})`;
        });
        const enough = `(i32.ge_u (local.get $count) (i32.const ${step}))`;
        return `(if ${enough} (then (loop
            ${loads.join('\n')}
            ${stores.join('\n')}
            (local.set $src (i32.add (local.get $src) (i32.const ${step * size})))
            (local.set $dst (i32.add (local.get $dst) (i32.const ${step * size})))
            (local.set $count (i32.sub (local.get $count) (i32.const ${step})))
            (br_if 0 ${enough})
        )))`;
    }

    return `(func (export "${scalar}_${width}")
        (param $src i32) (param $srcPitch i32) (param $dst i32) (param $dstPitch i32) (param $count i32)
        ${axes.map(i => `(local $v128_${i} v128) (local $${scalar}_${i} ${scalar})`).join('\n')}
        ${coefficients.map(i => `(local $m${i} v128)`).join('\n')}
        ${coefficients.map(i => `(local.set $m${i} (v128.load${bits}_splat (i32.const ${i * size})))`).join('\n')}
        ${loop(true)}
        ${loop(false)}
    )`;
}

// 对驻留且紧密排列的 SoA 平面做算术时，所有操作数的平面间距相同。
// 在可能产生别名的写入之前，先读取每个通道组的输入。
/**
 * 生成对成对向量执行指定运算的 WAT 函数。
 * @param op 运算名称（`add`、`normalize`、`dot`、`cross`、`rotate`、`quaternion` 或 `matrix`）。
 * @param width 向量分量数或矩阵槽位数。
 * @param bits 浮点标量位宽（32 或 64）。
 * @returns 导出函数 `<scalar>_<op>_<width>` 的 WAT 文本。
 */
function pairKernel(op, width, bits) {
    const size = bits / 8, scalar = `f${bits}`;
    const rightWidth = op === 'normalize' ? 0 : op === 'rotate' ? 4 : width;
    const locals = [];
    /**
     * 生成一次通道组运算循环。
     * @param lanes 每次处理的通道数（SIMD 宽度或 `1` 表示标量尾循环）。
     * @returns 对应通道数循环的 WAT 文本。
     */
    function loop(lanes) {
        const type = lanes === 1 ? scalar : `${scalar}x${lanes}`;
        const storage = lanes === 1 ? scalar : 'v128';
        const instructions = [];
        /**
         * 生成对应类型的加法指令表达式。
         * @param a 左操作数 WAT 表达式。
         * @param b 右操作数 WAT 表达式。
         * @returns 加法指令表达式。
         */
        const add = (a, b) => `(${type}.add ${a} ${b})`;
        /**
         * 生成对应类型的减法指令表达式。
         * @param a 被减数 WAT 表达式。
         * @param b 减数 WAT 表达式。
         * @returns 减法指令表达式。
         */
        const sub = (a, b) => `(${type}.sub ${a} ${b})`;
        /**
         * 生成对应类型的乘法指令表达式。
         * @param a 左乘数 WAT 表达式。
         * @param b 右乘数 WAT 表达式。
         * @returns 乘法指令表达式。
         */
        const mul = (a, b) => `(${type}.mul ${a} ${b})`;
        /**
         * 计算指定参数在指定平面上的地址表达式。
         * @param p 基址参数名（`a`、`b` 或 `out`）。
         * @param j 平面索引。
         * @returns 带间距偏移的地址 WAT 表达式。
         */
        const addr = (p, j) => `(i32.add (local.get $${p}) (i32.mul (local.get $pitch) (i32.const ${j})))`;
        /**
         * 将表达式求值结果绑定到新的局部变量，避免重复计算。
         * @param expr 需要绑定的 WAT 表达式。
         * @returns 读取该局部变量的 WAT 表达式。
         */
        function save(expr) {
            const id = `$v${locals.length}`;
            locals.push(`(local ${id} ${storage})`);
            instructions.push(`(local.set ${id} ${expr})`);
            return `(local.get ${id})`;
        }
        /**
         * 在写入可能产生别名之前加载并绑定指定数量的输入平面。
         * @param p 输入基址参数名。
         * @param n 要加载的平面数量。
         * @returns 各输入平面局部变量读取表达式组成的数组。
         */
        const load = (p, n) => Array.from({ length: n }, (_, j) => save(`(${storage}.load ${addr(p, j)})`));
        const a = load('a', width), b = load('b', rightWidth);
        /**
         * 计算两个向量表达式的点积。
         * @param x 左向量表达式数组。
         * @param y 右向量表达式数组。
         * @returns 点积的 WAT 表达式。
         */
        const dot = (x, y) => x.map((v, j) => mul(v, y[j])).reduce(add);
        /**
         * 计算两个三维向量表达式的叉积。
         * @param x 左向量表达式数组。
         * @param y 右向量表达式数组。
         * @returns 叉积三个分量表达式组成的数组。
         */
        const cross = (x, y) => [0, 1, 2].map(i => {
            const j = (i + 1) % 3, k = (i + 2) % 3;
            return sub(mul(x[j], y[k]), mul(x[k], y[j]));
        });
        let result;
        switch (op) {
            case 'add': result = a.map((v, j) => add(v, b[j])); break;
            case 'dot': result = [dot(a, b)]; break;
            case 'cross': result = cross(a, b); break;
            case 'normalize': {
                const one = lanes === 1 ? `(${scalar}.const 1)` : `(${type}.splat (${scalar}.const 1))`;
                const scale = save(`(${type}.div ${one} (${type}.sqrt ${dot(a, a)}))`);
                result = a.map(x => mul(x, scale));
                break;
            }
            case 'rotate': {
                const t = cross(b, a).map(v => save(add(v, v)));
                result = cross(b, t).map((v, j) => add(add(a[j], mul(t[j], b[3])), v));
                break;
            }
            case 'quaternion':
                result = cross(a, b).map((v, j) => add(add(mul(a[j], b[3]), mul(b[j], a[3])), v));
                result.push(sub(mul(a[3], b[3]), dot(a.slice(0, 3), b)));
                break;
            case 'matrix':
                result = a.map((_, i) => [0, 1, 2, 3].map(k => mul(a[i - i % 4 + k], b[4 * k + i % 4])).reduce(add));
                break;
        }
        result.forEach((v, j) => instructions.push(`(${storage}.store ${addr('out', j)} ${v})`));
        for (const p of ['a', 'b', 'out']) {
            instructions.push(`(local.set $${p} (i32.add (local.get $${p}) (i32.const ${lanes * size})))`);
        }
        const enough = `(i32.ge_u (local.get $count) (i32.const ${lanes}))`;
        return `(if ${enough} (then (loop ${instructions.join('\n')}
            (local.set $count (i32.sub (local.get $count) (i32.const ${lanes}))) (br_if 0 ${enough}))))`;
    }
    const body = loop(16 / size) + loop(1);
    return `(func (export "${scalar}_${op}_${width}")
        (param $a i32) (param $b i32) (param $out i32) (param $pitch i32) (param $count i32)
        ${locals.join('\n')} ${body})`;
}

const functions = [32, 64].flatMap(bits => [2, 3, 4].map(width => kernel(width, bits)));
for (const bits of [32, 64]) {
    for (const width of [2, 3, 4]) {
        for (const op of ['add', 'normalize', 'dot']) functions.push(pairKernel(op, width, bits));
    }
    for (const [op, width] of [['cross', 3], ['rotate', 3], ['quaternion', 4], ['matrix', 16]]) {
        functions.push(pairKernel(op, width, bits));
    }
}
// 各独立生成器向同一个模块贡献函数；排序以保证构建可复现。
for (const file of (await readdir(new URL('.', import.meta.url))).sort()) {
    if (!/^simd-[a-z0-9-]+\.js$/.test(file)) continue;
    const { default: source } = await import(new URL(file, import.meta.url).href);
    if (typeof source !== 'string' || !source.trim()) throw new Error(`${file} 中缺少 WAT 源码。`);
    functions.push(source);
}
const wat = `(module (import "env" "memory" (memory 1)) ${functions.join('\n')})`;
const wabt = await wabtFactory();
const module = wabt.parseWat('geometry.wat', wat, { simd: true });
try {
    module.validate();
    const { buffer } = module.toBinary({ write_debug_names: false });
    const base64 = Buffer.from(buffer).toString('base64');
    const output = `// 由 node scripts/generate-simd.js 自动生成，请勿手动编辑。\nexport const wasmBase64: string = '${base64}';\n`;
    await writeFile(new URL('../src/internal/wasm-bytes.ts', import.meta.url), output);
} finally {
    module.destroy();
}
