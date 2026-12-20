import { expect } from 'chai';
import { ComputeContext, Matrix, Vector3, Vector3Buffer } from '../dist/index.js';

const matrix = new Matrix(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16);

describe('WebGPU', function () {
    this.timeout(15000);
    let device;
    afterEach(async () => {
        await ComputeContext.initialize({ backend: 'js' });
        device?.destroy();
        device = undefined;
    });

    it('falls back to JavaScript when device setup fails and SIMD is disabled', async () => {
        const unavailable = {
            /** 模拟设备申请缓冲区失败，用于验证无 SIMD 时回退到 JavaScript 后端。 */
            createBuffer() { throw new Error('设备不可用'); }
        };
        await ComputeContext.initialize({ backend: 'webgpu', simd: false, device: unavailable });
        expect(ComputeContext.backend).to.equal('js');
        expect(ComputeContext.gpu).to.equal(undefined);
    });

    describe('real adapter', () => {
        beforeEach(async function () {
            const adapter = await globalThis.navigator?.gpu?.requestAdapter();
            if (!adapter) this.skip();
            device = await adapter.requestDevice();
            await ComputeContext.initialize({ backend: 'webgpu', device });
            expect(ComputeContext.backend).to.equal('webgpu');
            expect(ComputeContext.gpu.device).to.equal(device);
        });

        it('reads back concurrent, offset and in-place packed xyz batches', async () => {
            const data = new Float32Array(65 * 3 + 4).fill(-1);
            const view = new Vector3Buffer(data.subarray(1), { count: 65, offset: 1 });
            for (let i = 0; i < 65; i++) data.set([1, 2, 3], 2 + i * 3);
            const small = new Float32Array(3);
            await Promise.all([
                Vector3.transformBatchAsync(view, matrix, view),
                Vector3.transformBatchAsync(new Float32Array([7, 8, 9]), Matrix.identity, small)
            ]);
            expect([...small]).to.deep.equal([7, 8, 9]);
            expect([...data]).to.deep.equal([-1, -1, ...Array(65).fill([51, 58, 65]).flat(), -1, -1]);
            await Vector3.transformBatchAsync(small, matrix, small);
            expect([...small]).to.deep.equal([141, 166, 191]);
        });

        it('chains resident 2D/3D/4D transforms before a caller-controlled readback', async () => {
            for (const [width, expected] of [[2, [24, 28]], [3, [51, 58, 65]], [4, [90, 100, 110, 120]]]) {
                const size = 4 * width;
                const input = device.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
                const output = device.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
                const read = device.createBuffer({ size, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
                try {
                    device.queue.writeBuffer(input, 0, new Float32Array([1, 2, 3, 4].slice(0, width)));
                    const dim = width === 3 ? undefined : width;
                    expect(ComputeContext.gpu.transform(input, Matrix.identity.values, output, 1, dim)).to.equal(undefined);
                    ComputeContext.gpu.transform(output, matrix, output, 1, dim);
                    const encoder = device.createCommandEncoder();
                    encoder.copyBufferToBuffer(output, 0, read, 0, size);
                    device.queue.submit([encoder.finish()]);
                    await read.mapAsync(GPUMapMode.READ);
                    expect([...new Float32Array(read.getMappedRange())]).to.deep.equal(expected);
                } finally {
                    input.destroy();
                    output.destroy();
                    read.destroy();
                }
            }
        });

        it('falls back on device loss and accepts a replacement device', async () => {
            const previous = ComputeContext.gpu;
            device.destroy();
            await device.lost;
            expect(ComputeContext.gpu).to.equal(undefined);
            expect(ComputeContext.backend).to.equal('simd');
            const input = new Float64Array([1, 2, 3]);
            await Vector3.transformBatchAsync(input, matrix, input);
            expect([...input]).to.deep.equal([51, 58, 65]);
            const adapter = await navigator.gpu.requestAdapter();
            device = await adapter.requestDevice();
            await ComputeContext.initialize({ device });
            expect(ComputeContext.gpu).not.to.equal(previous);
            expect(ComputeContext.gpu.device).to.equal(device);
            ComputeContext.dispose();
            // 调用方传入的设备由调用方持有，不会由计算上下文销毁。
            await device.queue.onSubmittedWorkDone();
        });
    });
});
