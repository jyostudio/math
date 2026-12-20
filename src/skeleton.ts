import { Matrix } from './matrix.js';
import { Quaternion } from './quaternion.js';
import { Vector3 } from './vector3.js';
import type { NumericArray } from './internal/batch-types.js';

/** IK 可接受的三维点：`Vector3`，或前三个元素依次为 x、y、z 的数组式对象。 */
type Point = Vector3 | ArrayLike<number>;
/** IK 关节链：点序列，或按每 3 个连续数值存储一个 xyz 点的数组式对象。 */
type Chain = readonly Point[] | ArrayLike<number>;
/** 线性混合蒙皮调色板：矩阵数组，或每根骨骼 16 个分量的连续行主序数值数组。 */
type MatrixPalette = readonly Matrix[] | NumericArray;
/** 双四元数蒙皮调色板：刚体矩阵或双四元数数组，或每根骨骼 8 个分量的连续数值数组。 */
type DualPalette = readonly (DualQuaternion | Matrix)[] | NumericArray;
/** 对外导出的 IK 点、关节链与两种蒙皮调色板别名。 */
export type { Point as IKPoint, Chain as IKChain, MatrixPalette, DualPalette };

/**
 * 将 `Vector3` 或数组式三维点复制为新的 `Vector3`，并校验三个分量均为有限数。
 * @param value 输入点；`Vector3` 会被复制，数组式对象取前三个元素作为 x、y、z。
 * @returns 新的有限三维点，不修改输入。
 * @throws {RangeError} 当任一分量不是有限数时抛出。
 */
function point(value: Point): Vector3 {
    const p = value instanceof Vector3 ? new Vector3(value.x, value.y, value.z) : new Vector3(value[0], value[1], value[2]);
    if (![p.x, p.y, p.z].every(Number.isFinite)) throw new RangeError('点的 x、y、z 坐标必须为有限数。');
    return p;
}

/**
 * 原地归一化指定偏移处的双四元数实部，同时去除对偶部沿实部的分量。
 * 实部长度为零或非有限时，将该双四元数重置为单位变换。
 * @param data 连续存储的双四元数分量数组，每项占 8 个分量；函数会原地写入。
 * @param offset 当前双四元数的起始下标，指向连续的实部 xyzw 与对偶部 xyzw。
 */
function normalizeDual(data: Float64Array, offset: number): void {
    const n = Math.hypot(data[offset], data[offset + 1], data[offset + 2], data[offset + 3]);
    if (!n || !Number.isFinite(n)) {
        data.fill(0, offset, offset + 8);
        data[offset + 3] = 1;
        return;
    }
    let projection = 0;
    for (let j = offset; j < offset + 4; j++) {
        data[j] /= n;
        data[j + 4] /= n;
        projection += data[j] * data[j + 4];
    }
    for (let j = offset; j < offset + 4; j++) data[j + 4] -= projection * data[j];
}

/**
 * 读取并校验一条蒙皮影响的权重，并解析其对应的骨骼索引。
 * @param weights 按顶点连续排列的权重数组。
 * @param indices 可选的骨骼索引数组；缺省时直接使用位置下标 `i` 作为索引。
 * @param i 当前影响在权重数组中的下标。
 * @param count 调色板中的骨骼数量。
 * @returns 非零影响对应的骨骼索引；权重为 0 时返回 -1 表示忽略。
 * @throws {RangeError} 当权重不是有限非负数，或非零权重对应的骨骼索引不是 `[0, count)` 内的整数时抛出。
 */
function influence(weights: ArrayLike<number>, indices: ArrayLike<number> | undefined, i: number, count: number): number {
    const w = weights[i];
    if (!Number.isFinite(w) || w < 0) throw new RangeError('权重必须为有限非负数。');
    if (!w) return -1;
    const k = indices ? indices[i] : i;
    if (!Number.isInteger(k) || k < 0 || k >= count) throw new RangeError('无效的骨骼索引。');
    return k;
}

/**
 * 使用首个非零权重的实部作为半球基准，对指定影响区间执行双四元数加权混合并写入 `out`。
 * 与基准实部点积为负的影响会同时取反实部与对偶部；结果最终归一化并去除对偶部沿实部的分量。
 * 无非零影响时输出单位双四元数。
 * @param palette 连续存储的原始双四元数数组，每根骨骼占 8 个分量。
 * @param weights 按顶点连续排列的权重数组。
 * @param indices 可选的骨骼索引数组；缺省时使用权重下标作为骨骼索引。
 * @param start 当前顶点在 `weights` 与 `indices` 中的起始下标。
 * @param count 当前顶点的影响数，即每个顶点的权重步长。
 * @param out 输出缓冲区，会被清零并写入归一化后的 8 分量混合结果。
 */
function blendDual(palette: NumericArray, weights: ArrayLike<number>, indices: ArrayLike<number> | undefined,
    start: number, count: number, out: Float64Array): void {
    out.fill(0);
    let ref = -1;
    for (let i = start; i < start + count; i++) {
        const k = influence(weights, indices, i, palette.length / 8);
        if (k < 0) continue;
        const p = 8 * k;
        if (ref < 0) ref = p;
        const dot = palette[ref] * palette[p] + palette[ref + 1] * palette[p + 1] +
            palette[ref + 2] * palette[p + 2] + palette[ref + 3] * palette[p + 3];
        const w = dot < 0 ? -weights[i] : weights[i];
        for (let j = 0; j < 8; j++) out[j] += w * palette[p + j];
    }
    normalizeDual(out, 0);
}

/**
 * 将双四元数调色板打包并归一化为连续的 `Float64Array`，每根骨骼占 8 个分量。
 * @param values 双四元数或刚体矩阵数组，或已按每项 8 个分量打包的 `Float32Array`/`Float64Array`。
 * @returns 复制并逐项归一化得到的新 `Float64Array`；不修改输入。
 * @throws {RangeError} 当连续数值数组长度不是 8 的倍数，或数组中的矩阵不是刚体变换时抛出。
 */
function packDual(values: DualPalette): Float64Array {
    let data: Float64Array;
    if (values instanceof Float32Array || values instanceof Float64Array) {
        if (values.length % 8) throw new RangeError('双四元数数据不完整。');
        data = new Float64Array(values);
    } else {
        data = new Float64Array(8 * values.length);
        for (let i = 0; i < values.length; i++) {
            const v = values[i];
            data.set([...(v instanceof Matrix ? DualQuaternion.fromMatrix(v) : v)], 8 * i);
        }
    }
    for (let i = 0; i < data.length; i += 8) normalizeDual(data, i);
    return data;
}

/** 刚体双四元数，连续布局为实部 xyzw 后接对偶部 xyzw。 */
export class DualQuaternion {
    /** 实部表示旋转，单位双四元数满足 |real| = 1。 */
    readonly real: Quaternion;
    /** 对偶部为 0.5 × (平移, 0) × real。 */
    readonly dual: Quaternion;

    /**
     * 创建刚体双四元数，并复制实部与对偶部的四个分量。
     * @param real 旋转部分，默认单位四元数 `Quaternion.identity`。
     * @param dual 对偶部分，默认零四元数，对应无平移。
     */
    constructor(real = Quaternion.identity, dual = new Quaternion()) {
        this.real = new Quaternion(real.x, real.y, real.z, real.w);
        this.dual = new Quaternion(dual.x, dual.y, dual.z, dual.w);
    }

    /**
     * 返回不旋转、不平移的单位双四元数。
     * @returns 新建的单位变换实例。
     */
    static get identity(): DualQuaternion { return new DualQuaternion(); }

    /**
     * 依次遍历实部的 x、y、z、w 与对偶部的 x、y、z、w 共八个分量。
     * @returns 按实部在前、对偶部在后顺序产出分量的生成器。
     */
    *[Symbol.iterator]() { yield* this.real; yield* this.dual; }

    /**
     * 从连续数组的指定偏移处读取 8 个分量构造双四元数，不自动归一化。
     * @param data 实部 xyzw 后接对偶部 xyzw 的连续数值数组。
     * @param offset 起始下标，默认 0；必须为非负整数且保证 `offset + 8` 不超过数组长度。
     * @returns 复制对应分量得到的新双四元数。
     * @throws {RangeError} 当偏移无效或剩余数据不足 8 个分量时抛出。
     */
    static fromArray(data: ArrayLike<number>, offset = 0): DualQuaternion {
        if (!Number.isInteger(offset) || offset < 0 || offset + 8 > data.length) throw new RangeError('双四元数数据不完整。');
        return new DualQuaternion(new Quaternion(data[offset], data[offset + 1], data[offset + 2], data[offset + 3]),
            new Quaternion(data[offset + 4], data[offset + 5], data[offset + 6], data[offset + 7]));
    }

    /**
     * 构造先旋转再平移的刚体变换；零旋转四元数按单位旋转处理。
     * @param rotation 旋转四元数，经 `Quaternion.normalizeSafe` 归一化。
     * @param translation 平移向量，可为 `Vector3` 或前三个元素为 xyz 的数组式点。
     * @returns 对应刚体变换的新单位双四元数。
     * @throws {RangeError} 当平移分量不是有限数时抛出。
     */
    static fromRotationTranslation(rotation: Quaternion, translation: Point): DualQuaternion {
        const r = Quaternion.normalizeSafe(rotation);
        const t = new Quaternion(point(translation), 0);
        return new DualQuaternion(r, Quaternion.multiply(Quaternion.multiply(t, r), 0.5));
    }

    /**
     * 从刚体矩阵提取变换；拒绝含缩放、剪切、镜像或透视的矩阵。
     * @param matrix 待提取的矩阵；其基向量须正交归一，第四列前三项 `m14`、`m24`、`m34` 为 0 且 `m44` 为 1。
     * @returns 由矩阵旋转和平移构造的新单位双四元数。
     * @throws {RangeError} 当矩阵与刚体变换的偏差超过 `1e-5` 或平移分量非有限时抛出。
     */
    static fromMatrix(matrix: Matrix): DualQuaternion {
        const x = matrix.right, y = matrix.up, z = matrix.backward;
        const deviation = Math.max(Math.abs(x.lengthSquared() - 1), Math.abs(y.lengthSquared() - 1),
            Math.abs(Vector3.dot(x, y)), Vector3.distance(Vector3.cross(x, y), z),
            Math.abs(matrix.m14), Math.abs(matrix.m24), Math.abs(matrix.m34), Math.abs(matrix.m44 - 1));
        if (!(deviation <= 1e-5)) throw new RangeError('期望刚体变换矩阵。');
        return DualQuaternion.fromRotationTranslation(Quaternion.createFromRotationMatrix(matrix), matrix.translation);
    }

    /**
     * 返回单位双四元数副本；实部退化为零时返回单位变换。
     * @returns 新建的归一化双四元数，不修改当前实例。
     */
    normalize(): DualQuaternion {
        const data = Float64Array.from(this);
        normalizeDual(data, 0);
        return DualQuaternion.fromArray(data);
    }

    /**
     * 返回归一化副本，不修改输入。
     * @param value 待归一化的双四元数。
     * @returns 新的单位双四元数；实部退化时为单位变换。
     */
    static normalize(value: DualQuaternion): DualQuaternion { return value.normalize(); }

    /**
     * 计算双四元数的哈密顿积，与 `Quaternion.multiply` 一致：先应用右操作数，再应用左操作数。
     * @param left 左侧双四元数，对应后应用的变换。
     * @param right 右侧双四元数，对应先应用的变换。
     * @returns 未归一化的乘积双四元数。
     */
    static multiply(left: DualQuaternion, right: DualQuaternion): DualQuaternion {
        return new DualQuaternion(Quaternion.multiply(left.real, right.real),
            Quaternion.add(Quaternion.multiply(left.real, right.dual), Quaternion.multiply(left.dual, right.real)));
    }

    /**
     * 按行向量顺序先应用 `first` 再应用 `second`，对应 `first.toMatrix() × second.toMatrix()`。
     * @param first 先应用的变换。
     * @param second 后应用的变换。
     * @returns 归一化后的合成双四元数。
     */
    static concatenate(first: DualQuaternion, second: DualQuaternion): DualQuaternion {
        return DualQuaternion.multiply(second, first).normalize();
    }

    /**
     * 求刚体变换的逆。
     * @returns 归一化后对实部与对偶部同时取共轭得到的新双四元数。
     */
    inverse(): DualQuaternion {
        const q = this.normalize();
        return new DualQuaternion(Quaternion.conjugate(q.real), Quaternion.conjugate(q.dual));
    }

    /**
     * 解码双四元数表示的平移；先归一化，因此对同时缩放过的实部、对偶部也适用。
     * @returns 新建的平移向量，其分量为 `2 * (dual * conjugate(real))` 的向量部分。
     */
    get translation(): Vector3 {
        const q = this.normalize();
        const t = Quaternion.multiply(q.dual, Quaternion.conjugate(q.real));
        return new Vector3(2 * t.x, 2 * t.y, 2 * t.z);
    }

    /**
     * 转为本库的行向量矩阵，平移位于第四行。
     * @returns 使用归一化安全旋转与解码平移构造的新 `Matrix`；实部退化时按单位旋转处理。
     */
    toMatrix(): Matrix {
        const m = Matrix.createFromQuaternion(Quaternion.normalizeSafe(this.real));
        m.translation = this.translation;
        return m;
    }

    /**
     * 使用本变换的旋转部分变换方向，忽略平移。
     * @param direction 待旋转的方向，可为 `Vector3` 或前三个元素为 xyz 的数组式点。
     * @returns 旋转后的新 `Vector3`；零实部按单位旋转处理。
     * @throws {RangeError} 当方向分量不是有限数时抛出。
     */
    transformDirection(direction: Point): Vector3 {
        return Vector3.transform(point(direction), Quaternion.normalizeSafe(this.real));
    }

    /**
     * 对点先旋转再平移。
     * @param position 待变换的世界空间点，可为 `Vector3` 或前三个元素为 xyz 的数组式点。
     * @returns 依次应用旋转与平移后的新 `Vector3`。
     * @throws {RangeError} 当点分量不是有限数时抛出。
     */
    transformPoint(position: Point): Vector3 {
        return Vector3.add(this.transformDirection(position), this.translation);
    }

    /**
     * 对齐旋转半球后对双四元数作非负加权混合；空输入或全零权重返回单位变换。
     * @param values 待混合的双四元数数组；每个元素会先归一化以消除缩放影响。
     * @param weights 与 `values` 等长的非负有限权重数组。
     * @returns 归一化后的新双四元数；实部退化时返回单位变换。
     * @throws {RangeError} 当权重数量不匹配、权重非有限或为负，或任一输入矩阵不是刚体变换时抛出。
     */
    static blend(values: readonly DualQuaternion[], weights: ArrayLike<number>): DualQuaternion {
        if (values.length !== weights.length) throw new RangeError('权重数量不匹配。');
        const data = new Float64Array(8);
        blendDual(packDual(values), weights, undefined, 0, values.length, data);
        return DualQuaternion.fromArray(data);
    }
}

/**
 * 对齐旋转半球的四元数加权混合；退化时返回单位旋转。
 * @param values 待混合的四元数列表。
 * @param weights 与 `values` 等长的权重数组。
 * @returns 委托给 `Quaternion.weightedBlend` 得到的新四元数。
 */
export function blendQuaternions(values: readonly Quaternion[], weights: ArrayLike<number>): Quaternion {
    return Quaternion.weightedBlend(values, weights);
}

/**
 * 将矩阵调色板打包为连续行主序数值数组，每根骨骼占 16 个分量。
 * @param palette 矩阵数组或连续的 `Float32Array`/`Float64Array`；数值数组按原样返回。
 * @returns 若输入为数值数组则返回同一引用；否则返回新建的 `Float32Array`，按矩阵顺序复制全部 `values`。
 * @throws {RangeError} 当数值数组长度不是 16 的倍数时抛出。
 */
function packMatrices(palette: MatrixPalette): NumericArray {
    if (palette instanceof Float32Array || palette instanceof Float64Array) {
        if (palette.length % 16) throw new RangeError('矩阵数据不完整。');
        return palette;
    }
    const data = new Float32Array(16 * palette.length);
    for (let i = 0; i < palette.length; i++) data.set(palette[i].values, 16 * i);
    return data;
}

/**
 * 在连续位置数组上执行线性混合蒙皮或双四元数蒙皮，无需为每个顶点分配对象。
 * 输出先写入临时缓冲区，因此输入与输出视图重叠时不会覆盖尚未读取的数据，遇到无效索引也不会写回部分顶点。
 * @param positions 连续的 xyz 顶点坐标数组，长度须为 3 的倍数；函数自身只读取该数组，结果最终写入 `destination`。
 * @param indices 每个顶点、每个影响对应的骨骼索引数组；与 `weights` 等长，顶点数为 0 时须为空。
 * @param weights 每个顶点、每个影响对应的权重数组；必须为非负有限数，零权重影响会被跳过。
 * @param palette 连续的骨骼调色板：线性模式每骨骼 16 个行主序矩阵分量，双四元数模式每骨骼 8 个分量。
 * @param dual 为 true 时使用双四元数混合，为 false 时使用线性混合蒙皮。
 * @param destination 可选的同长度输出数组；提供时会写入并返回该数组，否则返回新分配的数组。
 * @returns 变换后的连续 xyz 位置数组；提供 `destination` 时临时输出与其同为 `Float32Array` 或 `Float64Array`，否则 `positions` 为 `Float32Array` 时使用 `Float32Array`，其余使用 `Float64Array`。
 * @throws {RangeError} 当顶点或影响的数量/长度无效、目标缓冲区长度不匹配、索引越界、权重无效或调色板数据不完整时抛出。
 */
function skin(positions: ArrayLike<number>, indices: ArrayLike<number>, weights: ArrayLike<number>,
    palette: NumericArray, dual: boolean, destination?: NumericArray): NumericArray {
    const count = positions.length / 3, stride = count ? indices.length / count : 0;
    if (!Number.isInteger(count) || !Number.isInteger(stride) || indices.length !== weights.length ||
        (!count && indices.length) || (destination && destination.length !== positions.length)) {
        throw new RangeError('顶点或影响的数量无效。');
    }
    // 暂存输出，重叠视图不会覆盖未读输入，遇到无效索引也不会写回部分顶点。
    const out = (destination ?? positions) instanceof Float32Array
        ? new Float32Array(positions.length) : new Float64Array(positions.length);
    const q = new Float64Array(8);
    for (let p = 0, start = 0; p < positions.length; p += 3, start += stride) {
        const x = positions[p], y = positions[p + 1], z = positions[p + 2];
        if (dual) {
            blendDual(palette, weights, indices, start, stride, q);
            const a = q[0], b = q[1], c = q[2], w = q[3];
            const u = q[4], v = q[5], s = q[6], t = q[7];
            // 单位四元数旋转 p，加上 2 * (dual * conjugate(real)).xyz。
            const dx = b * z - c * y, dy = c * x - a * z, dz = a * y - b * x;
            out[p] = x + 2 * (w * (dx + u) + b * (dz + s) - c * (dy + v) - t * a);
            out[p + 1] = y + 2 * (w * (dy + v) + c * (dx + u) - a * (dz + s) - t * b);
            out[p + 2] = z + 2 * (w * (dz + s) + a * (dy + v) - b * (dx + u) - t * c);
        } else {
            let sx = 0, sy = 0, sz = 0, sum = 0;
            for (let j = start; j < start + stride; j++) {
                const k = influence(weights, indices, j, palette.length / 16);
                if (k < 0) continue;
                const i = 16 * k, w = weights[j];
                sx += w * (x * palette[i] + y * palette[i + 4] + z * palette[i + 8] + palette[i + 12]);
                sy += w * (x * palette[i + 1] + y * palette[i + 5] + z * palette[i + 9] + palette[i + 13]);
                sz += w * (x * palette[i + 2] + y * palette[i + 6] + z * palette[i + 10] + palette[i + 14]);
                sum += w;
            }
            out[p] = sum ? sx / sum : x;
            out[p + 1] = sum ? sy / sum : y;
            out[p + 2] = sum ? sz / sum : z;
        }
    }
    if (!destination) return out;
    destination.set(out);
    return destination;
}

/**
 * 对父索引森林作非递归拓扑排序：输出中父节点先于子节点，并支持父索引在输入数组中位于子节点之后。
 * @param parents 每根骨骼的父节点索引；`-1` 表示根，其他值必须为有效骨骼索引且不能成环。
 * @returns 父节点先于子节点的新索引顺序数组；不修改 `parents`。
 * @throws {RangeError} 当父索引不是有效骨骼索引或层级中存在环时抛出。
 */
function hierarchyOrder(parents: ArrayLike<number>): number[] {
    const order: number[] = [], stack: number[] = [];
    const state = new Uint8Array(parents.length);
    for (let i = 0; i < parents.length; i++) {
        let k = i;
        while (k !== -1 && state[k] !== 2) {
            if (!Number.isInteger(k) || k < 0 || k >= parents.length || state[k] === 1) {
                throw new RangeError('骨骼层级无效或存在循环。');
            }
            state[k] = 1;
            stack.push(k);
            k = parents[k];
        }
        while (stack.length) {
            const node = stack.pop()!;
            state[node] = 2;
            order.push(node);
        }
    }
    return order;
}

/** 骨骼层级与蒙皮。调色板应为已乘逆绑定矩阵的最终变换，不自动扣除绑定姿势。 */
export class Skinning {
    /**
     * 按 `local × parentWorld` 批量求世界矩阵，根索引为 -1；支持使用 `destination` 原地组合。
     * @param local 每根骨骼的局部矩阵数组。
     * @param parents 父节点索引数组，长度须与 `local` 相同；`-1` 表示根，父子顺序可任意排列。
     * @param destination 可选的 `Matrix[]` 输出数组；提供时会复用并调整长度，否则新建结果数组。
     * @returns 包含每根骨骼世界矩阵的数组；传入 `destination` 时返回同一数组。
     * @throws {RangeError} 当骨骼数量不匹配、父索引无效或层级成环时抛出。
     */
    static composeHierarchy(local: readonly Matrix[], parents: ArrayLike<number>, destination?: Matrix[]): Matrix[];
    /**
     * 连续行主序版本，每根骨骼 16 个分量；不通过 `Matrix` 中转，中间运算保持双精度。
     * @param local 连续的局部矩阵数组，每根骨骼按行主序占 16 个分量。
     * @param parents 父节点索引数组，长度须与骨骼数一致；`-1` 表示根，父子顺序可任意排列。
     * @param destination 可选的同长度数值输出数组；提供时会先复制 `local` 再就地合成并返回。
     * @returns 连续的骨骼世界矩阵数组；传入 `destination` 时返回同一数组，否则返回与 `local` 同类型的新数组。
     * @throws {RangeError} 当骨骼数量不匹配、父索引无效、层级成环或输出缓冲区无效时抛出。
     */
    static composeHierarchy(local: NumericArray, parents: ArrayLike<number>, destination?: NumericArray): NumericArray;
    /**
     * 按调色板表示分派到对象矩阵或连续数值数组的层级合成实现，并校验骨骼数量与输出缓冲区类型。
     * @param local 局部矩阵数组，或每根骨骼 16 个分量的连续数值数组。
     * @param parents 父节点索引数组，长度须与骨骼数匹配；`-1` 表示根，支持任意父子排列。
     * @param destination 可选的输出数组；对象矩阵模式须为 `Matrix[]`，数值模式须为同长度数值数组。
     * @returns 世界矩阵结果；传入 `destination` 时复用并返回该数组，否则返回新建或复制的输出。
     * @throws {RangeError} 当骨骼数量不匹配或数值模式输出缓冲区无效时抛出。
     * @throws {TypeError} 当对象矩阵模式传入的 `destination` 不是数组时抛出。
     */
    static composeHierarchy(local: MatrixPalette, parents: ArrayLike<number>, destination?: Matrix[] | NumericArray): Matrix[] | NumericArray {
        const packed = local instanceof Float32Array || local instanceof Float64Array;
        if (local.length !== parents.length * (packed ? 16 : 1)) throw new RangeError('骨骼数量不匹配。');
        const order = hierarchyOrder(parents);
        if (!packed) {
            if (destination && !Array.isArray(destination)) throw new TypeError('期望 Matrix[] 类型的输出数组。');
            const out = destination ?? [];
            out.length = local.length;
            for (const i of order) {
                const parent = parents[i];
                if (parent === -1) {
                    const root = new Matrix();
                    root.values.set(local[i].values);
                    out[i] = root;
                } else out[i] = Matrix.multiply(local[i], out[parent]);
            }
            return out;
        }
        if (Array.isArray(destination) || (destination && destination.length !== local.length)) throw new RangeError('矩阵输出缓冲区无效。');
        const out = destination ?? local.slice();
        const parentIds = Array.from(parents);
        if (destination) out.set(local);
        for (const i of order) {
            const parent = parentIds[i];
            if (parent === -1) continue;
            const b = 16 * parent;
            for (let row = i * 16; row < i * 16 + 16; row += 4) {
                const x = out[row], y = out[row + 1], z = out[row + 2], w = out[row + 3];
                for (let j = 0; j < 4; j++) {
                    out[row + j] = x * out[b + j] + y * out[b + 4 + j] + z * out[b + 8 + j] + w * out[b + 12 + j];
                }
            }
        }
        return out;
    }

    /**
     * 线性混合蒙皮。位置为连续 xyz；索引、非负权重按顶点等宽排列，影响数由长度推断。
     * 权重按顶点归一化，全零时保留原位置。调色板为 Matrix 数组或连续行主序矩阵。
     * @param positions 连续的 xyz 顶点坐标数组，长度须为 3 的倍数。
     * @param indices 每个顶点、每个影响对应的骨骼索引数组，长度须与 `weights` 相同。
     * @param weights 每个顶点、每个影响对应的非负有限权重数组；同一顶点的权重会归一化，全零时保留原坐标。
     * @param palette 刚体矩阵数组，或每根骨骼 16 个分量的连续行主序 `Float32Array`/`Float64Array`。
     * @param destination 可选的同长度数值输出数组；提供时会写入并返回该数组。
     * @returns 变换后的连续 xyz 位置；不提供 `destination` 时返回新分配的数值数组。
     * @throws {RangeError} 当顶点/影响数量或长度无效、调色板数据长度不是 16 的倍数、索引越界或权重无效时抛出。
     */
    static linearBlend(positions: ArrayLike<number>, indices: ArrayLike<number>, weights: ArrayLike<number>,
        palette: MatrixPalette, destination?: NumericArray): NumericArray {
        return skin(positions, indices, weights, packMatrices(palette), false, destination);
    }

    /**
     * 双四元数蒙皮。布局同 `linearBlend`；调色板为刚体矩阵、双四元数对象或连续八分量双四元数。
     * @param positions 连续的 xyz 顶点坐标数组，长度须为 3 的倍数。
     * @param indices 每个顶点、每个影响对应的骨骼索引数组，长度须与 `weights` 相同。
     * @param weights 每个顶点、每个影响对应的非负有限权重数组；混合时按旋转半球对齐并归一化，全零影响得到单位变换。
     * @param palette 刚体矩阵数组、双四元数数组，或每根骨骼 8 个分量的连续 `Float32Array`/`Float64Array`（实部 xyzw 后接对偶部 xyzw）。
     * @param destination 可选的同长度数值输出数组；提供时会写入并返回该数组。
     * @returns 变换后的连续 xyz 位置；不提供 `destination` 时返回新分配的数值数组。
     * @throws {RangeError} 当顶点/影响数量或长度无效、调色板数据不完整、矩阵不是刚体变换、索引越界或权重无效时抛出。
     */
    static dualQuaternion(positions: ArrayLike<number>, indices: ArrayLike<number>, weights: ArrayLike<number>,
        palette: DualPalette, destination?: NumericArray): NumericArray {
        return skin(positions, indices, weights, packDual(palette), true, destination);
    }
}

/** IK 迭代参数；角度均为弧度。 */
export interface IKOptions {
    /** 最大迭代轮数，默认 32；零次时原样返回输入姿势的副本。 */
    maxIterations?: number;
    /** 末端至目标的距离容差，默认 1e-5。 */
    tolerance?: number;
    /** CCD 铰链约束，索引为关节编号；未指定的关节自由旋转。 */
    constraints?: readonly (RotationConstraint | undefined)[];
}
/** 铰链轴以初始世界坐标给出，随上游关节转动；角度为相对初始姿势的累计弧度。 */
export interface RotationConstraint {
    /** 铰链轴方向，以初始世界坐标给出；必须非零，内部会归一化并随上游关节旋转。 */
    axis: Point;
    /** 允许的最小累计角度（弧度），默认 `-Math.PI`，范围为 `[-π, maxAngle]`。 */
    minAngle?: number;
    /** 允许的最大累计角度（弧度），默认 `Math.PI`，范围为 `[minAngle, π]`。 */
    maxAngle?: number;
}
/** IK 的链位置和收敛信息。 */
export interface IKResult {
    /** 求解后的关节世界位置列表，按关节链从根到末端排列。 */
    positions: Vector3[];
    /** 末端位置与目标的距离是否不超过求解容差。 */
    reached: boolean;
    /** 末端到目标的欧氏距离，单位为世界空间长度。 */
    error: number;
    /** 实际执行的迭代轮数；解析或早停情形可能为 0 或 1。 */
    iterations: number;
}

/**
 * 将关节链输入规范化为新的 `Vector3` 数组，支持点对象序列或连续的 xyz 三元组数值数组。
 * @param input 关节链；首元素不是数字时按 `Point[]` 解析，否则按每 3 个连续数值为一个点解析。
 * @returns 按输入顺序复制得到的关节世界位置列表；不共享输入中的 `Vector3` 或数组引用。
 * @throws {RangeError} 当链为空、数值数组长度不是 3 的倍数或任一点分量非有限时抛出。
 */
function chainPoints(input: Chain): Vector3[] {
    if (!input.length) throw new RangeError('至少需要一个关节。');
    if (typeof input[0] !== 'number') return Array.from(input as readonly Point[], point);
    if (input.length % 3) throw new RangeError('链坐标长度必须为 3 的倍数。');
    const points: Vector3[] = [], a = input as ArrayLike<number>;
    for (let i = 0; i < a.length; i += 3) points.push(point([a[i], a[i + 1], a[i + 2]]));
    return points;
}

/**
 * 计算向量在垂直于给定单位轴方向上的投影分量。
 * @param v 待投影的向量。
 * @param axis 单位轴向量；公式 `v - axis * dot(v, axis)` 假定该轴已归一化。
 * @returns 去除沿轴分量后的新 `Vector3`。
 */
function project(v: Vector3, axis: Vector3): Vector3 {
    return Vector3.subtract(v, Vector3.multiply(axis, Vector3.dot(v, axis)));
}

/**
 * 从原点沿给定轴前进指定长度，计算目标点。
 * @param origin 起点位置。
 * @param axis 方向向量；不要求归一化。
 * @param length 沿 `axis` 的带符号长度；为负时反向移动。
 * @returns 新构造的 `Vector3`，等于 `origin + axis * length`。
 */
function along(origin: Vector3, axis: Vector3, length: number): Vector3 {
    return Vector3.add(origin, Vector3.multiply(axis, length));
}

/**
 * 根据链末端位置与目标计算收敛信息，并组装 IK 结果对象。
 * @param points 求解后的关节位置列表；返回对象直接引用该数组，不复制。
 * @param target 末端目标位置。
 * @param iterations 已执行的迭代轮数。
 * @param tolerance 判定到达目标所用的距离容差。
 * @returns 新的 `IKResult`；`error` 为末端到目标的欧氏距离，`reached` 在误差不超过 `tolerance` 时为 true。
 */
function ikResult(points: Vector3[], target: Vector3, iterations: number, tolerance: number): IKResult {
    const error = Vector3.distance(points[points.length - 1], target);
    return {
        /** 求解后的关节位置列表，与入参 `points` 为同一数组引用。 */
        positions: points,
        /** 末端是否在容差内到达目标。 */
        reached: error <= tolerance,
        /** 末端到目标的欧氏距离。 */
        error,
        /** 实际执行的迭代轮数。 */
        iterations
    };
}

/**
 * 校验并归一化旋转约束，创建 CCD 求解期间使用的铰链状态。
 * @param constraint 铰链约束；`axis` 以初始世界坐标给出，`minAngle`/`maxAngle` 默认取 `-π` 与 `π`。
 * @returns 含归一化世界轴 `axis`、允许角度上下限 `min`/`max` 与当前累计角度 `angle`（初始为 0）的铰链状态。
 * @throws {RangeError} 当轴为零/非有限，或角度区间不满足 `-π ≤ minAngle ≤ maxAngle ≤ π` 时抛出。
 */
function hinge(constraint: RotationConstraint) {
    const { axis, minAngle = -Math.PI, maxAngle = Math.PI } = constraint;
    const unit = new Vector3();
    if (!Vector3.tryNormalize(point(axis), unit) || !(minAngle >= -Math.PI && minAngle <= maxAngle && maxAngle <= Math.PI)) {
        throw new RangeError('铰链轴必须非零，且角度区间必须满足 -π ≤ minAngle ≤ maxAngle ≤ π。');
    }
    return {
        /** 归一化后的初始世界空间铰链轴。 */
        axis: unit,
        /** 允许的最小累计弧度。 */
        min: minAngle,
        /** 允许的最大累计弧度。 */
        max: maxAngle,
        /** 当前相对初始姿势的累计弧度，初始为 0。 */
        angle: 0
    };
}

/**
 * 校验 IK 参数并准备求解状态，处理零迭代、零链长、已到达及无约束时的解析可达性情形。
 * @param chain 关节链，支持点列表或连续 xyz 数值数组。
 * @param target 末端目标位置。
 * @param options IK 选项；容差默认 `1e-5`，最大迭代轮数默认 32，约束数组按关节索引对应。
 * @returns 包含规范化关节位置、目标、根节点、各段长度、有效容差与迭代上限、铰链约束状态及可选提前结果的准备状态；`done` 存在时求解器应直接返回该结果。
 * @throws {RangeError} 当迭代上限不是非负安全整数、容差不是有限非负数、链无效或铰链约束无效时抛出。
 */
function prepare(chain: Chain, target: Point, options: IKOptions) {
    const { tolerance = 1e-5, maxIterations = 32, constraints } = options;
    if (!Number.isSafeInteger(maxIterations) || maxIterations < 0 || !Number.isFinite(tolerance) || tolerance < 0) {
        throw new RangeError('IK 迭代上限或容差无效：迭代上限必须为非负安全整数，容差必须为有限非负数。');
    }
    const points = chainPoints(chain), goal = point(target), root = points[0];
    const lengths = points.slice(1).map((p, i) => Vector3.distance(p, points[i]));
    const total = lengths.reduce((a, b) => a + b, 0);
    const offset = Vector3.subtract(goal, root), distance = offset.length();
    const direction = Vector3.normalizeSafe(offset, Vector3.unitX);
    const initial = ikResult(points, goal, 0, tolerance);
    const limits = constraints?.map(c => c ? hinge(c) : undefined) ?? [];
    let done: IKResult | undefined;
    if (!maxIterations || !total || (initial.reached && limits.every(c => !c || (c.min <= 0 && c.max >= 0)))) done = initial;
    else if (!limits.some(Boolean)) {
        // 长度约束给出的可达区间：[最长段 - 其余段长之和, 总长]，下限至少为零。
        const longest = lengths.reduce((a, b) => Math.max(a, b), 0), longestIndex = lengths.indexOf(longest);
        if (distance >= total || distance <= 2 * longest - total) {
            for (let i = 0; i < lengths.length; i++) {
                const sign = distance >= total || i === longestIndex ? 1 : -1;
                points[i + 1] = along(points[i], direction, sign * lengths[i]);
            }
            done = ikResult(points, goal, 1, tolerance);
        } else if (points.every(p => project(Vector3.subtract(p, root), direction).length() <= 1e-10 * total)) {
            // 完全共线时两个迭代法都可能停在直线驻点；先绕垂轴弯折一个关节。
            const i = lengths.findIndex(l => l > 0) + 1;
            const q = Quaternion.createFromAxisAngle(Vector3.orthogonal(direction), Math.PI / 3);
            for (let j = i + 1; j < points.length; j++) {
                points[j] = Vector3.add(points[i], Vector3.transform(Vector3.subtract(points[j], points[i]), q));
            }
        }
    }
    return {
        /** 规范化并可能被求解器原地更新的关节位置列表。 */
        points,
        /** 规范化后的目标点。 */
        goal,
        /** 根关节位置，与 `points[0]` 为同一对象引用。 */
        root,
        /** 各相邻关节段的初始长度列表。 */
        lengths,
        /** 实际生效的末端距离容差。 */
        tolerance,
        /** 实际生效的最大迭代轮数。 */
        maxIterations,
        /** 与关节索引对应的铰链状态；未约束或未指定的关节为 `undefined`。 */
        limits,
        /** 无需迭代时预先得到的 IK 结果；仍需求解时为 `undefined`。 */
        done
    };
}

/** 双骨骼（Two Bone）、FABRIK 与 CCD 反向运动学求解器。 */
export class IK {
    /**
     * 解析两骨骼 IK，保持两段长度不变。目标过远或过近时取最近可达点；`pole` 为引导肘部的世界坐标点。
     * @param root 根关节位置。
     * @param joint 中间关节初始位置，并提供默认弯曲方向。
     * @param end 末端关节初始位置。
     * @param target 末端目标位置。
     * @param pole 可选的世界空间引导点，用于确定肘部弯曲方向；默认使用 `joint` 的初始位置。
     * @returns 含根、解析中间关节与末端位置的新 IK 结果；迭代轮数记为 1，使用 `1e-5` 的到达容差。
     * @throws {RangeError} 当任一点分量不是有限数时抛出。
     */
    static twoBone(root: Point, joint: Point, end: Point, target: Point, pole?: Point): IKResult {
        const a = point(root), b = point(joint), c = point(end), goal = point(target);
        const l1 = Vector3.distance(a, b), l2 = Vector3.distance(b, c);
        const offset = Vector3.subtract(goal, a), distance = offset.length();
        const direction = Vector3.normalizeSafe(offset, Vector3.normalizeSafe(Vector3.subtract(c, a), Vector3.unitX));
        const reach = Math.max(Math.abs(l1 - l2), Math.min(distance, l1 + l2));
        const hint = Vector3.subtract(pole ? point(pole) : b, a);
        const bend = reach === 0 ? Vector3.normalizeSafe(hint, Vector3.unitX)
            : Vector3.normalizeSafe(project(hint, direction), Vector3.orthogonal(direction), undefined, 1e-12 * hint.length());
        const x = !reach ? 0 : reach === l1 + l2 ? l1 : reach === Math.abs(l1 - l2) ? Math.sign(l1 - l2) * l1
            : (reach + (l1 - l2) * (l1 + l2) / reach) / 2;
        const height = Math.sqrt(Math.max(0, (l1 - x) * (l1 + x)));
        const solvedJoint = along(along(a, direction, x), bend, height);
        return ikResult([a, solvedJoint, along(a, direction, reach)], goal, 1, 1e-5);
    }

    /**
     * FABRIK 链式求解；固定首节点，保留每段初始长度，在每轮中执行后向定位与正向定位。
     * @param chain 关节链，支持点列表或连续 xyz 数值数组。
     * @param target 末端目标位置。
     * @param options IK 选项，不含 CCD 铰链约束；`maxIterations` 默认 32，`tolerance` 默认 `1e-5`。
     * @returns IK 结果；`positions` 为新的关节位置数组，并包含末端误差与是否在容差内到达。
     * @throws {RangeError} 当链无效、迭代上限或容差无效、或任一点分量非有限时抛出。
     */
    static fabrik(chain: Chain, target: Point, options: Omit<IKOptions, 'constraints'> = {}): IKResult {
        const { points, goal, root, lengths, tolerance, maxIterations, done } = prepare(chain, target, {
            maxIterations: options.maxIterations, tolerance: options.tolerance,
        });
        if (done) return done;
        const fallback = lengths.map((_, i) => Vector3.normalizeSafe(Vector3.subtract(points[i + 1], points[i]), Vector3.unitX));
        let iterations = 0;
        while (iterations < maxIterations) {
            iterations++;
            points[points.length - 1] = goal;
            for (let i = points.length - 2; i >= 0; i--) {
                const direction = Vector3.normalizeSafe(Vector3.subtract(points[i + 1], points[i]), fallback[i]);
                points[i] = along(points[i + 1], direction, -lengths[i]);
            }
            points[0] = root;
            for (let i = 1; i < points.length; i++) {
                const direction = Vector3.normalizeSafe(Vector3.subtract(points[i], points[i - 1]), fallback[i - 1]);
                points[i] = along(points[i - 1], direction, lengths[i - 1]);
            }
            if (Vector3.distance(points[points.length - 1], goal) <= tolerance) break;
        }
        return ikResult(points, goal, iterations, tolerance);
    }

    /**
     * CCD 迭代求解；每轮从末端向根依次旋转关节，约束按关节索引应用。
     * @param chain 关节链，支持点列表或连续 xyz 数值数组。
     * @param target 末端目标位置。
     * @param options IK 选项，可含 `maxIterations`、`tolerance` 与按关节索引指定的 `constraints`；默认最大 32 轮、容差 `1e-5`。
     * @returns IK 结果，含最终关节位置、末端误差、是否到达及实际迭代轮数。
     * @throws {RangeError} 当链无效、迭代上限或容差无效、铰链轴或角度区间无效、或任一点分量非有限时抛出。
     */
    static ccd(chain: Chain, target: Point, options: IKOptions = {}): IKResult {
        const { points, goal, limits, tolerance, maxIterations, done } = prepare(chain, target, options);
        if (done) return done;
        let iterations = 0;
        while (iterations < maxIterations) {
            iterations++;
            for (let i = points.length - 2; i >= 0; i--) {
                const pivot = points[i], limit = limits[i];
                const toEnd = Vector3.subtract(points[points.length - 1], pivot), toGoal = Vector3.subtract(goal, pivot);
                let q: Quaternion;
                if (limit) {
                    const a = project(toEnd, limit.axis), b = project(toGoal, limit.axis);
                    const delta = Math.atan2(Vector3.dot(limit.axis, Vector3.cross(a, b)), Vector3.dot(a, b));
                    const next = Math.min(limit.max, Math.max(limit.min, limit.angle + delta));
                    q = Quaternion.createFromAxisAngle(limit.axis, next - limit.angle);
                    limit.angle = next;
                } else q = Quaternion.fromToRotation(toEnd, toGoal);
                for (let j = i + 1; j < points.length; j++) {
                    points[j] = Vector3.add(pivot, Vector3.transform(Vector3.subtract(points[j], pivot), q));
                    const child = limits[j];
                    if (child) child.axis = Vector3.transform(child.axis, q);
                }
            }
            if (Vector3.distance(points[points.length - 1], goal) <= tolerance) break;
        }
        return ikResult(points, goal, iterations, tolerance);
    }

    /**
     * 提取四元数绕给定铰链轴的扭转分量，丢弃摆动并限定在约束的带符号角度区间内。
     * @param rotation 待约束的旋转；内部会先安全归一化。
     * @param constraint 铰链约束；仅保留绕轴分量，轴必须非零，角度区间默认 `[-π, π]`。
     * @returns 绕归一化约束轴旋转限幅角度后的新四元数。
     * @throws {RangeError} 当约束的轴为零或角度区间无效时抛出。
     */
    static constrainRotation(rotation: Quaternion, constraint: RotationConstraint): Quaternion {
        const { axis, min, max } = hinge(constraint), q = Quaternion.normalizeSafe(rotation);
        const p = q.x * axis.x + q.y * axis.y + q.z * axis.z;
        const sign = q.w < 0 || (q.w === 0 && p < 0) ? -1 : 1;
        const angle = Math.hypot(q.w, p) <= 1e-12 ? 0 : 2 * Math.atan2(sign * p, sign * q.w);
        return Quaternion.createFromAxisAngle(axis, Math.min(max, Math.max(min, angle)));
    }
}
