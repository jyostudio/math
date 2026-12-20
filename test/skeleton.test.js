import { expect } from 'chai';
import { DualQuaternion, Skinning, IK, blendQuaternions, Quaternion, Vector3, Matrix } from '../dist/index.js';

/**
 * 将实际与期望结果展开为数组后校验长度，并逐分量按绝对容差比较。
 * @param actual 实际数值序列或可迭代对象。
 * @param expected 期望数值序列或可迭代对象。
 * @param eps 每个分量的最大允许绝对误差，默认 1e-6。
 */
function close(actual, expected, eps = 1e-6) {
    const a = [...actual], b = [...expected];
    expect(a.length).to.equal(b.length);
    b.forEach((x, i) => expect(a[i], `component ${i}`).to.be.closeTo(x, eps));
}

/**
 * 校验解算后关节位置序列的相邻距离与期望骨段长度逐一吻合。
 * @param positions 从结果对象解构出的关节位置序列，长度应比骨段数多一。
 * @param lengths 期望的各骨段长度数组。
 */
function checkLengths({ positions }, lengths) {
    expect(positions.length).to.equal(lengths.length + 1);
    lengths.forEach((l, i) => expect(Vector3.distance(positions[i], positions[i + 1])).to.be.closeTo(l, 1e-9));
}

describe('DualQuaternion', () => {
    it('round-trips rigid matrices, separates directions from points and inverts', () => {
        const rotation = Quaternion.createFromAxisAngle(Vector3.unitZ, Math.PI / 2);
        const d = DualQuaternion.fromRotationTranslation(rotation, [1, 2, 3]);
        close(d.transformDirection(Vector3.unitX), [0, 1, 0]);
        close(d.transformPoint(Vector3.unitX), [1, 3, 3]);
        close(d.inverse().transformPoint([1, 3, 3]), Vector3.unitX);
        close(DualQuaternion.fromMatrix(d.toMatrix()).transformPoint(Vector3.unitX), [1, 3, 3]);
        expect(() => DualQuaternion.fromMatrix(Matrix.createScale(2))).to.throw(RangeError);
        const reflection = Matrix.identity;
        reflection.m11 = -1;
        expect(() => DualQuaternion.fromMatrix(reflection)).to.throw(RangeError);
    });

    it('composes in row-vector order and matches non-commuting matrix products', () => {
        const a = DualQuaternion.fromRotationTranslation(Quaternion.createFromAxisAngle(Vector3.unitZ, 1.2), [2, 3, -4]);
        const b = DualQuaternion.fromRotationTranslation(Quaternion.createFromAxisAngle(Vector3.unitX, -2.8), [-3, 1, 5]);
        const expected = Matrix.multiply(a.toMatrix(), b.toMatrix());
        close(DualQuaternion.concatenate(a, b).toMatrix(), expected);
        close(DualQuaternion.multiply(b, a).toMatrix(), expected);
        close(DualQuaternion.fromMatrix(expected).toMatrix(), expected);
    });

    it('normalizes both parts, removes the parallel component and handles zero real parts', () => {
        const d = DualQuaternion.fromRotationTranslation(Quaternion.createFromAxisAngle(Vector3.unitX, 0.7), [3, -2, 1]);
        const raw = new DualQuaternion(Quaternion.multiply(d.real, 3), Quaternion.add(d.real, Quaternion.multiply(d.dual, 3)));
        const normalized = DualQuaternion.normalize(raw);
        expect(normalized.real.length()).to.be.closeTo(1, 1e-12);
        expect(Quaternion.dot(normalized.real, normalized.dual)).to.be.closeTo(0, 1e-12);
        close(raw.translation, [3, -2, 1]);
        close(new DualQuaternion(new Quaternion(), d.dual).normalize(), DualQuaternion.identity);
        close(DualQuaternion.fromArray(new Float64Array([0, ...d]), 1), d);
    });

    it('aligns antipodes using the first contributing quaternion and flips both parts', () => {
        const q = new Quaternion(0, 1, 0, 0), negative = Quaternion.negate(q);
        const a = DualQuaternion.fromRotationTranslation(q, [2, 3, 1]);
        const b = DualQuaternion.fromRotationTranslation(negative, [6, 3, 1]);
        const weights = new Float32Array([0, 1, 1]);
        close(DualQuaternion.blend([DualQuaternion.identity, a, b], weights).transformPoint(Vector3.unitX), [3, 3, 1]);
        close(Vector3.transform(Vector3.unitX, blendQuaternions([Quaternion.identity, q, negative], weights)), [-1, 0, 0]);
        close(DualQuaternion.blend([a], [0]), DualQuaternion.identity);
        close(blendQuaternions([q], [0]), Quaternion.identity);
    });
});

describe('Skinning', () => {
    it('resolves unsorted parents, multiple roots and in-place matrix records without losing precision', () => {
        const local = [Matrix.createTranslation(2, 0, 0), Matrix.createRotationZ(Math.PI / 2), Matrix.identity];
        const parents = new Int32Array([1, -1, -1]);
        const world = Skinning.composeHierarchy(local, parents);
        close(world[0].translation, [0, 2, 0]);
        expect(world[1]).not.to.equal(local[1]);
        const data = new Float64Array(local.flatMap(m => [...m]));
        data[12] += 2 ** -40;
        expect(Skinning.composeHierarchy(data, parents, data)).to.equal(data);
        expect(data[13]).to.equal(2 + 2 ** -40);
        expect(() => Skinning.composeHierarchy(local, [1, 0, -1])).to.throw(RangeError);
        expect(() => Skinning.composeHierarchy(local, [3, -1, -1])).to.throw(RangeError);
    });

    for (const method of ['linearBlend', 'dualQuaternion']) {
        it(`${method}: normalizes weights, handles zero influences and overlapping storage`, () => {
            const matrices = [Matrix.createTranslation(4, 0, 0), Matrix.createTranslation(0, 4, 0)];
            const data = new Float32Array([1, 2, 3, 4, 5, 6, 0]);
            const out = data.subarray(1);
            const indices = new Uint16Array([0, 1, 65535, 65535]);
            const weights = new Float32Array([3, 1, 0, 0]);
            expect(Skinning[method](data.subarray(0, 6), indices, weights, matrices, out)).to.equal(out);
            close(out, [4, 3, 3, 4, 5, 6]);
            expect(() => Skinning[method](out, [0, 2], [1, 1], matrices, out)).to.throw(RangeError);
            close(out, [4, 3, 3, 4, 5, 6]);
            expect(() => Skinning[method](out, [0], [1], matrices)).to.throw(RangeError);
            expect(() => Skinning[method](out, [0, 1], [-1, 1], matrices)).to.throw(RangeError);
        });
    }

    it('matches scalar transforms in packed palettes and avoids linear collapse at a half-turn', () => {
        const q = DualQuaternion.fromRotationTranslation(Quaternion.createFromAxisAngle(Vector3.unitZ, Math.PI), [0, 0, 0]);
        const matrices = new Float64Array([...Matrix.identity, ...q.toMatrix()]);
        const dual = new Float64Array([...DualQuaternion.identity, ...q]);
        const args = [[1, 0, 0], [0, 1], [1, 1]];
        close(Skinning.linearBlend(...args, matrices), [0, 0, 0]);
        close(Skinning.dualQuaternion(...args, dual), [0, 1, 0]);
        const d = DualQuaternion.fromRotationTranslation(new Quaternion(1, 2, -4, 3), [-2, 3, 4]);
        const p = [3, 1, 4];
        close(Skinning.dualQuaternion(p, [0], [1], [d]), d.transformPoint(p));
    });
});

describe('IK', () => {
    const root = [0, 0, 0], elbow = [1, 0, 0], end = [2, 0, 0];
    it('solves two bones toward the pole and preserves the exact reach interval', () => {
        const r = IK.twoBone(root, elbow, end, [1, 1, 0], [0, 1, 0]);
        expect(r.reached).to.equal(true);
        close(r.positions[1], [0, 1, 0]);
        const folded = IK.twoBone(root, elbow, end, root, Vector3.up);
        checkLengths(folded, [1, 1]);
        close(folded.positions[1], Vector3.up);
        const far = IK.twoBone(root, elbow, end, [0, 8, 0]);
        expect(far.reached).to.equal(false);
        close(far.positions[2], [0, 2, 0]);
        const near = IK.twoBone(root, elbow, [4, 0, 0], [0.2, 0, 0]);
        checkLengths(near, [1, 3]);
        expect(near.error).to.be.closeTo(1.8, 1e-8);
        close(IK.twoBone(root, root, end, [0, 2, 0]).positions[2], [0, 2, 0]);
    });

    for (const method of ['fabrik', 'ccd']) {
        it(`${method}: reaches 3D and collinear targets, preserves input and segment lengths`, () => {
            const points = new Float64Array([...root, ...elbow, ...end, 3, 0, 0]);
            const solution = IK[method](points, [1, 1, 1], { tolerance: 1e-6, maxIterations: 96 });
            expect(solution.reached).to.equal(true);
            checkLengths(solution, [1, 1, 1]);
            close(solution.positions[0], root);
            close(points, [...root, ...elbow, ...end, 3, 0, 0]);
            const bent = IK[method]([root, elbow, end], elbow, { maxIterations: 96 });
            checkLengths(bent, [1, 1]);
            expect(bent.reached).to.equal(true);
        });

        it(`${method}: handles unreachable, collapsed, zero-length and bounded iteration cases`, () => {
            const far = IK[method]([root, root, end], [0, -8, 0]);
            expect(far.reached).to.equal(false);
            close(far.positions[2], [0, -2, 0]);
            checkLengths(far, [0, 2]);
            expect(IK[method]([root, root], elbow).error).to.equal(1);
            const near = IK[method]([root, elbow, [4, 0, 0]], root);
            expect(near.error).to.equal(2);
            checkLengths(near, [1, 3]);
            expect(IK[method]([root, elbow, end], root, { maxIterations: 0 }).iterations).to.equal(0);
            expect(() => IK[method]([], root)).to.throw(RangeError);
            expect(() => IK[method]([root, end], root, { maxIterations: Infinity })).to.throw(RangeError);
        });
    }

    it('clamps accumulated CCD hinge angles, extracts twist and ignores quaternion sign', () => {
        const limit = { axis: Vector3.unitZ, minAngle: -Math.PI / 4, maxAngle: Math.PI / 4 };
        const r = IK.ccd([root, elbow], [0, 1, 0], { constraints: [limit], maxIterations: 16 });
        expect(r.reached).to.equal(false);
        close(r.positions[1], [Math.SQRT1_2, Math.SQRT1_2, 0]);
        const q = Quaternion.createFromAxisAngle(Vector3.unitZ, Math.PI / 2);
        close(Vector3.transform(Vector3.unitX, IK.constrainRotation(Quaternion.negate(q), limit)), r.positions[1]);
        close(IK.constrainRotation(Quaternion.createFromAxisAngle(Vector3.unitX, 1), limit), Quaternion.identity);
        expect(() => IK.constrainRotation(q, { axis: root })).to.throw(RangeError);
    });
});
