import { Vector3 } from './vector3.js';
import { Quaternion } from './quaternion.js';
import { BoundingBox } from './bounding-box.js';
import { BoundingSphere } from './bounding-sphere.js';
import type BoundingFrustum from './bounding-frustum.js';

const EPS = 1e-9;
/**
 * 将两个三维向量逐分量相加。
 * @param a 第一个向量。
 * @param b 第二个向量。
 * @returns 和向量 `a + b`。
 */
const add = (a: Vector3, b: Vector3) => Vector3.add(a, b);
/**
 * 求两个三维向量的差。
 * @param a 被减向量。
 * @param b 减数向量。
 * @returns 差向量 `a - b`。
 */
const sub = (a: Vector3, b: Vector3) => Vector3.subtract(a, b);
/**
 * 将三维向量按标量缩放。
 * @param a 待缩放向量。
 * @param n 缩放系数。
 * @returns 缩放后的新向量 `a * n`。
 */
const mul = (a: Vector3, n: number) => Vector3.multiply(a, n);
/**
 * 计算两个三维向量的点积。
 * @param a 第一个向量。
 * @param b 第二个向量。
 * @returns 标量点积 `a · b`。
 */
const dot = (a: Vector3, b: Vector3) => Vector3.dot(a, b);
/**
 * 计算两个三维向量的叉积。
 * @param a 第一个向量。
 * @param b 第二个向量。
 * @returns 同时垂直于两者的叉积向量 `a × b`。
 */
const cross = (a: Vector3, b: Vector3) => Vector3.cross(a, b);
/**
 * 计算三维向量的欧氏长度。
 * @param a 待求长度的向量。
 * @returns 向量的模长。
 */
const len = (a: Vector3) => Math.hypot(a.x, a.y, a.z);
/**
 * 沿方向向量缩放并偏移三维点。
 * @param p 起点。
 * @param d 方向向量，不必归一化。
 * @param t 沿 `d` 的缩放系数。
 * @returns 新位置 `p + d * t`。
 */
const offset = (p: Vector3, d: Vector3, t: number) => add(p, mul(d, t));
/**
 * 计算三点确定的有向面法线，未归一化。
 * @param a 三角形第一个顶点。
 * @param b 三角形第二个顶点。
 * @param c 三角形第三个顶点。
 * @returns 叉积 `(b - a) × (c - a)`，长度等于三角形面积的两倍。
 */
const normal = (a: Vector3, b: Vector3, c: Vector3) => cross(sub(b, a), sub(c, a));
/**
 * 计算四点构成的标量三重积。
 * @param a 参考点。
 * @param b 第二个点。
 * @param c 第三个点。
 * @param d 第四个点。
 * @returns `normal(a, b, c) · (d - a)`，其绝对值的六分之一为四面体体积。
 */
const triple = (a: Vector3, b: Vector3, c: Vector3, d: Vector3) => dot(normal(a, b, c), sub(d, a));

/**
 * 将三维向量归一化为单位向量。
 * @param v 待归一化的向量。
 * @returns 与 `v` 同向的单位向量；`v` 长度为零时返回零向量。
 */
function unit(v: Vector3): Vector3 {
    const l = len(v);
    return l ? mul(v, 1 / l) : Vector3.zero;
}

/**
 * 计算点在直线 `a + d * t` 上的投影参数。
 * @param p 待投影的点。
 * @param a 直线上的基准点。
 * @param d 直线的方向向量。
 * @returns 投影参数 `t`；方向向量长度为零时返回 `0`。
 */
function project(p: Vector3, a: Vector3, d: Vector3): number {
    const s = dot(d, d);
    return s ? dot(sub(p, a), d) / s : 0;
}

/**
 * 在点集中寻找沿指定方向最远的支撑点。
 * @param vertices 非空点集；点集为空时会抛出 `RangeError`。
 * @param d 支撑方向，不必归一化。
 * @returns 投影最大的顶点坐标副本。
 */
function extreme(vertices: Vector3[], d: Vector3): Vector3 {
    if (!vertices.length) throw new RangeError('空点集没有支撑点。');
    let v = vertices[0];
    for (const p of vertices) {
        if ((p.x - v.x) * d.x + (p.y - v.y) * d.y + (p.z - v.z) * d.z > 0) v = p;
    }
    return new Vector3(v.x, v.y, v.z);
}

/**
 * 单次遍历计算点集的轴对齐包围盒，不展开顶点数组，适合大型网格。
 * @param points 顶点位置迭代器；必须非空且所有坐标有限。
 * @returns 覆盖全部顶点的 `BoundingBox`；点集为空或含非有限坐标时抛出 `RangeError`。
 */
function bounds(points: Iterable<Vector3>): BoundingBox {
    let x0 = Infinity,
        y0 = Infinity,
        z0 = Infinity;
    let x1 = -Infinity,
        y1 = -Infinity,
        z1 = -Infinity;
    for (const { x, y, z } of points) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        z0 = Math.min(z0, z);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
        z1 = Math.max(z1, z);
    }
    if (![x0, y0, z0, x1, y1, z1].every(Number.isFinite)) throw new RangeError('点集不能为空，坐标必须有限。');
    return new BoundingBox(new Vector3(x0, y0, z0), new Vector3(x1, y1, z1));
}

/** 参数直线 origin + t * direction，方向不必归一化。 */
export class Line3 {
    /**
     * 创建三维直线。
     * @param origin 直线经过的基准点。
     * @param direction 直线的方向向量，不必归一化。
     */
    constructor(
        /** 直线经过的基准点。 */
        public origin: Vector3,
        /** 直线的方向向量，不必归一化。 */
        public direction: Vector3
    ) {}
    /**
     * 通过两个点构造直线。
     * @param a 直线经过的第一个点。
     * @param b 直线经过的第二个点；与 `a` 重合时得到退化直线。
     * @returns 从 `a` 指向 `b` 的新直线。
     */
    static fromPoints(a: Vector3, b: Vector3) {
        return new Line3(a, sub(b, a));
    }
    /**
     * 求直线在参数 `t` 处的位置。
     * @param t 参数值，`0` 对应基准点，`1` 对应沿方向前进一个方向向量。
     * @returns 位置向量 `origin + direction * t`。
     */
    pointAt(t: number) {
        return offset(this.origin, this.direction, t);
    }
    /**
     * 求直线上距指定点最近的点。
     * @param p 查询点。
     * @returns 该点在直线上的正交投影；退化直线返回基准点。
     */
    closestPoint(p: Vector3) {
        return this.pointAt(project(p, this.origin, this.direction));
    }
    /**
     * 计算指定点到直线的距离。
     * @param p 查询点。
     * @returns 非负欧氏距离。
     */
    distanceTo(p: Vector3) {
        return Vector3.distance(this.closestPoint(p), p);
    }
    /**
     * 判断点是否位于直线上或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离容差，默认为 `1e-9`。
     * @returns 到直线的距离不超过 `epsilon` 时为 `true`。
     */
    contains(p: Vector3, epsilon = EPS) {
        return this.distanceTo(p) <= epsilon;
    }
    /**
     * 判断直线是否退化。
     * @param epsilon 方向向量长度容差，默认为 `1e-9`。
     * @returns 方向向量长度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return len(this.direction) <= epsilon;
    }
}

/** 闭线段，端点对应参数 0 和 1。 */
export class Segment3 {
    /**
     * 创建三维闭线段。
     * @param a 起点。
     * @param b 终点。
     */
    constructor(
        /** 线段的起点，对应参数 `0`。 */
        public a: Vector3,
        /** 线段的终点，对应参数 `1`。 */
        public b: Vector3
    ) {}
    /**
     * 获取从起点指向终点的方向向量。
     * @returns 新向量 `b - a`。
     */
    get direction() {
        return sub(this.b, this.a);
    }
    /**
     * 获取线段中点。
     * @returns 参数 `0.5` 处的点。
     */
    get center() {
        return this.pointAt(0.5);
    }
    /**
     * 求线段参数方程在 `t` 处的位置。
     * @param t 线性插值参数，`0` 对应 `a`，`1` 对应 `b`，不限制在区间内。
     * @returns 位置向量 `a + (b - a) * t`。
     */
    pointAt(t: number) {
        return offset(this.a, this.direction, t);
    }
    /**
     * 计算线段长度。
     * @returns 两端点之间的欧氏距离。
     */
    length() {
        return Vector3.distance(this.a, this.b);
    }
    /**
     * 计算线段长度的平方。
     * @returns 两端点距离的平方，避免开方开销。
     */
    lengthSquared() {
        return Vector3.distanceSquared(this.a, this.b);
    }
    /**
     * 求线段上距指定点最近的点。
     * @param p 查询点。
     * @returns 投影参数被限制在 `[0, 1]` 的最近点。
     */
    closestPoint(p: Vector3) {
        const d = this.direction;
        return offset(this.a, d, Math.max(0, Math.min(1, project(p, this.a, d))));
    }
    /**
     * 计算指定点到线段的最短距离。
     * @param p 查询点。
     * @returns 非负欧氏距离。
     */
    distanceTo(p: Vector3) {
        return Vector3.distance(this.closestPoint(p), p);
    }
    /**
     * 判断点是否在线段上或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离容差，默认为 `1e-9`。
     * @returns 到线段的距离不超过 `epsilon` 时为 `true`。
     */
    contains(p: Vector3, epsilon = EPS) {
        return this.distanceTo(p) <= epsilon;
    }
    /**
     * 判断线段是否退化。
     * @param epsilon 长度容差，默认为 `1e-9`。
     * @returns 线段长度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return this.length() <= epsilon;
    }
    /**
     * 求线段的最小轴对齐包围盒。
     * @returns 包住两个端点的 `BoundingBox`。
     */
    getBounds() {
        return bounds([this.a, this.b]);
    }
    /**
     * 求线段沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的端点副本。
     */
    support(d: Vector3) {
        return extreme([this.a, this.b], d);
    }
}

/** 三维三角形，按右手法则确定正面。 */
export class Triangle3 {
    /**
     * 创建三维三角形。
     * @param a 第一个顶点。
     * @param b 第二个顶点。
     * @param c 第三个顶点。
     */
    constructor(
        /** 三角形第一个顶点。 */
        public a: Vector3,
        /** 三角形第二个顶点。 */
        public b: Vector3,
        /** 三角形第三个顶点。 */
        public c: Vector3
    ) {}
    /**
     * 按顶点顺序获取三个顶点。
     * @returns 包含 `a`、`b`、`c` 的顶点数组。
     */
    get vertices() {
        return [this.a, this.b, this.c];
    }
    /**
     * 获取三角形重心。
     * @returns 三个顶点的算术平均位置。
     */
    get center() {
        return this.pointAt(1 / 3, 1 / 3);
    }
    /**
     * 计算三角形的单位法线。
     * @returns 按右手定则指向正面外侧的单位法线；退化三角形返回零向量。
     */
    normal() {
        return unit(normal(this.a, this.b, this.c));
    }
    /**
     * 计算三角形面积。
     * @returns 三条边围成的面积。
     */
    area() {
        return len(normal(this.a, this.b, this.c)) / 2;
    }
    /**
     * 计算三角形周长。
     * @returns 三条边长之和。
     */
    perimeter() {
        return Vector3.distance(this.a, this.b) + Vector3.distance(this.b, this.c) + Vector3.distance(this.c, this.a);
    }
    /**
     * 判断三角形是否退化。
     * @param epsilon 面积容差，默认为 `1e-9`。
     * @returns 面积不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return this.area() <= epsilon;
    }
    /**
     * 求三角形仿射参数对应的点。
     * @param u 沿边 `b - a` 的权重。
     * @param v 沿边 `c - a` 的权重。
     * @returns 点 `a + u * (b - a) + v * (c - a)`。
     */
    pointAt(u: number, v: number) {
        return add(this.a, add(mul(sub(this.b, this.a), u), mul(sub(this.c, this.a), v)));
    }
    /**
     * 判断点是否位于三角形内或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离与边界容差，默认为 `1e-9`。
     * @returns 点在三角形面上或边界容差内时为 `true`；退化三角形按三条边判断。
     */
    contains(p: Vector3, epsilon = EPS) {
        const n = this.normal(),
            v = this.vertices;
        if (!len(n)) return v.some((a, i) => new Segment3(a, v[(i + 1) % 3]).contains(p, epsilon));
        if (Math.abs(dot(sub(p, this.a), n)) > epsilon) return false;
        return v.every((a, i) => {
            const edge = sub(v[(i + 1) % 3], a);
            return dot(cross(edge, sub(p, a)), n) >= -epsilon * len(edge);
        });
    }
    /**
     * 求三角形的最小轴对齐包围盒。
     * @returns 覆盖三个顶点的 `BoundingBox`。
     */
    getBounds() {
        return bounds(this.vertices);
    }
    /**
     * 求三角形沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的顶点副本。
     */
    support(d: Vector3) {
        return extreme(this.vertices, d);
    }
}

/** 按边界顺序给出的凸四边形，沿 a-c 剖分。 */
export class Quad {
    /**
     * 创建凸四边形。
     * @param a 第一个顶点。
     * @param b 第二个顶点。
     * @param c 第三个顶点。
     * @param d 第四个顶点。
     */
    constructor(
        /** 四边形第一个顶点。 */
        public a: Vector3,
        /** 四边形第二个顶点。 */
        public b: Vector3,
        /** 四边形第三个顶点。 */
        public c: Vector3,
        /** 四边形第四个顶点。 */
        public d: Vector3
    ) {}
    /**
     * 按边界顺序获取四个顶点。
     * @returns 包含 `a`、`b`、`c`、`d` 的顶点数组。
     */
    get vertices() {
        return [this.a, this.b, this.c, this.d];
    }
    /**
     * 获取四边形中心。
     * @returns 四个顶点坐标的算术平均位置。
     */
    get center() {
        return mul(add(add(this.a, this.b), add(this.c, this.d)), 0.25);
    }
    /**
     * 沿对角线 `a-c` 将四边形剖分为两个三角形。
     * @returns 三角形 `(a, b, c)` 与 `(a, c, d)` 组成的新数组。
     */
    triangles() {
        return [new Triangle3(this.a, this.b, this.c), new Triangle3(this.a, this.c, this.d)];
    }
    /**
     * 计算四边形面积。
     * @returns 两个剖分三角形面积之和。
     */
    area() {
        return this.triangles().reduce((s, t) => s + t.area(), 0);
    }
    /**
     * 计算四边形周长。
     * @returns 四条边长之和。
     */
    perimeter() {
        return this.vertices.reduce((s, a, i, v) => s + Vector3.distance(a, v[(i + 1) % 4]), 0);
    }
    /**
     * 判断点是否位于四边形内或容差范围内。
     * @param p 查询点。
     * @param epsilon 三角形边界容差，默认为 `1e-9`。
     * @returns 点位于任一剖分三角形内或边界容差内时为 `true`。
     */
    contains(p: Vector3, epsilon = EPS) {
        return this.triangles().some((t) => t.contains(p, epsilon));
    }
    /**
     * 判断四边形是否退化。
     * @param epsilon 面积容差，默认为 `1e-9`。
     * @returns 面积不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return this.area() <= epsilon;
    }
    /**
     * 求四边形的最小轴对齐包围盒。
     * @returns 覆盖四个顶点的 `BoundingBox`。
     */
    getBounds() {
        return bounds(this.vertices);
    }
    /**
     * 求四边形沿指定方向的支撑点。
     * @param direction 支撑方向，不必归一化。
     * @returns 投影最大的顶点副本。
     */
    support(direction: Vector3) {
        return extreme(this.vertices, direction);
    }
}

/** 三维轴对称实体的抽象基类，以有向线段 `a-b` 为轴，轴长由 `length` 给出。 */
abstract class AxialSolid {
    /**
     * 初始化轴对称实体。
     * @param a 轴线起点。
     * @param b 轴线终点。
     * @param radius 非负有限半径；非法值会抛出 `RangeError`。
     */
    constructor(
        /** 轴线起点。 */
        public a: Vector3,
        /** 轴线终点。 */
        public b: Vector3,
        /** 轴对称截面的半径。 */
        public radius: number
    ) {
        if (radius < 0 || !Number.isFinite(radius)) throw new RangeError('半径必须为非负有限数。');
    }
    /**
     * 获取轴线中点。
     * @returns 线段 `a-b` 的中点。
     */
    get center() {
        return new Segment3(this.a, this.b).center;
    }
    /**
     * 获取轴向高度，与 `length()` 相等。
     * @returns 两端点之间的欧氏距离。
     */
    get height() {
        return this.length();
    }
    /**
     * 计算轴向长度。
     * @returns 两端点 `a` 与 `b` 之间的欧氏距离。
     */
    length() {
        return Vector3.distance(this.a, this.b);
    }
    /**
     * 判断实体是否退化。
     * @param epsilon 半径与高度容差，默认为 `1e-9`。
     * @returns 半径或轴向高度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return this.radius <= epsilon || this.height <= epsilon;
    }
    /**
     * 获取归一化的轴线方向；零轴长时按垂直于 Z 轴的圆盘处理。
     * @returns 从 `a` 指向 `b` 的单位向量，或零轴长时的 `Vector3.unitZ`。
     */
    protected axis() {
        return this.height ? unit(sub(this.b, this.a)) : Vector3.unitZ;
    }
    /**
     * 计算点相对轴线的柱坐标分量。
     * @param p 查询点。
     * @returns 以 `a` 为原点分解的轴向高度与径向距离。
     */
    protected section(p: Vector3): {
        /** 点相对 `a` 沿轴方向的带符号投影高度。 */
        height: number;
        /** 点到轴线的垂直距离。 */
        radius: number;
    } {
        const axis = this.axis(),
            q = sub(p, this.a);
        return { height: dot(q, axis), radius: len(cross(q, axis)) };
    }
    /**
     * 计算轴线端点处沿指定方向展开的径向偏移向量。
     * @param d 支撑方向，不必归一化。
     * @returns 位于垂直轴平面内、模长为半径且沿 `d` 在该平面投影方向的向量；投影为零时返回零向量。
     */
    protected rim(d: Vector3) {
        const axis = this.axis();
        const radial = cross(axis, cross(d, axis));
        return mul(unit(radial), this.radius);
    }
    /**
     * 计算垂直轴线圆盘在三个坐标轴方向上的半宽。
     * @returns 圆盘在三个世界坐标轴方向上的最大投影偏移向量。
     */
    protected diskExtents() {
        const { x, y, z } = this.axis();
        return mul(new Vector3(Math.hypot(y, z), Math.hypot(x, z), Math.hypot(x, y)), this.radius);
    }
}

/** 线段与球的闵可夫斯基和，轴长为零时仍为球体。 */
export class Capsule extends AxialSolid {
    /**
     * 计算胶囊体体积。
     * @returns 体积 `π * radius² * (length + 4 * radius / 3)`。
     */
    volume() {
        return Math.PI * this.radius ** 2 * (this.length() + (4 * this.radius) / 3);
    }
    /**
     * 计算胶囊体表面积。
     * @returns 表面积 `2π * radius * (length + 2 * radius)`。
     */
    surfaceArea() {
        return 2 * Math.PI * this.radius * (this.length() + 2 * this.radius);
    }
    /**
     * 判断点是否位于闭胶囊体内或容差范围内。
     * @param p 查询点。
     * @param epsilon 半径方向容差，默认为 `1e-9`。
     * @returns 点到轴线段的距离不超过 `radius + epsilon` 时为 `true`。
     */
    contains(p: Vector3, epsilon = EPS) {
        return new Segment3(this.a, this.b).distanceTo(p) <= this.radius + epsilon;
    }
    /**
     * 判断胶囊体是否退化。
     * @param epsilon 半径容差，默认为 `1e-9`。
     * @returns 半径不超过 `epsilon` 时为 `true`，轴长不影响判断。
     */
    override isDegenerate(epsilon = EPS) {
        return this.radius <= epsilon;
    }
    /**
     * 求胶囊体的最小轴对齐包围盒。
     * @returns 由轴线段包围盒向各轴扩张半径得到的 `BoundingBox`。
     */
    getBounds() {
        const b = bounds([this.a, this.b]),
            r = new Vector3(this.radius);
        return new BoundingBox(sub(b.min, r), add(b.max, r));
    }
    /**
     * 求胶囊体沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 轴线段支撑点沿该方向偏移半径后的点；方向为零时偏移为零。
     */
    support(d: Vector3) {
        return offset(extreme([this.a, this.b], d), unit(d), this.radius);
    }
}

/** 圆柱，a/b 为两底面圆心。 */
export class Cylinder extends AxialSolid {
    /**
     * 计算圆柱体积。
     * @returns 体积 `π * radius² * height`。
     */
    volume() {
        return Math.PI * this.radius ** 2 * this.height;
    }
    /**
     * 计算圆柱表面积。
     * @returns 总表面积 `2π * radius * (radius + height)`。
     */
    surfaceArea() {
        return 2 * Math.PI * this.radius * (this.radius + this.height);
    }
    /**
     * 判断点是否位于闭圆柱内或容差范围内。
     * @param p 查询点。
     * @param epsilon 轴向与径向容差，默认为 `1e-9`。
     * @returns 点的高度位于 `[-epsilon, height + epsilon]` 且径向距离不超过 `radius + epsilon` 时为 `true`。
     */
    contains(p: Vector3, epsilon = EPS) {
        const q = this.section(p);
        return q.height >= -epsilon && q.height <= this.height + epsilon && q.radius <= this.radius + epsilon;
    }
    /**
     * 求圆柱的最小轴对齐包围盒。
     * @returns 由两底面圆心包围盒向各轴扩张圆盘半宽得到的 `BoundingBox`。
     */
    getBounds() {
        const b = bounds([this.a, this.b]),
            r = this.diskExtents();
        return new BoundingBox(sub(b.min, r), add(b.max, r));
    }
    /**
     * 求圆柱沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 对应底面圆上的支撑点。
     */
    support(d: Vector3) {
        return add(extreme([this.a, this.b], d), this.rim(d));
    }
}

/** 圆锥，a 为底心，b 为顶点。 */
export class Cone extends AxialSolid {
    /**
     * 计算圆锥体积。
     * @returns 体积 `π * radius² * height / 3`。
     */
    volume() {
        return (Math.PI * this.radius ** 2 * this.height) / 3;
    }
    /**
     * 计算圆锥表面积。
     * @returns 底面积与侧面积之和 `π * radius * (radius + hypot(radius, height))`。
     */
    surfaceArea() {
        return Math.PI * this.radius * (this.radius + Math.hypot(this.radius, this.height));
    }
    /**
     * 判断点是否位于闭圆锥内或容差范围内。
     * @param p 查询点。
     * @param epsilon 轴向与径向容差，默认为 `1e-9`。
     * @returns 点位于底面与顶点之间且径向距离不超过该高度处截面半径加容差时为 `true`。
     */
    contains(p: Vector3, epsilon = EPS) {
        const q = this.section(p),
            h = this.height;
        if (q.height < -epsilon || q.height > h + epsilon) return false;
        const t = h ? Math.max(0, Math.min(1, q.height / h)) : 0;
        return q.radius <= this.radius * (1 - t) + epsilon;
    }
    /**
     * 求圆锥的最小轴对齐包围盒。
     * @returns 覆盖底面圆盘与顶点的 `BoundingBox`。
     */
    getBounds() {
        const r = this.diskExtents();
        return bounds([sub(this.a, r), add(this.a, r), this.b]);
    }
    /**
     * 求圆锥沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 顶点与底面圆支撑点中投影更大的一个。
     */
    support(d: Vector3) {
        return extreme([this.b, add(this.a, this.rim(d))], d);
    }
}

/** 带朝向的三维定向形状基类，使用局部正交标架，构造时会将四元数单位化。 */
abstract class Oriented3 {
    /**
     * 初始化定向形状的中心、姿态与尺寸。
     * @param center 形状中心。
     * @param orientation 旋转四元数，构造时会单位化并替换为规范化后的副本。
     * @param size 三个局部半轴或半长，各分量必须为非负有限数。
     */
    constructor(
        /** 形状中心的世界坐标。 */
        public center: Vector3,
        /** 表示局部坐标系朝向的单位四元数。 */
        public orientation: Quaternion,
        /** 局部三个方向的半轴或半长，用于校验尺寸合法性。 */
        size: Vector3
    ) {
        if (![size.x, size.y, size.z].every((n) => n >= 0 && Number.isFinite(n)))
            throw new RangeError('尺寸必须为非负有限数。');
        const { x, y, z, w } = orientation,
            l = Math.hypot(x, y, z, w);
        if (!l || !Number.isFinite(l)) throw new RangeError('无效的旋转四元数。');
        this.orientation = new Quaternion(x / l, y / l, z / l, w / l);
    }
    /**
     * 获取局部坐标轴在世界空间中的方向。
     * @returns 局部 X、Y、Z 三个单位轴方向组成的元组。
     */
    getAxes(): [Vector3, Vector3, Vector3] {
        return [
            Vector3.transform(Vector3.unitX, this.orientation),
            Vector3.transform(Vector3.unitY, this.orientation),
            Vector3.transform(Vector3.unitZ, this.orientation)
        ];
    }
    /**
     * 将世界空间向量变换到局部坐标系，不进行平移。
     * @param v 待变换的世界空间向量。
     * @returns 使用姿态四元数共轭旋转后的局部向量。
     */
    protected local(v: Vector3) {
        const { x, y, z, w } = this.orientation;
        return Vector3.transform(v, new Quaternion(-x, -y, -z, w));
    }
    /**
     * 将局部坐标点变换到世界坐标系。
     * @param p 局部坐标点。
     * @returns 经姿态旋转并加上中心平移后的世界坐标点。
     */
    protected world(p: Vector3) {
        return add(this.center, Vector3.transform(p, this.orientation));
    }
}

/** 定向包围盒，halfExtents 为三个局部半长。 */
export class OrientedBoundingBox extends Oriented3 {
    /**
     * 创建定向包围盒。
     * @param center 包围盒中心。
     * @param halfExtents 沿局部 X、Y、Z 轴的半边长，各分量必须为非负有限数。
     * @param orientation 局部坐标系相对世界的旋转四元数，默认为单位四元数。
     */
    constructor(
        center: Vector3,
        /** 沿局部 X、Y、Z 轴的半边长。 */
        public halfExtents: Vector3,
        /** 局部坐标系相对世界的旋转四元数，默认为单位四元数。 */
        orientation: Quaternion = Quaternion.identity
    ) {
        super(center, orientation, halfExtents);
    }
    /**
     * 获取定向包围盒的八个世界空间角点。
     * @returns 由局部半长各分量取正负号得到的八个角点数组。
     */
    getCorners() {
        const { x, y, z } = this.halfExtents,
            out: Vector3[] = [];
        for (const i of [-x, x])
            for (const j of [-y, y]) for (const k of [-z, z]) out.push(this.world(new Vector3(i, j, k)));
        return out;
    }
    /**
     * 计算定向包围盒体积。
     * @returns 体积 `8 * x * y * z`，其中 `x`、`y`、`z` 为三个局部半长。
     */
    volume() {
        return 8 * this.halfExtents.x * this.halfExtents.y * this.halfExtents.z;
    }
    /**
     * 计算定向包围盒表面积。
     * @returns 表面积 `8 * (x*y + x*z + y*z)`。
     */
    surfaceArea() {
        const { x, y, z } = this.halfExtents;
        return 8 * (x * y + x * z + y * z);
    }
    /**
     * 判断定向包围盒是否退化。
     * @param epsilon 半长容差，默认为 `1e-9`。
     * @returns 任一方向的半长不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return Math.min(this.halfExtents.x, this.halfExtents.y, this.halfExtents.z) <= epsilon;
    }
    /**
     * 判断点是否位于定向包围盒内或容差范围内。
     * @param p 查询点。
     * @param epsilon 局部坐标各轴容差，默认为 `1e-9`。
     * @returns 点的局部坐标绝对值均不超过对应半长加容差时为 `true`。
     */
    contains(p: Vector3, epsilon = EPS) {
        const q = this.local(sub(p, this.center)),
            h = this.halfExtents;
        return Math.abs(q.x) <= h.x + epsilon && Math.abs(q.y) <= h.y + epsilon && Math.abs(q.z) <= h.z + epsilon;
    }
    /**
     * 求定向包围盒的最小轴对齐包围盒。
     * @returns 覆盖八个角点的 `BoundingBox`。
     */
    getBounds() {
        return bounds(this.getCorners());
    }
    /**
     * 求定向包围盒沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 将方向变换到局部坐标系后选取的最远角点。
     */
    support(d: Vector3) {
        const q = this.local(d),
            { x, y, z } = this.halfExtents;
        return this.world(new Vector3(q.x < 0 ? -x : x, q.y < 0 ? -y : y, q.z < 0 ? -z : z));
    }
}
/** `OrientedBoundingBox` 的简短导出别名。 */
export { OrientedBoundingBox as OBB };

/** 椭球体，radii 为三个局部半轴。 */
export class Ellipsoid extends Oriented3 {
    /**
     * 创建三维椭球体。
     * @param center 椭球中心。
     * @param radii 沿局部 X、Y、Z 轴的半轴长度，各分量必须为非负有限数。
     * @param orientation 局部坐标系相对世界的旋转四元数，默认为单位四元数。
     */
    constructor(
        center: Vector3,
        /** 沿局部 X、Y、Z 轴的半轴长度。 */
        public radii: Vector3,
        /** 局部坐标系相对世界的旋转四元数，默认为单位四元数。 */
        orientation: Quaternion = Quaternion.identity
    ) {
        super(center, orientation, radii);
    }
    /**
     * 计算椭球体体积。
     * @returns 体积 `4π * x * y * z / 3`，其中 `x`、`y`、`z` 为三个局部半轴。
     */
    volume() {
        return (4 * Math.PI * this.radii.x * this.radii.y * this.radii.z) / 3;
    }
    /**
     * 判断点是否位于闭椭球体内或容差范围内。
     * @param p 查询点。
     * @param epsilon 归一化半径容差，默认为 `1e-9`。
     * @returns 局部坐标按半轴归一化后的长度不超过 `1 + epsilon` 时为 `true`。
     */
    contains(p: Vector3, epsilon = EPS) {
        const q = this.local(sub(p, this.center)),
            r = this.radii;
        /**
         * 将局部坐标分量按对应半轴归一化。
         * @param x 局部坐标分量。
         * @param radius 对应方向的半轴长度。
         * @returns 归一化分量；半轴为零时仅允许分量为零，否则返回 `Infinity`。
         */
        const scaled = (x: number, radius: number) => (radius ? x / radius : Math.abs(x) <= epsilon ? 0 : Infinity);
        return Math.hypot(scaled(q.x, r.x), scaled(q.y, r.y), scaled(q.z, r.z)) <= 1 + epsilon;
    }
    /**
     * 判断椭球体是否退化。
     * @param epsilon 半轴容差，默认为 `1e-9`。
     * @returns 最短半轴不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return Math.min(this.radii.x, this.radii.y, this.radii.z) <= epsilon;
    }
    /**
     * 求椭球体沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 世界空间中沿该方向最远的椭球面点；零方向返回中心点。
     */
    support(d: Vector3) {
        const q = this.local(d),
            r = this.radii;
        const u = unit(new Vector3(r.x * q.x, r.y * q.y, r.z * q.z));
        return this.world(new Vector3(r.x * u.x, r.y * u.y, r.z * u.z));
    }
    /**
     * 求椭球体的最小轴对齐包围盒。
     * @returns 以椭球中心为中心、覆盖椭球体的 `BoundingBox`。
     */
    getBounds() {
        const r = this.radii;
        /**
         * 计算椭球沿指定世界方向的最大投影半径。
         * @param d 待投影的世界空间方向向量。
         * @returns 椭球在该方向上的支撑半径。
         */
        const extent = (d: Vector3) => {
            const q = this.local(d);
            return Math.hypot(r.x * q.x, r.y * q.y, r.z * q.z);
        };
        const h = new Vector3(extent(Vector3.unitX), extent(Vector3.unitY), extent(Vector3.unitZ));
        return new BoundingBox(sub(this.center, h), add(this.center, h));
    }
}

/** 四面体，有向体积按顶点顺序计算。 */
export class Tetrahedron {
    /**
     * 创建四面体。
     * @param a 第一个顶点。
     * @param b 第二个顶点。
     * @param c 第三个顶点。
     * @param d 第四个顶点。
     */
    constructor(
        /** 四面体第一个顶点。 */
        public a: Vector3,
        /** 四面体第二个顶点。 */
        public b: Vector3,
        /** 四面体第三个顶点。 */
        public c: Vector3,
        /** 四面体第四个顶点。 */
        public d: Vector3
    ) {}
    /**
     * 按构造顶点顺序获取四个顶点。
     * @returns 包含 `a`、`b`、`c`、`d` 的顶点数组。
     */
    get vertices() {
        return [this.a, this.b, this.c, this.d];
    }
    /**
     * 获取四面体重心。
     * @returns 四个顶点坐标的算术平均位置。
     */
    get center() {
        return mul(add(add(this.a, this.b), add(this.c, this.d)), 0.25);
    }
    /**
     * 计算四面体的有向体积。
     * @returns 按顶点顺序确定的带符号体积，符号反映顶点定向。
     */
    signedVolume() {
        return triple(this.a, this.b, this.c, this.d) / 6;
    }
    /**
     * 计算四面体体积。
     * @returns 有向体积的绝对值。
     */
    volume() {
        return Math.abs(this.signedVolume());
    }
    /**
     * 计算四面体表面积。
     * @returns 四个三角面的面积之和。
     */
    surfaceArea() {
        const v = this.vertices;
        return v.reduce((s, a, i) => s + len(normal(a, v[(i + 1) % 4], v[(i + 2) % 4])) / 2, 0);
    }
    /**
     * 判断点是否位于四面体内或容差范围内。
     * @param p 查询点。
     * @param epsilon 面距离容差，默认为 `1e-9`。
     * @returns 点位于所有面内侧容差内时为 `true`；体积为零时按四个三角面判断。
     */
    contains(p: Vector3, epsilon = EPS) {
        const v = this.vertices;
        if (!this.volume())
            return v.some((a, i) => new Triangle3(a, v[(i + 1) % 4], v[(i + 2) % 4]).contains(p, epsilon));
        return v.every((a, i) => {
            const n = unit(normal(a, v[(i + 1) % 4], v[(i + 2) % 4]));
            return Math.sign(dot(n, sub(v[(i + 3) % 4], a))) * dot(n, sub(p, a)) >= -epsilon;
        });
    }
    /**
     * 判断四面体是否退化。
     * @param epsilon 体积容差，默认为 `1e-9`。
     * @returns 体积不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return this.volume() <= epsilon;
    }
    /**
     * 求四面体的最小轴对齐包围盒。
     * @returns 覆盖四个顶点的 `BoundingBox`。
     */
    getBounds() {
        return bounds(this.vertices);
    }
    /**
     * 求四面体沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的顶点副本。
     */
    support(d: Vector3) {
        return extreme(this.vertices, d);
    }
}

/** 三角形三个顶点在顶点数组中的索引元组。 */
type Indices = [number, number, number];
/** `Indices` 的公开别名，表示三角形的三个顶点索引。 */
export type { Indices as TriangleIndices };
/** 凸包计算结果及其线性维度。 */
type Hull = {
    /** 构成凸包的顶点坐标数组。 */
    vertices: Vector3[];
    /** 三角面索引数组，每项指向 `vertices` 中的三个顶点。 */
    faces: Indices[];
    /** 点集维度：空集为 `-1`，点、线、面、体分别为 `0`、`1`、`2`、`3`。 */
    dimension: number;
};
/** QuickHull 算法中的三角面及其外侧候选点。 */
type Face = {
    /** 三角形三个顶点在输入点数组中的索引。 */
    indices: Indices;
    /** 指向面外侧的单位法线。 */
    n: Vector3;
    /** 当前归属该面的外侧候选点索引列表。 */
    outside: number[];
};

/**
 * 将共面点投影到局部正交平面，用单调链提取轮廓，再作扇形三角剖分。
 * @param points 共面点数组。
 * @param origin 投影平面的原点，通常为初始单纯形上的一个顶点。
 * @param xAxis 投影平面的局部 X 轴方向，应为单位向量。
 * @param n 投影平面的单位法线方向。
 * @param tolerance 共线判定的距离容差。
 * @returns 二维凸包结果，包含按轮廓排列的顶点、扇形三角面及维度 `0`、`1` 或 `2`。
 */
function planarHull(points: Vector3[], origin: Vector3, xAxis: Vector3, n: Vector3, tolerance: number): Hull {
    const yAxis = cross(n, xAxis);
    const projected = points
        .map((p) => {
            const q = sub(p, origin);
            return { p, x: dot(q, xAxis), y: dot(q, yAxis) };
        })
        .sort((a, b) => a.x - b.x || a.y - b.y);
    /**
     * 在投影平面中构造单调链半包；若前一个转角不满足大于容差的正向叉积，则弹出前一个点。
     * @param list 按投影坐标升序排列的点列表。
     * @returns 不含首尾重复点的一条凸链。
     */
    function chain(list: typeof projected) {
        const edge: typeof projected = [];
        for (const p of list) {
            while (edge.length >= 2) {
                const a = edge[edge.length - 2],
                    b = edge[edge.length - 1];
                const dx = b.x - a.x,
                    dy = b.y - a.y;
                if (dx * (p.y - a.y) - dy * (p.x - a.x) > tolerance * Math.hypot(dx, dy)) break;
                edge.pop();
            }
            edge.push(p);
        }
        edge.pop();
        return edge;
    }
    const vertices = chain(projected)
        .concat(chain(projected.reverse()))
        .map((q) => q.p);
    const faces: Indices[] = [];
    for (let i = 2; i < vertices.length; i++) faces.push([0, i - 1, i]);
    return { vertices, faces, dimension: Math.min(2, vertices.length - 1) };
}

/**
 * 使用 QuickHull 算法计算三维点集的凸包。
 * @param points 输入点数组，元素不会被修改。
 * @param tolerance 非负有限容差；省略时按最大跨度乘以 `64 * Number.EPSILON` 自动选取。
 * @returns 凸包顶点、三角面与线性维度；空点集返回 `dimension = -1`。
 */
function quickHull(points: Vector3[], tolerance?: number): Hull {
    if (!points.length) return { vertices: [], faces: [], dimension: -1 };
    const { min, max } = bounds(points);
    const span = sub(max, min);
    const axis = span.x >= span.y && span.x >= span.z ? 'x' : span.y >= span.z ? 'y' : 'z';
    const eps = tolerance ?? span[axis] * 64 * Number.EPSILON;
    if (!Number.isFinite(eps) || eps < 0) throw new RangeError('凸包容差必须为非负有限数。');

    // 沿跨度最大的轴取端点，依次找距直线、平面最远的点构成初始单纯形。
    const a = points.findIndex((p) => p[axis] === min[axis]);
    const b = points.findIndex((p) => p[axis] === max[axis]);
    const anchor = points[a];
    if (span[axis] <= eps) return { vertices: [anchor], faces: [], dimension: 0 };
    const xAxis = unit(sub(points[b], anchor));
    let c = -1,
        d = -1,
        largest = eps;
    for (let i = 0; i < points.length; i++) {
        const distance = len(cross(xAxis, sub(points[i], anchor)));
        if (distance > largest) {
            largest = distance;
            c = i;
        }
    }
    if (c < 0) return { vertices: [anchor, points[b]], faces: [], dimension: 1 };
    const n = unit(normal(anchor, points[b], points[c]));
    largest = eps;
    for (let i = 0; i < points.length; i++) {
        if (i === b || i === c) continue;
        const distance = Math.abs(dot(n, sub(points[i], anchor)));
        if (distance > largest) {
            largest = distance;
            d = i;
        }
    }
    if (d < 0) return planarHull(points, anchor, xAxis, n, eps);

    // 所有面使用同一个内部参考点；相对 anchor 计算以免大坐标下质心舍入到面上。
    const inner = mul(add(add(sub(points[b], anchor), sub(points[c], anchor)), sub(points[d], anchor)), 0.25);
    /**
     * 由三个输入点索引构造朝向四面体外侧的三角面。
     * @param i 第一个顶点在 `points` 中的索引。
     * @param j 第二个顶点在 `points` 中的索引。
     * @param k 第三个顶点在 `points` 中的索引。
     * @returns 法线朝外且候选点列表为空的新面。
     */
    function makeFace(i: number, j: number, k: number): Face {
        const n = unit(normal(points[i], points[j], points[k]));
        if (dot(n, sub(inner, sub(points[i], anchor))) > 0) return { indices: [i, k, j], n: mul(n, -1), outside: [] };
        return { indices: [i, j, k], n, outside: [] };
    }
    /**
     * 计算指定点到面的有向平面距离。
     * @param f 目标三角面。
     * @param index 待测点在 `points` 中的索引。
     * @returns 沿面法线方向的带符号距离，正值表示位于面外侧。
     */
    function distance(f: Face, index: number): number {
        const a = points[f.indices[0]],
            p = points[index];
        return (p.x - a.x) * f.n.x + (p.y - a.y) * f.n.y + (p.z - a.z) * f.n.z;
    }
    // 每个外点只归属一个面，扩张时仅需重分被删除面上的外点。
    /**
     * 将外点分配给候选面中距离它最远的可见面；仅当距离大于容差时才记录。
     * @param i 待分配点在 `points` 中的索引。
     * @param candidates 参与比较的候选面数组。
     */
    function assign(i: number, candidates: Face[]) {
        let best: Face | undefined,
            farthest = eps;
        for (const f of candidates) {
            const h = distance(f, i);
            if (h > farthest) {
                farthest = h;
                best = f;
            }
        }
        best?.outside.push(i);
    }
    let faces = [makeFace(a, b, c), makeFace(b, a, d), makeFace(a, c, d), makeFace(c, b, d)];
    for (let i = 0; i < points.length; i++) if (i !== a && i !== b && i !== c && i !== d) assign(i, faces);
    for (;;) {
        const seed = faces.find((f) => f.outside.length);
        if (!seed) break;
        const eye = seed.outside.reduce((u, v) => (distance(seed, u) >= distance(seed, v) ? u : v));
        const horizon = new Map<string, [number, number]>();
        const orphaned: number[] = [];
        faces = faces.filter((f) => {
            if (distance(f, eye) <= eps) return true;
            for (const i of f.outside) if (i !== eye) orphaned.push(i);
            // 可见面内部的共享边成对抵消，剩下的边就是地平线。
            for (let k = 0; k < 3; k++) {
                const i = f.indices[k],
                    j = f.indices[(k + 1) % 3];
                const key = i < j ? `${i}:${j}` : `${j}:${i}`;
                if (!horizon.delete(key)) horizon.set(key, [i, j]);
            }
            return false;
        });
        const cone = Array.from(horizon.values(), ([i, j]) => makeFace(i, j, eye));
        for (const i of orphaned) assign(i, cone);
        for (const f of cone) faces.push(f);
    }
    const vertices: Vector3[] = [],
        map = new Map<number, number>();
    /**
     * 将输入点索引映射为输出顶点数组中的紧凑索引，首次访问时把对应顶点引用加入输出。
     * @param i 原始点数组中的索引。
     * @returns 输出顶点数组中的索引。
     */
    function index(i: number) {
        if (!map.has(i)) map.set(i, vertices.push(points[i]) - 1);
        return map.get(i)!;
    }
    return { vertices, faces: faces.map(({ indices: [i, j, k] }) => [index(i), index(j), index(k)]), dimension: 3 };
}

/** 三维 QuickHull 凸包；`faces` 索引 `vertices`，非退化时法线向外；共面输入仅保留单个平面上的扇形剖分。 */
export class ConvexHull {
    /** 输入顶点的独立副本数组，保留原始点供查询。 */
    readonly points: Vector3[];
    /** 构成凸包的顶点数组，`faces` 中的索引指向该数组。 */
    readonly vertices: Vector3[];
    /** 凸包三角面的顶点索引数组。 */
    readonly faces: Indices[];
    /** 空集为 -1，点、线、面、体分别为 0、1、2、3。 */
    readonly dimension: number;
    /**
     * 计算点集的凸包。
     * @param points 输入点迭代器，构造时逐个复制到 `Vector3`。
     * @param tolerance 非负有限容差；省略时根据点集跨度自动选取。
     */
    constructor(points: Iterable<Vector3>, tolerance?: number) {
        this.points = Array.from(points, (p) => new Vector3(p.x, p.y, p.z));
        const hull = quickHull(this.points, tolerance);
        this.vertices = hull.vertices;
        this.faces = hull.faces;
        this.dimension = hull.dimension;
    }
    /**
     * 由点集构造凸包。
     * @param points 输入点迭代器。
     * @param tolerance 非负有限容差；省略时自动选取。
     * @returns 新的 `ConvexHull` 实例。
     */
    static fromPoints(points: Iterable<Vector3>, tolerance?: number) {
        return new ConvexHull(points, tolerance);
    }
    /**
     * 获取凸包顶点坐标的算术平均值。
     * @returns 凸包顶点集的中心；空凸包会抛出 `RangeError`。
     */
    get center() {
        if (!this.vertices.length) throw new RangeError('空凸包没有中心。');
        return mul(this.vertices.reduce(add), 1 / this.vertices.length);
    }
    /**
     * 求凸包顶点的轴对齐包围盒。
     * @returns 覆盖所有凸包顶点的 `BoundingBox`；空凸包会抛出 `RangeError`。
     */
    getBounds() {
        return bounds(this.vertices);
    }
    /**
     * 求凸包沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的凸包顶点副本；空凸包会抛出 `RangeError`。
     */
    support(d: Vector3) {
        return extreme(this.vertices, d);
    }
    /**
     * 判断凸包是否退化。
     * @param epsilon 体积容差，默认为 `0`。
     * @returns 维度小于 `3` 或体积不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = 0) {
        return this.dimension < 3 || this.volume() <= epsilon;
    }
    /**
     * 判断点是否位于凸包内或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离与面边界容差，默认为 `1e-9`。
     * @returns 点位于凸包内或容差范围内时为 `true`；空凸包始终返回 `false`。
     */
    contains(p: Vector3, epsilon = EPS) {
        const v = this.vertices;
        if (this.dimension < 0) return false;
        if (this.dimension === 0) return Vector3.distance(v[0], p) <= epsilon;
        if (this.dimension === 1) return new Segment3(v[0], v[1]).contains(p, epsilon);
        if (this.dimension === 2)
            return this.faces.some(([i, j, k]) => new Triangle3(v[i], v[j], v[k]).contains(p, epsilon));
        return this.faces.every(([i, j, k]) => dot(unit(normal(v[i], v[j], v[k])), sub(p, v[i])) <= epsilon);
    }
    /**
     * 计算凸包体积。
     * @returns 三维凸包的体积；维度小于 `3` 时为 `0`。
     */
    volume() {
        if (this.dimension < 3) return 0;
        const v = this.vertices;
        return Math.abs(this.faces.reduce((s, [i, j, k]) => s + triple(v[0], v[i], v[j], v[k]), 0)) / 6;
    }
    /**
     * 计算凸包表面积。
     * @returns 所有三角面面积之和。
     */
    surfaceArea() {
        const v = this.vertices;
        return this.faces.reduce((s, [i, j, k]) => s + len(normal(v[i], v[j], v[k])), 0) / 2;
    }
}

/** 包围体类型，覆盖轴对齐盒、有向盒、球、视锥与其他有限凸体。 */
export type BoundingVolume =
    | BoundingBox
    | BoundingSphere
    | BoundingFrustum
    | OrientedBoundingBox
    | Ellipsoid
    | Capsule
    | Cylinder
    | Cone
    | ConvexHull
    | Tetrahedron
    | MeshBounds;

/** 网格轴对齐边界，可生成以盒心为中心的保守包围球。 */
export class MeshBounds {
    /** 网格边界的最小角点。 */
    readonly min: Vector3;
    /** 网格边界的最大角点。 */
    readonly max: Vector3;
    /**
     * 从顶点序列构造网格轴对齐边界。
     * @param vertices 顶点位置迭代器；必须非空且所有坐标有限，否则抛出 `RangeError`。
     */
    constructor(vertices: Iterable<Vector3>);
    /**
     * 由现成的最小、最大角点构造网格边界。
     * @param min 最小角点。
     * @param max 最大角点；任一坐标小于 `min` 对应坐标时抛出 `RangeError`。
     */
    constructor(min: Vector3, max: Vector3);
    /**
     * 创建网格轴对齐边界。
     * @param input 顶点序列，或最小角点 `Vector3`。
     * @param max 可选最大角点，仅在 `input` 为最小角点时有效；缺失或坐标顺序错误会抛出 `RangeError`。
     */
    constructor(input: Iterable<Vector3> | Vector3, max?: Vector3) {
        if (input instanceof Vector3) {
            if (!max || input.x > max.x || input.y > max.y || input.z > max.z) throw new RangeError('无效的网格边界。');
            this.min = input;
            this.max = max;
        } else {
            const box = bounds(input);
            this.min = box.min;
            this.max = box.max;
        }
    }
    /**
     * 由顶点集合构造网格边界。
     * @param points 顶点位置迭代器；必须非空且坐标有限。
     * @returns 新的 `MeshBounds` 实例。
     */
    static fromPoints(points: Iterable<Vector3>) {
        return new MeshBounds(points);
    }
    /**
     * 支持三维向量序列或由 XYZ 开头的带步长数值顶点数据，步长和偏移以元素计。
     * @param vertices 三维向量序列，或包含顶点 XYZ 分量的数值数组类对象。
     * @param stride 相邻顶点起始位置的元素间隔，默认为 `3`，必须为不小于 `3` 的整数。
     * @param offset 首个顶点 X 分量的元素偏移，默认为 `0`，必须为非负整数。
     * @returns 新的 `MeshBounds` 实例；布局参数非法或未找到完整顶点时抛出 `RangeError`。
     */
    static fromVertices(vertices: Iterable<Vector3> | ArrayLike<number>, stride = 3, offset = 0) {
        if (!Number.isInteger(stride) || stride < 3 || !Number.isInteger(offset) || offset < 0)
            throw new RangeError('无效的顶点布局。');
        if (!('length' in vertices) || typeof vertices[0] !== 'number')
            return new MeshBounds(vertices as Iterable<Vector3>);
        /**
         * 按固定步长从数值缓冲区中逐个提取三维顶点。
         * @param data 包含连续 XYZ 分量的数值数组类对象。
         * @returns 每步产出从 `offset` 起读取到的一个 `Vector3`。
         */
        function* positions(data: ArrayLike<number>) {
            for (let i = offset; i + 2 < data.length; i += stride) yield new Vector3(data[i], data[i + 1], data[i + 2]);
        }
        return new MeshBounds(positions(vertices));
    }
    /**
     * 获取边界中心。
     * @returns 最小角点与最大角点的中点。
     */
    get center() {
        return offset(this.min, this.size, 0.5);
    }
    /**
     * 获取三轴尺寸。
     * @returns 向量 `max - min`。
     */
    get size() {
        return sub(this.max, this.min);
    }
    /**
     * 将网格边界转换为包围盒。
     * @returns 由当前最小、最大角点构造的新 `BoundingBox`。
     */
    get box() {
        return new BoundingBox(this.min, this.max);
    }
    /**
     * 获取以盒心为中心、覆盖整个包围盒的保守包围球。
     * @returns 半径为盒体对角线一半的新 `BoundingSphere`。
     */
    get sphere() {
        return new BoundingSphere(this.center, len(this.size) / 2);
    }
    /**
     * 获取当前网格边界的包围盒。
     * @returns 等价于 `box` 的新 `BoundingBox` 实例。
     */
    getBounds() {
        return this.box;
    }
    /**
     * 判断网格边界是否退化。
     * @param epsilon 尺寸容差，默认为 `1e-9`。
     * @returns 最短轴尺寸不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        const { x, y, z } = this.size;
        return Math.min(x, y, z) <= epsilon;
    }
    /**
     * 判断点是否位于闭边界盒内或容差范围内。
     * @param p 查询点。
     * @param epsilon 各轴边界容差，默认为 `1e-9`。
     * @returns 点在各轴均落于 `[min - epsilon, max + epsilon]` 时为 `true`。
     */
    contains(p: Vector3, epsilon = EPS) {
        return (
            p.x >= this.min.x - epsilon &&
            p.x <= this.max.x + epsilon &&
            p.y >= this.min.y - epsilon &&
            p.y <= this.max.y + epsilon &&
            p.z >= this.min.z - epsilon &&
            p.z <= this.max.z + epsilon
        );
    }
    /**
     * 求网格边界沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化；分量为零时取对应上界。
     * @returns 对应角点坐标。
     */
    support(d: Vector3) {
        return new Vector3(
            d.x < 0 ? this.min.x : this.max.x,
            d.y < 0 ? this.min.y : this.max.y,
            d.z < 0 ? this.min.z : this.max.z
        );
    }
}
