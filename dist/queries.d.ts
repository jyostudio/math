import type { BoundingBox } from "./bounding-box.js";
import type { BoundingSphere } from "./bounding-sphere.js";
import type { Plane } from "./plane.js";
import type Ray from "./ray.js";
import type { Capsule, Cylinder, Line3, OrientedBoundingBox, Segment3, Triangle3 } from "./shapes3.js";
import { Vector2 } from "./vector2.js";
import { Vector3 } from "./vector3.js";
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
export declare class ClosestPoint {
    /**
     * 投影到无限直线；方向为零时取原点。
     * @param point 待投影的点。
     * @param line 目标无限直线，方向无需归一化。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 直线上的最近点。
     */
    static onLine(point: Vector3, line: Line3, out?: Vector3): Vector3;
    /**
     * 投影到闭线段。
     * @param point 待投影的点。
     * @param segment 目标闭线段。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 线段上的最近点；线段退化为点时返回该端点。
     */
    static onSegment(point: Vector3, segment: Segment3, out?: Vector3): Vector3;
    /**
     * 正交投影到 n·x + d = 0；零法线按无约束处理。
     * @param point 待投影的点。
     * @param plane 目标平面，法线无需是单位向量；零法线时直接返回原点坐标。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 平面上的最近点。
     */
    static onPlane(point: Vector3, plane: Plane, out?: Vector3): Vector3;
    /**
     * 投影到三角形（包含边界），支持退化三角形。
     * @param point 待投影的点。
     * @param triangle 目标三角形。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 三角形上的最近点。
     */
    static onTriangle(point: Vector3, triangle: Triangle3, out?: Vector3): Vector3;
    /**
     * 球体上的最近点。
     * @param point 待投影的点。
     * @param sphere 目标球体（按闭实体处理）。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 球面上的最近点；点位于球内时返回其自身坐标。
     */
    static onSphere(point: Vector3, sphere: BoundingSphere, out?: Vector3): Vector3;
    /**
     * 轴对齐包围盒上的最近点。
     * @param point 待投影的点。
     * @param box 目标轴对齐包围盒（按闭实体处理）。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 盒上的最近点；点位于盒内时返回其自身坐标。
     */
    static onBox(point: Vector3, box: BoundingBox, out?: Vector3): Vector3;
    /**
     * 在有向盒的局部正交基上逐轴限幅并变回世界坐标。
     * @param point 待投影的点。
     * @param box 目标有向包围盒（按闭实体处理）。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 有向盒上的最近点；点位于盒内时返回其自身坐标。
     */
    static onOBB(point: Vector3, box: OrientedBoundingBox, out?: Vector3): Vector3;
    /**
     * 胶囊上的最近点；两端重合时等价于球体。
     * @param point 待投影的点。
     * @param capsule 目标胶囊（按闭实体处理），由轴线段与半径定义。
     * @param out 可选的输出向量；省略时新建 `Vector3`，传入时会被写入并返回。
     * @returns 胶囊表面上的最近点；点位于胶囊内时返回其自身坐标。
     */
    static onCapsule(point: Vector3, capsule: Capsule, out?: Vector3): Vector3;
    /**
     * 两闭线段的最近点对，平行、相交或退化为点时同样有效。
     * @param a 第一条闭线段。
     * @param b 第二条闭线段。
     * @param out 可选的输出对象；省略时新建 `SegmentClosestPoints`，传入时其各字段会被覆盖写入。
     * @returns 包含两最近点、插值系数和距离平方的结果对象。
     */
    static betweenSegments(a: Segment3, b: Segment3, out?: SegmentClosestPoints): SegmentClosestPoints;
}
/** 非负世界距离。闭实体相交时返回零，Squared 后缀表示距离平方。 */
export declare class Distance {
    /**
     * 点到三角形的距离平方。
     * @param point 查询点。
     * @param triangle 目标三角形，支持退化情形。
     * @returns 点到三角形上最近点距离的平方。
     */
    static pointTriangleSquared(point: Vector3, triangle: Triangle3): number;
    /**
     * 点到三角形的距离。
     * @param point 查询点。
     * @param triangle 目标三角形，支持退化情形。
     * @returns 非负世界距离。
     */
    static pointTriangle(point: Vector3, triangle: Triangle3): number;
    /**
     * 点到线段的距离平方。
     * @param point 查询点。
     * @param segment 目标闭线段。
     * @returns 点到线段上最近点距离的平方。
     */
    static pointSegmentSquared(point: Vector3, segment: Segment3): number;
    /**
     * 点到线段的距离。
     * @param point 查询点。
     * @param segment 目标闭线段。
     * @returns 非负世界距离。
     */
    static pointSegment(point: Vector3, segment: Segment3): number;
    /**
     * 点到平面的无符号距离，法线不必为单位向量。
     * @param point 查询点。
     * @param plane 目标平面；零法线时返回 0。
     * @returns 点到平面的非负垂直距离。
     */
    static pointPlane(point: Vector3, plane: Plane): number;
    /**
     * 点到平面的距离平方。
     * @param point 查询点。
     * @param plane 目标平面。
     * @returns 点到平面距离的平方。
     */
    static pointPlaneSquared(point: Vector3, plane: Plane): number;
    /**
     * 两线段的距离平方。
     * @param a 第一条线段。
     * @param b 第二条线段。
     * @returns 两线段间最短距离的平方；相交时为零。
     */
    static segmentSegmentSquared(a: Segment3, b: Segment3): number;
    /**
     * 两线段的距离。
     * @param a 第一条线段。
     * @param b 第二条线段。
     * @returns 两线段间的最短距离；相交时为零。
     */
    static segmentSegment(a: Segment3, b: Segment3): number;
    /**
     * 半射线到线段的距离平方；零方向射线视为点。
     * @param ray 查询射线，方向无需归一化。
     * @param segment 目标闭线段。
     * @returns 射线与线段间最短距离的平方。
     */
    static raySegmentSquared(ray: Ray, segment: Segment3): number;
    /**
     * 半射线到线段的距离。
     * @param ray 查询射线，方向无需归一化。
     * @param segment 目标闭线段。
     * @returns 射线与线段间的最短距离。
     */
    static raySegment(ray: Ray, segment: Segment3): number;
    /**
     * 球体到轴对齐盒的距离。
     * @param sphere 查询球体。
     * @param box 目标轴对齐包围盒。
     * @returns 两者间的非负最短距离；相交或包含时为零。
     */
    static sphereBox(sphere: BoundingSphere, box: BoundingBox): number;
    /**
     * 球体到轴对齐盒的距离平方。
     * @param sphere 查询球体。
     * @param box 目标轴对齐包围盒。
     * @returns 球体到盒距离的平方。
     */
    static sphereBoxSquared(sphere: BoundingSphere, box: BoundingBox): number;
    /**
     * 两胶囊的距离。
     * @param a 第一个胶囊。
     * @param b 第二个胶囊。
     * @returns 两胶囊表面间的最短距离；相交或相切时为零。
     */
    static capsuleCapsule(a: Capsule, b: Capsule): number;
    /**
     * 两胶囊的距离平方。
     * @param a 第一个胶囊。
     * @param b 第二个胶囊。
     * @returns 两胶囊间距离的平方。
     */
    static capsuleCapsuleSquared(a: Capsule, b: Capsule): number;
}
/** 射线命中记录。可反复作为出参传入，未命中时不改动。 */
export declare class RaycastHit {
    /** 从射线或线段起点量起的世界距离。 */
    distance: number;
    /** 世界空间命中点。 */
    point: Vector3;
    /** 几何法线，不随射线翻转；实体内部起射时为零。 */
    normal: Vector3;
    /** 对应三角形顶点 a、b、c 的权重；非三角形命中为零。 */
    barycentric: Vector3;
    /** 网格内的三角形序号，非网格查询为 -1。 */
    triangleIndex: number;
    /** 由顶点纹理坐标插值得到，未提供纹理坐标时为空。 */
    uv?: Vector2;
    /** 射线是否从法线一侧进入。 */
    frontFace: boolean;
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
/** 闭边界相交检测。射线/线段返回最近命中或 null，方向无需归一化，失败不写出参。 */
export declare class Intersection {
    /**
     * 双面射线与三角形；参数可直接传出参，或先传选项再传出参。零方向和共面射线无唯一穿刺点。
     * @param ray 查询射线，方向无需归一化。
     * @param triangle 目标三角形。
     * @param options 射线检测选项；也可以直接传入 `RaycastHit` 作为出参，此时按默认选项检测。
     * @param out 可选输出命中记录；省略或复用 `options` 传入的命中对象时写入该对象。
     * @returns 命中记录；未命中时返回 `null`。
     */
    static rayTriangle(ray: Ray, triangle: Triangle3, options?: RaycastOptions | RaycastHit, out?: RaycastHit): RaycastHit | null;
    /**
     * 在共享边处使用一致的剪切投影判定。
     * @param ray 查询射线，方向无需归一化。
     * @param triangle 目标三角形。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 命中记录；未命中时返回 `null`。
     */
    static rayTriangleWatertight(ray: Ray, triangle: Triangle3, out?: RaycastHit): RaycastHit | null;
    /**
     * 胶囊由中间圆柱和两个球帽构成，轴长为零时按球检测。
     * @param ray 查询射线，方向无需归一化。
     * @param capsule 目标胶囊，由轴线段端点与半径定义。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 最近命中记录；未命中时返回 `null`。
     */
    static rayCapsule(ray: Ray, capsule: Capsule, out?: RaycastHit): RaycastHit | null;
    /**
     * 有限圆柱，含平底盖；轴长为零、无法定义底面时按球检测。
     * @param ray 查询射线，方向无需归一化。
     * @param cylinder 目标圆柱，由轴线段端点与半径定义。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 最近命中记录；未命中时返回 `null`。
     */
    static rayCylinder(ray: Ray, cylinder: Cylinder, out?: RaycastHit): RaycastHit | null;
    /**
     * 在有向盒局部正交基上执行平板裁剪；平行于某个面时不做除法。
     * @param ray 查询射线，方向无需归一化。
     * @param box 目标有向包围盒。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 最近命中记录；未命中时返回 `null`。
     */
    static rayOBB(ray: Ray, box: OrientedBoundingBox, out?: RaycastHit): RaycastHit | null;
    /**
     * 求三角形列表或索引网格的最近命中；距离相同保留先出现的面。
     * 有顶点 UV 时以重心坐标插值。无效索引或不完整的三角形会抛出 RangeError。
     * @param ray 查询射线，方向无需归一化。
     * @param mesh 三角形列表或带顶点、可选索引与 UV 的三角形网格。
     * @param options 射线检测选项；也可以直接传入 `RaycastHit` 作为出参，此时按默认选项检测。
     * @param out 可选输出命中记录；省略或复用 `options` 传入的命中对象时写入该对象。
     * @returns 最近命中记录；未命中时返回 `null`。
     */
    static rayMesh(ray: Ray, mesh: readonly Triangle3[] | TriangleMesh, options?: RaycastOptions | RaycastHit, out?: RaycastHit): RaycastHit | null;
    /**
     * 闭线段与三角形；共面时返回沿 a→b 的首个交点。
     * @param segment 查询闭线段。
     * @param triangle 目标三角形。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 命中记录；不相交时返回 `null`。
     */
    static segmentTriangle(segment: Segment3, triangle: Triangle3, out?: RaycastHit): RaycastHit | null;
    /**
     * 闭线段与球体；起点在球内时距离为零。
     * @param segment 查询闭线段。
     * @param sphere 目标球体。
     * @param out 可选输出命中记录；省略时新建，传入时会被写入。
     * @returns 命中记录；未命中时返回 `null`。
     */
    static segmentSphere(segment: Segment3, sphere: BoundingSphere, out?: RaycastHit): RaycastHit | null;
    /**
     * 球体与三角形。
     * @param sphere 查询球体。
     * @param triangle 目标三角形，支持退化情形。
     * @returns 相交或包含时返回 `true`。
     */
    static sphereTriangle(sphere: BoundingSphere, triangle: Triangle3): boolean;
    /**
     * 球体与胶囊，含相切。
     * @param sphere 查询球体。
     * @param capsule 目标胶囊。
     * @returns 相交或相切时返回 `true`。
     */
    static sphereCapsule(sphere: BoundingSphere, capsule: Capsule): boolean;
    /**
     * 两胶囊，含平行或退化的中轴。
     * @param a 第一个胶囊。
     * @param b 第二个胶囊。
     * @returns 相交或相切时返回 `true`。
     */
    static capsuleCapsule(a: Capsule, b: Capsule): boolean;
    /**
     * 胶囊与三角形相交检测；中轴穿面、端点到面和中轴到三条边覆盖全部最近特征。
     * @param capsule 查询胶囊。
     * @param triangle 目标三角形。
     * @returns 相交或相切时返回 `true`。
     */
    static capsuleTriangle(capsule: Capsule, triangle: Triangle3): boolean;
    /**
     * 轴对齐盒与三角形的 13 轴 SAT 测试；退化三角形也适用。
     * @param box 查询轴对齐包围盒。
     * @param triangle 目标三角形。
     * @returns 相交或包含时返回 `true`。
     */
    static boxTriangle(box: BoundingBox, triangle: Triangle3): boolean;
    /**
     * 两个有向盒的 15 轴 SAT 检测。
     * @param a 第一个有向盒。
     * @param b 第二个有向盒。
     * @returns 相交或包含时返回 `true`。
     */
    static obbObb(a: OrientedBoundingBox, b: OrientedBoundingBox): boolean;
    /**
     * 双向检测每条边与对面的交点，覆盖共面包含、共边和退化为线段的情形。
     * @param a 第一个三角形。
     * @param b 第二个三角形。
     * @returns 两三角形相交或接触时返回 `true`。
     */
    static triangleTriangle(a: Triangle3, b: Triangle3): boolean;
}
