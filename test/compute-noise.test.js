import { expect } from 'chai';
import { ComputeContext, Noise, NoiseBatch } from '../dist/index.js';

const params = { seed: -192372345, scale: .071, offsetX: -13.875, offsetY: 1.24, offsetZ: 2.375,
    octaves: 6, gain: .47, lacunarity: 2.08 };

/**
 * 断言实际噪声采样序列与期望序列长度一致，且每个采样值的绝对误差不超过 1e-5。
 * @param actual 实际采样得到的数值序列。
 * @param expected 期望的采样数值序列。
 */
function close(actual, expected) {
    expect(actual).to.have.length(expected.length);
    for (let i = 0; i < actual.length; i++) expect(actual[i], `sample ${i}`).to.be.closeTo(expected[i], 1e-5);
}

describe('NoiseBatch', function () {
    this.timeout(15000);
    it('matches the scalar functions on packed points, including overlapping output', () => {
        for (const op of ['perlin2', 'perlin3', 'simplex2', 'simplex3', 'simplex4', 'worley2', 'worley3']) {
            const dim = Number(op.at(-1));
            const points = Float32Array.from({ length: dim * 7 }, (_, i) => Math.sin(i * 1.328) * 3);
            const expected = Float32Array.from({ length: 7 }, (_, i) => Math.fround(Noise[op](...points.slice(i * dim, (i + 1) * dim), 17)));
            const out = points.subarray(dim, dim + 7);
            expect(NoiseBatch[op](points, out, 17)).to.equal(out);
            expect([...out]).to.deep.equal([...expected]);
        }
    });

    it('distinguishes two xyz records from three xy records and supports in-place vector noise', () => {
        const points = new Float32Array([.15, -.3, 0, -.41, .56, .68]);
        for (const op of ['fbm', 'ridged', 'turbulence']) {
            const expected = Float32Array.of(Noise[op](...points.slice(0, 3), params), Noise[op](...points.slice(3), params));
            expect([...NoiseBatch[op](points, new Float32Array(2), params)]).to.deep.equal([...expected]);
            expect([...NoiseBatch[op](points, undefined, { ...params, dimension: 3 })]).to.deep.equal([...expected]);
            expect(NoiseBatch[op](points)).to.have.length(3);
        }
        for (const op of ['domainWarp', 'curlNoise']) for (const dimension of [2, 3]) {
            const data = points.slice(), expected = [];
            for (let i = 0; i < data.length; i += dimension) {
                const args = [data[i], data[i + 1], dimension === 3 ? data[i + 2] : undefined];
                expected.push(...Noise[op](...args, ...(op === 'domainWarp' ? [.7, 5] : [5])));
            }
            expect(NoiseBatch[op](data, data, { dimension, seed: 5, strength: .7 })).to.equal(data);
            expect([...data]).to.deep.equal([...new Float32Array(expected)]);
        }
    });

    it('samples scalar 2D and 3D fields in x-major order, including a single z slice', async () => {
        for (const [op, dim, mode] of [['generateTexture2D', 2, 'perlin'], ['generateTexture3D', 3, 'perlin'],
            ['generateHeightMap', 2, 'fbm'], ['generateDensityField', 3, 'fbm']]) {
            const d = op === 'generateDensityField' ? 3 : 1;
            const args = [5, 3, ...(dim === 3 ? [d] : []), params];
            const values = Float32Array.from({ length: 15 * d }, (_, i) => {
                const xyz = [(i % 5 + params.offsetX) * params.scale, (Math.floor(i / 5) % 3 + params.offsetY) * params.scale];
                if (dim === 3) xyz.push((Math.floor(i / 15) + params.offsetZ) * params.scale);
                return mode === 'perlin' ? Noise[mode + dim](...xyz, params.seed) : Noise.fbm(...xyz, params);
            });
            expect([...NoiseBatch[op](...args)]).to.deep.equal([...values]);
            expect([...Noise[op](...args)]).to.deep.equal([...values]);
            const data = new Float32Array(values.length + 2).fill(123), out = data.subarray(1, -1);
            expect(await NoiseBatch[op + 'Async'](...args, out)).to.equal(out);
            close(out, values);
            expect([data[0], data.at(-1)]).to.deep.equal([123, 123]);
        }
        const opts = { ...params, mode: 'worley' };
        expect(await NoiseBatch.generateTexture2DAsync(4, 3, opts)).to.deep.equal(NoiseBatch.generateTexture2D(4, 3, opts));
    });

    it('validates before writing, allows empty point sets and uses low 32 seed bits', () => {
        expect(NoiseBatch.perlin2([])).to.have.length(0);
        expect(() => NoiseBatch.perlin2([1])).to.throw(RangeError);
        expect(() => NoiseBatch.generateTexture3D(4, 0, 2)).to.throw(RangeError);
        expect(() => NoiseBatch.generateTexture2D(2 ** 30, 16)).to.throw(RangeError);
        expect(() => NoiseBatch.generateTexture2D(4, 4, {}, new Float32Array(15))).to.throw(RangeError);
        const out = new Float32Array(4).fill(42);
        for (const options of [{ mode: 'unknown' }, { gain: -1 }, { offsetX: NaN }, { octaves: 33 }, { scale: Infinity }]) {
            expect(() => NoiseBatch.generateHeightMap(2, 2, options, out)).to.throw(RangeError);
            expect([...out]).to.deep.equal([42, 42, 42, 42]);
        }
        /**
         * 以固定尺寸 3×5 调用高度图生成，用于比较不同种子的低位截断行为。
         * @param seed 构建 Noise 参数时使用的种子值。
         * @returns 该种子生成的 Float32Array 高度图。
         */
        const seeded = seed => Noise.generateHeightMap(3, 5, { seed });
        expect([...seeded(-1)]).to.deep.equal([...seeded(0xffffffff)]);
        expect([...seeded(-1)]).not.to.deep.equal([...seeded(0)]);
    });

    describe('WebGPU noise', () => {
        let device;
        beforeEach(async function () {
            const adapter = await globalThis.navigator?.gpu?.requestAdapter();
            if (!adapter) this.skip();
            device = await adapter.requestDevice();
            await ComputeContext.initialize({ backend: 'webgpu', device });
            expect(ComputeContext.backend).to.equal('webgpu');
        });
        afterEach(async () => {
            if (!device) return;
            await ComputeContext.initialize({ backend: 'js' });
            device.destroy();
            device = undefined;
        });
        it('reads back odd-sized 2D/3D Perlin and fractal batches', async () => {
            for (const dim of [2, 3]) {
                const points = Float32Array.from({ length: 113 * dim }, (_, i) => Math.sin(i * 4.285) * 7.684);
                const op = 'perlin' + dim;
                close(await NoiseBatch[op + 'Async'](points, undefined, params.seed), NoiseBatch[op](points, undefined, params.seed));
                const options = { ...params, dimension: dim };
                close(await NoiseBatch.fbmAsync(points, undefined, options), NoiseBatch.fbm(points, undefined, options));
                for (const mode of ['perlin', 'fbm', 'ridged', 'turbulence']) {
                    const args = [17, 9, ...(dim === 3 ? [7] : []), { ...params, mode }];
                    const fn = dim === 3 ? 'generateDensityField' : 'generateHeightMap';
                    close(await NoiseBatch[fn + 'Async'](...args), NoiseBatch[fn](...args));
                }
            }
        });
        it('writes r32float storage textures directly, preserving every row and slice', async () => {
            for (const dim of [2, 3]) {
                const w = 13, h = 7, d = dim === 2 ? 1 : 5;
                const options = { ...params, mode: dim === 2 ? 'perlin' : 'fbm' };
                const size = [w, h, d];
                const texture = device.createTexture({ dimension: `${dim}d`, size, format: 'r32float',
                    usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_SRC });
                const read = device.createBuffer({ size: 256 * h * d, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
                try {
                    const noise = ComputeContext.gpu.noise;
                    expect(() => noise[dim === 2 ? 'generateTexture3D' : 'generateTexture2D'](texture)).to.throw(TypeError);
                    const name = `generateTexture${dim}D`;
                    noise[name](texture, options);
                    const encoder = device.createCommandEncoder();
                    encoder.copyTextureToBuffer({ texture }, { buffer: read, bytesPerRow: 256, rowsPerImage: h }, size);
                    device.queue.submit([encoder.finish()]);
                    await read.mapAsync(GPUMapMode.READ);
                    const padded = new Float32Array(read.getMappedRange());
                    const values = Float32Array.from({ length: w * h * d }, (_, i) => padded[Math.floor(i / w) * 64 + i % w]);
                    close(values, NoiseBatch[name](w, h, ...(dim === 3 ? [d] : []), options));
                } finally {
                    read.destroy();
                    texture.destroy();
                }
            }
        });
    });
});
