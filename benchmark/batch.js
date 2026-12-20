import { ComputeContext, List, Matrix, Vector3, Vector3Buffer } from '../dist/index.js';

// 可在 Node 中运行，也可在支持 WebGPU 的浏览器中导入本模块。计时包含
// 调度开销，但不包含首次编译、缓冲区分配和数据准备。
const matrix = Matrix.createFromYawPitchRoll(0.41, -0.637, 1.332);
matrix.m41 = 0.15;
matrix.m42 = -1.34;
matrix.m43 = 2.87;

/**
 * 测量单次操作的耗时，返回预热后样本的中位数。
 * @param run 每次待执行的同步或异步操作。
 * @param repeats 每轮重复执行次数。
 * @param asynchronous 是否逐次等待异步操作完成（默认 `false`）。
 * @returns 解析为每次操作的中位耗时（微秒，保留三位小数）的 Promise。
 */
async function measure(run, repeats, asynchronous = false) {
    const samples = [];
    for (let trial = 0; trial < 12; trial++) {
        const start = performance.now();
        if (asynchronous) {
            for (let i = 0; i < repeats; i++) await run();
        } else {
            for (let i = 0; i < repeats; i++) run();
        }
        if (trial >= 3) samples.push((performance.now() - start) * 1000 / repeats);
    }
    return +samples.sort((a, b) => a - b)[4].toFixed(3);
}

const results = [];
for (const count of [16, 1024, 65536, 524288]) {
    const src = new Float32Array(count * 3);
    const dst = new Float32Array(src.length);
    for (let i = 0; i < count; i++) {
        src[3 * i] = Math.sin(i);
        src[3 * i + 1] = i / count;
        src[3 * i + 2] = Math.cos(i);
    }
    const row = { count };
    const repeats = Math.ceil(262144 / count);
    if (count <= 1024) {
        const points = new List(Vector3, Array.from({ length: count }, (_, i) =>
            new Vector3(src[i * 3], src[i * 3 + 1], src[i * 3 + 2])));
        const out = new List(Vector3, count);
        row.list = await measure(() => Vector3.transform(points, matrix, out), Math.ceil(1024 / count));
    }
    row.jsAoS = await measure(() => Vector3.transformBatch(src, matrix, dst), repeats);
    const expected = dst.slice();
    /**
     * 校验结果读取器返回的每个分量是否与参考结果一致。
     * @param at 按扁平索引读取待校验结果数组的函数。
     */
    function verify(at) {
        for (let i = 0; i < expected.length; i++) {
            if (!(Math.abs(at(i) - expected[i]) < 2e-6)) throw new Error(`索引 ${i} 处的计算结果不匹配。`);
        }
    }
    if (await ComputeContext.initialize({ backend: 'simd' }) === 'simd') {
        row.simdAoS = await measure(() => Vector3.transformBatch(src, matrix, dst), repeats);
        verify(i => dst[i]);
        const a = new Vector3Buffer(ComputeContext.allocate(src.length), { layout: 'soa' });
        const b = new Vector3Buffer(ComputeContext.allocate(dst.length), { layout: 'soa' });
        for (let i = 0; i < count; i++) for (let j = 0; j < 3; j++) a.set(i, j, src[i * 3 + j]);
        row.simdSoA = await measure(() => Vector3.transformBatch(a, matrix, b), repeats);
        verify(i => b.get(Math.floor(i / 3), i % 3));
        ComputeContext.dispose();
        row.jsSoA = await measure(() => Vector3.transformBatch(a, matrix, b), repeats);
        verify(i => b.get(Math.floor(i / 3), i % 3));
    }
    if (globalThis.navigator?.gpu && await ComputeContext.initialize({ backend: 'webgpu', simd: false }) === 'webgpu') {
        row.gpuRoundTrip = await measure(() => Vector3.transformBatchAsync(src, matrix, dst), 1, true);
        verify(i => dst[i]);
        const { device, transform } = ComputeContext.gpu;
        const usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
        const a = device.createBuffer({ size: src.byteLength, usage });
        const b = device.createBuffer({ size: dst.byteLength, usage });
        device.queue.writeBuffer(a, 0, src);
        const submissions = 16;
        const elapsed = await measure(async () => {
            for (let i = 0; i < submissions; i++) transform(a, matrix, b, count);
            await device.queue.onSubmittedWorkDone();
        }, 1, true);
        row.gpuResident = +(elapsed / submissions).toFixed(3);
        a.destroy();
        b.destroy();
    }
    ComputeContext.dispose();
    results.push(row);
}
console.log('Vector3 批量变换的中位耗时（微秒；常驻 GPU 每次队列栅栏提交 16 次）');
console.table(results);
