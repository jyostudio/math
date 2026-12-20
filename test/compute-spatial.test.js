import { expect } from 'chai';
import { BVH, BVH4, BVH8, ComputeContext, GPUBVH, LinearBVH, MortonCode, SpatialBatch } from '../dist/index.js';

/**
 * 构造仅含坐标字段的轻量点对象。
 * @param x X 坐标。
 * @param y Y 坐标。
 * @param z Z 坐标。
 * @returns 形如 `{ x, y, z }` 的点对象。
 */
const point = (x, y, z) => ({ x, y, z });
/**
 * 构造边长相同的立方体包围盒描述。
 * @param x 最小角点的 X 坐标。
 * @param y 最小角点的 Y 坐标。
 * @param z 最小角点的 Z 坐标。
 * @param d 边长（同时加到三个轴上），默认 1。
 * @returns 含 `min`、`max` 点对象的包围盒描述。
 */
const box = (x, y, z, d = 1) => ({ min: point(x,y,z), max: point(x+d,y+d,z+d) });
/**
 * 数值升序比较器，供 `sort` 使用。
 * @param a 第一个数值。
 * @param b 第二个数值。
 * @returns 两数之差，负值表示 a 应排在 b 前。
 */
const ascending = (a,b) => a - b;
/**
 * 创建固定种子的线性同余伪随机整数生成器。
 * @returns 返回闭包 `rand(n)`，其中 `n` 为取值上界，生成 [0, n) 内的整数。
 */
function rng() {
    let state = 99;
    return n => {
        state = (Math.imul(1664525, state) + 1013904223) >>> 0;
        return Math.floor(state / 2 ** 32 * n);
    };
}
/**
 * 校验 Morton 编码与空间哈希批处理与标量参考结果一致，并返回生成的测试数据。
 * @param n 生成的记录数量；为 0 时跳过极端值覆盖但仍校验空输入。
 * @returns 包含三维坐标 `xyz`、网格整数 `grid`、Morton 码 `morton` 与哈希 `hash` 的对象。
 */
function checkKeys(n) {
    const rand = rng(), xyz = Uint32Array.from({length: 3*n}, () => rand(1024));
    const grid = Int32Array.from({length: 3*n}, () => rand(2 ** 32));
    if (n) { xyz.set([1023,1023,1023]); grid.set([-2147483648,0,2147483647]); }
    const morton = Uint32Array.from({length:n}, (_,i) => MortonCode.encode3D(...xyz.subarray(i*3,i*3+3)));
    const hash = Uint32Array.from({length:n}, (_,i) => Math.imul(grid[i*3],73856093) ^
        Math.imul(grid[i*3+1],19349663) ^ Math.imul(grid[i*3+2],83492791));
    expect(SpatialBatch.morton3D(xyz)).to.deep.equal(morton);
    expect(SpatialBatch.hash3D(grid)).to.deep.equal(hash);
    const overlap = xyz.slice(), target = overlap.subarray(n, 2*n);
    expect(SpatialBatch.morton3D(overlap, target)).to.equal(target);
    expect(target).to.deep.equal(morton);
    return {xyz, grid, morton, hash};
}

describe('Compact spatial acceleration', () => {
    for (const Tree of [BVH4,BVH8,LinearBVH,GPUBVH]) {
        it(`${Tree.name} matches scalar BVH for ranges, all/nearest hits, batches and edits`, async () => {
            const rand = rng();
            const entries = Array.from({length: 219}, (_,item) => ({item,
                bounds: box(rand(30)-15, rand(30)-15, rand(30)-15, rand(5))}));
            const tree = new Tree(entries), ref = new BVH(entries);
            if (Tree === BVH4 || Tree === BVH8) {
                expect(tree.height).to.equal(Math.ceil(Math.log(entries.length) / Math.log(tree.width)));
                expect(tree.nodeCount).to.be.lessThan(entries.length * 2 - 1);
            } else expect(tree.nodeCount).to.equal(2 * entries.length - 1);
            for (const index of [tree, ref]) {
                index.update(35, box(1,1,1)); index.remove(50);
                index.insert(300, box(1,1,1)); index.insert(301, box(1,1,1,0));
            }
            const rays = new Float32Array(67*6);
            const expected = [];
            for (let i = 0; i < rays.length/6; i++) {
                const q = box(rand(30)-15,rand(30)-15,rand(30)-15,rand(10));
                expect(tree.query(q).sort(ascending)).to.deep.equal(ref.query(q).sort(ascending));
                const o = i === 0 ? [1,1,1] : [rand(20)-10,rand(20)-10,-17];
                const d = i === 0 ? [0,0,0] : [rand(5)-2,rand(5)-2,6];
                rays.set([...o,...d],i*6);
                const ray = {position: point(...o), direction: point(...d)};
                const hits = ref.raycast(ray, 30).sort((a,b) => a.distance-b.distance || a.item-b.item);
                expect(tree.raycast(ray,30)).to.deep.equal(hits);
                expect(tree.raycastFirst(ray,30)).to.deep.equal(hits[0] ?? null);
                expected.push(hits[0]);
            }
            const result = tree.raycastBatch(rays,30);
            for (let i=0; i<expected.length; i++) {
                expect(result.items[result.indices[i]]).to.equal(expected[i]?.item);
                expect(result.distances[i]).to.equal(Math.fround(expected[i]?.distance ?? Infinity));
            }
            const pending = tree.raycastBatchAsync(rays,30);
            tree.clear();
            expect(await pending).to.deep.equal(result);
            expect(tree.nodeCount).to.equal(0);
            expect(tree.raycastBatch(rays,2).indices.every(i => i === -1)).to.equal(true);
        });
    }

    it('handles repeated Morton codes, finite limits, zero directions, ties and detached snapshots', () => {
        const t = new GPUBVH(Array.from({length:513}, (_,item) => ({item,bounds:box(0,0,0)})));
        expect(t.height).to.equal(10);
        const packed = t.packGPU();
        expect(packed.nodes.byteLength).to.equal(32*packed.nodeCount);
        expect(packed.nodes[7]).to.equal(packed.nodeCount);
        let leaves = 0;
        for (let i = 0; i < packed.nodeCount; i++) {
            const next = packed.nodes[i*8+7];
            expect(next).to.be.within(i+1,packed.nodeCount);
            if (packed.nodes[i*8+3] !== 0xffffffff) { leaves++; expect(next).to.equal(i+1); }
        }
        expect(leaves).to.equal(t.size);
        packed.nodes.fill(0);
        const rays = new Float32Array([-2,0,0,10,0,0, 1,1,1,0,0,0, 0,0,2,0,1,0]);
        expect([...t.raycastBatch(rays,2).indices]).to.deep.equal([0,0,-1]);
        expect([...t.raycastBatch(rays,1.9).distances]).to.deep.equal([Infinity,0,Infinity]);
        expect(() => t.raycastBatch(rays,-1)).to.throw(RangeError);
        expect(() => t.raycastBatch(rays.subarray(1))).to.throw(RangeError);
        rays[0] = NaN;
        expect(() => t.raycastBatch(rays)).to.throw(RangeError);
        t.insert('huge', box(Number.MAX_VALUE,0,0));
        expect(() => t.packGPU()).to.throw(RangeError);
    });

    it('validates tuple shape, range, output capacity and overlap', () => {
        checkKeys(0); checkKeys(33);
        expect(() => SpatialBatch.morton3D(new Uint32Array([1024,0,0]))).to.throw(RangeError);
        expect(() => SpatialBatch.hash3D(new Int32Array(2))).to.throw(RangeError);
        expect(() => SpatialBatch.hash3D(new Int32Array(3),new Uint32Array(0))).to.throw(RangeError);
    });

    it('SIMD agrees with scalar keys for all tails; low memory falls back', async function () {
        try {
            if (await ComputeContext.initialize({backend:'simd',memory:{wasm:5*65536}}) !== 'simd') this.skip();
            ComputeContext.profiler.reset(); ComputeContext.profiler.enable();
            for (const n of [1,2,3,4,5,6,7,8,65,5001]) checkKeys(n);
            for (const name of ['spatial-morton3d','spatial-hash3d']) {
                const row = ComputeContext.profiler.getStats().find(s => s.operation === name && s.backend === 'simd');
                expect(row.calls).to.be.greaterThan(0);
                expect(row.fallbackCount).to.be.greaterThan(0);
            }
        } finally { ComputeContext.profiler.disable(); ComputeContext.profiler.reset(); ComputeContext.dispose(); }
    });

    it('WebGPU runs hash, Morton and stackless traversal, not JS fallback', async function () {
        if (!globalThis.navigator?.gpu) this.skip();
        try {
            if (await ComputeContext.initialize({backend:'webgpu'}) !== 'webgpu') this.skip();
            ComputeContext.profiler.reset(); ComputeContext.profiler.enable();
            const {xyz,grid,morton,hash} = checkKeys(257);
            expect(await SpatialBatch.morton3DAsync(xyz)).to.deep.equal(morton);
            expect(await SpatialBatch.hash3DAsync(grid)).to.deep.equal(hash);
            const t = new GPUBVH(Array.from({length:83}, (_,item) => ({item,bounds:box(item*4,0,0)})));
            const rays = Float32Array.from(Array.from({length:259}, (_,i) => [i-5,i%3,0,(i%3-1)*3,0,0]).flat());
            for (const limit of [0,1.5,2,Infinity]) {
                expect(await t.raycastBatchAsync(rays,limit)).to.deep.equal(t.raycastBatch(rays,limit));
            }
            for (const name of ['spatial-morton3d','spatial-hash3d','spatial-raycast']) {
                const row = ComputeContext.profiler.getStats().find(s => s.operation === name && s.backend === 'webgpu');
                expect(row.calls).to.be.greaterThan(0);
                expect(row.fallbackCount).to.equal(0);
            }
        } finally { ComputeContext.profiler.disable(); ComputeContext.profiler.reset(); ComputeContext.dispose(); }
    });
});
