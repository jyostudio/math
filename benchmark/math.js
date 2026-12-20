import { performance } from 'node:perf_hooks';
import { BoundingBox, BVH, Curve, CurveKey, CurveTangent, Intersection, Matrix, Noise, Quaternion,
    Random, Ray, Triangle3, Vector3 } from '@jyostudio/math';

// 使用固定输入和结果校验和，排除生成数据和构建索引的时间。
const rng = new Random(42, 'xoshiro128**');
const curve = new Curve();
for (let i = 0; i < 1024; i++) curve.keys.add(new CurveKey(i, Math.sin(i * .02)));
curve.computeTangents(CurveTangent.smooth);
const sampler = curve.createSampler();
const matrix = Matrix.createFromQuaternion(Quaternion.fromEuler(0.4, 0.6, 1.2));
matrix.translation = new Vector3(1, 2, 3);
const out = new Matrix();
const ray = new Ray(new Vector3(0.2, 0.2, 5), Vector3.forward);
const triangle = new Triangle3(Vector3.zero, Vector3.unitX, Vector3.unitY);
const boxes = Array.from({ length: 1024 }, () => {
    const p = new Vector3(rng.nextFloat(-5, 5), rng.nextFloat(-5, 5), rng.nextFloat(-5, 5));
    return new BoundingBox(p, Vector3.add(p, Vector3.one));
});
const bvh = new BVH(boxes.map((bounds, item) => ({ item, bounds })));
/**
 * 逐一测试射线与所有包围盒的相交距离，取得最近值。
 * @returns 最近相交距离；无相交时为 `Infinity`。
 */
const brute = () => {
    let nearest = Infinity;
    for (const box of boxes) nearest = Math.min(nearest, ray.intersects(box) ?? Infinity);
    return nearest;
};
/**
 * 通过 BVH 查询射线最近命中的包围盒距离。
 * @returns 最近相交距离；无命中时为 `Infinity`。
 */
const indexed = () => bvh.raycastFirst(ray)?.distance ?? Infinity;
if (indexed() !== brute()) throw new Error('BVH 与遍历不一致');

const rows = [];
/**
 * 运行一项基准测试，记录中位单次耗时与结果校验和。
 * @param name 基准项名称。
 * @param count 每个样本内重复调用待测函数的次数。
 * @param fn 接收迭代索引并返回数值校验和的待测函数。
 */
function measure(name, count, fn) {
    let sum = 0;
    const samples = [];
    for (let j = 0; j < 9; ++j) {
        const start = performance.now();
        for (let i = 0; i < count; ++i) sum += fn(i);
        if (j > 1) samples.push((performance.now() - start) * 1000 / count);
    }
    if (!Number.isFinite(sum)) throw new Error(`非有限基准结果: ${name}`);
    rows.push({ name, 'median µs/op': Number(samples.sort((a, b) => a - b)[3].toFixed(4)), checksum: sum.toFixed(3) });
}
measure('curve.evaluate', 1000, i => curve.evaluate(i + .25));
measure('curve.createSampler', 1000, i => sampler(i + .25));
measure('ray / 1024 boxes', 10, brute);
measure('ray / BVH', 1000, indexed);
measure('ray / triangle', 5000, () => Intersection.rayTriangle(ray, triangle).distance);
measure('matrix.invertRigid', 10000, () => Matrix.invertRigid(matrix, out).m41);
measure('noise.simplex3', 10000, i => Noise.simplex3(i / 100, .2, .3));
console.table(rows);
