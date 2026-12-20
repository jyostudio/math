import { Vector2 } from './vector2.js';
import { SAT } from './convex.js';
import { AABB2, Capsule2, Circle, ConvexPolygon2, OrientedRectangle, Polygon2, Segment2 } from './shapes2.js';

/**
 * 计算两个二维向量的点积。
 * @param a 第一个向量。
 * @param b 第二个向量。
 * @returns 点积 `a · b`。
 */
const dot = (a: Vector2, b: Vector2) => a.x * b.x + a.y * b.y;
/**
 * 计算两个二维向量之差。
 * @param a 被减向量。
 * @param b 减去的向量。
 * @returns 新的差向量 `a - b`。
 */
const sub = (a: Vector2, b: Vector2) => new Vector2(a.x - b.x, a.y - b.y);
/**
 * 计算两个二维向量的二维叉积（标量）。
 * @param a 第一个向量。
 * @param b 第二个向量。
 * @returns 叉积 `a.x * b.y - a.y * b.x`。
 */
const cross = (a: Vector2, b: Vector2) => a.x * b.y - a.y * b.x;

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
export class Intersection2D {
    /**
     * 求两条闭线段的交点；平行且共线时返回沿第一条线段 `a → b` 的首个重叠点。
     * @param a 第一条闭线段。
     * @param b 第二条闭线段。
     * @param epsilon 平行与端点判定的容差，默认 `1e-12`；方向叉积与共线判定会按线段长度缩放。
     * @returns 交点；平行不共线或不相交时返回 `null`。
     */
    static segmentSegment(a: Segment2, b: Segment2, epsilon = 1e-12): Vector2 | null {
        const p = a.a,
            q = b.a,
            r = sub(a.b, p),
            s = sub(b.b, q),
            denominator = cross(r, s),
            qp = sub(q, p);
        if (Math.abs(denominator) <= epsilon * Math.hypot(r.x, r.y) * Math.hypot(s.x, s.y)) {
            if (Math.abs(cross(qp, r)) > epsilon * Math.hypot(r.x, r.y)) return null;
            const d = dot(r, r);
            if (!d) return b.contains(a.a, epsilon) ? new Vector2(a.a.x, a.a.y) : null;
            const t0 = dot(qp, r) / d,
                t1 = t0 + dot(s, r) / d,
                lo = Math.max(0, Math.min(t0, t1)),
                hi = Math.min(1, Math.max(t0, t1));
            return lo <= hi + epsilon ? a.pointAt(Math.max(0, Math.min(1, lo))) : null;
        }
        const t = cross(qp, s) / denominator,
            u = cross(qp, r) / denominator;
        return t >= -epsilon && t <= 1 + epsilon && u >= -epsilon && u <= 1 + epsilon
            ? a.pointAt(Math.max(0, Math.min(1, t)))
            : null;
    }

    /**
     * 判断两个圆是否相交或包含；相切或重合视为相交。
     * @param a 第一个圆。
     * @param b 第二个圆。
     * @returns 圆心距不超过半径之和时返回 `true`。
     */
    static circleCircle(a: Circle, b: Circle): boolean {
        return Vector2.distanceSquared(a.center, b.center) <= (a.radius + b.radius) ** 2;
    }

    /**
     * 判断两个轴对齐矩形是否相交或接触。
     * @param a 第一个轴对齐矩形。
     * @param b 第二个轴对齐矩形。
     * @returns 两个矩形有公共点时返回 `true`。
     */
    static boxBox(a: AABB2, b: AABB2): boolean {
        return a.intersects(b);
    }

    /**
     * 判断圆与轴对齐矩形是否相交或接触。
     * @param circle 查询圆。
     * @param box 目标轴对齐矩形。
     * @returns 圆心到矩形的距离不超过半径时返回 `true`。
     */
    static circleBox(circle: Circle, box: AABB2): boolean {
        const x = Math.max(box.min.x, Math.min(circle.center.x, box.max.x));
        const y = Math.max(box.min.y, Math.min(circle.center.y, box.max.y));
        return (circle.center.x - x) ** 2 + (circle.center.y - y) ** 2 <= circle.radius ** 2;
    }

    /**
     * 判断两个凸多边形或有向矩形是否相交或接触。
     * @param a 第一个凸多边形或有向矩形；有向矩形会先转换为凸多边形。
     * @param b 第二个凸多边形或有向矩形；有向矩形会先转换为凸多边形。
     * @returns 分离轴测试判定两者相交时返回 `true`。
     */
    static polygonPolygon(a: ConvexPolygon2 | OrientedRectangle, b: ConvexPolygon2 | OrientedRectangle): boolean {
        return SAT.polygonPolygon(
            a instanceof OrientedRectangle ? new ConvexPolygon2(a.getCorners()) : a,
            b instanceof OrientedRectangle ? new ConvexPolygon2(b.getCorners()) : b
        );
    }

    /**
     * 两轴相交或最短轴距不超过半径和时命中。
     * @param a 第一个胶囊。
     * @param b 第二个胶囊。
     * @returns 两个胶囊相交或相切时返回 `true`。
     */
    static capsuleCapsule(a: Capsule2, b: Capsule2): boolean {
        const u = new Segment2(a.a, a.b),
            v = new Segment2(b.a, b.b);
        if (Intersection2D.segmentSegment(u, v)) return true;
        const radius = a.radius + b.radius;
        return (
            u.distanceTo(b.a) <= radius ||
            u.distanceTo(b.b) <= radius ||
            v.distanceTo(a.a) <= radius ||
            v.distanceTo(a.b) <= radius
        );
    }

    /**
     * 求最近射线命中；起点在闭圆盘中时距离为零。
     * @param origin 射线起点。
     * @param direction 射线方向向量，内部会归一化；零向量或非有限长度时视为无效。
     * @param circle 目标圆（按闭圆盘处理）。
     * @returns 最近命中记录；方向无效、未命中或仅相交于反向延长线时返回 `null`。
     */
    static rayCircle(origin: Vector2, direction: Vector2, circle: Circle): RaycastHit2D | null {
        const len = Math.hypot(direction.x, direction.y);
        if (!len || !Number.isFinite(len)) return null;
        const ux = direction.x / len,
            uy = direction.y / len,
            ox = origin.x - circle.center.x,
            oy = origin.y - circle.center.y;
        const c = ox * ox + oy * oy - circle.radius ** 2,
            projection = ox * ux + oy * uy;
        if (c <= 0)
            return {
                distance: 0,
                point: new Vector2(origin.x, origin.y),
                normal: Vector2.normalizeSafe(new Vector2(ox, oy), new Vector2(-ux, -uy))
            };
        const height = Math.abs(ox * uy - oy * ux);
        if (height > circle.radius) return null;
        const distance = -projection - Math.sqrt((circle.radius - height) * (circle.radius + height));
        if (distance < 0) return null;
        const point = new Vector2(origin.x + ux * distance, origin.y + uy * distance);
        return { distance, point, normal: Vector2.normalizeSafe(sub(point, circle.center), new Vector2(-ux, -uy)) };
    }
}

/** 最近点查询与世界空间二维距离。 */
export class ClosestPoint2D {
    /**
     * 求点到闭线段的最近点；线段退化为点时返回该端点。
     * @param p 查询点。
     * @param s 目标闭线段。
     * @param out 接收最近点的输出向量，默认新建 `Vector2`；会被写入并返回。
     * @returns 线段上的最近点 `out`。
     */
    static onSegment(p: Vector2, s: Segment2, out = new Vector2()): Vector2 {
        const d = sub(s.b, s.a),
            length = dot(d, d),
            t = length ? Math.max(0, Math.min(1, dot(sub(p, s.a), d) / length)) : 0;
        out.x = s.a.x + d.x * t;
        out.y = s.a.y + d.y * t;
        return out;
    }
    /**
     * 求点到轴对齐矩形的最近点。
     * @param p 查询点。
     * @param box 目标轴对齐矩形。
     * @param out 接收最近点的输出向量，默认新建 `Vector2`；会被写入并返回。
     * @returns 矩形上的最近点 `out`；点在矩形内时为其自身坐标。
     */
    static onBox(p: Vector2, box: AABB2, out = new Vector2()): Vector2 {
        out.x = Math.max(box.min.x, Math.min(p.x, box.max.x));
        out.y = Math.max(box.min.y, Math.min(p.y, box.max.y));
        return out;
    }
    /**
     * 求点到圆周的最近点。
     * @param p 查询点。
     * @param circle 目标圆。
     * @param out 接收最近点的输出向量，默认新建 `Vector2`；会被写入并返回。
     * @returns 圆上的最近点 `out`；点在圆内或圆上时返回其自身坐标，点与圆心重合时返回圆心。
     */
    static onCircle(p: Vector2, circle: Circle, out = new Vector2()): Vector2 {
        const dx = p.x - circle.center.x,
            dy = p.y - circle.center.y,
            length = Math.hypot(dx, dy);
        const scale = length > circle.radius && length ? circle.radius / length : length ? 1 : 0;
        out.x = circle.center.x + dx * scale;
        out.y = circle.center.y + dy * scale;
        return out;
    }
    /**
     * 求点到多边形（含边界）的最近点；空多边形会抛出 `RangeError`。
     * @param p 查询点。
     * @param polygon 目标多边形。
     * @param out 接收最近点的输出向量，默认新建 `Vector2`；会被写入并返回。
     * @returns 多边形上的最近点 `out`；点位于多边形内时为其自身坐标。
     */
    static onPolygon(p: Vector2, polygon: Polygon2, out = new Vector2()): Vector2 {
        if (polygon.contains(p)) {
            out.x = p.x;
            out.y = p.y;
            return out;
        }
        let distance = Infinity,
            x = 0,
            y = 0;
        for (let i = 0; i < polygon.vertices.length; i++) {
            const candidate = ClosestPoint2D.onSegment(
                p,
                new Segment2(polygon.vertices[i], polygon.vertices[(i + 1) % polygon.vertices.length])
            );
            const current = Vector2.distanceSquared(candidate, p);
            if (current < distance) {
                distance = current;
                x = candidate.x;
                y = candidate.y;
            }
        }
        if (!polygon.vertices.length) throw new RangeError('空多边形没有最近点。');
        out.x = x;
        out.y = y;
        return out;
    }
}

/** 二维世界空间距离查询。 */
export class Distance2D {
    /**
     * 点到闭线段的距离。
     * @param point 查询点。
     * @param segment 目标闭线段。
     * @returns 非负世界距离。
     */
    static pointSegment(point: Vector2, segment: Segment2) {
        return Vector2.distance(point, ClosestPoint2D.onSegment(point, segment));
    }
    /**
     * 点到闭线段的距离平方。
     * @param point 查询点。
     * @param segment 目标闭线段。
     * @returns 点到线段距离的平方。
     */
    static pointSegmentSquared(point: Vector2, segment: Segment2) {
        return Vector2.distanceSquared(point, ClosestPoint2D.onSegment(point, segment));
    }
    /**
     * 点到轴对齐矩形的距离。
     * @param point 查询点。
     * @param box 目标轴对齐矩形。
     * @returns 非负世界距离；点在矩形内或边界上时为零。
     */
    static pointBox(point: Vector2, box: AABB2) {
        return Vector2.distance(point, ClosestPoint2D.onBox(point, box));
    }
    /**
     * 点到圆周的距离。
     * @param point 查询点。
     * @param circle 目标圆。
     * @returns 点到圆周的非负距离；点在圆内或圆上时为零。
     */
    static pointCircle(point: Vector2, circle: Circle) {
        return Math.max(0, Vector2.distance(point, circle.center) - circle.radius);
    }
}
