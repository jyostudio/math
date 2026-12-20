import { expect } from 'chai';
import { Euler, EulerOrder, Matrix, Quaternion as Q, Vector3 as V } from '../dist/index.js';

/**
 * 将实际与期望旋转对象展开为数组后校验长度，并逐分量按绝对容差比较。
 * @param actual 实际四元数或向量。
 * @param expected 期望四元数或向量。
 * @param tolerance 每个分量的最大允许绝对误差，默认 1e-12。
 */
function near(actual, expected, tolerance = 1e-12) {
    const values = [...expected];
    expect([...actual]).to.have.length(values.length);
    [...actual].forEach((v, i) => expect(v).to.be.closeTo(values[i], tolerance));
}

/**
 * 校验四元数为单位长度，并在考虑 q 与 -q 等价的前提下比较旋转结果。
 * @param actual 实际四元数。
 * @param expected 期望四元数。
 * @param tolerance 单位长度与分量的绝对误差阈值，默认 1e-12。
 */
function sameRotation(actual, expected, tolerance = 1e-12) {
    expect(actual.length()).to.be.closeTo(1, tolerance);
    near(actual, Q.dot(actual, expected) < 0 ? Q.negate(expected) : expected, tolerance);
}

describe('Quaternion rotations', () => {
    it('normalizes in place, leaves failed outputs alone and copies the fallback', () => {
        const q = new Q(3, 0, 0, 4);
        expect(Q.tryNormalize(q, q, 5)).to.equal(false);
        near(q, [3, 0, 0, 4]);
        expect(Q.tryNormalize(q, q)).to.equal(true);
        near(q, [0.6, 0, 0, 0.8]);
        const invalid = new Q(NaN, 0, 0, 1);
        expect(Q.tryNormalize(invalid, q)).to.equal(false);
        expect(Q.normalizeSafe(invalid, q, invalid)).to.equal(invalid);
        near(invalid, [0.6, 0, 0, 0.8]);
        near(Q.normalizeSafe(new Q()), Q.identity);
        for (const scale of [Number.MIN_VALUE, Number.MAX_VALUE]) {
            near(Q.normalizeSafe(new Q(scale, scale, scale, scale)), [0.5, 0.5, 0.5, 0.5]);
        }
    });

    it('uses -Z forward, respects projected up and agrees with the row-vector world matrix', () => {
        sameRotation(Q.lookRotation(V.forward), Q.identity);
        const forward = new V(1, 4, -2), up = new V(3, -2, 7);
        const out = new Q();
        expect(Q.lookRotation(forward, up, out)).to.equal(out);
        near(V.transform(V.forward, out), V.normalize(forward));
        near(Matrix.createFromQuaternion(out), Matrix.createWorld(V.zero, forward, up), 1e-6);
        for (const direction of [V.up, V.down, V.backward, V.right]) {
            for (const invalidUp of [direction, V.zero]) {
                near(V.transform(V.forward, Q.lookRotation(direction, invalidUp)), direction);
            }
        }
        sameRotation(Q.lookRotation(V.zero), Q.identity);
    });

    it('finds the shortest arc for arbitrary, opposite and nearly opposite directions', () => {
        const a = new V(1, 2, 3), out = new Q();
        for (const b of [new V(-1, 7, 6), new V(-2, -4, -6), new V(-1, -2, -3.00000001), a]) {
            expect(Q.fromToRotation(a, b, out)).to.equal(out);
            near(V.transform(V.normalize(a), out), V.normalize(b));
            expect(out.length()).to.be.closeTo(1, 1e-12);
        }
        sameRotation(Q.fromToRotation(V.zero, a), Q.identity);
        sameRotation(Q.fromToRotation(V.right, V.up), Q.createFromAxisAngle(V.unitZ, Math.PI / 2));
    });

    for (const order of ['XYZ', 'XZY', 'YXZ', 'YZX', 'ZXY', 'ZYX']) {
        it(`matches ${order} intrinsic rotations to row matrices and round-trips both singularities`, () => {
            expect(EulerOrder[order]).to.equal(order);
            const euler = new Euler(0.26, -0.85, 1.2, order);
            const q = euler.toQuaternion(), out = new Q();
            expect(Q.fromEuler(euler.x, euler.y, euler.z, order, out)).to.equal(out);
            sameRotation(q, out);
            let matrix = Matrix.identity;
            for (const axis of [...order].reverse()) {
                matrix = Matrix.multiply(matrix, Matrix[`createRotation${axis}`](euler[axis.toLowerCase()]));
            }
            near(Matrix.createFromQuaternion(q), matrix, 1e-6);
            near(V.transform(V.one, q), V.transform(V.one, matrix), 1e-6);
            const result = new Euler();
            for (const middle of [Math.PI / 2, -Math.PI / 2, Math.PI / 2 - 1e-10, -2.8]) {
                euler[order[1].toLowerCase()] = middle;
                const rotation = Q.negate(euler.toQuaternion());
                expect(Euler.fromQuaternion(rotation, order, result)).to.equal(result);
                expect(result.order).to.equal(order);
                if (Math.abs(middle) === Math.PI / 2) expect(result[order[2].toLowerCase()]).to.equal(0);
                sameRotation(result.toQuaternion(), rotation);
            }
        });
    }

    it('matches yaw, pitch, roll and rejects unsupported orders', () => {
        sameRotation(Q.fromEuler(0.5, -1, 0.9, 'YXZ'), Q.createFromYawPitchRoll(-1, 0.5, 0.9));
        expect(() => new Euler(1, 2, 3, 'XXY')).to.throw(RangeError);
        expect(() => Q.toEuler(Q.identity, 'WXY')).to.throw(RangeError);
    });

    it('extracts shortest axis-angle and preserves very small angular distances', () => {
        const q = Q.createFromAxisAngle(V.up, 1.5 * Math.PI), axis = V.one;
        const result = Q.toAxisAngle(q, axis);
        expect(result.axis).to.equal(axis);
        near(axis, V.down);
        expect(result.angle).to.be.closeTo(Math.PI / 2, 1e-12);
        near(Q.toAxisAngle(Q.identity).axis, V.unitX);
        expect(Q.angle(q, Q.negate(q))).to.equal(0);
        expect(Q.angle(Q.identity, Q.createFromAxisAngle(V.right, 1e-10))).to.be.closeTo(1e-10, 1e-20);
    });

    it('limits each angular step and does not overshoot with aliased endpoints', () => {
        const a = Q.identity, b = Q.negate(Q.createFromAxisAngle(V.up, 1.4));
        expect(Q.rotateTowards(a, b, 0.4, a)).to.equal(a);
        sameRotation(a, Q.createFromAxisAngle(V.up, 0.4));
        sameRotation(Q.rotateTowards(a, b, -0.1), a);
        sameRotation(Q.rotateTowards(a, b, 2, b), Q.createFromAxisAngle(V.up, 1.4));
    });

    it('computes logarithms, exponentials and powers with real and imaginary parts in place', () => {
        for (const q of [Q.identity, Q.negate(Q.identity), new Q(1, -2, 3, 4), new Q(1e-20, 0, 0, 1)]) {
            const copy = new Q(...q);
            expect(Q.log(q, q)).to.equal(q);
            expect(Q.exp(q, q)).to.equal(q);
            near(q, copy);
        }
        near(Q.log(new Q()), new Q());
        const q = Q.createFromAxisAngle(V.right, 0.8);
        sameRotation(Q.pow(q, 0.5, q), Q.createFromAxisAngle(V.right, 0.4));
        sameRotation(Q.pow(q, -1), Q.conjugate(q));
    });

    it('aligns squad keyframe signs and reproduces constant angular velocity', () => {
        /**
         * 生成绕 Y 轴以 0.7 rad/s 匀速旋转 t 秒对应的四元数。
         * @param t 时间参数，单位为秒。
         * @returns 旋转角为 0.7 * t 弧度的四元数。
         */
        const at = t => Q.createFromAxisAngle(V.up, 0.7 * t);
        const start = at(1), { a, b, c } = Q.squadSetup(Q.negate(at(0)), start, Q.negate(at(2)), at(3));
        for (const t of [0, 0.125, 0.5, 1]) sameRotation(Q.squad(start, a, b, c, t), at(1 + t));
        sameRotation(Q.squad(start, a, b, c, 0.25, b), at(1.25));
    });

    it('reconstructs swing * twist even at the half-turn singularity', () => {
        const s = Q.createFromAxisAngle(V.right, 1.2), t = Q.createFromAxisAngle(V.up, -0.9);
        const q = Q.multiply(s, t), result = Q.swingTwist(q, new V(0, 4, 0), new Q(), q);
        sameRotation(result.swing, s);
        sameRotation(result.twist, t);
        const half = Q.createFromAxisAngle(V.right, Math.PI);
        for (const axis of [V.up, V.zero]) {
            const { swing, twist } = Q.swingTwist(half, axis);
            sameRotation(twist, Q.identity);
            sameRotation(Q.multiply(swing, twist), half);
        }
        expect(() => Q.swingTwist(q, V.up, q, q)).to.throw(RangeError);
    });

    it('integrates world-space angular velocity after the current orientation', () => {
        const start = Q.createFromAxisAngle(V.right, 0.7), q = new Q(...start);
        const omega = new V(0, 3, 0);
        expect(Q.integrateAngularVelocity(q, omega, 0.25, q)).to.equal(q);
        sameRotation(q, Q.concatenate(start, Q.createFromAxisAngle(V.up, 0.75)));
        sameRotation(Q.integrateAngularVelocity(q, omega, -0.25, q), start);
        sameRotation(Q.integrateAngularVelocity(q, V.zero, 1), start);
    });

    it('blends normalized, hemisphere-aligned inputs and handles empty or extreme weights', () => {
        const a = Q.createFromAxisAngle(V.up, 0.4), b = Q.createFromAxisAngle(V.right, 1.1);
        const expected = Q.lerp(a, b, 0.75), out = Q.multiply(a, -2);
        expect(Q.weightedBlend([new Q(), out, b], new Float32Array([1, 1, 3]), out)).to.equal(out);
        sameRotation(out, expected);
        sameRotation(Q.weightedBlend([a, Q.negate(a)], [1e308, 1e308]), a);
        sameRotation(Q.weightedBlend([], []), Q.identity);
        sameRotation(Q.weightedBlend([a, b], [0, 0]), Q.identity);
        expect(() => Q.weightedBlend([a], [])).to.throw(RangeError);
    });
});
