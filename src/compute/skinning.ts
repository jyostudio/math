import { Skinning, type MatrixPalette, type DualPalette } from '../skeleton.js';
import type { NumericArray } from '../internal/batch-types.js';
import { canGPU, canSIMD, measureJS, runGPU, trySIMD } from './runtime.js';

/** 数值序列类型：类型化数组、普通数组或任意类数组对象。 */
type Values = ArrayLike<number>;
/** 支持的蒙皮方法名称。 */
type Method = 'linearBlend' | 'dualQuaternion';
/** 骨骼层级组合的运行时操作名。 */
const hierarchy = 'skinning.composeHierarchy';

/**
 * 判断输入是否为紧密浮点类型化数组。
 * @param a 待判断的数值序列或对偶四元数调色板。
 * @returns 若 `a` 为 `Float32Array` 或 `Float64Array` 则返回 `true`。
 */
function packed(a: Values | DualPalette): a is NumericArray {
    return a instanceof Float32Array || a instanceof Float64Array;
}

/**
 * 判断类数组输入与目标数值数组的底层存储区间是否重叠。
 * @param a 类数组输入；非类型化数组视图视为不与目标重叠。
 * @param b 目标数值数组。
 * @returns 两者共享同一缓冲区且字节范围相交时返回 `true`。
 */
function overlaps(a: Values, b: NumericArray): boolean {
    return ArrayBuffer.isView(a) && a.buffer === b.buffer &&
        a.byteOffset < b.byteOffset + b.byteLength && b.byteOffset < a.byteOffset + a.byteLength;
}

/**
 * 校验蒙皮输入与输出尺寸并整理任务信息；保留原 API 的精度规则：位置不是 `Float32Array` 时默认输出 `Float64Array`。
 * @param method 蒙皮方法：`'linearBlend'` 或 `'dualQuaternion'`。
 * @param positions 顶点位置连续数组，每顶点 3 个分量 `xyz`。
 * @param indices 每顶点每个影响项的骨骼索引数组；与 `weights` 等长，长度须为顶点数的整数倍。
 * @param weights 与 `indices` 对应的非负权重数组。
 * @param palette 骨骼调色板：`MatrixPalette` 或 `DualPalette`。
 * @param destination 可选的输出数组，长度须与 `positions` 相同；省略时按输入精度分配。
 * @returns 蒙皮任务对象，包含方法名、运行操作名、对偶标记、顶点数、影响数、骨骼数、输入引用、输出数组与快速路径标记。
 */
function prepare(method: Method, positions: Values, indices: Values, weights: Values, palette: DualPalette, destination?: NumericArray) {
    const dual = method === 'dualQuaternion', operation = 'skinning.' + method;
    const n = positions.length / 3, stride = n ? indices.length / n : 0;
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(stride) || indices.length !== weights.length ||
        (!n && indices.length) || (destination && destination.length !== positions.length)) {
        throw new RangeError('顶点数或影响项数量无效。');
    }
    const width = dual ? 8 : 16;
    const bones = packed(palette) ? palette.length / width : palette.length;
    if (!Number.isInteger(bones)) throw new RangeError('骨骼调色板不完整。');
    // 所有后端均先检查整批数据，再写入目标；零权重的填充索引可以是任意值。
    let safe32 = true;
    for (let i = 0; i < weights.length; i++) {
        const weight = weights[i];
        if (!Number.isFinite(weight) || weight < 0) throw new RangeError('权重必须为有限非负数。');
        if (!weight) continue;
        const bone = indices[i];
        if (!Number.isInteger(bone) || bone < 0 || bone >= bones) throw new RangeError('骨骼索引无效。');
        // 极小/极大权重会使 f32 的长度平方下溢/上溢，改用双精度累加。
        if (weight < 1e-16 || weight > 1e16 / stride) safe32 = false;
    }
    const out = destination ?? (positions instanceof Float32Array ? new Float32Array(positions.length) : new Float64Array(positions.length));
    const fast = safe32 && stride > 0 && bones > 0 && positions instanceof Float32Array && weights instanceof Float32Array &&
        palette instanceof Float32Array && out instanceof Float32Array;
    return {
        /** 蒙皮方法名称。 */
        method,
        /** 运行时操作名。 */
        operation,
        /** 是否使用对偶四元数蒙皮。 */
        dual,
        /** 顶点数量。 */
        n,
        /** 每顶点影响项数量（步长）。 */
        stride,
        /** 调色板中的骨骼数量。 */
        bones,
        /** 顶点位置输入数组。 */
        positions,
        /** 骨骼索引输入数组。 */
        indices,
        /** 权重输入数组。 */
        weights,
        /** 骨骼调色板输入。 */
        palette,
        /** 实际写入的输出数组。 */
        out,
        /** 是否满足 WASM SIMD 或 WebGPU 快速路径条件。 */
        fast
    };
}

/** 蒙皮任务：`prepare` 的返回值。 */
type Job = ReturnType<typeof prepare>;

/**
 * 规范化对偶四元数调色板：在骨骼而非顶点循环内归一化，并去掉对偶部沿实部的分量。
 * @param palette 紧密排列的对偶四元数调色板，每骨骼 8 个分量（实部 xyzw、对偶部 xyzw）。
 * @param single 为 `true` 时返回 `Float32Array`，否则返回 `Float64Array`。
 * @returns 归一化后的新调色板数组。
 */
function normalized(palette: NumericArray, single: boolean): NumericArray {
    const result = single ? new Float32Array(palette.length) : new Float64Array(palette.length);
    for (let i = 0; i < palette.length; i += 8) {
        const length = Math.hypot(palette[i], palette[i+1], palette[i+2], palette[i+3]);
        if (!length || !Number.isFinite(length)) { result[i+3] = 1; continue; }
        let dot = 0;
        for (let j = i; j < i+4; j++) {
            const real = palette[j] / length;
            result[j] = real;
            dot += real * (palette[j+4] / length);
        }
        for (let j = i; j < i+4; j++) result[j+4] = palette[j+4] / length - dot * (palette[j] / length);
    }
    return result;
}

/**
 * 使用 CPU 标量路径执行线性混合蒙皮或对偶四元数蒙皮；非紧密数组回退旧接口。
 * @param job 由 `prepare` 生成的蒙皮任务。
 * @returns 写入蒙皮结果的输出数组。
 */
function scalar(job: Job): NumericArray {
    const { method, positions, indices, weights, palette, out, dual, stride } = job;
    // 兼容旧接口中的对象调色板、普通数组及自定义 ArrayLike，不为这些路径强制转换精度。
    if (!packed(palette) || !packed(positions) || !ArrayBuffer.isView(weights) || !ArrayBuffer.isView(indices)) {
        return method === 'linearBlend' ? Skinning.linearBlend(positions, indices, weights, palette as MatrixPalette, out)
            : Skinning.dualQuaternion(positions, indices, weights, palette, out);
    }
    const data = dual ? normalized(palette, false) : palette;
    const alias = (positions !== out && overlaps(positions, out)) || overlaps(indices, out) || overlaps(weights, out) || overlaps(data, out);
    // 仅在写入会覆盖未读输入时暂存结果；暂存精度必须与输出而非输入一致。
    const target = alias ? (out instanceof Float32Array ? new Float32Array(out.length) : new Float64Array(out.length)) : out;
    for (let p = 0, start = 0; p < positions.length; p += 3, start += stride) {
        const x = positions[p], y = positions[p+1], z = positions[p+2];
        if (!dual) {
            let sx = 0, sy = 0, sz = 0, sum = 0;
            for (let i = start; i < start + stride; i++) {
                const w = weights[i];
                if (!w) continue;
                const b = indices[i] * 16;
                sx += w * (x * data[b] + y * data[b+4] + z * data[b+8] + data[b+12]);
                sy += w * (x * data[b+1] + y * data[b+5] + z * data[b+9] + data[b+13]);
                sz += w * (x * data[b+2] + y * data[b+6] + z * data[b+10] + data[b+14]);
                sum += w;
            }
            target[p] = sum ? sx / sum : x;
            target[p+1] = sum ? sy / sum : y;
            target[p+2] = sum ? sz / sum : z;
            continue;
        }
        let ref = -1, a = 0, b = 0, c = 0, w = 0, u = 0, v = 0, s = 0, t = 0;
        for (let i = start; i < start + stride; i++) {
            let k = weights[i];
            if (!k) continue;
            const j = indices[i] * 8;
            if (ref < 0) ref = j;
            if (data[ref]*data[j] + data[ref+1]*data[j+1] + data[ref+2]*data[j+2] + data[ref+3]*data[j+3] < 0) k = -k;
            a += k*data[j]; b += k*data[j+1]; c += k*data[j+2]; w += k*data[j+3];
            u += k*data[j+4]; v += k*data[j+5]; s += k*data[j+6]; t += k*data[j+7];
        }
        const length = Math.hypot(a, b, c, w);
        if (!length || !Number.isFinite(length)) {
            target[p] = x; target[p+1] = y; target[p+2] = z;
            continue;
        }
        a /= length; b /= length; c /= length; w /= length;
        u /= length; v /= length; s /= length; t /= length;
        const proj = a*u + b*v + c*s + w*t;
        u -= proj*a; v -= proj*b; s -= proj*c; t -= proj*w;
        const dx = b*z - c*y + u, dy = c*x - a*z + v, dz = a*y - b*x + s;
        target[p] = x + 2 * (w*dx + b*dz - c*dy - t*a);
        target[p+1] = y + 2 * (w*dy + c*dx - a*dz - t*b);
        target[p+2] = z + 2 * (w*dz + a*dy - b*dx - t*c);
    }
    if (alias) out.set(target);
    return out;
}

/**
 * 整理 SIMD/GPU 路径所需的紧密输入数组：将索引转为 `Uint32Array`，并在需要时为 SIMD 归一化对偶调色板。
 * @param job 由 `prepare` 生成的蒙皮任务。
 * @param simd 是否为 WASM SIMD 路径；为 `true` 且使用对偶四元数时生成归一化后的 `Float32Array` 调色板。
 * @returns 按 `[位置, 索引, 权重, 调色板]` 排列的四个数组。
 */
function inputs(job: Job, simd: boolean) {
    const { positions, indices, weights, palette, dual } = job;
    const data = palette as Float32Array;
    return [positions as Float32Array, indices instanceof Uint32Array ? indices : new Uint32Array(indices),
        weights as Float32Array, dual && simd ? normalized(data, true) : data];
}

/**
 * 执行同步蒙皮计算：满足条件时优先使用 WASM SIMD，否则回退标量路径。
 * @param job 由 `prepare` 生成的蒙皮任务。
 * @returns 写入蒙皮结果的输出数组。
 */
function cpu(job: Job): NumericArray {
    const { fast, operation, n, stride, bones, dual, out } = job;
    if (fast && canSIMD(operation, n) && trySIMD(operation, n, dual ? 'skinningDQS' : 'skinningLBS',
        inputs(job, true), [out], [n, stride, bones])) return out;
    return measureJS(operation, n, () => scalar(job));
}

/**
 * 异步执行蒙皮计算：满足条件时优先尝试 WebGPU，否则回退 CPU 路径。
 * @param job 由 `prepare` 生成的蒙皮任务。
 * @returns 解析为写入蒙皮结果的输出数组的 Promise。
 */
async function asyncSkin(job: Job): Promise<NumericArray> {
    const { fast, operation, method, n, stride, bones, out } = job;
    if (fast && canGPU(operation, n)) {
        const { createSkinningGPU } = await import('./skinning-gpu.js');
        if (await runGPU(operation, n, inputs(job, false), out, (rec, [p,i,w,b], dst) =>
            createSkinningGPU(rec)[method](p, i, w, b, dst, n, stride, bones))) return out;
    }
    return cpu(job);
}

/**
 * 校验骨骼层级并用一个显式栈求父节点优先的顺序，允许多个根和任意编号；预先拒绝环。
 * @param local 局部变换数组，每骨骼 16 个元素（行主序 4×4 矩阵）。
 * @param parents 每根骨骼的父编号数组，根节点编号为 -1。
 * @param destination 可选的输出数组，长度须与 `local` 相同；省略时按 `local` 精度分配。
 * @returns 层级任务对象，包含局部变换、父编号数组、骨骼数、父优先顺序、输出数组与快速路径标记。
 */
function forest(local: NumericArray, parents: Values, destination?: NumericArray) {
    const n = parents.length;
    if (local.length !== n * 16 || (destination && destination.length !== local.length)) throw new RangeError('骨骼数量不匹配。');
    const order = new Uint32Array(n), stack = new Uint32Array(n), state = new Uint8Array(n);
    let cursor = 0;
    for (let i = 0; i < n; i++) {
        let k = i, top = 0;
        while (k !== -1 && state[k] !== 2) {
            if (!Number.isInteger(k) || k < 0 || k >= n || state[k]) throw new RangeError('骨骼层级无效或存在环。');
            state[k] = 1;
            stack[top++] = k;
            k = parents[k];
        }
        while (top) {
            const node = stack[--top];
            order[cursor++] = node;
            state[node] = 2;
        }
    }
    const out = destination ?? (local instanceof Float32Array ? new Float32Array(local.length) : new Float64Array(local.length));
    const ids = parents instanceof Int32Array && !overlaps(parents, out) ? parents : new Int32Array(parents);
    return {
        /** 输入的局部变换数组。 */
        local,
        /** 父编号数组；与输出不重叠且本身为 `Int32Array` 时复用输入。 */
        ids,
        /** 骨骼数量。 */
        n,
        /** 父节点优先的骨骼遍历顺序。 */
        order,
        /** 实际写入的输出数组。 */
        out,
        /** 是否满足 f32 SIMD/WebGPU 快速路径条件。 */
        fast: local instanceof Float32Array && out instanceof Float32Array
    };
}

/**
 * 按父优先顺序逐骨骼组合局部变换与世界变换，支持 SIMD 快速路径与标量回退。
 * @param job 由 `forest` 生成的层级任务。
 * @returns 写入组合结果的输出数组。
 */
function compose(job: ReturnType<typeof forest>): NumericArray {
    const { local, ids, n, order, out, fast } = job;
    if (fast && trySIMD(hierarchy, n, 'skinningHierarchy', [local, ids, order], [out], [n])) return out;
    return measureJS(hierarchy, n, () => {
        if (out !== local) out.set(local);
        for (let i = 0; i < n; i++) {
            const bone = order[i], parent = ids[bone];
            if (parent === -1) continue;
            const b = parent * 16;
            for (let row = bone * 16; row < bone * 16 + 16; row += 4) {
                const x = out[row], y = out[row+1], z = out[row+2], w = out[row+3];
                for (let j = b; j < b+4; j++) out[row + j-b] = x*out[j] + y*out[j+4] + z*out[j+8] + w*out[j+12];
            }
        }
        return out;
    });
}

/** 连续数组批量蒙皮。同步路径可使用 Wasm SIMD；异步路径优先尝试已启用的 WebGPU。 */
export class SkinningBatch {
    /**
     * 线性混合蒙皮：连续 `xyz` 位置、顶点等宽索引与非负权重、行主序 4×4 骨骼矩阵。自动推断影响数并按顶点归一化。
     * @param positions 顶点位置连续数组，每顶点 3 个 `xyz` 分量。
     * @param indices 骨骼索引数组；长度须为顶点数乘以影响数。
     * @param weights 与 `indices` 等长的非负权重数组。
     * @param palette 行主序 4×4 骨骼矩阵调色板。
     * @param destination 可选的输出数组，长度须与 `positions` 相同；省略时按输入精度分配。
     * @returns 写入蒙皮结果的输出数组；提供 `destination` 时复用该数组。
     */
    static linearBlend(positions: Values, indices: Values, weights: Values, palette: MatrixPalette, destination?: NumericArray): NumericArray {
        return cpu(prepare('linearBlend', positions, indices, weights, palette, destination));
    }
    /**
     * 对偶四元数蒙皮：每个骨骼四元数由实部 `xyzw`、对偶部 `xyzw` 组成；先归一化调色板，再按首个非零权重对齐半球。零权重保留原位置。
     * @param positions 顶点位置连续数组，每顶点 3 个 `xyz` 分量。
     * @param indices 骨骼索引数组；长度须为顶点数乘以影响数。
     * @param weights 与 `indices` 等长的非负权重数组。
     * @param palette 对偶四元数调色板，每骨骼 8 个分量（实部 `xyzw`、对偶部 `xyzw`）。
     * @param destination 可选的输出数组，长度须与 `positions` 相同；省略时按输入精度分配。
     * @returns 写入蒙皮结果的输出数组；提供 `destination` 时复用该数组。
     */
    static dualQuaternion(positions: Values, indices: Values, weights: Values, palette: DualPalette, destination?: NumericArray): NumericArray {
        return cpu(prepare('dualQuaternion', positions, indices, weights, palette, destination));
    }
    /**
     * 异步线性混合蒙皮，布局与 `linearBlend` 相同；优先尝试 WebGPU，不可用或精度不匹配时回退。异步完成前不要修改输入或输出。
     * @param positions 顶点位置连续数组，每顶点 3 个 `xyz` 分量。
     * @param indices 骨骼索引数组；长度须为顶点数乘以影响数。
     * @param weights 与 `indices` 等长的非负权重数组。
     * @param palette 行主序 4×4 骨骼矩阵调色板。
     * @param destination 可选的输出数组，长度须与 `positions` 相同；省略时按输入精度分配。
     * @returns 解析为写入蒙皮结果的输出数组的 Promise。
     */
    static async linearBlendAsync(positions: Values, indices: Values, weights: Values, palette: MatrixPalette, destination?: NumericArray): Promise<NumericArray> {
        return asyncSkin(prepare('linearBlend', positions, indices, weights, palette, destination));
    }
    /**
     * 异步对偶四元数蒙皮，布局与 `dualQuaternion` 相同；优先尝试 WebGPU，不可用或精度不匹配时回退。异步完成前不要修改输入或输出。
     * @param positions 顶点位置连续数组，每顶点 3 个 `xyz` 分量。
     * @param indices 骨骼索引数组；长度须为顶点数乘以影响数。
     * @param weights 与 `indices` 等长的非负权重数组。
     * @param palette 对偶四元数调色板，每骨骼 8 个分量（实部 `xyzw`、对偶部 `xyzw`）。
     * @param destination 可选的输出数组，长度须与 `positions` 相同；省略时按输入精度分配。
     * @returns 解析为写入蒙皮结果的输出数组的 Promise。
     */
    static async dualQuaternionAsync(positions: Values, indices: Values, weights: Values, palette: DualPalette, destination?: NumericArray): Promise<NumericArray> {
        return asyncSkin(prepare('dualQuaternion', positions, indices, weights, palette, destination));
    }
    /**
     * 按 `local × parentWorld` 组合任意编号的骨骼森林。每骨骼 16 个元素，根的父编号为 -1。
     * @param local 局部变换连续数组，每骨骼 16 个元素（行主序 4×4 矩阵）。
     * @param parents 每根骨骼的父编号数组，根节点编号为 -1。
     * @param destination 可选的输出数组，长度须与 `local` 相同；省略时按 `local` 精度分配。
     * @returns 写入组合结果的输出数组；提供 `destination` 时复用该数组。
     */
    static composeHierarchy(local: NumericArray, parents: Values, destination?: NumericArray): NumericArray {
        return compose(forest(local, parents, destination));
    }
    /**
     * 异步组合骨骼层级，连续布局与 `composeHierarchy` 相同；GPU 以倍增方式并行合并祖先链，不可用时回退 CPU。
     * @param local 局部变换连续数组，每骨骼 16 个元素（行主序 4×4 矩阵）。
     * @param parents 每根骨骼的父编号数组，根节点编号为 -1。
     * @param destination 可选的输出数组，长度须与 `local` 相同；省略时按 `local` 精度分配。
     * @returns 解析为写入组合结果的输出数组的 Promise。
     */
    static async composeHierarchyAsync(local: NumericArray, parents: Values, destination?: NumericArray): Promise<NumericArray> {
        const job = forest(local, parents, destination);
        if (job.fast && canGPU(hierarchy, job.n)) {
            const { createSkinningGPU } = await import('./skinning-gpu.js');
            if (await runGPU(hierarchy, job.n, [local, job.ids], job.out, (rec, [a,b], dst) =>
                createSkinningGPU(rec).composeHierarchy(a, b, dst, job.n))) return job.out;
        }
        return compose(job);
    }
}
