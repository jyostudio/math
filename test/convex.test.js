import { expect } from 'chai';
import { BoundingBox, BoundingSphere, Capsule, Contact, ConvexHull, ConvexPolygon2, EPA, GJK,
    MinkowskiSum, OrientedBoundingBox, Quaternion, SAT, Sweep, Vector2, Vector3 } from '../dist/index.js';

/**
 * 构造指定坐标的 Vector3，未给出的分量默认为 0。
 * @param x X 分量。
 * @param y Y 分量，默认 0。
 * @param z Z 分量，默认 0。
 * @returns 对应的 Vector3 实例。
 */
const v = (x, y = 0, z = 0) => new Vector3(x, y, z);
/**
 * 构造以 x 为中心、在 y/z 方向范围为 [-1, 1] 的 2×2×2 轴对齐包围盒。
 * @param x 包围盒中心的 X 坐标。
 * @returns 中心位于 (x, 0, 0) 的 BoundingBox。
 */
const box = x => new BoundingBox(v(x - 1, -1, -1), v(x + 1, 1, 1));
/**
 * 构造半径为 1、球心位于指定坐标的包围球。
 * @param x 球心 X 坐标。
 * @param y 球心 Y 坐标，默认 0。
 * @param z 球心 Z 坐标，默认 0。
 * @returns 半径为 1 的 BoundingSphere。
 */
const sphere = (x, y = 0, z = 0) => new BoundingSphere(v(x, y, z), 1);
/**
 * 由多组二维坐标构造凸多边形。
 * @param points 依次传入的 `[x, y]` 顶点坐标二元组。
 * @returns 顶点按传入顺序排列的 ConvexPolygon2。
 */
const polygon = (...points) => new ConvexPolygon2(points.map(([x, y]) => new Vector2(x, y)));
/**
 * 断言三维向量或点的 x、y、z 分量分别接近期望值。
 * @param actual 实际向量对象。
 * @param expected 期望向量对象。
 * @param tolerance 每个分量的绝对误差阈值，默认 1e-6。
 */
function near(actual, expected, tolerance = 1e-6) {
    for (const axis of ['x', 'y', 'z']) expect(actual[axis]).to.be.closeTo(expected[axis], tolerance);
}
/**
 * 校验接触结果对象：穿透深度、单位法线以及两点沿法线方向的分离量是否自洽。
 * @param contact 待检查的 Contact 结果。
 * @param depth 期望的穿透深度。
 */
function checkContact(contact, depth) {
    expect(contact).to.be.instanceOf(Contact);
    expect(contact.penetration).to.be.closeTo(depth, 1e-6);
    const { pointA, pointB, normal } = contact;
    expect(Math.hypot(...normal)).to.be.closeTo(1, 1e-9);
    for (const axis of ['x', 'y', 'z']) expect(pointA[axis] - pointB[axis]).to.be.closeTo(depth * normal[axis], 2e-6);
}

describe('Convex collision', () => {
    it('tests rotated OBBs and includes contact on a parallel face', () => {
        const rotation = Quaternion.createFromAxisAngle(Vector3.unitZ, Math.PI / 4);
        /**
         * 构造绕 Z 轴旋转 45°、半尺寸为 (3, 0.5, 1) 的定向包围盒。
         * @param x 中心 X 坐标。
         * @param y 中心 Y 坐标。
         * @returns 对应位置的 OrientedBoundingBox。
         */
        const obb = (x, y) => new OrientedBoundingBox(v(x, y), v(3, 0.5, 1), rotation);
        const a = obb(0, 0);
        expect(SAT.obbObb(a, obb(1, -1))).to.equal(false);
        expect(SAT.obbObb(a, obb(1, 1))).to.equal(true);
        expect(SAT.obbObb(a, obb(Math.SQRT1_2, -Math.SQRT1_2))).to.equal(true);
    });

    it('detects a separating edge cross product even when all six face projections overlap', () => {
        const a = new OrientedBoundingBox(v(0), v(2, 0.2, 0.2));
        const b = new OrientedBoundingBox(v(-0.524, -0.949, 0.162), v(2, 0.2, 0.2),
            Quaternion.createFromYawPitchRoll(-0.429, 0.596, 0.555));
        for (const d of [...a.getAxes(), ...b.getAxes()]) {
            /**
             * 计算形状所有角点在指定分离轴上的投影区间。
             * @param shape 待投影的定向包围盒。
             * @returns 各角点与轴 `d` 点积组成的数值数组。
             */
            const interval = shape => shape.getCorners().map(p => Vector3.dot(p, d));
            expect(Math.max(...interval(a))).to.be.greaterThan(Math.min(...interval(b)));
            expect(Math.max(...interval(b))).to.be.greaterThan(Math.min(...interval(a)));
        }
        expect(SAT.obbObb(a, b)).to.equal(false);
        expect(GJK.distance(a, b)).to.be.greaterThan(0.3);
    });

    it('uses edge normals of both polygons and handles collinear input', () => {
        const a = polygon([0, 0], [2, 0], [0, 2]);
        expect(SAT.polygonPolygon(a, polygon([1.1, 1], [2, 2], [1.2, 2]))).to.equal(false);
        expect(SAT.polygonPolygon(a, polygon([1, 1], [1, 2], [2, 2]))).to.equal(true);
        expect(SAT.polygonPolygon(a, polygon([0.1, 0.1], [0.1, 0.5], [0.3, 0.1]))).to.equal(true);
        expect(SAT.polygonPolygon(polygon([0, 0], [1, 1]), polygon([2, 2], [4, 4]))).to.equal(false);
    });

    it('recovers GJK witnesses and distinguishes tangency from a small gap', () => {
        const q = GJK.closestPoints(box(0), sphere(4, 0.2));
        expect(q.intersects).to.equal(false);
        expect(q.converged).to.equal(true);
        expect(q.distance).to.be.closeTo(2, 1e-8);
        near(q.pointA, v(1, 0.2), 5e-5);
        near(q.pointB, v(3, 0.2), 5e-5);
        near(q.normal, v(1));
        expect(GJK.intersects(box(0), sphere(2, 0.1, 0.9))).to.equal(true);
        expect(GJK.intersects(box(0), sphere(2.00001))).to.equal(false);
        expect(GJK.distance(sphere(0), sphere(3, 4))).to.be.closeTo(3, 1e-8);
        expect(GJK.closestPoints(box(0), sphere(4), 1e-12, 1).converged).to.equal(false);
    });

    it('accepts a hull, capsule and callable support mappings without aliasing', () => {
        const hull = new ConvexHull([v(0), v(1), v(0, 1), v(0, 0, 1)]);
        const capsule = new Capsule(v(3, -1), v(3, 1), 0.5);
        expect(GJK.distance(hull, capsule)).to.be.closeTo(1.5, 1e-7);
        const temp = v(0);
        /**
         * 模拟线性段在方向 d 上的支撑映射，复用同一个临时向量作为输出。
         * @param d 世界空间中的查询方向。
         * @returns 根据 `d.x` 符号返回位于 (-1, 0, 0) 或 (1, 0, 0) 的临时向量（与 temp 别名）。
         */
        const segment = d => { temp.x = d.x < 0 ? -1 : 1; return temp; };
        expect(GJK.intersects(segment, () => v(0))).to.equal(true);
        expect(GJK.distance(segment, () => v(3))).to.equal(2);
        expect(GJK.distance(() => v(1, 2), () => v(4, 6))).to.equal(5);
        expect(() => GJK.distance(segment, () => v(NaN))).to.throw(RangeError);
    });

    it('expands an initial line simplex and interpolates EPA witnesses on faces', () => {
        const a = box(0), b = box(1.25), c = sphere(1.5, 0.2, 0.3);
        const forward = EPA.penetration(a, b), backward = EPA.penetration(b, a);
        checkContact(forward, 0.75);
        checkContact(backward, 0.75);
        near(forward.normal, v(1));
        near(backward.normal, v(-1));
        checkContact(EPA.penetration(a, c), 0.5);
        checkContact(EPA.penetration(a, a), 2);
        checkContact(EPA.penetration(a, box(2)), 0);
        expect(EPA.penetration(a, box(2.5))).to.equal(null);
        expect(() => EPA.penetration(a, b, 1e-8, 1)).to.throw(/迭代上限/);
    });

    it('handles lower-dimensional contacts, concentric spheres and coaxial capsules', () => {
        /**
         * 以退化线段作为一维形状的支撑映射，沿 X 轴返回 ±1 端点。
         * @param d 查询方向。
         * @returns 位于 (sign(d.x), 0, 0) 的向量。
         */
        const segment = d => v(Math.sign(d.x));
        checkContact(EPA.penetration(segment, () => v(0)), 0);
        checkContact(EPA.penetration(sphere(0), sphere(0)), 2);
        const capsule = new Capsule(v(0, -1), v(0, 1), 0.5);
        checkContact(EPA.penetration(capsule, capsule), 1);
        checkContact(EPA.penetration(capsule, sphere(1)), 0.5);
    });

    it('composes support mappings for a Minkowski sum and difference', () => {
        const sum = new MinkowskiSum(box(0), sphere(3));
        near(sum.support(v(1)), v(5, 1, 1));
        near(MinkowskiSum.difference(box(0), sphere(3)).support(v(1)), v(-1, 1, 1));
        expect(GJK.distance(sum, () => v(7))).to.be.closeTo(2, 1e-8);
    });

    it('sweeps AABBs with parallel axes, opposed velocities and initial overlap', () => {
        const hit = Sweep.aabbAabb(box(0), box(6), v(6), v(-2));
        expect(hit.time).to.equal(0.5);
        near(hit.pointA, v(4)); near(hit.pointB, v(4)); near(hit.normal, v(1));
        expect(Sweep.aabbAabb(box(0), box(6), v(0, 10))).to.equal(null);
        expect(Sweep.aabbAabb(box(0), box(1), v(0)).penetration).to.equal(1);
        expect(Sweep.aabbAabb(box(0), box(6), v(4)).time).to.equal(1);
    });

    it('solves sphere tangency, time limits and separating velocity analytically', () => {
        const hit = Sweep.sphereSphere(sphere(0), sphere(5, 2), v(10));
        expect(hit.time).to.be.closeTo(0.5, 1e-12);
        near(hit.normal, v(0, 1)); near(hit.pointA, v(5, 1)); near(hit.pointB, hit.pointA);
        expect(Sweep.sphereSphere(sphere(0), sphere(5), v(-10))).to.equal(null);
        expect(Sweep.sphereSphere(sphere(0), sphere(5), v(10), v(0), 0.2)).to.equal(null);
        expect(Sweep.sphereSphere(sphere(0), sphere(1), v(0)).time).to.equal(0);
    });

    it('advances convex bodies without tunnelling or mutating the inputs', () => {
        const a = new Capsule(v(0, -1), v(0, 1), 0.5), b = box(10);
        const hit = Sweep.convex(a, b, v(1000), v(-1));
        expect(hit.time).to.be.closeTo(8.5 / 1001, 1e-8);
        near(hit.normal, v(1), 1e-5);
        near(hit.pointA, hit.pointB);
        near(b.min, v(9, -1, -1));
        expect(Sweep.convex(a, b, v(-1))).to.equal(null);
        expect(Sweep.convex(box(0), box(1), v(0)).penetration).to.equal(1);
        expect(() => Sweep.convex(a, b, v(1000), v(0), 1, 1e-7, 1)).to.throw(/迭代上限/);
        expect(() => Sweep.convex(a, b, v(1), v(0), -1)).to.throw(RangeError);
    });
});
