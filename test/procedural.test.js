import { expect } from 'chai';
import { Random, Noise, PerlinNoise, SimplexNoise, Sampling, Distribution, Vector2, Vector3, Quaternion } from '../dist/index.js';

describe('Procedural geometry', () => {
    it('reproduces PCG32 reference output for initstate=42, initseq=54', () => {
        const rng = new Random(42, 'pcg32', 54);
        expect(Array.from({ length: 6 }, () => rng.nextUint32())).to.deep.equal([
            0xa15c02b7, 0x7b47f409, 0xba1d3330, 0x83d2f293, 0xbfa4784b, 0xcbed606e,
        ]);
    });

    for (const algorithm of ['pcg32', 'xoshiro128**', 'xoshiro256**']) {
        it(`${algorithm} replays an independent stream and the cached Gaussian`, () => {
            const rng = new Random('ocean', algorithm);
            const before = rng.saveState();
            const a = rng.fork('wind'), b = rng.fork('waves');
            expect(rng.saveState()).to.deep.equal(before);
            expect(a.next()).not.to.equal(b.next());
            rng.nextGaussian();
            const state = JSON.parse(JSON.stringify(rng.save()));
            /**
             * 依次采样多种随机数接口及派生子流，得到可比较的结果快照。
             * @param r 待采样的 Random 实例。
             * @returns 包含高斯、整数、浮点、标准均匀值及子流派生结果的数组。
             */
            const sample = r => [r.nextGaussian(3, 4), r.nextInt(-3, 7), r.nextFloat(4), r.next(), r.fork('waves').next()];
            const expected = sample(rng);
            expect(sample(Random.fromState(state))).to.deep.equal(expected);
            expect(sample(rng.restore(state))).to.deep.equal(expected);
            expect(rng.fork('wind').next()).to.equal(new Random('ocean', algorithm).fork('wind').next());
            expect(() => rng.restore({ ...state, words: ['0', '0', '0', '0'] })).to.throw(RangeError);
        });
    }

    it('advances both starstar variants from known state words', () => {
        for (const algorithm of ['xoshiro128**', 'xoshiro256**']) {
            const r = new Random(0, algorithm), s = r.saveState();
            r.restoreState({ ...s, words: ['1', '2', '3', '4'] });
            const small = algorithm === 'xoshiro128**';
            expect(r.nextUint32()).to.equal(small ? 11520 : 0);
            expect(r.saveState().words).to.deep.equal(small ? ['7', '0', '1026', '12288'] : ['7', '0', '262146', '211106232532992']);
        }
    });

    it('rejects biased tail values and invalid bounds, and shuffles in place', () => {
        const r = new Random(12);
        const values = [0xffffffff, 8];
        r.nextUint32 = () => values.shift();
        expect(r.nextInt(3)).to.equal(2);
        expect(values).to.be.empty;
        expect(() => r.nextInt(0)).to.throw(RangeError);
        expect(() => r.nextInt(3, 2)).to.throw(RangeError);
        expect(() => r.nextFloat(1, -1)).to.throw(RangeError);
        expect(() => r.nextGaussian(0, -1)).to.throw(RangeError);
        const a = [1, 2, 3, 4, 5], b = a.slice();
        expect(new Random(1).shuffle(a)).to.equal(a);
        expect(a).to.deep.equal(new Random(1).shuffle(b));
        expect(a.sort()).to.deep.equal([1, 2, 3, 4, 5]);
    });

    it('samples uniform disk area, sphere volume and rotations', () => {
        const r = new Random(25), n = 3000;
        let disk = 0, ball = 0, z2 = 0;
        for (let i = 0; i < n; i++) {
            const p = r.insideUnitCircle(), q = r.insideUnitSphere(), d = r.onUnitSphere();
            disk += p.x ** 2 + p.y ** 2;
            ball += q.x ** 2 + q.y ** 2 + q.z ** 2;
            z2 += d.z ** 2;
        }
        expect(disk / n).to.be.closeTo(.5, .025);
        expect(ball / n).to.be.closeTo(.6, .025);
        expect(z2 / n).to.be.closeTo(1 / 3, .025);
        expect(Sampling.onUnitCircle(r)).to.be.instanceOf(Vector2);
        expect(Sampling.onUnitSphere(r)).to.be.instanceOf(Vector3);
        const rotation = Sampling.rotation(r);
        expect(rotation).to.be.instanceOf(Quaternion);
        expect(Math.hypot(...rotation)).to.be.closeTo(1, 1e-6);
        const p = Sampling.triangle(r, Vector3.zero, Vector3.unitX, Vector3.unitY);
        expect(p.x + p.y).to.be.within(0, 1);
        expect(Sampling.cosineHemisphere(r).z).to.be.within(0, 1);
        expect(Sampling.halton(3, 2)).to.equal(.75);
    });

    it('validates distributions and supports Poisson rates above the exponential underflow limit', () => {
        const r = new Random(8);
        expect(Distribution.normal(r, 7, 0)).to.equal(7);
        expect(Distribution.bernoulli(r, 0)).to.equal(false);
        expect(Distribution.bernoulli(r, 1)).to.equal(true);
        expect(Distribution.poisson(r, 0)).to.equal(0);
        expect(Distribution.poisson(r, 2000)).to.be.within(1750, 2250);
        expect(Distribution.weightedIndex(r, [0, 1, 0])).to.equal(1);
        expect(() => Distribution.exponential(r, 0)).to.throw(RangeError);
        expect(() => Distribution.weightedIndex(r, [])).to.throw(RangeError);
        expect(() => Distribution.bernoulli(r, NaN)).to.throw(RangeError);
    });

    it('evaluates seeded, continuous Perlin, simplex and Worley fields across cell boundaries', () => {
        const p = new PerlinNoise(7), s = new SimplexNoise(7);
        expect(p.noise2D(.25, .3)).to.equal(Noise.perlin2(.25, .3, 7));
        expect(p.noise3D(-3, -1, 5)).to.equal(0);
        expect(s.noise2D(.25, .3)).not.to.equal(p.noise2D(.25, .3));
        expect(s.noise3D(.25, .3, .4)).to.equal(Noise.simplex3(.25, .3, .4, 7));
        expect(s.noise4D(.25, .3, .4, .5)).to.equal(Noise.simplex4(.25, .3, .4, .5, 7));
        for (const name of ['perlin2', 'perlin3', 'simplex2', 'simplex3', 'simplex4', 'worley2', 'worley3']) {
            const args = [.17, .41, .23].slice(0, Number(name.at(-1)) - 1);
            /**
             * 调用指定名称的 Noise 静态噪声函数，固定后续坐标并允许覆盖种子。
             * @param x 第一个坐标分量，用于检测跨整数边界的连续性。
             * @param seed 噪声种子，默认 17。
             * @returns 该坐标与种子对应的噪声采样值。
             */
            const f = (x, seed = 17) => Noise[name](x, ...args, seed);
            expect(f(-1 - 1e-7)).to.be.closeTo(f(-1 + 1e-7), 1e-5);
            expect(f(.27)).not.to.equal(f(.27, 18));
            expect(f(.27)).to.be.within(name.startsWith('worley') ? 0 : -1, 1);
        }
    });

    it('weights transformed octaves separately and treats z=0 as a 3D slice', () => {
        const x = .17, y = -.23, options = { seed: 2, octaves: 2, gain: .25, lacunarity: 3 };
        const a = Noise.perlin2(x, y, 2), b = Noise.perlin2(3 * x, 3 * y, 2);
        for (const [fn, transform] of [[Noise.fbm, v => v], [Noise.turbulence, Math.abs], [Noise.ridged, v => (1 - Math.abs(v)) ** 2]]) {
            expect(fn(x, y, options)).to.be.closeTo((transform(a) + transform(b) * .25) / 1.25, 1e-10);
        }
        expect(Noise.fbm(x, y, 0, { octaves: 1 })).to.equal(Noise.perlin3(x, y, 0));
        expect(() => Noise.fbm(x, y, { octaves: Infinity })).to.throw(RangeError);
    });

    it('returns warped coordinates and a numerically divergence-free velocity field', () => {
        expect([...Noise.domainWarp(1, 2, 3, 0)]).to.deep.equal([1, 2, 3]);
        expect(Noise.domainWarp(.2, .3)).to.be.instanceOf(Vector2);
        for (const p of [[.23, -.72], [.23, -.72, .87]]) {
            const h = 1e-3;
            let divergence = 0;
            for (let i = 0; i < p.length; i++) {
                const a = p.slice(), b = p.slice();
                a[i] += h; b[i] -= h;
                divergence += ([...Noise.curlNoise(...a)][i] - [...Noise.curlNoise(...b)][i]) / (2 * h);
            }
            expect(divergence).to.be.closeTo(0, 1e-4);
        }
    });
});
