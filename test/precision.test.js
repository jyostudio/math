import { expect } from 'chai';
import { Matrix, Matrix4x4Double, Predicates, Tolerance, Vector3, Vector3Double, WorldOrigin } from '../dist/index.js';

describe('double precision and robust predicates', () => {
    it('keeps large coordinates when rebasing to a local origin', () => {
        const world = new WorldOrigin(new Vector3Double(1e12, -2e12, 3e12));
        const local = world.toLocal(new Vector3Double(1e12 + 0.25, -2e12 + 0.5, 3e12 - 0.75));
        expect([...local]).to.deep.equal([0.25, 0.5, -0.75]);
        expect([...world.toWorld(local)]).to.deep.equal([1e12 + 0.25, -2e12 + 0.5, 3e12 - 0.75]);
        const original = world.toWorld(local);
        const newOrigin = new Vector3Double(1e12 + 8, -2e12, 3e12);
        const shift = world.rebase(newOrigin);
        newOrigin.x = 0;
        expect([...shift]).to.deep.equal([-8, 0, 0]);
        expect([...Vector3Double.add(local, shift)]).to.deep.equal([...world.toLocal(original)]);
        const transform = Matrix4x4Double.createTranslation(original);
        expect([...world.toLocalMatrix(transform).toMatrix().translation]).to.deep.equal([-7.75, 0.5, -0.75]);
        expect([...transform.translation]).to.deep.equal([...original]);
    });

    it('splits high and low parts into float32-compatible values', () => {
        const position = new Vector3Double(1e12 + 0.25, -1e12 - 0.5, Math.PI);
        const { high, low } = WorldOrigin.split(position);
        expect(high).to.be.instanceOf(Vector3);
        expect(low.x).not.to.equal(0);
        for (const key of ['x', 'y', 'z']) {
            expect(high[key]).to.equal(Math.fround(position[key]));
            expect(low[key]).to.equal(Math.fround(position[key] - high[key]));
            expect(high[key] + low[key]).to.be.closeTo(position[key], 1e-14);
        }
        expect(() => WorldOrigin.split(Number.MAX_VALUE)).to.throw(RangeError);
    });

    it('converts explicitly and preserves doubles in vector and matrix operations', () => {
        const position = new Vector3(1e12 + 0.25, 1, 2);
        const v = Vector3Double.fromVector3(position);
        expect([...v.toVector3()]).to.deep.equal([...position]);
        expect([...Vector3Double.cross(Vector3Double.unitX, Vector3Double.unitY)]).to.deep.equal([0, 0, 1]);
        expect(Vector3Double.normalize(new Vector3Double(Number.MAX_VALUE)).length()).to.be.closeTo(1, 1e-15);
        const t = Matrix4x4Double.createTranslation(v);
        expect(t.values).to.be.instanceOf(Float64Array);
        expect(Matrix4x4Double.multiply(t, Matrix4x4Double.createTranslation(-1e12, 0, 0)).m41).to.equal(0.25);
        const single = t.toMatrix();
        expect(single).to.be.instanceOf(Matrix);
        expect(single.m41).to.equal(Math.fround(position.x));
        expect([...Matrix4x4Double.fromMatrix(single)]).to.deep.equal([...single]);
        expect(t.m41).to.equal(position.x);
        expect([...Matrix4x4Double.invert(t).transformPoint(v)]).to.deep.equal([0, 0, 0]);
    });

    it('multiplies and inverts affine double matrices', () => {
        const transform = Matrix4x4Double.multiply(Matrix4x4Double.createScale(2, 3, 4), Matrix4x4Double.createTranslation(7, 8, 9));
        const inverse = Matrix4x4Double.invert(transform);
        const point = new Vector3Double(1, 2, 3);
        expect([...Vector3Double.transform(point, transform)]).to.deep.equal([9, 14, 21]);
        expect([...transform.transformDirection(point)]).to.deep.equal([2, 6, 12]);
        const roundTrip = inverse.transformPoint(transform.transformPoint(point));
        expect(roundTrip.x).to.be.closeTo(point.x, 1e-12);
        expect(roundTrip.y).to.be.closeTo(point.y, 1e-12);
        expect(roundTrip.z).to.be.closeTo(point.z, 1e-12);
    });

    it('uses pivoting for general projective matrices and rejects singular matrices', () => {
        const matrix = new Matrix4x4Double(0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 2, 1, 0, 0, 1, 1);
        const inverse = Matrix4x4Double.invert(matrix);
        expect([...Matrix4x4Double.multiply(matrix, inverse)]).to.deep.equal([...Matrix4x4Double.identity]);
        const point = new Vector3Double(2, 4, 1);
        expect([...matrix.projectPoint(point)]).to.deep.equal([2, 1, 1.5]);
        expect([...inverse.projectPoint(matrix.projectPoint(point))]).to.deep.equal([...point]);
        expect(() => Matrix4x4Double.invert(Matrix4x4Double.createScale(1, 0, 1))).to.throw(RangeError);
    });

    it('recovers signs lost to cancellation of products and of coordinate differences', () => {
        const n = 2 ** 52;
        const a = { x: 0, y: 0 }, b = { x: n, y: n - 1 }, c = { x: n + 1, y: n };
        expect(b.x * c.y - b.y * c.x).to.equal(0);
        expect(Predicates.orient2d(a, b, c)).to.equal(1);
        expect(Predicates.orient2d(a, c, b)).to.equal(-1);
        expect(Predicates.orient2d({ x: 1e20, y: 1e20 }, a, { x: 1, y: 0 })).to.equal(1);
        expect(Predicates.orient3d({ ...a, z: 0 }, { ...b, z: 0 }, { ...c, z: 0 }, Vector3Double.unitZ)).to.equal(1);
        expect(Predicates.orient3d({ x: 1e20, y: 1e20, z: 0 }, Vector3Double.zero,
            Vector3Double.unitX, Vector3Double.unitZ)).to.equal(1);
    });

    it('handles subnormal and overflowing determinants from finite coordinates', () => {
        const zero = Vector3Double.zero;
        for (const size of [Number.MIN_VALUE, 1, Number.MAX_VALUE]) {
            const x = { x: size, y: 0, z: 0 }, y = { x: 0, y: size, z: 0 }, z = { x: 0, y: 0, z: size };
            expect(Predicates.orient2d(zero, x, y)).to.equal(1);
            expect(Predicates.orient3d(zero, x, z, y)).to.equal(-1);
            expect(Predicates.coplanar(zero, x, y, { x: size, y: size, z: 0 })).to.equal(true);
            expect(Predicates.collinear(zero, x, z)).to.equal(false);
            expect(Predicates.collinear(zero, x, { ...x, x: -size })).to.equal(true);
        }
        expect(() => Predicates.orient2d(zero, { x: Infinity, y: 2 }, zero)).to.throw(RangeError);
    });

    it('distinguishes boundary points and degenerate triangles', () => {
        const a = { x: 0, y: 0 }, b = { x: 1, y: 0 }, c = { x: 0, y: 1 };
        expect(Predicates.pointInTriangle({ x: 0.5, y: 0.5 }, a, b, c)).to.equal(true);
        expect(Predicates.pointInTriangle({ x: 0.5, y: 0.5 + Number.EPSILON }, a, b, c)).to.equal(false);
        expect(Predicates.pointInTriangle(a, a, b, b)).to.equal(false);
    });

    it('combines relative and absolute tolerance', () => {
        const tolerance = new Tolerance(1e-6, 1e-9);
        expect(tolerance.equals(1000, 1000 + 5e-7)).to.equal(true);
        expect(tolerance.equals(0, 2e-6)).to.equal(false);
        expect(tolerance.compare(1e12, 1e12 + 500)).to.equal(0);
        expect(tolerance.less(1e12, 1e12 + 1500)).to.equal(true);
        expect(tolerance.zero(1e-4, 1e6)).to.equal(true);
        expect(new Tolerance(0, 0.1).equals(0, 0.01)).to.equal(false);
        expect(tolerance.equals(Infinity, 1)).to.equal(false);
        expect(tolerance.equals(NaN, NaN)).to.equal(false);
        expect(() => new Tolerance(-1)).to.throw(RangeError);
    });
});
