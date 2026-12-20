import { Vector2 } from './vector2.js';
/** 二维参数直线，由基准点与方向向量定义为 `origin + t * direction`。 */
export declare class Line2 {
    /** 直线经过的基准点。 */
    origin: Vector2;
    /** 直线的方向向量，不必归一化。 */
    direction: Vector2;
    /**
     * 创建二维直线。
     * @param origin 直线上的基准点。
     * @param direction 直线的方向向量，不必归一化。
     */
    constructor(
    /** 直线经过的基准点。 */
    origin: Vector2, 
    /** 直线的方向向量，不必归一化。 */
    direction: Vector2);
    /**
     * 通过两个点构造直线。
     * @param a 直线经过的第一个点。
     * @param b 直线经过的第二个点；与 `a` 重合时得到退化直线。
     * @returns 从 `a` 指向 `b` 的新直线。
     */
    static fromPoints(a: Vector2, b: Vector2): Line2;
    /**
     * 求直线在参数 `t` 处的位置。
     * @param t 参数值，`0` 对应基准点，`1` 对应沿方向前进一个方向向量。
     * @returns 位置向量 `origin + direction * t`。
     */
    pointAt(t: number): Vector2;
    /**
     * 求直线上距指定点最近的点。
     * @param p 查询点。
     * @returns 该点在直线上的正交投影；退化直线返回基准点。
     */
    closestPoint(p: Vector2): Vector2;
    /**
     * 计算指定点到直线的距离。
     * @param p 查询点。
     * @returns 非负欧氏距离。
     */
    distanceTo(p: Vector2): number;
    /**
     * 判断点是否位于直线上或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离容差，默认为 `1e-9`。
     * @returns 到直线的距离不超过 `epsilon` 时为 `true`。
     */
    contains(p: Vector2, epsilon?: number): boolean;
    /**
     * 判断直线是否退化。
     * @param epsilon 方向向量长度容差，默认为 `1e-9`。
     * @returns 方向向量长度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
}
/** 二维半直线，参数范围为 `t ≥ 0`。 */
export declare class Ray2 extends Line2 {
    /**
     * 获取射线的起点（调用点）。
     * @returns 射线起点的 `Vector2` 引用。
     */
    get position(): Vector2;
    /**
     * 通过起点和射线上另一点构造射线。
     * @param a 射线起点。
     * @param b 射线经过的另一点。
     * @returns 从 `a` 指向 `b` 的新射线。
     */
    static fromPoints(a: Vector2, b: Vector2): Ray2;
    /**
     * 求射线上距指定点最近的点。
     * @param p 查询点。
     * @returns 参数被限制在 `t ≥ 0` 的最近点。
     */
    closestPoint(p: Vector2): Vector2;
}
/** 闭线段。 */
export declare class Segment2 {
    /** 线段的起点，对应参数 `0`。 */
    a: Vector2;
    /** 线段的终点，对应参数 `1`。 */
    b: Vector2;
    /**
     * 创建二维闭线段。
     * @param a 起点。
     * @param b 终点。
     */
    constructor(
    /** 线段的起点，对应参数 `0`。 */
    a: Vector2, 
    /** 线段的终点，对应参数 `1`。 */
    b: Vector2);
    /**
     * 获取从起点指向终点的方向向量。
     * @returns 新向量 `b - a`。
     */
    get direction(): Vector2;
    /**
     * 获取线段中点。
     * @returns 参数 `0.5` 处的点。
     */
    get center(): Vector2;
    /**
     * 求线段参数方程在 `t` 处的位置。
     * @param t 线性插值参数，`0` 对应 `a`，`1` 对应 `b`，不限制在区间内。
     * @returns 位置向量 `a + (b - a) * t`。
     */
    pointAt(t: number): Vector2;
    /**
     * 计算线段长度。
     * @returns 两端点之间的欧氏距离。
     */
    length(): number;
    /**
     * 计算线段长度的平方。
     * @returns 两端点距离的平方，避免开方开销。
     */
    lengthSquared(): number;
    /**
     * 求线段上距指定点最近的点。
     * @param p 查询点。
     * @returns 投影参数被限制在 `[0, 1]` 的最近点。
     */
    closestPoint(p: Vector2): Vector2;
    /**
     * 计算指定点到线段的最短距离。
     * @param p 查询点。
     * @returns 非负欧氏距离。
     */
    distanceTo(p: Vector2): number;
    /**
     * 判断点是否在线段上或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离容差，默认为 `1e-9`。
     * @returns 到线段的距离不超过 `epsilon` 时为 `true`。
     */
    contains(p: Vector2, epsilon?: number): boolean;
    /**
     * 判断线段是否退化。
     * @param epsilon 长度容差，默认为 `1e-9`。
     * @returns 线段长度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 求线段的最小轴对齐包围盒。
     * @returns 包住两个端点的 `AABB2`。
     */
    getBounds(): AABB2;
    /**
     * 求线段沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的端点副本。
     */
    support(d: Vector2): Vector2;
}
/** 轴对齐二维闭包围盒。 */
export declare class AABB2 {
    /** 包围盒左下角的最小坐标。 */
    min: Vector2;
    /** 包围盒右上角的最大坐标。 */
    max: Vector2;
    /**
     * 创建轴对齐包围盒。
     * @param min 左下角最小坐标。
     * @param max 右上角最大坐标；任一轴小于对应下界时抛出 `RangeError`。
     */
    constructor(
    /** 包围盒左下角的最小坐标。 */
    min: Vector2, 
    /** 包围盒右上角的最大坐标。 */
    max: Vector2);
    /**
     * 由点集计算最小轴对齐包围盒。
     * @param points 非空点迭代器。
     * @returns 覆盖所有点的 `AABB2`；点集为空时抛出 `RangeError`。
     */
    static fromPoints(points: Iterable<Vector2>): AABB2;
    /**
     * 获取包围盒沿 X 轴的宽度。
     * @returns `max.x - min.x`。
     */
    get width(): number;
    /**
     * 获取包围盒沿 Y 轴的高度。
     * @returns `max.y - min.y`。
     */
    get height(): number;
    /**
     * 获取包围盒中心点。
     * @returns 中心坐标的新向量。
     */
    get center(): Vector2;
    /**
     * 获取从中心指向右上角的半宽、半高向量。
     * @returns 分量为 `(width / 2, height / 2)` 的新向量。
     */
    get halfExtents(): Vector2;
    /**
     * 计算包围盒面积。
     * @returns 宽与高的乘积。
     */
    area(): number;
    /**
     * 计算包围盒周长。
     * @returns 四边总长度 `2 * (width + height)`。
     */
    perimeter(): number;
    /**
     * 判断包围盒在任一轴上是否退化。
     * @param epsilon 尺寸容差，默认为 `1e-9`。
     * @returns 宽或高中较小者不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 判断点是否位于闭包围盒内或容差范围内。
     * @param p 查询点。
     * @param epsilon 各轴边界容差，默认为 `1e-9`。
     * @returns 点在各轴均落于 `[min - epsilon, max + epsilon]` 时为 `true`。
     */
    contains(p: Vector2, epsilon?: number): boolean;
    /**
     * 判断两个闭包围盒是否相交或接触。
     * @param o 另一个包围盒。
     * @returns 两个轴上的投影均重叠时为 `true`。
     */
    intersects(o: AABB2): boolean;
    /**
     * 求包围盒内距指定点最近的点。
     * @param p 查询点。
     * @returns 将各坐标夹取到包围盒范围后的点。
     */
    closestPoint(p: Vector2): Vector2;
    /**
     * 获取包围盒自身。
     * @returns 当前 `AABB2` 实例。
     */
    getBounds(): this;
    /**
     * 按逆时针顺序获取四个角点。
     * @returns 左下、右下、右上、左上四个新向量组成的数组。
     */
    getCorners(): Vector2[];
    /**
     * 求包围盒沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化；分量为零时取对应上界。
     * @returns 对应角点坐标。
     */
    support(d: Vector2): Vector2;
}
/** 闭圆盘。 */
export declare class Circle {
    /** 圆心位置。 */
    center: Vector2;
    /** 圆的半径。 */
    radius: number;
    /**
     * 创建二维闭圆盘。
     * @param center 圆心。
     * @param radius 非负有限半径；非法值会抛出 `RangeError`。
     */
    constructor(
    /** 圆心位置。 */
    center: Vector2, 
    /** 圆的半径。 */
    radius: number);
    /**
     * 求圆周上指定角度的点。
     * @param angle 从正 X 轴逆时针计量的角度，单位为弧度。
     * @returns 圆周上的点。
     */
    pointAt(angle: number): Vector2;
    /**
     * 计算圆盘面积。
     * @returns 面积 `π * radius²`。
     */
    area(): number;
    /**
     * 计算圆周长。
     * @returns 周长 `2π * radius`。
     */
    circumference(): number;
    /**
     * 计算圆周长度，与 `circumference()` 等价。
     * @returns 周长 `2π * radius`。
     */
    perimeter(): number;
    /**
     * 判断点是否位于闭圆盘内或容差范围内。
     * @param p 查询点。
     * @param epsilon 径向容差，默认为 `1e-9`。
     * @returns 到圆心的距离不超过 `radius + epsilon` 时为 `true`。
     */
    contains(p: Vector2, epsilon?: number): boolean;
    /**
     * 判断圆是否退化。
     * @param epsilon 半径容差，默认为 `1e-9`。
     * @returns 半径不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 求圆的最小轴对齐包围盒。
     * @returns 以圆心为中心、边长为直径的 `AABB2`。
     */
    getBounds(): AABB2;
    /**
     * 求圆盘沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 圆周上沿该方向最远的点；方向为零时回退到圆的正右方点。
     */
    support(d: Vector2): Vector2;
}
/** 带旋转的二维定向形状基类，局部坐标系原点位于形状中心。 */
declare abstract class Oriented2 {
    /** 形状中心的二维坐标。 */
    center: Vector2;
    /** 绕中心逆时针旋转的角度，单位为弧度。 */
    rotation: number;
    /**
     * 初始化定向形状的中心与旋转。
     * @param center 形状中心。
     * @param rotation 绕中心逆时针旋转的角度，单位为弧度。
     */
    constructor(
    /** 形状中心的二维坐标。 */
    center: Vector2, 
    /** 绕中心逆时针旋转的角度，单位为弧度。 */
    rotation: number);
    /**
     * 获取局部坐标轴在世界坐标系中的方向。
     * @returns 局部 X 轴与 Y 轴的两个单位方向向量。
     */
    getAxes(): [Vector2, Vector2];
    /**
     * 将世界空间中的方向向量变换到局部坐标系，不进行平移。
     * @param d 待变换的世界空间方向向量。
     * @returns 旋转到局部坐标系后的方向向量。
     */
    protected local(d: Vector2): Vector2;
    /**
     * 将局部坐标点变换到世界坐标系。
     * @param x 局部坐标的 X 分量。
     * @param y 局部坐标的 Y 分量。
     * @returns 经旋转和平移后的世界坐标点。
     */
    protected world(x: number, y: number): Vector2;
}
/** 二维椭圆盘；`radii` 为两个方向的半轴长度，`rotation` 为逆时针旋转弧度。 */
export declare class Ellipse extends Oriented2 {
    /** 沿局部 X、Y 轴的半轴长度。 */
    radii: Vector2;
    /**
     * 创建椭圆盘。
     * @param center 椭圆中心。
     * @param radii 沿局部 X、Y 轴的半轴长度，必须为非负有限数。
     * @param rotation 绕中心逆时针旋转的角度，单位为弧度，默认为 `0`。
     */
    constructor(center: Vector2, 
    /** 沿局部 X、Y 轴的半轴长度。 */
    radii: Vector2, 
    /** 绕中心逆时针旋转的角度，单位为弧度，默认为 `0`。 */
    rotation?: number);
    /**
     * 求椭圆边界上指定参数对应的点。
     * @param a 参数角，单位为弧度，用于计算 `(rx * cos(a), ry * sin(a))`。
     * @returns 变换到世界坐标系的边界点。
     */
    pointAt(a: number): Vector2;
    /**
     * 计算椭圆盘面积。
     * @returns 面积 `π * radii.x * radii.y`。
     */
    area(): number;
    /**
     * 近似计算椭圆周长，采用拉马努金第二近似式。
     * @returns 椭圆周长；任一半轴为零时退化为对应长轴长度的四倍。
     */
    perimeter(): number;
    /**
     * 判断点是否位于闭椭圆盘内或容差范围内。
     * @param p 查询点。
     * @param epsilon 归一化边界容差，默认为 `1e-9`。
     * @returns 点位于椭圆边界内或容差范围内时为 `true`。
     */
    contains(p: Vector2, epsilon?: number): boolean;
    /**
     * 判断椭圆盘是否退化。
     * @param epsilon 半轴容差，默认为 `1e-9`。
     * @returns 任一短半轴不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 求椭圆的最小轴对齐包围盒。
     * @returns 覆盖旋转后椭圆的 `AABB2`。
     */
    getBounds(): AABB2;
    /**
     * 求椭圆盘沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 椭圆边界上沿该方向最远的点；退化时回退到局部 X 轴端点。
     */
    support(d: Vector2): Vector2;
}
/** 顶点按边界顺序的简单多边形。 */
export declare class Polygon2 {
    /** 按边界顺序保存的顶点数组，按传入顺序复制。 */
    readonly vertices: Vector2[];
    /**
     * 创建简单多边形。
     * @param vertices 按边界顺序给出的顶点迭代器，内容会被复制到新数组。
     */
    constructor(vertices: Iterable<Vector2>);
    /**
     * 计算多边形的有向面积。
     * @returns 逆时针顶点顺序为正、顺时针为负的有向面积。
     */
    signedArea(): number;
    /**
     * 计算多边形面积。
     * @returns 有向面积的绝对值。
     */
    area(): number;
    /**
     * 计算多边形周长。
     * @returns 沿边界闭合一周的折线总长度。
     */
    perimeter(): number;
    /**
     * 计算多边形质心；有向面积为零时回退为顶点坐标的算术平均值。
     * @returns 质心坐标；多边形为空时抛出 `RangeError`。
     */
    centroid(): Vector2;
    /**
     * 获取多边形质心，与 `centroid()` 的结果一致。
     * @returns 由 `centroid()` 计算的质心坐标。
     */
    get center(): Vector2;
    /**
     * 判断多边形面积是否退化。
     * @param epsilon 面积容差，默认为 `1e-9`。
     * @returns 面积不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 判断多边形是否为凸多边形。
     * @returns 所有非零转角符号一致且不全为零时为 `true`。
     */
    isConvex(): boolean;
    /**
     * 判断点是否位于多边形边界上或内部。
     * @param p 查询点。
     * @param epsilon 边界距离容差，默认值为 `1e-9`。
     * @returns 点在边界容差范围内或经射线法判定位于内部时为 `true`。
     */
    contains(p: Vector2, epsilon?: number): boolean;
    /**
     * 求多边形的最小轴对齐包围盒。
     * @returns 覆盖所有顶点的 `AABB2`；空多边形会抛出 `RangeError`。
     */
    getBounds(): AABB2;
}
/** 二维凸多边形；构造参数为有序凸边界，散点请用 `fromPoints` 构造单调链凸包。 */
export declare class ConvexPolygon2 extends Polygon2 {
    /**
     * 由无序点集构造凸包，使用单调链算法去除共线中间点与重复点。
     * @param points 待求凸包的点迭代器。
     * @returns 按逆时针边界顺序给出顶点的凸多边形；点数不超过两个时保留该点集。
     */
    static fromPoints(points: Iterable<Vector2>): ConvexPolygon2;
    /**
     * 求凸多边形沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的顶点坐标副本。
     */
    support(d: Vector2): Vector2;
}
/** 二维三角形。 */
export declare class Triangle2 extends ConvexPolygon2 {
    /**
     * 创建二维三角形。
     * @param a 第一个顶点。
     * @param b 第二个顶点。
     * @param c 第三个顶点。
     */
    constructor(a: Vector2, b: Vector2, c: Vector2);
    /**
     * 获取第一个顶点，直接引用内部顶点数组中的元素。
     * @returns 顶点 `a`。
     */
    get a(): Vector2;
    /**
     * 替换第一个顶点。
     * @param p 新的顶点位置。
     */
    set a(p: Vector2);
    /**
     * 获取第二个顶点，直接引用内部顶点数组中的元素。
     * @returns 顶点 `b`。
     */
    get b(): Vector2;
    /**
     * 替换第二个顶点。
     * @param p 新的顶点位置。
     */
    set b(p: Vector2);
    /**
     * 获取第三个顶点，直接引用内部顶点数组中的元素。
     * @returns 顶点 `c`。
     */
    get c(): Vector2;
    /**
     * 替换第三个顶点。
     * @param p 新的顶点位置。
     */
    set c(p: Vector2);
    /**
     * 按以 `a` 为原点的仿射坐标求三角形内或延展平面上的点。
     * @param u 沿边 `b - a` 的权重。
     * @param v 沿边 `c - a` 的权重。
     * @returns 点 `a + u * (b - a) + v * (c - a)`；`u ≥ 0`、`v ≥ 0` 且 `u + v ≤ 1` 时位于三角形内。
     */
    pointAt(u: number, v: number): Vector2;
}
/** 二维定向矩形，绕中心旋转。 */
export declare class OrientedRectangle extends Oriented2 {
    /** 沿局部 X、Y 轴的半边长。 */
    halfExtents: Vector2;
    /**
     * 创建定向矩形。
     * @param center 矩形中心。
     * @param halfExtents 沿局部 X、Y 轴的半边长，必须为非负有限数。
     * @param rotation 绕中心逆时针旋转的角度，单位为弧度，默认为 `0`。
     */
    constructor(center: Vector2, 
    /** 沿局部 X、Y 轴的半边长。 */
    halfExtents: Vector2, 
    /** 绕中心逆时针旋转的角度，单位为弧度，默认为 `0`。 */
    rotation?: number);
    /**
     * 计算矩形面积。
     * @returns 面积 `4 * halfExtents.x * halfExtents.y`。
     */
    area(): number;
    /**
     * 计算矩形周长。
     * @returns 周长 `4 * (halfExtents.x + halfExtents.y)`。
     */
    perimeter(): number;
    /**
     * 判断矩形是否退化。
     * @param epsilon 半边长的容差，默认为 `1e-9`。
     * @returns 任一方向的半边长度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 判断点是否位于闭矩形内或容差范围内。
     * @param p 查询点。
     * @param epsilon 局部坐标各轴容差，默认为 `1e-9`。
     * @returns 点在旋转后的矩形边界内或容差范围内时为 `true`。
     */
    contains(p: Vector2, epsilon?: number): boolean;
    /**
     * 按局部角点顺序获取世界空间中的四个顶点。
     * @returns 从局部左下角开始逆时针排列的四个角点。
     */
    getCorners(): Vector2[];
    /**
     * 求定向矩形的最小轴对齐包围盒。
     * @returns 覆盖四个角点的 `AABB2`。
     */
    getBounds(): AABB2;
    /**
     * 求定向矩形沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 旋转后矩形上的支撑角点。
     */
    support(d: Vector2): Vector2;
}
/** 二维胶囊体，是线段与圆盘的闵可夫斯基和。 */
export declare class Capsule2 {
    /** 轴线段起点。 */
    a: Vector2;
    /** 轴线段终点。 */
    b: Vector2;
    /** 胶囊体的圆角半径。 */
    radius: number;
    /**
     * 创建二维胶囊体。
     * @param a 轴线段起点。
     * @param b 轴线段终点。
     * @param radius 非负有限半径；非法值会抛出 `RangeError`。
     */
    constructor(
    /** 轴线段起点。 */
    a: Vector2, 
    /** 轴线段终点。 */
    b: Vector2, 
    /** 胶囊体的圆角半径。 */
    radius: number);
    /**
     * 获取轴线段的中点。
     * @returns 两个端点之间的中点。
     */
    get center(): Vector2;
    /**
     * 计算轴线段的长度。
     * @returns 两端点之间的欧氏距离。
     */
    length(): number;
    /**
     * 计算胶囊体面积。
     * @returns 两端半圆与中间矩形部分的面积之和。
     */
    area(): number;
    /**
     * 计算胶囊体周长。
     * @returns 两端半圆弧与两条直边长度之和。
     */
    perimeter(): number;
    /**
     * 判断点是否位于闭胶囊体内或容差范围内。
     * @param p 查询点。
     * @param epsilon 半径方向容差，默认为 `1e-9`。
     * @returns 点到轴线段的距离不超过 `radius + epsilon` 时为 `true`。
     */
    contains(p: Vector2, epsilon?: number): boolean;
    /**
     * 判断胶囊体是否退化。
     * @param epsilon 半径容差，默认为 `1e-9`。
     * @returns 半径不超过 `epsilon` 时为 `true`，即使轴线段长度为零也不视为退化。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 求胶囊体的最小轴对齐包围盒。
     * @returns 由轴线段包围盒向四周扩张半径得到的 `AABB2`。
     */
    getBounds(): AABB2;
    /**
     * 求胶囊体沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 轴线段支撑点沿该方向偏移半径后的点；方向为零时回退到沿正 X 轴偏移半径。
     */
    support(d: Vector2): Vector2;
}
/** 有向圆弧，角度用弧度，pointAt 的参数 0 和 1 分别对应起点和终点。 */
export declare class Arc {
    /** 圆心位置。 */
    center: Vector2;
    /** 圆弧半径。 */
    radius: number;
    /** 起始角，单位为弧度，默认为 `0`。 */
    startAngle: number;
    /** 结束角，单位为弧度，默认为 `2π`。 */
    endAngle: number;
    /** 是否按顺时针方向扫掠，默认为 `false`。 */
    clockwise: boolean;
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
    center: Vector2, 
    /** 圆弧半径。 */
    radius: number, 
    /** 起始角，单位为弧度，默认为 `0`。 */
    startAngle?: number, 
    /** 结束角，单位为弧度，默认为 `2π`。 */
    endAngle?: number, 
    /** 是否按顺时针方向扫掠，默认为 `false`。 */
    clockwise?: boolean);
    /**
     * 获取沿圆弧方向旋转的有向扫掠角，单位为弧度；逆时针为正、顺时针为负。
     * @returns 规范化后的有向扫掠角，绝对值不超过 `2π`。
     */
    get sweepAngle(): number;
    /**
     * 求圆弧参数方程在 `t` 处的位置。
     * @param t 归一化参数，`0` 对应起点，`1` 对应终点，不限制在区间内。
     * @returns 圆弧上对应角度的点；半径为零时返回圆心。
     */
    pointAt(t: number): Vector2;
    /**
     * 计算圆弧长度。
     * @returns 扫掠角绝对值与半径的乘积。
     */
    length(): number;
    /**
     * 判断圆弧是否退化。
     * @param epsilon 长度容差，默认为 `1e-9`。
     * @returns 弧长不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 判断指定角度是否落在圆弧的角度范围内。
     * @param angle 待判断角度，单位为弧度。
     * @param epsilon 角度容差，单位为弧度，默认为 `1e-9`。
     * @returns 角度位于扫掠范围内或端点容差内时为 `true`。
     */
    containsAngle(angle: number, epsilon?: number): boolean;
    /**
     * 判断点是否位于圆弧上或容差范围内。
     * @param p 查询点。
     * @param epsilon 径向容差，默认为 `1e-9`。
     * @returns 点到圆周的距离不超过 `epsilon` 且对应角度在圆弧范围内时为 `true`；半径为零时仅按到圆心的距离判断。
     */
    contains(p: Vector2, epsilon?: number): boolean;
    /**
     * 求圆弧的最小轴对齐包围盒。
     * @returns 覆盖起止点及弧内可达坐标轴极值点的 `AABB2`。
     */
    getBounds(): AABB2;
}
/** 浮点尺寸。 */
export declare class Size {
    /** 宽度。 */
    width: number;
    /** 高度。 */
    height: number;
    /**
     * 创建尺寸。
     * @param width 宽度，必须为非负有限数，默认为 `0`。
     * @param height 高度，必须为非负有限数，默认为 `0`。
     */
    constructor(
    /** 宽度。 */
    width?: number, 
    /** 高度。 */
    height?: number);
    /**
     * 计算尺寸对应矩形的面积。
     * @returns 宽与高的乘积。
     */
    area(): number;
    /**
     * 判断尺寸是否退化。
     * @param epsilon 尺寸容差，默认为 `1e-9`。
     * @returns 宽或高中较小者不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 将尺寸转换为二维向量。
     * @returns 分量为 `(width, height)` 的新 `Vector2`。
     */
    toVector2(): Vector2;
}
/** 保留小数的轴对齐矩形。 */
export declare class RectFloat extends Size {
    /** 左上角 X 坐标。 */
    x: number;
    /** 左上角 Y 坐标。 */
    y: number;
    /**
     * 创建浮点轴对齐矩形。
     * @param x 左上角 X 坐标，默认为 `0`。
     * @param y 左上角 Y 坐标，默认为 `0`。
     * @param width 宽度，必须为非负有限数，默认为 `0`。
     * @param height 高度，必须为非负有限数，默认为 `0`。
     */
    constructor(
    /** 左上角 X 坐标。 */
    x?: number, 
    /** 左上角 Y 坐标。 */
    y?: number, 
    /** 矩形宽度，默认为 `0`。 */
    width?: number, 
    /** 矩形高度，默认为 `0`。 */
    height?: number);
    /**
     * 获取左边界 X 坐标，等于 `x`。
     * @returns 左边界 X 坐标。
     */
    get left(): number;
    /**
     * 获取上边界 Y 坐标，等于 `y`。
     * @returns 上边界 Y 坐标。
     */
    get top(): number;
    /**
     * 获取右边界 X 坐标。
     * @returns `x + width`。
     */
    get right(): number;
    /**
     * 获取下边界 Y 坐标。
     * @returns `y + height`。
     */
    get bottom(): number;
    /**
     * 获取矩形中心坐标。
     * @returns 中心点的新向量。
     */
    get center(): Vector2;
    /**
     * 获取当前宽高对应的尺寸。
     * @returns 新的 `Size` 实例。
     */
    get size(): Size;
    /**
     * 计算矩形周长。
     * @returns 四边总长度 `2 * (width + height)`。
     */
    perimeter(): number;
    /**
     * 将矩形转换为最小轴对齐包围盒。
     * @returns 以左上角和右下角构造的 `AABB2`。
     */
    getBounds(): AABB2;
    /**
     * 按边界顺序获取矩形四个角点。
     * @returns 左上、右上、右下、左下四个角点。
     */
    getCorners(): Vector2[];
    /**
     * 判断点是否位于矩形内或容差范围内。
     * @param p 查询点。
     * @param epsilon 边界容差，默认为 `1e-9`。
     * @returns 点在闭矩形边界或内部时为 `true`。
     */
    contains(p: Vector2, epsilon?: number): boolean;
    /**
     * 判断两个矩形是否相交或接触。
     * @param other 另一个浮点矩形。
     * @returns 两者的闭包围盒存在重叠时为 `true`。
     */
    intersects(other: RectFloat): boolean;
    /**
     * 求矩形沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 矩形边界上的支撑角点。
     */
    support(d: Vector2): Vector2;
}
export {};
