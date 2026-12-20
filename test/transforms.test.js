import { expect } from 'chai';
import { Basis, Matrix, Matrix3x2, Matrix3x3, Quaternion, Transform2D, Transform3D, Vector2, Vector3 } from '../dist/index.js';

/**
 * 将实际与期望结果展开为数组后校验长度，并逐分量按绝对容差比较。
 * @param actual 实际数值序列或可迭代对象。
 * @param expected 期望数值序列或可迭代对象。
 * @param epsilon 每个分量的最大允许绝对误差，默认 2e-6。
 */
function near(actual, expected, epsilon = 2e-6) {
    const values = [...actual], reference = [...expected];
    expect(values.length).to.equal(reference.length);
    values.forEach((v, i) => expect(v, `element ${i}`).to.be.closeTo(reference[i], epsilon));
}

describe('Small matrices', () => {
    it('embeds a 2D affine transform in either homogeneous matrix', () => {
        const m = new Matrix3x2(1, 2, 3, 4, 5, 6);
        expect(m.determinant()).to.equal(-2);
        near(m.translation, [5, 6]);
        near(Matrix3x2.fromMatrix(m.toMatrix()), m);
        const p = new Vector2(2, 3);
        near(m.transformPoint(p), [16, 22]);
        near(m.transformVector(p), [11, 16]);
        near(Vector2.transform(p, m.toMatrix()), [16, 22]);
        near(m.toMatrix3x3().transform(new Vector3(p, 1)), [16, 22, 1]);
        Matrix3x2.transform(p, m, p);
        near(p, [16, 22]);
        Matrix3x2.transpose(m, m);
        near(m, [1, 3, 2, 4, 5, 6]);
    });

    it('uses row-major components and safely transposes and transforms in place', () => {
        const m = new Matrix3x3(1, 2, 3, 4, 5, 6, 7, 8, 10);
        expect(m.determinant()).to.equal(-3);
        m.values[8] = 9;
        expect(m.m33).to.equal(9);
        m.m33 = 10;
        near(Matrix3x3.fromMatrix(m.toMatrix()), m);
        const v = new Vector3(2, -1, 3);
        Matrix3x3.transform(v, m, v);
        near(v, [19, 23, 30]);
        Matrix3x3.transpose(m, m);
        near(m, [1, 4, 7, 2, 5, 8, 3, 6, 10]);
    });

    for (const [Type, elements, second] of [
        [Matrix3x2, [1, 2, -1, 4, 3, -2], Matrix3x2.createTranslation(7, 9)],
        [Matrix3x3, [1, 2, -1, 4, 3, -2, 2, 0, 1], Matrix3x3.createScale(-2, 3, 4)]
    ]) {
        it(`allows aliased ${Type.name} products and inverses`, () => {
            const a = new Type(...elements);
            for (const side of ['left', 'right', 'both']) {
                const left = new Type(...elements), right = side === 'both' ? left : new Type(...second);
                const out = side === 'right' ? right : left;
                const reference = Matrix.multiply(left.toMatrix(), right.toMatrix());
                expect(Type.multiply(left, right, out)).to.be.undefined;
                near(out.toMatrix(), reference);
            }
            const inv = new Type(...a);
            expect(Type.tryInvert(inv, inv)).to.be.true;
            near(Type.multiply(a, inv), Type.identity);
            near(Type.multiply(inv, a), Type.identity);
            Type.invert(inv, inv);
            near(inv, a);
        });

        it(`leaves ${Type.name} outputs intact on singular or non-finite input`, () => {
            const out = new Type(...elements);
            for (const input of [new Type(), Type.createScale(Infinity), Type.createScale(1e-40)]) {
                expect(Type.tryInvert(input, out)).to.be.false;
                expect([...out]).to.deep.equal(elements);
                expect(() => Type.invert(input)).to.throw(RangeError);
            }
            const tiny = Type.createScale(1e-8);
            expect(Type.tryInvert(tiny, out)).to.be.true;
            near(Type.multiply(out, tiny), Type.identity);
        });
    }
});

describe('TRS and basis', () => {
    it('uses radians, scale then rotation then translation, and shortest-angle interpolation', () => {
        const t = new Transform2D(new Vector2(7, 3), Math.PI / 2, new Vector2(2, -3));
        near(t.transformPoint(new Vector2(2, 1)), [10, 7]);
        near(Transform2D.fromMatrix(t.toMatrix().toMatrix()).toMatrix(), t.toMatrix());
        const a = new Transform2D(Vector2.zero, Math.PI - 0.2), b = new Transform2D(Vector2.one, 0.2 - Math.PI);
        const mid = Transform2D.interpolate(a, b, 0.5);
        near(mid.position, [0.5, 0.5]);
        near(mid.transformVector(Vector2.unitX), [-1, 0]);
        near(Transform2D.lookAt(Vector2.one, new Vector2(1, 2)).transformVector(Vector2.unitX), Vector2.unitY);
        expect(() => Transform2D.fromMatrix(Matrix.createRotationX(0.2))).to.throw(RangeError);
    });

    it('round-trips 3D reflections and interpolates unit rotations', () => {
        const t = new Transform3D(new Vector3(1, -2, 4), Quaternion.createFromYawPitchRoll(0.4, -0.6, 1), new Vector3(2, -3, 4));
        near(Transform3D.fromMatrix(t.toMatrix()).toMatrix(), t.toMatrix());
        const end = new Transform3D(new Vector3(2), Quaternion.createFromAxisAngle(Vector3.up, Math.PI / 2), new Vector3(3));
        const mid = Transform3D.interpolate(Transform3D.identity, end, 0.5);
        near(mid.position, Vector3.one);
        near(mid.scale, new Vector3(2));
        near(mid.transformVector(Vector3.forward), [-Math.SQRT2, 0, -Math.SQRT2]);
    });

    for (const [Type, rotation, scale, point, apply] of [
        [Transform2D, Math.PI / 4, new Vector2(2, 3), new Vector2(1, -3), (p, m) => m.transformPoint(p)],
        [Transform3D, Quaternion.createFromAxisAngle(Vector3.backward, Math.PI / 4), new Vector3(2, 3, 4), new Vector3(1, -3, 5), (p, m) => Vector3.transform(p, m)]
    ]) {
        it(`composes ${Type.name} left to right and retains shear through the matrix API`, () => {
            const a = new Type(point, rotation), b = new Type(scale, undefined, scale);
            const trs = b.combine(a);
            near(trs.transformPoint(point), a.transformPoint(b.transformPoint(point)));
            near(Type.inverse(a).transformPoint(a.transformPoint(point)), point);
            expect(() => Type.combine(a, b)).to.throw(RangeError);
            const m = a.combineMatrix(b);
            near(apply(point, m), b.transformPoint(a.transformPoint(point)));
            expect(() => Type.fromMatrix(m)).to.throw(RangeError);
        });

        it(`inverts ${Type.name} points directly when inverse TRS is impossible`, () => {
            const t = new Type(point, rotation, scale);
            const world = t.transformPoint(point);
            near(world, apply(point, t.toMatrix()));
            near(t.inverseTransformPoint(world), point, 1e-12);
            near(apply(world, t.inverseMatrix()), point);
            expect(() => t.inverse()).to.throw(RangeError);
            t.scale.x = 0;
            expect(() => t.inverseMatrix()).to.throw(RangeError);
            expect(() => t.inverseTransformPoint(world)).to.throw(RangeError);
        });
    }

    it('aligns local -Z with the target and preserves full basis transforms', () => {
        const eye = new Vector3(4, -2, 1), target = new Vector3(1, 1, 0);
        const t = Transform3D.lookAt(eye, target);
        const dir = Vector3.normalize(Vector3.subtract(target, eye));
        near(t.position, eye);
        near(t.transformVector(Vector3.forward), dir);
        const b = Basis.lookAt(dir);
        near(b.forward, dir);
        near(Basis.fromQuaternion(b.toQuaternion()).toMatrix(), b.toMatrix());
        near(b.toMatrix3x3(), Matrix3x3.createFromQuaternion(t.rotation));
        const affineBasis = new Basis(Vector3.right, new Vector3(1, 1, 0), new Vector3(0, 0, -2));
        near(affineBasis.inverse().transformVector(affineBasis.transformVector(eye)), eye);
        near(Basis.combine(affineBasis, b).transformVector(eye), b.transformVector(affineBasis.transformVector(eye)));
        expect(() => affineBasis.toQuaternion()).to.throw(RangeError);
        const aligned = Basis.lookAt(Vector3.up, Vector3.up);
        near(aligned.forward, Vector3.up);
        near(aligned.orthonormalized().toMatrix(), aligned.toMatrix());
    });
});
