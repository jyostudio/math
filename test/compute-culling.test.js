import { expect } from 'chai';
import { BoundingBox, BoundingFrustum, BoundingSphere, ComputeContext, EyeView, EyeVisibility, MultiViewCulling,
    Projection, Quaternion, StereoCulling, StereoFrustum, Vector3, Viewport } from '../dist/index.js';

/**
 * 构造左眼 EyeView 与右眼无限远逆 Z 投影包围视锥，作为裁剪测试的视图输入。
 * @returns 包含左眼视图与右眼包围视锥的两元素数组。
 */
function eyes() {
    const config = { near: 1, far: 9, bottom: -1, top: 1, left: -2, right: 1 };
    const left = new EyeView('left', { position: Vector3.zero, orientation: Quaternion.identity },
        Projection.createPerspectiveOffCenter(config), new Viewport(0, 0, 16, 16));
    const options = { ...config, left: -1, right: 2, far: Infinity, reverseZ: true, depthRange: 'negative-one-to-one' };
    const right = BoundingFrustum.fromMatrix(Projection.createPerspectiveOffCenter(options), options);
    return [left, right];
}

/**
 * 沿 z = -2 平面生成 n 组间距不等的小盒与小包围球，用于跨视图与跨批次裁剪。
 * @param n 生成的包围体数量。
 * @returns 包含盒记录数组 `boxes`（前后各留一个哨兵槽位）与球记录数组 `spheres` 的对象。
 */
function bounds(n) {
    const boxes = new Float32Array(n * 6 + 2).subarray(1, -1), spheres = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
        const x = [-3, 3, 0, 6][i % 4], y = 0, z = -2;
        boxes.set([x, y, z, x + .1, y + .1, z + .1], 6 * i);
        spheres.set([x, y, z, .1], 4 * i);
    }
    return { boxes, spheres };
}

describe('StereoCulling / MultiViewCulling', function () {
    this.timeout(20000);
    let device;
    afterEach(() => {
        ComputeContext.profiler.disable(); ComputeContext.profiler.reset();
        ComputeContext.dispose(); device?.destroy(); device = undefined;
    });

    it('按眼别返回 0/1/2/3，包含相切、退化点、近面、逆 Z 无限远', () => {
        const [left, right] = eyes(), pair = new StereoFrustum(left, right);
        expect(right.infiniteFar).to.equal(true);
        const expected = [EyeVisibility.left, EyeVisibility.right, EyeVisibility.both, EyeVisibility.none];
        expect(expected).to.deep.equal([1, 2, 3, 0]);
        for (const [x, z, radius, mask] of [[-3, -2, .1, 1], [3, -2, .1, 2], [0, -2, .1, 3], [0, 3, 0, 0],
            [0, -.5, .5, 3], [0, -.5, .49, 0], [0, -1e10, 0, 2], [0, -1, 0, 3]]) {
            const sphere = new BoundingSphere(new Vector3(x, 0, z), radius), box = BoundingBox.createFromSphere(sphere);
            for (const [fn, shape] of [['testSphere', sphere], ['testBox', box]]) {
                const reference = Number(pair.left.intersects(shape)) + 2 * Number(pair.right.intersects(shape));
                expect(pair[fn](shape)).to.equal(reference).and.equal(mask);
            }
        }
    });

    it('索引稳定、绘制参数按位编码、LOD 阈值位于较远一级', () => {
        const masks = new Uint32Array([0, 1, 2, 3, 0x80000000]);
        expect([...StereoCulling.visibleIndices(masks, 1)]).to.deep.equal([1, 3]);
        expect([...MultiViewCulling.visibleIndices(masks, 0x80000002, masks)]).to.deep.equal([2, 3, 4]);
        expect([...StereoCulling.indirectDraw(2, 12, 5, -2, 0)]).to.deep.equal([12, 2, 5, 0xfffffffe, 0]);
        expect([...StereoCulling.selectLOD([0, 1.9, 2, 6, 7], [2, 7])]).to.deep.equal([0, 0, 1, 1, 2]);
        expect(() => StereoCulling.selectLOD([0], [2, 2])).to.throw(RangeError);
        expect(() => StereoCulling.indirectDraw(-1, 10)).to.throw(RangeError);
    });

    it('空输入、位宽、长度、不合法边界及重叠输出', () => {
        const views = eyes(), { boxes, spheres } = bounds(7);
        expect(StereoCulling.testBoxes(...views, [])).to.have.length(0);
        const out = new Uint8Array(boxes.buffer, boxes.byteOffset + 24, 7);
        expect(StereoCulling.testBoxes(...views, boxes, out)).to.equal(out);
        expect([...out]).to.deep.equal([1, 2, 3, 0, 1, 2, 3]);
        expect(() => MultiViewCulling.testBoxes([], [])).to.throw(RangeError);
        expect(() => MultiViewCulling.testSpheres(Array(33).fill(views[1]), spheres)).to.throw(RangeError);
        expect(() => MultiViewCulling.testSpheres(Array(9).fill(views[1]), spheres, out)).to.throw(RangeError);
        expect(() => StereoCulling.testSpheres(...views, spheres, new Uint8Array(6))).to.throw(RangeError);
        expect(() => StereoCulling.testBoxes(...views, new Float32Array(5))).to.throw(RangeError);
        expect(() => StereoCulling.testBoxes(...views, new Float64Array([2, 0, 0, 1, 0, 0]))).to.throw(RangeError);
        expect(() => StereoCulling.testSpheres(...views, new Float32Array([0, 0, 0, -1]))).to.throw(RangeError);
        expect(() => StereoCulling.testSpheres(...views, new Float32Array([0, NaN, 0, 1]))).to.throw(RangeError);
    });

    for (const backend of ['simd', 'webgpu']) it(`${backend}：实际运行内核并逐条核对 JS，含 32 视图及非整组尾部`, async function () {
        const views = eyes(), many = Array.from({ length: 32 }, (_, i) => views[i % 2]);
        const n = 131, { boxes, spheres } = bounds(n);
        await ComputeContext.initialize({ backend: 'js' });
        const expectedBoxes = StereoCulling.testBoxes(...views, boxes);
        const expectedSpheres = MultiViewCulling.testSpheres(many, spheres);
        expect([...expectedSpheres.subarray(0, 4)]).to.deep.equal([0x55555555, 0xaaaaaaaa, 0xffffffff, 0]);
        if (backend === 'webgpu') {
            const adapter = await globalThis.navigator?.gpu?.requestAdapter();
            if (!adapter) this.skip();
            device = await adapter.requestDevice();
        }
        expect(await ComputeContext.initialize({ backend, device, simd: backend === 'simd' })).to.equal(backend);
        ComputeContext.profiler.reset(); ComputeContext.profiler.enable();
        const dest = new Uint8Array(n + 2).fill(85), out = dest.subarray(1, -1);
        expect(await StereoCulling.testBoxesAsync(...views, boxes, out)).to.equal(out);
        expect(out).to.deep.equal(expectedBoxes);
        expect([dest[0], dest.at(-1)]).to.deep.equal([85, 85]);
        expect(await MultiViewCulling.testSpheresAsync(many, spheres)).to.deep.equal(expectedSpheres);
        const actual = ComputeContext.profiler.getStats().filter(s => s.calls > 0 && s.backend === backend);
        expect(actual.map(s => s.operation)).to.include.members(['culling.testBoxes', 'culling.testSpheres']);
        expect(await MultiViewCulling.testBoxesAsync(views, new Float64Array(boxes))).to.deep.equal(new Uint32Array(expectedBoxes));
    });

    it('WebGPU 常驻裁剪 → 递归稳定压缩 → drawIndexedIndirect 和 LOD，零条时重置计数', async function () {
        const adapter = await globalThis.navigator?.gpu?.requestAdapter();
        if (!adapter) this.skip();
        device = await adapter.requestDevice();
        const views = eyes(), n = 16389, { spheres } = bounds(n);
        const distances = Float32Array.from({ length: n }, (_, i) => i % 30);
        const thresholds = [3, 10, 18, 19, 22];
        await ComputeContext.initialize({ backend: 'js' });
        const expected = StereoCulling.visibleIndices(StereoCulling.testSpheres(...views, spheres), 2);
        expect(await ComputeContext.initialize({ backend: 'webgpu', device })).to.equal('webgpu');
        const gpu = ComputeContext.gpu;
        const input = gpu.acquireBuffer(spheres.byteLength), mask = gpu.acquireBuffer(n * 4), ids = gpu.acquireBuffer(n * 4);
        const args = gpu.acquireBuffer(20, 128 | 256 | 4), dist = gpu.acquireBuffer(n * 4), levels = gpu.acquireBuffer(n * 4);
        /**
         * 将 GPU 缓冲区内容复制到带映射读取标志的暂存区并读出为 32 位字数组。
         * @param buffer 待读回的 GPU 缓冲区。
         * @returns 包含缓冲区原始数据副本的 Promise<Uint32Array>。
         */
        const read = async buffer => {
            const stage = gpu.acquireBuffer(buffer.size, 9);
            const batch = gpu.createCommandBatch(); batch.copyBuffer(buffer, stage, buffer.size); batch.submit();
            await stage.mapAsync(1);
            const words = new Uint32Array(stage.getMappedRange()).slice();
            stage.unmap(); gpu.releaseBuffer(stage);
            return words;
        };
        device.queue.writeBuffer(input, 0, spheres); device.queue.writeBuffer(dist, 0, distances);
        expect(() => gpu.culling.testBoxes(views, input, mask, n)).to.throw(RangeError);
        expect(() => gpu.culling.testSpheres(views, input, input, n)).to.throw(TypeError);
        const batch = gpu.createCommandBatch();
        batch.culling.testSpheres(views, input, mask, n);
        batch.culling.visibleIndices(mask, ids, args, n, 2, 36, 9, -4);
        batch.culling.selectLOD(dist, levels, n, thresholds);
        batch.submit();
        expect(await read(args)).to.deep.equal(StereoCulling.indirectDraw(expected.length, 36, 9, -4));
        expect((await read(ids)).subarray(0, expected.length)).to.deep.equal(expected);
        expect(await read(levels)).to.deep.equal(new Uint32Array(StereoCulling.selectLOD(distances, thresholds)));
        gpu.culling.visibleIndices(mask, ids, args, 0, 3, 12);
        expect(await read(args)).to.deep.equal(StereoCulling.indirectDraw(0, 12));
        for (const buffer of [input, mask, ids, args, dist, levels]) gpu.releaseBuffer(buffer);
    });
});
