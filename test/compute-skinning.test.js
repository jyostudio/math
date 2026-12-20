import { expect } from 'chai';
import { ComputeContext, Skinning, SkinningBatch, DualQuaternion, Matrix, Quaternion, Vector3 } from '../dist/index.js';

/**
 * 逐分量比较两个数值序列，忽略迭代器与数组的容器差异。
 * @param a 实际得到的数值序列。
 * @param b 期望的数值序列（可为数组或类型化数组）。
 * @param eps 每个分量的最大允许绝对误差，默认 2e-5。
 */
function close(a, b, eps = 2e-5) {
    const expected = [...b];
    expect(a.length).to.equal(expected.length);
    a.forEach((v, i) => expect(v, `component ${i}`).to.be.closeTo(expected[i], eps));
}

describe('SkinningBatch', function () {
    this.timeout(20000);
    const positions = new Float32Array([1, 2, 3, -2, 1, 0, 3, -1, 2]);
    const indices = new Uint16Array([0, 1, 2, 0, 1, 2, 0, 1, 2]);
    const weights = new Float32Array([1, 0, 0, 1, 2, 1, 0, 0, 0]);
    const matrices = new Float32Array(48);
    matrices.set(Matrix.createTranslation(1, 0, 0).values, 0);
    matrices.set(Matrix.createTranslation(0, 2, 0).values, 16);
    matrices.set(Matrix.identity.values, 32);
    it('matches Skinning.linearBlend, normalizes and leaves zero vertices unchanged', () => {
        const expected = Skinning.linearBlend(positions, indices, weights, matrices);
        close(SkinningBatch.linearBlend(positions, indices, weights, matrices), expected);
        close(expected.subarray(6), positions.subarray(6));
    });
    it('handles overlapping views and rejects invalid full batches', () => {
        const data = new Float32Array([1, 2, 3, 4, 5, 6, 0]);
        const out = data.subarray(1, 7);
        const result = SkinningBatch.linearBlend(data.subarray(0, 6), new Uint16Array([0, 1]), new Float32Array([1, 0]), matrices, out);
        expect(result).to.equal(out);
        close(out.subarray(0, 3), [2, 2, 3]);
        expect(() => SkinningBatch.linearBlend(out, new Uint16Array([99, 0]), new Float32Array([1, 0]), matrices)).to.throw(RangeError);
    });
    it('matches DQS including antipodal alignment and zero real fallback', () => {
        const q = Quaternion.createFromAxisAngle(Vector3.unitZ, Math.PI / 2);
        const d = DualQuaternion.fromRotationTranslation(q, [2, 3, 0]);
        const palette = Float32Array.from([...d, ...new DualQuaternion(new Quaternion(), new Quaternion()), ...Array.from(d, v => -3*v)]);
        const p = new Float32Array([1, 0, 0]);
        const actual = SkinningBatch.dualQuaternion(p, new Uint16Array([0]), new Float32Array([1]), palette);
        close(actual, d.transformPoint(p));
        close(SkinningBatch.dualQuaternion(p, new Uint16Array([65535,0,2]), new Float32Array([0,1,1]), palette), d.transformPoint(p));
        close(SkinningBatch.dualQuaternion(p, new Uint16Array([1]), new Float32Array([1]), palette), p);
    });
    it('composes unsorted forests and rejects cycles', () => {
        const local = Float32Array.from([...Matrix.createTranslation(2, 0, 0).values, ...Matrix.createRotationZ(Math.PI / 2).values]);
        const result = SkinningBatch.composeHierarchy(local, new Int32Array([1, -1]));
        close(result.slice(0, 16), Matrix.multiply(Matrix.createTranslation(2, 0, 0), Matrix.createRotationZ(Math.PI / 2)).values);
        expect(() => SkinningBatch.composeHierarchy(local, new Int32Array([1, 0]))).to.throw(RangeError);
    });
    it('checks inputs transactionally, preserves Float64 precision and allows empty influences', async () => {
        await ComputeContext.initialize({ backend: 'js' });
        const p = new Float64Array([1 + 2**-40, 0, 0, 4, 5, 6]);
        for (const method of ['linearBlend','dualQuaternion']) {
            const data = method === 'linearBlend' ? Float64Array.from(Matrix.identity) : Float64Array.from(DualQuaternion.identity);
            const dst = new Float64Array(6).fill(77);
            for (const [i,w] of [[[0,1],[1,1]], [[0,0],[1,-1]], [[0,0],[1,NaN]], [[0,0],[1,Infinity]], [[0],[1]], [[0,0],[1]]]) {
                expect(() => SkinningBatch[method](p,i,w,data,dst)).to.throw(RangeError);
                expect([...dst]).to.deep.equal(Array(6).fill(77));
            }
            expect(() => SkinningBatch[method](p,[],[],data.subarray(1))).to.throw(RangeError);
            expect(() => SkinningBatch[method](p,[],[],data,dst.subarray(1))).to.throw(RangeError);
            expect(SkinningBatch[method](p,[],[],data)).to.deep.equal(p);
            expect(SkinningBatch[method](p,[0,0],[1,1],data)).to.deep.equal(p);
            expect(await SkinningBatch[method+'Async'](p,new Uint32Array(2),new Float32Array([1,2]),data,dst)).to.equal(dst);
            expect(dst).to.deep.equal(p);
        }
    });

    for (const backend of ['js','simd','webgpu']) {
        it(`executes ${backend} LBS, DQS and hierarchy with unaligned tails and arbitrary influence counts`, async function () {
            let device;
            if (backend === 'webgpu') {
                const adapter = await globalThis.navigator?.gpu?.requestAdapter();
                if (!adapter) this.skip();
                device = await adapter.requestDevice();
            }
            try {
                await ComputeContext.initialize({ backend, device, simdThreshold: 0, gpuThreshold: 0 });
                ComputeContext.profiler.reset(); ComputeContext.profiler.enable();
                const local = Float32Array.from([Matrix.createTranslation(5,2,-1), Matrix.createRotationY(0.85),
                    Matrix.createTranslation(-1,3,0), Matrix.createRotationX(0.5), Matrix.identity].flatMap(m => [...m]));
                const parents = new Int32Array([1,2,3,-1,-1]);
                const copy = local.slice();
                close(await SkinningBatch.composeHierarchyAsync(copy, parents, copy), Skinning.composeHierarchy(local,parents));
                const dq = Float32Array.from([0,0,0,2, 2,1,0,5, 0,0,0,-3, -9,1,0,0,
                    0,0,0,0, 1,1,1,1, 0,1,0,1, 0,0,0,0, 0,0,0,1, 0,0,0,0]);
                for (const stride of [1,3,4,7]) {
                    const ids = Uint16Array.from({length:65*stride}, (_,i) => i%5);
                    const w = Float32Array.from(ids, (_,i) => i < stride || i%7 === 2 ? 0 : (i%11)+1);
                    for (let i = 0; i < w.length; i++) if (!w[i]) ids[i] = 65535;
                    for (const [method, palette] of [['linearBlend',local],['dualQuaternion',dq]]) {
                        const buf = Float32Array.from({length:65*3+2}, (_,i) => Math.sin(i));
                        const src = buf.subarray(1,-1), out = buf.subarray(2);
                        const expected = Skinning[method](src,ids,w,palette);
                        expect(await SkinningBatch[method+'Async'](src,ids,w,palette,out)).to.equal(out);
                        close(out,expected);
                    }
                }
                for (const op of ['linearBlend','dualQuaternion','composeHierarchy']) {
                    const stats = ComputeContext.profiler.getStats().find(e => e.operation === `skinning.${op}` && e.backend === backend);
                    expect(stats?.calls).to.be.greaterThan(0);
                }
            } finally {
                ComputeContext.profiler.disable(); ComputeContext.profiler.reset();
                await ComputeContext.initialize({backend:'js'});
                device?.destroy();
            }
        });
    }
});
