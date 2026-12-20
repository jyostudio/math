import { expect } from 'chai';
import { BoundingBox, BoundingFrustum, BoundingSphere, ContainmentType, Curve, CurveKey,
    CurveLoopType, List, Matrix, Plane, PlaneIntersectionType, Quaternion, Vector3 } from '../dist/index.js';

describe('Scalar geometry', () => {
    it('multiplies dense matrices with either or both operands as output', () => {
        const a = Array.from({ length: 16 }, (_, i) => Math.fround((i - 4) / 3));
        const b = Array.from({ length: 16 }, (_, i) => Math.fround((7 - i * i) / 11));
        /**
         * 以单精度浮点按行主序计算左侧 4×4 矩阵 `a` 与右操作数的乘积。
         * @param right 右操作数的 16 个分量数组。
         * @returns 逐项以 Math.fround 舍入的 16 个乘积分量。
         */
        const product = right => a.map((_, i) => {
            const row = i - i % 4, col = i % 4;
            let sum = 0;
            for (let k = 0; k < 4; k++) sum += a[row + k] * right[k * 4 + col];
            return Math.fround(sum);
        });

        for (const side of ['left', 'right', 'both']) {
            const left = new Matrix(...a), right = side === 'both' ? left : new Matrix(...b);
            const output = side === 'right' ? right : left;
            const expected = product(side === 'both' ? a : b);
            expect([...Matrix.multiply(left, right)]).to.deep.equal(expected);
            expect(Matrix.multiply(left, right, output)).to.be.undefined;
            expect([...output]).to.deep.equal(expected);
        }
    });

    it('transposes in place without losing either triangle', () => {
        const elements = Array.from({ length: 16 }, (_, i) => i + 1);
        const matrix = new Matrix(...elements);
        Matrix.transpose(matrix, matrix);
        expect([...matrix]).to.deep.equal([1, 5, 9, 13, 2, 6, 10, 14, 3, 7, 11, 15, 4, 8, 12, 16]);
        Matrix.transpose(matrix, matrix);
        expect([...matrix]).to.deep.equal(elements);
    });

    it('decomposes scale and translation into an existing rotation output', () => {
        const matrix = Matrix.createScale(2, 3, 4);
        matrix.translation = new Vector3(7, 8, 9);
        const scale = new Vector3(), rotation = new Quaternion(2, 3, 4, 5), translation = new Vector3();
        expect(matrix.decompose(scale, rotation, translation)).to.be.true;
        expect([...scale]).to.deep.equal([2, 3, 4]);
        expect([...translation]).to.deep.equal([7, 8, 9]);
        expect(rotation.equals(Quaternion.identity)).to.be.true;
    });

    for (const op of ['multiply', 'divide', 'concatenate', 'lerp', 'slerp']) {
        it(`allows either quaternion to hold the ${op} result`, () => {
            const args = op === 'lerp' || op === 'slerp' ? [0.375] : [];
            for (const side of [0, 1]) {
                const a = Quaternion.createFromYawPitchRoll(0.6, 0.2, -0.5);
                const b = Quaternion.negate(Quaternion.createFromYawPitchRoll(-0.2, 0.7, 0.1));
                const expected = Quaternion[op](a, b, ...args);
                const output = [a, b][side];
                expect(Quaternion[op](a, b, ...args, output)).to.be.undefined;
                expect(output.toJSON()).to.deep.equal(expected.toJSON());
            }
        });
    }

    it('keeps each corner on its three planes after the frustum matrix changes', () => {
        const frustum = new BoundingFrustum(Matrix.identity);
        const view = Matrix.createLookAt(new Vector3(3, 7, -2), Vector3.zero, Vector3.up);
        frustum.matrix = Matrix.multiply(view, Matrix.createPerspectiveFieldOfView(0.9, 1.5, 0.5, 20));
        const corners = frustum.getCorners();
        for (let i = 0; i < 8; i++) {
            const planes = [i < 4 ? frustum.near : frustum.far,
                [0, 3].includes(i % 4) ? frustum.left : frustum.right,
                i % 4 < 2 ? frustum.top : frustum.bottom];
            for (const plane of planes) {
                expect(Vector3.dot(plane.normal, corners[i]) + plane.d).to.be.closeTo(0, 1e-12);
            }
        }
        frustum.matrix = Matrix.identity;
        expect(frustum.intersects(new Plane(1, 0, 0, 0))).to.equal(PlaneIntersectionType.intersecting);
        expect(frustum.intersects(new Plane(1, 0, 0, 2))).to.equal(PlaneIntersectionType.front);
    });

    it('preserves sphere expansion order and the X fallback when Y and Z tie', () => {
        const points = new List(Vector3, [new Vector3(2, -3, 4), new Vector3(2, 5, -4), new Vector3(2, 0, 0)]);
        const sphere = BoundingSphere.createFromPoints(points);
        expect(sphere.center.x).to.equal(2);
        expect(sphere.center.y).to.be.closeTo(0.83149569421564, 1e-14);
        expect(sphere.center.z).to.be.closeTo(-0.15214987158366777, 1e-14);
        expect(sphere.radius).to.be.closeTo(5.672951503238533, 1e-14);
        expect([...points[0]]).to.deep.equal([2, -3, 4]);
    });

    it('merges into either input and preserves a containing sphere’s center reference', () => {
        for (const side of [0, 1]) {
            const a = new BoundingSphere(Vector3.zero, 2), b = new BoundingSphere(new Vector3(6, 8, 0), 4);
            const output = [a, b][side];
            expect(BoundingSphere.createMerged(a, b, output)).to.be.undefined;
            expect(output.center.x).to.be.closeTo(3.6, 1e-14);
            expect(output.center.y).to.be.closeTo(4.8, 1e-14);
            expect(output.radius).to.equal(8);
        }
        const outer = new BoundingSphere(Vector3.one, 10), inner = new BoundingSphere(Vector3.zero, 1);
        expect(BoundingSphere.createMerged(outer, inner).center).to.equal(outer.center);
        BoundingSphere.createMerged(inner, outer, inner);
        expect(inner.center).to.equal(outer.center);
        expect(inner.radius).to.equal(10);
    });

    it('distinguishes an inscribed box, external tangency and a missed corner', () => {
        const sphere = new BoundingSphere(new Vector3(1, 2, 3), 5);
        /**
         * 构造由最小/最大角点指定的包围盒，并查询其相对固定包围球的包含关系。
         * @param min 包围盒最小角点的三分量数组。
         * @param max 包围盒最大角点的三分量数组。
         * @returns 该包围盒相对球的 ContainmentType 分类结果。
         */
        const classify = (min, max) => sphere.contains(new BoundingBox(new Vector3(...min), new Vector3(...max)));
        expect(classify([-2, -2, 3], [4, 6, 3])).to.equal(ContainmentType.contains);
        expect(classify([4, 6, 3], [9, 9, 9])).to.equal(ContainmentType.intersects);
        expect(classify([4, 6, 4], [9, 9, 9])).to.equal(ContainmentType.disjoint);
    });

    it('reads replaced and duplicate keys in list order without looking past a match', () => {
        const curve = new Curve();
        curve.keys.addRange([0, 1, 2, 3, 4, 5].map(x => new CurveKey(x, x)));
        expect(curve.evaluate(3)).to.equal(3);
        curve.keys[1] = new CurveKey(4, 40);
        expect(curve.evaluate(3)).to.equal(33.75);
        curve.keys.set(2, null);
        expect(curve.evaluate(4)).to.equal(40);
        expect(() => curve.evaluate(4.5)).to.throw(TypeError);
    });

    it('maps pre/post cycles on a nonzero interval, including negative exact multiples', () => {
        const curve = new Curve();
        curve.keys.addRange([new CurveKey(2, 1, 3, 4), new CurveKey(5, 13, 2, 5)]);
        curve.preLoop = curve.postLoop = CurveLoopType.cycleOffset;
        expect(curve.evaluate(-1)).to.equal(-11);
        expect(curve.evaluate(8)).to.equal(25);
        curve.preLoop = curve.postLoop = CurveLoopType.oscillate;
        expect(curve.evaluate(0)).to.equal(curve.evaluate(4));
        expect(curve.evaluate(6)).to.equal(curve.evaluate(4));
        expect(curve.evaluate(9)).to.equal(curve.evaluate(3));
    });
});
