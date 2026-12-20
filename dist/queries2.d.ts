import { Vector2 } from './vector2.js';
import { AABB2, Capsule2, Circle, ConvexPolygon2, OrientedRectangle, Polygon2, Segment2 } from './shapes2.js';
/** 二维射线命中记录。 */
export interface RaycastHit2D {
    /** 从射线起点到命中点的世界空间距离。 */
    distance: number;
    /** 世界空间中的命中点坐标。 */
    point: Vector2;
    /** 由圆心指向命中点的单位法线；起点在圆内时指向起点方向，退化时回退为射线反方向。 */
    normal: Vector2;
}
/** 2D 平面闭图元的几何查询；相切视为相交，长度按世界空间距离报告。 */
export declare class Intersection2D {
    /**
     * 求两条闭线段的交点；平行且共线时返回沿第一条线段 `a → b` 的首个重叠点。
     * @param a 第一条闭线段。
     * @param b 第二条闭线段。
     * @param epsilon 平行与端点判定的容差，默认 `1e-12`；方向叉积与共线判定会按线段长度缩放。
     * @returns 交点；平行不共线或不相交时返回 `null`。
     */
    static segmentSegment(a: Segment2, b: Segment2, epsilon?: number): Vector2 | null;
    /**
     * 判断两个圆是否相交或包含；相切或重合视为相交。
     * @param a 第一个圆。
     * @param b 第二个圆。
     * @returns 圆心距不超过半径之和时返回 `true`。
     */
    static circleCircle(a: Circle, b: Circle): boolean;
    /**
     * 判断两个轴对齐矩形是否相交或接触。
     * @param a 第一个轴对齐矩形。
     * @param b 第二个轴对齐矩形。
     * @returns 两个矩形有公共点时返回 `true`。
     */
    static boxBox(a: AABB2, b: AABB2): boolean;
    /**
     * 判断圆与轴对齐矩形是否相交或接触。
     * @param circle 查询圆。
     * @param box 目标轴对齐矩形。
     * @returns 圆心到矩形的距离不超过半径时返回 `true`。
     */
    static circleBox(circle: Circle, box: AABB2): boolean;
    /**
     * 判断两个凸多边形或有向矩形是否相交或接触。
     * @param a 第一个凸多边形或有向矩形；有向矩形会先转换为凸多边形。
     * @param b 第二个凸多边形或有向矩形；有向矩形会先转换为凸多边形。
     * @returns 分离轴测试判定两者相交时返回 `true`。
     */
    static polygonPolygon(a: ConvexPolygon2 | OrientedRectangle, b: ConvexPolygon2 | OrientedRectangle): boolean;
    /**
     * 两轴相交或最短轴距不超过半径和时命中。
     * @param a 第一个胶囊。
     * @param b 第二个胶囊。
     * @returns 两个胶囊相交或相切时返回 `true`。
     */
    static capsuleCapsule(a: Capsule2, b: Capsule2): boolean;
    /**
     * 求最近射线命中；起点在闭圆盘中时距离为零。
     * @param origin 射线起点。
     * @param direction 射线方向向量，内部会归一化；零向量或非有限长度时视为无效。
     * @param circle 目标圆（按闭圆盘处理）。
     * @returns 最近命中记录；方向无效、未命中或仅相交于反向延长线时返回 `null`。
     */
    static rayCircle(origin: Vector2, direction: Vector2, circle: Circle): RaycastHit2D | null;
}
/** 最近点查询与世界空间二维距离。 */
export declare class ClosestPoint2D {
    /**
     * 求点到闭线段的最近点；线段退化为点时返回该端点。
     * @param p 查询点。
     * @param s 目标闭线段。
     * @param out 接收最近点的输出向量，默认新建 `Vector2`；会被写入并返回。
     * @returns 线段上的最近点 `out`。
     */
    static onSegment(p: Vector2, s: Segment2, out?: Vector2): Vector2;
    /**
     * 求点到轴对齐矩形的最近点。
     * @param p 查询点。
     * @param box 目标轴对齐矩形。
     * @param out 接收最近点的输出向量，默认新建 `Vector2`；会被写入并返回。
     * @returns 矩形上的最近点 `out`；点在矩形内时为其自身坐标。
     */
    static onBox(p: Vector2, box: AABB2, out?: Vector2): Vector2;
    /**
     * 求点到圆周的最近点。
     * @param p 查询点。
     * @param circle 目标圆。
     * @param out 接收最近点的输出向量，默认新建 `Vector2`；会被写入并返回。
     * @returns 圆上的最近点 `out`；点在圆内或圆上时返回其自身坐标，点与圆心重合时返回圆心。
     */
    static onCircle(p: Vector2, circle: Circle, out?: Vector2): Vector2;
    /**
     * 求点到多边形（含边界）的最近点；空多边形会抛出 `RangeError`。
     * @param p 查询点。
     * @param polygon 目标多边形。
     * @param out 接收最近点的输出向量，默认新建 `Vector2`；会被写入并返回。
     * @returns 多边形上的最近点 `out`；点位于多边形内时为其自身坐标。
     */
    static onPolygon(p: Vector2, polygon: Polygon2, out?: Vector2): Vector2;
}
/** 二维世界空间距离查询。 */
export declare class Distance2D {
    /**
     * 点到闭线段的距离。
     * @param point 查询点。
     * @param segment 目标闭线段。
     * @returns 非负世界距离。
     */
    static pointSegment(point: Vector2, segment: Segment2): number;
    /**
     * 点到闭线段的距离平方。
     * @param point 查询点。
     * @param segment 目标闭线段。
     * @returns 点到线段距离的平方。
     */
    static pointSegmentSquared(point: Vector2, segment: Segment2): number;
    /**
     * 点到轴对齐矩形的距离。
     * @param point 查询点。
     * @param box 目标轴对齐矩形。
     * @returns 非负世界距离；点在矩形内或边界上时为零。
     */
    static pointBox(point: Vector2, box: AABB2): number;
    /**
     * 点到圆周的距离。
     * @param point 查询点。
     * @param circle 目标圆。
     * @returns 点到圆周的非负距离；点在圆内或圆上时为零。
     */
    static pointCircle(point: Vector2, circle: Circle): number;
}
