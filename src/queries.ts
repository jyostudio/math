import type { BoundingBox } from "./bounding-box.js";
import type { BoundingSphere } from "./bounding-sphere.js";
import { SAT } from "./convex.js";
import type { Plane } from "./plane.js";
import type Ray from "./ray.js";
import type { Capsule, Cylinder, Line3, OrientedBoundingBox, Segment3, Triangle3 } from "./shapes3.js";
import { Vector2 } from "./vector2.js";
import { Vector3 } from "./vector3.js";

/** 从 `Vector3` 中选取 `x`、`y`、`z` 分量得到的三维向量结构。 */
type Vec = Pick<Vector3, "x" | "y" | "z">;
/** 由端点 `a`、`b` 组成的三维线段结构。 */
type Segment = Pick<Segment3, "a" | "b">;
/** 由顶点 `a`、`b`、`c` 组成的三维三角形结构。 */
type Triangle = Pick<Triangle3, "a" | "b" | "c">;
/** 共享的三维零向量常量。 */
const zero = { x: 0, y: 0, z: 0 };
/** 三维坐标轴键名，按 `x`、`y`、`z` 的顺序排列。 */
const keys = ["x", "y", "z"] as const;
/** 浮点舍入容差，取 32 倍机器精度。 */
const roundoff = 32 * Number.EPSILON;
/**
 * 计算两个三维向量之差。
 * @param a 被减向量。
 * @param b 减去的向量。
 * @returns 差向量 `a - b`。
 */
const sub = (a: Vec, b: Vec) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
/**
 * 沿方向向量从起点偏移指定参数距离。
 * @param a 起点。
 * @param d 方向向量。
 * @param t 偏移参数，与方向向量的长度成比例。
 * @returns 点 `a + d * t`。
 */
const at = (a: Vec, d: Vec, t: number) => ({ x: a.x + d.x * t, y: a.y + d.y * t, z: a.z + d.z * t });
/**
 * 计算两个三维向量的点积。
 * @param a 第一个向量。
 * @param b 第二个向量。
 * @returns 点积 `a · b`。
 */
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;
/**
 * 计算两个三维向量的叉积。
 * @param a 第一个向量。
 * @param b 第二个向量。
 * @returns 叉积向量 `a × b`。
 */
const cross = (a: Vec, b: Vec) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
/**
 * 计算三维向量的欧几里得长度。
 * @param v 待求长度的向量。
 * @returns 向量长度。
 */
const norm = (v: Vec) => Math.hypot(v.x, v.y, v.z);
/**
 * 计算三维向量的长度平方。
 * @param v 待求长度平方的向量。
 * @returns 长度平方 `v · v`。
 */
const sq = (v: Vec) => dot(v, v);
/**
 * 将数值限制到闭区间 `[min, max]` 内。
 * @param t 待限幅的数值。
 * @param min 区间下界，默认 0。
 * @param max 区间上界，默认 1。
 * @returns 限幅后的数值。
 */
const clamp = (t: number, min = 0, max = 1) => Math.max(min, Math.min(max, t));
/**
 * 将向量归一化为单位向量。
 * @param v 待归一化的向量。
 * @returns 单位向量；当长度为零或非有限时返回零向量。
 */
function unit(v: Vec): Vec {
    const n = norm(v);
    return n && Number.isFinite(n) ? { x: v.x / n, y: v.y / n, z: v.z / n } : zero;
}
/**
 * 将向量分量写入输出向量。
 * @param v 源向量。
 * @param out 接收写入的目标向量，省略时新建 `Vector3`。
 * @returns 写入后的目标向量 `out`。
 */
function write(v: Vec, out = new Vector3()): Vector3 {
    out.x = v.x; out.y = v.y; out.z = v.z;
    return out;
}
/**
 * 求点到闭线段的最近点。
 * @param p 查询点。
 * @param a 线段起点。
 * @param b 线段终点。
 * @returns 线段上距 `p` 最近的点；线段退化为点时返回该端点。
 */
function closestSegment(p: Vec, a: Vec, b: Vec): Vec {
    const d = sub(b, a), dd = sq(d), t = dot(sub(p, a), d);
    if (t <= 0 || !dd) return a;
    return t >= dd ? b : at(a, d, t / dd);
}
/**
 * 列出三角形的三条闭合边。
 * @param triangle 源三角形，提供顶点 `a`、`b`、`c`。
 * @returns 依次为边 `ab`、`bc`、`ca` 的线段数组。
 */
function edges(triangle: Triangle): Segment[] {
    const { a, b, c } = triangle;
    return [{ a, b }, { a: b, b: c }, { a: c, b: a }];
}
/**
 * 求点到三角形（含边界）的最近点，支持退化三角形。
 * @param p 查询点。
 * @param tri 目标三角形。
 * @returns 三角形上距 `p` 最近的点。
 */
function closestTriangle(p: Vec, tri: Triangle): Vec {
    const { a, b, c } = tri, ab = sub(b, a), ac = sub(c, a), ap = sub(p, a);
    const n = cross(ab, ac), nn = sq(n);
    // 投影位于面内时直接沿法线投影，否则只需比较三条闭边；共线或重合顶点也适用。
    if (nn > 0) {
        const v = dot(cross(ap, ac), n), w = dot(cross(ab, ap), n);
        if (v >= 0 && w >= 0 && v + w <= nn) return at(p, n, -dot(ap, n) / nn);
    }
    const x = closestSegment(p, a, b), y = closestSegment(p, b, c), z = closestSegment(p, c, a);
    const dx = sq(sub(p, x)), dy = sq(sub(p, y)), dz = sq(sub(p, z));
    return dx <= dy && dx <= dz ? x : dy <= dz ? y : z;
}
/**
 * 求点到轴对齐包围盒的最近点。
 * @param p 查询点。
 * @param box 目标轴对齐包围盒。
 * @returns 盒上距 `p` 最近的点；点在盒内时返回 `p` 的坐标。
 */
function closestBox(p: Vec, box: BoundingBox): Vec {
    const { min, max } = box;
    return { x: clamp(p.x, min.x, max.x), y: clamp(p.y, min.y, max.y), z: clamp(p.z, min.z, max.z) };
}
/**
 * 求点到球体的最近点。
 * @param p 查询点。
 * @param center 球心。
 * @param radius 球半径。
 * @returns 球面上距 `p` 最近的点；点在球内时返回 `p` 自身坐标。
 */
function closestBall(p: Vec, center: Vec, radius: number): Vec {
    const d = sub(p, center), length = norm(d);
    return length > radius ? at(center, d, radius / length) : p;
}

/**
 * 在参数矩形 [0,limit] × [0,1] 上最小化距离平方。先解内部驻点，再处理边界；
 * 方向叉积避免几乎平行时 |u|²|v|² - (u·v)² 的消减误差。
 * @param a 第一条线段的起点。
 * @param u 第一条线段的方向向量，长度不要求为 1。
 * @param limit 第一条线段参数 `s` 的上界；传入 `Infinity` 时表示无限射线。
 * @param segment 由 `a`、`b` 定义的线段结构，用于确定第二条线段。
 * @returns 最近点 `pointA`、`pointB`、对应参数 `s`、`t` 以及距离平方 `distanceSquared`。
 */
function closestPair(a: Vec, u: Vec, limit: number, segment: Segment) {
    const b = segment.a, v = sub(segment.b, b), w = sub(b, a);
    const uu = sq(u), vv = sq(v), uv = dot(u, v), uw = dot(u, w), vw = dot(v, w);
    const n = cross(u, v), nn = sq(n);
    let s = nn ? clamp(dot(cross(w, v), n) / nn, 0, limit) : 0;
    let t = vv ? (uv * s - vw) / vv : 0;
    if (!vv || t <= 0 || t >= 1) {
        t = clamp(t);
        s = uu ? clamp((uw + uv * t) / uu, 0, limit) : 0;
    }
    const pointA = at(a, u, s), pointB = at(b, v, t);
    return {
        /** 第一条线段上的最近点。 */
        pointA,
        /** 第二条线段上的最近点。 */
        pointB,
        /** 第一条线段的插值参数，范围为 `[0, limit]`。 */
        s,
        /** 第二条线段的插值参数，范围为 `[0, 1]`。 */
        t,
        /** 两最近点间的距离平方。 */
        distanceSquared: sq(sub(pointA, pointB))
    };
}
/**
 * 求两条线段上的最近点对。
 * @param a 第一条线段。
 * @param b 第二条线段。
 * @returns 最近点对及对应参数与距离平方。
 */
const segmentPair = (a: Segment, b: Segment) => closestPair(a.a, sub(a.b, a.a), 1, b);

/** 两条线段上的最近点；s、t 分别为两点从各自起点算起的插值系数。 */
export interface SegmentClosestPoints {
    /** 线段 `a` 上的最近点。 */
    pointA: Vector3;
    /** 线段 `b` 上的最近点。 */
    pointB: Vector3;
    /** `pointA` 在线段 `a` 上从起点算起的插值系数，范围为 `[0, 1]`。 */
    s: number;
    /** `pointB` 在线段 `b` 上从起点算起的插值系数，范围为 `[0, 1]`。 */
    t: number;
    /** 两最近点之间距离的平方。 */
    distanceSquared: number;
}

/** 世界空间最近点查询。球、盒和胶囊视为闭实体，内部点返回自身的坐标。 */
export class ClosestPoint {
    /**
     * 投影到无限直线；方向为零时取原点。
     * @param point 待投影的点。
     * @param line 目标无限直线，方向无需归一化。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 直线上的最近点。
     */
    static onLine(point: Vector3, line: Line3, out?: Vector3): Vector3 {
        const d = unit(line.direction);
        return write(at(line.origin, d, dot(sub(point, line.origin), d)), out);
    }
    /**
     * 投影到闭线段。
     * @param point 待投影的点。
     * @param segment 目标闭线段。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 线段上的最近点；线段退化为点时返回该端点。
     */
    static onSegment(point: Vector3, segment: Segment3, out?: Vector3): Vector3 {
        return write(closestSegment(point, segment.a, segment.b), out);
    }
    /**
     * 正交投影到 n·x + d = 0；零法线按无约束处理。
     * @param point 待投影的点。
     * @param plane 目标平面，法线无需是单位向量；零法线时直接返回原点坐标。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 平面上的最近点。
     */
    static onPlane(point: Vector3, plane: Plane, out?: Vector3): Vector3 {
        const n = unit(plane.normal);
        return write(n === zero ? point : at(point, n, -dot(point, n) - plane.d / norm(plane.normal)), out);
    }
    /**
     * 投影到三角形（包含边界），支持退化三角形。
     * @param point 待投影的点。
     * @param triangle 目标三角形。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 三角形上的最近点。
     */
    static onTriangle(point: Vector3, triangle: Triangle3, out?: Vector3): Vector3 {
        return write(closestTriangle(point, triangle), out);
    }
    /**
     * 球体上的最近点。
     * @param point 待投影的点。
     * @param sphere 目标球体（按闭实体处理）。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 球面上的最近点；点位于球内时返回其自身坐标。
     */
    static onSphere(point: Vector3, sphere: BoundingSphere, out?: Vector3): Vector3 {
        return write(closestBall(point, sphere.center, sphere.radius), out);
    }
    /**
     * 轴对齐包围盒上的最近点。
     * @param point 待投影的点。
     * @param box 目标轴对齐包围盒（按闭实体处理）。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 盒上的最近点；点位于盒内时返回其自身坐标。
     */
    static onBox(point: Vector3, box: BoundingBox, out?: Vector3): Vector3 {
        return write(closestBox(point, box), out);
    }
    /**
     * 在有向盒的局部正交基上逐轴限幅并变回世界坐标。
     * @param point 待投影的点。
     * @param box 目标有向包围盒（按闭实体处理）。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 有向盒上的最近点；点位于盒内时返回其自身坐标。
     */
    static onOBB(point: Vector3, box: OrientedBoundingBox, out?: Vector3): Vector3 {
        const axes = box.getAxes(), delta = sub(point, box.center);
        let result: Vec = box.center;
        for (let i = 0; i < 3; i++) {
            const h = box.halfExtents[keys[i]];
            result = at(result, axes[i], clamp(dot(delta, axes[i]), -h, h));
        }
        return write(result, out);
    }
    /**
     * 胶囊上的最近点；两端重合时等价于球体。
     * @param point 待投影的点。
     * @param capsule 目标胶囊（按闭实体处理），由轴线段与半径定义。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 胶囊表面上的最近点；点位于胶囊内时返回其自身坐标。
     */
    static onCapsule(point: Vector3, capsule: Capsule, out?: Vector3): Vector3 {
        return write(closestBall(point, closestSegment(point, capsule.a, capsule.b), capsule.radius), out);
    }
    /**
     * 两闭线段的最近点对，平行、相交或退化为点时同样有效。
     * @param a 第一条闭线段。
     * @param b 第二条闭线段。
     * @param out 可选的输出对象；省略时新建 `SegmentClosestPoints`，传入时其各字段会被覆盖写入。
     * @returns 包含两最近点、插值系数和距离平方的结果对象。
     */
    static betweenSegments(a: Segment3, b: Segment3, out?: SegmentClosestPoints): SegmentClosestPoints {
        const pair = segmentPair(a, b);
        const result = out ?? { pointA: new Vector3(), pointB: new Vector3(), s: 0, t: 0, distanceSquared: 0 };
        write(pair.pointA, result.pointA); write(pair.pointB, result.pointB);
        result.s = pair.s; result.t = pair.t; result.distanceSquared = pair.distanceSquared;
        return result;
    }
}

/** 非负世界距离。闭实体相交时返回零，Squared 后缀表示距离平方。 */
export class Distance {
    /**
     * 点到三角形的距离平方。
     * @param point 查询点。
     * @param triangle 目标三角形，支持退化情形。
     * @returns 点到三角形上最近点距离的平方。
     */
    static pointTriangleSquared(point: Vector3, triangle: Triangle3): number {
        return sq(sub(point, closestTriangle(point, triangle)));
    }
    /**
     * 点到三角形的距离。
     * @param point 查询点。
     * @param triangle 目标三角形，支持退化情形。
     * @returns 非负世界距离。
     */
    static pointTriangle(point: Vector3, triangle: Triangle3): number {
        return Math.sqrt(Distance.pointTriangleSquared(point, triangle));
    }
    /**
     * 点到线段的距离平方。
     * @param point 查询点。
     * @param segment 目标闭线段。
     * @returns 点到线段上最近点距离的平方。
     */
    static pointSegmentSquared(point: Vector3, segment: Segment3): number {
        return sq(sub(point, closestSegment(point, segment.a, segment.b)));
    }
    /**
     * 点到线段的距离。
     * @param point 查询点。
     * @param segment 目标闭线段。
     * @returns 非负世界距离。
     */
    static pointSegment(point: Vector3, segment: Segment3): number {
        return Math.sqrt(Distance.pointSegmentSquared(point, segment));
    }
    /**
     * 点到平面的无符号距离，法线不必为单位向量。
     * @param point 查询点。
     * @param plane 目标平面；零法线时返回 0。
     * @returns 点到平面的非负垂直距离。
     */
    static pointPlane(point: Vector3, plane: Plane): number {
        const length = norm(plane.normal);
        return length ? Math.abs(dot(point, unit(plane.normal)) + plane.d / length) : 0;
    }
    /**
     * 点到平面的距离平方。
     * @param point 查询点。
     * @param plane 目标平面。
     * @returns 点到平面距离的平方。
     */
    static pointPlaneSquared(point: Vector3, plane: Plane): number { return Distance.pointPlane(point, plane) ** 2; }
    /**
     * 两线段的距离平方。
     * @param a 第一条线段。
     * @param b 第二条线段。
     * @returns 两线段间最短距离的平方；相交时为零。
     */
    static segmentSegmentSquared(a: Segment3, b: Segment3): number { return segmentPair(a, b).distanceSquared; }
    /**
     * 两线段的距离。
     * @param a 第一条线段。
     * @param b 第二条线段。
     * @returns 两线段间的最短距离；相交时为零。
     */
    static segmentSegment(a: Segment3, b: Segment3): number { return Math.sqrt(Distance.segmentSegmentSquared(a, b)); }
    /**
     * 半射线到线段的距离平方；零方向射线视为点。
     * @param ray 查询射线，方向无需归一化。
     * @param segment 目标闭线段。
     * @returns 射线与线段间最短距离的平方。
     */
    static raySegmentSquared(ray: Ray, segment: Segment3): number {
        return closestPair(ray.position, unit(ray.direction), Infinity, segment).distanceSquared;
    }
    /**
     * 半射线到线段的距离。
     * @param ray 查询射线，方向无需归一化。
     * @param segment 目标闭线段。
     * @returns 射线与线段间的最短距离。
     */
    static raySegment(ray: Ray, segment: Segment3): number { return Math.sqrt(Distance.raySegmentSquared(ray, segment)); }
    /**
     * 球体到轴对齐盒的距离。
     * @param sphere 查询球体。
     * @param box 目标轴对齐包围盒。
     * @returns 两者间的非负最短距离；相交或包含时为零。
     */
    static sphereBox(sphere: BoundingSphere, box: BoundingBox): number {
        return Math.max(0, norm(sub(sphere.center, closestBox(sphere.center, box))) - sphere.radius);
    }
    /**
     * 球体到轴对齐盒的距离平方。
     * @param sphere 查询球体。
     * @param box 目标轴对齐包围盒。
     * @returns 球体到盒距离的平方。
     */
    static sphereBoxSquared(sphere: BoundingSphere, box: BoundingBox): number { return Distance.sphereBox(sphere, box) ** 2; }
    /**
     * 两胶囊的距离。
     * @param a 第一个胶囊。
     * @param b 第二个胶囊。
     * @returns 两胶囊表面间的最短距离；相交或相切时为零。
     */
    static capsuleCapsule(a: Capsule, b: Capsule): number {
        return Math.max(0, Math.sqrt(segmentPair(a, b).distanceSquared) - (a.radius + b.radius));
    }
    /**
     * 两胶囊的距离平方。
     * @param a 第一个胶囊。
     * @param b 第二个胶囊。
     * @returns 两胶囊间距离的平方。
     */
    static capsuleCapsuleSquared(a: Capsule, b: Capsule): number { return Distance.capsuleCapsule(a, b) ** 2; }
}

/** 射线命中记录。可反复作为出参传入，未命中时不改动。 */
export class RaycastHit {
    /** 从射线或线段起点量起的世界距离。 */
    distance = 0;
    /** 世界空间命中点。 */
    point = new Vector3();
    /** 几何法线，不随射线翻转；实体内部起射时为零。 */
    normal = new Vector3();
    /** 对应三角形顶点 a、b、c 的权重；非三角形命中为零。 */
    barycentric = new Vector3();
    /** 网格内的三角形序号，非网格查询为 -1。 */
    triangleIndex = -1;
    /** 由顶点纹理坐标插值得到，未提供纹理坐标时为空。 */
    uv?: Vector2;
    /** 射线是否从法线一侧进入。 */
    frontFace = false;
}

/** 三角形射线检测参数。默认使用双面 Möller–Trumbore。 */
export interface RaycastOptions {
    /** 三角形求交算法：`"moller-trumbore"`（默认，双面 Möller–Trumbore）或 `"watertight"`（共享边处使用一致的剪切投影）。 */
    algorithm?: "moller-trumbore" | "watertight";
    /** 是否剔除背面命中（法线背离射线方向）；默认 `false`，即双面检测。 */
    backfaceCulling?: boolean;
    /** 允许命中的最大世界距离（含端点）；默认 `Infinity`，不限制距离。 */
    maxDistance?: number;
}

/** 每三个索引（无索引时每三个顶点）构成一个三角形。 */
export interface TriangleMesh {
    /** 顶点列表，按每三个一组构成三角形。 */
    vertices: readonly Vector3[];
    /** 可选的顶点索引数组；省略时按顶点在 `vertices` 中的顺序每三个一组构成三角形。 */
    indices?: ArrayLike<number>;
    /** 可选的顶点纹理坐标；提供时必须与 `vertices` 等长，命中时按重心坐标插值出 `uv`。 */
    uvs?: readonly Vector2[];
}

/** 射线与单个图元求交得到的内部候选命中。 */
type Candidate = {
    /** 从射线起点量起的命中距离。 */
    distance: number;
    /** 命中处的几何法线，不随射线方向翻转。 */
    normal: Vec;
    /** 可选的命中点重心坐标权重，按三角形顶点 `a`、`b`、`c` 排列。 */
    barycentric?: Vec;
};
/**
 * 将内部候选命中写入公开的命中记录。
 * @param origin 射线或线段的起点。
 * @param direction 单位方向向量，用于判定是否从法线一侧进入。
 * @param candidate 内部候选命中；为 `null` 时直接返回 `null` 且不写出参。
 * @param out 可选输出命中记录；省略时新建 `RaycastHit`。
 * @param index 命中的网格三角形序号，默认 -1 表示非网格查询。
 * @param uv 可选的插值纹理坐标，写入命中记录。
 * @returns 写入后的命中记录；未命中时返回 `null`。
 */
function finish(origin: Vec, direction: Vec, candidate: Candidate | null, out?: RaycastHit, index = -1, uv?: Vector2): RaycastHit | null {
    if (!candidate) return null;
    const result = out ?? new RaycastHit(), { normal, distance, barycentric } = candidate;
    result.distance = Math.max(0, distance);
    result.frontFace = dot(direction, normal) < 0;
    result.point = write(at(origin, direction, result.distance), result.point);
    result.normal = write(normal, result.normal);
    result.barycentric = write(barycentric ?? zero, result.barycentric);
    result.triangleIndex = index;
    result.uv = uv;
    return result;
}

/**
 * 双面 Möller–Trumbore，先以未除行列式的重心坐标筛除外部点。
 * @param origin 射线起点。
 * @param d 单位方向向量。
 * @param tri 目标三角形。
 * @returns 候选命中（距离为世界距离）或 `null`。
 */
function moller(origin: Vec, d: Vec, tri: Triangle): Candidate | null {
    const { a, b, c } = tri;
    const ab = sub(b, a), ac = sub(c, a), p = cross(d, ac), det = dot(ab, p);
    if (det === 0) return null;
    const offset = sub(origin, a), v = dot(offset, p);
    if (det > 0 ? v < 0 || v > det : v > 0 || v < det) return null;
    const q = cross(offset, ab), w = dot(d, q);
    if (det > 0 ? w < 0 || v + w > det : w > 0 || v + w < det) return null;
    const distance = dot(ac, q) / det;
    return { distance, normal: unit(cross(ab, ac)), barycentric: { x: (det - v - w) / det, y: v / det, z: w / det } };
}

/**
 * 选择方向最大分量作为深度轴，再将射线剪切到该轴上。
 * 每条共享边都用同一对投影端点独立求行列式，倒序只改变符号，不在接缝处漏光。
 * @param origin 射线起点。
 * @param d 单位方向向量，且深度轴分量不为零。
 * @param tri 目标三角形。
 * @returns 候选命中或 `null`。
 */
function watertight(origin: Vec, d: Vec, tri: Triangle): Candidate | null {
    let k = Math.abs(d.x) > Math.abs(d.y) ? 0 : 1;
    if (Math.abs(d.z) > Math.abs(d[keys[k]])) k = 2;
    const x = keys[(k + 1) % 3], y = keys[(k + 2) % 3], z = keys[k];
    const sx = d[x] / d[z], sy = d[y] / d[z];
    const a = sub(tri.a, origin), b = sub(tri.b, origin), c = sub(tri.c, origin);
    const ax = a[x] - sx * a[z], ay = a[y] - sy * a[z];
    const bx = b[x] - sx * b[z], by = b[y] - sy * b[z];
    const cx = c[x] - sx * c[z], cy = c[y] - sy * c[z];
    const u = bx * cy - by * cx, v = cx * ay - cy * ax, w = ax * by - ay * bx;
    if (Math.min(u, v, w) < 0 && Math.max(u, v, w) > 0) return null;
    const det = u + v + w;
    if (det === 0) return null;
    const barycentric = { x: u / det, y: v / det, z: w / det };
    const distance = (barycentric.x * a[z] + barycentric.y * b[z] + barycentric.z * c[z]) / d[z];
    const normal = unit(cross(sub(tri.b, tri.a), sub(tri.c, tri.a)));
    return { distance, normal, barycentric };
}

/**
 * 用所选算法对单个三角形执行射线检测，并筛选距离范围与朝向。
 * @param origin 射线起点。
 * @param d 单位方向向量。
 * @param tri 目标三角形。
 * @param options 射线检测选项，控制算法、背面剔除与最大距离。
 * @returns 有效候选命中或 `null`。
 */
function castTriangle(origin: Vec, d: Vec, tri: Triangle, options: RaycastOptions): Candidate | null {
    if (d === zero) return null;
    const hit = options.algorithm === "watertight" ? watertight(origin, d, tri) : moller(origin, d, tri);
    if (!hit || !(hit.distance >= 0 && hit.distance <= (options.maxDistance ?? Infinity)) || !Number.isFinite(hit.distance)) return null;
    const facing = dot(d, hit.normal);
    return facing === 0 || (options.backfaceCulling && facing > 0) ? null : hit;
}

/**
 * 求球体的入射根。用垂距求半弦长，避免远距离相切时大数平方相减。
 * @param origin 射线起点。
 * @param d 单位方向向量。
 * @param center 球心。
 * @param radius 球半径。
 * @returns 入射候选命中；起点在球内时距离为零，未命中或方向无效时返回 `null`。
 */
function castBall(origin: Vec, d: Vec, center: Vec, radius: number): Candidate | null {
    const offset = sub(origin, center), length = norm(offset);
    if (length <= radius) return { distance: 0, normal: length === radius ? unit(offset) : zero };
    const along = -dot(offset, d);
    if (d === zero || along < 0) return null;
    const h = norm(cross(offset, d));
    if (h > radius) return null;
    const distance = Math.max(0, along - Math.sqrt((radius - h) * (radius + h)));
    return { distance, normal: unit(at(offset, d, distance)) };
}

/**
 * 求射线与胶囊或圆柱的最近交点。
 * @param origin 射线起点。
 * @param d 单位方向向量。
 * @param shape 胶囊或圆柱，提供轴线端点 `a`、`b` 与半径 `radius`。
 * @param rounded 为 `true` 时两端按半球处理（胶囊）；为 `false` 时按平底盖处理（圆柱）。
 * @returns 最近候选命中或 `null`。
 */
function castRound(origin: Vec, d: Vec, shape: Capsule | Cylinder, rounded: boolean): Candidate | null {
    const { a, b, radius } = shape;
    const ab = sub(b, a), height = norm(ab), axis = unit(ab);
    if (!height) return castBall(origin, d, a, radius);
    const offset = sub(origin, a), z = dot(offset, axis), dz = dot(d, axis);
    const radial = at(offset, axis, -z), dr = at(d, axis, -dz), r = norm(radial);
    if (z >= 0 && z <= height && r <= radius) {
        let normal = r === radius ? unit(radial) : zero;
        if (!rounded && (z === 0 || z === height)) normal = z === 0 ? sub(zero, axis) : axis;
        return { distance: 0, normal };
    }
    let best: Candidate | null = null;
    // 圆柱侧壁的入射根；若先穿过底面或半球，由后面的端部测试选取更近的根。
    const speed = norm(dr);
    if (speed && r >= radius) {
        const u = unit(dr), h = norm(cross(radial, u));
        if (h <= radius) {
            const distance = (-dot(radial, u) - Math.sqrt((radius - h) * (radius + h))) / speed;
            const axial = z + distance * dz;
            if (distance >= 0 && axial >= 0 && axial <= height) best = { distance, normal: unit(at(radial, dr, distance)) };
        }
    }
    if (rounded) {
        for (const center of [a, b]) {
            const hit = castBall(origin, d, center, radius);
            if (hit && (!best || hit.distance < best.distance)) best = hit;
        }
    } else if (dz) {
        const distance = ((dz > 0 ? 0 : height) - z) / dz;
        if (distance >= 0 && (!best || distance < best.distance) && norm(at(radial, dr, distance)) <= radius) {
            best = { distance, normal: dz > 0 ? sub(zero, axis) : axis };
        }
    }
    return best;
}

/**
 * 求线段与三角形表面的首个交点；共面线段可整段位于面内，也可能只触及某个顶点。
 * @param segment 查询线段。
 * @param tri 目标三角形。
 * @returns 沿线段 `a → b` 的首个候选命中；不相交时返回 `null`。
 */
function segmentFace(segment: Segment, tri: Triangle): Candidate | null {
    const u = sub(segment.b, segment.a), length = norm(u);
    // 直接使用线段参数，不先归一化方向。端点处的舍入误差可能使 t 略超出 [0,1]。
    const direct = length ? watertight(segment.a, u, tri) : null;
    if (direct && direct.distance >= -roundoff && direct.distance <= 1 + roundoff && dot(u, direct.normal) !== 0) {
        direct.distance = clamp(direct.distance) * length;
        return direct;
    }
    const ab = sub(tri.b, tri.a), ac = sub(tri.c, tri.a), n = cross(ab, ac), nn = sq(n);
    const tolerance = roundoff * Math.max(norm(ab), norm(ac), length);
    const offset = sub(segment.a, tri.a);
    if (nn && (Math.abs(dot(n, offset)) > norm(n) * tolerance || Math.abs(dot(n, u)) > norm(n) * tolerance)) return null;
    const normal = unit(n);
    if (nn) {
        const v = dot(cross(offset, ac), n) / nn, w = dot(cross(ab, offset), n) / nn;
        if (v >= 0 && w >= 0 && v + w <= 1) return { distance: 0, normal, barycentric: { x: 1 - v - w, y: v, z: w } };
    }
    let best: Candidate | null = null;
    const sides = edges(tri);
    for (let i = 0; i < 3; i++) {
        const pair = segmentPair(segment, sides[i]), distance = pair.s * length;
        if (pair.distanceSquared > tolerance ** 2 || (best && distance >= best.distance)) continue;
        const barycentric = { ...zero };
        barycentric[keys[i]] = 1 - pair.t;
        barycentric[keys[(i + 1) % 3]] = pair.t;
        best = { distance, normal, barycentric };
    }
    return best;
}

/** 闭边界相交检测。射线/线段返回最近命中或 null，方向无需归一化，失败不写出参。 */
export class Intersection {
    /**
     * 双面射线与三角形；参数可直接传出参，或先传选项再传出参。零方向和共面射线无唯一穿刺点。
     * @param ray 查询射线，方向无需归一化。
     * @param triangle 目标三角形。
     * @param options 射线检测选项；也可以直接传入 `RaycastHit` 作为出参，此时按默认选项检测。
     * @param out 可选输出命中记录；省略或复用 `options` 传入的命中对象时写入该对象。
     * @returns 命中记录；未命中时返回 `null`。
     */
    static rayTriangle(ray: Ray, triangle: Triangle3, options: RaycastOptions | RaycastHit = {}, out?: RaycastHit): RaycastHit | null {
        if ("distance" in options) { out = options; options = {}; }
        const d = unit(ray.direction);
        return finish(ray.position, d, castTriangle(ray.position, d, triangle, options), out);
    }

    /**
     * 在共享边处使用一致的剪切投影判定。
     * @param ray 查询射线，方向无需归一化。
     * @param triangle 目标三角形。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 命中记录；未命中时返回 `null`。
     */
    static rayTriangleWatertight(ray: Ray, triangle: Triangle3, out?: RaycastHit): RaycastHit | null {
        return Intersection.rayTriangle(ray, triangle, { algorithm: "watertight" }, out);
    }

    /**
     * 胶囊由中间圆柱和两个球帽构成，轴长为零时按球检测。
     * @param ray 查询射线，方向无需归一化。
     * @param capsule 目标胶囊，由轴线段端点与半径定义。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 最近命中记录；未命中时返回 `null`。
     */
    static rayCapsule(ray: Ray, capsule: Capsule, out?: RaycastHit): RaycastHit | null {
        const d = unit(ray.direction);
        return finish(ray.position, d, castRound(ray.position, d, capsule, true), out);
    }

    /**
     * 有限圆柱，含平底盖；轴长为零、无法定义底面时按球检测。
     * @param ray 查询射线，方向无需归一化。
     * @param cylinder 目标圆柱，由轴线段端点与半径定义。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 最近命中记录；未命中时返回 `null`。
     */
    static rayCylinder(ray: Ray, cylinder: Cylinder, out?: RaycastHit): RaycastHit | null {
        const d = unit(ray.direction);
        return finish(ray.position, d, castRound(ray.position, d, cylinder, false), out);
    }

    /**
     * 在有向盒局部正交基上执行平板裁剪；平行于某个面时不做除法。
     * @param ray 查询射线，方向无需归一化。
     * @param box 目标有向包围盒。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 最近命中记录；未命中时返回 `null`。
     */
    static rayOBB(ray: Ray, box: OrientedBoundingBox, out?: RaycastHit): RaycastHit | null {
        const d = unit(ray.direction), delta = sub(ray.position, box.center), axes = box.getAxes();
        let near = 0, far = Infinity, normal: Vec = zero;
        for (let i = 0; i < 3; i++) {
            const axis = axes[i], p = dot(delta, axis), v = dot(d, axis), h = box.halfExtents[keys[i]];
            if (!v) {
                if (Math.abs(p) > h) return null;
                continue;
            }
            const t0 = (-h - p) / v, t1 = (h - p) / v, entry = Math.min(t0, t1);
            if (entry >= near) { near = entry; normal = v > 0 ? sub(zero, axis) : axis; }
            far = Math.min(far, Math.max(t0, t1));
            if (near > far) return null;
        }
        return finish(ray.position, d, { distance: near, normal }, out);
    }

    /**
     * 求三角形列表或索引网格的最近命中；距离相同保留先出现的面。
     * 有顶点 UV 时以重心坐标插值。无效索引或不完整的三角形会抛出 RangeError。
     * @param ray 查询射线，方向无需归一化。
     * @param mesh 三角形列表或带顶点、可选索引与 UV 的三角形网格。
     * @param options 射线检测选项；也可以直接传入 `RaycastHit` 作为出参，此时按默认选项检测。
     * @param out 可选输出命中记录；省略或复用 `options` 传入的命中对象时写入该对象。
     * @returns 最近命中记录；未命中时返回 `null`。
     */
    static rayMesh(ray: Ray, mesh: readonly Triangle3[] | TriangleMesh, options: RaycastOptions | RaycastHit = {}, out?: RaycastHit): RaycastHit | null {
        if ("distance" in options) { out = options; options = {}; }
        const d = unit(ray.direction);
        let best: Candidate | null = null, index = -1, uv: Vector2 | undefined;
        if ("vertices" in mesh) {
            const { vertices, indices, uvs } = mesh, count = indices?.length ?? vertices.length;
            if (count % 3 || (uvs && uvs.length !== vertices.length)) throw new RangeError("网格顶点、索引或 UV 数量不匹配。");
            for (let i = 0; i < count; i += 3) {
                const a = vertices[indices ? indices[i] : i], b = vertices[indices ? indices[i + 1] : i + 1], c = vertices[indices ? indices[i + 2] : i + 2];
                if (!a || !b || !c) throw new RangeError("网格顶点索引越界。");
                const hit = castTriangle(ray.position, d, { a, b, c }, options);
                if (hit && (!best || hit.distance < best.distance)) { best = hit; index = i / 3; }
            }
            if (best && uvs) {
                const i = index * 3, { x, y, z } = best.barycentric!;
                const a = uvs[indices ? indices[i] : i], b = uvs[indices ? indices[i + 1] : i + 1], c = uvs[indices ? indices[i + 2] : i + 2];
                uv = out?.uv ?? new Vector2();
                uv.x = x * a.x + y * b.x + z * c.x;
                uv.y = x * a.y + y * b.y + z * c.y;
            }
        } else {
            for (let i = 0; i < mesh.length; i++) {
                const hit = castTriangle(ray.position, d, mesh[i], options);
                if (hit && (!best || hit.distance < best.distance)) { best = hit; index = i; }
            }
        }
        return finish(ray.position, d, best, out, index, uv);
    }

    /**
     * 闭线段与三角形；共面时返回沿 a→b 的首个交点。
     * @param segment 查询闭线段。
     * @param triangle 目标三角形。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 命中记录；不相交时返回 `null`。
     */
    static segmentTriangle(segment: Segment3, triangle: Triangle3, out?: RaycastHit): RaycastHit | null {
        return finish(segment.a, unit(sub(segment.b, segment.a)), segmentFace(segment, triangle), out);
    }

    /**
     * 闭线段与球体；起点在球内时距离为零。
     * @param segment 查询闭线段。
     * @param sphere 目标球体。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 命中记录；未命中时返回 `null`。
     */
    static segmentSphere(segment: Segment3, sphere: BoundingSphere, out?: RaycastHit): RaycastHit | null {
        const v = sub(segment.b, segment.a), d = unit(v), hit = castBall(segment.a, d, sphere.center, sphere.radius);
        const length = norm(v);
        if (!hit || hit.distance > length * (1 + roundoff)) return null;
        hit.distance = Math.min(hit.distance, length);
        return finish(segment.a, d, hit, out);
    }

    /**
     * 球体与三角形。
     * @param sphere 查询球体。
     * @param triangle 目标三角形，支持退化情形。
     * @returns 相交或包含时返回 `true`。
     */
    static sphereTriangle(sphere: BoundingSphere, triangle: Triangle3): boolean {
        return Distance.pointTriangleSquared(sphere.center, triangle) <= sphere.radius ** 2;
    }

    /**
     * 球体与胶囊，含相切。
     * @param sphere 查询球体。
     * @param capsule 目标胶囊。
     * @returns 相交或相切时返回 `true`。
     */
    static sphereCapsule(sphere: BoundingSphere, capsule: Capsule): boolean {
        return sq(sub(sphere.center, closestSegment(sphere.center, capsule.a, capsule.b))) <= (sphere.radius + capsule.radius) ** 2;
    }

    /**
     * 两胶囊，含平行或退化的中轴。
     * @param a 第一个胶囊。
     * @param b 第二个胶囊。
     * @returns 相交或相切时返回 `true`。
     */
    static capsuleCapsule(a: Capsule, b: Capsule): boolean {
        return segmentPair(a, b).distanceSquared <= (a.radius + b.radius) ** 2;
    }

    /**
     * 胶囊与三角形相交检测；中轴穿面、端点到面和中轴到三条边覆盖全部最近特征。
     * @param capsule 查询胶囊。
     * @param triangle 目标三角形。
     * @returns 相交或相切时返回 `true`。
     */
    static capsuleTriangle(capsule: Capsule, triangle: Triangle3): boolean {
        const rr = capsule.radius ** 2;
        return Distance.pointTriangleSquared(capsule.a, triangle) <= rr || Distance.pointTriangleSquared(capsule.b, triangle) <= rr
            || segmentFace(capsule, triangle) !== null || edges(triangle).some(edge => segmentPair(capsule, edge).distanceSquared <= rr);
    }

    /**
     * 轴对齐盒与三角形的 13 轴 SAT 测试；退化三角形也适用。
     * @param box 查询轴对齐包围盒。
     * @param triangle 目标三角形。
     * @returns 相交或包含时返回 `true`。
     */
    static boxTriangle(box: BoundingBox, triangle: Triangle3): boolean {
        const half = at(zero, sub(box.max, box.min), 0.5), center = at(box.min, half, 1);
        const a = sub(triangle.a, center), b = sub(triangle.b, center), c = sub(triangle.c, center);
        const ab = sub(b, a), bc = sub(c, b), ca = sub(a, c);
        /**
         * 判断三角形与盒中心在给定轴上的投影是否分离。
         * @param axis 待测试的分离轴，无需归一化。
         * @returns 两者投影存在间隙时返回 `true`。
         */
        function separated(axis: Vec) {
            const p = dot(a, axis), q = dot(b, axis), r = dot(c, axis);
            const radius = (Math.abs(axis.x) * half.x + Math.abs(axis.y) * half.y + Math.abs(axis.z) * half.z) * (1 + roundoff);
            return Math.min(p, q, r) > radius || Math.max(p, q, r) < -radius;
        }
        if (separated(cross(ab, bc))) return false;
        for (const key of keys) {
            const axis = { ...zero, [key]: 1 };
            if (separated(axis) || separated(cross(axis, ab)) || separated(cross(axis, bc)) || separated(cross(axis, ca))) return false;
        }
        return true;
    }

    /**
     * 两个有向盒的 15 轴 SAT 检测。
     * @param a 第一个有向盒。
     * @param b 第二个有向盒。
     * @returns 相交或包含时返回 `true`。
     */
    static obbObb(a: OrientedBoundingBox, b: OrientedBoundingBox): boolean { return SAT.obbObb(a, b); }

    /**
     * 双向检测每条边与对面的交点，覆盖共面包含、共边和退化为线段的情形。
     * @param a 第一个三角形。
     * @param b 第二个三角形。
     * @returns 两三角形相交或接触时返回 `true`。
     */
    static triangleTriangle(a: Triangle3, b: Triangle3): boolean {
        return edges(a).some(edge => segmentFace(edge, b) !== null) || edges(b).some(edge => segmentFace(edge, a) !== null);
    }
}
