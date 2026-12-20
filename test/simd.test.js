import { expect } from 'chai';
import { ComputeContext, Matrix, Vector2, Vector2Buffer, Vector3, Vector3Buffer, Vector4, Vector4Buffer } from '../dist/index.js';

describe('Wasm SIMD transforms', () => {
    const matrix = new Matrix(2, -3, 5, 7, 11, 13, -17, 19, 23, 29, 31, -37, -41, 43, 47, 53);

    before(async () => {
        await ComputeContext.initialize({ backend: 'simd' });
        expect(ComputeContext.backend).to.equal('simd');
    });

    after(async () => {
        await ComputeContext.initialize({ backend: 'js' });
    });

    for (const [width, Vector, BufferType] of [[2, Vector2, Vector2Buffer], [3, Vector3, Vector3Buffer], [4, Vector4, Vector4Buffer]]) {
        for (const precision of ['float32', 'float64']) {
            it(`transforms ${precision} Vector${width} SoA in place, including unaligned lanes and a tail`, () => {
                const count = 7, stride = 9;
                const data = ComputeContext.allocate(2 + stride * width, precision).fill(-111);
                const view = new BufferType(data.subarray(1), { layout: 'soa', offset: 1, count, stride });
                const expected = data.slice();
                for (let i = 0; i < count; ++i) {
                    const values = [i - 2, 7 - i, -3 * i, i / 2].slice(0, width);
                    const transformed = Vector.transform(new Vector(...values), matrix);
                    for (let j = 0; j < width; ++j) {
                        data[2 + i + stride * j] = values[j];
                        expected[2 + i + stride * j] = transformed['xyzw'[j]];
                    }
                }
                Vector.transformBatch(view, matrix, view);
                expect(data).to.deep.equal(expected);
            });
        }
    }

    it('retains earlier allocations and copies strided records across blocks in both directions', () => {
        const count = 16387;
        const data = ComputeContext.allocate(count * 3, 'float64');
        data[0] = 123;
        const other = ComputeContext.allocate(count * 3, 'float64');
        expect(data[0]).to.equal(123);
        const a = new Vector3Buffer(data, { layout: 'soa' });
        const b = new Vector3Buffer(other, { layout: 'soa' });
        const interleaved = new Float64Array(5 * count).fill(-1);
        const external = new Vector3Buffer(interleaved, { offset: 1, stride: 5, count });
        for (let i = 0; i < count; ++i) interleaved[5 * i + 1] = i + 0.125;
        const expected = interleaved.slice();
        for (let i = 0; i < count; ++i) expected[5 * i + 1] += 3;
        Vector3.transformBatch(external, Matrix.identity, a);
        Vector3.transformBatch(a, Matrix.createTranslation(3, 0, 0), b);
        interleaved.fill(-1);
        Vector3.transformBatch(b, Matrix.identity, external);
        expect(interleaved).to.deep.equal(expected);
    });

    it('uses float32 intermediate rounding for both the SIMD loop and its scalar tail', () => {
        const m = new Matrix(1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, -(2 ** 24), 0, 0, 1);
        const data = new Float32Array(10);
        for (let i = 0; i < 10; i += 2) data.set([2 ** 24, 1], i);
        Vector2.transformBatch(data, m, data);
        expect(Array.from(data)).to.deep.equal([0, 1, 0, 1, 0, 1, 0, 1, 0, 1]);
    });

    it('isolates scratch storage from views rebuilt at byte zero of an allocation buffer', () => {
        const allocation = ComputeContext.allocate(30, 'float32');
        const data = new Float32Array(allocation.buffer, 0, 30).fill(1);
        const target = new Vector3Buffer(allocation, { layout: 'soa' });
        Vector3.transformBatch(data, Matrix.createTranslation(1, 2, 3), target);
        expect(Array.from(data)).to.deep.equal(Array(30).fill(1));
        expect(Array.from(allocation)).to.deep.equal([2, 3, 4].flatMap(v => Array(10).fill(v)));
    });
});
