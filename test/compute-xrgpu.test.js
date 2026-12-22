import { expect } from 'chai';
import { ComputeContext, EyeView, Matrix, Quaternion, Vector3, Viewport, projectionFromIntrinsics,
    depthToPointCloud, depthToPointCloudAsync, projectXRPointCloud, projectXRPointCloudAsync,
    reprojectXRDepthMap, reprojectXRDepthMapAsync, xrOcclusionTest, xrOcclusionTestAsync } from '../dist/index.js';

/**
 * 用固定针孔内参构造测试眼视图，支持逆 Z、深度范围与位置配置。
 * @param reverseZ 是否启用逆 Z 深度约定，默认 false。
 * @param depthRange 深度范围约定，默认 `'zero-to-one'`。
 * @param position 眼睛在世界空间中的位置，默认原点。
 * @returns 配置好投影与视口的 EyeView 实例。
 */
function eye(reverseZ = false, depthRange = 'zero-to-one', position = Vector3.zero) {
    const opts = { reverseZ, depthRange };
    const camera = { fx: 2, fy: 2, cx: 2, cy: 1, width: 4, height: 2 };
    return new EyeView('none', { position, orientation: Quaternion.identity },
        projectionFromIntrinsics(camera, .125, Infinity, opts), new Viewport(0, 0, 4, 2, opts));
}
/**
 * 逐分量比较点云投影结果：NaN 位置要求同为 NaN，其余按绝对容差比较。
 * @param actual 实际输出序列。
 * @param expected 期望输出序列。
 * @param epsilon 每个分量的绝对误差阈值，默认 1e-5。
 */
function same(actual, expected, epsilon = 1e-5) {
    expect(actual.length).to.equal(expected.length);
    expected.forEach((v, i) => {
        if (Number.isNaN(v)) expect(actual[i], `hole ${i}`).to.be.NaN;
        else expect(actual[i], `component ${i}`).to.be.closeTo(v, epsilon);
    });
}
/**
 * 断言异步投影操作以 RangeError 拒绝。
 * @param promise 预期失败的异步操作。
 * @returns 异步断言完成后解析为 undefined 的 Promise。
 */
async function rejects(promise) {
    const error = await promise.then(() => undefined, e => e);
    expect(error).to.be.instanceOf(RangeError);
}

describe('XR async depth and resident WebGPU', function () {
    this.timeout(20000);
    let device;
    afterEach(() => {
        ComputeContext.dispose();
        device?.destroy();
        device = undefined;
    });

    it('preserves CPU precision, aliased output and empty projections without a device', async () => {
        await ComputeContext.initialize({ backend: 'js' });
        const view = eye(), out = new Float64Array([1.000000001, 2, 0, 0, 0, 0, 42]);
        const map = { data: out.subarray(0, 2), width: 2, height: 1, kind: 'axial' };
        const expected = depthToPointCloud(view, map, new Float64Array(6));
        expect(await depthToPointCloudAsync(view, map, out)).to.equal(out);
        same(out.subarray(0, 6), expected, 0);
        expect(out[6]).to.equal(42);
        const image = await projectXRPointCloudAsync(view, new Float32Array());
        expect(image.length).to.equal(8);
        expect(image.every(Number.isNaN)).to.be.true;
        await rejects(depthToPointCloudAsync(view, { ...map, stride: 1 }));
        await rejects(projectXRPointCloudAsync(view, new Float32Array(2)));
        await rejects(projectXRPointCloudAsync(view, new Float32Array(3), 2, 1, new Float32Array(1)));
    });

    it('reprojects depth maps and tests occlusion on CPU through sync and async APIs', async () => {
        await ComputeContext.initialize({ backend: 'js' });
        const from = eye(), to = eye(true, 'negative-one-to-one', new Vector3(.5, 0, 0));
        const data = new Uint16Array([1000, 1000, 1000, 1000, 0, 1000, 1000, 1000]);
        const map = { data, width: 4, height: 2, kind: 'axial', rawValueToMeters: .001 };
        const points = new Float32Array([.5, 0, -2, .5, 0, -.5, .5, 0, -1, 0, 0, 1, NaN, 0, -1, 2, 0, -2]);
        const expected = projectXRPointCloud(to, depthToPointCloud(from, map));
        const sync = reprojectXRDepthMap(from, to, map);
        same(sync, expected);
        const backing = new Float32Array(10).fill(42), out = backing.subarray(1, 9);
        expect(await reprojectXRDepthMapAsync(from, to, map, 4, 2, out)).to.equal(out);
        same(out, sync);
        expect([backing[0], backing[9]]).to.deep.equal([42, 42]);
        const f32 = { width: 3, height: 1, kind: 'range', data: new Float32Array([2, NaN, 3]) };
        same(await reprojectXRDepthMapAsync(from, to, f32), reprojectXRDepthMap(from, to, f32));
        const f64 = { ...f32, data: Float64Array.from([2, NaN, 3]) };
        same(await reprojectXRDepthMapAsync(from, to, f64), reprojectXRDepthMap(from, to, f64));
        expect(() => reprojectXRDepthMap(from, to, map, 0)).to.throw(RangeError);
        await rejects(reprojectXRDepthMapAsync(from, to, map, 4, 2, new Float32Array(7)));
        await rejects(reprojectXRDepthMapAsync(from, to, map, 4, 2, new Float64Array(8)));
        const mask = xrOcclusionTest(to, points, sync);
        expect([...mask]).to.deep.equal([1, 0, 0, 0, 0, 0]);
        const maskBacking = new Uint32Array(8).fill(7), maskOut = maskBacking.subarray(1, 7);
        expect(await xrOcclusionTestAsync(to, points, sync, 4, 2, 1e-5, maskOut)).to.equal(maskOut);
        expect([...maskOut]).to.deep.equal([1, 0, 0, 0, 0, 0]);
        expect([maskBacking[0], maskBacking[7]]).to.deep.equal([7, 7]);
        expect([...await xrOcclusionTestAsync(to, Float64Array.from(points), sync, 4, 2)])
            .to.deep.equal([1, 0, 0, 0, 0, 0]);
        await rejects(xrOcclusionTestAsync(to, points, sync, 4, 2, -1));
        await rejects(xrOcclusionTestAsync(to, points, sync.subarray(0, 7), 4, 2));
    });

    describe('real adapter', () => {
        beforeEach(async function () {
            const adapter = await globalThis.requestTestGPU();
            if (!adapter) this.skip();
            device = await adapter.requestDevice();
            await ComputeContext.initialize({ backend: 'webgpu', device });
            expect(ComputeContext.backend).to.equal('webgpu');
        });

        it('uploads odd uint16 strides and f32 frames, transforms UVs, switches resolution and preserves tails', async () => {
            const view = eye(true, 'negative-one-to-one', new Vector3(.3, .4, .2));
            const uv = Matrix.createScale(-.75, 1, 1);
            uv.m41 = .9;
            const data = new Uint16Array([42, 1250, 0, 999, 65535, 3200]).subarray(1);
            const map = { data, width: 2, height: 2, stride: 3, kind: 'axial', rawValueToMeters: .001,
                invalidValue: 65535, normDepthBufferFromNormView: { matrix: uv.values } };
            const out = new Float32Array(14).fill(42).subarray(1);
            const f32 = { width: 3, height: 1, kind: 'range', data: new Float32Array([2, NaN, 3]) };
            const [a, b] = await Promise.all([depthToPointCloudAsync(view, map, out), depthToPointCloudAsync(view, f32)]);
            expect(a).to.equal(out);
            expect(out[12]).to.equal(42);
            same(a.subarray(0, 12), depthToPointCloud(view, map));
            same(b, depthToPointCloud(view, f32));
            const precise = new Float64Array(9);
            expect(await depthToPointCloudAsync(view, f32, precise)).to.equal(precise);
            same(precise, depthToPointCloud(view, f32, new Float64Array(9)), 0);
            await rejects(depthToPointCloudAsync(view, { ...map, width: 3 }));
            await rejects(depthToPointCloudAsync(view, { ...map, kind: 'device' }));
            await rejects(depthToPointCloudAsync(view, { ...map, normDepthBufferFromNormView: { matrix: new Float32Array(16) } }));
        });

        it('keeps the closest of many concurrent hits, rejects invalid points and clears stale pixels', async () => {
            for (const reverse of [false, true]) for (const range of ['zero-to-one', 'negative-one-to-one']) {
                const view = eye(reverse, range);
                const map = { width: 4, height: 1, kind: 'device', data: new Float32Array([0, .25, .75, 1]) };
                same(await depthToPointCloudAsync(view, map), depthToPointCloud(view, map));
                const points = new Float32Array(3 * 513);
                for (let i = 0; i < 513; i++) points[3 * i + 2] = -3 - i;
                points.set([0, 0, -.125], 3 * 299);
                points.set([NaN, 0, -1, 0, 0, 1, 8, 0, -1], 0);
                const out = new Float32Array(9).fill(7);
                expect(await projectXRPointCloudAsync(view, points, 4, 2, out)).to.equal(out);
                same(out.subarray(0, 8), projectXRPointCloud(view, points));
                expect(out[6]).to.equal(reverse ? 1 : 0);
                expect(out[8]).to.equal(7);
                points.fill(NaN);
                expect((await projectXRPointCloudAsync(view, points)).every(Number.isNaN)).to.be.true;
            }
        });

        it('chains cross-eye depth and occlusion in one command batch and checks buffer ranges', async () => {
            const gpu = ComputeContext.gpu, from = eye(), to = eye(true, 'negative-one-to-one', new Vector3(.5, 0, 0));
            const data = new Uint16Array([1000, 1000, 1000, 1000, 0, 1000, 1000, 1000]);
            const map = { data, width: 4, height: 2, kind: 'axial', rawValueToMeters: .001 };
            const xyz = new Float32Array([.5, 0, -2, .5, 0, -.5, .5, 0, -1, 0, 0, 1, NaN, 0, -1, 2, 0, -2]);
            const raw = gpu.acquireBuffer(data.byteLength), points = gpu.acquireBuffer(xyz.byteLength);
            const z = gpu.acquireBuffer(32), mask = gpu.acquireBuffer(24);
            const read = device.createBuffer({ size: 56, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
            try {
                device.queue.writeBuffer(raw, 0, data);
                device.queue.writeBuffer(points, 0, xyz);
                const resident = { ...map, data: raw, format: 'uint16' };
                expect(() => gpu.xr.depthToPointCloud(from, resident, mask)).to.throw(RangeError);
                expect(() => gpu.xr.projectPointCloud(to, points, 6, points)).to.throw(RangeError);
                expect(() => gpu.xr.occlusionTest(to, points, 7, z, mask)).to.throw(RangeError);
                expect(() => gpu.xr.reprojectDepth(from, to, { ...resident, format: 'bad' }, z)).to.throw(RangeError);
                const batch = gpu.createCommandBatch();
                batch.xr.reprojectDepth(from, to, resident, z);
                batch.xr.occlusionTest(to, points, 6, z, mask);
                batch.submit();
                const encoder = device.createCommandEncoder();
                encoder.copyBufferToBuffer(z, 0, read, 0, 32);
                encoder.copyBufferToBuffer(mask, 0, read, 32, 24);
                device.queue.submit([encoder.finish()]);
                await read.mapAsync(GPUMapMode.READ);
                const bytes = read.getMappedRange();
                same(new Float32Array(bytes, 0, 8), projectXRPointCloud(to, depthToPointCloud(from, map)));
                expect([...new Uint32Array(bytes, 32, 6)]).to.deep.equal([1, 0, 0, 0, 0, 0]);
            } finally {
                read.destroy();
                for (const b of [raw, points, z, mask]) gpu.releaseBuffer(b);
            }
        });

        it('runs public async reprojection and occlusion on the device and falls back for Float64 input', async () => {
            const from = eye(), to = eye(true, 'negative-one-to-one', new Vector3(.5, 0, 0));
            const data = new Uint16Array([1000, 1000, 1000, 1000, 0, 1000, 1000, 1000]);
            const map = { data, width: 4, height: 2, kind: 'axial', rawValueToMeters: .001 };
            const sync = reprojectXRDepthMap(from, to, map);
            const backing = new Float32Array(10).fill(42), out = backing.subarray(1, 9);
            expect(await reprojectXRDepthMapAsync(from, to, map, 4, 2, out)).to.equal(out);
            same(out, sync, 1e-5);
            expect([backing[0], backing[9]]).to.deep.equal([42, 42]);
            const f32 = { width: 3, height: 1, kind: 'range', data: new Float32Array([2, NaN, 3]) };
            same(await reprojectXRDepthMapAsync(from, to, f32), reprojectXRDepthMap(from, to, f32), 1e-5);
            const xyz = new Float32Array([.5, 0, -2, .5, 0, -.5, .5, 0, -1, 0, 0, 1, NaN, 0, -1, 2, 0, -2]);
            expect([...await xrOcclusionTestAsync(to, xyz, sync, 4, 2)]).to.deep.equal([1, 0, 0, 0, 0, 0]);
            ComputeContext.profiler.reset();
            ComputeContext.profiler.enable();
            try {
                await reprojectXRDepthMapAsync(from, to, map, 4, 2);
                await xrOcclusionTestAsync(to, xyz, sync, 4, 2);
                for (const operation of ['reprojectXRDepthMap', 'xr.occlusionTest']) {
                    const row = ComputeContext.profiler.getStats()
                        .find(entry => entry.operation === operation && entry.backend === 'webgpu');
                    expect(row?.calls, operation).to.be.greaterThan(0);
                }
            } finally {
                ComputeContext.profiler.disable();
                ComputeContext.profiler.reset();
            }
            // Float64 点云强制走 CPU，即使 GPU 已绑定。
            expect([...await xrOcclusionTestAsync(to, Float64Array.from(xyz), sync, 4, 2)])
                .to.deep.equal([1, 0, 0, 0, 0, 0]);
        });
    });
});
