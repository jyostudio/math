import { expect } from 'chai';
import { Color, ColorBatch as C, ComputeContext, Float16, PackedNormal, PackedQuaternion, PackingBatch as P } from '../dist/index.js';

/**
 * 逐分量比较颜色/打包结果与期望值：Object.is 相等直接通过，其余按相对容差比较。
 * @param actual 实际输出数组。
 * @param expected 期望输出数组。
 * @param epsilon 相对误差系数，默认 2e-5。
 */
function compare(actual, expected, epsilon = 2e-5) {
    expect(actual.length).to.equal(expected.length);
    expected.forEach((value, i) => {
        if (!Object.is(actual[i], value)) expect(actual[i], `component ${i}`).to.be.closeTo(value, epsilon * Math.max(1, Math.abs(value)));
    });
}

describe('ColorBatch / PackingBatch', function () {
    this.timeout(15000);
    let device;
    afterEach(() => {
        ComputeContext.profiler.disable();
        ComputeContext.profiler.reset();
        ComputeContext.dispose();
        device?.destroy();
        device = undefined;
    });

    it('在写入前检查类型、完整记录、输出长度及退化输入', async () => {
        expect(() => C.premultiply(new Float64Array(4))).to.throw(TypeError);
        expect(() => C.rgbToOKLab(new Float32Array(3))).to.throw(RangeError);
        expect(() => C.toneMap(new Float32Array(4), 'invalid')).to.throw(RangeError);
        expect(() => P.packRGBA8(new Float32Array(4), new Uint16Array(1))).to.throw(TypeError);
        expect(() => P.unpackRGBA8(new Uint32Array(2), new Float32Array(4))).to.throw(RangeError);
        expect(() => P.compressQuaternions(new Float32Array([0, 0, 0, 0]))).to.throw(RangeError);
        const sentinel = new Uint32Array([11, 22]);
        const error = await P.encodeNormalsAsync(new Float32Array([1, 2, 3, 0, Infinity, 0]), sentinel).catch(e => e);
        expect(error).to.be.instanceOf(RangeError);
        expect([...sentinel]).to.deep.equal([11, 22]);
        expect(await C.linearToSRGBAsync(new Float32Array())).to.have.length(0);
        expect(P.packRGBA8(new Float32Array())).to.have.length(0);
    });

    it('对任意交叠视图均先读取原始输入；半精度所有位模式与标量一致', async () => {
        const data = new Float32Array([.1, -.2, .5, 1, 1, 2, 3, .5, 0]);
        const src = data.subarray(0, 8), dst = data.subarray(1);
        const expected = C.premultiply(src);
        expect(C.premultiply(src, dst)).to.equal(dst);
        compare(dst, expected);
        const words = new Uint32Array(data.buffer, 0, 2);
        words.set([0x11223344, 0xff0088ee]);
        const rgba = P.unpackRGBA8(words);
        expect(P.unpackRGBA8(words, dst)).to.equal(dst);
        compare(dst, rgba);
        await ComputeContext.initialize({ backend: 'simd' });
        const all = Uint16Array.from({ length: 65536 }, (_, i) => i);
        const floats = P.float16ToFloat32(all);
        const back = P.float32ToFloat16(floats);
        expect(all.findIndex((v, i) => !Object.is(Float16.decode(v), floats[i]) || Float16.encode(floats[i]) !== back[i])).to.equal(-1);
    });

    for (const backend of ['js', 'simd', 'webgpu']) {
        it(`${backend}: 与 Color、Float16、PackedNormal、PackedQuaternion 对照，覆盖跨组尾部及原地`, async function () {
            if (backend === 'webgpu') {
                const adapter = await globalThis.navigator?.gpu?.requestAdapter();
                if (!adapter) this.skip();
                device = await adapter.requestDevice();
            }
            expect(await ComputeContext.initialize({ backend, device, simd: backend === 'simd' })).to.equal(backend);
            ComputeContext.profiler.reset();
            ComputeContext.profiler.enable();
            const n = 67, rgba = new Float32Array(4 * n + 1).subarray(1);
            for (let i = 0; i < n; i++) rgba.set([i / 43, -.125, i === 0 ? .04045 : .0031308, (i % 7) / 6], 4 * i);
            const colors = Array.from({ length: n }, (_, i) => Color.fromArray(rgba, 4 * i));
            for (const [op, scalar, method] of [
                ['sRGBToLinear', c => c.toLinear()], ['linearToSRGB', c => c.toSRGB()],
                ['premultiply', c => c.premultiply()], ['unpremultiply', c => c.unpremultiply()],
                ['toneMap', c => c.toneMap()], ['toneMap', c => c.toneMap('aces'), 'aces']
            ]) {
                const out = rgba.slice();
                expect(await C[`${op}Async`](out, out, method)).to.equal(out);
                compare(out, colors.flatMap(c => scalar(c).toArray()));
            }
            const lab = await C.rgbToOKLabAsync(rgba);
            compare(lab, colors.flatMap(c => { const { l, a, b } = c.toOKLab(); return [l, a, b, c.a]; }));
            compare(await C.okLabToRGBAsync(lab), rgba, 6e-5);
            const special = new Float32Array([0, -0, Infinity, -Infinity, NaN, 65519, 65520, 2 ** -24, 2 ** -25,
                3 * 2 ** -25, 1 + 2 ** -11, 1 + 3 * 2 ** -11, 2 ** -14]);
            const half = new Uint16Array(special.length + 2).fill(42);
            const bits = await P.float32ToFloat16Async(special, half.subarray(1, -1));
            expect([...bits]).to.deep.equal(Array.from(special, Float16.encode));
            expect([half[0], half.at(-1)]).to.deep.equal([42, 42]);
            const floats = await P.float16ToFloat32Async(bits);
            expect(floats.every((x, i) => Object.is(x, Float16.decode(bits[i])))).to.equal(true);
            const fractions = Float32Array.from({ length: 260 }, (_, i) => (i + .5) / 255);
            fractions.set([NaN, -.5, Infinity, -Infinity, 0, .5, 1, 1]);
            const packed = await P.packRGBA8Async(fractions);
            expect(packed[1]).to.equal(0xffff8000);
            expect([...packed]).to.deep.equal(Array.from(packed, (_, i) => Color.fromArray(fractions, i * 4).packRGBA8()));
            compare(await P.unpackRGBA8Async(packed), [...packed].flatMap(v => Color.unpackRGBA8(v).toArray()));
            const normals = [[1, 2, -3], [0, 0, -1], [-1, 0, 0], [0, 1, 0]];
            const normalBits = await P.encodeNormalsAsync(new Float32Array(normals.flat()));
            expect([...normalBits]).to.deep.equal(normals.map(v => PackedNormal.pack(v)));
            compare(await P.decodeNormalsAsync(normalBits), [...normalBits].flatMap(v => PackedNormal.unpack(v)));
            const quats = [[1, -2, 3, -4], [-1, 2, -3, 4], [1, 1, 1, 1], [0, 0, 0, 1]];
            const q = await P.compressQuaternionsAsync(new Float32Array(quats.flat()));
            expect([...q]).to.deep.equal(quats.map(v => PackedQuaternion.pack(v)));
            expect(q[0]).to.equal(q[1]);
            compare(await P.decompressQuaternionsAsync(q), [...q].flatMap(v => PackedQuaternion.unpack(v)));
            const calls = ComputeContext.profiler.getStats().filter(s => s.backend === backend && s.calls).map(s => s.operation);
            expect(calls).to.include.members(['color.sRGBToLinear', 'color.premultiply', 'packing.packRGBA8', 'packing.float32ToFloat16']);
        });
    }
});
