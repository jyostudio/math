import { expect } from 'chai';
import { GPUComputeContext } from '../dist/index.js';

const code = `
    @group(0) @binding(0) var<storage, read> src: array<u32>;
    @group(0) @binding(1) var<storage, read_write> dst: array<u32>;
    @group(0) @binding(2) var<uniform> p: vec4u;
    @compute @workgroup_size(1) fn main(@builtin(global_invocation_id) id: vec3u) {
        dst[id.x] = src[id.x] * p.x + p.y;
    }`;
/**
 * 构造把输入整数逐项线性变换 `src * p.x + p.y` 后写入输出的计算调度描述。
 * @param src 源存储缓冲区，每条记录为 32 位字。
 * @param dst 目标存储缓冲区，与 src 记录数相同。
 * @param params 长度为 2 的统一参数数组 `[乘数, 加数]`。
 * @returns 可供 `dispatch` 使用的计算管线描述对象。
 */
function affine(src, dst, params) {
    return { key: 'affine', code, bindings: [src, dst], groups: [src.size / 4], params };
}

/**
 * 等待 Promise 结束并断言其拒绝的错误是指定类型的实例。
 * @param promise 预期会失败的操作。
 * @param expected 期望的错误构造函数。
 * @returns 异步断言完成后解析为 undefined 的 Promise。
 */
async function rejection(promise, expected) {
    let failure;
    try { await promise; } catch (error) { failure = error; }
    expect(failure).to.be.instanceOf(expected);
}

describe('GPUComputeContext', function () {
    this.timeout(20000);
    let device, context;
    before(async function () {
        const adapter = await globalThis.navigator?.gpu?.requestAdapter();
        if (!adapter) this.skip();
        device = await adapter.requestDevice();
    });
    afterEach(() => context?.dispose());
    after(() => device?.destroy());

    it('keeps uniforms independent, serializes readback and reuses the exact working set', async () => {
        const bytes = 64 * 4;
        const budget = 4 * bytes + 2 * 16;
        context = new GPUComputeContext(device, budget);
        await Promise.all(Array.from({ length: 64 }, async (_, k) => {
            const data = Uint32Array.from({ length: 64 }, (_, i) => i + k);
            await context.run([data], data, (rec, [src], dst) => {
                const temp = rec.temporary(bytes);
                const p = new Uint32Array([0, 3, 7, 0, 0]).subarray(1);
                rec.dispatch(affine(src, temp, p));
                p.set([5, 11]);
                rec.dispatch(affine(temp, dst, p));
                p.fill(0);
            });
            expect(data).to.deep.equal(Uint32Array.from({ length: 64 }, (_, i) => (i + k) * 15 + 46));
        }));
        expect(context.memoryUsage).to.equal(budget);
    });

    it('aligns odd view lengths and respects input and output offsets', async () => {
        context = new GPUComputeContext(device, 40);
        const input = new Uint8Array([255, 1, 2, 3, 4, 5, 6, 7, 255]);
        const result = new Uint8Array(10).fill(42);
        /**
         * 记录函数：对当前输入与输出视图调度一次恒等仿射计算。
         * @param rec 命令记录器。
         * @param src 从绑定参数列表中解构出的源缓冲区视图。
         * @param dst 目标缓冲区视图。
         * @returns `rec.dispatch` 的返回值。
         */
        const copy = (rec, [src], dst) => rec.dispatch(affine(src, dst, new Uint32Array([1, 0, 0, 0])));
        await context.run([input.subarray(1, 8)], result.subarray(1, 9), copy);
        expect([...result]).to.deep.equal([42, 1, 2, 3, 4, 5, 6, 7, 0, 42]);
        await context.run([input.subarray(2, 7)], result.subarray(1, 6), copy);
        expect([...result]).to.deep.equal([42, 2, 3, 4, 5, 6, 6, 7, 0, 42]);
    });

    it('keeps command temporaries until submit or discard and supports interleaved copies', async () => {
        context = new GPUComputeContext(device, 32);
        expect(() => context.temporary(4)).to.throw();
        const aborted = context.createCommandBatch();
        const temp = aborted.temporary(32);
        expect(() => context.acquireBuffer(1)).to.throw(RangeError);
        aborted.discard();
        expect(() => aborted.submit()).to.throw();
        expect(context.acquireBuffer(32)).to.equal(temp);
        context.releaseBuffer(temp);
        const batch = context.createCommandBatch();
        const src = batch.temporary(4), dst = batch.temporary(4);
        const stage = context.acquireBuffer(4, 9); // 标志位：MAP_READ（映射读取）| COPY_DST（复制写入目标）
        device.queue.writeBuffer(src, 0, new Uint32Array([6]));
        batch.dispatch(affine(src, dst, new Uint32Array([7, 1, 0, 0])));
        expect(() => batch.copyBuffer(dst, stage, 3)).to.throw(RangeError);
        batch.copyBuffer(dst, stage, 4);
        batch.submit();
        expect(() => batch.submit()).to.throw();
        await stage.mapAsync(1);
        expect(new Uint32Array(stage.getMappedRange())[0]).to.equal(43);
        expect(() => context.releaseBuffer(stage)).to.throw();
        stage.unmap();
        context.releaseBuffer(stage);
        expect(() => context.releaseBuffer(stage)).to.throw();
    });

    it('submits one command buffer and chains storage and sampled texture views', async () => {
        let submits = 0;
        const queue = {
            /**
             * 统计提交次数后把命令缓冲区转发给真实设备队列执行。
             * @param commands 待提交的命令缓冲区数组。
             */
            submit(commands) { submits++; device.queue.submit(commands); }
        };
        // 仅计数，所有管线、命令和资源仍由真实设备创建和执行。
        const observed = new Proxy(device, {
            /**
             * 代理设备属性访问：把 queue 替换为计数包装器，其余方法绑定回真实设备。
             * @param target 被代理的真实 GPU 设备。
             * @param key 正在访问的属性名。
             * @returns `queue` 对应的计数包装器，或其他属性值（函数会绑定到 target）。
             */
            get(target, key) {
                if (key === 'queue') return queue;
                const value = target[key];
                return typeof value === 'function' ? value.bind(target) : value;
            }
        });
        context = new GPUComputeContext(observed, 12);
        const tex = context.acquireTexture({ size: [1, 1], format: 'r32uint', usage: 12 });
        const output = new Uint32Array(1);
        await context.run([], output, (rec, _, dst) => {
            rec.dispatch({ key: 'store', groups: [1], bindings: [tex.createView()], code: `
                @group(0) @binding(0) var image: texture_storage_2d<r32uint,write>;
                @compute @workgroup_size(1) fn main(){ textureStore(image, vec2u(0), vec4u(76)); }` });
            rec.dispatch({ key: 'load', groups: [1], bindings: [tex.createView(), dst], code: `
                @group(0) @binding(0) var image: texture_2d<u32>;
                @group(0) @binding(1) var<storage,read_write> value: u32;
                @compute @workgroup_size(1) fn main(){ value = textureLoad(image, vec2u(0), 0).x + 1u; }` });
        });
        expect(output[0]).to.equal(77);
        expect(submits).to.equal(1);
        context.releaseTexture(tex);
    });

    it('accounts for mip levels, evicts idle textures and preserves borrowed resources', () => {
        context = new GPUComputeContext(device, 84);
        const desc = { size: [4, 4], format: 'rgba8unorm', mipLevelCount: 3, usage: 4 };
        const texture = context.acquireTexture(desc);
        expect(context.memoryUsage).to.equal(84);
        expect(() => context.acquireBuffer(1)).to.throw(RangeError);
        context.releaseTexture(texture);
        expect(context.acquireTexture({ ...desc, size: { width: 4, height: 4 } })).to.equal(texture);
        context.releaseTexture(texture);
        const buffer = context.acquireBuffer(5);
        expect(buffer.size).to.equal(8);
        expect(context.memoryUsage).to.equal(8);
        context.releaseBuffer(buffer);
        expect(context.acquireBuffer(8)).to.equal(buffer);
        expect(() => context.acquireTexture({ ...desc, size: [0, 0] })).to.throw(RangeError);
        context.dispose();
        expect(context.memoryUsage).to.equal(0);
        expect(() => context.acquireBuffer(4)).to.throw();
        const external = device.createBuffer({ size: 4, usage: 128 });
        expect(external.size).to.equal(4);
        external.destroy();
    });

    it('rejects validation and budget errors without corrupting output or blocking later jobs', async () => {
        context = new GPUComputeContext(device, 12);
        const out = new Uint32Array([29]);
        /**
         * 记录函数：调度一个把输出缓冲区写入常量 37 的计算管线。
         * @param rec 命令记录器。
         * @param _ 未使用的输入绑定列表占位参数。
         * @param dst 作为唯一存储绑定的目标缓冲区。
         * @returns `rec.dispatch` 的返回值。
         */
        const record = (rec, _, dst) => rec.dispatch({ key: 'fill', bindings: [dst], groups: [1], entryPoint: 'fill',
            code: '@group(0) @binding(0) var<storage,read_write> v:u32; @compute @workgroup_size(1) fn fill(){v=37u;}' });
        await rejection(context.run([], out, rec => rec.temporary(8)), RangeError);
        await rejection(context.run([], out, rec => rec.dispatch({ key: 'invalid', code: 'invalid WGSL', bindings: [], groups: [1] })), Error);
        await rejection(context.run([], out, rec => { rec.temporary(4); throw new TypeError('记录无效'); }), TypeError);
        expect(out[0]).to.equal(29);
        await context.run([], out, record);
        expect(out[0]).to.equal(37);
        expect(() => context.dispatch({ groups: [-1] })).to.throw(RangeError);
        expect(() => context.dispatch({ groups: [1], params: new Uint32Array(3) })).to.throw(RangeError);
        expect(context.memoryUsage).to.be.at.most(12);
    });

    it('rejects queued work after disposal and releases resources on device loss', async () => {
        const adapter = await navigator.gpu.requestAdapter();
        const local = await adapter.requestDevice();
        context = new GPUComputeContext(local, 32);
        context.acquireBuffer(16);
        local.destroy();
        await local.lost;
        expect(context.memoryUsage).to.equal(0);
        await rejection(context.run([], new Uint32Array(1), () => {}), Error);
        context = new GPUComputeContext(device, 32);
        const pending = context.run([], new Uint32Array(1), () => {});
        context.dispose();
        await rejection(pending, Error);
    });
});
