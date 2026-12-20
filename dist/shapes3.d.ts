import { Vector3 } from './vector3.js';
import { Quaternion } from './quaternion.js';
import { BoundingBox } from './bounding-box.js';
import { BoundingSphere } from './bounding-sphere.js';
import type BoundingFrustum from './bounding-frustum.js';
/** 参数直线 origin + t * direction，方向不必归一化。 */
export declare class Line3 {
    /** 直线经过的基准点。 */
    origin: Vector3;
    /** 直线的方向向量，不必归一化。 */
    direction: Vector3;
    /**
     * 创建三维直线。
     * @param origin 直线经过的基准点。
     * @param direction 直线的方向向量，不必归一化。
     */
    constructor(
    /** 直线经过的基准点。 */
    origin: Vector3, 
    /** 直线的方向向量，不必归一化。 */
    direction: Vector3);
    /**
     * 通过两个点构造直线。
     * @param a 直线经过的第一个点。
     * @param b 直线经过的第二个点；与 `a` 重合时得到退化直线。
     * @returns 从 `a` 指向 `b` 的新直线。
     */
    static fromPoints(a: Vector3, b: Vector3): Line3;
    /**
     * 求直线在参数 `t` 处的位置。
     * @param t 参数值，`0` 对应基准点，`1` 对应沿方向前进一个方向向量。
     * @returns 位置向量 `origin + direction * t`。
     */
    pointAt(t: number): Vector3;
    /**
     * 求直线上距指定点最近的点。
     * @param p 查询点。
     * @returns 该点在直线上的正交投影；退化直线返回基准点。
     */
    closestPoint(p: Vector3): Vector3;
    /**
     * 计算指定点到直线的距离。
     * @param p 查询点。
     * @returns 非负欧氏距离。
     */
    distanceTo(p: Vector3): number;
    /**
     * 判断点是否位于直线上或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离容差，默认为 `1e-9`。
     * @returns 到直线的距离不超过 `epsilon` 时为 `true`。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 判断直线是否退化。
     * @param epsilon 方向向量长度容差，默认为 `1e-9`。
     * @returns 方向向量长度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
}
/** 闭线段，端点对应参数 0 和 1。 */
export declare class Segment3 {
    /** 线段的起点，对应参数 `0`。 */
    a: Vector3;
    /** 线段的终点，对应参数 `1`。 */
    b: Vector3;
    /**
     * 创建三维闭线段。
     * @param a 起点。
     * @param b 终点。
     */
    constructor(
    /** 线段的起点，对应参数 `0`。 */
    a: Vector3, 
    /** 线段的终点，对应参数 `1`。 */
    b: Vector3);
    /**
     * 获取从起点指向终点的方向向量。
     * @returns 新向量 `b - a`。
     */
    get direction(): Vector3;
    /**
     * 获取线段中点。
     * @returns 参数 `0.5` 处的点。
     */
    get center(): Vector3;
    /**
     * 求线段参数方程在 `t` 处的位置。
     * @param t 线性插值参数，`0` 对应 `a`，`1` 对应 `b`，不限制在区间内。
     * @returns 位置向量 `a + (b - a) * t`。
     */
    pointAt(t: number): Vector3;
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
    closestPoint(p: Vector3): Vector3;
    /**
     * 计算指定点到线段的最短距离。
     * @param p 查询点。
     * @returns 非负欧氏距离。
     */
    distanceTo(p: Vector3): number;
    /**
     * 判断点是否在线段上或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离容差，默认为 `1e-9`。
     * @returns 到线段的距离不超过 `epsilon` 时为 `true`。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 判断线段是否退化。
     * @param epsilon 长度容差，默认为 `1e-9`。
     * @returns 线段长度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 求线段的最小轴对齐包围盒。
     * @returns 包住两个端点的 `BoundingBox`。
     */
    getBounds(): BoundingBox;
    /**
     * 求线段沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的端点副本。
     */
    support(d: Vector3): Vector3;
}
/** 三维三角形，按右手法则确定正面。 */
export declare class Triangle3 {
    /** 三角形第一个顶点。 */
    a: Vector3;
    /** 三角形第二个顶点。 */
    b: Vector3;
    /** 三角形第三个顶点。 */
    c: Vector3;
    /**
     * 创建三维三角形。
     * @param a 第一个顶点。
     * @param b 第二个顶点。
     * @param c 第三个顶点。
     */
    constructor(
    /** 三角形第一个顶点。 */
    a: Vector3, 
    /** 三角形第二个顶点。 */
    b: Vector3, 
    /** 三角形第三个顶点。 */
    c: Vector3);
    /**
     * 按顶点顺序获取三个顶点。
     * @returns 包含 `a`、`b`、`c` 的顶点数组。
     */
    get vertices(): Vector3[];
    /**
     * 获取三角形重心。
     * @returns 三个顶点的算术平均位置。
     */
    get center(): Vector3;
    /**
     * 计算三角形的单位法线。
     * @returns 按右手定则指向正面外侧的单位法线；退化三角形返回零向量。
     */
    normal(): Vector3;
    /**
     * 计算三角形面积。
     * @returns 三条边围成的面积。
     */
    area(): number;
    /**
     * 计算三角形周长。
     * @returns 三条边长之和。
     */
    perimeter(): number;
    /**
     * 判断三角形是否退化。
     * @param epsilon 面积容差，默认为 `1e-9`。
     * @returns 面积不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 求三角形仿射参数对应的点。
     * @param u 沿边 `b - a` 的权重。
     * @param v 沿边 `c - a` 的权重。
     * @returns 点 `a + u * (b - a) + v * (c - a)`。
     */
    pointAt(u: number, v: number): Vector3;
    /**
     * 判断点是否位于三角形内或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离与边界容差，默认为 `1e-9`。
     * @returns 点在三角形面上或边界容差内时为 `true`；退化三角形按三条边判断。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 求三角形的最小轴对齐包围盒。
     * @returns 覆盖三个顶点的 `BoundingBox`。
     */
    getBounds(): BoundingBox;
    /**
     * 求三角形沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的顶点副本。
     */
    support(d: Vector3): Vector3;
}
/** 按边界顺序给出的凸四边形，沿 a-c 剖分。 */
export declare class Quad {
    /** 四边形第一个顶点。 */
    a: Vector3;
    /** 四边形第二个顶点。 */
    b: Vector3;
    /** 四边形第三个顶点。 */
    c: Vector3;
    /** 四边形第四个顶点。 */
    d: Vector3;
    /**
     * 创建凸四边形。
     * @param a 第一个顶点。
     * @param b 第二个顶点。
     * @param c 第三个顶点。
     * @param d 第四个顶点。
     */
    constructor(
    /** 四边形第一个顶点。 */
    a: Vector3, 
    /** 四边形第二个顶点。 */
    b: Vector3, 
    /** 四边形第三个顶点。 */
    c: Vector3, 
    /** 四边形第四个顶点。 */
    d: Vector3);
    /**
     * 按边界顺序获取四个顶点。
     * @returns 包含 `a`、`b`、`c`、`d` 的顶点数组。
     */
    get vertices(): Vector3[];
    /**
     * 获取四边形中心。
     * @returns 四个顶点坐标的算术平均位置。
     */
    get center(): Vector3;
    /**
     * 沿对角线 `a-c` 将四边形剖分为两个三角形。
     * @returns 三角形 `(a, b, c)` 与 `(a, c, d)` 组成的新数组。
     */
    triangles(): Triangle3[];
    /**
     * 计算四边形面积。
     * @returns 两个剖分三角形面积之和。
     */
    area(): number;
    /**
     * 计算四边形周长。
     * @returns 四条边长之和。
     */
    perimeter(): number;
    /**
     * 判断点是否位于四边形内或容差范围内。
     * @param p 查询点。
     * @param epsilon 三角形边界容差，默认为 `1e-9`。
     * @returns 点位于任一剖分三角形内或边界容差内时为 `true`。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 判断四边形是否退化。
     * @param epsilon 面积容差，默认为 `1e-9`。
     * @returns 面积不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 求四边形的最小轴对齐包围盒。
     * @returns 覆盖四个顶点的 `BoundingBox`。
     */
    getBounds(): BoundingBox;
    /**
     * 求四边形沿指定方向的支撑点。
     * @param direction 支撑方向，不必归一化。
     * @returns 投影最大的顶点副本。
     */
    support(direction: Vector3): Vector3;
}
/** 三维轴对称实体的抽象基类，以有向线段 `a-b` 为轴，轴长由 `length` 给出。 */
declare abstract class AxialSolid {
    /** 轴线起点。 */
    a: Vector3;
    /** 轴线终点。 */
    b: Vector3;
    /** 轴对称截面的半径。 */
    radius: number;
    /**
     * 初始化轴对称实体。
     * @param a 轴线起点。
     * @param b 轴线终点。
     * @param radius 非负有限半径；非法值会抛出 `RangeError`。
     */
    constructor(
    /** 轴线起点。 */
    a: Vector3, 
    /** 轴线终点。 */
    b: Vector3, 
    /** 轴对称截面的半径。 */
    radius: number);
    /**
     * 获取轴线中点。
     * @returns 线段 `a-b` 的中点。
     */
    get center(): Vector3;
    /**
     * 获取轴向高度，与 `length()` 相等。
     * @returns 两端点之间的欧氏距离。
     */
    get height(): number;
    /**
     * 计算轴向长度。
     * @returns 两端点 `a` 与 `b` 之间的欧氏距离。
     */
    length(): number;
    /**
     * 判断实体是否退化。
     * @param epsilon 半径与高度容差，默认为 `1e-9`。
     * @returns 半径或轴向高度不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 获取归一化的轴线方向；零轴长时按垂直于 Z 轴的圆盘处理。
     * @returns 从 `a` 指向 `b` 的单位向量，或零轴长时的 `Vector3.unitZ`。
     */
    protected axis(): Vector3;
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
    };
    /**
     * 计算轴线端点处沿指定方向展开的径向偏移向量。
     * @param d 支撑方向，不必归一化。
     * @returns 位于垂直轴平面内、模长为半径且沿 `d` 在该平面投影方向的向量；投影为零时返回零向量。
     */
    protected rim(d: Vector3): Vector3;
    /**
     * 计算垂直轴线圆盘在三个坐标轴方向上的半宽。
     * @returns 圆盘在三个世界坐标轴方向上的最大投影偏移向量。
     */
    protected diskExtents(): Vector3;
}
/** 线段与球的闵可夫斯基和，轴长为零时仍为球体。 */
export declare class Capsule extends AxialSolid {
    /**
     * 计算胶囊体体积。
     * @returns 体积 `π * radius² * (length + 4 * radius / 3)`。
     */
    volume(): number;
    /**
     * 计算胶囊体表面积。
     * @returns 表面积 `2π * radius * (length + 2 * radius)`。
     */
    surfaceArea(): number;
    /**
     * 判断点是否位于闭胶囊体内或容差范围内。
     * @param p 查询点。
     * @param epsilon 半径方向容差，默认为 `1e-9`。
     * @returns 点到轴线段的距离不超过 `radius + epsilon` 时为 `true`。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 判断胶囊体是否退化。
     * @param epsilon 半径容差，默认为 `1e-9`。
     * @returns 半径不超过 `epsilon` 时为 `true`，轴长不影响判断。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 求胶囊体的最小轴对齐包围盒。
     * @returns 由轴线段包围盒向各轴扩张半径得到的 `BoundingBox`。
     */
    getBounds(): BoundingBox;
    /**
     * 求胶囊体沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 轴线段支撑点沿该方向偏移半径后的点；方向为零时偏移为零。
     */
    support(d: Vector3): Vector3;
}
/** 圆柱，a/b 为两底面圆心。 */
export declare class Cylinder extends AxialSolid {
    /**
     * 计算圆柱体积。
     * @returns 体积 `π * radius² * height`。
     */
    volume(): number;
    /**
     * 计算圆柱表面积。
     * @returns 总表面积 `2π * radius * (radius + height)`。
     */
    surfaceArea(): number;
    /**
     * 判断点是否位于闭圆柱内或容差范围内。
     * @param p 查询点。
     * @param epsilon 轴向与径向容差，默认为 `1e-9`。
     * @returns 点的高度位于 `[-epsilon, height + epsilon]` 且径向距离不超过 `radius + epsilon` 时为 `true`。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 求圆柱的最小轴对齐包围盒。
     * @returns 由两底面圆心包围盒向各轴扩张圆盘半宽得到的 `BoundingBox`。
     */
    getBounds(): BoundingBox;
    /**
     * 求圆柱沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 对应底面圆上的支撑点。
     */
    support(d: Vector3): Vector3;
}
/** 圆锥，a 为底心，b 为顶点。 */
export declare class Cone extends AxialSolid {
    /**
     * 计算圆锥体积。
     * @returns 体积 `π * radius² * height / 3`。
     */
    volume(): number;
    /**
     * 计算圆锥表面积。
     * @returns 底面积与侧面积之和 `π * radius * (radius + hypot(radius, height))`。
     */
    surfaceArea(): number;
    /**
     * 判断点是否位于闭圆锥内或容差范围内。
     * @param p 查询点。
     * @param epsilon 轴向与径向容差，默认为 `1e-9`。
     * @returns 点位于底面与顶点之间且径向距离不超过该高度处截面半径加容差时为 `true`。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 求圆锥的最小轴对齐包围盒。
     * @returns 覆盖底面圆盘与顶点的 `BoundingBox`。
     */
    getBounds(): BoundingBox;
    /**
     * 求圆锥沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 顶点与底面圆支撑点中投影更大的一个。
     */
    support(d: Vector3): Vector3;
}
/** 带朝向的三维定向形状基类，使用局部正交标架，构造时会将四元数单位化。 */
declare abstract class Oriented3 {
    /** 形状中心的世界坐标。 */
    center: Vector3;
    /** 表示局部坐标系朝向的单位四元数。 */
    orientation: Quaternion;
    /**
     * 初始化定向形状的中心、姿态与尺寸。
     * @param center 形状中心。
     * @param orientation 旋转四元数，构造时会单位化并替换为规范化后的副本。
     * @param size 三个局部半轴或半长，各分量必须为非负有限数。
     */
    constructor(
    /** 形状中心的世界坐标。 */
    center: Vector3, 
    /** 表示局部坐标系朝向的单位四元数。 */
    orientation: Quaternion, 
    /** 局部三个方向的半轴或半长，用于校验尺寸合法性。 */
    size: Vector3);
    /**
     * 获取局部坐标轴在世界空间中的方向。
     * @returns 局部 X、Y、Z 三个单位轴方向组成的元组。
     */
    getAxes(): [Vector3, Vector3, Vector3];
    /**
     * 将世界空间向量变换到局部坐标系，不进行平移。
     * @param v 待变换的世界空间向量。
     * @returns 使用姿态四元数共轭旋转后的局部向量。
     */
    protected local(v: Vector3): Vector3;
    /**
     * 将局部坐标点变换到世界坐标系。
     * @param p 局部坐标点。
     * @returns 经姿态旋转并加上中心平移后的世界坐标点。
     */
    protected world(p: Vector3): Vector3;
}
/** 定向包围盒，halfExtents 为三个局部半长。 */
export declare class OrientedBoundingBox extends Oriented3 {
    /** 沿局部 X、Y、Z 轴的半边长。 */
    halfExtents: Vector3;
    /**
     * 创建定向包围盒。
     * @param center 包围盒中心。
     * @param halfExtents 沿局部 X、Y、Z 轴的半边长，各分量必须为非负有限数。
     * @param orientation 局部坐标系相对世界的旋转四元数，默认为单位四元数。
     */
    constructor(center: Vector3, 
    /** 沿局部 X、Y、Z 轴的半边长。 */
    halfExtents: Vector3, 
    /** 局部坐标系相对世界的旋转四元数，默认为单位四元数。 */
    orientation?: Quaternion);
    /**
     * 获取定向包围盒的八个世界空间角点。
     * @returns 由局部半长各分量取正负号得到的八个角点数组。
     */
    getCorners(): Vector3[];
    /**
     * 计算定向包围盒体积。
     * @returns 体积 `8 * x * y * z`，其中 `x`、`y`、`z` 为三个局部半长。
     */
    volume(): number;
    /**
     * 计算定向包围盒表面积。
     * @returns 表面积 `8 * (x*y + x*z + y*z)`。
     */
    surfaceArea(): number;
    /**
     * 判断定向包围盒是否退化。
     * @param epsilon 半长容差，默认为 `1e-9`。
     * @returns 任一方向的半长不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 判断点是否位于定向包围盒内或容差范围内。
     * @param p 查询点。
     * @param epsilon 局部坐标各轴容差，默认为 `1e-9`。
     * @returns 点的局部坐标绝对值均不超过对应半长加容差时为 `true`。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 求定向包围盒的最小轴对齐包围盒。
     * @returns 覆盖八个角点的 `BoundingBox`。
     */
    getBounds(): BoundingBox;
    /**
     * 求定向包围盒沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 将方向变换到局部坐标系后选取的最远角点。
     */
    support(d: Vector3): Vector3;
}
/** `OrientedBoundingBox` 的简短导出别名。 */
export { OrientedBoundingBox as OBB };
/** 椭球体，radii 为三个局部半轴。 */
export declare class Ellipsoid extends Oriented3 {
    /** 沿局部 X、Y、Z 轴的半轴长度。 */
    radii: Vector3;
    /**
     * 创建三维椭球体。
     * @param center 椭球中心。
     * @param radii 沿局部 X、Y、Z 轴的半轴长度，各分量必须为非负有限数。
     * @param orientation 局部坐标系相对世界的旋转四元数，默认为单位四元数。
     */
    constructor(center: Vector3, 
    /** 沿局部 X、Y、Z 轴的半轴长度。 */
    radii: Vector3, 
    /** 局部坐标系相对世界的旋转四元数，默认为单位四元数。 */
    orientation?: Quaternion);
    /**
     * 计算椭球体体积。
     * @returns 体积 `4π * x * y * z / 3`，其中 `x`、`y`、`z` 为三个局部半轴。
     */
    volume(): number;
    /**
     * 判断点是否位于闭椭球体内或容差范围内。
     * @param p 查询点。
     * @param epsilon 归一化半径容差，默认为 `1e-9`。
     * @returns 局部坐标按半轴归一化后的长度不超过 `1 + epsilon` 时为 `true`。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 判断椭球体是否退化。
     * @param epsilon 半轴容差，默认为 `1e-9`。
     * @returns 最短半轴不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 求椭球体沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 世界空间中沿该方向最远的椭球面点；零方向返回中心点。
     */
    support(d: Vector3): Vector3;
    /**
     * 求椭球体的最小轴对齐包围盒。
     * @returns 以椭球中心为中心、覆盖椭球体的 `BoundingBox`。
     */
    getBounds(): BoundingBox;
}
/** 四面体，有向体积按顶点顺序计算。 */
export declare class Tetrahedron {
    /** 四面体第一个顶点。 */
    a: Vector3;
    /** 四面体第二个顶点。 */
    b: Vector3;
    /** 四面体第三个顶点。 */
    c: Vector3;
    /** 四面体第四个顶点。 */
    d: Vector3;
    /**
     * 创建四面体。
     * @param a 第一个顶点。
     * @param b 第二个顶点。
     * @param c 第三个顶点。
     * @param d 第四个顶点。
     */
    constructor(
    /** 四面体第一个顶点。 */
    a: Vector3, 
    /** 四面体第二个顶点。 */
    b: Vector3, 
    /** 四面体第三个顶点。 */
    c: Vector3, 
    /** 四面体第四个顶点。 */
    d: Vector3);
    /**
     * 按构造顶点顺序获取四个顶点。
     * @returns 包含 `a`、`b`、`c`、`d` 的顶点数组。
     */
    get vertices(): Vector3[];
    /**
     * 获取四面体重心。
     * @returns 四个顶点坐标的算术平均位置。
     */
    get center(): Vector3;
    /**
     * 计算四面体的有向体积。
     * @returns 按顶点顺序确定的带符号体积，符号反映顶点定向。
     */
    signedVolume(): number;
    /**
     * 计算四面体体积。
     * @returns 有向体积的绝对值。
     */
    volume(): number;
    /**
     * 计算四面体表面积。
     * @returns 四个三角面的面积之和。
     */
    surfaceArea(): number;
    /**
     * 判断点是否位于四面体内或容差范围内。
     * @param p 查询点。
     * @param epsilon 面距离容差，默认为 `1e-9`。
     * @returns 点位于所有面内侧容差内时为 `true`；体积为零时按四个三角面判断。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 判断四面体是否退化。
     * @param epsilon 体积容差，默认为 `1e-9`。
     * @returns 体积不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 求四面体的最小轴对齐包围盒。
     * @returns 覆盖四个顶点的 `BoundingBox`。
     */
    getBounds(): BoundingBox;
    /**
     * 求四面体沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的顶点副本。
     */
    support(d: Vector3): Vector3;
}
/** 三角形三个顶点在顶点数组中的索引元组。 */
type Indices = [number, number, number];
/** `Indices` 的公开别名，表示三角形的三个顶点索引。 */
export type { Indices as TriangleIndices };
/** 三维 QuickHull 凸包；`faces` 索引 `vertices`，非退化时法线向外；共面输入仅保留单个平面上的扇形剖分。 */
export declare class ConvexHull {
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
    constructor(points: Iterable<Vector3>, tolerance?: number);
    /**
     * 由点集构造凸包。
     * @param points 输入点迭代器。
     * @param tolerance 非负有限容差；省略时自动选取。
     * @returns 新的 `ConvexHull` 实例。
     */
    static fromPoints(points: Iterable<Vector3>, tolerance?: number): ConvexHull;
    /**
     * 获取凸包顶点坐标的算术平均值。
     * @returns 凸包顶点集的中心；空凸包会抛出 `RangeError`。
     */
    get center(): Vector3;
    /**
     * 求凸包顶点的轴对齐包围盒。
     * @returns 覆盖所有凸包顶点的 `BoundingBox`；空凸包会抛出 `RangeError`。
     */
    getBounds(): BoundingBox;
    /**
     * 求凸包沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化。
     * @returns 投影最大的凸包顶点副本；空凸包会抛出 `RangeError`。
     */
    support(d: Vector3): Vector3;
    /**
     * 判断凸包是否退化。
     * @param epsilon 体积容差，默认为 `0`。
     * @returns 维度小于 `3` 或体积不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 判断点是否位于凸包内或容差范围内。
     * @param p 查询点。
     * @param epsilon 距离与面边界容差，默认为 `1e-9`。
     * @returns 点位于凸包内或容差范围内时为 `true`；空凸包始终返回 `false`。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 计算凸包体积。
     * @returns 三维凸包的体积；维度小于 `3` 时为 `0`。
     */
    volume(): number;
    /**
     * 计算凸包表面积。
     * @returns 所有三角面面积之和。
     */
    surfaceArea(): number;
}
/** 包围体类型，覆盖轴对齐盒、有向盒、球、视锥与其他有限凸体。 */
export type BoundingVolume = BoundingBox | BoundingSphere | BoundingFrustum | OrientedBoundingBox | Ellipsoid | Capsule | Cylinder | Cone | ConvexHull | Tetrahedron | MeshBounds;
/** 网格轴对齐边界，可生成以盒心为中心的保守包围球。 */
export declare class MeshBounds {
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
     * 由顶点集合构造网格边界。
     * @param points 顶点位置迭代器；必须非空且坐标有限。
     * @returns 新的 `MeshBounds` 实例。
     */
    static fromPoints(points: Iterable<Vector3>): MeshBounds;
    /**
     * 支持三维向量序列或由 XYZ 开头的带步长数值顶点数据，步长和偏移以元素计。
     * @param vertices 三维向量序列，或包含顶点 XYZ 分量的数值数组类对象。
     * @param stride 相邻顶点起始位置的元素间隔，默认为 `3`，必须为不小于 `3` 的整数。
     * @param offset 首个顶点 X 分量的元素偏移，默认为 `0`，必须为非负整数。
     * @returns 新的 `MeshBounds` 实例；布局参数非法或未找到完整顶点时抛出 `RangeError`。
     */
    static fromVertices(vertices: Iterable<Vector3> | ArrayLike<number>, stride?: number, offset?: number): MeshBounds;
    /**
     * 获取边界中心。
     * @returns 最小角点与最大角点的中点。
     */
    get center(): Vector3;
    /**
     * 获取三轴尺寸。
     * @returns 向量 `max - min`。
     */
    get size(): Vector3;
    /**
     * 将网格边界转换为包围盒。
     * @returns 由当前最小、最大角点构造的新 `BoundingBox`。
     */
    get box(): BoundingBox;
    /**
     * 获取以盒心为中心、覆盖整个包围盒的保守包围球。
     * @returns 半径为盒体对角线一半的新 `BoundingSphere`。
     */
    get sphere(): BoundingSphere;
    /**
     * 获取当前网格边界的包围盒。
     * @returns 等价于 `box` 的新 `BoundingBox` 实例。
     */
    getBounds(): BoundingBox;
    /**
     * 判断网格边界是否退化。
     * @param epsilon 尺寸容差，默认为 `1e-9`。
     * @returns 最短轴尺寸不超过 `epsilon` 时为 `true`。
     */
    isDegenerate(epsilon?: number): boolean;
    /**
     * 判断点是否位于闭边界盒内或容差范围内。
     * @param p 查询点。
     * @param epsilon 各轴边界容差，默认为 `1e-9`。
     * @returns 点在各轴均落于 `[min - epsilon, max + epsilon]` 时为 `true`。
     */
    contains(p: Vector3, epsilon?: number): boolean;
    /**
     * 求网格边界沿指定方向的支撑点。
     * @param d 支撑方向，不必归一化；分量为零时取对应上界。
     * @returns 对应角点坐标。
     */
    support(d: Vector3): Vector3;
}
