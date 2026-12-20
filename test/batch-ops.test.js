import { expect } from 'chai';
import { Batch, Vector2Buffer, Vector3Buffer, Vector4Buffer, QuaternionBuffer, MatrixBuffer,
    Vector2, Vector3, Vector4, Quaternion, Matrix, BoundingBox, List } from '../dist/index.js';

/**
 * 将二维数值矩阵按行、列写入批缓冲区的对应记录。
 * @param buffer 支持 `set(row, column, value)` 的目标批缓冲区。
 * @param rows 二维数值数组，`rows[i][j]` 写入第 i 条记录的第 j 个分量。
 * @returns 传入的同一缓冲区，便于链式调用。
 */
function fill(buffer, rows) {
    rows.forEach((row, i) => row.forEach((value, j) => buffer.set(i, j, value)));
    return buffer;
}

/**
 * 从批缓冲区读出二维记录矩阵，行数为记录数量、列数为分量宽度。
 * @param buffer 待读取的批缓冲区。
 * @returns 按记录索引与分量索引排列的二维数组。
 */
function read(buffer) {
    return Array.from({ length: buffer.count }, (_, i) => Array.from({ length: buffer.width }, (_, j) => buffer.get(i, j)));
}

describe('Batch operations', () => {
    for (const [precision, ArrayType] of [['float32', Float32Array], ['float64', Float64Array]]) {
        /**
         * 按当前测试精度将数值序列舍入为对应类型的数组。
         * @param values 待舍入的数值序列。
         * @returns 使用当前精度类型数组构造的舍入结果。
         */
        const round = values => Array.from(new ArrayType(values));
        const aos = { precision, offset: 1, stride: 7 };
        const soa = { precision, layout: 'soa', offset: 2, stride: 5 };

        for (const [width, BufferType, Vector] of [[2, Vector2Buffer, Vector2], [3, Vector3Buffer, Vector3], [4, Vector4Buffer, Vector4]]) {
            it(`matches Vector${width} in mixed padded layouts (${precision})`, () => {
                const a = fill(new BufferType(3, aos), [[1.1, -2, 3, -4], [5, 6, 7, 8], [0, 0, 0, 0]].map(v => v.slice(0, width)));
                const b = fill(new BufferType(3, soa), [[3, 0.2, 5, 7], [7, -8, 9, 10], [1, 2, 3, 4]].map(v => v.slice(0, width)));
                const av = read(a).map(v => new Vector(...v)), bv = read(b).map(v => new Vector(...v));
                const dots = new ArrayType(3);
                expect(Batch.dot(a, b, dots)).to.equal(dots);
                expect([...dots]).to.deep.equal(round(av.map((v, i) => Vector.dot(v, bv[i]))));
                expect(Batch.add(a, b, b)).to.equal(b);
                expect(read(b)).to.deep.equal(av.map((v, i) => round(Vector.add(v, bv[i]))));
                expect(Batch.normalize(a, a)).to.equal(a);
                expect(read(a)).to.deep.equal(av.map(v => round(Vector.normalize(v))));
                expect(a.data[0]).to.equal(0);
                expect(b.data[b.offset + 3]).to.equal(0);
            });
        }

        it(`preserves both operands for in-place cross, rotation and quaternion multiplication (${precision})`, () => {
            const a = fill(new Vector3Buffer(2, soa), [[2, 3, -5], [1, 0, 0]]);
            const b = fill(new Vector3Buffer(2, aos), [[7, -4, 6], [0, 1, 0]]);
            const q = fill(new QuaternionBuffer(2, aos), [[2, 3, 1, -1], [0, 0, Math.SQRT1_2, Math.SQRT1_2]]);
            const other = fill(new QuaternionBuffer(2, soa), [[4, 1, 3, 2], [1, 0, 0, 0]]);
            const av = read(a).map(v => new Vector3(...v)), bv = read(b).map(v => new Vector3(...v));
            const qv = read(q).map(v => new Quaternion(...v)), ov = read(other).map(v => new Quaternion(...v));
            expect(read(Batch.cross(a, b, b))).to.deep.equal(av.map((v, i) => round(Vector3.cross(v, bv[i]))));
            expect(read(Batch.rotate(a, q, a))).to.deep.equal(av.map((v, i) => round(Vector3.transform(v, qv[i]))));
            expect(read(Batch.multiplyQuaternions(q, other, other))).to.deep.equal(qv.map((v, i) => round(Quaternion.multiply(v, ov[i]))));
        });

        it(`multiplies noncommuting matrices in place and supports squaring (${precision})`, () => {
            const rows = Array.from({ length: 2 }, (_, i) => Array.from({ length: 16 }, (_, j) => i + 2 * j - 7));
            const a = fill(new MatrixBuffer(2, { ...aos, stride: 18 }), rows);
            const b = fill(new MatrixBuffer(2, soa), rows.map(row => row.slice().reverse()));
            const av = read(a).map(v => new Matrix(...v)), bv = read(b).map(v => new Matrix(...v));
            expect(read(Batch.multiplyMatrices(a, b, b))).to.deep.equal(av.map((v, i) => [...Matrix.multiply(v, bv[i])]));
            expect(read(Batch.multiplyMatrices(a, a, a))).to.deep.equal(av.map(v => [...Matrix.multiply(v, v)]));
        });
    }

    it('does not round Float64 matrix components through a scalar Float32 matrix', () => {
        const a = new MatrixBuffer(new Float64Array([...Matrix.identity]));
        a.set(0, 0, 1 + 2 ** -40);
        expect(Batch.multiplyMatrices(a, a, a).get(0, 0)).to.equal(1 + 2 ** -39);
    });

    it('protects unread records in shifted views and overlapping scalar output', () => {
        const data = new Float32Array([1, 2, 3, 4, 5, 6, 7, 8]);
        const a = new Vector2Buffer(data.subarray(0, 6));
        const b = new Vector2Buffer(data.subarray(2));
        const out = new Vector2Buffer(data, { offset: 1, count: 3 });
        Batch.add(a, b, out);
        expect([...data]).to.deep.equal([1, 4, 6, 8, 10, 12, 14, 8]);
        expect([...Batch.dot(out, out, data.subarray(4, 7))]).to.deep.equal([52, 164, 340]);
    });

    it('reduces strided points, handles large coordinates and rejects empty point sets', () => {
        const points = fill(new Vector3Buffer(3, { precision: 'float64', layout: 'soa', offset: 1, stride: 6 }),
            [[10, 15, 3], [-2, 6, 8], [7, 8, -4]]);
        const expected = BoundingBox.createFromPoints(new List(Vector3, read(points).map(v => new Vector3(...v))));
        const box = Batch.boundingBox(points);
        expect(box).to.be.instanceOf(BoundingBox);
        expect([...box.min]).to.deep.equal([...expected.min]);
        expect([...box.max]).to.deep.equal([...expected.max]);
        const single = new Vector3Buffer(new Float64Array([1e30, 0, -1e30]));
        expect([...Batch.boundingBox(single).min]).to.deep.equal([...single.data]);
        expect([...Batch.boundingBox(single).max]).to.deep.equal([...single.data]);
        expect(() => Batch.boundingBox(new Vector3Buffer(0))).to.throw(RangeError);
    });

    it('includes touching boxes, excludes disjoint axes and permits an overlapping byte mask', () => {
        const a = new Vector3Buffer(5);
        const b = fill(new Vector3Buffer(5, { layout: 'soa', stride: 7 }), Array(5).fill([1, 1, 1]));
        const c = fill(new Vector3Buffer(5, { offset: 1, stride: 4 }),
            [[0, 0, 0], [1, 1, 1], [2, 0, 0], [0, 2, 0], [0, 0, 2]]);
        const d = fill(new Vector3Buffer(5, { layout: 'soa' }), Array(5).fill([3, 3, 3]));
        const mask = new Uint8Array(c.data.buffer, (c.offset + c.stride) * 4, 5);
        expect(Batch.intersectsBoxes(a, b, c, d, mask)).to.equal(mask);
        expect([...mask]).to.deep.equal([1, 1, 0, 0, 0]);
    });

    it('checks kinds, dimensions, precision and counts before writing, including empty inputs', () => {
        const v = new Vector3Buffer(2), f64 = new Vector3Buffer(2, { precision: 'float64' });
        const v4 = new Vector4Buffer(2), q = new QuaternionBuffer(2);
        v.data.fill(99);
        expect(() => Batch.add(v, v4, v)).to.throw(TypeError);
        expect(() => Batch.normalize(q, v4)).to.throw(TypeError);
        expect(() => Batch.cross(v, new Vector3Buffer(1), v)).to.throw(RangeError);
        expect(() => Batch.rotate(v, v4, v)).to.throw(TypeError);
        expect(() => Batch.multiplyQuaternions(q, q, v4)).to.throw(TypeError);
        expect(() => Batch.add(v, f64, v)).to.throw(TypeError);
        expect(() => Batch.dot(v, v, new Float64Array(2))).to.throw(TypeError);
        expect(() => Batch.dot(v, v, new Float32Array(1))).to.throw(RangeError);
        expect(() => Batch.intersectsBoxes(v, v, v, v, new Uint8Array(3))).to.throw(RangeError);
        expect([...v.data]).to.deep.equal(Array(6).fill(99));
        const empty = new Vector3Buffer(0, { layout: 'soa' });
        expect(Batch.add(empty, empty, empty)).to.equal(empty);
        expect(Batch.dot(empty, empty, new Float32Array(0))).to.have.length(0);
    });
});
