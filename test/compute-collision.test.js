import { expect } from 'chai';
import { CollisionBatch as C, ComputeContext } from '../dist/index.js';

const ray = [0, 0, 5, 0, 0, -7];
const box = [-1, -1, -1, 1, 1, 1];
const triangle = [0, 0, 0, 2, 0, 0, 0, 2, 0];
const sphere = [0, 0, 0, 1];
const capsule = [0, -1, 0, 0, 1, 0, 1];
const miss = Infinity;

/**
 * 逐分量比较碰撞查询结果与期望值：NaN 按 NaN 匹配，有限值按相对容差比较，非有限值要求严格相等。
 * @param array 实际结果数组。
 * @param expected 期望结果数组。
 * @param epsilon 有限分量的相对误差系数，默认 1e-5。
 */
function compare(array, expected, epsilon = 1e-5) {
    expect(array.length).to.equal(expected.length);
    expected.forEach((v, i) => {
        if (Number.isNaN(v)) expect(array[i], `component ${i}`).to.be.NaN;
        else if (Number.isFinite(v)) expect(array[i], `component ${i}`).to.be.closeTo(v, epsilon * Math.max(1, Math.abs(v)));
        else expect(array[i], `component ${i}`).to.equal(v);
    });
}

/**
 * 为指定输入数组类型与同步/异步模式生成单项碰撞查询校验器。
 * @param T 输入数组构造函数（Float32Array 或 Float64Array）。
 * @param asyncMode 为 true 时调用对应查询的 Async 异步版本，否则调用同步版本。
 * @returns 异步校验函数 `(name, a, b, expected, out)`：`name` 为查询操作名，`a`、`b` 为两侧输入记录数组，`expected` 为期望输出数组，`out` 为可选输出缓冲区；函数会校验返回数组别名及逐分量结果。
 */
function queries(T, asyncMode) {
    return async (name, a, b, expected, out) => {
        const result = await C[name + (asyncMode ? 'Async' : '')](new T(a), new T(b), out);
        if (out) expect(result).to.equal(out);
        else expect(result).to.be.instanceOf(['sphereSphere', 'sphereBox', 'boxBox'].includes(name) ? Uint32Array : T);
        compare(result, expected, T === Float64Array ? 1e-12 : 1e-5);
    };
}

describe('CollisionBatch: 连续记录', function () {
    this.timeout(15000);
    let device;
    afterEach(() => { ComputeContext.dispose(); device?.destroy(); device = undefined; });

    it('验证记录长度、精度、掩码及空广播，支持部分重叠输出', async () => {
        const r = new Float32Array(ray), s = new Float32Array(sphere);
        expect(() => C.raySphere(r.subarray(1), s)).to.throw(RangeError);
        expect(() => C.raySphere(r, new Float64Array(s))).to.throw(TypeError);
        expect(() => C.raySphere(new Float32Array(12), new Float32Array(12))).to.throw(RangeError);
        expect(() => C.raySphere(r, s, new Float32Array(2))).to.throw(RangeError);
        expect(() => C.sphereSphere(s, s, new Float32Array(1))).to.throw(TypeError);
        expect(() => C.rayBox(r, r, new Float64Array(1))).to.throw(TypeError);
        expect(C.raySphere(r, new Float32Array(0))).to.have.length(0);
        expect(await C.raySphereAsync(new Float32Array(0), s)).to.have.length(0);
        const data = new Float32Array([7, ...ray, 0, 0, 9, 0, 0, -1, 8]);
        const result = data.subarray(9, 11);
        expect(C.raySphere(data.subarray(1, 13), s, result)).to.equal(result);
        expect([...result]).to.deep.equal([4, 8]);
        expect([data[0], data.at(-1)]).to.deep.equal([7, 8]);
    });

    for (const backend of ['js', 'simd', 'webgpu']) describe(backend, () => {
        beforeEach(async function () {
            if (backend === 'webgpu') {
                const adapter = await globalThis.navigator?.gpu?.requestAdapter();
                if (!adapter) this.skip();
                device = await adapter.requestDevice();
            }
            expect(await ComputeContext.initialize({ backend, device, simd: backend === 'simd' })).to.equal(backend);
        });

        if (backend !== 'js') it('九项查询均实际命中所选后端而非静默回退', async () => {
            const profiler = ComputeContext.profiler;
            profiler.reset(); profiler.enable();
            try {
                const inputs = {
                    rayTriangle: [ray, triangle], raySphere: [ray, sphere], rayBox: [ray, box], rayCapsule: [ray, capsule],
                    sphereSphere: [sphere, sphere], sphereBox: [sphere, box], boxBox: [box, box],
                    pointTriangleDistance: [[1,1,1], triangle], closestPointOnTriangle: [[1,1,1], triangle]
                };
                for (const [name, [left, right]] of Object.entries(inputs)) {
                    await C[name + 'Async'](new Float32Array(left), new Float32Array(right));
                }
                const calls = profiler.getStats().filter(s => s.calls && s.backend === backend).map(s => s.operation);
                expect(calls).to.include.members(Object.keys(inputs).map(name => `collision.${name}`));
            } finally { profiler.disable(); profiler.reset(); }
        });

        for (const T of backend === 'webgpu' ? [Float32Array] : [Float32Array, Float64Array]) {
            const check = queries(T, backend === 'webgpu');
            it(`${T.name}: 双向广播、退化与切触，零方向仅在闭实体内命中`, async () => {
                await check('raySphere', ray, [...sphere, 1, 0, 0, 1, 1.25, 0, 0, 1, 0, 0, 8, 1, 0, 0, NaN, 1], [4, 5, miss, miss, miss]);
                await check('raySphere', [0,0,0,0,0,0, 1,0,0,0,0,0, 2,0,0,0,0,0, 0,0,3,0,0,-1e35, 0,0,3,0,0,-1e-32], sphere, [0,0,miss,2,2]);
                await check('rayTriangle', [0.5,1,5,0,0,-7, 1,1,-5,0,0,3, 2,2,1,0,0,-1, 0,0,0,0,0,0, 0,0,0,1,0,0], triangle, [5,5,miss,miss,miss]);
                await check('rayTriangle', ray, [...triangle, 0,0,0,1,0,0,2,0,0], [5,miss]);
                await check('rayBox', [1,0,5,0,0,-4, 1.01,0,5,0,0,-4, ...Array(6).fill(0), 3,0,0,0,0,0, 3,4,0,-3,-4,0], box, [4,miss,0,miss,3.75]);
                await check('rayCapsule', [0,5,0,0,-9,0, 4,0,1,-2,0,0, 4,0,2,-2,0,0, ...Array(6).fill(0), 3,0,0,0,0,0], capsule, [3,4,miss,0,miss]);
                await check('rayCapsule', ray, [0,0,0,0,0,0,1, 0,0,0,0,0,0,-1], [4,miss]);
            });
            it(`${T.name}: 逐对相交、接触掩码、倒置盒、非有限值与负半径`, async () => {
                await check('sphereSphere', [...sphere, ...sphere, ...sphere], [2,0,0,1, 2.25,0,0,1, NaN,0,0,1], [1,0,0]);
                await check('sphereBox', [2,0,0,1, 2,2,0,1, 0,0,0,-1, 0,0,0,Infinity], box, [1,0,0,0]);
                await check('boxBox', box, [1,1,1,3,3,3, 2,1,1,3,3,3, 1,1,1,0,2,2], [1,0,0]);
                await check('sphereBox', sphere, box, [1], new Uint8Array(1));
                await check('rayBox', [0,0,0,NaN,0,0, ...ray], [...box, 1,0,0,-1,2,2], [miss,miss]);
            });
            it(`${T.name}: 面内、边外、共线、重合顶点和无效最近点`, async () => {
                const points = [0.5,0.5,-5, 2,2,4, 3,4,2, 1,2,3, NaN,0,0];
                const triangles = [...triangle, ...triangle, 0,0,0,2,0,0,4,0,0, ...Array(9).fill(0), ...triangle];
                await check('closestPointOnTriangle', points, triangles, [0.5,0.5,0, 1,1,0, 3,0,0, 0,0,0, NaN,NaN,NaN]);
                await check('pointTriangleDistance', points, triangles, [5, Math.sqrt(18), Math.sqrt(20), Math.sqrt(14), NaN]);
            });
            it(`${T.name}: 跨工作组尾部、子视图及异步回退`, async () => {
                const n = 131;
                const triangles = new T(n * 9 + 2).fill(99), dst = new T(n + 2).fill(-3);
                for (let i = 0; i < n; i++) triangles.set(triangle.map((v, k) => k % 3 === 2 ? -i : v), 1 + 9 * i);
                const out = dst.subarray(1, -1);
                expect(await C.rayTriangleAsync(new T(ray), triangles.subarray(1, -1), out)).to.equal(out);
                compare(out, Array.from({length:n}, (_,i)=>5+i));
                expect([dst[0],dst.at(-1)]).to.deep.equal([-3,-3]);
            });
        }
        if (backend === 'webgpu') it('常驻广播：检查容量、模式、别名并读回世界距离', async () => {
            /**
             * 将数值记录上传到新建的 GPU 存储缓冲区。
             * @param values 要上传的数值序列，按 32 位浮点数写入。
             * @returns 已写入数据的 GPU 缓冲区，调用方负责销毁。
             */
            const upload = values => {
                const buffer = device.createBuffer({ size: values.length * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC });
                device.queue.writeBuffer(buffer, 0, new Float32Array(values));
                return buffer;
            };
            const left = upload(ray), right = upload([...sphere, 1,0,0,1]), out = upload([0,0]);
            const read = device.createBuffer({size:8, usage:GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ});
            try {
                const gpu = ComputeContext.gpu.collision;
                expect(() => gpu.raySphere(left,right,out,2)).to.throw(RangeError);
                expect(() => gpu.raySphere(left,right,left,2,'left')).to.throw(TypeError);
                expect(() => gpu.raySphere(left,right,out,2,'both')).to.throw(TypeError);
                gpu.raySphere(left,right,out,2,'left');
                const encoder = device.createCommandEncoder();
                encoder.copyBufferToBuffer(out,0,read,0,8);
                device.queue.submit([encoder.finish()]);
                await read.mapAsync(GPUMapMode.READ);
                compare(new Float32Array(read.getMappedRange()), [4,5]);
                read.unmap();
            } finally { for (const buffer of [left,right,out,read]) buffer.destroy(); }
        });
    });
});
