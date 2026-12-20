import { expect } from 'chai';
import {
    AABB2, Arc, Capsule, Capsule2, Circle, Cone, ConvexHull, ConvexPolygon2,
    Cylinder, Ellipse, Ellipsoid, Line2, Line3, MeshBounds, OBB, OrientedBoundingBox,
    OrientedRectangle, Polygon2, Quad, Ray2, RectFloat, Segment2, Segment3, Size,
    Quaternion, Tetrahedron, Triangle2, Triangle3, Vector2, Vector3
} from '../dist/index.js';

/**
 * 构造指定坐标的二维向量，分量默认 0。
 * @param x X 分量，默认 0。
 * @param y Y 分量，默认 0。
 * @returns 对应的 Vector2 实例。
 */
const v2 = (x = 0, y = 0) => new Vector2(x, y);
/**
 * 构造指定坐标的三维向量，分量默认 0。
 * @param x X 分量，默认 0。
 * @param y Y 分量，默认 0。
 * @param z Z 分量，默认 0。
 * @returns 对应的 Vector3 实例。
 */
const v3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
/**
 * 断言二维点的 x、y 坐标与期望值接近。
 * @param p 实际二维点。
 * @param x 期望的 x 坐标。
 * @param y 期望的 y 坐标。
 * @param eps 每个坐标的绝对误差阈值，默认 1e-10。
 */
const near2 = (p, x, y, eps = 1e-10) => {
    expect(p.x).to.be.closeTo(x, eps);
    expect(p.y).to.be.closeTo(y, eps);
};
/**
 * 断言三维点的 x、y、z 坐标与期望值接近。
 * @param p 实际三维点。
 * @param x 期望的 x 坐标。
 * @param y 期望的 y 坐标。
 * @param z 期望的 z 坐标。
 * @param eps 每个坐标的绝对误差阈值，默认 1e-10。
 */
const near3 = (p, x, y, z, eps = 1e-10) => {
    expect(p.x).to.be.closeTo(x, eps);
    expect(p.y).to.be.closeTo(y, eps);
    expect(p.z).to.be.closeTo(z, eps);
};

describe('二维图元', () => {
    it('Line2、Ray2、Segment2 计算投影和边界', () => {
        const line = new Line2(v2(0, 0), v2(2, 0));
        near2(line.closestPoint(v2(1, 3)), 1, 0);
        expect(line.contains(v2(4, 0))).to.equal(true);
        const ray = new Ray2(v2(0, 0), v2(1, 0));
        near2(ray.closestPoint(v2(-2, 2)), 0, 0);
        const segment = new Segment2(v2(-1, 0), v2(1, 0));
        expect(segment.length()).to.equal(2);
        expect(segment.contains(v2(0, 0))).to.equal(true);
        expect(segment.getBounds().min.x).to.equal(-1);
    });

    it('Circle、Ellipse、Arc 提供面积、包含和边界', () => {
        const circle = new Circle(v2(1, 2), 2);
        expect(circle.area()).to.be.closeTo(4 * Math.PI, 1e-12);
        expect(circle.contains(v2(2, 2))).to.equal(true);
        near2(circle.support(v2(1, 0)), 3, 2);
        const ellipse = new Ellipse(v2(), v2(2, 1));
        expect(ellipse.area()).to.equal(2 * Math.PI);
        expect(ellipse.contains(v2(1, 0))).to.equal(true);
        const arc = new Arc(v2(), 2, 0, Math.PI / 2);
        expect(arc.length()).to.be.closeTo(Math.PI, 1e-12);
        near2(arc.pointAt(1), 0, 2);
    });

    it('多边形和凸包支持面积、质心与 support', () => {
        const square = new Polygon2([v2(0, 0), v2(2, 0), v2(2, 2), v2(0, 2)]);
        expect(square.area()).to.equal(4);
        near2(square.center, 1, 1);
        expect(square.contains(v2(1, 1))).to.equal(true);
        const hull = ConvexPolygon2.fromPoints([v2(0, 0), v2(2, 0), v2(2, 2), v2(0, 2), v2(1, 1)]);
        expect(hull.vertices).to.have.length(4);
        near2(hull.support(v2(1, 1)), 2, 2);
        expect(new Triangle2(v2(0, 0), v2(2, 0), v2(0, 2)).area()).to.equal(2);
    });

    it('AABB2、OrientedRectangle、RectFloat、Size 与 Capsule2', () => {
        const box = new AABB2(v2(-1, -2), v2(3, 4));
        expect(box.area()).to.equal(24);
        expect(box.contains(v2(0, 0))).to.equal(true);
        const rect = new OrientedRectangle(v2(), v2(1, 2), Math.PI / 2);
        expect(rect.area()).to.equal(8);
        expect(rect.getAxes()[0].y).to.be.closeTo(1, 1e-12);
        expect(new Capsule2(v2(0, 0), v2(2, 0), 1).area()).to.be.closeTo(Math.PI + 4, 1e-12);
        const floatRect = new RectFloat(.5, 1.5, 2.5, 3.5);
        expect(floatRect.right).to.equal(3);
        expect(floatRect.contains(v2(1, 2))).to.equal(true);
        expect(new Size(2, 3).area()).to.equal(6);
    });
});

describe('三维图元', () => {
    it('Line3、Segment3、Triangle3、Quad 和 Tetrahedron', () => {
        const line = new Line3(v3(), v3(1, 0, 0));
        near3(line.closestPoint(v3(2, 1, 0)), 2, 0, 0);
        const segment = new Segment3(v3(), v3(0, 0, 2));
        expect(segment.length()).to.equal(2);
        const tri = new Triangle3(v3(), v3(2, 0, 0), v3(0, 2, 0));
        expect(tri.area()).to.equal(2);
        expect(tri.contains(v3(.25, .25, 0))).to.equal(true);
        const quad = new Quad(v3(), v3(1, 0, 0), v3(1, 1, 0), v3(0, 1, 0));
        expect(quad.area()).to.equal(1);
        near3(quad.getBounds().max, 1, 1, 0);
        expect(new Tetrahedron(v3(), v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)).volume()).to.equal(1 / 6);
    });

    it('Capsule、Cylinder、Cone、Ellipsoid 与 OBB 的 contains/support', () => {
        const capsule = new Capsule(v3(0, 0, 0), v3(0, 0, 2), 1);
        expect(capsule.contains(v3(0, 0, 1))).to.equal(true);
        expect(capsule.volume()).to.be.closeTo(Math.PI * (2 + 4 / 3), 1e-12);
        const cylinder = new Cylinder(v3(), v3(0, 0, 2), 1);
        expect(cylinder.contains(v3(.5, 0, 1))).to.equal(true);
        expect(cylinder.volume()).to.be.closeTo(2 * Math.PI, 1e-12);
        expect(new Cone(v3(), v3(0, 0, 3), 1).volume()).to.be.closeTo(Math.PI, 1e-12);
        expect(new Ellipsoid(v3(), v3(2, 3, 4)).contains(v3(1, 1, 1))).to.equal(true);
        const obb = new OrientedBoundingBox(v3(), v3(1, 2, 3));
        expect(OBB).to.equal(OrientedBoundingBox);
        expect(obb.getAxes()).to.have.length(3);
        near3(obb.support(v3(1, 0, 0)), 1, 2, 3);
        expect(obb.contains(v3(.5, 1, 2))).to.equal(true);
        const rotated = new OBB(v3(1, 2, 3), v3(2, 1, .5), new Quaternion(0, 0, 1, 1));
        near3(rotated.getAxes()[0], 0, 1, 0);
        near3(rotated.getBounds().max, 2, 4, 3.5);
        expect(rotated.contains(v3(1, 4, 3))).to.equal(true);
        expect(rotated.contains(v3(3, 2, 3))).to.equal(false);
    });

    it('QuickHull 对四面体和共面/共线输入正确降维', () => {
        const tetra = new ConvexHull([v3(), v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)]);
        expect(tetra.dimension).to.equal(3);
        expect(tetra.faces).to.have.length(4);
        expect(tetra.volume()).to.be.closeTo(1 / 6, 1e-12);
        expect(tetra.contains(v3(.1, .1, .1))).to.equal(true);
        const planar = new ConvexHull([v3(0, 0, 0), v3(2, 0, 0), v3(2, 2, 0), v3(0, 2, 0), v3(1, 1, 0)]);
        expect(planar.dimension).to.equal(2);
        expect(planar.faces).to.have.length(2);
        expect(planar.contains(v3(1, 1, 0))).to.equal(true);
        expect(planar.contains(v3(1, 1, .01))).to.equal(false);
        expect(planar.surfaceArea()).to.equal(4);
        expect(planar.volume()).to.equal(0);
        const linear = new ConvexHull([v3(0, 0, 0), v3(1, 0, 0), v3(2, 0, 0)]);
        expect(linear.dimension).to.equal(1);
        expect(linear.faces).to.have.length(0);
        expect(linear.contains(v3(3))).to.equal(false);
        expect(linear.contains(v3(1))).to.equal(true);
        const single = new ConvexHull([v3(4, 1), v3(4, 1)]);
        expect(single.dimension).to.equal(0);
        expect(single.contains(v3(4, 1))).to.equal(true);
        const empty = new ConvexHull([]);
        expect(empty.dimension).to.equal(-1);
        expect(empty.contains(v3())).to.equal(false);
        expect(() => empty.support(v3(1))).to.throw(RangeError);
    });

    it('QuickHull 多轮扩张：平移立方体、内部点、重复点和外向封闭面', () => {
        const m = 2 ** 30, center = v3(m, -m, m);
        const points = [center, v3(m + .5, -m, m)];
        for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
            points.push(v3(m + x, -m + y, m + z));
        }
        const hull = new ConvexHull([...points, points[4], points[6]]);
        expect(hull.vertices).to.have.length(8);
        expect(hull.faces).to.have.length(12);
        expect(hull.volume()).to.be.closeTo(8, 1e-12);
        expect(hull.surfaceArea()).to.be.closeTo(24, 1e-12);
        expect(points.every(p => hull.contains(p))).to.equal(true);
        expect(hull.contains(v3(m, -m - 2, m))).to.equal(false);
        near3(hull.support(v3(2, -3, 1)), m + 1, -m - 1, m + 1);
        const edges = new Set();
        for (const indices of hull.faces) {
            const [a, b, c] = indices.map(i => hull.vertices[i]);
            const n = new Triangle3(a, b, c).normal();
            expect(Vector3.dot(n, Vector3.subtract(center, a))).to.be.lessThan(0);
            for (let i = 0; i < 3; ++i) edges.add(`${indices[i]}:${indices[(i + 1) % 3]}`);
        }
        expect(edges.size).to.equal(36);
        for (const key of edges) expect(edges.has(key.split(':').reverse().join(':'))).to.equal(true);
    });

    it('QuickHull 斜平面降维时排除边上非极点，支持重复点与乱序', () => {
        const points = [v3(0, 0, 0), v3(1, 0, 1), v3(0, 2, 2), v3(2, 2, 4), v3(2, 0, 2), v3(1, 1, 2)];
        const hull = new ConvexHull([...points, ...points].reverse());
        expect(hull.dimension).to.equal(2);
        expect(hull.vertices).to.have.length(4);
        expect(hull.surfaceArea()).to.be.closeTo(4 * Math.sqrt(3), 1e-10);
        expect(points.every(p => hull.contains(p))).to.equal(true);
        expect(hull.contains(v3(1, 1, 1))).to.equal(false);
    });

    it('MeshBounds 提供运行时边界类和数组顶点构造', () => {
        const bounds = MeshBounds.fromVertices([0, 1, 2, 2, -1, 4, -3, 0, 1]);
        near3(bounds.min, -3, -1, 1);
        near3(bounds.max, 2, 1, 4);
        expect(bounds.contains(v3(0, 0, 2))).to.equal(true);
        expect(bounds.box.min).to.equal(bounds.min);
        expect(bounds.sphere.radius).to.be.greaterThan(0);
        const packed = MeshBounds.fromVertices(new Float32Array([99, 1, 2, 3, 88, 4, 5, 6]), 4, 1);
        near3(packed.center, 2.5, 3.5, 4.5);
        near3(new MeshBounds([v3(), v3(1, 2, 3)]).size, 1, 2, 3);
        expect(() => MeshBounds.fromPoints([])).to.throw(RangeError);
    });
});
