import type { NumericArray } from '../internal/batch-types.js';
import { canGPU, measureJS, runGPU, trySIMD } from './runtime.js';

// 左、右、输出每条记录的元素数。所有内核使用相同的紧密 AoS 布局。
const collisionLayout = {
    rayTriangle: [6, 9, 1], raySphere: [6, 4, 1], rayBox: [6, 6, 1], rayCapsule: [6, 7, 1],
    sphereSphere: [4, 4, 1], sphereBox: [4, 6, 1], boxBox: [6, 6, 1],
    pointTriangleDistance: [3, 9, 1], closestPointOnTriangle: [3, 9, 3]
} as const;

/** 支持的碰撞批查询名称。 */
type Query = keyof typeof collisionLayout;
/** 相交掩码缓冲区类型：每条记录一个 u32 或 u8 掩码。 */
type Mask = Uint32Array | Uint8Array;
/** 碰撞批查询结果：浮点数值数组或相交掩码数组。 */
type Result = NumericArray | Mask;
/** 在与输入 `T` 相同精度前提下使用的浮点数组类型。 */
type PrecisionOf<T extends NumericArray> = T extends Float64Array ? Float64Array : Float32Array;

/**
 * 判断查询结果是否为浮点数组。
 * @param a 待判断的碰撞查询结果。
 * @returns 若 `a` 为 `Float32Array` 或 `Float64Array` 则返回 `true`，否则返回 `false`。
 */
function floats(a: Result): a is NumericArray {
    return a instanceof Float32Array || a instanceof Float64Array;
}
/**
 * 判断两个数组的底层存储区间是否重叠，依据同一缓冲区与字节偏移范围比较。
 * @param a 第一个数值数组。
 * @param b 待比较的查询结果数组。
 * @returns 两者共享缓冲区且字节范围相交时返回 `true`。
 */
function overlaps(a: NumericArray, b: Result) {
    return a.buffer === b.buffer && a.byteOffset < b.byteOffset + b.byteLength && b.byteOffset < a.byteOffset + a.byteLength;
}
/**
 * 检查数值数组中从 `i` 开始、长度为 `width` 的记录是否全部为有限数。
 * @param a 待检查的数值数组。
 * @param i 记录起始下标。
 * @param width 记录包含的元素个数。
 * @returns 记录内所有分量均为有限数时返回 `true`。
 */
function finite(a: NumericArray, i: number, width: number) {
    for (let j = i; j < i + width; j++) if (!Number.isFinite(a[j])) return false;
    return true;
}
/**
 * 检查从下标 `i` 开始的 AABB 记录是否满足各轴下界不大于上界。
 * @param a 存放包围盒记录的数值数组。
 * @param i 包围盒记录起始下标。
 * @returns 三个轴均满足 `min ≤ max` 时返回 `true`。
 */
function validBox(a: NumericArray, i: number) {
    return a[i] <= a[i + 3] && a[i + 1] <= a[i + 4] && a[i + 2] <= a[i + 5];
}

/**
 * 以叉积求射线到球心的垂距，计算射线到球的入射距离；远处相切也无需相减两个大的平方数。
 * @param x 射线原点到球心的 x 分量。
 * @param y 射线原点到球心的 y 分量。
 * @param z 射线原点到球心的 z 分量。
 * @param dx 射线方向的 x 分量（无需归一化）。
 * @param dy 射线方向的 y 分量（无需归一化）。
 * @param dz 射线方向的 z 分量（无需归一化）。
 * @param r 球半径。
 * @returns 入射距离 `t`；原点位于球内或表面时为 0，未命中或半径为负时为 `Infinity`。
 */
function ball(x: number, y: number, z: number, dx: number, dy: number, dz: number, r: number): number {
    if (Math.hypot(x, y, z) <= r) return 0;
    const s = -(x * dx + y * dy + z * dz);
    if (s < 0 || !(dx || dy || dz)) return Infinity;
    const h = Math.hypot(y * dz - z * dy, z * dx - x * dz, x * dy - y * dx);
    return h <= r ? Math.max(0, s - Math.sqrt((r - h) * (r + h))) : Infinity;
}

/**
 * 根据查询类型计算单条射线对单个几何体的命中距离。
 * @param op 射线查询类型：`'raySphere'`、`'rayBox'`、`'rayTriangle'` 或 `'rayCapsule'`。
 * @param a 射线记录数组，每条 6 个元素 `[原点 xyz, 方向 xyz]`。
 * @param i 射线记录起始下标。
 * @param b 目标几何体记录数组。
 * @param j 目标几何体记录起始下标。
 * @returns 沿输入方向的世界距离；未命中时为 `Infinity`，起点位于实体内或表面时为 0。
 */
function cast(op: Query, a: NumericArray, i: number, b: NumericArray, j: number): number {
    const x = a[i] - b[j], y = a[i + 1] - b[j + 1], z = a[i + 2] - b[j + 2];
    let dx = a[i + 3], dy = a[i + 4], dz = a[i + 5];
    // 缩放后再归一化，避免极大/极小的方向分量导致长度溢出/下溢。
    const scale = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
    if (scale) {
        dx /= scale; dy /= scale; dz /= scale;
        const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
        dx /= length; dy /= length; dz /= length;
    }
    if (op === 'raySphere') return ball(x, y, z, dx, dy, dz, b[j + 3]);
    if (op === 'rayBox') {
        if (!validBox(b, j)) return Infinity;
        let enter = 0, exit = Infinity;
        for (let k = 0; k < 3; k++) {
            const d = k === 0 ? dx : k === 1 ? dy : dz;
            const low = b[j + k] - a[i + k], high = b[j + k + 3] - a[i + k];
            if (d === 0) {
                if (low > 0 || high < 0) return Infinity;
            } else {
                enter = Math.max(enter, (d > 0 ? low : high) / d);
                exit = Math.min(exit, (d > 0 ? high : low) / d);
                if (enter > exit) return Infinity;
            }
        }
        return enter;
    }
    const ux = b[j + 3] - b[j], uy = b[j + 4] - b[j + 1], uz = b[j + 5] - b[j + 2];
    if (op === 'rayTriangle') {
        const vx = b[j + 6] - b[j], vy = b[j + 7] - b[j + 1], vz = b[j + 8] - b[j + 2];
        const px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx;
        const det = ux * px + uy * py + uz * pz, v = x * px + y * py + z * pz;
        if (!det || (det > 0 ? v < 0 || v > det : v > 0 || v < det)) return Infinity;
        const qx = y * uz - z * uy, qy = z * ux - x * uz, qz = x * uy - y * ux;
        const w = dx * qx + dy * qy + dz * qz;
        if (det > 0 ? w < 0 || v + w > det : w > 0 || v + w < det) return Infinity;
        const t = (vx * qx + vy * qy + vz * qz) / det;
        return t >= 0 ? Math.max(t, 0) : Infinity;
    }
    // 胶囊是圆柱侧壁与两端实心球的并集。轴长为零时等价于一个球。
    const height = Math.hypot(ux, uy, uz), r = b[j + 6];
    let best = ball(x, y, z, dx, dy, dz, r);
    if (!height || best === 0 || r < 0) return best;
    best = Math.min(best, ball(a[i] - b[j + 3], a[i + 1] - b[j + 4], a[i + 2] - b[j + 5], dx, dy, dz, r));
    const nx = ux / height, ny = uy / height, nz = uz / height;
    const h = x * nx + y * ny + z * nz, rate = dx * nx + dy * ny + dz * nz;
    const rx = x - h * nx, ry = y - h * ny, rz = z - h * nz;
    if (h >= 0 && h <= height && Math.hypot(rx, ry, rz) <= r) return 0;
    const vx = dx - rate * nx, vy = dy - rate * ny, vz = dz - rate * nz;
    const speed = Math.hypot(vx, vy, vz);
    if (speed) {
        const t = ball(rx, ry, rz, vx / speed, vy / speed, vz / speed, r) / speed;
        const level = h + rate * t;
        if (level >= 0 && level <= height && t < best) best = t;
    }
    return best;
}

/**
 * 判断两条实体记录是否相交；相切计为相交。
 * @param op 掩码查询类型：`'sphereSphere'`、`'sphereBox'` 或 `'boxBox'`。
 * @param a 左侧几何体记录数组。
 * @param i 左侧记录起始下标。
 * @param b 右侧几何体记录数组。
 * @param j 右侧记录起始下标。
 * @returns 两个有效几何体相交或相切时返回 `true`。
 */
function intersects(op: Query, a: NumericArray, i: number, b: NumericArray, j: number): boolean {
    if (op === 'sphereSphere') {
        const s = a[i + 3], t = b[j + 3];
        return s >= 0 && t >= 0 && Math.hypot(a[i] - b[j], a[i + 1] - b[j + 1], a[i + 2] - b[j + 2]) <= s + t;
    }
    if (!validBox(b, j)) return false;
    if (op === 'sphereBox') {
        const x = Math.max(b[j] - a[i], 0, a[i] - b[j + 3]);
        const y = Math.max(b[j + 1] - a[i + 1], 0, a[i + 1] - b[j + 4]);
        const z = Math.max(b[j + 2] - a[i + 2], 0, a[i + 2] - b[j + 5]);
        return Math.hypot(x, y, z) <= a[i + 3];
    }
    return validBox(a, i) && a[i] <= b[j + 3] && a[i + 3] >= b[j] &&
        a[i + 1] <= b[j + 4] && a[i + 4] >= b[j + 1] && a[i + 2] <= b[j + 5] && a[i + 5] >= b[j + 2];
}

/**
 * 计算点到闭三角形的最近点或距离；面投影落在三角形外或三点共线时，改为比对三条闭线段。
 *
 * 整个循环不创建向量对象。
 * @param a 点记录数组，每条 3 个元素 `xyz`。
 * @param i 点记录起始下标。
 * @param b 三角形记录数组，每条 9 个元素（三个顶点 `xyz`）。
 * @param j 三角形记录起始下标。
 * @param out 结果写入的目标数组。
 * @param k 结果写入的起始下标。
 * @param width 输出宽度：1 表示写入距离，3 表示写入最近点 `xyz`。
 */
function closest(a: NumericArray, i: number, b: NumericArray, j: number, out: Result, k: number, width: number) {
    const px = a[i], py = a[i + 1], pz = a[i + 2];
    const x = px - b[j], y = py - b[j + 1], z = pz - b[j + 2];
    const ux = b[j + 3] - b[j], uy = b[j + 4] - b[j + 1], uz = b[j + 5] - b[j + 2];
    const vx = b[j + 6] - b[j], vy = b[j + 7] - b[j + 1], vz = b[j + 8] - b[j + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nn = nx * nx + ny * ny + nz * nz;
    const v = (y * vz - z * vy) * nx + (z * vx - x * vz) * ny + (x * vy - y * vx) * nz;
    const w = (uy * z - uz * y) * nx + (uz * x - ux * z) * ny + (ux * y - uy * x) * nz;
    let cx = 0, cy = 0, cz = 0;
    if (nn > 0 && v >= 0 && w >= 0 && v + w <= nn) {
        const t = (x * nx + y * ny + z * nz) / nn;
        cx = px - t * nx; cy = py - t * ny; cz = pz - t * nz;
    } else {
        let best = Infinity;
        for (let l = j; l < j + 9; l += 3) {
            const m = l === j + 6 ? j : l + 3;
            const dx = b[m] - b[l], dy = b[m + 1] - b[l + 1], dz = b[m + 2] - b[l + 2];
            const len2 = dx * dx + dy * dy + dz * dz;
            const s = (px - b[l]) * dx + (py - b[l + 1]) * dy + (pz - b[l + 2]) * dz;
            const t = len2 ? Math.max(0, s / len2) : 0;
            const qx = t >= 1 ? b[m] : b[l] + dx * t;
            const qy = t >= 1 ? b[m + 1] : b[l + 1] + dy * t;
            const qz = t >= 1 ? b[m + 2] : b[l + 2] + dz * t;
            const d2 = (qx - px) ** 2 + (qy - py) ** 2 + (qz - pz) ** 2;
            if (l === j || d2 < best) { best = d2; cx = qx; cy = qy; cz = qz; }
        }
    }
    if (width === 1) out[k] = Math.hypot(px - cx, py - cy, pz - cz);
    else { out[k] = cx; out[k + 1] = cy; out[k + 2] = cz; }
}

/**
 * 校验碰撞批查询的输入输出数组并整理任务参数，包含广播步长。
 * @param op 批查询运算名称。
 * @param a 左侧浮点输入数组。
 * @param b 右侧浮点输入数组，精度须与 `a` 相同。
 * @param dest 可选的输出数组；省略时按查询类型与输入精度分配。
 * @returns 包含运算名称、输入、输出、记录数、掩码标记、记录宽度与广播步长的任务对象。
 */
function prepare(op: Query, a: NumericArray, b: NumericArray, dest?: Result) {
    if (!floats(a) || !floats(b) || a.BYTES_PER_ELEMENT !== b.BYTES_PER_ELEMENT) {
        throw new TypeError('需要两个精度相同的浮点数组。');
    }
    const [aw, bw, width] = collisionLayout[op];
    const na = a.length / aw, nb = b.length / bw;
    if (!Number.isInteger(na) || !Number.isInteger(nb) || (na !== nb && na !== 1 && nb !== 1)) {
        throw new RangeError(`${op}：需要记录数一致，或提供单条记录用于广播。`);
    }
    const n = na === 1 ? nb : na;
    const mask = op === 'sphereSphere' || op === 'sphereBox' || op === 'boxBox';
    const out = dest === undefined ? (mask ? new Uint32Array(n) :
        a instanceof Float32Array ? new Float32Array(n * width) : new Float64Array(n * width)) : dest;
    if (mask ? !(out instanceof Uint32Array || out instanceof Uint8Array) : !floats(out) || out.BYTES_PER_ELEMENT !== a.BYTES_PER_ELEMENT) {
        throw new TypeError(`${op}：输出类型不兼容。`);
    }
    if (out.length !== n * width) throw new RangeError(`${op}：输出长度不匹配。`);
    return {
        /** 查询运算名称。 */
        op,
        /** 左侧输入数组。 */
        a,
        /** 右侧输入数组。 */
        b,
        /** 实际写入的输出数组。 */
        out,
        /** 批记录数量。 */
        n,
        /** 结果是否为 0/1 相交掩码。 */
        mask,
        /** 左侧每条记录的宽度。 */
        aw,
        /** 右侧每条记录的宽度。 */
        bw,
        /** 输出每条记录的宽度。 */
        width,
        /** 左侧输入步长；左侧广播时为 0。 */
        da: na === 1 ? 0 : aw,
        /** 右侧输入步长；右侧广播时为 0。 */
        db: nb === 1 ? 0 : bw
    };
}

/**
 * 使用 CPU 标量或 WASM SIMD 路径执行碰撞批查询。
 * @param job 由 `prepare` 生成的碰撞查询任务。
 * @returns 写入查询结果的输出数组，与任务中的 `out` 相同。
 */
function cpu(job: ReturnType<typeof prepare>): Result {
    const { op, a, b, out, n, mask, aw, bw, width, da, db } = job;
    if (!n) return out;
    const name = `collision.${op}`;
    if (!(out instanceof Uint8Array) &&
        trySIMD(name, n, `${name}${a.BYTES_PER_ELEMENT * 8}`, [a, b], [out], [n, da * a.BYTES_PER_ELEMENT, db * a.BYTES_PER_ELEMENT])) return out;
    return measureJS(name, n, () => {
        const d = overlaps(a, out) || overlaps(b, out) ? out.slice() : out;
        for (let k = 0, i = 0, j = 0; k < n * width; k += width, i += da, j += db) {
            if (!finite(a, i, aw) || !finite(b, j, bw)) {
                if (width === 3) d[k] = d[k + 1] = d[k + 2] = NaN;
                else d[k] = mask ? 0 : aw === 3 ? NaN : Infinity;
            } else if (mask) d[k] = +intersects(op, a, i, b, j);
            else if (aw === 3) closest(a, i, b, j, d, k, width);
            else d[k] = cast(op, a, i, b, j);
        }
        if (d !== out) out.set(d);
        return out;
    });
}

/**
 * 异步执行碰撞批查询：输入满足 f32 且非 `Uint8Array` 输出并具备 GPU 条件时优先使用 WebGPU，否则回退 CPU 路径。
 * @param op 批查询运算名称。
 * @param a 左侧浮点输入数组。
 * @param b 右侧浮点输入数组，精度须与 `a` 相同。
 * @param dest 可选的输出数组；省略时自动分配。
 * @returns 解析为写入查询结果的输出数组的 Promise。
 */
async function asyncQuery(op: Query, a: NumericArray, b: NumericArray, dest?: Result): Promise<Result> {
    const params = prepare(op, a, b, dest), { n, out, da, db } = params;
    const name = `collision.${op}`;
    if (n && a instanceof Float32Array && !(out instanceof Uint8Array) && canGPU(name, n)) {
        const { createCollisionGPU } = await import('./collision-gpu.js');
        if (await runGPU(name, n, [a, b], out, (rec, [left, right], result) =>
            createCollisionGPU(rec)[op](left, right, result, n, !da ? 'left' : !db ? 'right' : 'none'))) return out;
    }
    return cpu(params);
}

/**
 * 生成同步数值型碰撞查询函数：两侧等长时逐对计算，否则将单条记录广播到另一侧。
 * @param op 数值型碰撞查询名称。
 * @returns 接收 `(a, b, out?)` 的泛型查询函数，返回与输入同精度的浮点输出数组。
 */
function numeric(op: Query) {
    return <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) =>
        cpu(prepare(op, a, b, out)) as PrecisionOf<T>;
}
/**
 * 生成异步数值型碰撞查询函数，优先尝试 WebGPU 路径。
 * @param op 数值型碰撞查询名称。
 * @returns 接收 `(a, b, out?)` 的泛型异步查询函数，返回解析为同精度浮点输出数组的 Promise。
 */
function numericAsync(op: Query) {
    return <T extends NumericArray>(a: T, b: PrecisionOf<T>, out?: PrecisionOf<T>) =>
        asyncQuery(op, a, b, out) as Promise<PrecisionOf<T>>;
}
/**
 * 生成同步掩码型碰撞查询函数，返回相交掩码数组。
 * @param op 掩码型碰撞查询名称。
 * @returns 接收 `(a, b, out?)` 的泛型查询函数，默认输出 `Uint32Array` 的 0/1 掩码。
 */
function mask(op: Query) {
    return <T extends NumericArray, M extends Mask = Uint32Array>(a: T, b: PrecisionOf<T>, out?: M) =>
        cpu(prepare(op, a, b, out)) as M;
}
/**
 * 生成异步掩码型碰撞查询函数，优先尝试 WebGPU 路径。
 * @param op 掩码型碰撞查询名称。
 * @returns 接收 `(a, b, out?)` 的泛型异步查询函数，返回解析为掩码数组的 Promise。
 */
function maskAsync(op: Query) {
    return <T extends NumericArray, M extends Mask = Uint32Array>(a: T, b: PrecisionOf<T>, out?: M) =>
        asyncQuery(op, a, b, out) as Promise<M>;
}

/**
 * 紧密 AoS 批查询：(左输入, 右输入, 可选输出)，同精度 Float32Array 或 Float64Array。
 * 两侧等长时逐对查询，否则单条记录自动广播到另一侧。返回写入的输出，可与输入重叠。
 * 射线为 [原点 xyz, 方向 xyz]，方向无需归一化；三角形为三个 xyz，球为 [中心 xyz, 半径]，
 * 盒为 [min xyz, max xyz]，胶囊为 [a xyz, b xyz, 半径]。射线输出世界距离，未命中为 +Infinity；
 * 实体内部或表面起射返回 0（含零方向）。相交含切触，默认 Uint32Array 的 0/1，亦可传 Uint8Array。
 * 非有限输入、负半径、倒置盒视为未命中；无效点或三角形的距离/最近点写 NaN。
 * Async 版本优先使用 WebGPU（仅 f32 且非 Uint8 输出），否则沿用同步路径。异步完成前勿修改数组。
 */
export class CollisionBatch {
    /**
     * 双面三角形，射线平行或三角形退化时未命中。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 写入每条射线世界距离的输出数组，未命中为 `Infinity`。
     */
    static readonly rayTriangle = numeric('rayTriangle');
    /**
     * 射线到球的入射距离。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 写入每条射线世界距离的输出数组，未命中为 `Infinity`。
     */
    static readonly raySphere = numeric('raySphere');
    /**
     * 射线到轴对齐盒的入射距离。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 写入每条射线世界距离的输出数组，未命中或包围盒倒置为 `Infinity`。
     */
    static readonly rayBox = numeric('rayBox');
    /**
     * 射线到胶囊的入射距离，两端重合时按球检测。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧胶囊数组，每条 `[a xyz, b xyz, 半径]`（7 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 写入每条射线世界距离的输出数组，未命中为 `Infinity`。
     */
    static readonly rayCapsule = numeric('rayCapsule');
    /**
     * 两个闭球的相交掩码。
     * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 每条记录一个 0/1 相交掩码的输出数组，相切计为相交。
     */
    static readonly sphereSphere = mask('sphereSphere');
    /**
     * 球与轴对齐盒的相交掩码。
     * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 每条记录一个 0/1 相交掩码的输出数组，相切计为相交。
     */
    static readonly sphereBox = mask('sphereBox');
    /**
     * 两个轴对齐盒的相交掩码。
     * @param a 左侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 每条记录一个 0/1 相交掩码的输出数组，相切计为相交。
     */
    static readonly boxBox = mask('boxBox');
    /**
     * 点 `xyz` 到闭三角形的欧氏距离。
     * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 写入每条点距离的输出数组；无效点或三角形输出 `NaN`。
     */
    static readonly pointTriangleDistance = numeric('pointTriangleDistance');
    /**
     * 点 `xyz` 在闭三角形上的最近点 `xyz`；支持三点共线、重合。
     * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同，每条占 3 个元素；省略时自动分配。
     * @returns 写入每条最近点 `xyz` 的输出数组；无效点或三角形输出 `NaN`。
     */
    static readonly closestPointOnTriangle = numeric('closestPointOnTriangle');
    /**
     * 异步版 {@link rayTriangle}，优先尝试 WebGPU 路径。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
     */
    static readonly rayTriangleAsync = numericAsync('rayTriangle');
    /**
     * 异步版 {@link raySphere}，优先尝试 WebGPU 路径。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
     */
    static readonly raySphereAsync = numericAsync('raySphere');
    /**
     * 异步版 {@link rayBox}，优先尝试 WebGPU 路径。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
     */
    static readonly rayBoxAsync = numericAsync('rayBox');
    /**
     * 异步版 {@link rayCapsule}，优先尝试 WebGPU 路径。
     * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧胶囊数组，每条 `[a xyz, b xyz, 半径]`（7 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
     */
    static readonly rayCapsuleAsync = numericAsync('rayCapsule');
    /**
     * 异步版 {@link sphereSphere}，优先尝试 WebGPU 路径。
     * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 解析为每条记录一个 0/1 相交掩码的输出数组的 Promise。
     */
    static readonly sphereSphereAsync = maskAsync('sphereSphere');
    /**
     * 异步版 {@link sphereBox}，优先尝试 WebGPU 路径。
     * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 解析为每条记录一个 0/1 相交掩码的输出数组的 Promise。
     */
    static readonly sphereBoxAsync = maskAsync('sphereBox');
    /**
     * 异步版 {@link boxBox}，优先尝试 WebGPU 路径。
     * @param a 左侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
     * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
     * @returns 解析为每条记录一个 0/1 相交掩码的输出数组的 Promise。
     */
    static readonly boxBoxAsync = maskAsync('boxBox');
    /**
     * 异步版 {@link pointTriangleDistance}，优先尝试 WebGPU 路径。
     * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
     * @returns 解析为写入每条点距离的输出数组的 Promise；无效点或三角形输出 `NaN`。
     */
    static readonly pointTriangleDistanceAsync = numericAsync('pointTriangleDistance');
    /**
     * 异步版 {@link closestPointOnTriangle}，优先尝试 WebGPU 路径。
     * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
     * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
     * @param out 可选的输出数组，精度与 `a` 相同，每条占 3 个元素；省略时自动分配。
     * @returns 解析为写入每条最近点 `xyz` 的输出数组的 Promise；无效点或三角形输出 `NaN`。
     */
    static readonly closestPointOnTriangleAsync = numericAsync('closestPointOnTriangle');
}
