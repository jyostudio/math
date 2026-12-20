import { expect } from 'chai';
import { Matrix, Vector2, Vector3, Vector4, Vector2Buffer, Vector3Buffer, Vector4Buffer, Viewport } from '../dist/index.js';

/**
 * 将可迭代向量转为数组后与期望序列比较长度，并逐分量按绝对容差校验。
 * @param actual 实际向量或可迭代对象。
 * @param expected 期望分量数组。
 * @param epsilon 每个分量的最大允许绝对误差，默认 1e-12。
 */
function near(actual, expected, epsilon = 1e-12) {
    const values = [...actual];
    expect(values).to.have.length(expected.length);
    expected.forEach((value, i) => expect(values[i], `component ${i}`).to.be.closeTo(value, epsilon));
}

describe('Game vectors', () => {
    for (const [V, BufferType, n] of [[Vector2, Vector2Buffer, 2], [Vector3, Vector3Buffer, 3], [Vector4, Vector4Buffer, 4]]) {
        const input = [-2.5, 1.7, -0.4, 4].slice(0, n);

        it(`Vector${n} computes component functions and reductions in place`, () => {
            for (const op of ['abs', 'floor', 'ceil', 'round', 'trunc', 'sign', 'exp', 'sqrt', 'reciprocal']) {
                const value = new V(...input);
                const expected = input.map(op === 'reciprocal' ? x => 1 / x : Math[op]);
                expect(V[op](value, value)).to.equal(value);
                expect(value.toArray()).to.deep.equal(expected);
            }
            const value = new V(...input), exponents = new V(2);
            expect(V.pow(value, 2).toArray()).to.deep.equal(input.map(x => x ** 2));
            V.pow(value, exponents, exponents);
            expect(exponents.toArray()).to.deep.equal(input.map(x => x ** 2));
            expect(V.minComponent(value)).to.equal(Math.min(...input));
            expect(V.maxComponent(value)).to.equal(Math.max(...input));
            expect(V.sum(value)).to.equal(input.reduce((sum, x) => sum + x));
            expect(V.approximately(value, V.add(value, new V(1e-7)))).to.be.true;
            expect(V.approximately(value, V.add(value, new V(1e-7)), 1e-8)).to.be.false;
        });

        it(`Vector${n} normalizes across scales and handles invalid inputs without changing legacy normalize`, () => {
            const result = V.one;
            expect(V.isNaN(V.normalize(V.zero))).to.be.true;
            expect(V.isFinite(new V(Infinity))).to.be.false;
            expect(V.isNaN(new V(Infinity))).to.be.false;
            expect(V.isZero(new V(1e-10), 1e-9)).to.be.true;
            for (const invalid of [V.zero, new V(NaN), new V(Infinity), new V(1e-12)]) {
                expect(V.tryNormalize(invalid, result, 1e-10)).to.be.false;
                near(result, new Array(n).fill(1));
                near(V.normalizeSafe(invalid, V.unitX, invalid, 1e-10), [...V.unitX]);
            }
            expect(V.isZero(V.normalizeSafe(V.zero))).to.be.true;
            for (const scale of [Number.MIN_VALUE, 1e-200, 1e200, Number.MAX_VALUE]) {
                const v = new V(scale);
                expect(V.tryNormalize(v, v)).to.be.true;
                near(v, new Array(n).fill(1 / Math.sqrt(n)));
            }
        });

        it(`Vector${n} reads records and writes offset arrays without clobbering padding`, () => {
            const v = V.fromArray([42, ...input], 1);
            const out = new Float64Array(n + 2).fill(7);
            expect(v.toFloat64Array(out, 1)).to.equal(out);
            expect([...out]).to.deep.equal([7, ...input, 7]);
            expect([...v.toFloat32Array()]).to.deep.equal(input.map(Math.fround));
            expect(v.toArray([8], 1)).to.deep.equal([8, ...input]);
            const result = V.zero;
            for (const layout of ['soa', 'aos']) {
                const buffer = new BufferType(2, { precision: 'float64', offset: 1, stride: n + 1, layout });
                input.forEach((value, k) => buffer.set(1, k, value));
                expect(V.fromBuffer(buffer, 1, result)).to.equal(result);
                near(result, input);
                expect(() => V.fromBuffer(buffer, 2)).to.throw(RangeError);
            }
            near(V.fromBuffer(new Float64Array([...V.one, ...input]), 1), input);
            expect(() => V.fromArray(input, 1)).to.throw(RangeError);
            expect(() => v.toFloat32Array(new Float32Array(n), 1)).to.throw(RangeError);
        });
    }

    it('reads independent swizzles and writes only selected components', () => {
        const v = new Vector4(1, 2, 3, 4);
        const copy = v.xyz;
        copy.xy = copy.yz;
        near(copy, [2, 3, 3]);
        near(v, [1, 2, 3, 4]);
        v.xz = new Vector2(5, 6);
        near(v, [5, 2, 6, 4]);
        v.xyz = copy;
        near(v, [2, 3, 3, 4]);
        near(v.xz.xy, [2, 3]);
    });

    for (const [V, n] of [[Vector2, 2], [Vector3, 3]]) {
        /**
         * 将二维坐标补齐为当前测试维度的分量数组。
         * @param x X 分量。
         * @param y Y 分量。
         * @returns 二维时为 `[x, y]`，三维时为 `[x, y, 0]`。
         */
        const xy = (x, y) => n === 2 ? [x, y] : [x, y, 0];
        it(`Vector${n} handles non-unit normals, total internal reflection and aliasing`, () => {
            const value = new V(...xy(3, -4)), normal = new V(...xy(0, 5));
            near(V.project(value, normal), xy(0, -4));
            near(V.reject(value, normal), xy(3, 0));
            near(V.slide(value, normal), xy(3, 0));
            near(V.bounce(value, normal), xy(3, 4));
            near(V.refract(value, normal, 1), xy(3, -4));
            near(V.refract(value, normal, 2), xy(0, 0));
            near(V.project(value, V.zero), xy(0, 0));
            near(V.reject(value, V.zero), [...value]);
            near(V.project(value, normal, normal), xy(0, -4));
            near(V.bounce(value, normal, value), xy(3, 4));
            expect(V.angle(V.unitX, V.unitY)).to.equal(Math.PI / 2);
            expect(V.angle(V.unitX, V.zero)).to.equal(0);
        });

        it(`Vector${n} caps length and movement, and damps without overshooting`, () => {
            const current = V.zero, target = new V(...xy(3, 4));
            near(V.moveTowards(current, target, 1), xy(0.6, 0.8));
            near(V.moveTowards(current, target, 10), [...target]);
            near(V.clampMagnitude(target, 1), xy(0.6, 0.8));
            const velocity = V.zero;
            near(V.smoothDamp(current, target, velocity, 1, 0), [...current]);
            V.smoothDamp(current, target, velocity, 1, 0.5, Infinity, current);
            near(current, xy(3 * (1 - 2 / Math.E), 4 * (1 - 2 / Math.E)));
            near(velocity, xy(6 / Math.E, 8 / Math.E));
            const speed = new V(...xy(300, 400));
            near(V.smoothDamp(current, target, speed, 1, 0.1), [...target]);
            expect(V.isZero(speed)).to.be.true;
            expect(V.smoothDamp(V.zero, target, V.zero, 1, 0.5, 1).length()).to.be.lessThan(0.5);
        });
    }

    it('uses counterclockwise radians in the plane and round-trips polar coordinates', () => {
        const unit = Vector2.fromAngle(Math.PI / 2);
        near(unit, [0, 1]);
        expect(Vector2.signedAngle(unit, Vector2.unitX)).to.be.closeTo(-Math.PI / 2, 1e-12);
        near(Vector2.rotate(unit, Math.PI / 2, unit), [-1, 0]);
        near(Vector2.perpendicular(unit), [0, -1]);
        const center = new Vector2(1, 2);
        near(Vector2.rotateAround(new Vector2(3, 2), center, Math.PI / 2, center), [1, 4]);
        const { radius, angle } = center.toPolar();
        near(Vector2.fromPolar(radius, angle), [1, 4]);
        expect(Vector2.toPolar(Vector2.zero)).to.deep.equal({ radius: 0, angle: 0 });
    });

    it('interpolates lengths and directions even at zero or antipodal directions', () => {
        const a = new Vector3(2, 0, 0), b = new Vector3(0, 4, 0);
        near(Vector3.slerp(a, b, 0.5), [3 * Math.SQRT1_2, 3 * Math.SQRT1_2, 0]);
        near(Vector3.slerp(Vector3.zero, b, 0.25), [0, 1, 0]);
        near(Vector3.rotateTowards(a, b, Math.PI / 4, 1, b), [3 * Math.SQRT1_2, 3 * Math.SQRT1_2, 0]);
        near(Vector3.rotateTowards(Vector3.zero, a, 0, 1), [1, 0, 0]);
        near(Vector3.rotateTowards(a, Vector3.zero, 1, 1), [1, 0, 0]);
        const opposite = Vector3.negate(a);
        expect(Vector3.slerp(a, opposite, 0.5, a)).to.equal(a);
        expect(a.length()).to.be.closeTo(2, 1e-12);
        expect(a.x).to.be.closeTo(0, 1e-12);
        const p = new Vector3(1, 1.1, 1.3), q = new Vector3(-1 + 1e-13, -1.1, -1.3);
        expect(Vector3.slerp(p, q, 0.5).length()).to.be.closeTo((p.length() + q.length()) / 2, 1e-12);
        expect(Vector3.signedAngle(Vector3.unitX, Vector3.unitY, Vector3.forward)).to.equal(-Math.PI / 2);
    });

    it('constructs orthogonal bases from degenerate input and rotates about shifted axes', () => {
        for (const normal of [Vector3.zero, new Vector3(1, 2, 3), Vector3.unitY]) {
            const tangent = Vector3.multiply(normal, 5), bitangent = Vector3.zero;
            Vector3.orthonormalize(normal, tangent, bitangent);
            for (const v of [normal, tangent, bitangent]) expect(v.length()).to.be.closeTo(1, 1e-12);
            expect(Vector3.dot(normal, tangent)).to.be.closeTo(0, 1e-12);
            near(Vector3.cross(normal, tangent), [...bitangent]);
        }
        const point = new Vector3(3, 2, 1), axis = new Vector3(0, 0, 5);
        near(Vector3.rotateAround(point, Vector3.one, axis, Math.PI / 2, axis), [0, 3, 1]);
        near(Vector3.projectOnPlane(point, Vector3.unitY), [3, 0, 1]);
        near(Vector3.moveTowardsHorizontal(point, new Vector3(6, 12, 5), 1, point), [3.6, 2, 1.8]);
    });

    it('round-trips Y-up spherical and cylindrical coordinates', () => {
        for (const point of [new Vector3(-2, 3, -4), Vector3.up, Vector3.zero]) {
            const s = point.toSpherical(), c = point.toCylindrical();
            near(Vector3.fromSpherical(s.radius, s.azimuth, s.elevation), [...point]);
            near(Vector3.fromCylindrical(c.radius, c.azimuth, c.height), [...point]);
        }
        near(Vector3.fromSpherical(3, Math.PI / 2, 0), [0, 0, 3]);
    });

    it('distinguishes row-vector points, directions and inverse-transposed normals', () => {
        const m = new Matrix(2, 1, 0, 0, 0, 3, 0, 0, 0, 0, -4, 0, 10, 20, 30, 1);
        const point = Vector3.one, normal = Vector3.unitY;
        near(Vector3.transformPoint(point, m, point), [12, 24, 26]);
        near(Vector3.transformNormal(normal, m), [0, 3, 0]);
        const tangent = Vector3.transformDirection(Vector3.unitX, m);
        near(tangent, [2, 1, 0]);
        near(Vector3.transformNormalInverseTranspose(normal, m, normal), [-1 / 6, 1 / 3, 0]);
        expect(Vector3.dot(normal, tangent)).to.be.closeTo(0, 1e-12);
        near(Vector3.transformNormalInverseTranspose(normal, Matrix.createScale(1, 0, 1)), [0, 0, 0]);
    });

    it('round-trips screen and viewport coordinates in view-projection order', () => {
        const viewport = new Viewport(10, 20, 640, 480, { minDepth: 0.25, maxDepth: 0.75 });
        const view = Matrix.createTranslation(0.25, 0, 0), projection = Matrix.createScale(2, 1, 1);
        const point = new Vector3(0, 0.5, 0.25);
        const screen = Vector3.worldToScreen(point, viewport, view, projection);
        const normalized = Vector3.worldToViewport(point, viewport, view, projection);
        near(screen, [490, 140, 0.375]);
        near(normalized, [0.75, 0.25, 0.25]);
        near(Vector3.screenToWorld(screen, viewport, view, projection), [...point]);
        near(Vector3.viewportToWorld(normalized, viewport, view, projection), [...point]);
    });
});
