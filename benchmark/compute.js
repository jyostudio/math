import { ComputeContext, Matrix, Vector3, Quaternion, Viewport, EyeView, depthToPointCloud, depthToPointCloudAsync } from '@jyostudio/math';

// 单帧计时含 API 及调度开销，排除初始化、预热和输出分配。常驻 GPU 每帧都等待队列栅栏。
const frames = [[320, 240], [640, 480], [1280, 720]].map(([width, height]) => {
    const eye = new EyeView('none', { position: Vector3.zero, orientation: Quaternion.identity },
        Matrix.createPerspectiveFieldOfView(1, width / height, .1, 20), new Viewport(0, 0, width, height));
    const n = width * height;
    const map = { width, height, kind: 'axial', data: Uint16Array.from({length:n}, (_,i) => i % 8191), rawValueToMeters: .001 };
    return { eye, map, out: new Float32Array(n * 3), ref: depthToPointCloud(eye, map), row: { width, height } };
});

/**
 * 校验点云输出与参考结果，返回通过容差检查的最大绝对误差。
 * @param out 待校验的点云输出分量数组。
 * @param ref 参考点云分量数组。
 * @returns 所有分量均通过校验后的最大绝对误差。
 */
function check({ out, ref }) {
    let error = 0;
    for (let i = 0; i < ref.length; i++) {
        if (Number.isNaN(ref[i]) && Number.isNaN(out[i])) continue;
        const delta = Math.abs(out[i] - ref[i]);
        if (!(delta < 5e-6)) throw new Error(`点云分量 ${i} 不匹配：实际值 ${out[i]}，参考值 ${ref[i]}。`);
        error = Math.max(error, delta);
    }
    return error;
}

/**
 * 多次执行异步操作并返回预热后样本的中位耗时。
 * @param run 每次待执行的异步操作函数。
 * @returns 解析为中位耗时（毫秒，保留三位小数）的 Promise。
 */
async function median(run) {
    const samples = [];
    for (let i = 0; i < 14; i++) {
        const start = performance.now();
        await run();
        if (i >= 5) samples.push(performance.now() - start);
    }
    return +samples.sort((a,b) => a - b)[4].toFixed(3);
}

try {
    ComputeContext.profiler.enable();
    for (const backend of ['js', 'simd', 'webgpu']) {
        const result = await ComputeContext.initialize({ backend, simd: backend === 'simd', memory: { gpu: 96 * 1024 ** 2 } });
        if (result !== backend) continue;
        for (const frame of frames) {
            const { eye, map, out, row } = frame;
            ComputeContext.profiler.reset();
            const run = backend === 'webgpu' ? depthToPointCloudAsync : depthToPointCloud;
            row[backend === 'webgpu' ? 'webgpuRoundTrip' : backend] = await median(() => run(eye, map, out));
            row.error = Math.max(row.error ?? 0, check(frame));
            const stats = ComputeContext.profiler.getStats();
            if (!stats.some(s => s.calls === 14 && s.backend === backend && s.operation === 'depthToPointCloud')) {
                throw new Error('发生了预期之外的降级回退：' + JSON.stringify(stats));
            }
            if (backend !== 'webgpu') continue;
            const gpu = ComputeContext.gpu;
            const input = gpu.acquireBuffer(map.data.byteLength);
            const output = gpu.acquireBuffer(out.byteLength);
            const resident = { ...map, data: input, format: 'uint16' };
            gpu.device.queue.writeBuffer(input, 0, map.data);
            try {
                row.gpuResident = await median(() => {
                    gpu.xr.depthToPointCloud(eye, resident, output);
                    return gpu.device.queue.onSubmittedWorkDone();
                });
                const read = gpu.acquireBuffer(out.byteLength, 9);
                const commands = gpu.createCommandBatch();
                commands.copyBuffer(output, read, out.byteLength);
                commands.submit();
                await read.mapAsync(1);
                out.set(new Float32Array(read.getMappedRange()));
                read.unmap();
                gpu.releaseBuffer(read);
                check(frame);
            } finally {
                gpu.releaseBuffer(input);
                gpu.releaseBuffer(output);
            }
        }
        if (backend === 'webgpu') {
            ComputeContext.profiler.reset();
            const rounds = 60;
            for (let i = 0; i < rounds; i++) {
                const frame = frames[i % frames.length];
                await depthToPointCloudAsync(frame.eye, frame.map, frame.out);
                check(frame);
            }
            const stats = ComputeContext.profiler.getStats();
            if (!stats.some(s => s.backend === 'webgpu' && s.calls === rounds && !s.fallbackCount)) {
                throw new Error('发生了预期之外的降级回退：' + JSON.stringify(stats));
            }
            console.log('GPU 多分辨率遍历轮数：', rounds, '缓冲池字节数：', ComputeContext.capabilities.gpuUsed);
        }
    }
    console.log('XR 深度 → 世界坐标 XYZ：每帧中位耗时（毫秒）与最大绝对误差（米）');
    console.table(frames.map(f => f.row));
} finally {
    ComputeContext.profiler.disable();
    ComputeContext.dispose();
}
