import { Vector2 } from './vector2.js';

const EPS = 1e-9;
const TAU = 2 * Math.PI;
/**
 * 校验尺寸必须为非负有限数。
 * @param n 待校验的尺寸。
 * @returns 通过校验的原始尺寸 `n`。
 */
const dimension = (n: number) => {
    if (!Number.isFinite(n) || n < 0) throw new RangeError('尺寸必须是非负有限数。');
    return n;
};
/**
 * 沿方向向量缩放并偏移一个二维点。
 * @param p 起点。
 * @param d 方向向量，不必归一化。
 * @param t 沿 `d` 的缩放系数。
 * @returns 新位置 `p + d * t`。
 */
const offset = (p: Vector2, d: Vector2, t: number) => new Vector2(p.x + d.x * t, p.y + d.y * t);
/**
 * 计算点在线上的投影参数。
 * @param p 待投影的点。
 * @param a 直线上的基准点。
 * @param d 直线的方向向量。
 * @returns 满足 `a + d * t` 为投影点的参数 `t`；方向向量为零时返回 `0`。
 */
const project = (p: Vector2, a: Vector2, d: Vector2) => {
    const s = d.x * d.x + d.y * d.y;
    return s ? ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / s : 0;
};
/**
 * 计算二维有向叉积，即三角形面积的两倍。
 * @param a 起点。
 * @param b 第一条边的终点。
 * @param c 第二条边的终点。
 * @returns 向量 `b - a` 与 `c - a` 的叉积，逆时针为正。
 */
const turn = (a: Vector2, b: Vector2, c: Vector2) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
/**
 * 在点集中寻找沿指定方向最远的支撑点。
 * @param vertices 非空点集；点集为空时会抛出 `RangeError`。
 * @param d 支撑方向，不必归一化。
 * @returns 使投影最大的顶点坐标副本。
 */
const extreme = (vertices: Vector2[], d: Vector2) => {
    if (!vertices.length) throw new RangeError('空点集没有支撑点。');
    let v = vertices[0];
    for (const p of vertices) if ((p.x - v.x) * d.x + (p.y - v.y) * d.y > 0) v = p;
    return new Vector2(v.x, v.y);
};
/**
 * 计算圆盘上沿指定方向的支撑点。
 * @param center 圆心。
 * @param radius 半径。
 * @param d 支撑方向，不必归一化。
 * @returns 圆周上的支撑点；方向为零时回退到圆的正右方点。
 */
const radial = (center: Vector2, radius: number, d: Vector2) => {
    const l = Math.hypot(d.x, d.y);
    return l ? offset(center, d, radius / l) : new Vector2(center.x + radius, center.y);
};

/** 二维参数直线，由基准点与方向向量定义为 `origin + t * direction`。 */
export class Line2 {
    /**
     * 创建二维直线。
     * @param origin 直线上的基准点。
     * @param direction 直线的方向向量，不必归一化。
     */
    constructor(
        /** 直线经过的基准点。 */
        public origin: Vector2,
        /** 直线的方向向量，不必归一化。 */
        public direction: Vector2
    ) {}
    /**
     * 通过两个点构造直线。
     * @param a 直线经过的第一个点。
     * @param b 直线经过的第二个点；与 `a` 重合时得到退化直线。
     * @returns 从 `a` 指向 `b` 的新直线。
     */
    static fromPoints(a: Vector2, b: Vector2) {
        return new Line2(a, Vector2.subtract(b, a));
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
    closestPoint(p: Vector2) {
        return this.pointAt(project(p, this.origin, this.direction));
    }
    /**
     * 计算指定点到直线的距离。
     * @param p 查询点。
     * @returns 非负欧氏距离。
     */
    distanceTo(p: Vector2) {
        return Vector2.distance(this.closestPoint(p), p);
    }
    /**
     * 判断点是否位于直线上或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离容差，默认为 `1e-9`。
     * @returns 到直线的距离不超过 `epsilon` 时为 `true`。
     */
    contains(p: Vector2, epsilon = EPS) {
        return this.distanceTo(p) <= epsilon;
    }
    /**
     * 判断直线是否退化。
     * @param epsilon 方向向量长度容差，默认为 `1e-9`。
     * @returns 方向向量长度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return Math.hypot(this.direction.x, this.direction.y) <= epsilon;
    }
}
/** 二维半直线，参数范围为 `t ≥ 0`。 */
export class Ray2 extends Line2 {
    /**
     * 获取射线的起点（调用点）。
     * @returns 射线起点的 `Vector2` 引用。
     */
    get position() {
        return this.origin;
    }
    /**
     * 通过起点和射线上另一点构造射线。
     * @param a 射线起点。
     * @param b 射线经过的另一点。
     * @returns 从 `a` 指向 `b` 的新射线。
     */
    static override fromPoints(a: Vector2, b: Vector2) {
        return new Ray2(a, Vector2.subtract(b, a));
    }
    /**
     * 求射线上距指定点最近的点。
     * @param p 查询点。
     * @returns 参数被限制在 `t ≥ 0` 的最近点。
     */
    override closestPoint(p: Vector2) {
        return this.pointAt(Math.max(0, project(p, this.origin, this.direction)));
    }
}
/** 闭线段。 */
export class Segment2 {
    /**
     * 创建二维闭线段。
     * @param a 起点。
     * @param b 终点。
     */
    constructor(
        /** 线段的起点，对应参数 `0`。 */
        public a: Vector2,
        /** 线段的终点，对应参数 `1`。 */
        public b: Vector2
    ) {}
    /**
     * 获取从起点指向终点的方向向量。
     * @returns 新向量 `b - a`。
     */
    get direction() {
        return Vector2.subtract(this.b, this.a);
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
        return Vector2.distance(this.a, this.b);
    }
    /**
     * 计算线段长度的平方。
     * @returns 两端点距离的平方，避免开方开销。
     */
    lengthSquared() {
        return Vector2.distanceSquared(this.a, this.b);
    }
    /**
     * 求线段上距指定点最近的点。
     * @param p 查询点。
     * @returns 投影参数被限制在 `[0, 1]` 的最近点。
     */
    closestPoint(p: Vector2) {
        const d = this.direction;
        return offset(this.a, d, Math.max(0, Math.min(1, project(p, this.a, d))));
    }
    /**
     * 计算指定点到线段的最短距离。
     * @param p 查询点。
     * @returns 非负欧氏距离。
     */
    distanceTo(p: Vector2) {
        return Vector2.distance(this.closestPoint(p), p);
    }
    /**
     * 判断点是否在线段上或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离容差，默认为 `1e-9`。
     * @returns 到线段的距离不超过 `epsilon` 时为 `true`。
     */
    contains(p: Vector2, epsilon = EPS) {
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
     * @returns 包住两个端点的 `AABB2`。
     */
    getBounds() {
        return AABB2.fromPoints([this.a, this.b]);
    }
    /**
     * 求线段沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的端点副本。
     */
    support(d: Vector2) {
        return extreme([this.a, this.b], d);
    }
}
/** 轴对齐二维闭包围盒。 */
export class AABB2 {
    /**
     * 创建轴对齐包围盒。
     * @param min 左下角最小坐标。
     * @param max 右上角最大坐标；任一轴小于对应下界时抛出 `RangeError`。
     */
    constructor(
        /** 包围盒左下角的最小坐标。 */
        public min: Vector2,
        /** 包围盒右上角的最大坐标。 */
        public max: Vector2
    ) {
        if (min.x > max.x || min.y > max.y) throw new RangeError('包围盒下界不能大于上界。');
    }
    /**
     * 由点集计算最小轴对齐包围盒。
     * @param points 非空点迭代器。
     * @returns 覆盖所有点的 `AABB2`；点集为空时抛出 `RangeError`。
     */
    static fromPoints(points: Iterable<Vector2>) {
        let x0 = Infinity,
            y0 = Infinity,
            x1 = -Infinity,
            y1 = -Infinity;
        for (const p of points) {
            x0 = Math.min(x0, p.x);
            y0 = Math.min(y0, p.y);
            x1 = Math.max(x1, p.x);
            y1 = Math.max(y1, p.y);
        }
        if (x0 === Infinity) throw new RangeError('点集不能为空。');
        return new AABB2(new Vector2(x0, y0), new Vector2(x1, y1));
    }
    /**
     * 获取包围盒沿 X 轴的宽度。
     * @returns `max.x - min.x`。
     */
    get width() {
        return this.max.x - this.min.x;
    }
    /**
     * 获取包围盒沿 Y 轴的高度。
     * @returns `max.y - min.y`。
     */
    get height() {
        return this.max.y - this.min.y;
    }
    /**
     * 获取包围盒中心点。
     * @returns 中心坐标的新向量。
     */
    get center() {
        return new Vector2(this.min.x + this.width / 2, this.min.y + this.height / 2);
    }
    /**
     * 获取从中心指向右上角的半宽、半高向量。
     * @returns 分量为 `(width / 2, height / 2)` 的新向量。
     */
    get halfExtents() {
        return new Vector2(this.width / 2, this.height / 2);
    }
    /**
     * 计算包围盒面积。
     * @returns 宽与高的乘积。
     */
    area() {
        return this.width * this.height;
    }
    /**
     * 计算包围盒周长。
     * @returns 四边总长度 `2 * (width + height)`。
     */
    perimeter() {
        return 2 * (this.width + this.height);
    }
    /**
     * 判断包围盒在任一轴上是否退化。
     * @param epsilon 尺寸容差，默认为 `1e-9`。
     * @returns 宽或高中较小者不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return Math.min(this.width, this.height) <= epsilon;
    }
    /**
     * 判断点是否位于闭包围盒内或容差范围内。
     * @param p 查询点。
     * @param epsilon 各轴边界容差，默认为 `1e-9`。
     * @returns 点在各轴均落于 `[min - epsilon, max + epsilon]` 时为 `true`。
     */
    contains(p: Vector2, epsilon = EPS) {
        return (
            p.x >= this.min.x - epsilon &&
            p.x <= this.max.x + epsilon &&
            p.y >= this.min.y - epsilon &&
            p.y <= this.max.y + epsilon
        );
    }
    /**
     * 判断两个闭包围盒是否相交或接触。
     * @param o 另一个包围盒。
     * @returns 两个轴上的投影均重叠时为 `true`。
     */
    intersects(o: AABB2) {
        return this.max.x >= o.min.x && this.min.x <= o.max.x && this.max.y >= o.min.y && this.min.y <= o.max.y;
    }
    /**
     * 求包围盒内距指定点最近的点。
     * @param p 查询点。
     * @returns 将各坐标夹取到包围盒范围后的点。
     */
    closestPoint(p: Vector2) {
        return Vector2.clamp(p, this.min, this.max);
    }
    /**
     * 获取包围盒自身。
     * @returns 当前 `AABB2` 实例。
     */
    getBounds() {
        return this;
    }
    /**
     * 按逆时针顺序获取四个角点。
     * @returns 左下、右下、右上、左上四个新向量组成的数组。
     */
    getCorners() {
        const { min, max } = this;
        return [
            new Vector2(min.x, min.y),
            new Vector2(max.x, min.y),
            new Vector2(max.x, max.y),
            new Vector2(min.x, max.y)
        ];
    }
    /**
     * 求包围盒沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化；分量为零时取对应上界。
     * @returns 对应角点坐标。
     */
    support(d: Vector2) {
        return new Vector2(d.x < 0 ? this.min.x : this.max.x, d.y < 0 ? this.min.y : this.max.y);
    }
}
/** 闭圆盘。 */
export class Circle {
    /**
     * 创建二维闭圆盘。
     * @param center 圆心。
     * @param radius 非负有限半径；非法值会抛出 `RangeError`。
     */
    constructor(
        /** 圆心位置。 */
        public center: Vector2,
        /** 圆的半径。 */
        public radius: number
    ) {
        dimension(radius);
    }
    /**
     * 求圆周上指定角度的点。
     * @param angle 从正 X 轴逆时针计量的角度，单位为弧度。
     * @returns 圆周上的点。
     */
    pointAt(angle: number) {
        return new Vector2(
            this.center.x + this.radius * Math.cos(angle),
            this.center.y + this.radius * Math.sin(angle)
        );
    }
    /**
     * 计算圆盘面积。
     * @returns 面积 `π * radius²`。
     */
    area() {
        return Math.PI * this.radius ** 2;
    }
    /**
     * 计算圆周长。
     * @returns 周长 `2π * radius`。
     */
    circumference() {
        return TAU * this.radius;
    }
    /**
     * 计算圆周长度，与 `circumference()` 等价。
     * @returns 周长 `2π * radius`。
     */
    perimeter() {
        return this.circumference();
    }
    /**
     * 判断点是否位于闭圆盘内或容差范围内。
     * @param p 查询点。
     * @param epsilon 径向容差，默认为 `1e-9`。
     * @returns 到圆心的距离不超过 `radius + epsilon` 时为 `true`。
     */
    contains(p: Vector2, epsilon = EPS) {
        return Vector2.distance(this.center, p) <= this.radius + epsilon;
    }
    /**
     * 判断圆是否退化。
     * @param epsilon 半径容差，默认为 `1e-9`。
     * @returns 半径不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return this.radius <= epsilon;
    }
    /**
     * 求圆的最小轴对齐包围盒。
     * @returns 以圆心为中心、边长为直径的 `AABB2`。
     */
    getBounds() {
        const r = new Vector2(this.radius, this.radius);
        return new AABB2(Vector2.subtract(this.center, r), Vector2.add(this.center, r));
    }
    /**
     * 求圆盘沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 圆周上沿该方向最远的点；方向为零时回退到圆的正右方点。
     */
    support(d: Vector2) {
        return radial(this.center, this.radius, d);
    }
}

/** 带旋转的二维定向形状基类，局部坐标系原点位于形状中心。 */
abstract class Oriented2 {
    /**
     * 初始化定向形状的中心与旋转。
     * @param center 形状中心。
     * @param rotation 绕中心逆时针旋转的角度，单位为弧度。
     */
    constructor(
        /** 形状中心的二维坐标。 */
        public center: Vector2,
        /** 绕中心逆时针旋转的角度，单位为弧度。 */
        public rotation: number
    ) {}
    /**
     * 获取局部坐标轴在世界坐标系中的方向。
     * @returns 局部 X 轴与 Y 轴的两个单位方向向量。
     */
    getAxes(): [Vector2, Vector2] {
        const c = Math.cos(this.rotation),
            s = Math.sin(this.rotation);
        return [new Vector2(c, s), new Vector2(-s, c)];
    }
    /**
     * 将世界空间中的方向向量变换到局部坐标系，不进行平移。
     * @param d 待变换的世界空间方向向量。
     * @returns 旋转到局部坐标系后的方向向量。
     */
    protected local(d: Vector2) {
        const c = Math.cos(this.rotation),
            s = Math.sin(this.rotation);
        return new Vector2(c * d.x + s * d.y, c * d.y - s * d.x);
    }
    /**
     * 将局部坐标点变换到世界坐标系。
     * @param x 局部坐标的 X 分量。
     * @param y 局部坐标的 Y 分量。
     * @returns 经旋转和平移后的世界坐标点。
     */
    protected world(x: number, y: number) {
        const c = Math.cos(this.rotation),
            s = Math.sin(this.rotation);
        return new Vector2(this.center.x + c * x - s * y, this.center.y + s * x + c * y);
    }
}
/** 二维椭圆盘；`radii` 为两个方向的半轴长度，`rotation` 为逆时针旋转弧度。 */
export class Ellipse extends Oriented2 {
    /**
     * 创建椭圆盘。
     * @param center 椭圆中心。
     * @param radii 沿局部 X、Y 轴的半轴长度，必须为非负有限数。
     * @param rotation 绕中心逆时针旋转的角度，单位为弧度，默认为 `0`。
     */
    constructor(
        center: Vector2,
        /** 沿局部 X、Y 轴的半轴长度。 */
        public radii: Vector2,
        /** 绕中心逆时针旋转的角度，单位为弧度，默认为 `0`。 */
        rotation = 0
    ) {
        super(center, rotation);
        dimension(radii.x);
        dimension(radii.y);
    }
    /**
     * 求椭圆边界上指定参数对应的点。
     * @param a 参数角，单位为弧度，用于计算 `(rx * cos(a), ry * sin(a))`。
     * @returns 变换到世界坐标系的边界点。
     */
    pointAt(a: number) {
        return this.world(this.radii.x * Math.cos(a), this.radii.y * Math.sin(a));
    }
    /**
     * 计算椭圆盘面积。
     * @returns 面积 `π * radii.x * radii.y`。
     */
    area() {
        return Math.PI * this.radii.x * this.radii.y;
    }
    /**
     * 近似计算椭圆周长，采用拉马努金第二近似式。
     * @returns 椭圆周长；任一半轴为零时退化为对应长轴长度的四倍。
     */
    perimeter() {
        const { x, y } = this.radii;
        if (!x || !y) return 4 * Math.max(x, y);
        const h = ((x - y) / (x + y)) ** 2;
        return Math.PI * (x + y) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
    }
    /**
     * 判断点是否位于闭椭圆盘内或容差范围内。
     * @param p 查询点。
     * @param epsilon 归一化边界容差，默认为 `1e-9`。
     * @returns 点位于椭圆边界内或容差范围内时为 `true`。
     */
    contains(p: Vector2, epsilon = EPS) {
        const q = this.local(Vector2.subtract(p, this.center)),
            { x, y } = this.radii;
        return x !== 0 && y !== 0
            ? Math.hypot(q.x / x, q.y / y) <= 1 + epsilon
            : Math.abs(q.x) <= x + epsilon && Math.abs(q.y) <= y + epsilon;
    }
    /**
     * 判断椭圆盘是否退化。
     * @param epsilon 半轴容差，默认为 `1e-9`。
     * @returns 任一短半轴不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return Math.min(this.radii.x, this.radii.y) <= epsilon;
    }
    /**
     * 求椭圆的最小轴对齐包围盒。
     * @returns 覆盖旋转后椭圆的 `AABB2`。
     */
    getBounds() {
        const c = Math.cos(this.rotation),
            s = Math.sin(this.rotation),
            { x, y } = this.radii,
            h = new Vector2(Math.hypot(c * x, s * y), Math.hypot(s * x, c * y));
        return new AABB2(Vector2.subtract(this.center, h), Vector2.add(this.center, h));
    }
    /**
     * 求椭圆盘沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 椭圆边界上沿该方向最远的点；退化时回退到局部 X 轴端点。
     */
    support(d: Vector2) {
        const q = this.local(d),
            { x, y } = this.radii,
            n = Math.hypot(x * q.x, y * q.y);
        return n ? this.world((x * x * q.x) / n, (y * y * q.y) / n) : this.world(x, 0);
    }
}
/** 顶点按边界顺序的简单多边形。 */
export class Polygon2 {
    /** 按边界顺序保存的顶点数组，按传入顺序复制。 */
    readonly vertices: Vector2[];
    /**
     * 创建简单多边形。
     * @param vertices 按边界顺序给出的顶点迭代器，内容会被复制到新数组。
     */
    constructor(vertices: Iterable<Vector2>) {
        this.vertices = Array.from(vertices);
    }
    /**
     * 计算多边形的有向面积。
     * @returns 逆时针顶点顺序为正、顺时针为负的有向面积。
     */
    signedArea() {
        let sum = 0;
        for (let i = 2; i < this.vertices.length; i++)
            sum += turn(this.vertices[0], this.vertices[i - 1], this.vertices[i]);
        return sum / 2;
    }
    /**
     * 计算多边形面积。
     * @returns 有向面积的绝对值。
     */
    area() {
        return Math.abs(this.signedArea());
    }
    /**
     * 计算多边形周长。
     * @returns 沿边界闭合一周的折线总长度。
     */
    perimeter() {
        let s = 0;
        for (let i = 0; i < this.vertices.length; i++)
            s += Vector2.distance(this.vertices[i], this.vertices[(i + 1) % this.vertices.length]);
        return s;
    }
    /**
     * 计算多边形质心；有向面积为零时回退为顶点坐标的算术平均值。
     * @returns 质心坐标；多边形为空时抛出 `RangeError`。
     */
    centroid() {
        const v = this.vertices,
            a = v[0];
        if (!a) throw new RangeError('空多边形没有质心。');
        let x = 0,
            y = 0,
            sum = 0;
        for (let i = 2; i < v.length; i++) {
            const b = v[i - 1],
                c = v[i],
                w = turn(a, b, c);
            sum += w;
            x += (b.x - a.x + (c.x - a.x)) * w;
            y += (b.y - a.y + (c.y - a.y)) * w;
        }
        if (sum) return new Vector2(a.x + x / (3 * sum), a.y + y / (3 * sum));
        x = y = 0;
        for (const p of v) {
            x += p.x;
            y += p.y;
        }
        return new Vector2(x / v.length, y / v.length);
    }
    /**
     * 获取多边形质心，与 `centroid()` 的结果一致。
     * @returns 由 `centroid()` 计算的质心坐标。
     */
    get center() {
        return this.centroid();
    }
    /**
     * 判断多边形面积是否退化。
     * @param epsilon 面积容差，默认为 `1e-9`。
     * @returns 面积不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return this.area() <= epsilon;
    }
    /**
     * 判断多边形是否为凸多边形。
     * @returns 所有非零转角符号一致且不全为零时为 `true`。
     */
    isConvex() {
        let sign = 0,
            n = this.vertices.length;
        for (let i = 0; i < n; i++) {
            const s = Math.sign(turn(this.vertices[i], this.vertices[(i + 1) % n], this.vertices[(i + 2) % n]));
            if (sign && s && s !== sign) return false;
            if (s) sign = s;
        }
        return sign !== 0;
    }
    /**
     * 判断点是否位于多边形边界上或内部。
     * @param p 查询点。
     * @param epsilon 边界距离容差，默认值为 `1e-9`。
     * @returns 点在边界容差范围内或经射线法判定位于内部时为 `true`。
     */
    contains(p: Vector2, epsilon = EPS) {
        let inside = false,
            v = this.vertices;
        for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
            const a = v[j],
                b = v[i];
            if (new Segment2(a, b).contains(p, epsilon)) return true;
            if (a.y > p.y !== b.y > p.y && p.x - a.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y)) inside = !inside;
        }
        return inside;
    }
    /**
     * 求多边形的最小轴对齐包围盒。
     * @returns 覆盖所有顶点的 `AABB2`；空多边形会抛出 `RangeError`。
     */
    getBounds() {
        return AABB2.fromPoints(this.vertices);
    }
}
/** 二维凸多边形；构造参数为有序凸边界，散点请用 `fromPoints` 构造单调链凸包。 */
export class ConvexPolygon2 extends Polygon2 {
    /**
     * 由无序点集构造凸包，使用单调链算法去除共线中间点与重复点。
     * @param points 待求凸包的点迭代器。
     * @returns 按逆时针边界顺序给出顶点的凸多边形；点数不超过两个时保留该点集。
     */
    static fromPoints(points: Iterable<Vector2>) {
        const sorted = Array.from(points).sort((a, b) => a.x - b.x || a.y - b.y),
            u = sorted.filter((p, i) => !i || p.x !== sorted[i - 1].x || p.y !== sorted[i - 1].y);
        if (u.length <= 2) return new ConvexPolygon2(u);
        /**
         * 为已按坐标排序的点生成单调链半包，弹出造成非正转折的点。
         * @param list 按坐标排序的顶点列表。
         * @returns 不含末尾重复点的一条单调链。
         */
        const chain = (list: Vector2[]) => {
            const e: Vector2[] = [];
            for (const p of list) {
                while (e.length >= 2 && turn(e[e.length - 2], e[e.length - 1], p) <= 0) e.pop();
                e.push(p);
            }
            e.pop();
            return e;
        };
        return new ConvexPolygon2(chain(u).concat(chain(u.slice().reverse())));
    }
    /**
     * 求凸多边形沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的顶点坐标副本。
     */
    support(d: Vector2) {
        return extreme(this.vertices, d);
    }
}
/** 二维三角形。 */
export class Triangle2 extends ConvexPolygon2 {
    /**
     * 创建二维三角形。
     * @param a 第一个顶点。
     * @param b 第二个顶点。
     * @param c 第三个顶点。
     */
    constructor(a: Vector2, b: Vector2, c: Vector2) {
        super([a, b, c]);
    }
    /**
     * 获取第一个顶点，直接引用内部顶点数组中的元素。
     * @returns 顶点 `a`。
     */
    get a() {
        return this.vertices[0];
    }
    /**
     * 替换第一个顶点。
     * @param p 新的顶点位置。
     */
    set a(p: Vector2) {
        this.vertices[0] = p;
    }
    /**
     * 获取第二个顶点，直接引用内部顶点数组中的元素。
     * @returns 顶点 `b`。
     */
    get b() {
        return this.vertices[1];
    }
    /**
     * 替换第二个顶点。
     * @param p 新的顶点位置。
     */
    set b(p: Vector2) {
        this.vertices[1] = p;
    }
    /**
     * 获取第三个顶点，直接引用内部顶点数组中的元素。
     * @returns 顶点 `c`。
     */
    get c() {
        return this.vertices[2];
    }
    /**
     * 替换第三个顶点。
     * @param p 新的顶点位置。
     */
    set c(p: Vector2) {
        this.vertices[2] = p;
    }
    /**
     * 按以 `a` 为原点的仿射坐标求三角形内或延展平面上的点。
     * @param u 沿边 `b - a` 的权重。
     * @param v 沿边 `c - a` 的权重。
     * @returns 点 `a + u * (b - a) + v * (c - a)`；`u ≥ 0`、`v ≥ 0` 且 `u + v ≤ 1` 时位于三角形内。
     */
    pointAt(u: number, v: number) {
        return new Vector2(
            this.a.x + u * (this.b.x - this.a.x) + v * (this.c.x - this.a.x),
            this.a.y + u * (this.b.y - this.a.y) + v * (this.c.y - this.a.y)
        );
    }
}
/** 二维定向矩形，绕中心旋转。 */
export class OrientedRectangle extends Oriented2 {
    /**
     * 创建定向矩形。
     * @param center 矩形中心。
     * @param halfExtents 沿局部 X、Y 轴的半边长，必须为非负有限数。
     * @param rotation 绕中心逆时针旋转的角度，单位为弧度，默认为 `0`。
     */
    constructor(
        center: Vector2,
        /** 沿局部 X、Y 轴的半边长。 */
        public halfExtents: Vector2,
        /** 绕中心逆时针旋转的角度，单位为弧度，默认为 `0`。 */
        rotation = 0
    ) {
        super(center, rotation);
        dimension(halfExtents.x);
        dimension(halfExtents.y);
    }
    /**
     * 计算矩形面积。
     * @returns 面积 `4 * halfExtents.x * halfExtents.y`。
     */
    area() {
        return 4 * this.halfExtents.x * this.halfExtents.y;
    }
    /**
     * 计算矩形周长。
     * @returns 周长 `4 * (halfExtents.x + halfExtents.y)`。
     */
    perimeter() {
        return 4 * (this.halfExtents.x + this.halfExtents.y);
    }
    /**
     * 判断矩形是否退化。
     * @param epsilon 半边长的容差，默认为 `1e-9`。
     * @returns 任一方向的半边长度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return Math.min(this.halfExtents.x, this.halfExtents.y) <= epsilon;
    }
    /**
     * 判断点是否位于闭矩形内或容差范围内。
     * @param p 查询点。
     * @param epsilon 局部坐标各轴容差，默认为 `1e-9`。
     * @returns 点在旋转后的矩形边界内或容差范围内时为 `true`。
     */
    contains(p: Vector2, epsilon = EPS) {
        const q = this.local(Vector2.subtract(p, this.center));
        return Math.abs(q.x) <= this.halfExtents.x + epsilon && Math.abs(q.y) <= this.halfExtents.y + epsilon;
    }
    /**
     * 按局部角点顺序获取世界空间中的四个顶点。
     * @returns 从局部左下角开始逆时针排列的四个角点。
     */
    getCorners() {
        const { x, y } = this.halfExtents;
        return [this.world(-x, -y), this.world(x, -y), this.world(x, y), this.world(-x, y)];
    }
    /**
     * 求定向矩形的最小轴对齐包围盒。
     * @returns 覆盖四个角点的 `AABB2`。
     */
    getBounds() {
        return AABB2.fromPoints(this.getCorners());
    }
    /**
     * 求定向矩形沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 旋转后矩形上的支撑角点。
     */
    support(d: Vector2) {
        const q = this.local(d),
            { x, y } = this.halfExtents;
        return this.world(q.x < 0 ? -x : x, q.y < 0 ? -y : y);
    }
}
/** 二维胶囊体，是线段与圆盘的闵可夫斯基和。 */
export class Capsule2 {
    /**
     * 创建二维胶囊体。
     * @param a 轴线段起点。
     * @param b 轴线段终点。
     * @param radius 非负有限半径；非法值会抛出 `RangeError`。
     */
    constructor(
        /** 轴线段起点。 */
        public a: Vector2,
        /** 轴线段终点。 */
        public b: Vector2,
        /** 胶囊体的圆角半径。 */
        public radius: number
    ) {
        dimension(radius);
    }
    /**
     * 获取轴线段的中点。
     * @returns 两个端点之间的中点。
     */
    get center() {
        return new Segment2(this.a, this.b).center;
    }
    /**
     * 计算轴线段的长度。
     * @returns 两端点之间的欧氏距离。
     */
    length() {
        return Vector2.distance(this.a, this.b);
    }
    /**
     * 计算胶囊体面积。
     * @returns 两端半圆与中间矩形部分的面积之和。
     */
    area() {
        return Math.PI * this.radius ** 2 + 2 * this.radius * this.length();
    }
    /**
     * 计算胶囊体周长。
     * @returns 两端半圆弧与两条直边长度之和。
     */
    perimeter() {
        return TAU * this.radius + 2 * this.length();
    }
    /**
     * 判断点是否位于闭胶囊体内或容差范围内。
     * @param p 查询点。
     * @param epsilon 半径方向容差，默认为 `1e-9`。
     * @returns 点到轴线段的距离不超过 `radius + epsilon` 时为 `true`。
     */
    contains(p: Vector2, epsilon = EPS) {
        return new Segment2(this.a, this.b).distanceTo(p) <= this.radius + epsilon;
    }
    /**
     * 判断胶囊体是否退化。
     * @param epsilon 半径容差，默认为 `1e-9`。
     * @returns 半径不超过 `epsilon` 时为 `true`，即使轴线段长度为零也不视为退化。
     */
    isDegenerate(epsilon = EPS) {
        return this.radius <= epsilon;
    }
    /**
     * 求胶囊体的最小轴对齐包围盒。
     * @returns 由轴线段包围盒向四周扩张半径得到的 `AABB2`。
     */
    getBounds() {
        const b = AABB2.fromPoints([this.a, this.b]),
            r = new Vector2(this.radius, this.radius);
        return new AABB2(Vector2.subtract(b.min, r), Vector2.add(b.max, r));
    }
    /**
     * 求胶囊体沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 轴线段支撑点沿该方向偏移半径后的点；方向为零时回退到沿正 X 轴偏移半径。
     */
    support(d: Vector2) {
        return radial(extreme([this.a, this.b], d), this.radius, d);
    }
}
/** 有向圆弧，角度用弧度，pointAt 的参数 0 和 1 分别对应起点和终点。 */
export class Arc {
    /**
     * 创建二维有向圆弧。
     * @param center 圆心。
     * @param radius 非负有限半径；非法值会抛出 `RangeError`。
     * @param startAngle 起始角，单位为弧度，默认为 `0`。
     * @param endAngle 结束角，单位为弧度，默认为 `2π`。
     * @param clockwise 是否按顺时针方向从起始角扫到结束角，默认为 `false`。
     */
    constructor(
        /** 圆心位置。 */
        public center: Vector2,
        /** 圆弧半径。 */
        public radius: number,
        /** 起始角，单位为弧度，默认为 `0`。 */
        public startAngle = 0,
        /** 结束角，单位为弧度，默认为 `2π`。 */
        public endAngle = TAU,
        /** 是否按顺时针方向扫掠，默认为 `false`。 */
        public clockwise = false
    ) {
        dimension(radius);
    }
    /**
     * 获取沿圆弧方向旋转的有向扫掠角，单位为弧度；逆时针为正、顺时针为负。
     * @returns 规范化后的有向扫掠角，绝对值不超过 `2π`。
     */
    get sweepAngle() {
        const delta = this.endAngle - this.startAngle,
            sign = this.clockwise ? -1 : 1;
        if (Math.abs(delta) >= TAU) return sign * TAU;
        return delta * sign < 0 ? delta + sign * TAU : delta;
    }
    /**
     * 求圆弧参数方程在 `t` 处的位置。
     * @param t 归一化参数，`0` 对应起点，`1` 对应终点，不限制在区间内。
     * @returns 圆弧上对应角度的点；半径为零时返回圆心。
     */
    pointAt(t: number) {
        return new Circle(this.center, this.radius).pointAt(this.startAngle + this.sweepAngle * t);
    }
    /**
     * 计算圆弧长度。
     * @returns 扫掠角绝对值与半径的乘积。
     */
    length() {
        return Math.abs(this.sweepAngle) * this.radius;
    }
    /**
     * 判断圆弧是否退化。
     * @param epsilon 长度容差，默认为 `1e-9`。
     * @returns 弧长不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return this.length() <= epsilon;
    }
    /**
     * 判断指定角度是否落在圆弧的角度范围内。
     * @param angle 待判断角度，单位为弧度。
     * @param epsilon 角度容差，单位为弧度，默认为 `1e-9`。
     * @returns 角度位于扫掠范围内或端点容差内时为 `true`。
     */
    containsAngle(angle: number, epsilon = EPS) {
        const d = ((((angle - this.startAngle) * (this.clockwise ? -1 : 1)) % TAU) + TAU) % TAU;
        return d <= Math.abs(this.sweepAngle) + epsilon || TAU - d <= epsilon;
    }
    /**
     * 判断点是否位于圆弧上或容差范围内。
     * @param p 查询点。
     * @param epsilon 径向容差，默认为 `1e-9`。
     * @returns 点到圆周的距离不超过 `epsilon` 且对应角度在圆弧范围内时为 `true`；半径为零时仅按到圆心的距离判断。
     */
    contains(p: Vector2, epsilon = EPS) {
        return (
            Math.abs(Vector2.distance(this.center, p) - this.radius) <= epsilon &&
            (this.radius === 0 ||
                this.containsAngle(Math.atan2(p.y - this.center.y, p.x - this.center.x), epsilon / this.radius))
        );
    }
    /**
     * 求圆弧的最小轴对齐包围盒。
     * @returns 覆盖起止点及弧内可达坐标轴极值点的 `AABB2`。
     */
    getBounds() {
        const c = new Circle(this.center, this.radius),
            ps = [this.pointAt(0), this.pointAt(1)];
        for (let i = 0; i < 4; i++) if (this.containsAngle((i * TAU) / 4)) ps.push(c.pointAt((i * TAU) / 4));
        return AABB2.fromPoints(ps);
    }
}
/** 浮点尺寸。 */
export class Size {
    /**
     * 创建尺寸。
     * @param width 宽度，必须为非负有限数，默认为 `0`。
     * @param height 高度，必须为非负有限数，默认为 `0`。
     */
    constructor(
        /** 宽度。 */
        public width = 0,
        /** 高度。 */
        public height = 0
    ) {
        dimension(width);
        dimension(height);
    }
    /**
     * 计算尺寸对应矩形的面积。
     * @returns 宽与高的乘积。
     */
    area() {
        return this.width * this.height;
    }
    /**
     * 判断尺寸是否退化。
     * @param epsilon 尺寸容差，默认为 `1e-9`。
     * @returns 宽或高中较小者不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon = EPS) {
        return Math.min(this.width, this.height) <= epsilon;
    }
    /**
     * 将尺寸转换为二维向量。
     * @returns 分量为 `(width, height)` 的新 `Vector2`。
     */
    toVector2() {
        return new Vector2(this.width, this.height);
    }
}
/** 保留小数的轴对齐矩形。 */
export class RectFloat extends Size {
    /**
     * 创建浮点轴对齐矩形。
     * @param x 左上角 X 坐标，默认为 `0`。
     * @param y 左上角 Y 坐标，默认为 `0`。
     * @param width 宽度，必须为非负有限数，默认为 `0`。
     * @param height 高度，必须为非负有限数，默认为 `0`。
     */
    constructor(
        /** 左上角 X 坐标。 */
        public x = 0,
        /** 左上角 Y 坐标。 */
        public y = 0,
        /** 矩形宽度，默认为 `0`。 */
        width = 0,
        /** 矩形高度，默认为 `0`。 */
        height = 0
    ) {
        super(width, height);
    }
    /**
     * 获取左边界 X 坐标，等于 `x`。
     * @returns 左边界 X 坐标。
     */
    get left() {
        return this.x;
    }
    /**
     * 获取上边界 Y 坐标，等于 `y`。
     * @returns 上边界 Y 坐标。
     */
    get top() {
        return this.y;
    }
    /**
     * 获取右边界 X 坐标。
     * @returns `x + width`。
     */
    get right() {
        return this.x + this.width;
    }
    /**
     * 获取下边界 Y 坐标。
     * @returns `y + height`。
     */
    get bottom() {
        return this.y + this.height;
    }
    /**
     * 获取矩形中心坐标。
     * @returns 中心点的新向量。
     */
    get center() {
        return new Vector2(this.x + this.width / 2, this.y + this.height / 2);
    }
    /**
     * 获取当前宽高对应的尺寸。
     * @returns 新的 `Size` 实例。
     */
    get size() {
        return new Size(this.width, this.height);
    }
    /**
     * 计算矩形周长。
     * @returns 四边总长度 `2 * (width + height)`。
     */
    perimeter() {
        return 2 * (this.width + this.height);
    }
    /**
     * 将矩形转换为最小轴对齐包围盒。
     * @returns 以左上角和右下角构造的 `AABB2`。
     */
    getBounds() {
        return new AABB2(new Vector2(this.x, this.y), new Vector2(this.right, this.bottom));
    }
    /**
     * 按边界顺序获取矩形四个角点。
     * @returns 左上、右上、右下、左下四个角点。
     */
    getCorners() {
        return this.getBounds().getCorners();
    }
    /**
     * 判断点是否位于矩形内或容差范围内。
     * @param p 查询点。
     * @param epsilon 边界容差，默认为 `1e-9`。
     * @returns 点在闭矩形边界或内部时为 `true`。
     */
    contains(p: Vector2, epsilon = EPS) {
        return this.getBounds().contains(p, epsilon);
    }
    /**
     * 判断两个矩形是否相交或接触。
     * @param other 另一个浮点矩形。
     * @returns 两者的闭包围盒存在重叠时为 `true`。
     */
    intersects(other: RectFloat) {
        return this.getBounds().intersects(other.getBounds());
    }
    /**
     * 求矩形沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 矩形边界上的支撑角点。
     */
    support(d: Vector2) {
        return this.getBounds().support(d);
    }
}
