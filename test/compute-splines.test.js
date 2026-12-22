import { expect } from 'chai';
import {
    ComputeContext, Vector2, Vector3, Bezier2, Bezier3, QuadraticBezier2, QuadraticBezier3,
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
    /**
     * 自实现的 SplineCurve：二维圆弧或三维螺旋线，用于验证自定义段编译。
     */
    class CustomCurve {
        /**
         * 初始化自定义段参数。
         */
        constructor() {
            this.radius = dim === 2 ? 1.5 : 1;
            this.sweep = Math.PI * 0.75;
            this.height = 2;
            this.scale = 1;
        }
        /**
         * 将参数夹取到 [0, 1]。
         * @param t 归一化参数。
         * @returns 夹取后的参数。
         */
        clamp(t) { return Math.max(0, Math.min(1, t)); }
        /**
         * 按归一化参数求点。
         * @param t 归一化参数。
         * @returns 当前维度对应的向量。
         */
        evaluate(t) {
            const u = this.clamp(t), theta = this.sweep * u, s = this.scale;
            if (dim === 2) return new V(4 + Math.cos(theta) * this.radius * s, -2 + Math.sin(theta) * this.radius * s);
            return new V(Math.cos(theta) * this.radius * s, this.height * u * s, Math.sin(theta) * this.radius * s);
        }
        /**
         * 取单位切向量。
         * @param t 归一化参数。
         * @returns 单位切向量。
         */
        tangent(t) {
            const theta = this.sweep * this.clamp(t);
            if (dim === 2) return new V(-Math.sin(theta), Math.cos(theta));
            const speed = Math.hypot(this.radius * this.sweep, this.height);
            return new V(-this.radius * this.sweep * Math.sin(theta) / speed,
                this.height / speed, this.radius * this.sweep * Math.cos(theta) / speed);
        }
        /**
         * 取单位法向量。
         * @param t 归一化参数。
         * @returns 单位法向量；二维为左法线，三维为主法线。
         */
        normal(t) {
            if (dim === 2) {
                const d = this.tangent(t);
                return new V(-d.y, d.x);
            }
            const theta = this.sweep * this.clamp(t);
            return new V(-Math.cos(theta), 0, -Math.sin(theta));
        }
        /**
         * 取非负曲率。
         * @returns 当前曲线曲率。
         */
        curvature() {
            if (dim === 2) return 1 / (this.radius * this.scale);
            const speed = Math.hypot(this.radius * this.sweep, this.height);
            return this.radius * this.sweep * this.sweep / (speed * speed) / this.scale;
        }
        /**
         * 取曲线总弧长。
         * @returns 总弧长。
         */
        length() {
            if (dim === 2) return this.radius * this.sweep * this.scale;
            return Math.hypot(this.radius * this.sweep, this.height) * this.scale;
        }
        /**
         * 计算起点至指定参数的弧长。
         * @param t 归一化终点参数。
         * @returns 累计弧长。
         */
        arcLength(t) { return this.length() * this.clamp(t); }
        /**
         * 沿累计距离取点。
         * @param distance 距起点的目标弧长。
         * @returns 对应点；越界时返回相应端点。
         */
        sampleByDistance(distance) {
            const length = this.length();
            if (!(distance > 0)) return this.evaluate(0);
            if (distance >= length) return this.evaluate(1);
            return this.evaluate(distance / length);
        }
        /**
         * 暴力采样估计最近点参数。
         * @param point 查询点。
         * @returns 最近点对应的归一化参数。
         */
        closestParameter(point) {
            let best = 0, distance = Infinity;
            for (let i = 0; i <= 256; i++) {
                const t = i / 256, q = this.evaluate(t);
                const d = dim === 2 ? Math.hypot(q.x - point.x, q.y - point.y)
                    : Math.hypot(q.x - point.x, q.y - point.y, q.z - point.z);
                if (d < distance) { distance = d; best = t; }
            }
            return best;
        }
        /**
         * 返回最近点。
         * @param point 查询点。
         * @returns 最近点坐标。
         */
        closestPoint(point) { return this.evaluate(this.closestParameter(point)); }
    }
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

        it('compiles custom SplineCurve segments in nested paths and matches evaluate/tangent/normal/curvature', () => {
            const custom = new CustomCurve();
            const builtin = new Bezier([p(-3, 1), p(-2, 3, 1), p(-1, -1, 2), p(0, 0)]);
            const nested = new Path([new Quad(p(1, 1), p(2, 2, 1), p(3, 0)), custom]);
            const path = new Path([builtin, custom, nested]);
            const snapshot = path.compile({ arcLengthSamples: 128 });
            expect(snapshot).to.be.instanceOf(CompiledSpline);
            expect(snapshot.dimension).to.equal(dim);
            expect(snapshot.segmentCount).to.equal(4);
            expect(snapshot.length()).to.be.closeTo(path.length(), 1e-9);
            const ts = [-2, 0, .07, 1 / 3, .37, .5, 2 / 3, .79, .83, 5 / 6, .93, 1, 2];
            const axes = dim === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
            for (const op of ['evaluate', 'tangent', 'normal', 'curvature']) {
                for (const t of ts) {
                    const actual = snapshot[op](t), expected = path[op](t);
                    if (op === 'curvature') expect(actual, `${op}(${t})`).to.be.closeTo(expected, 1e-9);
                    else for (const axis of axes) expect(actual[axis], `${op}(${t}).${axis}`).to.be.closeTo(expected[axis], 1e-9);
                }
                const batch = SplineBatch[op](snapshot, Float64Array.from(ts));
                const ref = ts.flatMap(t => op === 'curvature' ? [path[op](t)] : axes.map(axis => path[op](t)[axis]));
                near(batch, ref);
            }
            for (const t of [0, .1, .25, .4, .5, .71, .9, 1]) {
                expect(snapshot.arcLength(t), `arcLength(${t})`).to.be.closeTo(path.arcLength(t), 1e-6);
            }
            const distances = [-1, 0, .05, .3, path.length() * .5, path.length() - .01, path.length(), path.length() + 1];
            for (const distance of distances) {
                const actual = snapshot.sampleByDistance(distance), expected = path.sampleByDistance(distance);
                for (const axis of axes) {
                    expect(actual[axis], `sampleByDistance(${distance}).${axis}`).to.be.closeTo(expected[axis], 1e-7);
                }
            }
            near(SplineBatch.sampleByDistance(snapshot, distances),
                distances.flatMap(distance => axes.map(axis => path.sampleByDistance(distance)[axis])), 1e-7);
            // 自定义段按接口委托，原对象变化会反映到快照；内置段仍是编译时快照。
            custom.scale = 2;
            const changed = snapshot.evaluate(.5);
            const live = path.evaluate(.5);
            for (const axis of axes) expect(changed[axis], `delegated .${axis}`).to.be.closeTo(live[axis], 1e-9);
            const batchHalf = SplineBatch.evaluate(snapshot, Float64Array.of(.5));
            axes.forEach((axis, i) => expect(batchHalf[i], `batch delegated .${axis}`).to.be.closeTo(live[axis], 1e-9));
        });
    });
}

describe('SplineBatch scheduling and limits', function () {
    this.timeout(15000);
    afterEach(() => {
        ComputeContext.profiler.disable();
        ComputeContext.profiler.reset();
        ComputeContext.dispose();
    });

    it('publishes spline defaults without a WebGPU threshold', () => {
        const defaults = ComputeContext.defaultThresholds;
        expect(defaults.spline).to.deep.equal({ simd: 128 });
        expect(defaults.spline).not.to.have.property('webgpu');
        expect(Object.isFrozen(defaults.spline)).to.be.true;
        expect(Object.isFrozen(defaults)).to.be.true;
        expect(defaults.noise.webgpu).to.equal(16384);
        expect(defaults.skinning.webgpu).to.equal(32768);
        expect(defaults.culling.webgpu).to.equal(65536);
        expect(defaults.collision.webgpu).to.equal(65536);
        expect(defaults['xr.occlusionTest'].webgpu).to.equal(65536);
        expect(defaults['xr.transformUVBatch'].webgpu).to.equal(65536);
        expect(defaults.camera.webgpu).to.equal(65536);
        for (const name of ['depthToPointCloud', 'projectXRPointCloud', 'reprojectXRDepthMap', 'spatial', 'color', 'packing']) {
            expect(defaults[name].webgpu, name).to.equal(131072);
        }
    });

    it('activates and validates the Wasm SIMD kernel for built-in polynomial splines', async function () {
        if (await ComputeContext.initialize({ backend: 'simd' }) !== 'simd') this.skip();
        expect(ComputeContext.simdEnabled).to.be.true;
        ComputeContext.profiler.reset();
        ComputeContext.profiler.enable();
        try {
            for (const [V, Bezier, Path] of [[Vector2, Bezier2, SplinePath2], [Vector3, Bezier3, SplinePath3]]) {
                const dim = V === Vector2 ? 2 : 3;
                const p = (x, y, z = 0) => V === Vector2 ? new V(x, y) : new V(x, y, z);
                const source = new Path([new Bezier([p(0, 0), p(1, 2, 1), p(3, -1, 2), p(5, 1, 0)])]);
                const snap = source.compile({ arcLengthSamples: 64 });
                const ts = Float32Array.from({ length: 257 }, (_, i) => -.1 + 1.2 * i / 256);
                for (const op of ['evaluate', 'tangent', ...(dim === 2 ? ['normal'] : [])]) {
                    const values = SplineBatch[op](snap, ts);
                    const ref = Array.from(ts).flatMap(t => {
                        const v = snap[op](t);
                        return dim === 2 ? [v.x, v.y] : [v.x, v.y, v.z];
                    });
                    near(values, ref, 1e-5);
                    const row = ComputeContext.profiler.getStats()
                        .find(entry => entry.operation === `spline.${op}` && entry.backend === 'simd');
                    expect(row?.calls, op).to.be.greaterThan(0);
                }
                for (const op of ['evaluate', 'tangent', 'normal', 'curvature']) {
                    const ts64 = Float64Array.from([-Infinity, 0, .25, .5, .999, 1, Infinity]);
                    const values = SplineBatch[op](snap, ts64);
                    for (let i = 0; i < ts64.length; i++) {
                        if (op === 'curvature') expect(values[i]).to.be.closeTo(snap.curvature(ts64[i]), 1e-9);
                        else {
                            const v = snap[op](ts64[i]);
                            expect(values[i * dim], `${op}[${i}].x`).to.be.closeTo(v.x, 1e-9);
                            expect(values[i * dim + 1], `${op}[${i}].y`).to.be.closeTo(v.y, 1e-9);
                            if (dim === 3) expect(values[i * dim + 2], `${op}[${i}].z`).to.be.closeTo(v.z, 1e-9);
                        }
                    }
                }
            }
        } finally {
            ComputeContext.profiler.disable();
            ComputeContext.profiler.reset();
        }
    });

    it('keeps custom segments on the JS delegation path without SIMD', async () => {
        if (await ComputeContext.initialize({ backend: 'simd' }) !== 'simd') this.skip();
        const custom = {
            /**
             * 归一化参数处的点。
             * @param t 归一化参数。
             * @returns 二维点。
             */
            evaluate: t => new Vector2(t, t * t),
            /**
             * 单位切向量。
             * @param t 归一化参数。
             * @returns 单位切向量。
             */
            tangent: t => { const n = Math.hypot(1, 2 * t); return new Vector2(1 / n, 2 * t / n); },
            /**
             * 单位法向量。
             * @param t 归一化参数。
             * @returns 单位左法线。
             */
            normal: t => { const n = Math.hypot(1, 2 * t); return new Vector2(-2 * t / n, 1 / n); },
            /**
             * 曲率。
             * @returns 常数曲率。
             */
            curvature: () => 2,
            /**
             * 总弧长。
             * @returns 弧长。
             */
            length: () => 1,
            /**
             * 累计弧长。
             * @param t 归一化参数。
             * @returns 累计弧长。
             */
            arcLength: t => Math.max(0, Math.min(1, t)),
            /**
             * 按距离取点。
             * @param d 累计距离。
             * @returns 点。
             */
            sampleByDistance: d => new Vector2(Math.max(0, Math.min(1, d)), Math.max(0, Math.min(1, d)) ** 2),
            /**
             * 最近参数（占位）。
             * @returns 0。
             */
            closestParameter: () => 0,
            /**
             * 最近点（占位）。
             * @param point 查询点。
             * @returns 查询点。
             */
            closestPoint: point => point
        };
        const snap = new SplinePath2().add(custom).compile();
        const ts = Float64Array.from([0, .25, .5, .75, 1]);
        ComputeContext.profiler.reset();
        ComputeContext.profiler.enable();
        try {
            const values = SplineBatch.evaluate(snap, ts);
            near(values, Array.from(ts).flatMap(t => [t, t * t]), 1e-12);
            expect(ComputeContext.profiler.getStats().filter(s => s.operation === 'spline.evaluate' && s.backend === 'simd')).to.have.length(0);
        } finally {
            ComputeContext.profiler.disable();
            ComputeContext.profiler.reset();
        }
    });
});
