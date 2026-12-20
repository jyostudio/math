import { expect } from 'chai';
import { Vector2, Segment2, Circle, Capsule2, AABB2, OrientedRectangle, ConvexPolygon2,
    Intersection2D, ClosestPoint2D, Distance2D } from '@jyostudio/math';

/**
 * 构造指定坐标的二维向量。
 * @param x X 分量。
 * @param y Y 分量。
 * @returns 对应的 Vector2 实例。
 */
const v = (x, y) => new Vector2(x, y);

describe('二维空间查询', () => {
    it('区分线段穿过、平行、重叠和退化点', () => {
        const a = new Segment2(v(0, 0), v(2, 0));
        expect([...Intersection2D.segmentSegment(a, new Segment2(v(1, -1), v(1, 1)))]).to.deep.equal([1, 0]);
        expect([...Intersection2D.segmentSegment(a, new Segment2(v(1, 0), v(3, 0)))]).to.deep.equal([1, 0]);
        expect(Intersection2D.segmentSegment(a, new Segment2(v(1, 1), v(3, 1)))).to.be.null;
        expect([...Intersection2D.segmentSegment(new Segment2(v(1, 0), v(1, 0)), a)]).to.deep.equal([1, 0]);
        expect(Distance2D.pointSegmentSquared(v(1, 3), a)).to.equal(9);
        expect(Distance2D.pointSegment(v(5, 4), a)).to.equal(5);
    });

    it('射线返回世界距离，圆和包围盒按闭边界计算', () => {
        const circle = new Circle(v(3, 0), 1), box = new AABB2(v(0, -1), v(2, 1));
        const hit = Intersection2D.rayCircle(v(0, 0), v(5, 0), circle);
        expect(hit.distance).to.equal(2);
        expect([...hit.normal]).to.deep.equal([-1, 0]);
        expect(Intersection2D.rayCircle(v(0, 1), v(2, 0), circle).distance).to.equal(3);
        expect(Intersection2D.rayCircle(v(0, 2), v(2, 0), circle)).to.be.null;
        expect(Intersection2D.circleBox(circle, box)).to.be.true;
        expect(Intersection2D.circleCircle(circle, new Circle(v(5, 0), 1))).to.be.true;
        expect(Intersection2D.boxBox(box, new AABB2(v(2, 0), v(3, 1)))).to.be.true;
        expect(Distance2D.pointBox(v(5, 5), box)).to.equal(5);
        expect(Distance2D.pointCircle(v(3, 0), circle)).to.equal(0);
        expect([...ClosestPoint2D.onCircle(v(6, 0), circle)]).to.deep.equal([4, 0]);
    });

    it('胶囊体和定向矩形相交，多边形最近点允许原地写入', () => {
        const a = new Capsule2(v(0, 0), v(1, 0), .5);
        expect(Intersection2D.capsuleCapsule(a, new Capsule2(v(0, 1), v(1, 1), .5))).to.be.true;
        expect(Intersection2D.capsuleCapsule(a, new Capsule2(v(0, 2), v(1, 2), .5))).to.be.false;
        const square = new ConvexPolygon2([v(0, 0), v(2, 0), v(2, 2), v(0, 2)]);
        expect(Intersection2D.polygonPolygon(square, new OrientedRectangle(v(2, 1), v(1, 1), Math.PI / 4))).to.be.true;
        const p = v(5, 1);
        expect([...ClosestPoint2D.onPolygon(p, square, p)]).to.deep.equal([2, 1]);
    });
});
