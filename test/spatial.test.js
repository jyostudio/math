import { expect } from 'chai';
import {
    AABB2, BoundingBox, Ray, Vector2, Vector3, SpatialHash2D, SpatialHash3D,
    UniformGrid, QuadTree, Octree, BVH, DynamicAABBTree, KDTree, SweepAndPrune, MortonCode
} from '../dist/index.js';

/**
 * 创建固定种子的线性同余伪随机整数生成器。
 * @param seed 无符号 32 位种子初值。
 * @returns 返回闭包 `n => integer`，生成 [0, n) 区间内的伪随机整数。
 */
function random(seed) {
    return n => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return Math.floor(seed * n / 2 ** 32);
    };
}

/**
 * 数值升序比较器，供 `sort` 使用。
 * @param a 第一个数值。
 * @param b 第二个数值。
 * @returns 两数之差，负值表示 a 应排在 b 前。
 */
const ascending = (a, b) => a - b;
/**
 * 构造中心在 (a, b) 之间、各轴立方体形状的包围盒。
 * @param a 最小角点三个坐标的统一值。
 * @param b 最大角点三个坐标的统一值。
 * @returns 覆盖 [a, b] 立方区域的 BoundingBox。
 */
const cube = (a, b) => new BoundingBox(new Vector3(a, a, a), new Vector3(b, b, b));
/**
 * 构造覆盖 [a, b] 方形区域的二维轴对齐包围盒。
 * @param a 最小角点两个坐标的统一值。
 * @param b 最大角点两个坐标的统一值。
 * @returns 覆盖 [a, b] 方形区域的 AABB2。
 */
const square = (a, b) => new AABB2(new Vector2(a, a), new Vector2(b, b));
/**
 * 返回与维度对应的坐标轴名称列表。
 * @param d 空间维度，2 或 3。
 * @returns 二维时为 `['x', 'y']`，否则为 `['x', 'y', 'z']`。
 */
const axes = d => d === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
/**
 * 按闭区间语义判断两个包围盒在指定维度上是否重叠或相切。
 * @param a 第一个包围盒（含 `min`、`max` 坐标对象）。
 * @param b 第二个包围盒。
 * @param d 参与比较的维度，2 或 3。
 * @returns 所有轴均满足区间重叠时返回 true。
 */
const overlap = (a, b, d) => axes(d).every(k => a.max[k] >= b.min[k] && a.min[k] <= b.max[k]);

/**
 * 使用随机数生成器产生位置在 [-15, 14]、边长在 [0, 7) 内的随机包围盒描述。
 * @param d 空间维度，2 或 3。
 * @param rand 以整数上界为参数的随机整数函数。
 * @returns 含 `min`、`max` 坐标映射的包围盒描述对象。
 */
function randomBox(d, rand) {
    const min = {}, max = {};
    for (const k of axes(d)) {
        min[k] = rand(29) - 15;
        max[k] = min[k] + rand(7);
    }
    return { min, max };
}

describe('Spatial indices', () => {
    for (const d of [2, 3]) {
        const bounds = d === 2 ? square : cube;
        const world = bounds(-20, 20);
        const factories = [
            () => new UniformGrid(world, 3),
            () => new SweepAndPrune(d, d - 1),
            ...(d === 2
                ? [() => new SpatialHash2D(2.5), () => new QuadTree(world, 2)]
                : [() => new SpatialHash3D(2.5), () => new Octree(world, 2), () => new BVH(), () => new DynamicAABBTree()])
        ];

        for (const create of factories) {
            it(`${create().constructor.name} (${d}D) matches brute force across edits and edge contacts`, () => {
                const index = create(), items = new Map(), rand = random(0x2d501 + d);
                expect(index.update(-1, world)).to.equal(false);
                expect(index.remove(-1)).to.equal(false);
                /**
                 * 将编号与包围盒写入参考映射并插入空间索引。
                 * @param id 条目编号。
                 * @param b 待插入的包围盒描述对象。
                 */
                const put = (id, b) => { items.set(id, b); index.insert(id, b); };
                for (let i = 0; i < 160; i++) put(i, randomBox(d, rand));
                put(160, bounds(-4, 0));
                put(161, bounds(0, 4));
                put(162, bounds(0, 0));
                put(163, bounds(-12, 12));
                put(163, bounds(-3, 3));
                /**
                 * 用朴素遍历参考映射的方式计算与查询盒重叠的编号升序列表。
                 * @param box 查询用包围盒描述对象。
                 * @returns 升序排列的匹配条目编号数组。
                 */
                const brute = box => [...items].filter(([, b]) => overlap(b, box, d)).map(([id]) => id).sort(ascending);
                /**
                 * 断言索引大小以及多次随机/边界查询结果与暴力参考一致。
                 */
                const check = () => {
                    expect(index.size).to.equal(items.size);
                    for (let i = 0; i < 28; i++) {
                        const q = randomBox(d, rand);
                        expect(index.query(q).sort(ascending)).to.deep.equal(brute(q));
                    }
                    expect(index.queryPoint(bounds(0, 0).min).sort(ascending)).to.deep.equal(brute(bounds(0, 0)));
                    expect(index.query(bounds(-1e8, 1e8)).sort(ascending)).to.deep.equal(brute(world));
                    expect(index.query(bounds(40, 41))).to.deep.equal([]);
                    if (index instanceof SweepAndPrune) {
                        const expected = [];
                        for (const [id, b] of items) {
                            for (const [j, other] of items) if (id < j && overlap(b, other, d)) expected.push(`${id}-${j}`);
                        }
                        expect(index.queryPairs().map(pair => pair.sort(ascending).join('-')).sort()).to.deep.equal(expected.sort());
                    }
                };
                check();
                for (let i = 0; i < 160; i += 2) {
                    if (i % 4) {
                        const next = randomBox(d, rand);
                        expect(index.update(i, next)).to.equal(true);
                        items.set(i, next);
                    } else {
                        items.delete(i);
                        expect(index.remove(i)).to.equal(true);
                        expect(index.has(i)).to.equal(false);
                    }
                }
                check();
                index.clear();
                expect(index.size).to.equal(0);
                expect(index.query(world)).to.deep.equal([]);
                const source = bounds(-1, 1);
                index.insert(0, source);
                source.min.x = 1;
                expect(index.queryPoint(bounds(0, 0).min)).to.deep.equal([0]);
            });
        }

        it(`KDTree (${d}D) nearest, k-nearest, radius and range match brute force`, () => {
            const tree = new KDTree(d), samples = new Map(), rand = random(0xf712 + d);
            const origin = bounds(0, 0).min;
            expect(tree.nearest(origin)).to.equal(null);
            for (let id = 0; id < 180; id++) {
                const point = randomBox(d, rand).min;
                samples.set(id, point);
                tree.insert(id, point);
            }
            for (let i = 0; i < 40; i++) {
                const box = randomBox(d, rand), target = box.min;
                /**
                 * 计算采样点到目标查询点的欧氏距离。
                 * @param p 采样点坐标对象。
                 * @returns 该点到 `target` 的距离。
                 */
                const distance = p => Math.hypot(...axes(d).map(k => p[k] - target[k]));
                const ranked = [...samples].map(([id, p]) => [id, distance(p)]).sort((a, b) => a[1] - b[1]);
                const expected = ranked.filter(([, n]) => n <= 9).map(([id]) => id);
                expect(tree.nearest(target)).to.equal(ranked[0][0]);
                expect(tree.kNearest(target, 7, 9)).to.deep.equal(expected.slice(0, 7));
                expect(tree.queryRadius(target, 9)).to.deep.equal(expected);
                expect(tree.query(box).sort(ascending)).to.deep.equal([...samples].filter(([, p]) => overlap({ min: p, max: p }, box, d)).map(([id]) => id));
                if (i % 5 === 0) {
                    expect(tree.remove(i)).to.equal(true);
                    samples.delete(i);
                    expect(tree.update(i + 1, target)).to.equal(true);
                    samples.set(i + 1, target);
                }
            }
            tree.clear();
            tree.insert(2, origin).insert(1, origin);
            expect(tree.queryRadius(origin, 0)).to.deep.equal([2, 1]);
            expect(tree.nearest(origin)).to.equal(2);
            expect(tree.kNearest(origin, 0)).to.deep.equal([]);
            expect(tree.nearest(bounds(1, 1).min, 0.5)).to.equal(null);
        });
    }

    for (const Tree of [BVH, DynamicAABBTree]) {
        it(`${Tree.name} prunes ray queries and reports world distances`, () => {
            const tree = new Tree(), rand = random(0x11b7);
            const ray = new Ray(new Vector3(-5, 0, 0), new Vector3(4, 0, 0));
            expect(tree.raycastFirst(ray)).to.equal(null);
            tree.insert('far', cube(0, 4)).insert('near', cube(-2, 0));
            expect(tree.raycast(ray, 3)).to.deep.equal([{ item: 'near', distance: 3 }]);
            expect(tree.raycast(ray, 2.99)).to.deep.equal([]);
            expect(tree.raycastFirst(ray)).to.deep.equal({ item: 'near', distance: 3 });
            expect(tree.raycast(new Ray(new Vector3(1, 2, 2), new Vector3(0, 0, 0)))).to.deep.equal([{ item: 'far', distance: 0 }]);
            tree.clear();
            const boxes = Array.from({ length: 150 }, (_, i) => {
                const b = randomBox(3, rand);
                const box = new BoundingBox(new Vector3(b.min.x, b.min.y, b.min.z), new Vector3(b.max.x, b.max.y, b.max.z));
                tree.insert(i, box);
                return box;
            });
            for (let i = 0; i < 48; i++) {
                const r = new Ray(new Vector3(rand(19) - 9, rand(19) - 9, -16), new Vector3(rand(5) - 2, rand(5) - 2, 5));
                const hits = boxes.map((box, item) => ({ item, distance: r.intersects(box) }))
                    .filter(h => h.distance !== null && h.distance <= 27).sort((a, b) => a.distance - b.distance);
                const actual = tree.raycast(r, 27);
                expect(actual.map(h => h.distance)).to.deep.equal(hits.map(h => h.distance));
                expect(actual.map(h => h.item).sort(ascending)).to.deep.equal(hits.map(h => h.item).sort(ascending));
                expect(tree.raycastFirst(r, 27)).to.deep.equal(actual[0] ?? null);
            }
        });
    }

    it('balances ordered dynamic inserts and filters fat AABB false positives', () => {
        const tree = new DynamicAABBTree(1);
        for (let i = 0; i < 512; i++) tree.insert(i, cube(i, i + 0.25));
        expect(tree.height).to.be.lessThan(18);
        tree.update(8, cube(8.5, 8.75));
        expect(tree.query(cube(8, 8.25))).to.deep.equal([]);
        expect(tree.query(cube(8.7, 8.8))).to.deep.equal([8]);
        for (let i = 0; i < 511; i++) tree.remove(i);
        expect(tree.height).to.equal(0);
        expect(tree.query(cube(500, 520))).to.deep.equal([511]);
    });

    it('rejects invalid or unsafe changes without removing previous entries', () => {
        for (const index of [new QuadTree(square(-1, 1)), new UniformGrid(square(-1, 1)), new SpatialHash2D()]) {
            index.insert('a', square(0, 1));
            expect(() => index.update('a', square(-1e6, 1e6))).to.throw(RangeError);
            expect(index.queryPoint(new Vector2(1, 1))).to.deep.equal(['a']);
        }
        expect(() => new SpatialHash3D(0)).to.throw(RangeError);
        expect(() => new KDTree(3).insert(1, { x: 1, y: 2 })).to.throw(RangeError);
        expect(() => new Octree(cube(-1, 1), 0)).to.throw(RangeError);
        expect(() => new BVH().query({ min: { x: NaN, y: 0, z: 0 }, max: cube(1, 2).max })).to.throw(RangeError);
    });

    it('round-trips unsigned Morton coordinates, including the high bit', () => {
        expect(MortonCode.encode2D(65535, 65535)).to.equal(0xffffffff);
        expect(MortonCode.encode3D(1023, 1023, 1023)).to.equal(0x3fffffff);
        expect(MortonCode.encode2D(2, 1)).to.equal(6);
        expect(MortonCode.encode3D(1, 0, 2)).to.equal(33);
        const rand = random(0x7c013);
        for (let i = 0; i < 200; i++) {
            const x = rand(65536), y = rand(65536), z = rand(1024);
            expect(MortonCode.decode2D(MortonCode.encode2D(x, y))).to.deep.equal({ x, y });
            expect(MortonCode.decode3D(MortonCode.encode3D(x & 1023, y & 1023, z))).to.deep.equal({ x: x & 1023, y: y & 1023, z });
        }
        expect(() => MortonCode.encode3D(1024, 0, 0)).to.throw(RangeError);
        expect(() => MortonCode.decode2D(-1)).to.throw(RangeError);
    });
});
