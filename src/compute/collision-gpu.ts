/// <reference types="@webgpu/types" preserve="true" />
import { checkStorage, type GPURecorder } from './gpu.js';

/** 单条记录在左侧、右侧，或两侧均为 count 条。 */
export type CollisionBroadcast = 'left' | 'right' | 'none';
// 不能反向加载按需动态引入本模块的 CPU 入口，否则在单文件构建中会出现初始化环。
const collisionLayout = {
    rayTriangle: [6, 9, 1], raySphere: [6, 4, 1], rayBox: [6, 6, 1], rayCapsule: [6, 7, 1],
    sphereSphere: [4, 4, 1], sphereBox: [4, 6, 1], boxBox: [6, 6, 1],
    pointTriangleDistance: [3, 9, 1], closestPointOnTriangle: [3, 9, 3]
} as const;
/** 支持的 GPU 碰撞批查询名称。 */
type Query = keyof typeof collisionLayout;

// 按整数读取原始位以检测非有限值，避免 GPU 快速数学优化对 NaN 比较的影响。
const shared = `
@group(0) @binding(0) var<storage,read> a: array<u32>;
@group(0) @binding(1) var<storage,read> b: array<u32>;
@group(0) @binding(2) var<storage,read_write> dst: array<u32>;
@group(0) @binding(3) var<uniform> params: vec4u;
const miss = 3.402823466e38f;
fn left3(i: u32) -> vec3f { return bitcast<vec3f>(vec3u(a[i], a[i+1], a[i+2])); }
fn right3(i: u32) -> vec3f { return bitcast<vec3f>(vec3u(b[i], b[i+1], b[i+2])); }
fn direction(x: vec3f) -> vec3f {
    let scale = max(max(abs(x.x),abs(x.y)),abs(x.z));
    if (scale == 0) { return vec3f(0); }
    let v = x / scale;
    return v / length(v);
}
`;
const sphere = `
fn ball(p: vec3f, d: vec3f, r: f32) -> f32 {
    if (r < 0) { return miss; }
    if (length(p) <= r) { return 0; }
    let s = -dot(p, d);
    if (s < 0 || all(d == vec3f(0))) { return miss; }
    let h = length(cross(p, d));
    if (h > r) { return miss; }
    return max(0., s - sqrt((r-h)*(r+h)));
}
`;
const rays = {
    raySphere: `return ball(origin - lo, d, bitcast<f32>(b[j+3]));`,
    rayBox: `
    let hi = right3(j+3);
    if (any(lo > hi)) { return miss; }
    var near = 0.; var far = miss;
    for (var k = 0u; k < 3; k++) {
        if (d[k] == 0.) {
            if (origin[k] < lo[k] || origin[k] > hi[k]) { return miss; }
        } else {
            let t0 = (lo[k] - origin[k]) / d[k];
            let t1 = (hi[k] - origin[k]) / d[k];
            near = max(near, min(t0, t1)); far = min(far, max(t0, t1));
        }
    }
    return select(miss, near, near <= far);`,
    rayTriangle: `
    let ab = right3(j+3) - lo; let ac = right3(j+6) - lo;
    let p = cross(d, ac); let det = dot(ab, p);
    if (det == 0.) { return miss; }
    let offset = origin - lo; let q = cross(offset, ab);
    let v = dot(offset, p) * sign(det); let w = dot(d, q) * sign(det);
    if (v < 0 || w < 0 || v + w > abs(det)) { return miss; }
    let t = dot(ac, q) / det;
    return select(miss, max(0.,t), t >= 0.);`,
    rayCapsule: `
    let hi = right3(j+3); let r = bitcast<f32>(b[j+6]);
    if (r < 0) { return miss; }
    let p = origin - lo; let ab = hi - lo; let height = length(ab);
    var best = ball(p, d, r);
    if (height == 0 || best == 0) { return best; }
    best = min(best, ball(origin - hi, d, r));
    let axis = ab / height; let h = dot(p, axis); let rate = dot(d, axis);
    let radial = p - h * axis; let velocity = d - rate * axis; let speed = length(velocity);
    if (h >= 0 && h <= height && length(radial) <= r) { return 0; }
    if (speed > 0) {
        let distance = ball(radial, velocity / speed, r);
        if (distance < miss) {
            let t = distance / speed; let level = h + rate * t;
            if (level >= 0 && level <= height) { best = min(best, t); }
        }
    }
    return best;`
};
const masks = {
    sphereSphere: `let r = bitcast<f32>(a[i+3]); let s = bitcast<f32>(b[j+3]);
    let hit = r >= 0 && s >= 0 && length(x-y) <= r+s;`,
    sphereBox: `let hi = right3(j+3);
    let hit = all(y <= hi) && length(max(max(y-x,x-hi),vec3f(0))) <= bitcast<f32>(a[i+3]);`,
    boxBox: `let hi = left3(i+3); let top = right3(j+3);
    let hit = all(x <= hi) && all(y <= top) && all(x <= top) && all(y <= hi);`
};
const triangle = `
fn edge(p: vec3f, u: vec3f, v: vec3f) -> vec3f {
    let axis = v - u; let d = dot(axis, axis); let s = dot(p-u, axis);
    if (d == 0 || s <= 0) { return u; }
    if (s >= d) { return v; }
    return u + axis * (s / d);
}
fn closest(p: vec3f, x: vec3f, y: vec3f, z: vec3f) -> vec3f {
    let ab = y-x; let ac = z-x; let ap = p-x; let n = cross(ab, ac); let nn = dot(n,n);
    let v = dot(cross(ap, ac), n); let w = dot(cross(ab, ap), n);
    if (nn > 0 && v >= 0 && w >= 0 && v+w <= nn) { return p - n * (dot(ap,n) / nn); }
    let s = edge(p,x,y); let t = edge(p,y,z); let u = edge(p,z,x);
    let ds = dot(s-p,s-p); let dt = dot(t-p,t-p); let du = dot(u-p,u-p);
    if (ds <= dt && ds <= du) { return s; }
    return select(u,t,dt <= du);
}
`;

/**
 * 生成指定碰撞查询的 WGSL 计算着色器源码，包含广播步长、非有限值检测与结果编码。
 * @param op 碰撞查询名称。
 * @returns 完整的 WGSL 着色器源码字符串。
 */
function shader(op: Query): string {
    const [aw, bw, width] = collisionLayout[op];
    let helper = '', body: string, invalid: string;
    if (op === 'pointTriangleDistance' || op === 'closestPointOnTriangle') {
        invalid = '0x7fc00000u';
        helper = triangle;
        body = `let q = closest(x, y, right3(j+3), right3(j+6));\n    ` + (width === 1 ?
            'dst[k] = bitcast<u32>(length(x-q));' :
            'dst[k] = bitcast<u32>(q.x); dst[k+1] = bitcast<u32>(q.y); dst[k+2] = bitcast<u32>(q.z);');
    } else if (op === 'sphereSphere' || op === 'sphereBox' || op === 'boxBox') {
        invalid = '0u';
        body = `${masks[op]}\n    dst[k] = select(0u, 1u, hit);`;
    } else {
        invalid = '0x7f800000u';
        helper = (op === 'raySphere' || op === 'rayCapsule' ? sphere : '') + `
fn ray(origin: vec3f, d: vec3f, lo: vec3f, j: u32) -> f32 {
    ${rays[op]}
}`;
        body = `let t = ray(x, direction(left3(i+3)), y, j);
    dst[k] = select(0x7f800000u, bitcast<u32>(t), t < miss);`;
    }
    return `${shared}${helper}
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let tid = id.x + id.y * params.w;
    if (tid >= params.x) { return; }
    let i = tid * params.y; let j = tid * params.z; let k = tid * ${width}u;
    var bits = 0u;
    for (var index = 0u; index < ${aw}; index++) { bits = max(bits, a[i+index] & 0x7fffffffu); }
    for (var index = 0u; index < ${bw}; index++) { bits = max(bits, b[j+index] & 0x7fffffffu); }
    if (bits >= 0x7f800000u) {
        ${Array.from({length: width}, (_, l) => `dst[k+${l}] = ${invalid};`).join(' ')} return;
    }
    let x = left3(i); let y = right3(j);
    ${body}
}`;
}

/** 按查询名称缓存已生成的 WGSL 着色器源码。 */
const programs = new Map<Query, string>();
/**
 * 创建常驻 GPU 碰撞查询执行器：(左缓冲, 右缓冲, 输出缓冲, count, broadcast = 'none')。
 * 所有缓冲须含 `STORAGE` 用途，输入为与 `CollisionBatch` 相同的紧密 f32 记录；输出为 f32 距离/坐标或 u32 掩码，不能与输入相同。
 * 传 `'left'` 用一条左记录测试 `count` 个右形体，`'right'` 则相反；不从缓冲容量猜测记录数。
 * @param rec GPU 调度记录器。
 * @returns 包含九种常驻碰撞查询方法的对象；每个方法接收左缓冲、右缓冲、输出缓冲、记录数及可选广播模式。
 */
export function createCollisionGPU(rec: GPURecorder) {
    /**
     * 为指定查询创建 GPU 执行函数：校验参数与缓冲区用途，缓存 WGSL 源码并录制计算调度。
     * @param op 要绑定的碰撞查询名称。
     * @returns 接收 `(left, right, out, count, broadcast?)` 的执行函数；校验失败时抛出异常，成功时无返回值。
     */
    function bind(op: Query) {
        return (left: GPUBuffer, right: GPUBuffer, out: GPUBuffer, count: number, broadcast: CollisionBroadcast = 'none'): void => {
            if (!Number.isSafeInteger(count) || count < 0 || count > 0xffffffff) throw new RangeError('碰撞记录数无效。');
            if (broadcast !== 'none' && broadcast !== 'left' && broadcast !== 'right') throw new TypeError('无效的广播模式。');
            if (left === out || right === out) throw new TypeError('碰撞输出不得与输入共用缓冲区。');
            if (!count) return;
            const [aw, bw, width] = collisionLayout[op];
            const da = broadcast === 'left' ? 0 : aw, db = broadcast === 'right' ? 0 : bw;
            checkStorage(left, ((count - 1) * da + aw) * 4);
            checkStorage(right, ((count - 1) * db + bw) * 4);
            checkStorage(out, count * width * 4);
            const limit = rec.device.limits.maxComputeWorkgroupsPerDimension;
            const gx = Math.min(Math.ceil(count / 64), limit), gy = Math.ceil(count / (64 * gx));
            if (gy > limit) throw new RangeError('碰撞调度超出设备限制。');
            let code = programs.get(op);
            if (!code) programs.set(op, code = shader(op));
            rec.dispatch({ key: `collision.${op}`, code, bindings: [left, right, out], groups: [gx, gy],
                params: new Uint32Array([count, da, db, gx * 64]) });
        };
    }
    return {
        /**
         * 射线与双面三角形 → f32 世界距离，未命中 +Infinity。
         * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
         * @param right 只读右输入缓冲区，每条三角形 9 个 f32（三个顶点 xyz）。
         * @param out 只写输出缓冲区，每条 1 个 f32 距离。
         * @param count 记录数量。
         * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
         */
        rayTriangle: bind('rayTriangle'),
        /**
         * 射线与球 → f32 世界距离。
         * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
         * @param right 只读右输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
         * @param out 只写输出缓冲区，每条 1 个 f32 距离。
         * @param count 记录数量。
         * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
         */
        raySphere: bind('raySphere'),
        /**
         * 射线与轴对齐盒 → f32 世界距离。
         * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
         * @param right 只读右输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
         * @param out 只写输出缓冲区，每条 1 个 f32 距离。
         * @param count 记录数量。
         * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
         */
        rayBox: bind('rayBox'),
        /**
         * 射线与胶囊 → f32 世界距离。
         * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
         * @param right 只读右输入缓冲区，每条胶囊 7 个 f32（两端点 xyz 与半径）。
         * @param out 只写输出缓冲区，每条 1 个 f32 距离。
         * @param count 记录数量。
         * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
         */
        rayCapsule: bind('rayCapsule'),
        /**
         * 球与球 → u32 相交掩码。
         * @param left 只读左输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
         * @param right 只读右输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
         * @param out 只写输出缓冲区，每条 1 个 u32 掩码。
         * @param count 记录数量。
         * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
         */
        sphereSphere: bind('sphereSphere'),
        /**
         * 球与轴对齐盒 → u32 相交掩码。
         * @param left 只读左输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
         * @param right 只读右输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
         * @param out 只写输出缓冲区，每条 1 个 u32 掩码。
         * @param count 记录数量。
         * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
         */
        sphereBox: bind('sphereBox'),
        /**
         * 轴对齐盒与轴对齐盒 → u32 相交掩码。
         * @param left 只读左输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
         * @param right 只读右输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
         * @param out 只写输出缓冲区，每条 1 个 u32 掩码。
         * @param count 记录数量。
         * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
         */
        boxBox: bind('boxBox'),
        /**
         * 点与三角形 → f32 距离。
         * @param left 只读左输入缓冲区，每条点 3 个 f32（xyz）。
         * @param right 只读右输入缓冲区，每条三角形 9 个 f32（三个顶点 xyz）。
         * @param out 只写输出缓冲区，每条 1 个 f32 距离。
         * @param count 记录数量。
         * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
         */
        pointTriangleDistance: bind('pointTriangleDistance'),
        /**
         * 点与三角形 → 每条 3 个 f32 最近点坐标。
         * @param left 只读左输入缓冲区，每条点 3 个 f32（xyz）。
         * @param right 只读右输入缓冲区，每条三角形 9 个 f32（三个顶点 xyz）。
         * @param out 只写输出缓冲区，每条 3 个 f32（最近点 xyz）。
         * @param count 记录数量。
         * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
         */
        closestPointOnTriangle: bind('closestPointOnTriangle')
    };
}
