import { expect } from 'chai';
import {
    Color, Color32, ColorHDR, Float16, PackedVector2, PackedVector3, PackedNormal, PackedQuaternion,
    packHalf2x16, unpackHalf2x16, packUnorm4x8, unpackUnorm4x8, packSnorm4x8, unpackSnorm4x8,
    encodeOctahedralNormal, decodeOctahedralNormal, encodeQuaternionSmallestThree,
    decodeQuaternionSmallestThree, createLayout, layoutStd140, layoutStd430, layoutWgslStorage, layoutWgslUniform
} from '../dist/index.js';

/**
 * 断言数值序列长度与期望一致，并逐分量按给定绝对容差比较。
 * @param values 实际得到的数值序列。
 * @param expected 期望的数值序列。
 * @param epsilon 每个分量的最大允许绝对误差，默认 1e-6。
 */
function near(values, expected, epsilon = 1e-6) {
    expect(values).to.have.length(expected.length);
    expected.forEach((x, i) => expect(values[i], `component ${i}`).to.be.closeTo(x, epsilon));
}

describe('Color', () => {
    it('parses CSS hex without accepting partial or malformed numbers', () => {
        expect(Color.fromHex('#f08').toHex(false)).to.equal('#ff0088');
        expect(Color.fromHex('abC4').toHex()).to.equal('#aabbcc44');
        expect(Color.fromHex('#ff008080').toHex()).to.equal('#ff008080');
        for (const invalid of ['#ab', '11111g', '##abc', '1234567', 'ff#0']) {
            expect(() => Color.fromHex(invalid)).to.throw(RangeError);
        }
    });

    it('roundtrips HSV and HSL hues in turns, including achromatic colors', () => {
        near(Color.fromHSV(-1 / 3, 1, 1).toRGB(), Color.blue.toRGB());
        near(Color.fromHSL(1 / 3, 1, 0.5).toRGB(), [0, 1, 0]);
        for (const c of [Color.black, Color.white, Color.red, Color.blue, Color.fromRGB(.83, .15, .44)]) {
            const hsv = c.toHSV(), hsl = c.toHSL();
            near(Color.fromHSV(hsv.h, hsv.s, hsv.v).toRGB(), c.toRGB());
            near(Color.fromHSL(hsl.h, hsl.s, hsl.l).toRGB(), c.toRGB());
        }
    });

    it('checks reference values and roundtrips D65 XYZ, OKLab and OKLCH', () => {
        const c = Color.fromRGBA(.23, .64, .78, .4);
        near(c.toLinear().toSRGB().toRGBA(), c.toArray());
        expect(new Color(.5).toLinear().r).to.be.closeTo(.21404114, 1e-7);
        expect(Color.white.toXYZ().x).to.be.closeTo(.95047, 1e-6);
        expect(Color.red.toOKLab().l).to.be.closeTo(.62795536, 1e-7);
        const xyz = c.toXYZ(), lab = c.toOKLab(), lch = c.toOKLCH();
        near(Color.fromXYZ(xyz.x, xyz.y, xyz.z).toRGB(), c.toRGB());
        near(Color.fromOKLab(lab.l, lab.a, lab.b).toRGB(), c.toRGB());
        near(Color.fromOKLCH(lch.l, lch.c, lch.h).toRGB(), c.toRGB());
    });

    it('handles alpha, exposure, gamma, tone mapping, interpolation and temperature', () => {
        const hdr = new ColorHDR(2, 1, .25, .5);
        near(hdr.premultiply().unpremultiply().toArray(), hdr.toArray());
        near(new Color(1, 1, 1, 0).unpremultiply().toArray(), [0, 0, 0, 0]);
        near(hdr.exposure(-1).toArray(), [1, .5, .125, .5]);
        near(hdr.toneMap().toArray(), [2 / 3, .5, .2, .5]);
        expect(hdr.toneMap('aces').r).to.be.within(.9, 1);
        expect(hdr.gamma(2).b).to.equal(.5);
        expect(() => hdr.gamma(0)).to.throw(RangeError);
        near(Color.lerp(Color.red, Color.blue, .5).toArray(), [.5, 0, .5, 1]);
        expect(Color.fromTemperature(1200).b).to.be.lessThan(Color.fromTemperature(9000).b);
    });

    it('stores bytes in Color32 and places red in the low bits of GPU words', () => {
        const c = new Color32(255, -1, 300, 127.6);
        expect(c.toArray()).to.deep.equal([255, 0, 255, 128]);
        c.b = 0;
        expect(c.r).to.equal(255);
        expect(c.toColor().r).to.equal(1);
        expect(Color.packRGBA8(c)).to.equal(0x800000ff);
        expect(Color32.fromColor(Color.unpackRGBA8(c.packRGBA8())).toArray()).to.deep.equal(c.toArray());
        expect(Color.packRGB10A2(Color.red)).to.equal(0xc00003ff);
        near(Color.unpackRGB10A2(new Color(.5, .6, 1, 1 / 3).packRGB10A2()).toArray(), [.5, .6, 1, 1 / 3], 1 / 1023);
        const hdr = new ColorHDR(10, -2, .25, .5);
        near(Color.unpackRGBA16F(Color.packRGBA16F(hdr)).toArray(), hdr.toArray());
    });
});

describe('Compact GPU data', () => {
    it('rounds binary16 ties to even and preserves subnormals and special values', () => {
        expect(Float16.encode(1 + 2 ** -11)).to.equal(0x3c00);
        expect(Float16.encode(1 + 3 * 2 ** -11)).to.equal(0x3c02);
        expect(Float16.encode(65520)).to.equal(0x7c00);
        expect(Float16.decode(1)).to.equal(2 ** -24);
        expect(Object.is(Float16.decode(0x8000), -0)).to.be.true;
        expect(Float16.decode(Float16.encode(NaN))).to.be.NaN;
        expect(packHalf2x16(1, -2)).to.equal(0xc0003c00);
        near(unpackHalf2x16(PackedVector2.pack({ x: 1.25, y: -2 })), [1.25, -2]);
        near(PackedVector3.unpack(PackedVector3.pack([.5, 2, -8])), [.5, 2, -8]);
    });

    it('saturates UNORM/SNORM and sign-extends all negative lanes', () => {
        near(unpackUnorm4x8(packUnorm4x8([-1, .5, 1, 2])), [0, .5, 1, 1], 1 / 255);
        near(unpackSnorm4x8(packSnorm4x8([-2, -.5, .25, 2])), [-1, -.5, .25, 1], 1 / 127);
        expect(unpackSnorm4x8(0x80808080)).to.deep.equal([-1, -1, -1, -1]);
    });

    it('recovers normals on both hemispheres, including the south pole', () => {
        for (const n of [[0, 0, -1], [0, 1, 0], [.2, .3, .9], [-1, 2, -3]]) {
            const expected = n.map(x => x / Math.hypot(...n));
            near(decodeOctahedralNormal(encodeOctahedralNormal(n)), expected);
            near(PackedNormal.unpack(PackedNormal.pack(n)), expected, 1e-4);
        }
        expect(() => PackedNormal.pack([0, 0, 0])).to.throw(RangeError);
    });

    it('preserves rotation with each possible omitted quaternion component', () => {
        for (let i = 0; i < 4; i++) {
            const q = [.2, -.4, .3, .1];
            q[i] = -1;
            const bits = encodeQuaternionSmallestThree(q);
            expect(bits & 3).to.equal(i);
            expect(bits).to.equal(PackedQuaternion.pack(q.map(x => -x)));
            const r = decodeQuaternionSmallestThree(bits);
            expect(Math.hypot(...r)).to.be.closeTo(1, 1e-12);
            near(r, q.map(x => -x / Math.hypot(...q)), .002);
        }
    });

    it('aligns vec3 to 16 bytes and reuses its fourth lane for a scalar', () => {
        for (const create of [layoutStd140, layoutStd430, layoutWgslUniform, layoutWgslStorage]) {
            const layout = create({ flags: 'u32', normal: 'vec3<f32>', id: 'int', axis: 'vec3' });
            expect(layout.members.map(m => m.offset)).to.deep.equal([0, 16, 28, 32]);
            expect(layout.size).to.equal(48);
            const dest = new Uint8Array(64).fill(123);
            layout.write({ flags: 0xffffffff, normal: [1, 2, 3], id: -5, axis: [0, 1, 0] }, dest.subarray(8));
            const view = new DataView(dest.buffer, 8);
            expect(view.getUint32(0, true)).to.equal(0xffffffff);
            expect(view.getFloat32(24, true)).to.equal(3);
            expect(view.getInt32(28, true)).to.equal(-5);
            for (const i of [0, 12, 52, 63]) expect(dest[i]).to.equal(123);
        }
    });

    it('distinguishes uniform array and matrix strides and writes columns', () => {
        const fields = { a: 'float[2]', b: 'mat2', c: 'mat3x3<f32>' };
        const std = layoutStd140(fields), wgsl = layoutWgslUniform(fields);
        expect(std.members.map(m => m.size)).to.deep.equal([32, 32, 48]);
        expect(wgsl.members.map(m => m.size)).to.deep.equal([32, 16, 48]);
        expect(layoutStd430(fields).members.map(m => m.size)).to.deep.equal([8, 16, 48]);
        const bytes = std.write({ a: [1, 2], b: [3, 4, 5, 6], c: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
        const view = new DataView(bytes.buffer);
        expect([0, 16, 32, 48, 64, 80, 96].map(i => view.getFloat32(i, true))).to.deep.equal([1, 2, 3, 5, 1, 4, 7]);
        expect(() => createLayout({ bad: 'vec8' })).to.throw(RangeError);
        expect(() => std.write({}, new Uint8Array(8))).to.throw(RangeError);
        expect(() => createLayout({ x: 'vec3' }).write({ x: [1, 2, 3, 4] })).to.throw(RangeError);
    });
});
