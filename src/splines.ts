import { Vector2 } from './vector2.js';
import { Vector3 } from './vector3.js';
import { CompiledSpline, type SplineCompileOptions } from './compute/splines.js';

export { CompiledSpline, SplineBatch, type SplineCompileOptions } from './compute/splines.js';

/** 参数范围为 [0, 1]；距离和弧长均使用控制点的坐标单位。 */
export interface SplineCurve<P> {
    /**
     * 取曲线上的点。
     * @param t 归一化曲线参数，范围为 [0, 1]。
     * @returns 参数对应的曲线点。
     */
    evaluate(t: number): P;
    /**
     * 取曲线上的单位切向量。
     * @param t 归一化曲线参数，范围为 [0, 1]。
     * @returns 单位切向量；驻点处返回零向量。
     */
    tangent(t: number): P;
    /**
     * 取曲线上的单位法向量。
     * @param t 归一化曲线参数，范围为 [0, 1]。
     * @returns 二维为左法线，三维为主法线；驻点处返回零向量。
     */
    normal(t: number): P;
    /**
     * 取曲线上的曲率。
     * @param t 归一化曲线参数，范围为 [0, 1]。
     * @returns 非负曲率，驻点处约定为零。
     */
    curvature(t: number): number;
    /**
     * 获取曲线总弧长。
     * @returns 总弧长，单位与控制点坐标一致。
     */
    length(): number;
    /**
     * 计算起点至指定参数的弧长。
     * @param t 归一化终点参数，范围为 [0, 1]。
     * @returns 起点至 `t` 的弧长。
     */
    arcLength(t: number): number;
    /**
     * 沿弧长取曲线上的点。
     * @param distance 距起点的目标弧长。
     * @returns 对应距离处的曲线点；超出范围时取相应端点。
     */
    sampleByDistance(distance: number): P;
    /**
     * 查找距离查询点最近的曲线点（数值近似）。
     * @param point 查询点。
     * @returns 曲线上离查询点最近的点。
     */
    closestPoint(point: P): P;
    /**
     * 查找最近点的归一化参数（数值近似）。
     * @param point 查询点。
     * @returns 最近点对应的归一化曲线参数。
     */
    closestParameter(point: P): number;
}

/** 样条运算使用的二维或三维向量。 */
type Point = Vector2 | Vector3;
/** 三维坐标元组 `[x, y, z]`；二维点以 z = 0 参与运算。 */
type XYZ = [number, number, number];
/**
 * 将二维或三维向量转换为统一的三维坐标元组。
 * @param v 待转换的二维或三维向量。
 * @returns `[x, y, z]` 坐标；二维向量的 z 分量记为 0。
 */
const xyz = (v: Point): XYZ => [v.x, v.y, 'z' in v ? v.z : 0];
/**
 * 计算两个三维坐标之差并施加缩放系数。
 * @param a 被减向量。
 * @param b 减向量。
 * @param s 差值缩放系数，默认为 1。
 * @returns `(a - b) * s` 的三维坐标。
 */
const sub = (a: XYZ, b: XYZ, s = 1): XYZ => [(a[0] - b[0]) * s, (a[1] - b[1]) * s, (a[2] - b[2]) * s];
/**
 * 计算两个三维坐标的点积。
 * @param a 第一个三维坐标。
 * @param b 第二个三维坐标。
 * @returns 两向量的点积。
 */
const dot = (a: XYZ, b: XYZ) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/**
 * 计算三维坐标向量的欧氏模长。
 * @param a 待求模长的三维坐标。
 * @returns 向量的欧氏模长。
 */
const norm = (a: XYZ) => Math.hypot(...a);
/**
 * 将三维坐标向量归一化为单位向量。
 * @param a 待归一化的三维坐标。
 * @returns 单位向量；零向量或模长为零时返回零向量。
 */
const unit = (a: XYZ): XYZ => {
    const s = norm(a);
    return s ? [a[0] / s, a[1] / s, a[2] / s] : [0, 0, 0];
};
/**
 * 将归一化参数夹取到 [0, 1]，并拒绝 NaN。
 * @param t 待夹取的归一化参数。
 * @returns 夹取到 [0, 1] 后的参数。
 */
function clamp(t: number) {
    if (Number.isNaN(t)) throw new RangeError('参数不能为 NaN');
    return Math.max(0, Math.min(1, t));
}

/**
 * 非零节点区间内的局部多项式段描述。
 * 每个非零节点区间单独求导、积分，避免在折角或重复节点两侧混用导数。
 */
interface Span {
    /** 区间在整条曲线上的起始归一化参数。 */
    start: number;
    /** 区间在整条曲线上的结束归一化参数。 */
    end: number;
    /** 当前多项式段的次数。 */
    degree: number;
    /**
     * 计算段内参数处的指定阶导数。
     * @param u 段内归一化参数，范围为 [0, 1]。
     * @param order 导数阶数；0 为位置，1 为速度，更高阶依次递增。
     * @returns 当前参数处的 `[x, y, z]` 导数向量。
     */
    at(u: number, order: number): XYZ;
}

/**
 * 路径编译时一次展平所有非零节点区间，保留各层路径等分参数的语义。
 * 内置样条产出多项式区间；自定义 SplineCurve 段产出委托区间，由编译快照按其公开求值接口调用。
 */
const source = Symbol('polynomial spans');

/** 自定义段展平后的编译输入：覆盖路径等分后的全局参数区间并委托原始曲线段。 */
interface CustomSpan<P extends Point> {
    /** 区间在整条路径上的起始归一化参数。 */
    readonly start: number;
    /** 区间在整条路径上的结束归一化参数。 */
    readonly end: number;
    /** 被委托的自定义曲线段。 */
    readonly curve: SplineCurve<P>;
}

/** 路径展平产出的单个编译区间：内置多项式段或自定义段委托。 */
type CompiledSpan<P extends Point> = Span | CustomSpan<P>;

/**
 * 计算样条区间从起点到局部参数 `end` 的弧长。
 * 使用自适应五点 Gauss-Legendre 求积；不在区间端点取值。
 * @param span 待积分的多项式段。
 * @param end 段内归一化积分上限，范围为 [0, 1]。
 * @returns 从段起点到 `end` 的弧长。
 */
function integrate(span: Span, end: number): number {
    if (!end) return 0;
    /**
     * 计算段内参数处的速率（一阶导数向量的模长）。
     * @param u 段内归一化参数。
     * @returns 速率；驻点处为 0。
     */
    const speed = (u: number) => norm(span.at(u, 1));
    /**
     * 用五点 Gauss-Legendre 公式估算区间上的弧长。
     * @param a 局部积分下限。
     * @param b 局部积分上限。
     * @returns 区间 `[a, b]` 上速率的近似积分。
     */
    function gauss(a: number, b: number): number {
        const m = (a + b) / 2,
            h = (b - a) / 2;
        /**
         * 计算一对对称高斯节点处的速率之和。
         * @param x 高斯节点相对区间中点的归一化偏移。
         * @returns 两个对称节点处的速率之和。
         */
        const pair = (x: number) => speed(m - h * x) + speed(m + h * x);
        return (
            h *
            (0.5688888888888889 * speed(m) +
                0.4786286704993665 * pair(0.5384693101056831) +
                0.2369268850561891 * pair(0.906179845938664))
        );
    }
    /**
     * 自适应细分积分区间，直到上下两层 Gauss 估计足够接近。
     * @param a 局部积分下限。
     * @param b 局部积分上限。
     * @param whole 当前区间的一次五点求积估计。
     * @param depth 剩余最大细分深度。
     * @returns 区间 `[a, b]` 上的细化弧长估计。
     */
    function refine(a: number, b: number, whole: number, depth: number): number {
        const m = (a + b) / 2,
            l = gauss(a, m),
            r = gauss(m, b);
        // 高斯节点不含端点，靠近端点的折返可能被两层求积同时漏掉。
        if (depth === 0 || (Math.abs(l + r - whole) <= 1e-9 * (l + r) && dot(span.at(a, 1), span.at(b, 1)) >= 0))
            return l + r;
        return refine(a, m, l, depth - 1) + refine(m, b, r, depth - 1);
    }
    return refine(0, end, gauss(0, end), 18);
}

/**
 * 在单个多项式段上寻找离目标点最近的参数。
 * 对距离平方求导，逐段夹逼由负变正的根；另比较两端，保留较早的等距解。
 * @param span 待搜索的多项式段。
 * @param target 目标点的三维坐标。
 * @returns 包含近似最小距离及对应全局归一化参数的对象。
 */
function project(span: Span, target: XYZ) {
    /**
     * 计算段内参数处曲线点相对目标点的偏移向量。
     * @param u 段内归一化参数。
     * @returns 从目标点指向曲线点的三维向量。
     */
    const delta = (u: number) => sub(span.at(u, 0), target);
    /**
     * 计算距离平方导数的一半。
     * @param u 段内归一化参数。
     * @returns 距离平方导数的一半，等于偏移向量与速度向量的点积。
     */
    const slope = (u: number) => dot(delta(u), span.at(u, 1));
    let best = 0,
        distance = norm(delta(0));
    /**
     * 若候选参数更接近目标点，则更新当前最优结果。
     * @param u 候选的段内参数。
     */
    function visit(u: number) {
        const d = norm(delta(u));
        if (d < distance) {
            distance = d;
            best = u;
        }
    }
    const steps = 16 * span.degree;
    let prev = slope(0);
    for (let i = 1; i <= steps; i++) {
        const next = slope(i / steps);
        if (prev < 0 && next >= 0) {
            let a = (i - 1) / steps,
                b = i / steps;
            for (let j = 0; j < 45; j++) {
                const m = (a + b) / 2;
                if (slope(m) < 0) a = m;
                else b = m;
            }
            visit(b);
        }
        prev = next;
    }
    visit(1);
    return {
        /** 当前段内找到的近似最小距离。 */
        distance,
        /** 最小距离对应的全局归一化参数。 */
        t: span.start + (span.end - span.start) * best
    };
}

/** 样条曲线的公共抽象基类，统一处理参数夹取、数值积分与最近点查询。 */
abstract class Curve<P extends Point> implements SplineCurve<P> {
    /**
     * 将三维坐标转换为对应维度的公开向量类型。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 第三坐标，供三维实现使用。
     * @returns 指定维度的向量实例。
     */
    protected abstract vector(x: number, y: number, z: number): P;
    /**
     * 返回当前控制点对应的局部多项式段迭代器。
     * 只在一次查询中复用局部控制多边形，不跨调用缓存可变控制点或路径的弧长。
     * @returns 按参数递增顺序生成多项式段。
     */
    protected abstract spans(): Iterable<Span>;

    /**
     * 供路径展平逻辑读取内部多项式段。
     * @returns 当前曲线生成的多项式段迭代器。
     */
    [source]() {
        return this.spans();
    }

    /**
     * 固定当前控制点、切向量及节点，生成可重复批量查询的独立快照。
     * @param options 弧长表的编译选项；省略时使用默认采样数。
     * @returns 包含多项式系数和弧长表的独立编译快照。
     */
    compile(options?: SplineCompileOptions): CompiledSpline<P> {
        return new CompiledSpline(this.vector(0, 0, 0), this.spans(), options);
    }

    /**
     * 查询归一化参数处的指定阶导数，并将参数夹取到 [0, 1]。
     * @param t 归一化曲线参数。
     * @param order 导数阶数；0 为位置，1 为速度，2 及以上为高阶导数。
     * @returns 对应阶数的 `[x, y, z]` 向量；无可用区间时返回零向量。
     */
    private at(t: number, order: number): XYZ {
        t = clamp(t);
        for (const s of this.spans()) {
            if (t < s.end || s.end === 1) return s.at((t - s.start) / (s.end - s.start), order);
        }
        return [0, 0, 0];
    }

    /**
     * 取点，超出 [0, 1] 时取相应端点。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 参数对应的曲线点。
     */
    evaluate(t: number): P {
        return this.vector(...this.at(t, 0));
    }
    /**
     * 取单位切向量；内部节点取右侧导数，驻点处返回零向量。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 单位切向量；驻点为零向量。
     */
    tangent(t: number): P {
        return this.vector(...unit(this.at(t, 1)));
    }
    /**
     * 取单位法向量：二维为左法线，三维为主法线；退化时选择稳定的正交方向。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 单位法向量；驻点为零向量。
     */
    normal(t: number): P {
        const d = unit(this.at(t, 1));
        if (!norm(d)) return this.vector(0, 0, 0);
        if (!('z' in this.vector(0, 0, 0))) return this.vector(-d[1], d[0], 0);
        const a = this.at(t, 2);
        const projection = dot(a, d);
        let n = sub(a, [d[0] * projection, d[1] * projection, d[2] * projection]);
        if (norm(n) <= 1e-12 * norm(a)) {
            n = Math.abs(d[0]) < 0.8 ? [0, d[2], -d[1]] : [-d[2], 0, d[0]];
        }
        return this.vector(...unit(n));
    }
    /**
     * 取曲率大小 |v × a| / |v|³，驻点处约定为零。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 非负曲率。
     */
    curvature(t: number): number {
        const v = this.at(t, 1),
            speed = norm(v);
        if (!speed) return 0;
        const [x, y, z] = unit(v),
            [a, b, c] = this.at(t, 2);
        return Math.hypot(y * c - z * b, z * a - x * c, x * b - y * a) / speed / speed;
    }
    /**
     * 获取曲线总弧长。
     * @returns 从起点到终点的总弧长。
     */
    length(): number {
        return this.arcLength(1);
    }
    /**
     * 计算从起点到 `t` 的弧长，逐段自适应积分。
     * @param t 归一化终点参数，默认为 1，内部夹取到 [0, 1]。
     * @returns 从起点到 `t` 的弧长。
     */
    arcLength(t = 1): number {
        t = clamp(t);
        let sum = 0;
        for (const s of this.spans()) {
            if (t <= s.start) break;
            sum += integrate(s, Math.min(1, (t - s.start) / (s.end - s.start)));
            if (t <= s.end) break;
        }
        return sum;
    }
    /**
     * 按距离定位所在区间，再二分反求局部参数。
     * @param distance 距起点的目标弧长；非正值返回起点，超出总长返回终点，NaN 抛出 `RangeError`。
     * @returns 对应距离处的曲线点。
     */
    sampleByDistance(distance: number): P {
        if (Number.isNaN(distance)) throw new RangeError('距离不能为 NaN');
        if (distance <= 0) return this.evaluate(0);
        for (const s of this.spans()) {
            const length = integrate(s, 1);
            if (distance > length) {
                distance -= length;
                continue;
            }
            if (distance === length) return this.vector(...s.at(1, 0));
            let a = 0,
                b = 1;
            for (let i = 0; i < 40; i++) {
                const m = (a + b) / 2;
                if (integrate(s, m) < distance) a = m;
                else b = m;
            }
            return this.vector(...s.at((a + b) / 2, 0));
        }
        return this.evaluate(1);
    }
    /**
     * 比较各段最近点的参数；极接近的多个驻点可能落在同一搜索格内。
     * @param point 查询点。
     * @returns 最近点对应的归一化曲线参数。
     */
    closestParameter(point: P): number {
        const target = xyz(point);
        let best = 0,
            distance = Infinity;
        for (const s of this.spans()) {
            const p = project(s, target);
            if (p.distance < distance) {
                distance = p.distance;
                best = p.t;
            }
        }
        return best;
    }
    /**
     * 返回最近参数所对应的曲线点。
     * @param point 查询点。
     * @returns 曲线上离 `point` 最近的点。
     */
    closestPoint(point: P): P {
        return this.evaluate(this.closestParameter(point));
    }
}

/**
 * 用端点位置与局部切向量构造一段三次多项式。
 * Bézier、Hermite 和 Catmull-Rom 均以端点位置和局部切向量表示三次多项式。
 * @param start 区间在整条曲线上的起始归一化参数。
 * @param end 区间在整条曲线上的结束归一化参数。
 * @param p 区间起点位置。
 * @param q 区间终点位置。
 * @param m 起点对局部参数的切向量。
 * @param n 终点对局部参数的切向量。
 * @returns 三次多项式段描述。
 */
function cubic(start: number, end: number, p: XYZ, q: XYZ, m: XYZ, n: XYZ): Span {
    return {
        start,
        end,
        degree: 3,
        /**
         * 计算三次多项式在段内参数处的指定阶导数。
         * @param t 段内归一化参数，范围为 [0, 1]。
         * @param order 导数阶数；0 为位置，1 为切向量，2、3 为高阶导数。
         * @returns 对应的三维导数向量；端点处一阶导数直接使用缓存的端点速度。
         */
        at(t, order) {
            if (order < 2 && (t === 0 || t === 1)) return order ? (t ? n : m) : t ? q : p;
            /**
             * 计算指定坐标轴上的位置或导数分量。
             * @param i 坐标轴索引，0 表示 x，1 表示 y，2 表示 z。
             * @returns 当前参数 `t` 与阶数 `order` 下该轴的分量。
             */
            function value(i: number) {
                const d = q[i] - p[i],
                    a = m[i] + n[i] - 2 * d,
                    b = 3 * d - 2 * m[i] - n[i];
                if (order === 2) return 6 * a * t + 2 * b;
                if (order === 3) return 6 * a;
                if (order === 1) return (3 * a * t + 2 * b) * t + m[i];
                return ((a * t + b) * t + m[i]) * t + p[i];
            }
            return [value(0), value(1), value(2)];
        }
    };
}

/** 三次 Bézier 曲线的抽象基类。 */
abstract class Bezier<P extends Point> extends Curve<P> {
    /** 四个控制点的只读列表，顺序为起点、两个内部点、终点。 */
    readonly points: readonly P[];
    /**
     * 创建三次 Bézier 曲线。
     * @param args 四个控制点，或包含恰好四个控制点的只读数组；仅传入一个数组时会直接作为 `points` 属性保存。
     */
    constructor(...args: [P, P, P, P] | [readonly P[]]) {
        super();
        this.points = args.length === 1 ? args[0] : args;
        if (this.points.length !== 4) throw new RangeError('三次 Bézier 需要四个控制点');
    }
    /**
     * 获取第一个控制点。
     * @returns 曲线起点 `p0`。
     */
    get p0() {
        return this.points[0];
    }
    /**
     * 获取第二个控制点。
     * @returns 第一个内部控制点 `p1`。
     */
    get p1() {
        return this.points[1];
    }
    /**
     * 获取第三个控制点。
     * @returns 第二个内部控制点 `p2`。
     */
    get p2() {
        return this.points[2];
    }
    /**
     * 获取第四个控制点。
     * @returns 曲线终点 `p3`。
     */
    get p3() {
        return this.points[3];
    }
    /**
     * 将四个 Bézier 控制点转换为单段三次多项式。
     * @returns 包含唯一一段 `[0, 1]` 三次多项式的迭代器。
     */
    protected *spans(): Iterable<Span> {
        const a = xyz(this.p0),
            b = xyz(this.p1),
            c = xyz(this.p2),
            d = xyz(this.p3);
        yield cubic(0, 1, a, d, sub(b, a, 3), sub(d, c, 3));
    }
}

/** 二次 Bézier 曲线的抽象基类。 */
abstract class QuadraticBezier<P extends Point> extends Curve<P> {
    /** 三个控制点的只读列表，顺序为起点、控制点、终点。 */
    readonly points: readonly P[];
    /**
     * 创建二次 Bézier 曲线。
     * @param args 三个控制点，或包含恰好三个控制点的只读数组；仅传入一个数组时会直接作为 `points` 属性保存。
     */
    constructor(...args: [P, P, P] | [readonly P[]]) {
        super();
        this.points = args.length === 1 ? args[0] : args;
        if (this.points.length !== 3) throw new RangeError('二次 Bézier 需要三个控制点');
    }
    /**
     * 获取第一个控制点。
     * @returns 曲线起点 `p0`。
     */
    get p0() {
        return this.points[0];
    }
    /**
     * 获取第二个控制点。
     * @returns 内部控制点 `p1`。
     */
    get p1() {
        return this.points[1];
    }
    /**
     * 获取第三个控制点。
     * @returns 曲线终点 `p2`。
     */
    get p2() {
        return this.points[2];
    }
    /**
     * 将二次 Bézier 控制点转换为等价的三次多项式段。
     * @returns 包含唯一一段 `[0, 1]` 多项式段的迭代器。
     */
    protected *spans(): Iterable<Span> {
        const a = xyz(this.p0),
            b = xyz(this.p1),
            c = xyz(this.p2);
        yield cubic(0, 1, a, c, sub(b, a, 2), sub(c, b, 2));
    }
}

/** 支持开放与闭合模式的 Catmull-Rom 样条抽象基类。 */
abstract class CatmullRom<P extends Point> extends Curve<P> {
    /**
     * 创建 Catmull-Rom 样条。
     * 默认开放，端点复制；tension 为相邻点差向量的系数，标准值 0.5。
     * @param points 控制点列表；调用方后续修改该数组会影响求值和编译结果。
     * @param closed 是否将首尾控制点闭合，默认 `false`。
     * @param tension 相邻点差向量的缩放系数，标准值 `0.5`。
     */
    constructor(
        /** 控制点列表；按当前顺序参与曲线构造。 */
        public readonly points: readonly P[],
        /** 是否将首尾控制点闭合，默认 `false`。 */
        public closed = false,
        /** 相邻点差向量的缩放系数，标准值为 `0.5`。 */
        public tension = 0.5
    ) {
        super();
        if (!points.length) throw new RangeError('至少需要一个控制点');
    }
    /**
     * 按开放或闭合规则展开各控制点区间，并应用张力系数。
     * @returns 按参数递增顺序生成局部三次多项式段。
     */
    protected *spans(): Iterable<Span> {
        const n = this.points.length,
            count = this.closed ? n : Math.max(1, n - 1);
        /**
         * 读取指定索引处的控制点坐标，并处理越界或闭合环绕。
         * @param i 控制点索引；开放模式越界时夹取到端点，闭合模式按点数取模。
         * @returns 对应控制点的三维坐标。
         */
        const get = (i: number) => xyz(this.points[this.closed ? (i + n) % n : Math.min(n - 1, Math.max(0, i))]);
        for (let i = 0; i < count; i++) {
            const a = get(i),
                b = get(i + 1);
            yield cubic(
                i / count,
                (i + 1) / count,
                a,
                b,
                sub(b, get(i - 1), this.tension),
                sub(get(i + 2), a, this.tension)
            );
        }
    }
}

/** 分段三次 Hermite 样条的抽象基类，使用端点位置与局部切向量构造多项式。 */
abstract class Hermite<P extends Point> extends Curve<P> {
    /** 各段端点的位置列表。 */
    readonly points: readonly P[];
    /** 各端点处相对于局部参数的切向量列表，与 `points` 一一对应。 */
    readonly tangents: readonly P[];
    /**
     * 使用位置数组与对应的切向量数组创建分段 Hermite 样条；每个位置对应一个相对于局部参数的切向量。
     * @param points 非空的端点位置列表；传入数组会直接作为 `points` 属性保存。
     * @param tangents 与 `points` 等长的切向量列表；传入数组会直接作为 `tangents` 属性保存。
     */
    constructor(points: readonly P[], tangents: readonly P[]);
    /**
     * 使用单段四个参数创建 Hermite 样条，参数顺序与 `Vector2.hermite`、`Vector3.hermite` 一致。
     * @param p0 段起点位置。
     * @param tangent0 起点处相对于局部参数的切向量。
     * @param p1 段终点位置。
     * @param tangent1 终点处相对于局部参数的切向量。
     */
    constructor(p0: P, tangent0: P, p1: P, tangent1: P);
    /**
     * 根据重载形式创建分段或单段 Hermite 样条。
     * @param args 两参数重载接收位置数组和切向量数组；四参数重载依次接收起点、起点切线、终点、终点切线。
     */
    constructor(...args: [readonly P[], readonly P[]] | [P, P, P, P]) {
        super();
        this.points = args.length === 2 ? args[0] : [args[0], args[2]];
        this.tangents = args.length === 2 ? args[1] : [args[1], args[3]];
        if (!this.points.length || this.points.length !== this.tangents.length)
            throw new RangeError('位置和切线数组必须非空且等长');
    }
    /**
     * 将相邻位置与两端切向量展开为三次多项式段；单点输入退化为零导数段。
     * @returns 按参数递增顺序生成局部三次多项式段。
     */
    protected *spans(): Iterable<Span> {
        const count = this.points.length - 1;
        if (!count) {
            const p = xyz(this.points[0]);
            yield cubic(0, 1, p, p, [0, 0, 0], [0, 0, 0]);
        }
        for (let i = 0; i < count; i++) {
            yield cubic(
                i / count,
                (i + 1) / count,
                xyz(this.points[i]),
                xyz(this.points[i + 1]),
                xyz(this.tangents[i]),
                xyz(this.tangents[i + 1])
            );
        }
    }
}

/** B 样条曲线的抽象基类，支持默认夹持均匀节点与自定义节点向量。 */
abstract class BSpline<P extends Point> extends Curve<P> {
    /** 归一化后的非递减节点向量，长度为 `points.length + degree + 1`。 */
    readonly knots: readonly number[];
    /**
     * 创建 B 样条曲线。
     * 默认使用夹持均匀节点；自定义节点需非递减、内部重数不超过次数。
     * @param points 控制点列表，至少包含一个点；传入数组会直接作为 `points` 属性保存。
     * @param degree 曲线次数，默认取不超过 3 且不超过点数减 1 的最大允许值。
     * @param knots 可选的自定义节点向量；省略时生成 `[0, 1]` 上的夹持均匀节点，传入数组会直接作为 `knots` 属性保存。
     */
    constructor(
        /** 控制点列表。 */
        public readonly points: readonly P[],
        /** 曲线次数，默认取 `Math.min(3, points.length - 1)`。 */
        public readonly degree = Math.min(3, points.length - 1),
        /** 可选的自定义节点向量；省略时使用默认夹持均匀节点。 */
        knots?: readonly number[]
    ) {
        super();
        const n = points.length;
        if (!n || !Number.isInteger(degree) || degree < (n === 1 ? 0 : 1) || degree >= n)
            throw new RangeError('B 样条次数与控制点数量不匹配');
        this.knots = knots ?? Array.from({ length: n + degree + 1 }, (_, i) => clamp((i - degree) / (n - degree)));
        const k = this.knots;
        if (
            k.length !== n + degree + 1 ||
            !(k[n] > k[degree]) ||
            k.some(
                (v, i) =>
                    !Number.isFinite(v) ||
                    v < k[i - 1] ||
                    (i < n && i >= degree && v === k[i - degree] && v > k[degree] && v < k[n])
            )
        ) {
            throw new RangeError('B 样条节点向量无效');
        }
    }
    /**
     * 逐非零节点区间生成局部多项式段，并在段内通过 de Boor 递推求值。
     * @returns 按参数递增顺序生成各非零节点区间的多项式段。
     */
    protected *spans(): Iterable<Span> {
        const p = this.degree,
            k = this.knots,
            n = this.points.length,
            range = k[n] - k[p];
        for (let i = p; i < n; i++) {
            const width = k[i + 1] - k[i];
            if (!width) continue;
            // 逐阶差分得到该区间的一、二阶导数控制点；乘区间宽度以换算到局部参数。
            const levels = [this.points.slice(i - p, i + 1).map(xyz)];
            yield {
                start: (k[i] - k[p]) / range,
                end: (k[i + 1] - k[p]) / range,
                degree: Math.max(1, p),
                /**
                 * 计算当前节点区间内指定阶数的局部导数。
                 * @param u 段内归一化参数，范围为 [0, 1]。
                 * @param order 导数阶数；超过曲线次数时返回零向量。
                 * @returns 当前参数处的 `[x, y, z]` 导数向量。
                 */
                at(u, order) {
                    if (order > p) return [0, 0, 0];
                    // 仅快照展开高次多项式时才需要二阶以上的局部导数。
                    while (levels.length <= order) {
                        const r = levels.length, prev = levels[r - 1];
                        levels.push(prev.slice(1).map((v, j) =>
                            sub(v, prev[j], ((p + 1 - r) * width) / (k[i + j + 1] - k[i - p + j + r]))));
                    }
                    const d = levels[order].slice(),
                        degree = p - order;
                    // de Boor 递推。差值形式避免大坐标平移影响局部比例。
                    for (let r = 1; r <= degree; r++) {
                        for (let j = degree; j >= r; j--) {
                            const lo = k[i - degree + j],
                                hi = k[i + j + 1 - r];
                            const w = (k[i] - lo + u * width) / (hi - lo),
                                a = d[j - 1],
                                b = d[j];
                            d[j] =
                                w === 1
                                    ? b
                                    : [a[0] + w * (b[0] - a[0]), a[1] + w * (b[1] - a[1]), a[2] + w * (b[2] - a[2])];
                        }
                    }
                    return d[degree];
                }
            };
        }
    }
}

/** 由多段样条曲线首尾拼接而成的路径抽象基类。 */
abstract class Path<P extends Point> implements SplineCurve<P> {
    /**
     * 创建路径。
     * 依次连接首尾相接的曲线段；各段参数等分 [0,1]，不自动补线。
     * @param segments 有序的曲线段列表；默认为空数组，传入数组会直接作为 `segments` 属性保存，空路径求值返回零向量。
     */
    constructor(
        /** 按连接顺序保存的曲线段列表，可由 `add` 原地追加。 */
        public readonly segments: SplineCurve<P>[] = []
    ) {}
    /**
     * 返回该维度的零向量，用于空路径或缺失结果。
     * @returns 分量全为零的向量。
     */
    protected abstract zero(): P;
    /**
     * 递归展平所有内置样条子段，并按路径层级重新分配归一化参数区间；自定义 SplineCurve 段按同样区间委托。
     * @param parents 当前递归路径上的祖先集合，用于检测循环引用；默认新建空集合，递归期间会临时加入并移出当前路径。
     * @returns 按参数递增顺序生成展平后的多项式段或自定义段委托。
     */
    *[source](parents = new Set<Path<P>>()): Iterable<CompiledSpan<P>> {
        if (parents.has(this)) throw new RangeError('路径不能循环引用');
        parents.add(this);
        const count = this.segments.length;
        if (!count) {
            const zero: XYZ = [0, 0, 0];
            yield cubic(0, 1, zero, zero, zero, zero);
        }
        for (let i = 0; i < count; i++) {
            const segment = this.segments[i];
            if (segment instanceof Curve || segment instanceof Path) {
                for (const s of segment[source](parents)) {
                    yield { ...s, start: (i + s.start) / count, end: (i + s.end) / count };
                }
            } else {
                // 自定义段只依赖公开 SplineCurve 接口：按路径等分区间委托原对象，不尝试展开其内部多项式。
                yield { start: i / count, end: (i + 1) / count, curve: segment };
            }
        }
        parents.delete(this);
    }
    /**
     * 编译路径为独立快照。内置样条被展平为多项式段并建立弧长表；自定义 SplineCurve 段按公开接口委托求值，
     * 因此其内部状态变化会反映到快照中，且含自定义段的快照不参与 SIMD 批量内核。弧长表不包含不连续段之间的空隙。
     * @param options 弧长表的编译选项；省略时使用默认采样数；自定义段仍按其自身弧长实现查询。
     * @returns 包含内置多项式段、自定义段委托和弧长表的独立编译快照。
     */
    compile(options?: SplineCompileOptions): CompiledSpline<P> {
        return new CompiledSpline(this.zero(), this[source](), options);
    }
    /**
     * 追加一段曲线，返回路径本身。任意 `SplineCurve` 均可加入；`compile()` 会展平内置样条，
     * 对自定义段按其公开求值接口委托，不再抛出“仅支持内置样条”的错误。
     * @param segment 追加到末尾的曲线段，按该段的参数区间参与后续查询。
     * @returns 当前路径实例，便于链式调用。
     */
    add(segment: SplineCurve<P>): this {
        this.segments.push(segment);
        return this;
    }
    /**
     * 将全局归一化参数映射到所在子段及其段内参数。
     * @param t 全局归一化参数，内部夹取到 [0, 1]；NaN 抛出 `RangeError`。
     * @returns 包含子段索引、子段引用及段内参数的对象。
     */
    private locate(t: number) {
        const x = clamp(t) * this.segments.length,
            i = Math.min(Math.floor(x), this.segments.length - 1);
        return {
            /** 命中的子段索引；空路径时为 `-1`。 */
            i,
            /** 命中的子段；空路径时为 `undefined`。 */
            segment: this.segments[i],
            /** 子段内的归一化参数；空路径时为 `1`。 */
            u: x - i
        };
    }
    /**
     * 按段等分参数取点；空路径返回零向量。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 对应子段上的点；空路径返回零向量。
     */
    evaluate(t: number): P {
        const { segment, u } = this.locate(t);
        return segment?.evaluate(u) ?? this.zero();
    }
    /**
     * 取路径的单位切向量；拼接点处使用后一段的切向量，空路径返回零向量。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 所在段的单位切向量；空路径返回零向量。
     */
    tangent(t: number): P {
        const { segment, u } = this.locate(t);
        return segment?.tangent(u) ?? this.zero();
    }
    /**
     * 取所在段的单位法向量。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 所在段的单位法向量；空路径返回零向量。
     */
    normal(t: number): P {
        const { segment, u } = this.locate(t);
        return segment?.normal(u) ?? this.zero();
    }
    /**
     * 取所在段的曲率。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 所在段的非负曲率；空路径返回 0。
     */
    curvature(t: number): number {
        const { segment, u } = this.locate(t);
        return segment?.curvature(u) ?? 0;
    }
    /**
     * 获取路径总弧长，不计段间空隙。
     * @returns 所有子段弧长之和。
     */
    length(): number {
        return this.segments.reduce((sum, segment) => sum + segment.length(), 0);
    }
    /**
     * 计算从路径起点到参数 `t` 的累计弧长。
     * @param t 全局归一化终点参数，默认为 1，内部夹取到 [0, 1]。
     * @returns 前面各段全长与当前段部分弧长之和，不计段间空隙。
     */
    arcLength(t = 1): number {
        const { i, segment, u } = this.locate(t);
        let sum = 0;
        for (let j = 0; j < i; j++) sum += this.segments[j].length();
        return sum + (segment?.arcLength(u) ?? 0);
    }
    /**
     * 按实际弧长定位曲线点，跳过零长段。
     * @param distance 距路径起点的目标弧长；非正值返回起点，超出总长返回终点，NaN 抛出 `RangeError`。
     * @returns 对应累计距离处的曲线点。
     */
    sampleByDistance(distance: number): P {
        if (Number.isNaN(distance)) throw new RangeError('距离不能为 NaN');
        if (distance <= 0) return this.evaluate(0);
        for (const segment of this.segments) {
            const length = segment.length();
            if (distance <= length) return segment.sampleByDistance(distance);
            distance -= length;
        }
        return this.evaluate(1);
    }
    /**
     * 遍历全部子段，查找离查询点最近的位置及全局参数。
     * @param point 查询点。
     * @returns 包含最近点全局参数与最近点坐标的对象；空路径返回参数 0 和零向量。
     */
    private nearest(point: P) {
        let distance = Infinity,
            t = 0,
            result = this.zero();
        const target = xyz(point);
        this.segments.forEach((segment, i) => {
            const u = segment.closestParameter(point),
                p = segment.evaluate(u),
                d = norm(sub(xyz(p), target));
            if (d < distance) {
                distance = d;
                t = (i + u) / this.segments.length;
                result = p;
            }
        });
        return {
            /** 最近点在整条路径上的归一化参数。 */
            t,
            /** 最近点的坐标。 */
            result
        };
    }
    /**
     * 遍历全部子段，返回最近点的全局参数。
     * @param point 查询点。
     * @returns 最近点对应的整条路径归一化参数。
     */
    closestParameter(point: P): number {
        return this.nearest(point).t;
    }
    /**
     * 遍历全部子段，返回最近点。
     * @param point 查询点。
     * @returns 路径上离 `point` 最近的点。
     */
    closestPoint(point: P): P {
        return this.nearest(point).result;
    }
}

/** 二维三次 Bézier，依次传入四个控制点或其数组。 */
export class Bezier2 extends Bezier<Vector2> {
    /**
     * 将坐标转换为二维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @returns 由 `x`、`y` 构造的二维向量。
     */
    protected vector(x: number, y: number) {
        return new Vector2(x, y);
    }
}
/** 三维三次 Bézier，依次传入四个控制点或其数组。 */
export class Bezier3 extends Bezier<Vector3> {
    /**
     * 将坐标转换为三维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 竖坐标。
     * @returns 由 `x`、`y`、`z` 构造的三维向量。
     */
    protected vector(x: number, y: number, z: number) {
        return new Vector3(x, y, z);
    }
}
/** 二维二次 Bézier，依次传入三个控制点或其数组。 */
export class QuadraticBezier2 extends QuadraticBezier<Vector2> {
    /**
     * 将坐标转换为二维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @returns 由 `x`、`y` 构造的二维向量。
     */
    protected vector(x: number, y: number) {
        return new Vector2(x, y);
    }
}
/** 三维二次 Bézier，依次传入三个控制点或其数组。 */
export class QuadraticBezier3 extends QuadraticBezier<Vector3> {
    /**
     * 将坐标转换为三维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 竖坐标。
     * @returns 由 `x`、`y`、`z` 构造的三维向量。
     */
    protected vector(x: number, y: number, z: number) {
        return new Vector3(x, y, z);
    }
}
/** 二维均匀 Catmull-Rom 样条，支持闭合。 */
export class CatmullRomSpline2 extends CatmullRom<Vector2> {
    /**
     * 将坐标转换为二维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @returns 由 `x`、`y` 构造的二维向量。
     */
    protected vector(x: number, y: number) {
        return new Vector2(x, y);
    }
}
/** 三维均匀 Catmull-Rom 样条，支持闭合。 */
export class CatmullRomSpline3 extends CatmullRom<Vector3> {
    /**
     * 将坐标转换为三维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 竖坐标。
     * @returns 由 `x`、`y`、`z` 构造的三维向量。
     */
    protected vector(x: number, y: number, z: number) {
        return new Vector3(x, y, z);
    }
}
/** 二维分段三次 Hermite 样条。 */
export class HermiteSpline2 extends Hermite<Vector2> {
    /**
     * 将坐标转换为二维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @returns 由 `x`、`y` 构造的二维向量。
     */
    protected vector(x: number, y: number) {
        return new Vector2(x, y);
    }
}
/** 三维分段三次 Hermite 样条。 */
export class HermiteSpline3 extends Hermite<Vector3> {
    /**
     * 将坐标转换为三维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 竖坐标。
     * @returns 由 `x`、`y`、`z` 构造的三维向量。
     */
    protected vector(x: number, y: number, z: number) {
        return new Vector3(x, y, z);
    }
}
/** 二维 B 样条，默认次数不超过三次。 */
export class BSpline2 extends BSpline<Vector2> {
    /**
     * 将坐标转换为二维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @returns 由 `x`、`y` 构造的二维向量。
     */
    protected vector(x: number, y: number) {
        return new Vector2(x, y);
    }
}
/** 三维 B 样条，默认次数不超过三次。 */
export class BSpline3 extends BSpline<Vector3> {
    /**
     * 将坐标转换为三维向量。
     * @param x 横坐标。
     * @param y 纵坐标。
     * @param z 竖坐标。
     * @returns 由 `x`、`y`、`z` 构造的三维向量。
     */
    protected vector(x: number, y: number, z: number) {
        return new Vector3(x, y, z);
    }
}
/** 拼接二维曲线路径。 */
export class SplinePath2 extends Path<Vector2> {
    /**
     * 返回二维零向量。
     * @returns 分量全为零的二维向量。
     */
    protected zero() {
        return Vector2.zero;
    }
}
/** 拼接三维曲线路径。 */
export class SplinePath3 extends Path<Vector3> {
    /**
     * 返回三维零向量。
     * @returns 分量全为零的三维向量。
     */
    protected zero() {
        return Vector3.zero;
    }
}
