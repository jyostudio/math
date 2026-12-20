import { expect } from 'chai';
import {
    BoundingBox, BoundingSphere, Capsule, ClosestPoint, Cylinder, Distance, Intersection,
    Line3, OrientedBoundingBox, Plane, Quaternion, Ray, RaycastHit, Segment3, Triangle3, Vector2, Vector3
} from '../dist/index.js';

/**
 * 构造指定坐标的 Vector3，各分量默认 0。
 * @param x X 分量，默认 0。
 * @param y Y 分量，默认 0。
 * @param z Z 分量，默认 0。
 * @returns 对应的 Vector3 实例。
 */
const v = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
/**
 * 构造位于 z 平面上的直角三角形，顶点为 (0,0,z)、(2,0,z)、(0,2,z)。
 * @param z 三角形所在平面的 Z 坐标，默认 0。
 * @returns 对应的 Triangle3 实例。
 */
const triangle = (z = 0) => new Triangle3(v(0, 0, z), v(2, 0, z), v(0, 2, z));
/**
 * 由起点和方向构造射线。
 * @param p 射线起点。
 * @param d 射线方向向量。
 * @returns 对应的 Ray 实例。
 */
const ray = (p, d) => new Ray(p, d);
/**
 * 将可迭代向量转为数组后校验长度，并逐分量按 1e-11 的绝对容差比较。
 * @param actual 实际向量或可迭代对象。
 * @param expected 期望分量数组。
 */
function near(actual, expected) {
    const values = [...actual];
    expect(values).to.have.length(expected.length);
    expected.forEach((x, i) => expect(values[i], `component ${i}`).to.be.closeTo(x, 1e-11));
}

describe('Intersection: 射线与线段', () => {
    for (const algorithm of ['moller-trumbore', 'watertight']) {
        it(`${algorithm} 返回世界距离、按顶点排序的权重与不翻转的法线`, () => {
            const out = new RaycastHit(), point = out.point, t = triangle();
            const r = ray(v(.5, 1, 5), v(0, 0, -7));
            expect(Intersection.rayTriangle(r, t, { algorithm }, out)).to.equal(out);
            expect(out.point).to.equal(point);
            near(out.point, [.5, 1, 0]); near(out.normal, [0, 0, 1]); near(out.barycentric, [.25, .25, .5]);
            expect(out.distance).to.equal(5);
            expect(out.frontFace).to.equal(true);
            const back = ray(v(.5, 1, -1), v(0, 0, 3));
            expect(Intersection.rayTriangle(back, t, { algorithm, backfaceCulling: true }, out)).to.equal(null);
            expect(Intersection.rayTriangle(r, t, { algorithm, maxDistance: 4 }, out)).to.equal(null);
            expect(out.distance).to.equal(5);
            const hit = Intersection.rayTriangle(back, t, { algorithm });
            expect(hit.frontFace).to.equal(false); near(hit.normal, [0, 0, 1]);
            for (const miss of [ray(v(), v()), ray(v(), v(1)), ray(v(2, 2, 1), v(0, 0, -1)), ray(v(0, 0, 1), v(0, 0, 1))]) {
                expect(Intersection.rayTriangle(miss, t, { algorithm })).to.equal(null);
            }
            expect(Intersection.rayTriangle(r, new Triangle3(v(), v(), v(1)), { algorithm })).to.equal(null);
        });
    }

    it('watertight 对远处的倾斜共享边和顶点不漏检', () => {
        const m = 2 ** 31, a = v(m, 0, 0), b = v(m, 2, 0), c = v(m, 0, 2), e = v(m, 2, 2);
        const faces = [new Triangle3(a, b, c), new Triangle3(b, e, c)];
        for (let i = 0; i <= 32; i++) {
            const r = ray(v(m + 8, i / 16 - 2, 3 - i / 16), v(-16, 4, -2));
            const hit = faces.map(t => Intersection.rayTriangleWatertight(r, t)).find(Boolean);
            near(hit.point, [m, i / 16, 2 - i / 16]);
        }
    });

    it('网格保留最近面、按索引插值 UV；复用记录不会残留网格信息', () => {
        const r = ray(v(.5, .25, 6), v(0, 0, -3)), t = triangle(2), far = triangle();
        const hit = Intersection.rayMesh(r, [far, t, t]);
        expect(hit.distance).to.equal(4); expect(hit.triangleIndex).to.equal(1);
        const mesh = { vertices: [t.b, t.c, t.a], indices: new Uint32Array([2, 0, 1]),
            uvs: [new Vector2(1, 0), new Vector2(0, 1), new Vector2(0, 0)] };
        expect(Intersection.rayMesh(r, mesh, { algorithm: 'watertight' }, hit)).to.equal(hit);
        near(hit.uv, [.25, .125]);
        expect(Intersection.rayTriangle(r, t, hit)).to.equal(hit);
        expect(hit.uv).to.equal(undefined); expect(hit.triangleIndex).to.equal(-1);
        expect(Intersection.rayMesh(r, [])).to.equal(null);
        expect(() => Intersection.rayMesh(r, { ...mesh, indices: [2, 3, 4] })).to.throw(RangeError);
    });

    it('区分圆柱平盖和胶囊球帽，覆盖平行、相切、内部和退化方向', () => {
        const a = v(0, -1), b = v(0, 1), cylinder = new Cylinder(a, b, 1), capsule = new Capsule(a, b, 1);
        const vertical = ray(v(0, 5), v(0, -9));
        const cap = Intersection.rayCylinder(vertical, cylinder);
        expect(cap.distance).to.equal(4); near(cap.normal, [0, 1, 0]);
        expect(Intersection.rayCapsule(vertical, capsule).distance).to.equal(3);
        for (const [cast, shape] of [[Intersection.rayCylinder, cylinder], [Intersection.rayCapsule, capsule]]) {
            const hit = cast(ray(v(4), v(-2)), shape);
            expect(hit.distance).to.equal(3); near(hit.normal, [1, 0, 0]); near(hit.point, [1, 0, 0]);
            expect(cast(ray(v(4, 0, 1), v(-2)), shape).distance).to.equal(4);
            expect(cast(ray(v(4, 0, 2), v(-2)), shape)).to.equal(null);
            expect(cast(ray(v(), v()), shape).distance).to.equal(0);
            expect(cast(ray(v(4), v()), shape)).to.equal(null);
            expect(cast(ray(v(4), v(2)), shape)).to.equal(null);
        }
        expect(Intersection.rayCapsule(vertical, new Capsule(v(), v(), 1)).distance).to.equal(4);
    });

    it('旋转盒在世界坐标系返回命中点、法线与最近点', () => {
        const q = new Quaternion(0, 0, Math.SQRT1_2, Math.SQRT1_2);
        const box = new OrientedBoundingBox(v(1), v(2, 1, 1), q), p = v(1, 5);
        const hit = Intersection.rayOBB(ray(p, v(0, -5)), box);
        expect(hit.distance).to.be.closeTo(3, 1e-12);
        near(hit.normal, [0, 1, 0]); near(hit.point, [1, 2, 0]); near(ClosestPoint.onOBB(p, box), [1, 2, 0]);
        expect(Intersection.rayOBB(ray(v(1), v()), box).distance).to.equal(0);
        expect(Intersection.rayOBB(ray(v(4), v(0, 1)), box)).to.equal(null);
        expect(Intersection.obbObb(box, new OrientedBoundingBox(v(3), v(1, 1, 1)))).to.equal(true);
        expect(Intersection.obbObb(box, new OrientedBoundingBox(v(4), v(1, 1, 1)))).to.equal(false);
    });

    it('线段限制终点，包含共面穿边、零长度及球内起点', () => {
        const s = new Segment3(v(.5, .5, 3), v(.5, .5, 0)), t = triangle();
        expect(Intersection.segmentTriangle(s, t).distance).to.equal(3);
        for (let i = 1; i <= 32; i++) {
            const end = v(.25, .25), oblique = new Segment3(v(i, -i / 3, i / 7), end);
            near(Intersection.segmentTriangle(oblique, t).point, [.25, .25, 0]);
        }
        expect(Intersection.segmentTriangle(new Segment3(v(-1, .5), v(3, .5)), t).distance).to.equal(1);
        expect(Intersection.segmentTriangle(new Segment3(v(), v()), t).distance).to.equal(0);
        expect(Intersection.segmentTriangle(new Segment3(v(0, 0, 2), v(0, 0, 1)), t)).to.equal(null);
        const ball = new BoundingSphere(v(), 1);
        expect(Intersection.segmentSphere(new Segment3(v(4), v(1)), ball).distance).to.equal(3);
        expect(Intersection.segmentSphere(new Segment3(v(4), v(2)), ball)).to.equal(null);
        expect(Intersection.segmentSphere(new Segment3(v(), v()), ball).distance).to.equal(0);
    });
});

describe('ClosestPoint / Distance / Intersection: 闭实体', () => {
    it('投影支持非单位方向、原地出参、退化三角形与线段', () => {
        const p = v(3, 4, 2), line = new Line3(v(1), v(2)), s = new Segment3(v(), v(1));
        near(ClosestPoint.onLine(p, line), [3, 0, 0]); near(ClosestPoint.onSegment(p, s), [1, 0, 0]);
        near(ClosestPoint.onLine(p, new Line3(v(5), v())), [5, 0, 0]);
        near(ClosestPoint.onTriangle(p, new Triangle3(v(), v(2), v(4))), [3, 0, 0]);
        near(ClosestPoint.onTriangle(v(2, 2, 4), triangle()), [1, 1, 0]);
        near(ClosestPoint.onSphere(v(3), new BoundingSphere(v(), 2)), [2, 0, 0]);
        near(ClosestPoint.onBox(p, new BoundingBox(v(), v(2, 6, 8))), [2, 4, 2]);
        near(ClosestPoint.onCapsule(v(1, 3), new Capsule(v(), v(2), 1)), [1, 1, 0]);
        expect(ClosestPoint.onPlane(p, new Plane(0, 2, 0, -4), p)).to.equal(p); near(p, [3, 2, 2]);
    });

    it('线段最近点正确处理平行、异面、重叠和两端退化', () => {
        const a = new Segment3(v(), v(4)), b = new Segment3(v(1, -1, 3), v(1, 1, 3));
        const pair = ClosestPoint.betweenSegments(a, b);
        near(pair.pointA, [1, 0, 0]); near(pair.pointB, [1, 0, 3]); expect(pair.distanceSquared).to.equal(9);
        expect(pair.s).to.equal(.25); expect(pair.t).to.equal(.5);
        expect(ClosestPoint.betweenSegments(a, new Segment3(v(5), v(2)), pair)).to.equal(pair);
        expect(pair.distanceSquared).to.equal(0);
        expect(Distance.segmentSegment(a, new Segment3(v(5), v(7)))).to.equal(1);
        expect(Distance.segmentSegment(new Segment3(v(), v()), new Segment3(v(2), v(2)))).to.equal(2);
        expect(Distance.raySegment(ray(v(), v(-3)), b)).to.be.closeTo(Math.sqrt(10), 1e-12);
        expect(Distance.raySegment(ray(v(), v()), b)).to.be.closeTo(Math.sqrt(10), 1e-12);
    });

    it('全部距离与对应平方版本一致', () => {
        const a = new Segment3(v(), v(4)), b = new Segment3(v(1, -1, 3), v(1, 1, 3));
        for (const [name, left, right, distance] of [
            ['pointTriangle', v(.5, .5, -5), triangle(), 5], ['pointPlane', v(0, -2), new Plane(0, 3, 0, -3), 3],
            ['pointSegment', v(7, 4), a, 5], ['segmentSegment', a, b, 3], ['raySegment', ray(v(), v(24)), b, 3],
            ['sphereBox', new BoundingSphere(v(8), 1), new BoundingBox(v(), v(2, 2, 2)), 5],
            ['capsuleCapsule', new Capsule(a.a, a.b, .5), new Capsule(b.a, b.b, .5), 2]
        ]) {
            expect(Distance[name](left, right), name).to.equal(distance);
            expect(Distance[`${name}Squared`](left, right), name).to.equal(distance ** 2);
        }
    });

    it('面内穿刺、边相切和分离轴测试', () => {
        const t = triangle(), ball = new BoundingSphere(v(.5, .5, 1), 1);
        const piercing = new Capsule(v(.5, .5, 4), v(.5, .5, -4), .1), edge = new Capsule(v(-1, -1), v(3, -1), 1);
        expect(Intersection.sphereTriangle(ball, t)).to.equal(true);
        expect(Intersection.sphereCapsule(ball, piercing)).to.equal(true);
        expect(Intersection.capsuleCapsule(piercing, edge)).to.equal(false);
        expect(Intersection.capsuleTriangle(piercing, t)).to.equal(true);
        expect(Intersection.capsuleTriangle(edge, t)).to.equal(true);
        expect(Intersection.capsuleTriangle(edge, triangle(3))).to.equal(false);
        expect(Intersection.boxTriangle(new BoundingBox(v(1, 1), v(3, 3, 1)), t)).to.equal(true);
        expect(Intersection.boxTriangle(new BoundingBox(v(1.1, 1.1), v(3, 3, 1)), t)).to.equal(false);
        expect(Intersection.triangleTriangle(t, new Triangle3(v(.1, .1), v(.2, .1), v(.1, .2)))).to.equal(true);
        expect(Intersection.triangleTriangle(t, new Triangle3(v(2), v(3), v(3, 3)))).to.equal(true);
        expect(Intersection.triangleTriangle(t, new Triangle3(v(.5, .5, 2), v(.5, .5, -2), v(3)))).to.equal(true);
        expect(Intersection.triangleTriangle(t, triangle(.01))).to.equal(false);
        expect(Intersection.triangleTriangle(t, new Triangle3(v(2, 2), v(3, 2), v(3, 3)))).to.equal(false);
    });
});
