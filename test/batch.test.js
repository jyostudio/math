import { expect } from 'chai';
import { Batch, ComputeContext, List, Matrix, MatrixBuffer, Quaternion, QuaternionBuffer,
    Vector2, Vector2Buffer, Vector3, Vector3Buffer, Vector4, Vector4Buffer } from '../dist/index.js';

const vectors = [[2, Vector2, Vector2Buffer], [3, Vector3, Vector3Buffer], [4, Vector4, Vector4Buffer]];
const matrix = new Matrix(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16);

describe('Batch dispatch', () => {
    afterEach(() => ComputeContext.dispose());

    for (const [width, Vector, BufferType] of vectors) {
        it(`preserves overlapping ${width}D typed-array inputs and strided output padding`, async () => {
            const data = Float64Array.from({ length: 4 * width }, (_, i) => i + 0.125);
            const src = data.subarray(0, 3 * width), dst = data.subarray(width);
            const expected = [];
            for (let i = 0; i < src.length; i += width) {
                expected.push(...Vector.transform(new Vector(...src.subarray(i, i + width)), matrix));
            }
            expect(Vector.transformBatch(src, matrix, dst)).to.equal(dst);
            expect([...dst]).to.deep.equal(expected);
            const padded = new BufferType(3, { precision: 'float64', stride: 7, layout: 'soa', offset: 2 });
            padded.data.fill(-1);
            expect(await Vector.transformBatchAsync(dst, Matrix.identity, padded)).to.equal(padded);
            expect(padded.data[1]).to.equal(-1);
            for (let i = 0; i < expected.length; i++) expect(padded.get(Math.floor(i / width), i % width)).to.equal(dst[i]);
            const output = new BufferType(3, { precision: 'float64' });
            expect(Vector.transform(padded, Matrix.identity, output)).to.equal(undefined);
            expect([...output.data]).to.deep.equal(expected);
        });

        it(`preserves list ranges and scalar ${width}D transforms for both signatures`, () => {
            for (const transform of [matrix, Quaternion.createFromYawPitchRoll(.4, -.1, .7)]) {
                const points = new List(Vector, [new Vector(1), new Vector(2), new Vector(3)]);
                const expected = Array.from(points, v => Vector.transform(v, transform));
                Vector.transform(points, 0, transform, points, 1, 2);
                expect([...points[1]]).to.deep.equal([...expected[0]]);
                expect([...points[2]]).to.deep.equal([...expected[1]]);
                expect(() => Vector.transform(points, -1, transform, points, 0, 2)).to.throw(RangeError);
                const v = new Vector(1);
                Vector.transform(v, transform, v);
                expect([...v]).to.deep.equal([...expected[0]]);
            }
        });
    }

    it('checks counts, dimensions, precision, strides and bounds', () => {
        expect(() => new Vector3Buffer(new Float32Array(4))).to.throw(RangeError);
        expect(() => new Vector3Buffer(2, { stride: 2 })).to.throw(RangeError);
        expect(() => new Vector3Buffer(4, { layout: 'soa', stride: 2 })).to.throw(RangeError);
        expect(() => new Vector2Buffer(new Float32Array(6), { count: 2, offset: 3 })).to.throw(RangeError);
        expect(() => new Vector2Buffer(1).get(1, 0)).to.throw(RangeError);
        expect(() => new Vector2Buffer(1).set(0, 2, 4)).to.throw(RangeError);
        const points = new Vector3Buffer(1);
        expect(() => Vector3.transformBatch(points, matrix, new Vector3Buffer(2))).to.throw(RangeError);
        expect(() => Vector3.transformBatch(points, matrix, new Float64Array(3))).to.throw(TypeError);
        expect(() => Vector3.transformBatch(points, matrix, new Vector4Buffer(1))).to.throw(TypeError);
        expect(Vector3.transformBatch(new Float32Array(), matrix, new Float32Array())).to.have.length(0);
    });

    it('ignores superseded initialization and keeps non-SIMD arrays valid', async () => {
        const pending = ComputeContext.initialize({ backend: 'simd' });
        await ComputeContext.initialize({ backend: 'js', precision: 'float64' });
        await pending;
        expect(ComputeContext.backend).to.equal('js');
        expect(ComputeContext.allocate(3)).to.be.instanceOf(Float64Array);
        expect(await ComputeContext.initialize({ simd: false, webgpu: false })).to.equal('js');
    });

    it('falls back to SIMD when GPU acquisition fails without reducing precision', async () => {
        const unavailable = {
            /** 模拟设备申请缓冲区失败，用于触发 GPU 不可用回退路径。 */
            createBuffer() { throw new Error('设备不可用'); }
        };
        expect(await ComputeContext.initialize({ backend: 'webgpu', device: unavailable })).to.equal('simd');
        const data = new Float64Array([1 + 2 ** -40, 2, 3]);
        await Vector3.transformBatchAsync(data, Matrix.identity, data);
        expect(data[0]).to.equal(1 + 2 ** -40);
    });

    it('selects SIMD only on sufficiently large resident SoA inputs in auto mode', async () => {
        await ComputeContext.initialize({ simdThreshold: 5 });
        const m = new Matrix(1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, -(2 ** 24), 0, 0, 1);
        for (const n of [4, 5]) {
            const v = new Vector2Buffer(ComputeContext.allocate(n * 2), { layout: 'soa' });
            v.data.fill(2 ** 24, 0, n).fill(1, n);
            const external = new Vector2Buffer(v.data.slice(), { layout: 'soa' });
            Vector2.transformBatch(v, m, v);
            Vector2.transformBatch(external, m, external);
            expect(v.get(0, 0)).to.equal(n === 4 ? 1 : 0);
            expect(external.get(0, 0)).to.equal(1);
        }
    });

    for (const precision of ['float32', 'float64']) {
        it(`compares all resident ${precision} arithmetic kernels with JS, including odd counts`, async () => {
            await ComputeContext.initialize({ backend: 'simd', precision });
            const n = 7;
            /**
             * 在 Wasm 内存中创建指定宽度与数量的常驻 SoA 缓冲区，并以正弦序列填充。
             * @param Type 目标缓冲区构造函数（如 Vector3Buffer、MatrixBuffer）。
             * @param width 单条记录的宽度，即列数。
             * @param seed 生成填充值 `Math.sin(i + seed)` 时的种子偏移。
             * @returns 数据已初始化的驻留 SoA 批缓冲区。
             */
            const make = (Type, width, seed) => {
                const buf = new Type(ComputeContext.allocate(n * width), { layout: 'soa' });
                for (let i = 0; i < buf.data.length; i++) buf.data[i] = Math.sin(i + seed);
                return buf;
            };
            /**
             * 复制 SoA 批缓冲区的底层数据并保持相同布局。
             * @param b 待复制的批缓冲区实例。
             * @returns 拥有独立数据副本、同为 SoA 布局的同类型缓冲区。
             */
            const clone = b => new b.constructor(b.data.slice(), { layout: 'soa' });
            /**
             * 按当前精度容差逐分量比较实际数组与期望数组。
             * @param actual 实际输出分量序列。
             * @param expected 参考输出分量序列。
             */
            const compare = (actual, expected) => {
                for (let i = 0; i < expected.length; i++) {
                    expect(actual[i]).to.be.closeTo(expected[i], precision === 'float32' ? 1e-6 : 1e-14);
                }
            };
            for (const [width, , Type] of vectors) {
                const a = make(Type, width, 3), b = make(Type, width, 17);
                const out = ComputeContext.allocate(n);
                compare(Batch.dot(a, b, out), Batch.dot(clone(a), clone(b), out.slice()));
                for (const fn of ['add', ...(width === 3 ? ['cross'] : [])]) {
                    const expected = Batch[fn](clone(a), clone(b), clone(a));
                    compare(Batch[fn](a, b, a).data, expected.data);
                }
                const expected = Batch.normalize(clone(a), clone(a));
                compare(Batch.normalize(a, a).data, expected.data);
            }
            for (const [op, Type, size] of [['multiplyMatrices', MatrixBuffer, 16], ['multiplyQuaternions', QuaternionBuffer, 4]]) {
                const a = make(Type, size, 8), b = make(Type, size, 3);
                const expected = Batch[op](clone(a), clone(b), clone(b));
                compare(Batch[op](a, b, b).data, expected.data);
            }
            const points = make(Vector3Buffer, 3, 5), q = make(QuaternionBuffer, 4, 10);
            const expected = Batch.rotate(clone(points), clone(q), clone(points));
            compare(Batch.rotate(points, q, points).data, expected.data);
        });
    }
});
