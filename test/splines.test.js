import { expect } from 'chai';
import { Vector2, Vector3, Bezier2, Bezier3, QuadraticBezier2, QuadraticBezier3,
    CatmullRomSpline2, CatmullRomSpline3, HermiteSpline2, HermiteSpline3,
    BSpline2, BSpline3, SplinePath2, SplinePath3 } from '../dist/index.js';

/**
 * 比较实际与期望样条结果的分量序列长度，并逐分量按绝对容差校验。
 * @param actual 实际结果（可迭代）。
 * @param expected 期望结果（可迭代）。
 * @param tolerance 每个分量的绝对误差阈值，默认 1e-8。
 */
function near(actual, expected, tolerance = 1e-8) {
    const a = [...actual], b = [...expected];
    expect(a).to.have.length(b.length);
    a.forEach((x, i) => expect(x).to.be.closeTo(b[i], tolerance));
}

for (const [V, Cubic, Quadratic, Catmull, Hermite, BSpline, Path] of [
    [Vector2, Bezier2, QuadraticBezier2, CatmullRomSpline2, HermiteSpline2, BSpline2, SplinePath2],
    [Vector3, Bezier3, QuadraticBezier3, CatmullRomSpline3, HermiteSpline3, BSpline3, SplinePath3]
]) {
    /**
     * 按当前测试维度构造点对象，二维时忽略 z 参数。
     * @param x X 分量。
     * @param y Y 分量。
     * @param z Z 分量，二维向量时不使用，默认 0。
     * @returns 当前维度对应的 Vector2 或 Vector3 实例。
     */
    const point = (x, y, z = 0) => V === Vector2 ? new V(x, y) : new V(x, y, z);
    describe(`Splines ${V === Vector2 ? '2D' : '3D'}`, () => {
        it('uses analytic derivatives and integrates the speed of a cubic arch', () => {
            const c = new Cubic(point(0, 0), point(0, 1), point(1, 1), point(1, 0));
            near(c.evaluate(-1), point(0, 0));
            near(c.evaluate(2), point(1, 0));
            near(c.evaluate(0.5), point(0.5, 0.75));
            near(c.tangent(0.5), point(1, 0));
            near(c.normal(0.5), point(0, V === Vector2 ? 1 : -1));
            expect(c.curvature(0)).to.be.closeTo(2 / 3, 1e-10);
            expect(c.curvature(0.5)).to.be.closeTo(8 / 3, 1e-10);
            expect(c.length()).to.be.closeTo(2, 1e-10);
            expect(c.arcLength(0.5)).to.be.closeTo(1, 1e-10);
            near(c.sampleByDistance(1), c.evaluate(0.5));
            expect(c.closestParameter(point(0.5, 1))).to.be.closeTo(0.5, 1e-10);
            near(c.closestPoint(point(0.5, 0)), point(0, 0));
        });

        it('inverts nonlinear distance, detects retracing and reflects control edits', () => {
            const end = point(4, 0), c = new Quadratic([V.zero, V.zero, end]);
            near(c.sampleByDistance(1), point(1, 0));
            expect(c.closestParameter(point(1, 2))).to.be.closeTo(0.5, 1e-9);
            expect(c.closestParameter(point(8, 0))).to.equal(1);
            end.x = 8;
            expect(c.length()).to.be.closeTo(8, 1e-10);
            near(c.sampleByDistance(Infinity), end);
            near(c.sampleByDistance(-1), V.zero);
            const loop = new Quadratic(V.zero, point(2, 0), V.zero);
            expect(loop.length()).to.be.closeTo(2, 1e-8);
            near(loop.sampleByDistance(1.5), point(0.5, 0));
        });

        it('interpolates Catmull-Rom and Hermite nodes including the last span', () => {
            const p = [point(1, 2, 3), point(-2, 1, 0), point(4, 0, -2), point(2, 3, 4)];
            const cat = new Catmull(p);
            p.forEach((v, i) => near(cat.evaluate(i / 3), v));
            near(cat.evaluate(0.5), V.catmullRom(...p, 0.5));
            const closed = new Catmull(p, true);
            near(closed.evaluate(1), p[0]);
            near(closed.tangent(1), closed.tangent(0));
            const h = new Hermite(p, [V.unitX, V.unitY, V.unitX, V.unitY]);
            const last = new Hermite(p[2], V.unitX, p[3], V.unitY);
            near(h.evaluate(5 / 6), last.evaluate(0.5));
            near(last.evaluate(0.5), V.hermite(p[2], V.unitX, p[3], V.unitY, 0.5));
            near(last.tangent(1), V.unitY);
            expect(() => new Hermite(p, [V.zero])).to.throw(RangeError);
        });

        it('agrees with Bézier for a single clamped span and handles repeated knots', () => {
            const p = [point(1, 0, 1), point(2, 2, -1), point(3, 2, 2), point(4, 0, -2)];
            const b = new BSpline(p), c = new Cubic(p);
            for (const t of [0, 0.25, 0.5, 0.9, 1]) {
                near(b.evaluate(t), c.evaluate(t));
                near(b.tangent(t), c.tangent(t));
                expect(b.curvature(t)).to.be.closeTo(c.curvature(t), 1e-8);
            }
            const k = new BSpline([...p, point(5, 0)], 2, [2, 2, 2, 3, 3, 6, 6, 6]);
            near(k.evaluate(0.25), p[2]);
            near(k.evaluate(0.625), new Quadratic(p[2], p[3], point(5, 0)).evaluate(0.5));
            expect(k.arcLength(0.25)).to.be.closeTo(new Quadratic(...p.slice(0, 3)).length(), 1e-8);
            expect(() => new BSpline(p, 4)).to.throw(RangeError);
            expect(() => new BSpline(p, 2, [0, 0, 0, 2, 1, 1, 1])).to.throw(RangeError);
        });

        it('supports singletons, stationary curves and empty paths', () => {
            const v = point(4, -1, 2);
            for (const s of [new Cubic(v, v, v, v), new BSpline([v]), new Catmull([v]), new Hermite([v], [V.unitX])]) {
                expect(s.length()).to.equal(0);
                near(s.tangent(0.5), V.zero);
                near(s.normal(0.25), V.zero);
                expect(s.curvature(1)).to.equal(0);
                expect(s.closestParameter(V.zero)).to.equal(0);
                near(s.sampleByDistance(10), v);
            }
            const path = new Path();
            expect(path.length()).to.equal(0);
            near(path.evaluate(0), V.zero);
            near(path.closestPoint(v), V.zero);
        });

        it('uses equal parameter intervals but actual lengths for path distance', () => {
            const a = new BSpline([V.zero, V.unitX]), end = point(1, 3);
            const path = new Path([a]).add(new BSpline([V.unitX, end]));
            near(path.evaluate(0.75), point(1, 1.5));
            near(path.tangent(0.5), V.unitY);
            expect(path.length()).to.be.closeTo(4, 1e-10);
            expect(path.arcLength(0.75)).to.be.closeTo(2.5, 1e-10);
            near(path.sampleByDistance(2), point(1, 1));
            expect(path.closestParameter(point(2, 1.5))).to.be.closeTo(0.75, 1e-10);
            near(path.closestPoint(point(2, 1.5)), point(1, 1.5));
            end.y = 5;
            expect(path.length()).to.be.closeTo(6, 1e-10);
        });
    });
}
