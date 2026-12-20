import { expect } from 'chai';
import { ComputeContext, Matrix, Quaternion, Vector3, Viewport, XRRayTable, EyeView, XRDepthBuffer, XRDepthLUT,
    XRDepthProcessor, XRPointCloudBuffer, depthToPointCloud, projectionFromIntrinsics, CameraIntrinsics } from '../dist/index.js';

const eye = new EyeView('none', { position: Vector3.zero, orientation: Quaternion.identity },
    projectionFromIntrinsics(new CameraIntrinsics(1, 1, 1, 1, 4, 3), .1, 10, { depthRange: 'zero-to-one' }),
    new Viewport(0, 0, 4, 3, { depthRange: 'zero-to-one' }));

describe('XR depth compute buffers', () => {
    it('reuses LUT and writes only the requested point-cloud prefix', () => {
        const processor = new XRDepthProcessor(eye);
        const a = processor.lut(4, 3, 'axial');
        expect(processor.lut(4, 3, 'axial')).to.equal(a);
        const data = new Uint16Array(12).fill(1000);
        const out = new Float64Array(40).fill(9);
        processor.process(new XRDepthBuffer({ width: 4, height: 3, data, kind: 'axial', rawValueToMeters: .001 }), out);
        expect(out[36]).to.equal(9);
        expect(a.ray(0)).to.have.length(3);
    });

    it('preserves invalid u16 pixels and supports overlap snapshots', () => {
        const backing = new ArrayBuffer(9 * 8);
        const src = new Uint16Array(backing, 0, 3);
        src.set([1000, 0, 2000]);
        const out = new Float64Array(backing, 0, 9);
        depthToPointCloud(eye, { width: 3, height: 1, data: src, kind: 'axial', rawValueToMeters: .001, invalidValue: 0 }, out);
        expect(out[3]).to.satisfy(Number.isNaN);
        expect(out[8]).to.equal(-2);
    });

    it('accepts a caller-owned point-cloud buffer', () => {
        const buffer = new XRPointCloudBuffer(2, 1, new Float64Array(6));
        const lut = new XRDepthLUT(eye, 2, 1, 'axial');
        lut.toPointCloud(eye, { width: 2, height: 1, data: new Float32Array([1, 2]), kind: 'axial' }, buffer);
        expect(buffer.data[2]).to.be.below(0);
    });

    it('invalidates mutable calibration but reuses the same table across poses', () => {
        const processor = new XRDepthProcessor(eye), matrix = Matrix.identity, uv = { matrix: matrix.values };
        const table = processor.lut(5, 3, 'axial', uv);
        expect(table).to.be.instanceOf(XRRayTable);
        expect(table.separable).to.equal(true);
        const other = eye.withPose({ position: Vector3.unitX, orientation: Quaternion.identity });
        expect(processor.lut(5, 3, 'axial', uv, other)).to.equal(table);
        const map = { width: 5, height: 3, data: new Uint16Array(15).fill(1), kind: 'axial', normDepthBufferFromNormView: uv };
        const before = processor.process(map, new Float64Array(45));
        expect(processor.process(map, new Float64Array(45), other)[0]).to.be.closeTo(before[0] + 1, 1e-12);
        matrix.m21 = .5;
        expect(() => table.toPointCloud(eye, map)).to.throw(RangeError);
        expect(processor.process(map)[0]).to.be.lessThan(before[0]);
        expect(processor.lut(5, 3, 'axial', uv).separable).to.equal(false);
        matrix.values.fill(0);
        expect(() => processor.process(map)).to.throw(RangeError);
    });

    it('dispatches SIMD for padded odd rows, handles invalid lanes and keeps f64 on JS', async () => {
        try {
            await ComputeContext.initialize({ backend: 'simd', simdThreshold: 0 });
            ComputeContext.profiler.reset();
            ComputeContext.profiler.enable();
            const moved = eye.withPose({ position: new Vector3(-1, 2, 3), orientation: Quaternion.fromEuler(.2, .51, -.3) });
            const data = new Uint16Array([1, 0, 65535, 1050, 0, 65535, 120, 999, 999, 340, 670, 10, 500, 123, 65535, 0]);
            const map = new XRDepthBuffer(7, 2, data, 'axial', { stride: 9, rawValueToMeters: .001, invalidValue: 65535 });
            const out = new Float32Array(48).fill(42).subarray(2);
            const reference = depthToPointCloud(moved, map, new Float64Array(42));
            expect(depthToPointCloud(moved, map, out)).to.equal(out);
            reference.forEach((v, i) => Number.isNaN(v) ? expect(out[i]).to.be.NaN : expect(out[i]).to.be.closeTo(v, 1e-6));
            expect(out.subarray(42).every(v => v === 42)).to.equal(true);
            const stats = ComputeContext.profiler.getStats().filter(s => s.operation === 'depthToPointCloud');
            if (ComputeContext.simdEnabled) expect(stats.find(s => s.backend === 'simd')?.calls).to.equal(1);
            expect(stats.find(s => s.backend === 'js')?.calls).to.equal(ComputeContext.simdEnabled ? 1 : 2);
            for (const invalid of [{ stride: 6 }, { rawValueToMeters: NaN }, { data: data.subarray(0, 15) }]) {
                expect(() => depthToPointCloud(moved, { ...map, ...invalid }, out)).to.throw(RangeError);
            }
        } finally {
            ComputeContext.profiler.disable();
            ComputeContext.profiler.reset();
            ComputeContext.dispose();
        }
    });
});
