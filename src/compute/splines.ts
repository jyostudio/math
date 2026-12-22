import { Vector2 } from '../vector2.js';
import { Vector3 } from '../vector3.js';
import { canSIMD, measureJS, trySIMD } from './runtime.js';

/** 样条编译选项。 */
export interface SplineCompileOptions {
    /** 归一化参数上的弧长表区间数，默认 512；须为 1 至 1048576 的整数，各分段至少分配一个区间。 */
    arcLengthSamples?: number;
}

/** 样条运算使用的二维或三维向量。 */
type Point = Vector2 | Vector3;
/** 三维坐标元组 `[x, y, z]`。 */
type XYZ = [number, number, number];
/** 单精度或双精度浮点数组。 */
type Floats = Float32Array | Float64Array;
/** 批量查询的输入参数或距离数组。 */
type Parameters = Floats | readonly number[];
/** 编译快照支持的查询操作类型。 */
type Operation = 'evaluate' | 'tangent' | 'normal' | 'curvature' | 'sampleByDistance';
/** 待编译的单个多项式区间描述。 */
interface Source {
    /** 区间在整条曲线上的起始归一化参数。 */
    start: number;
    /** 区间在整条曲线上的结束归一化参数。 */
    end: number;
    /** 当前区间的多项式次数。 */
    degree: number;
    /**
     * 计算区间局部参数处的指定阶导数。
     * @param u 区间内归一化参数，范围为 [0, 1]。
     * @param order 导数阶数；0 为位置，1 为速度，更高阶依次递增。
     * @returns 当前参数处的 `[x, y, z]` 导数向量。
     */
    at(u: number, order: number): XYZ;
}

/** 自定义曲线段返回的最小向量结构。 */
interface DelegatedPoint {
    /** 横坐标。 */
    readonly x: number;
    /** 纵坐标。 */
    readonly y: number;
    /** 竖坐标；二维曲线可省略。 */
    readonly z?: number;
}

/**
 * 编译快照委托给自定义 SplineCurve 段的求值接口。
 * 与公开 SplineCurve 的求值子集结构兼容，不复制其内部状态。
 */
interface CustomCurve {
    /** 取归一化参数处的点。 */
    evaluate(t: number): DelegatedPoint;
    /** 取归一化参数处的单位切向量。 */
    tangent(t: number): DelegatedPoint;
    /** 取归一化参数处的单位法向量。 */
    normal(t: number): DelegatedPoint;
    /** 取归一化参数处的曲率。 */
    curvature(t: number): number;
    /** 取曲线总弧长。 */
    length(): number;
    /** 取起点至指定参数的弧长。 */
    arcLength(t: number): number;
    /** 沿累计距离取点。 */
    sampleByDistance(distance: number): DelegatedPoint;
}

/** 路径展平时自定义段的编译输入：覆盖全局归一化参数区间并委托原始曲线。 */
interface CustomInput {
    /** 区间在整条曲线上的起始归一化参数。 */
    readonly start: number;
    /** 区间在整条曲线上的结束归一化参数。 */
    readonly end: number;
    /** 被委托的自定义曲线段。 */
    readonly curve: CustomCurve;
}

/** 编译输入：内置多项式源区间或自定义段委托。 */
type CompiledInput = Source | CustomInput;

/**
 * 将单个源区间的局部多项式展开为升幂、交错的 xyz 系数。
 * 每个局部多项式按升幂存储交错的 xyz 系数。端点另存，避免 Horner 相消将驻点变成非零切线。
 * @param s 源区间描述。
 * @param origin 展开点参数，0 表示从区间起点展开，1 表示从区间终点展开。
 * @param sign 参数变换符号，反向展开时用于链式缩放系数。
 * @returns 长度为 `(degree + 1) * 3` 的系数数组；系数非有限时抛出 `RangeError`。
 */
function polynomial(s: Source, origin: number, sign: number) {
    const c = new Float64Array((s.degree + 1) * 3);
    let scale = 1;
    for (let i = 0; i <= s.degree; i++) {
        if (i) scale *= sign / i;
        const d = s.at(origin, i);
        for (let k = 0; k < 3; k++) c[3 * i + k] = d[k] * scale;
    }
    if (!c.every(Number.isFinite)) throw new RangeError('样条多项式系数必须有限');
    return c;
}

/** 编译快照中的单个非零参数区间，保存多项式系数、端点缓存和分段弧长表。 */
class Piece {
    /** 区间在整条曲线上的起始归一化参数。 */
    readonly start: number;
    /** 区间在整条曲线上的结束归一化参数。 */
    readonly end: number;
    /** 从区间起点展开的升幂交错 xyz 系数数组。 */
    readonly c: Float64Array;
    /** 高次区间从区间终点反向展开的系数数组，仅次数大于 3 时存在。 */
    readonly reverse?: Float64Array;
    /** 区间终点位置缓存，避免 Horner 相消影响驻点附近的精度。 */
    readonly endpoint: XYZ;
    /** 区间终点一阶导数缓存，避免驻点切线因相消而变为非零值。 */
    readonly velocity: XYZ;
    /** 当前区间的累计弧长查表数组，首项为 0，后续项对应均匀局部参数。 */
    readonly lut: Float64Array;
    /** 当前区间起点在整条曲线上的累计弧长。 */
    readonly offset: number;
    /** 当前区间终点在整条曲线上的累计弧长。 */
    readonly limit: number;

    /**
     * 编译单个多项式区间，生成多项式系数、端点缓存与分段弧长表。
     * @param s 源区间描述。
     * @param samples 当前区间的弧长表分段数，决定 `lut` 的长度。
     * @param offset 当前区间起点在整条曲线上的累计弧长。
     */
    constructor(s: Source, samples: number, offset: number) {
        this.start = s.start;
        this.end = s.end;
        this.c = polynomial(s, 0, 1);
        // 高次 B 样条在离展开点较远时易发生相消，按最近端点选取展开。
        if (s.degree > 3) this.reverse = polynomial(s, 1, -1);
        this.endpoint = s.at(1, 0);
        this.velocity = s.at(1, 1);
        this.offset = offset;
        const lut = this.lut = new Float64Array(samples + 1);
        for (let i = 1; i <= samples; i++) {
            const a = (i - 1) / samples, b = i / samples;
            lut[i] = lut[i - 1] + this.integrate(a, b, this.gauss(a, b), 14);
        }
        this.limit = offset + lut[samples];
        if (!Number.isFinite(this.limit)) throw new RangeError('样条弧长必须有限');
    }

    /**
     * 计算区间局部参数处指定阶导数在某一坐标轴上的分量。
     * @param u 区间内归一化参数，范围为 [0, 1]。
     * @param order 导数阶数；0 为位置，1 为一阶导数，2 为二阶导数。
     * @param axis 坐标轴索引，0、1、2 分别对应 x、y、z。
     * @returns 对应阶数与坐标轴上的数值分量。
     */
    value(u: number, order: number, axis: number): number {
        if (u === 1 && order < 2) return (order ? this.velocity : this.endpoint)[axis];
        const backwards = this.reverse && u > 0.5;
        const c = backwards ? this.reverse! : this.c;
        if (backwards) u = 1 - u;
        let v = 0;
        for (let j = c.length / 3 - 1; j >= order; --j) {
            const k = order === 0 ? 1 : order === 1 ? j : j * (j - 1);
            v = v * u + k * c[3 * j + axis];
        }
        return backwards && order === 1 ? -v : v;
    }

    /**
     * 计算区间局部参数处的速率（速度向量的欧氏模长）。
     * @param u 区间内归一化参数。
     * @returns 速度向量的模长；驻点处为 0。
     */
    private speed(u: number) {
        return Math.hypot(this.value(u, 1, 0), this.value(u, 1, 1), this.value(u, 1, 2));
    }

    /**
     * 用三点 Gauss-Legendre 公式估算区间上的弧长增量。
     * 编译时自适应细分，运行时只在命中的表格内校正。
     * @param a 局部积分下限。
     * @param b 局部积分上限。
     * @returns 区间 `[a, b]` 上速率的近似积分。
     */
    private gauss(a: number, b: number) {
        const m = (a + b) * 0.5, d = (b - a) * 0.3872983346207417;
        return (b - a) / 18 * (5 * (this.speed(m - d) + this.speed(m + d)) + 8 * this.speed(m));
    }

    /**
     * 自适应细分积分区间，直到相邻两层的估计足够接近。
     * @param a 局部积分下限。
     * @param b 局部积分上限。
     * @param whole 当前区间的一次 Gauss 求积估计。
     * @param depth 剩余最大细分深度。
     * @returns 区间 `[a, b]` 上的细化弧长估计。
     */
    private integrate(a: number, b: number, whole: number, depth: number): number {
        if (!Number.isFinite(whole)) throw new RangeError('样条速度必须有限');
        const m = (a + b) * 0.5, left = this.gauss(a, m), right = this.gauss(m, b);
        const sum = left + right;
        if (depth === 0 || (Math.abs(sum - whole) <= 1e-10 * sum &&
            this.value(a, 1, 0) * this.value(b, 1, 0) + this.value(a, 1, 1) * this.value(b, 1, 1) +
            this.value(a, 1, 2) * this.value(b, 1, 2) >= 0)) return sum;
        return this.integrate(a, m, left, depth - 1) + this.integrate(m, b, right, depth - 1);
    }

    /**
     * 估算从局部参数 `a` 到 `u` 的弧长增量。
     * @param a 区间起点的局部参数。
     * @param u 区间终点的局部参数。
     * @returns 从 `a` 到 `u` 的近似弧长增量。
     */
    private partial(a: number, u: number) {
        if (u === a) return 0;
        const estimate = this.gauss(a, u);
        // 表格过稀时单次求积可能跨过折返，改用与建表一致的细分规则。
        return this.lut.length <= 32 ? this.integrate(a, u, estimate, 14) : estimate;
    }

    /**
     * 查询区间局部参数处相对于整条曲线起点的累计弧长。
     * @param u 区间内归一化参数；大于等于 1 时返回区间终点累计弧长。
     * @returns 从整条曲线起点到 `u` 的累计弧长。
     */
    arc(u: number) {
        const n = this.lut.length - 1;
        if (u >= 1) return this.limit;
        const i = Math.floor(n * u);
        return this.offset + this.lut[i] + this.partial(i / n, u);
    }

    /**
     * 在区间内按目标总弧长反求局部归一化参数。
     * @param distance 从整条曲线起点量起的累计弧长。
     * @returns 对应的区间局部参数；不超过区间起点时返回 0，达到或超过区间终点时返回 1。
     */
    byDistance(distance: number) {
        if (distance <= this.offset) return 0;
        if (distance >= this.limit) return 1;
        const d = distance - this.offset, lut = this.lut, n = lut.length - 1;
        let l = 0, r = n;
        while (r - l > 1) {
            const m = (l + r) >>> 1;
            if (lut[m] < d) l = m;
            else r = m;
        }
        if (d === lut[r]) return r / n;
        const a = l / n, b = r / n;
        let u = (l + (d - lut[l]) / (lut[r] - lut[l])) / n;
        // 线性查表后用局部 Newton 修正；驻点附近限制在表格内并允许二分。
        let lo = a, hi = b;
        for (let i = 0; i < 24; i++) {
            const error = lut[l] + this.partial(a, u) - d;
            if (Math.abs(error) <= 1e-12 * lut[n]) break;
            if (error < 0) lo = u;
            else hi = u;
            const next = u - error / this.speed(u);
            u = next > lo && next < hi ? next : (lo + hi) * 0.5;
        }
        return u;
    }
}

/**
 * 编译快照中的自定义曲线段区间：保留全局参数区间，并把求值、导数、弧长与距离查询委托给原始 SplineCurve。
 * 自定义段不参与 SIMD 打包，批量查询时按元素走 CPU 委托路径。
 */
class CustomPiece {
    /** 区间在整条曲线上的起始归一化参数。 */
    readonly start: number;
    /** 区间在整条曲线上的结束归一化参数。 */
    readonly end: number;
    /** 被委托的自定义曲线段。 */
    readonly curve: CustomCurve;
    /** 区间起点在整条曲线上的累计弧长。 */
    readonly offset: number;
    /** 区间总弧长，编译时从自定义段读取并固化。 */
    readonly length: number;
    /** 区间终点在整条曲线上的累计弧长。 */
    readonly limit: number;

    /**
     * 包装一个自定义段输入并校验其区间与总弧长。
     * @param input 自定义段编译输入。
     * @param offset 区间起点在整条曲线上的累计弧长。
     */
    constructor(input: CustomInput, offset: number) {
        if (!Number.isFinite(input.start) || !Number.isFinite(input.end) || !(input.end > input.start))
            throw new RangeError('样条区间无效');
        const length = input.curve.length();
        if (!Number.isFinite(length) || length < 0) throw new RangeError('样条弧长必须有限');
        this.start = input.start;
        this.end = input.end;
        this.curve = input.curve;
        this.offset = offset;
        this.length = length;
        this.limit = offset + length;
        if (!Number.isFinite(this.limit)) throw new RangeError('样条弧长必须有限');
    }
}

/** 编译快照中的参数区间：内置多项式 Piece 或自定义段委托 CustomPiece。 */
type Part = Piece | CustomPiece;

/** 单个编译快照的内部状态：区间列表，以及全部为内置多项式时的 SIMD 打包源。 */
interface CompiledState {
    /** 按参数顺序排列的参数区间（内置 Piece 或自定义 CustomPiece）。 */
    readonly parts: Part[];
    /** 全部区间均为内置多项式时为对应 Piece 数组，否则为 undefined（禁用 SIMD）。 */
    readonly polynomial?: Piece[];
}

/**
 * 各编译快照对应的内部区间列表。
 * 状态不随公开对象暴露，防止批量调用者修改快照的系数或弧长表。
 */
const states = new WeakMap<CompiledSpline, CompiledState>();
/**
 * 各编译快照按需构建的 SIMD 打包表。
 * SIMD 表按每段 20 个 f64 排列：区间、4 组 xyz、终点位置及终点导数。只在真正使用时打包一次。
 */
const packed = new WeakMap<CompiledSpline, Float64Array>();
/**
 * 构建或读取适用于 SIMD 批量查询的紧凑曲线表。
 * @param curve 已编译的样条快照，用作弱映射缓存的键。
 * @param parts 快照的内部多项式区间列表。
 * @returns 每段 20 个 `f64` 的打包数组；存在次数高于 3 的区间时返回 `undefined`。
 */
function simdTable(curve: CompiledSpline, parts: Piece[]) {
    let table = packed.get(curve);
    if (table) return table;
    if (parts.some(p => p.c.length > 12 || p.reverse)) return undefined;
    table = new Float64Array(parts.length * 20);
    for (let i = 0; i < parts.length; i++) {
        const p = parts[i], k = 20 * i;
        table[k] = p.start;
        table[k + 1] = p.end;
        table.set(p.c, k + 2);
        table.set(p.endpoint, k + 14);
        table.set(p.velocity, k + 17);
    }
    packed.set(curve, table);
    return table;
}
/**
 * 在排序后的区间列表中二分查找目标参数或弧长所属的区间。
 * @param parts 按参数顺序排列的内部多项式区间列表，必须非空。
 * @param x 归一化参数或累计弧长。
 * @param distance 为 `true` 时按累计弧长 `limit` 查找，否则按参数终点 `end` 查找。
 * @returns 命中的多项式区间；越界值归入首段或末段。
 */
function locate(parts: Part[], x: number, distance: boolean) {
    let lo = 0, hi = parts.length - 1;
    while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (distance ? x <= parts[mid].limit : x < parts[mid].end) hi = mid;
        else lo = mid + 1;
    }
    return parts[lo];
}

/**
 * 在已编译区间上执行单次查询，并将结果写入输出数组。
 * @param parts 内部多项式区间列表。
 * @param dim 曲线维度，2 或 3。
 * @param op 查询操作类型。
 * @param x 归一化参数；当 `op` 为 `sampleByDistance` 时为累计弧长。为 NaN 时抛出 `RangeError`。
 * @param out 接收结果的浮点输出数组，会被原地写入；曲率占 1 个元素，其余操作占 `dim` 个元素。
 * @param i 输出写入的起始索引。
 */
function sample(parts: Part[], dim: number, op: Operation, x: number, out: Floats, i: number) {
    if (Number.isNaN(x)) throw new RangeError('参数或距离不能为 NaN');
    const distance = op === 'sampleByDistance';
    const p = locate(parts, x, distance);
    if (p instanceof CustomPiece) {
        if (distance) {
            const local = x - p.offset;
            const v = local <= 0 ? p.curve.evaluate(0)
                : local > p.length ? p.curve.evaluate(1) : p.curve.sampleByDistance(local);
            out[i] = v.x; out[i + 1] = v.y;
            if (dim === 3) out[i + 2] = v.z ?? 0;
            return;
        }
        const u = Math.max(0, Math.min(1, (x - p.start) / (p.end - p.start)));
        if (op === 'curvature') {
            out[i] = p.curve.curvature(u);
            return;
        }
        const v = op === 'evaluate' ? p.curve.evaluate(u)
            : op === 'tangent' ? p.curve.tangent(u) : p.curve.normal(u);
        out[i] = v.x; out[i + 1] = v.y;
        if (dim === 3) out[i + 2] = v.z ?? 0;
        return;
    }
    const u = distance ? (x > p.limit ? 1 : p.byDistance(x)) : Math.max(0, Math.min(1, (x - p.start) / (p.end - p.start)));
    if (distance || op === 'evaluate') {
        for (let j = 0; j < dim; j++) out[i + j] = p.value(u, 0, j);
        return;
    }
    let a = p.value(u, 1, 0), b = p.value(u, 1, 1), c = p.value(u, 1, 2);
    const speed = Math.hypot(a, b, c);
    if (!speed) {
        out.fill(0, i, i + (op === 'curvature' ? 1 : dim));
        return;
    }
    a /= speed; b /= speed; c /= speed;
    if (op === 'normal' && dim === 2) {
        out[i] = -b; out[i + 1] = a;
        return;
    }
    if (op !== 'tangent') {
        const ax = p.value(u, 2, 0), ay = p.value(u, 2, 1), az = p.value(u, 2, 2);
        if (op === 'curvature') {
            out[i] = Math.hypot(b * az - c * ay, c * ax - a * az, a * ay - b * ax) / speed / speed;
            return;
        }
        const dot = a * ax + b * ay + c * az;
        let nx = ax - dot * a, ny = ay - dot * b, nz = az - dot * c;
        let length = Math.hypot(nx, ny, nz);
        if (length <= 1e-12 * Math.hypot(ax, ay, az)) {
            if (Math.abs(a) < 0.8) { nx = 0; ny = c; nz = -b; }
            else { nx = -c; ny = 0; nz = a; }
            length = Math.hypot(nx, ny, nz);
        }
        a = nx / length; b = ny / length; c = nz / length;
    }
    out[i] = a; out[i + 1] = b;
    if (dim === 3) out[i + 2] = c;
}

/**
 * 固定的二维或三维样条快照。通过 curve.compile() 或 SplinePath.compile() 创建；修改内置曲线后须重新编译。
 * 内置样条被展开为多项式与弧长表；路径中的自定义 SplineCurve 段按全局参数区间委托原对象求值，不复制其内部状态。
 */
export class CompiledSpline<P extends Point = Point> {
    /** 曲线维度：二维为 2，三维为 3。 */
    readonly dimension: 2 | 3;
    /** 编译时请求的归一化参数弧长表区间数，默认 512。 */
    readonly arcLengthSamples: number;
    /** 编译快照包含的非零参数区间数量；每个自定义段计为一个区间。 */
    readonly segmentCount: number;
    /** 整条曲线的预计算总弧长，不计不连续区间之间的空隙。 */
    readonly totalLength: number;

    /**
     * 由内置样条提供的归一化区间与局部导数，或路径展平后的自定义段委托构造编译快照。
     * @internal
     * @param zero 与曲线同维度的零向量，用于判定曲线维度。
     * @param spans 按参数顺序提供非零参数区间（多项式源或自定义段委托）的可迭代对象；构造时会立即遍历一次，不会留存。
     * @param options 弧长表编译选项；默认使用 512 个采样区间。
     */
    constructor(zero: P, spans: Iterable<CompiledInput>, options: SplineCompileOptions = {}) {
        const samples = this.arcLengthSamples = options.arcLengthSamples ?? 512;
        if (!Number.isSafeInteger(samples) || samples < 1 || samples > 1048576)
            throw new RangeError('arcLengthSamples 必须为 1 至 1048576 的整数');
        this.dimension = 'z' in zero ? 3 : 2;
        const parts: Part[] = [];
        const polynomial: Piece[] = [];
        let offset = 0;
        for (const s of spans) {
            if (!(s.end > s.start)) throw new RangeError('样条区间无效');
            if ('curve' in s) {
                const custom = new CustomPiece(s, offset);
                parts.push(custom);
                offset = custom.limit;
            } else {
                const piece = new Piece(s, Math.max(1, Math.round(samples * (s.end - s.start))), offset);
                parts.push(piece);
                polynomial.push(piece);
                offset = piece.limit;
            }
        }
        if (!parts.length) throw new RangeError('空样条');
        states.set(this, { parts, polynomial: polynomial.length === parts.length ? polynomial : undefined });
        this.segmentCount = parts.length;
        this.totalLength = offset;
        Object.freeze(this);
    }

    /**
     * 执行单次查询并将结果包装为对应维度的向量。
     * @param op 查询操作类型。
     * @param x 归一化参数或累计弧长，取决于 `op`。
     * @returns 查询得到的二维或三维向量。
     */
    private vector(op: Operation, x: number): P {
        const out = new Float64Array(this.dimension);
        sample(states.get(this)!.parts, this.dimension, op, x, out, 0);
        return (this.dimension === 3 ? new Vector3(out[0], out[1], out[2]) : new Vector2(out[0], out[1])) as P;
    }
    /**
     * 按归一化参数取点。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 参数对应的曲线点。
     */
    evaluate(t: number): P { return this.vector('evaluate', t); }
    /**
     * 取归一化参数处的单位切向量，驻点处返回零向量。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 单位切向量；驻点为零向量。
     */
    tangent(t: number): P { return this.vector('tangent', t); }
    /**
     * 取归一化参数处的法向量：二维为左法线，三维为主法线。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 单位法向量；驻点为零向量。
     */
    normal(t: number): P { return this.vector('normal', t); }
    /**
     * 取归一化参数处的非负曲率。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 曲率大小；驻点处约定为零。
     */
    curvature(t: number): number {
        const out = new Float64Array(1);
        sample(states.get(this)!.parts, this.dimension, 'curvature', t, out, 0);
        return out[0];
    }
    /**
     * 获取编译时预计算的总弧长。
     * @returns 整条曲线的总弧长。
     */
    length(): number { return this.totalLength; }
    /**
     * 查表并计算从起点到参数 `t` 的累计弧长。
     * @param t 归一化终点参数，默认为 1；非正值取 0，大于等于 1 时返回总弧长，NaN 抛出 `RangeError`。
     * @returns 从起点到 `t` 的弧长。
     */
    arcLength(t = 1): number {
        if (Number.isNaN(t)) throw new RangeError('参数不能为 NaN');
        if (t <= 0) return 0;
        if (t >= 1) return this.totalLength;
        const p = locate(states.get(this)!.parts, t, false);
        const u = (t - p.start) / (p.end - p.start);
        return p instanceof CustomPiece ? p.offset + p.curve.arcLength(u) : p.arc(u);
    }
    /**
     * 按累计距离查表取点，越界时取对应端点。
     * @param distance 距起点的目标累计弧长；非正值返回起点，超过总长返回终点，NaN 抛出 `RangeError`。
     * @returns 对应累计距离处的曲线点。
     */
    sampleByDistance(distance: number): P { return this.vector('sampleByDistance', distance); }
}

/**
 * 校验批量输入并在连续归一化参数或累计距离上分发批量查询。
 * @param op 查询操作类型。
 * @param curve 已编译的样条快照。
 * @param input 一维参数或距离数组，每个元素须为数字且不能为 NaN。
 * @param target 可选的输出浮点数组；省略时按输入数组类型分配新数组。
 * @returns 写入查询结果的浮点数组，可能为复用的 `target`。
 */
function batch(op: Operation, curve: CompiledSpline, input: Parameters, target?: Floats): Floats {
    const state = states.get(curve);
    if (!state) throw new TypeError('请传入 curve.compile() 返回的快照');
    const parts = state.parts;
    const n = input.length, dim = curve.dimension;
    const size = n * (op === 'curvature' ? 1 : dim);
    const out = target ?? (input instanceof Float32Array ? new Float32Array(size) : new Float64Array(size));
    if (!(out instanceof Float32Array || out instanceof Float64Array)) throw new TypeError('输出必须是浮点数组');
    if (out.length !== size) throw new RangeError('样条批量输出长度不匹配');
    for (let i = 0; i < n; i++) if (typeof input[i] !== 'number' || Number.isNaN(input[i])) throw new RangeError('参数或距离无效');
    if (!n) return out;
    const key = 'spline.' + op;
    if (state.polynomial && (op === 'evaluate' || op === 'tangent' || (op === 'normal' && dim === 2)) &&
        (input instanceof Float32Array || input instanceof Float64Array) && canSIMD(key, n)) {
        const table = simdTable(curve, state.polynomial);
        if (table && trySIMD(key, n, 'splineEval', [input, table], [out],
            [n, dim, input.BYTES_PER_ELEMENT, out.BYTES_PER_ELEMENT, state.polynomial.length,
                op === 'evaluate' ? 0 : op === 'tangent' ? 1 : 2])) return out;
    }
    return measureJS(key, n, () => {
        const values = ArrayBuffer.isView(input) && input.buffer === out.buffer ? input.slice() : input;
        const stride = op === 'curvature' ? 1 : dim;
        for (let j = 0; j < n; j++) sample(parts, dim, op, values[j], out, j * stride);
        return out;
    });
}

/**
 * 连续批量查询。输入为一维参数/距离；输出为交错 xy、xyz 或每点一个曲率。
 * 未指定输出时，Float32Array 输入返回 Float32Array，其他输入返回 Float64Array。允许重叠视图。
 * 只有 CPU/SIMD 路径：内置多项式样条在满足调度条件时使用 SIMD，其余情况与含自定义 `SplineCurve` 段的快照走 CPU。
 */
export class SplineBatch {
    /**
     * 按归一化参数批量求值，每个参数输出一个二维或三维点。
     * @param curve 已编译的样条快照。
     * @param ts 归一化参数序列，元素不能为 NaN；输出按 `xy` 或 `xyz` 交错排列。
     * @param out 可选的输出浮点数组；省略时自动分配，传入时长度须为 `ts.length * curve.dimension`。
     * @returns 包含交错点坐标的浮点数组。
     */
    static evaluate(curve: CompiledSpline, ts: Parameters, out?: Floats) { return batch('evaluate', curve, ts, out); }
    /**
     * 批量计算单位切向量，驻点处输出零向量。
     * @param curve 已编译的样条快照。
     * @param ts 归一化参数序列，元素不能为 NaN；输出按 `xy` 或 `xyz` 交错排列。
     * @param out 可选的输出浮点数组；省略时自动分配，传入时长度须为 `ts.length * curve.dimension`。
     * @returns 包含交错单位切向量的浮点数组。
     */
    static tangent(curve: CompiledSpline, ts: Parameters, out?: Floats) { return batch('tangent', curve, ts, out); }
    /**
     * 批量计算法向量：二维输出左法线，三维输出主法线。
     * @param curve 已编译的样条快照。
     * @param ts 归一化参数序列，元素不能为 NaN；输出按 `xy` 或 `xyz` 交错排列。
     * @param out 可选的输出浮点数组；省略时自动分配，传入时长度须为 `ts.length * curve.dimension`。
     * @returns 包含交错单位法向量的浮点数组。
     */
    static normal(curve: CompiledSpline, ts: Parameters, out?: Floats) { return batch('normal', curve, ts, out); }
    /**
     * 批量计算非负曲率，每个参数输出一个曲率值。
     * @param curve 已编译的样条快照。
     * @param ts 归一化参数序列，元素不能为 NaN。
     * @param out 可选的输出浮点数组；省略时自动分配，传入时长度须为 `ts.length`。
     * @returns 每个参数对应一个曲率值的浮点数组。
     */
    static curvature(curve: CompiledSpline, ts: Parameters, out?: Floats) { return batch('curvature', curve, ts, out); }
    /**
     * 按实际累计距离批量查表取点，越界距离取对应端点。
     * @param curve 已编译的样条快照。
     * @param distances 累计弧长序列，元素不能为 NaN；输出按 `xy` 或 `xyz` 交错排列。
     * @param out 可选的输出浮点数组；省略时自动分配，传入时长度须为 `distances.length * curve.dimension`。
     * @returns 包含交错点坐标的浮点数组。
     */
    static sampleByDistance(curve: CompiledSpline, distances: Parameters, out?: Floats) {
        return batch('sampleByDistance', curve, distances, out);
    }
}
