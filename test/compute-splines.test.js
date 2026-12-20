import { expect } from 'chai';
import {
    Vector2, Vector3, Bezier2, Bezier3, QuadraticBezier2, QuadraticBezier3,
    BSpline2, BSpline3, CatmullRomSpline2, CatmullRomSpline3, HermiteSpline2, HermiteSpline3,
    SplinePath2, SplinePath3, SplineBatch, CompiledSpline
} from '../dist/index.js';

/**
 * 逐分量比较样条批处理输出与标量参考值，允许随数值大小缩放相对误差。
 * @param values 实际输出数组。
 * @param ref 参考输出数组。
 * @param eps 相对误差基准，默认 1e-9，实际容差为 eps * max(1, |ref[i]|)。
 */
function near(values, ref, eps = 1e-9) {
    expect(values.length).to.equal(ref.length);
    for (let i = 0; i < values.length; i++) expect(values[i]).to.be.closeTo(ref[i], eps * Math.max(1, Math.abs(ref[i])));
}

for (const [V, Bezier, Quad, BSpline, Catmull, Hermite, Path] of [
    [Vector2, Bezier2, QuadraticBezier2, BSpline2, CatmullRomSpline2, HermiteSpline2, SplinePath2],
    [Vector3, Bezier3, QuadraticBezier3, BSpline3, CatmullRomSpline3, HermiteSpline3, SplinePath3]
]) {
    const dim = V === Vector2 ? 2 : 3;
    /**
     * 按当前测试维度构造点对象，二维时忽略 z 参数。
     * @param x X 分量。
     * @param y Y 分量。
     * @param z Z 分量，二维向量时不使用，默认 0。
     * @returns 当前维度对应的 Vector2 或 Vector3 实例。
     */
    const p = (x, y, z = 0) => V === Vector2 ? new V(x, y) : new V(x, y, z);
    describe(`Compiled splines ${dim}D`, () => {
        it('matches scalar derivatives, nonuniform knots, endpoints and arc length', () => {
            const points = [p(0, 1), p(2, 1, -1), p(1, 6, 1), p(3, 0, 4), p(4, -2, 1), p(8, 3, 4)];
            const cubic = new Bezier(points.slice(0, 4));
            const knot = new BSpline(points.slice(0, 5), 2, [2, 2, 2, 3, 3, 6, 6, 6]);
            const ts = new Float64Array([-Infinity, 0, .13, .25, .43, .5, .8, 1, Infinity]);
            for (const s of [cubic, new Quad(points.slice(1, 4)), knot, new BSpline(points, 4),
                new Catmull(points, true), new Hermite(points, points.slice().reverse()),
                new Path([cubic, new Path([knot, cubic])])]) {
                const snap = s.compile({ arcLengthSamples: 512 });
                expect(snap).to.be.instanceOf(CompiledSpline);
                expect(snap.dimension).to.equal(dim);
                expect(snap.length()).to.be.closeTo(s.length(), 1e-7);
                expect(snap.arcLength(.22)).to.be.closeTo(s.arcLength(.22), 1e-7);
                for (const op of ['evaluate', 'normal', 'tangent', 'curvature']) {
                    const values = SplineBatch[op](snap, ts);
                    const ref = Array.from(ts).flatMap(t => op === 'curvature' ? s[op](t) : [...s[op](t)]);
                    near(values, ref);
                    near(op === 'curvature' ? [snap[op](.43)] : [...snap[op](.43)],
                        op === 'curvature' ? [s[op](.43)] : [...s[op](.43)]);
                }
                const ds = [-Infinity, 0, .1, .64 * s.length(), Infinity];
                near(SplineBatch.sampleByDistance(snap, ds), ds.flatMap(d => [...s.sampleByDistance(d)]), 1e-7);
            }
        });

        it('isolates mutable knots, control points, tangents and path segments', () => {
            const points = [p(1, 1), p(3, 1, 2), p(2, 4), p(-1, 1)], tangents = points.slice().reverse();
            const knots = [0, 0, 0, 1, 4, 4, 4];
            const path = new Path([new BSpline(points, 2, knots), new Hermite(points, tangents)]);
            const snapshot = path.compile();
            const ts = [0, .33, .81, 1];
            const before = SplineBatch.evaluate(snapshot, ts), length = snapshot.length();
            knots[3] = 2; points[0].x = 15; tangents[0] = V.zero;
            path.add(new BSpline([V.unitX]));
            near(SplineBatch.evaluate(snapshot, ts), before, 0);
            expect(snapshot.length()).to.equal(length);
            expect(path.evaluate(0).x).to.equal(15);
            expect(path.compile().length()).not.to.equal(length);
        });

        it('keeps distance joins distinct from right-continuous parameter joins', () => {
            const a = new BSpline([V.zero, V.unitX]), b = new BSpline([p(9, 0), p(9, 2)]);
            const s = new Path([a, new BSpline([p(5, 0)]), b]).compile({ arcLengthSamples: 1 });
            near([...s.sampleByDistance(1)], [...V.unitX]);
            near([...s.sampleByDistance(2)], [...p(9, 1)]);
            near([...s.evaluate(2 / 3)], [...p(9, 0)]);
            near([...s.tangent(2 / 3)], [...V.unitY]);
            expect(s.arcLength(2 / 3)).to.be.closeTo(1, 1e-12);
            const retraced = new Quad(V.zero, p(2, 0), V.zero).compile();
            near([...retraced.sampleByDistance(1.5)], [...p(.5, 0)]);
            const coarse = new Quad(V.zero, p(2, 0), V.zero).compile({ arcLengthSamples: 1 });
            expect(coarse.arcLength(.75)).to.be.closeTo(1.25, 1e-8);
            near([...coarse.sampleByDistance(1.5)], [...p(.5, 0)], 1e-8);
            near([...retraced.normal(.5)], [...V.zero]);
            expect(retraced.curvature(.5)).to.equal(0);
        });

        it('handles zero-length, empty, aliased and odd-sized mixed-precision batches', () => {
            for (const source of [new Path(), new BSpline([V.zero]), new Catmull([V.zero])]) {
                const snap = source.compile();
                expect(snap.length()).to.equal(0);
                near(SplineBatch.sampleByDistance(snap, [-1, 0, 1]), new Float64Array(dim * 3));
                near(SplineBatch.normal(snap, [0, .1, .9, 1]), new Float64Array(dim * 4));
                expect(SplineBatch.curvature(snap, [])).to.have.length(0);
            }
            const source = new Catmull([p(1, 0, 1), p(2, 2, 1), p(5, 9, 2), p(6, 2, -1)]);
            const snap = source.compile();
            const data = new Float32Array(259 * dim + 2).fill(123);
            const ts = data.subarray(1, 260), out = data.subarray(1, -1);
            for (let i = 0; i < ts.length; i++) ts[i] = i / 258;
            const ref = Array.from(ts).flatMap(t => [...source.evaluate(t)]);
            const mixed = SplineBatch.evaluate(snap, ts, new Float64Array(out.length));
            near(mixed, ref);
            expect(SplineBatch.evaluate(snap, ts, out)).to.equal(out);
            near(out, ref, 1e-6);
            expect(data[0]).to.equal(123);
            expect(data.at(-1)).to.equal(123);
        });

        it('rejects invalid sample counts, cyclic paths, NaN and malformed destinations', () => {
            const path = new Path(), snap = path.compile();
            for (const arcLengthSamples of [0, -1, 3.5, NaN, Infinity, Number.MAX_SAFE_INTEGER])
                expect(() => path.compile({ arcLengthSamples })).to.throw(RangeError);
            path.add(path);
            expect(() => path.compile()).to.throw(RangeError);
            expect(() => snap.evaluate(NaN)).to.throw(RangeError);
            expect(() => snap.sampleByDistance(NaN)).to.throw(RangeError);
            expect(() => SplineBatch.tangent(snap, [0, NaN])).to.throw(RangeError);
            expect(() => SplineBatch.evaluate(snap, [1], new Float32Array(1))).to.throw(RangeError);
        });
    });
}
