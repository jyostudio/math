import { expect } from 'chai';
import { Batch, ComputeContext, Matrix, MatrixBuffer, QuaternionBuffer, Vector2Buffer, Vector3, Vector3Buffer, Vector4Buffer } from '../dist/index.js';

/**
 * 逐分量比较实际结果与期望序列：NaN 按 NaN 语义匹配，其余分量按相对容差 2e-5 校验。
 * @param actual 实际计算得到的数值序列。
 * @param expected 期望的数值序列。
 */
function compare(actual, expected) {
    expect(actual.length).to.equal(expected.length);
    expected.forEach((x, i) => {
        if (Number.isNaN(x)) expect(actual[i]).to.be.NaN;
        else expect(actual[i], `component ${i}`).to.be.closeTo(x, 2e-5 * Math.max(1, Math.abs(x)));
    });
}

/**
 * 等待异步调用结束，并断言其以指定类型的错误拒绝。
 * @param promise 预期会拒绝的 Promise。
 * @param type 期望的错误构造函数，例如 TypeError 或 RangeError。
 * @returns 异步校验完成后解析为 undefined 的 Promise。
 */
async function rejects(promise, type) {
    const error = await promise.then(() => undefined, reason => reason);
    expect(error).to.be.instanceOf(type);
}

describe('Batch 异步计算', function () {
    this.timeout(15000);
    let device;
    afterEach(() => {
        ComputeContext.dispose();
        device?.destroy();
        device = undefined;
    });

    it('在上传前检查类型、精度、长度与空输入', async () => {
        const v = new Vector3Buffer(2), q = new QuaternionBuffer(2);
        await rejects(Batch.addAsync(v, new Vector2Buffer(2), v), TypeError);
        await rejects(Batch.dotAsync(v, v, new Float64Array(2)), TypeError);
        await rejects(Batch.dotAsync(v, v, new Float32Array(1)), RangeError);
        await rejects(Batch.crossAsync(v, new Vector3Buffer(1), v), RangeError);
        await rejects(Batch.rotateAsync(v, new Vector4Buffer(2), v), TypeError);
        await rejects(Batch.multiplyQuaternionsAsync(q, q, new Vector4Buffer(2)), TypeError);
        await rejects(Batch.multiplyMatricesAsync(q, q, q), TypeError);
        const empty = new Vector3Buffer(0);
        expect(await Batch.normalizeAsync(empty, empty)).to.equal(empty);
    });

    it('SIMD 驻留 SoA 保留 Float64 精度与尾部记录', async () => {
        await ComputeContext.initialize({ backend: 'simd' });
        const data = ComputeContext.allocate(15, 'float64');
        const v = new Vector3Buffer(data, { layout: 'soa' });
        data.fill(1 + 2 ** -40, 0, 5);
        const out = ComputeContext.allocate(5, 'float64');
        expect(await Batch.dotAsync(v, v, out)).to.equal(out);
        expect([...out]).to.deep.equal(Array(5).fill(1 + 2 ** -39));
    });

    for (const backend of ['js', 'webgpu']) {
        describe(backend, () => {
            beforeEach(async function () {
                if (backend === 'webgpu') {
                    const adapter = await globalThis.navigator?.gpu?.requestAdapter();
                    if (!adapter) this.skip();
                    device = await adapter.requestDevice();
                }
                expect(await ComputeContext.initialize({ backend, device, simd: false })).to.equal(backend);
            });

            it('2/3/4 维紧密 AoS：偏移、跨工作组尾部、并发、原地及零向量', async () => {
                for (const Type of [Vector2Buffer, Vector3Buffer, Vector4Buffer]) {
                    const n = 65, a = new Type(n, { offset: 1 }), b = new Type(n);
                    const backing = new Float32Array(n + 2).fill(-1), dots = backing.subarray(1, n + 1);
                    const sum = new Type(n), unit = new Type(n);
                    a.data[0] = -17;
                    for (let i = 0; i < b.data.length; i++) {
                        a.data[i + 1] = i < a.width ? 0 : i % 13 - 6;
                        b.data[i] = i % 7 - 3;
                    }
                    const expected = Batch.normalize(a, new Type(n));
                    const [s, d, u] = await Promise.all([
                        Batch.addAsync(a, b, sum), Batch.dotAsync(a, b, dots), Batch.normalizeAsync(a, unit)
                    ]);
                    expect(s).to.equal(sum);
                    expect(d).to.equal(dots);
                    expect(u).to.equal(unit);
                    compare(sum.data, Batch.add(a, b, new Type(n)).data);
                    compare(dots, Batch.dot(a, b, new Float32Array(n)));
                    compare(unit.data, expected.data);
                    await Batch.normalizeAsync(a, a);
                    compare(a.data.subarray(1), expected.data);
                    expect([a.data[0], backing[0], backing[n + 1]]).to.deep.equal([-17, -1, -1]);
                }
            });

            it('交叠输出、非单位四元数、非交换行主序矩阵与变换共用队列', async () => {
                const data = new Float32Array([-1, 1, 2, 3, 4, 5, 6, -2]);
                const a = new Vector3Buffer(data.subarray(1, 7)), out = new Vector3Buffer(data.subarray(2));
                const b = new Vector3Buffer(new Float32Array([4, 1, 2, -1, -2, -3]));
                const q = new QuaternionBuffer(new Float32Array([1, 2, 3, -1, 0, 0, Math.SQRT1_2, Math.SQRT1_2]));
                const r = new QuaternionBuffer(new Float32Array([0, 1, 0, 0, 0, 1, 2, 3]));
                const m = new MatrixBuffer(Float32Array.from({ length: 32 }, (_, i) => i - 9));
                const t = new MatrixBuffer(Float32Array.from({ length: 32 }, (_, i) => 17 - 2 * i));
                const cross = Batch.cross(a, b, new Vector3Buffer(2));
                const mul = Batch.multiplyMatrices(m, t, new MatrixBuffer(2));
                const temp = new Float32Array([1, 2, 3]);
                await Promise.all([Batch.crossAsync(a, b, out), Batch.multiplyMatricesAsync(m, t, t),
                    Vector3.transformBatchAsync(temp, Matrix.createTranslation(1, 0, -1), temp)]);
                compare(out.data, cross.data);
                compare(t.data, mul.data);
                expect([...temp]).to.deep.equal([2, 2, 2]);
                const rotated = Batch.rotate(out, q, new Vector3Buffer(2));
                const product = Batch.multiplyQuaternions(q, r, new QuaternionBuffer(2));
                await Batch.rotateAsync(out, q, out);
                await Batch.multiplyQuaternionsAsync(q, r, q);
                compare(out.data, rotated.data);
                compare(q.data, product.data);
                const dots = Batch.dot(out, out, new Float32Array(2));
                compare(await Batch.dotAsync(out, out, data.subarray(5, 7)), dots);
            });

            it('带填充和混合布局直接回退，不降精度也不覆盖间隔', async () => {
                const a = new Vector3Buffer(2, { precision: 'float64', layout: 'soa' });
                const b = new Vector3Buffer(2, { precision: 'float64', stride: 4 });
                a.data.fill(2 ** -40);
                b.data.fill(1);
                await Batch.addAsync(a, b, b);
                expect([...b.data]).to.deep.equal(Array.from({ length: 7 }, (_, i) => i === 3 ? 1 : 1 + 2 ** -40));
                const packed = new Vector3Buffer(new Float32Array([1, 2, 3, 4, 5, 6]));
                const padded = new Vector3Buffer(new Float32Array([1, 2, -1, 3, 4, -1, 5, 6]), { layout: 'soa', count: 2, stride: 3 });
                compare(await Batch.dotAsync(packed, padded, new Float32Array(2)), [22, 64]);
                await Batch.addAsync(packed, padded, padded);
                expect([...padded.data]).to.deep.equal([2, 6, -1, 5, 9, -1, 8, 12]);
            });

            it('归一化不会因 f32 平方溢出或下溢而丢失方向', async () => {
                const v = new Vector3Buffer(new Float32Array([1e35, 1e35, 1e35, 0, -1e-32, 0]));
                const c = 1 / Math.sqrt(3);
                compare((await Batch.normalizeAsync(v, v)).data, [c, c, c, 0, -1, 0]);
            });
        });
    }

    it('WebGPU 驻留 xyz 链式计算只回读标量，限制独立输出，释放时未提交的请求回退 CPU', async function () {
        const adapter = await globalThis.navigator?.gpu?.requestAdapter();
        if (!adapter) this.skip();
        device = await adapter.requestDevice();
        await ComputeContext.initialize({ backend: 'webgpu', device, simd: false });
        const gpu = ComputeContext.gpu;
        const usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC;
        const a = device.createBuffer({ size: 24, usage });
        const b = device.createBuffer({ size: 24, usage });
        const out = device.createBuffer({ size: 8, usage });
        const read = device.createBuffer({ size: 8, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
        try {
            device.queue.writeBuffer(a, 0, new Float32Array([3, 4, 0, 1, 2, 2]));
            expect(() => gpu.normalize(a, a, 2)).to.throw(TypeError);
            expect(() => gpu.rotate(a, b, out, 2)).to.throw(RangeError);
            expect(() => gpu.dot(a, b, out, 2, 1)).to.throw(RangeError);
            expect(() => gpu.dot(a, read, out, 2)).to.throw(TypeError);
            gpu.normalize(a, b, 2);
            gpu.dot(b, a, out, 2);
            const encoder = device.createCommandEncoder();
            encoder.copyBufferToBuffer(out, 0, read, 0, 8);
            device.queue.submit([encoder.finish()]);
            await read.mapAsync(GPUMapMode.READ);
            compare(new Float32Array(read.getMappedRange()), [5, 3]);

            const v = new Vector3Buffer(new Float32Array([3, 4, 0]));
            const pending = Batch.normalizeAsync(v, v);
            ComputeContext.dispose();
            expect(() => gpu.dot(a, b, out, 2)).to.throw(/disposed/);
            compare((await pending).data, [0.6, 0.8, 0]);
            await device.queue.onSubmittedWorkDone();
        } finally {
            for (const buffer of [a, b, out, read]) buffer.destroy();
        }
    });
});
