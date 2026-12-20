import { BoundingBox } from "./bounding-box.js";
import { BoundingSphere } from "./bounding-sphere.js";
import type { ConvexPolygon2 } from "./shapes2.js";
import { Capsule, type OrientedBoundingBox } from "./shapes3.js";
import { Vector3 } from "./vector3.js";

/** 凸体在给定方向上点积最大的点，坐标均在世界空间。 */
export interface SupportMap {
    /**
     * 返回凸体在指定方向上的支持点。
     * @param direction 世界空间中的查询方向向量。
     * @returns 凸体上沿 `direction` 点积最大的世界空间点。
     */
    support(direction: Vector3): Vector3;
}

/** 也接受单独的支持函数，以及没有 support 方法的传统包围体。 */
export type ConvexShape = SupportMap | ((direction: Vector3) => Vector3) | BoundingBox | BoundingSphere;

/** 接触法线由 A 指向 B；将 A 沿负法线平移 penetration 即可消除穿透。 */
export class Contact {
    /**
     * 创建接触数据；各向量参数按引用保存，不进行复制。
     * @param pointA 凸体 A 上的接触见证点。
     * @param pointB 凸体 B 上的接触见证点。
     * @param normal 由 A 指向 B 的单位接触法线。
     * @param penetration 穿透深度；0 表示仅接触。
     */
    constructor(
        /** 凸体 A 上的接触见证点。 */
        public readonly pointA: Vector3,
        /** 凸体 B 上的接触见证点。 */
        public readonly pointB: Vector3,
        /** 由 A 指向 B 的单位接触法线。 */
        public readonly normal: Vector3,
        /** 穿透深度；0 表示仅接触。 */
        public readonly penetration: number
    ) {}
}

/** 最近点查询结果。分离时法线由 A 指向 B；相交时两见证点重合，法线不唯一。 */
export interface GJKResult {
    /** 两凸体是否在给定容差内相交或相切。 */
    readonly intersects: boolean;
    /** 两凸体的间距；在容差内相交时记为 0。 */
    readonly distance: number;
    /** 凸体 A 上距凸体 B 最近的世界空间见证点。 */
    readonly pointA: Vector3;
    /** 凸体 B 上距凸体 A 最近的世界空间见证点。 */
    readonly pointB: Vector3;
    /** 分离时为从 A 指向 B 的单位法线；相交时方向不唯一。 */
    readonly normal: Vector3;
    /** 实际执行的 GJK 迭代次数。 */
    readonly iterations: number;
    /** 达到迭代上限或数值停滞时为 false，此时 distance 仅为距离上界。 */
    readonly converged: boolean;
}

/** 首次接触的时刻与该时刻的世界空间接触数据。 */
export interface SweepHit extends Contact {
    /** 首次接触时刻；初始已相交时为 0，且不会超过查询的 `maxTime`。 */
    readonly time: number;
}

// 内部运算不借用用户提供的可变向量；只在 API 边界构造 Vector3。
/** 内部轻量三维向量结构，仅保存 `x`、`y`、`z` 分量，不携带 `Vector3` 方法。 */
type Vec = Pick<Vector3, "x" | "y" | "z">;
/** 世界坐标系的三个单位基向量。 */
const X = { x: 1, y: 0, z: 0 }, Y = { x: 0, y: 1, z: 0 }, Z = { x: 0, y: 0, z: 1 };
/** 三维零向量。 */
const ZERO = { x: 0, y: 0, z: 0 };
/** 默认的绝对收敛容差。 */
const EPS = 1e-9;
/** 与坐标量级相乘的相对舍入容差系数。 */
const ROUND = 32 * Number.EPSILON;
/**
 * 将内部向量快照封装为新的 `Vector3` 实例。
 * @param v 待封装的三维分量对象。
 * @returns 新的 `Vector3`，不共享入参引用。
 */
const vec = (v: Vec) => new Vector3(v.x, v.y, v.z);
/**
 * 计算两个三维向量之和。
 * @param a 左操作数向量。
 * @param b 右操作数向量。
 * @returns 新的分量和向量 `a + b`。
 */
const add = (a: Vec, b: Vec) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
/**
 * 计算两个三维向量之差。
 * @param a 被减向量。
 * @param b 减数向量。
 * @returns 新的分量差向量 `a - b`。
 */
const sub = (a: Vec, b: Vec) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
/**
 * 将三维向量按标量缩放。
 * @param a 待缩放向量。
 * @param t 缩放系数。
 * @returns 新的缩放结果 `a * t`。
 */
const mul = (a: Vec, t: number) => ({ x: a.x * t, y: a.y * t, z: a.z * t });
/**
 * 计算两个三维向量的点积。
 * @param a 左操作数向量。
 * @param b 右操作数向量。
 * @returns 标量点积 `a · b`。
 */
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;
/**
 * 计算两个三维向量的叉积。
 * @param a 左操作数向量。
 * @param b 右操作数向量。
 * @returns 新的叉积向量 `a × b`。
 */
const cross = (a: Vec, b: Vec) => ({
    x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x
});
/**
 * 计算三维向量的欧氏长度。
 * @param v 待求长度的向量。
 * @returns 向量的二范数 `√(x² + y² + z²)`。
 */
const length = (v: Vec) => Math.hypot(v.x, v.y, v.z);
/**
 * 返回单位化向量；输入长度为零时回退到指定向量。
 * @param v 待归一化的向量。
 * @param fallback 零长度时原样返回的回退向量，默认是 X 轴单位向量。
 * @returns 单位向量，或 `fallback` 的引用；不修改入参。
 */
function unit(v: Vec, fallback: Vec = X): Vec {
    const n = length(v);
    return n > 0 ? mul(v, 1 / n) : fallback;
}

/**
 * 计算任意凸体在指定方向上的支持点，并返回独立快照。
 * @param shape 凸体，可为支持映射、支持函数或传统包围体。
 * @param direction 世界空间中的查询方向向量，无需归一化。
 * @returns 支持点的独立分量快照，不与用户对象或支持函数复用的返回对象共享引用。
 */
function support(shape: ConvexShape, direction: Vec): Vec {
    if (shape instanceof BoundingSphere) return add(shape.center, mul(unit(direction), shape.radius));
    if (shape instanceof BoundingBox) {
        const { min, max } = shape;
        return { x: direction.x < 0 ? min.x : max.x, y: direction.y < 0 ? min.y : max.y, z: direction.z < 0 ? min.z : max.z };
    }
    const d = vec(direction);
    const p = typeof shape === "function" ? shape(d) : shape.support(d);
    // 支持函数可能重复使用同一个返回对象，单纯形需保存快照。
    return { x: p.x, y: p.y, z: p.z };
}

/** 惰性闵可夫斯基和 A+B，不需要显式生成所有顶点对。 */
export class MinkowskiSum implements SupportMap {
    /**
     * 创建两个凸体的惰性闵可夫斯基和。
     * @param a 第一个加数凸体。
     * @param b 第二个加数凸体。
     */
    constructor(
        /** 第一个加数凸体。 */
        public readonly a: ConvexShape,
        /** 第二个加数凸体。 */
        public readonly b: ConvexShape
    ) {}

    /**
     * 返回和集在指定方向上的支持点；和集的支持点等于两个加数支持点之和。
     * @param direction 世界空间中的查询方向。
     * @returns 两个加数支持点之和，封装为新的 `Vector3`。
     */
    support(direction: Vector3): Vector3 {
        return vec(add(support(this.a, direction), support(this.b, direction)));
    }

    /**
     * 返回差集 A+(-B) 的支持映射，可用于配置空间查询。
     * @param a 被减凸体 A。
     * @param b 减去的凸体 B。
     * @returns 惰性支持映射，其 `support(d)` 给出 A 与 -B 支持点之差。
     */
    static difference(a: ConvexShape, b: ConvexShape): SupportMap {
        return {
            /**
             * 返回差集 A+(-B) 在指定方向上的支持点快照。
             * @param d 世界空间中的查询方向。
             * @returns 差集在方向 `d` 上的支持点快照。
             */
            support: d => vec(sub(support(a, d), support(b, mul(d, -1))))
        };
    }
}

/** 分离轴定理测试，边界接触视为相交。 */
export class SAT {
    /**
     * 使用分离轴定理测试两个有向盒是否相交，边界接触视为相交；覆盖 6 根面法线和 9 根棱叉积轴。
     * @param a 第一个有向包围盒。
     * @param b 第二个有向包围盒。
     * @returns 在全部候选轴上均不分离时返回 true；存在分离轴时返回 false。
     */
    static obbObb(a: OrientedBoundingBox, b: OrientedBoundingBox): boolean {
        const u = a.getAxes(), v = b.getAxes(), delta = sub(b.center, a.center);
        /**
         * 计算盒体在给定轴上的投影半径。
         * @param axes 盒体的三根局部轴。
         * @param h 沿三根局部轴的半边长。
         * @param d 投影轴，无需归一化。
         * @returns 半边长在轴 `d` 上的绝对投影之和。
         */
        const radius = (axes: Vec[], h: Vec, d: Vec) =>
            Math.abs(dot(axes[0], d)) * h.x + Math.abs(dot(axes[1], d)) * h.y + Math.abs(dot(axes[2], d)) * h.z;
        /**
         * 判断候选轴是否将两个有向盒分开。
         * @param d 候选分离轴，无需归一化。
         * @returns 两盒投影间隙超过舍入容差时返回 true。
         */
        function separated(d: Vec): boolean {
            const r = radius(u, a.halfExtents, d) + radius(v, b.halfExtents, d);
            return Math.abs(dot(delta, d)) > r * (1 + ROUND);
        }
        if (u.some(separated) || v.some(separated)) return false;
        for (const x of u) for (const y of v) {
            const axis = cross(x, y);
            if (dot(axis, axis) > ROUND * ROUND && separated(axis)) return false;
        }
        return true;
    }

    /**
     * 使用分离轴定理测试按边界顺序排列的两个二维凸多边形是否相交或接触，绕向不限。
     * @param a 第一个二维凸多边形，顶点按边界顺序排列。
     * @param b 第二个二维凸多边形，顶点按边界顺序排列。
     * @returns 在坐标轴和全部边方向轴上均不分离时返回 true；任一多边形为空或存在分离轴时返回 false。
     */
    static polygonPolygon(a: ConvexPolygon2, b: ConvexPolygon2): boolean {
        const p = a.vertices, q = b.vertices;
        if (!p.length || !q.length) return false;
        /**
         * 在候选分离方向上比较两个多边形的投影区间。
         * @param x 候选轴的第一分量。
         * @param y 候选轴的第二分量；与 `x` 共同确定方向，无需归一化。
         * @returns 两投影区间在相对容差外不重叠时返回 true。
         */
        function separated(x: number, y: number): boolean {
            let loA = Infinity, hiA = -Infinity, loB = Infinity, hiB = -Infinity;
            for (const v of p) {
                const s = (v.x - p[0].x) * x + (v.y - p[0].y) * y;
                loA = Math.min(loA, s); hiA = Math.max(hiA, s);
            }
            for (const v of q) {
                const s = (v.x - p[0].x) * x + (v.y - p[0].y) * y;
                loB = Math.min(loB, s); hiB = Math.max(hiB, s);
            }
            const tolerance = ROUND * Math.max(Math.abs(loA), Math.abs(hiA), Math.abs(loB), Math.abs(hiB));
            return hiA + tolerance < loB || hiB + tolerance < loA;
        }
        // 补充坐标轴与边方向，覆盖退化到点或共线线段的情况。
        if (separated(1, 0) || separated(0, 1)) return false;
        for (const points of [p, q]) {
            let prev = points[points.length - 1];
            for (const next of points) {
                const dx = next.x - prev.x, dy = next.y - prev.y;
                if (separated(-dy, dx) || separated(dx, dy)) return false;
                prev = next;
            }
        }
        return true;
    }
}

// 差体的每个支持点均保留其在两个原始凸体上的见证点。
/** 差体支持点及其在两个原始凸体上的见证点。 */
interface Vertex {
    /** 差体支持点，等于 `a - b`。 */
    p: Vec;
    /** 凸体 A 在查询方向上的支持点。 */
    a: Vec;
    /** 凸体 B 在相反方向上的支持点。 */
    b: Vec;
}
/** 单纯形顶点及其在原点最近点处的重心权重。 */
interface Simplex {
    /** 组成当前单纯形的顶点列表。 */
    vertices: Vertex[];
    /** 与 `vertices` 一一对应的重心权重。 */
    weights: number[];
    /** 单纯形上距原点最近的插值点。 */
    closest: Vec;
}
/**
 * 计算闵可夫斯基差 `A - B` 在方向 `d` 上的支持顶点，同时保存两个原始凸体上的见证点。
 * @param a 凸体 A。
 * @param b 凸体 B。
 * @param d 世界空间中的查询方向。
 * @returns 包含差向量及两侧见证点的顶点。
 * @throws {RangeError} 当支持点差包含非有限分量时抛出。
 */
function vertex(a: ConvexShape, b: ConvexShape, d: Vec): Vertex {
    const pa = support(a, d), pb = support(b, mul(d, -1));
    const p = sub(pa, pb);
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) {
        throw new RangeError("支持点差必须为有限三维向量");
    }
    return { p, a: pa, b: pb };
}

/**
 * 按重心权重对顶点列表中指定字段做线性插值。
 * @param vertices 参与插值的顶点列表。
 * @param weights 与 `vertices` 等长的权重列表。
 * @param field 要插值的顶点字段，可取 `p`、`a` 或 `b`。
 * @returns 各顶点对应字段的加权和；不修改输入。
 */
function interpolate(vertices: Vertex[], weights: number[], field: keyof Vertex): Vec {
    let point = ZERO;
    for (let i = 0; i < vertices.length; i++) point = add(point, mul(vertices[i][field], weights[i]));
    return point;
}

// 沿三角形法线将原点投影至其平面，返回无约束重心坐标。
/**
 * 沿三角形法线将原点投影到三角形所在平面，返回对应三个顶点的无约束重心坐标。
 * @param a 三角形第一个顶点。
 * @param b 三角形第二个顶点。
 * @param c 三角形第三个顶点。
 * @returns 对应 `a`、`b`、`c` 的权重数组；三角形退化时返回 null。
 */
function triangleWeights(a: Vec, b: Vec, c: Vec): number[] | null {
    const u = sub(b, a), v = sub(c, a), n = cross(u, v), den = dot(n, n);
    if (den <= ROUND * ROUND * dot(u, u) * dot(v, v)) return null;
    const s = dot(cross(v, a), n) / den, t = dot(cross(a, u), n) / den;
    return [1 - s - t, s, t];
}

// 至多四个点。只接受落在特征内部的投影；退化面自然回落到棱或顶点。
/**
 * 将至多四个顶点的单纯形约简为包含原点最近投影的特征，并返回最近点与重心权重。
 * 若原点落在四面体内部或边界上，则直接返回该四面体与全零最近点；退化特征回落到低维特征。
 * @param vertices 待约简的单纯形顶点列表。
 * @returns 包含保留顶点、对应权重与最近点的单纯形。
 */
function reduce(vertices: Vertex[]): Simplex {
    if (vertices.length === 4) {
        const [a, b, c, d] = vertices.map(v => v.p);
        const u = sub(b, a), v = sub(c, a), w = sub(d, a), det = dot(u, cross(v, w));
        if (Math.abs(det) > ROUND * length(u) * length(v) * length(w)) {
            const s = -dot(a, cross(v, w)) / det, t = -dot(a, cross(w, u)) / det, r = -dot(a, cross(u, v)) / det;
            const weights = [1 - s - t - r, s, t, r];
            if (weights.every(x => x >= 0)) return { vertices, weights, closest: ZERO };
        }
    }
    let best: Simplex = { vertices: [vertices[0]], weights: [1], closest: vertices[0].p };
    let min = dot(best.closest, best.closest);
    /**
     * 若候选特征的最近点比当前最优解更接近原点，则更新闭包中的最优单纯形。
     * @param points 候选特征的顶点列表。
     * @param weights 与 `points` 对应的重心权重。
     * @param closest 候选特征的最近点，默认由 `points` 与 `weights` 对 `p` 字段插值得到。
     */
    function consider(points: Vertex[], weights: number[], closest = interpolate(points, weights, "p")) {
        const d2 = dot(closest, closest);
        if (d2 < min) {
            min = d2;
            best = { vertices: points, weights, closest };
        }
    }
    for (let i = 0; i < vertices.length; i++) {
        const a = vertices[i];
        if (i) consider([a], [1]);
        for (let j = i + 1; j < vertices.length; j++) {
            const b = vertices[j], edge = sub(b.p, a.p);
            const t = -dot(a.p, edge) / dot(edge, edge);
            if (t > 0 && t < 1) consider([a, b], [1 - t, t]);
            for (let k = j + 1; k < vertices.length; k++) {
                const c = vertices[k], w = triangleWeights(a.p, b.p, c.p);
                if (w && w.every(x => x > 0)) {
                    // 极小间隙时，沿法线投影可避免见证点插值抵消导致搜索方向偏转。
                    const n = unit(cross(edge, sub(c.p, a.p)));
                    consider([a, b, c], w, mul(n, dot(n, a.p)));
                }
            }
        }
    }
    return best;
}

/**
 * 校验 GJK 与 EPA 使用的绝对容差和最大迭代次数。
 * @param tolerance 必须为有限正数的绝对容差。
 * @param maxIterations 必须为正安全整数的最大迭代次数。
 * @throws {RangeError} 当容差不是有限正数或迭代上限不是正整数时抛出。
 */
function checkLimits(tolerance: number, maxIterations: number) {
    if (!(tolerance > 0 && Number.isFinite(tolerance)) || !Number.isSafeInteger(maxIterations) || maxIterations < 1) {
        throw new RangeError("容差必须为有限正数，迭代上限必须为正整数");
    }
}

/**
 * 在闵可夫斯基差上运行 GJK 迭代，求两个凸体的最近见证点、法线及终止时的单纯形。
 * @param a 凸体 A。
 * @param b 凸体 B。
 * @param tolerance 用于相交判定和距离上下界收敛的绝对容差。
 * @param maxIterations 最大迭代次数。
 * @returns 最近点查询结果及最终单纯形；结果的 `converged` 为 false 时距离仅为上界。
 */
function gjk(a: ConvexShape, b: ConvexShape, tolerance: number, maxIterations: number) {
    checkLimits(tolerance, maxIterations);
    let normal = X, simplex = reduce([vertex(a, b, normal)]);
    let iterations = 0, converged = false;
    while (iterations < maxIterations) {
        const upper = length(simplex.closest);
        if (upper <= tolerance) break;
        normal = mul(simplex.closest, -1 / upper);
        const next = vertex(a, b, normal);
        iterations++;
        // 支持平面给出真距离下界，单纯形最近点给出上界。
        const lower = -dot(next.p, normal);
        if (upper - lower <= tolerance) { converged = true; break; }
        if (simplex.vertices.some(v => length(sub(v.p, next.p)) <= ROUND * upper)) break;
        const reduced = reduce([...simplex.vertices, next]);
        if (length(reduced.closest) >= upper) break;
        simplex = reduced;
    }
    const { vertices, weights, closest } = simplex;
    const distance = length(closest), intersects = distance <= tolerance;
    const result: GJKResult = {
        intersects, distance: intersects ? 0 : distance,
        pointA: vec(interpolate(vertices, weights, "a")), pointB: vec(interpolate(vertices, weights, "b")),
        normal: vec(intersects ? normal : unit(mul(closest, -1))), iterations, converged: converged || intersects
    };
    return {
        /** GJK 得到的最近点、法线与收敛信息。 */
        result,
        /** 最后一次约简后的单纯形。 */
        simplex
    };
}

/** 三维 Gilbert–Johnson–Keerthi 距离算法，支持点、线段及共面凸体。 */
export class GJK {
    /**
     * 以世界单位的绝对容差计算两凸体的最近点、法线及相交信息。
     * @param a 凸体 A。
     * @param b 凸体 B。
     * @param tolerance 绝对容差，默认 `1e-9`；用于判断相交及距离上下界是否收敛。
     * @param maxIterations 最大迭代次数，默认 96。
     * @returns 包含相交状态、距离、两侧见证点、法线、迭代次数及收敛标志的查询结果。
     */
    static closestPoints(a: ConvexShape, b: ConvexShape, tolerance = EPS, maxIterations = 96): GJKResult {
        return gjk(a, b, tolerance, maxIterations).result;
    }

    /**
     * 计算两凸体的非负间距；在容差内相交或相切时返回 0。
     * @param a 凸体 A。
     * @param b 凸体 B。
     * @param tolerance 绝对容差，默认 `1e-9`。
     * @returns 非负最小距离；在容差内相交或相切时为 0。
     */
    static distance(a: ConvexShape, b: ConvexShape, tolerance = EPS): number {
        return GJK.closestPoints(a, b, tolerance).distance;
    }

    /**
     * 判断两凸体在给定容差内是否相交或相切。
     * @param a 凸体 A。
     * @param b 凸体 B。
     * @param tolerance 绝对容差，默认 `1e-9`。
     * @returns 当间距不超过 `tolerance` 时返回 true，否则返回 false。
     */
    static intersects(a: ConvexShape, b: ConvexShape, tolerance = EPS): boolean {
        return GJK.closestPoints(a, b, tolerance).intersects;
    }
}

// 原点常在 GJK 所得线段或三角形上。沿仿射包的正交补补点，
// 即使原点在初始四面体的边界上，EPA 也能继续扩展零距离面。
/**
 * 沿 GJK 单纯形的仿射包正交补方向补充支持点，将其扩展为四面体，或识别低维退化接触。
 * @param points 初始单纯形顶点列表；函数会通过 `push` 原地追加新顶点。
 * @param a 凸体 A。
 * @param b 凸体 B。
 * @param tolerance 判断新顶点与当前仿射包间距的绝对容差。
 * @returns 补全为四个顶点时返回 null；所有正交方向都找不到足够远离原点的支持点时，返回作为退化接触法线的方向轴。
 */
function completeTetrahedron(points: Vertex[], a: ConvexShape, b: ConvexShape, tolerance: number): Vec | null {
    const origin = points[0].p;
    while (points.length < 4) {
        let axes: Vec[];
        if (points.length === 1) axes = [X, Y, Z];
        else {
            const edge = unit(sub(points[1].p, origin));
            if (points.length === 2) {
                const side = unit(cross(edge, Math.abs(edge.x) < 0.8 ? X : Y));
                axes = [side, cross(edge, side)];
            } else axes = [unit(cross(edge, sub(points[2].p, origin)))];
        }
        let best: Vertex | undefined, height = tolerance;
        for (const axis of axes) for (const d of [axis, mul(axis, -1)]) {
            const next = vertex(a, b, d), h = dot(sub(next.p, origin), d);
            if (h > height) { height = h; best = next; }
        }
        if (!best) return axes[0];
        points.push(best);
    }
    return null;
}

/** EPA 扩展多面体的单个三角面。 */
interface Face {
    /** 第一个顶点在顶点数组中的索引。 */
    i: number;
    /** 第二个顶点在顶点数组中的索引。 */
    j: number;
    /** 第三个顶点在顶点数组中的索引。 */
    k: number;
    /** 指向多面体外侧的单位法线。 */
    n: Vec;
    /** 支持面沿外法线的有符号平面偏移 `dot(n, p)`；原点在多面体内时为正。 */
    distance: number;
}
/**
 * 根据三个顶点索引构建外法线朝向内部参考点反侧的三角面。
 * @param points 多面体顶点数组。
 * @param i 第一个顶点索引。
 * @param j 第二个顶点索引。
 * @param k 第三个顶点索引。
 * @param interior 已知位于多面体内部的参考点，用于校正法线朝向。
 * @returns 法线已朝外的三角面；三点退化或面积低于舍入容差时返回 null。
 */
function face(points: Vertex[], i: number, j: number, k: number, interior: Vec): Face | null {
    const p = points[i].p, u = sub(points[j].p, p), v = sub(points[k].p, p);
    const n = cross(u, v), norm = length(n);
    if (norm <= ROUND * length(u) * length(v)) return null;
    const flip = dot(n, sub(interior, p)) > 0;
    if (flip) [j, k] = [k, j];
    const normal = mul(n, (flip ? -1 : 1) / norm);
    return { i, j, k, n: normal, distance: dot(normal, p) };
}

// 可见面的内部棱在两侧绕向相反，抵消后只剩下地平线。
/**
 * 用新的外部支持点扩展 EPA 多面体，移除可见面并沿地平线重建侧面。
 * @param points 多面体顶点列表；成功找到地平线后会原地追加 `next`。
 * @param faces 当前多面体的三角面列表。
 * @param next 位于当前多面体外部的新支持顶点。
 * @param interior 多面体内部的参考点。
 * @returns 更新后的面列表；不存在可见面或重建面退化时返回 null。
 */
function expand(points: Vertex[], faces: Face[], next: Vertex, interior: Vec): Face[] | null {
    const horizon = new Map<number, [number, number]>(), count = points.length;
    /**
     * 将一条有向可见面棱加入地平线，或消去与其方向相反的共边。
     * @param i 棱起点的顶点索引。
     * @param j 棱终点的顶点索引。
     */
    function edge(i: number, j: number) {
        if (!horizon.delete(j * count + i)) horizon.set(i * count + j, [i, j]);
    }
    const kept = faces.filter(f => {
        if (dot(f.n, sub(next.p, points[f.i].p)) <= 0) return true;
        edge(f.i, f.j); edge(f.j, f.k); edge(f.k, f.i);
        return false;
    });
    if (!horizon.size) return null;
    points.push(next);
    for (const [i, j] of horizon.values()) {
        const replacement = face(points, i, j, count, interior);
        if (!replacement) return null;
        kept.push(replacement);
    }
    return kept;
}

/**
 * 计算两球在给定时刻的接触点、法线与穿透深度；两球中心分别按速度平移 `time`。
 * @param a 第一个球体。
 * @param b 第二个球体。
 * @param va 球体 A 的速度向量。
 * @param vb 球体 B 的速度向量。
 * @param time 从初始状态起经过的时间。
 * @returns 法线由 A 指向 B 的接触数据；`penetration` 不小于 0，两球重叠时为其重叠量。
 */
function sphereContact(a: BoundingSphere, b: BoundingSphere, va: Vec, vb: Vec, time: number): Contact {
    const ca = add(a.center, mul(va, time)), cb = add(b.center, mul(vb, time));
    const delta = sub(cb, ca), n = unit(delta, unit(sub(va, vb)));
    return new Contact(vec(add(ca, mul(n, a.radius))), vec(sub(cb, mul(n, b.radius))), vec(n),
        Math.max(0, a.radius + b.radius - length(delta)));
}

// 球或胶囊的差体是点、线段或平行四边形膨胀一个球。先求骨架最近点，
// 可在同轴、同心等具有无穷多个等距支持面的情况下直接求精确深度。
/**
 * 求解球体或胶囊之间的接触数据，将线段骨架的最近点结果按各自半径膨胀。
 * @param a 第一个胶囊或球体；球体视作退化线段。
 * @param b 第二个胶囊或球体；球体视作退化线段。
 * @param tolerance 查询使用的绝对容差；内部骨架查询还会与默认 `EPS` 取较小值。
 * @returns 相交或间隙不超过半径和与容差之和时返回接触数据；否则返回 null。
 */
function roundedContact(a: Capsule | BoundingSphere, b: Capsule | BoundingSphere, tolerance: number): Contact | null {
    const [a0, a1] = a instanceof Capsule ? [a.a, a.b] : [a.center, a.center];
    const [b0, b1] = b instanceof Capsule ? [b.a, b.b] : [b.center, b.center];
    /**
     * 为线段 `p`–`q` 构造支持函数。
     * @param p 线段起点。
     * @param q 线段终点。
     * @returns 接受方向向量的支持函数；点积为正时返回 `q`，否则返回 `p`。
     */
    const core = (p: Vector3, q: Vector3) => (d: Vector3) => dot(sub(q, p), d) > 0 ? q : p;
    const q = GJK.closestPoints(core(a0, a1), core(b0, b1), Math.min(EPS, tolerance));
    if (q.distance > a.radius + b.radius + Math.min(EPS, tolerance)) return null;
    let normal: Vec = q.normal;
    if (q.intersects) {
        const u = sub(a1, a0), v = sub(b1, b0), n = cross(u, v);
        const axis = unit(length(u) >= length(v) ? u : v);
        normal = length(n) > ROUND * length(u) * length(v) ? unit(n) : unit(cross(axis, Math.abs(axis.x) < 0.8 ? X : Y));
    }
    return new Contact(vec(add(q.pointA, mul(normal, a.radius))), vec(sub(q.pointB, mul(normal, b.radius))), vec(normal),
        Math.max(0, a.radius + b.radius - q.distance));
}

/** 扩展多面体算法。最靠近原点的面提供深度下界，沿其法线的支持平面提供上界。 */
export class EPA {
    /**
     * 返回接触见证点、方向与深度；分离返回 null。共面或低维相交时深度为 0。
     * 在给定的绝对误差内停止；达到迭代上限或无法维持闭合多面体时抛出异常，
     * 不把未收敛的结果当作分离。球和胶囊对以骨架膨胀求解，避免同心时全表面细分。
     * @param a 凸体 A。
     * @param b 凸体 B。
     * @param tolerance 绝对误差容差，默认 `1e-6`；内部 GJK 初始化使用更小的容差。
     * @param maxIterations EPA 扩展多面体的最大迭代次数，默认 256。
     * @returns 检测到相交或在容差内接触时返回接触数据；分离时返回 null。
     * @throws {Error} 当 GJK 初始化未收敛、初始四面体退化、无法恢复接触面、扩展面退化或达到迭代上限时抛出。
     * @throws {RangeError} 当容差或迭代上限无效时抛出。
     */
    static penetration(a: ConvexShape, b: ConvexShape, tolerance = 1e-6, maxIterations = 256): Contact | null {
        checkLimits(tolerance, maxIterations);
        if (a instanceof BoundingSphere && b instanceof BoundingSphere) {
            return length(sub(a.center, b.center)) <= a.radius + b.radius + Math.min(EPS, tolerance)
                ? sphereContact(a, b, ZERO, ZERO, 0) : null;
        }
        if ((a instanceof Capsule || a instanceof BoundingSphere) && (b instanceof Capsule || b instanceof BoundingSphere)) {
            return roundedContact(a, b, tolerance);
        }
        const { result, simplex } = gjk(a, b, Math.min(EPS, tolerance), 128);
        if (!result.converged) throw new Error("EPA 初始化时 GJK 未收敛");
        if (!result.intersects) return null;
        const points = simplex.vertices.slice();
        const degenerate = completeTetrahedron(points, a, b, tolerance);
        if (degenerate) return new Contact(result.pointA, result.pointB, vec(degenerate), 0);
        const interior = interpolate(points, [0.25, 0.25, 0.25, 0.25], "p");
        let faces: Face[] = [];
        for (const [i, j, k] of [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]]) {
            const f = face(points, i, j, k, interior);
            if (!f) throw new Error("EPA 初始单纯形退化");
            faces.push(f);
        }
        for (let step = 0; step < maxIterations; step++) {
            const nearest = faces.reduce((p, q) => p.distance < q.distance ? p : q);
            const next = vertex(a, b, nearest.n);
            if (dot(nearest.n, next.p) - nearest.distance <= tolerance) {
                // 同一支持面可能被剖分成多个三角形，须在包含投影的片上插值。
                let best: Simplex | undefined;
                for (const f of faces) {
                    if (dot(f.n, nearest.n) < 1 - ROUND || f.distance > nearest.distance + tolerance) continue;
                    const projection = reduce([points[f.i], points[f.j], points[f.k]]);
                    if (!best || length(projection.closest) < length(best.closest)) best = projection;
                }
                if (!best) throw new Error("EPA 无法恢复接触面");
                const { vertices, weights } = best;
                return new Contact(vec(interpolate(vertices, weights, "a")), vec(interpolate(vertices, weights, "b")),
                    vec(nearest.n), Math.max(0, nearest.distance));
            }
            const updated = expand(points, faces, next, interior);
            if (!updated) throw new Error("EPA 扩展面退化");
            faces = updated;
        }
        throw new Error("EPA 达到迭代上限");
    }
}

/**
 * 校验扫描查询的最大时间。
 * @param time 待校验的最大时间，必须为有限非负数。
 * @throws {RangeError} 当时间为非有限数或负数时抛出。
 */
function checkTime(time: number) {
    if (!Number.isFinite(time) || time < 0) throw new RangeError("扫描时间必须为有限非负数");
}

/** 匀速平移的连续碰撞检测；速度乘时间等于位移，不考虑旋转。 */
export class Sweep {
    /**
     * 在闭区间 `[0, maxTime]` 上求两个匀速平移轴对齐包围盒三个轴重叠时间的交集；初始相交返回时刻 0。
     * @param a 初始时刻的轴对齐包围盒 A。
     * @param b 初始时刻的轴对齐包围盒 B。
     * @param velocityA 包围盒 A 的速度向量，速度乘时间等于位移。
     * @param velocityB 包围盒 B 的速度向量，默认 `Vector3.zero`。
     * @param maxTime 查询的最大时间，默认 1；必须为有限非负数。
     * @returns 首次接触的 `SweepHit`，法线由 A 指向 B；闭区间内无接触时返回 null。
     */
    static aabbAabb(a: BoundingBox, b: BoundingBox, velocityA: Vector3, velocityB = Vector3.zero, maxTime = 1): SweepHit | null {
        checkTime(maxTime);
        const relative = sub(velocityA, velocityB), axes = ["x", "y", "z"] as const;
        let time = 0, exit = maxTime;
        for (const axis of axes) {
            const v = relative[axis], lo = b.min[axis] - a.max[axis], hi = b.max[axis] - a.min[axis];
            if (v === 0) {
                if (lo > 0 || hi < 0) return null;
            } else {
                time = Math.max(time, (v > 0 ? lo : hi) / v);
                exit = Math.min(exit, (v > 0 ? hi : lo) / v);
                if (time > exit) return null;
            }
        }
        const da = mul(velocityA, time), db = mul(velocityB, time);
        const minA = add(a.min, da), maxA = add(a.max, da), minB = add(b.min, db), maxB = add(b.max, db);
        let depth = Infinity, sign = 1, hitAxis: typeof axes[number] = "x";
        const point = { ...ZERO }, normal = { ...ZERO };
        for (const axis of axes) {
            const positive = maxA[axis] - minB[axis], negative = maxB[axis] - minA[axis];
            point[axis] = (Math.max(minA[axis], minB[axis]) + Math.min(maxA[axis], maxB[axis])) / 2;
            if (Math.min(positive, negative) < depth) {
                depth = Math.min(positive, negative);
                sign = positive <= negative ? 1 : -1;
                hitAxis = axis;
            }
        }
        normal[hitAxis] = sign;
        const pa = { ...point }, pb = { ...point };
        pa[hitAxis] = sign > 0 ? maxA[hitAxis] : minA[hitAxis];
        pb[hitAxis] = sign > 0 ? minB[hitAxis] : maxB[hitAxis];
        return { time, pointA: vec(pa), pointB: vec(pb), normal: vec(normal), penetration: Math.max(0, depth) };
    }

    /**
     * 解析求两球在匀速平移下的首次接触时间与接触数据；使用有理化的小根避免相减抵消。
     * @param a 初始时刻的球体 A。
     * @param b 初始时刻的球体 B。
     * @param velocityA 球体 A 的速度向量。
     * @param velocityB 球体 B 的速度向量，默认 `Vector3.zero`。
     * @param maxTime 查询的最大时间，默认 1；必须为有限非负数。
     * @returns 首次接触的 `SweepHit`；初始已接触时返回时刻 0，无接触或接触晚于 `maxTime` 时返回 null。
     */
    static sphereSphere(a: BoundingSphere, b: BoundingSphere, velocityA: Vector3, velocityB = Vector3.zero, maxTime = 1): SweepHit | null {
        checkTime(maxTime);
        const relative = sub(velocityA, velocityB), delta = sub(b.center, a.center), radius = a.radius + b.radius;
        const c = dot(delta, delta) - radius * radius, speed2 = dot(relative, relative), approach = dot(delta, relative);
        let time = 0;
        if (c > 0) {
            if (approach <= 0) return null;
            const perpendicular = cross(delta, relative), discriminant = speed2 * radius * radius - dot(perpendicular, perpendicular);
            if (discriminant < 0) return null;
            time = c / (approach + Math.sqrt(discriminant));
            if (time > maxTime) return null;
        }
        return { time, ...sphereContact(a, b, velocityA, velocityB, time) };
    }

    /**
     * 支持映射的保守推进：用当前分离平面的间隙除以法向相对速度，不跨越首次接触。
     * 无碰撞返回 null，误差为世界空间距离 tolerance；数值停滞和超限时明确抛错。
     * @param a 凸体 A。
     * @param b 凸体 B。
     * @param velocityA 凸体 A 的速度向量，速度乘时间等于位移。
     * @param velocityB 凸体 B 的速度向量，默认 `Vector3.zero`。
     * @param maxTime 查询的最大时间，默认 1；必须为有限非负数。
     * @param tolerance 世界空间距离容差，默认 `1e-7`；必须为有限正数。
     * @param maxIterations 最大保守推进迭代次数，默认 64；必须为正整数。
     * @returns 首次接触的 `SweepHit`；无碰撞或接触晚于 `maxTime` 时返回 null。初始相交时在可用情况下返回 EPA 的真实接触深度。
     * @throws {Error} 无法确定分离平面、保守推进数值停滞或达到迭代上限时抛出。
     * @throws {RangeError} 当时间、容差或迭代上限无效时抛出。
     */
    static convex(a: ConvexShape, b: ConvexShape, velocityA: Vector3, velocityB = Vector3.zero,
        maxTime = 1, tolerance = 1e-7, maxIterations = 64): SweepHit | null {
        checkTime(maxTime);
        checkLimits(tolerance, maxIterations);
        const relative = sub(velocityA, velocityB);
        let time = 0, lastNormal: Vector3 | undefined;
        /**
         * 返回凸体 A 随当前扫描时刻平移后的支持点。
         * @param d 世界空间中的查询方向。
         * @returns 当前时刻凸体 A 在方向 `d` 上的支持点，封装为新的 `Vector3`。
         */
        const movedA = (d: Vector3) => vec(add(support(a, d), mul(velocityA, time)));
        /**
         * 返回凸体 B 随当前扫描时刻平移后的支持点。
         * @param d 世界空间中的查询方向。
         * @returns 当前时刻凸体 B 在方向 `d` 上的支持点，封装为新的 `Vector3`。
         */
        const movedB = (d: Vector3) => vec(add(support(b, d), mul(velocityB, time)));
        for (let step = 0; step < maxIterations; step++) {
            const q = GJK.closestPoints(movedA, movedB, tolerance * 0.1, 128);
            if (q.distance <= tolerance) {
                if (time === 0 && q.intersects) {
                    const contact = EPA.penetration(a, b, tolerance);
                    if (contact) return { time, ...contact };
                }
                return { time, pointA: q.pointA, pointB: q.pointB, normal: lastNormal ?? q.normal, penetration: 0 };
            }
            const gap = -dot(vertex(movedA, movedB, q.normal).p, q.normal);
            if (!(gap > 0)) throw new Error("保守推进无法确定分离平面");
            const speed = dot(relative, q.normal);
            if (speed <= 0) return null;
            const next = time + gap / speed;
            if (next > maxTime) return null;
            if (next <= time) throw new Error("保守推进数值停滞");
            time = next;
            lastNormal = q.normal;
        }
        throw new Error("保守推进达到迭代上限");
    }
}
