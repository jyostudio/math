import { expect } from 'chai';
import { Matrix, Matrix3x3, Plane, Projection, Quaternion, Vector3 } from '../dist/index.js';

const lens = { fieldOfView: Math.PI / 2, aspectRatio: 2, near: 1, far: 20 };

/**
 * 逐元素比较两个矩阵的底层数值，允许 2e-5 的绝对误差。
 * @param actual 实际矩阵。
 * @param expected 期望矩阵。
 */
function closeMatrix(actual, expected) {
    actual.values.forEach((x, i) => expect(x, `index ${i}`).to.be.closeTo(expected.values[i], 2e-5));
}

// 独立执行行向量齐次乘法和透视除法，验证投影约定而非特定系数。
/**
 * 按行向量约定将齐次坐标乘以矩阵并执行透视除法，得到 NDC 坐标。
 * @param m 待测试的 4×4 投影矩阵。
 * @param x 输入点的 X 坐标。
 * @param y 输入点的 Y 坐标。
 * @param z 输入点的 Z 坐标（视为齐次 w 为 1）。
 * @returns 包含 NDC 下 x、y、z 三个分量的数组。
 */
function ndc(m, x, y, z) {
    const v = m.values;
    const clip = [0, 1, 2, 3].map(i => x * v[i] + y * v[i + 4] + z * v[i + 8] + v[i + 12]);
    return clip.slice(0, 3).map(c => c / clip[3]);
}

describe('Matrix 安全分解与求逆', () => {
    it('按 S·R·T 重组全部八种缩放符号', () => {
        for (let mask = 0; mask < 8; mask++) {
            const m = Matrix.multiply(Matrix.createScale(mask & 1 ? -2 : 2, mask & 2 ? -3 : 3, mask & 4 ? -4 : 4),
                Matrix.createFromYawPitchRoll(0.34, -0.92, 1.41));
            m.translation = new Vector3(4, 6, 8);
            const s = new Vector3(), q = new Quaternion(), t = new Vector3();
            expect(Matrix.tryDecompose(m, s, q, t)).to.equal(true);
            expect(q.length()).to.be.closeTo(1, 1e-6);
            expect(Math.sign(s.x)).to.equal(Math.sign(m.determinant()));
            const rebuilt = Matrix.multiply(Matrix.createScale(s), Matrix.createFromQuaternion(q));
            rebuilt.translation = t;
            closeMatrix(rebuilt, m);
        }
    });

    it('拒绝剪切、退化轴、透视和非有限值，失败不污染输出', () => {
        const shear = Matrix.identity, bad = Matrix.identity;
        shear.m12 = 0.1;
        bad.values[5] = NaN;
        const s = new Vector3(1, 2, 3), q = Quaternion.identity, t = new Vector3(4, 5, 6);
        for (const m of [shear, Matrix.createScale(1, 0, 2), Matrix.createPerspective(lens), bad]) {
            expect(m.decompose(s, q, t)).to.equal(false);
            expect(m.tryDecompose(s, q, t)).to.equal(false);
            expect([...s, ...q, ...t]).to.deep.equal([1, 2, 3, 0, 0, 0, 1, 4, 5, 6]);
        }
    });

    it('安全求逆支持原地操作、极小均匀缩放和奇异输入', () => {
        const m = Matrix.createScale(1e-12), original = Matrix.createScale(1e-12);
        expect(m.isInvertible()).to.equal(true);
        expect(Matrix.tryInvert(m, m)).to.equal(true);
        closeMatrix(Matrix.multiply(original, m), Matrix.identity);
        const out = Matrix.identity;
        for (const bad of [Matrix.createScale(0), new Matrix(), Matrix.identity]) {
            if (bad.m11) bad.values[12] = Infinity;
            expect(Matrix.isSingular(bad)).to.equal(true);
            expect(Matrix.isInvertible(bad)).to.equal(false);
            expect(Matrix.tryInvert(bad, out)).to.equal(false);
            closeMatrix(out, Matrix.identity);
        }
    });

    it('刚体与含剪切的仿射变换均正确处理平移，支持原地求逆', () => {
        const m = Matrix.createRotationY(0.8);
        m.translation = new Vector3(3, -4, 11);
        const inverse = Matrix.invert(m);
        closeMatrix(Matrix.invertRigid(m, m), inverse);
        m.m12 = 0.5;
        expect(() => Matrix.invertRigid(m)).to.throw(RangeError);
        const affineInverse = Matrix.invert(m);
        closeMatrix(Matrix.invertAffine(m, m), affineInverse);
        expect(() => Matrix.invertAffine(Matrix.createScale(0))).to.throw(RangeError);
        expect(() => Matrix.invertAffine(Matrix.createPerspective(lens))).to.throw(RangeError);
    });

    it('逆转置保持变换后切线与法线的正交性', () => {
        const m = Matrix.multiply(Matrix.createScale(2, 3, -4), Matrix.createRotationZ(0.79));
        m.translation = new Vector3(4, 5, 6);
        const normal = Matrix.createNormalMatrix(m);
        expect(normal).to.be.instanceOf(Matrix3x3);
        const n = Matrix3x3.transform(new Vector3(1, -1, 0), normal);
        const tangent = Matrix3x3.transform(new Vector3(1, 1, 0), Matrix3x3.fromMatrix(m));
        expect(Vector3.dot(n, tangent)).to.be.closeTo(0, 1e-6);
    });
});

describe('Projection 行向量投影', () => {
    for (const handedness of ['left', 'right']) {
        for (const depthRange of ['zero-to-one', 'negative-one-to-one']) {
            for (const reverseZ of [true, false]) {
                it(`${handedness}, ${depthRange}, reverseZ=${reverseZ}`, () => {
                    const options = { handedness, depthRange, reverseZ };
                    const sign = handedness === 'right' ? -1 : 1;
                    const min = depthRange === 'zero-to-one' ? 0 : -1;
                    const zn = reverseZ ? 1 : min, zf = reverseZ ? min : 1;
                    const bounds = { ...options, near: 1, far: 20, left: -1, right: 4, bottom: -3, top: 2 };
                    const p = Matrix.createPerspective({ ...lens, ...options });
                    const o = Matrix.createOrthographic({ ...options, near: 1, far: 20, width: 4, height: 2 });
                    for (const m of [p, o]) {
                        const [x, y, z] = ndc(m, 2, 1, sign);
                        expect(x).to.be.closeTo(1, 1e-6);
                        expect(y).to.be.closeTo(1, 1e-6);
                        expect(z).to.be.closeTo(zn, 1e-6);
                        expect(ndc(m, 0, 0, sign * 20)[2]).to.be.closeTo(zf, 1e-6);
                        const oblique = Matrix.createObliqueProjection(m, new Plane(0.5, 0, sign, -2), options);
                        expect(ndc(oblique, 1, 0, sign * 1.5)[2]).to.be.closeTo(zn, 1e-5);
                        const jitter = Projection.jitter(m, 1, 2, 200, 100);
                        expect(ndc(jitter, 0, 0, sign * 5)[0]).to.be.closeTo(0.01, 1e-6);
                        expect(ndc(jitter, 0, 0, sign * 5)[1]).to.be.closeTo(-0.04, 1e-6);
                        expect(ndc(m, 0, 0, sign * 5)[0]).to.equal(0);
                    }
                    for (const m of [Matrix.createPerspectiveOffCenter(bounds), Matrix.createOrthographicOffCenter(bounds)]) {
                        expect(ndc(m, -1, 0, sign)[0]).to.be.closeTo(-1, 1e-6);
                        expect(ndc(m, 0, 2, sign)[1]).to.be.closeTo(1, 1e-6);
                    }
                    const infinite = Projection.perspective({ ...lens, ...options, far: Infinity });
                    expect(ndc(infinite, 0, 0, sign)[2]).to.be.closeTo(zn, 1e-6);
                    expect(ndc(infinite, 0, 0, sign * 1e10)[2]).to.be.closeTo(zf, 1e-6);
                });
            }
        }
    }

    it('保留传统数值参数和 result 重载，透视支持无限远', () => {
        for (const [factory, args] of [
            [Matrix.createPerspective, [4, 2, 1, Infinity]],
            [Matrix.createPerspectiveFieldOfView, [Math.PI / 2, 2, 1, Infinity]],
            [Matrix.createPerspectiveOffCenter, [-2, 2, -1, 1, 1, Infinity]],
            [Matrix.createOrthographic, [4, 2, 1, 20]],
            [Matrix.createOrthographicOffCenter, [-2, 2, -1, 1, 1, 20]]
        ]) {
            const out = Matrix.createRotationX(1.23);
            expect(factory(...args, out)).to.equal(undefined);
            closeMatrix(out, factory(...args));
            expect(ndc(out, 2, 1, -1)[0]).to.be.closeTo(1, 1e-6);
            expect(ndc(out, 0, 0, -1)[2]).to.be.closeTo(0, 1e-6);
        }
    });

    it('拒绝无效的视体和退化平面', () => {
        for (const invalid of [{ near: 0 }, { far: 0 }, { aspectRatio: 0 }, { fieldOfView: Math.PI }, { depthRange: 'invalid' }]) {
            expect(() => Matrix.createPerspective({ ...lens, ...invalid })).to.throw(RangeError);
        }
        expect(() => Matrix.createOrthographic(1, 1, 0, Infinity)).to.throw(RangeError);
        expect(() => Projection.oblique(Matrix.createPerspective(lens), new Plane(0, 0, 0, 1))).to.throw(RangeError);
        expect(() => Matrix.createJitteredProjection(Matrix.identity, 1, 1, 0, 1)).to.throw(RangeError);
    });
});
