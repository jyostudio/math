/// <reference types="@webgpu/types" preserve="true" />

import type { Matrix } from '../matrix.js';
import type { PairOperation } from './batch-types.js';
import { checkStorage, type GPURecorder } from '../compute/gpu.js';

const GROUP_SIZE = 64;

// 按操作编译入口；初始化和仅使用 transform 的场景无需创建成对运算管线。
/**
 * 为指定成对运算生成对应的 WGSL 计算着色器源码。
 * @param op 成对运算名称。
 * @returns 可直接提交给 WebGPU 管线的 WGSL 源码字符串。
 */
function pairShader(op: PairOperation) {
    /**
     * 生成按记录下标从指定输入数组读取 vec4f 的 WGSL 辅助函数。
     * @param name 输入数组变量名（`A` 或 `B`）。
     * @returns 载入函数 `load<name>` 的 WGSL 源码片段。
     */
    const load = (name: string) => `
        fn load${name}(k: u32, width: u32) -> vec4f {
            var v = vec4f(${name}[k], ${name}[k+1u], 0.0, 0.0);
            if (width >= 3u) { v.z = ${name}[k+2u]; }
            if (width == 4u) { v.w = ${name}[k+3u]; }
            return v;
        }`;
    const body: Record<PairOperation, string> = {
        add: 'store(k, loadA(k, p.width) + loadB(k, p.width));',
        dot: 'dst[i] = bitcast<u32>(dot(loadA(k, p.width), loadB(k, p.width)));',
        normalize: `
            let v = loadA(k, p.width);
            let a = abs(v);
            let scale = max(max(a.x, a.y), max(a.z, a.w));
            if (scale == 0.0) {
                // WGSL 禁止使用 NaN 常量，直接写入静默 NaN 的位模式。
                for (var j = 0u; j < p.width; j++) { dst[k+j] = 0x7fc00000u; }
            } else {
                // 先按最大分量归一化，避免大/小 f32 向量的长度平方溢出或下溢。
                store(k, normalize(v / scale));
            }`,
        cross: 'store(k, vec4f(cross(loadA(k, 3u).xyz, loadB(k, 3u).xyz), 0.0));',
        rotate: `
            let v = loadA(k, 3u).xyz;
            let q = loadB(i * 4u, 4u);
            let t = 2.0 * cross(q.xyz, v);
            store(k, vec4f(v + q.w * t + cross(q.xyz, t), 0.0));`,
        quaternion: `
            let a = loadA(k, 4u);
            let b = loadB(k, 4u);
            store(k, vec4f(a.xyz * b.w + b.xyz * a.w + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)));`,
        matrix: `
            // 行主序 A * B：输出的每一行都是 B 的转置乘以 A 的一行。
            let bt = mat4x4f(loadB(k, 4u), loadB(k+4u, 4u), loadB(k+8u, 4u), loadB(k+12u, 4u));
            for (var row = k; row < k+16u; row += 4u) {
                store(row, bt * loadA(row, 4u));
            }`
    };
    return `
        struct Params { matrix: mat4x4f, count: u32, width: u32 }
        @group(0) @binding(${op === 'normalize' ? 2 : 3}) var<uniform> p: Params;
        @group(0) @binding(0) var<storage, read_write> dst: array<u32>;
        @group(0) @binding(1) var<storage, read> A: array<f32>;
        ${op === 'normalize' ? '' : '@group(0) @binding(2) var<storage, read> B: array<f32>;'}
        ${load('A')}
        ${op === 'normalize' ? '' : load('B')}
        fn store(k: u32, v: vec4f) {
            let bits = bitcast<vec4u>(v);
            dst[k] = bits.x;
            dst[k+1u] = bits.y;
            if (p.width >= 3u) { dst[k+2u] = bits.z; }
            if (p.width >= 4u) { dst[k+3u] = bits.w; }
        }
        @compute @workgroup_size(${GROUP_SIZE})
        fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
            let i = id.y * groups.x * ${GROUP_SIZE}u + id.x;
            if (i >= p.count) { return; }
            let k = i * p.width;
            ${body[op]}
        }
    `;
}

/**
 * 生成批量矩阵变换的 WGSL 计算着色器源码；原地版本仅绑定一个可读写缓冲区。
 * @param inPlace 是否对同一缓冲区原地读写。
 * @returns 可直接提交给 WebGPU 管线的 WGSL 源码字符串。
 */
function transformShader(inPlace: boolean) {
    // WebGPU 禁止读取与可写绑定重叠。原地调用在写入前先读出整条记录，因此只需一个存储绑定。
    const src = inPlace ? 'dst' : 'src';
    return `
        struct Params { matrix: mat4x4f, count: u32, width: u32 }
        @group(0) @binding(${inPlace ? 1 : 2}) var<uniform> p: Params;
        @group(0) @binding(0) var<storage, read_write> dst: array<f32>;
        ${inPlace ? '' : '@group(0) @binding(1) var<storage, read> src: array<f32>;'}

        @compute @workgroup_size(${GROUP_SIZE})
        fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
            let i = id.y * groups.x * ${GROUP_SIZE}u + id.x;
            if (i >= p.count) { return; }
            // 使用标量索引以保持紧密 xyz 记录的 12 字节步长。
            let k = i * p.width;
            var v = vec4f(${src}[k], ${src}[k+1u], 0.0, 1.0);
            if (p.width >= 3u) { v.z = ${src}[k+2u]; }
            if (p.width == 4u) { v.w = ${src}[k+3u]; }
            // 行主序的 Matrix 数据在 WGSL 列主序布局下等价于转置后的矩阵。
            let q = p.matrix * v;
            dst[k] = q.x;
            dst[k+1u] = q.y;
            if (p.width >= 3u) { dst[k+2u] = q.z; }
            if (p.width == 4u) { dst[k+3u] = q.w; }
        }
    `;
}

/** 已生成的着色器源码缓存，键包含运算名称及是否原地执行。 */
const sources = new Map<string, string>();

/**
 * 供即时调用、常驻命令批和 CPU 异步读回共用的内核：记录一次向量或矩阵批量运算所需的 GPU 派发。
 * @param rec GPU 命令记录器。
 * @param operation 要执行的运算：成对运算名称或 `transform`。
 * @param source 第一个输入 GPUBuffer。
 * @param right 第二个输入 GPUBuffer；`normalize` 与 `transform` 等单目运算传 `undefined`。
 * @param out 接收结果的输出 GPUBuffer；除 `transform` 原地模式外须与输入独立。
 * @param count 记录数量；为 0 时不提交任何工作。
 * @param width 每条记录的分量数，须为 2、3、4 或 16。
 * @param matrix 可选的 4×4 矩阵的 16 个分量，供 `transform` 运算使用。
 */
export function recordVector(rec: GPURecorder, operation: PairOperation | 'transform', source: GPUBuffer,
    right: GPUBuffer | undefined, out: GPUBuffer, count: number, width: number, matrix?: ArrayLike<number>) {
    if (!Number.isSafeInteger(count) || count < 0 || ![2, 3, 4, 16].includes(width)) throw new RangeError('无效的向量数量或维度。');
    if (!count) return;
    const bytes = count * width * 4;
    checkStorage(source, bytes);
    checkStorage(out, operation === 'dot' ? count * 4 : bytes);
    if (right) checkStorage(right, operation === 'rotate' ? count * 16 : bytes);
    if (operation !== 'transform' && (out === source || out === right)) throw new TypeError('输出缓冲区必须独立。');
    const params = new Float32Array(20);
    if (matrix) params.set(matrix);
    new Uint32Array(params.buffer, 64, 2).set([count, width]);
    const key = 'vector.' + operation + (out === source ? '.inPlace' : '');
    let code = sources.get(key);
    if (!code) {
        code = operation === 'transform' ? transformShader(out === source) : pairShader(operation);
        sources.set(key, code);
    }
    const groups = Math.ceil(count / GROUP_SIZE);
    const x = Math.min(groups, rec.device.limits.maxComputeWorkgroupsPerDimension);
    rec.dispatch({ key, code, groups: [x, Math.ceil(groups / x)], params,
        bindings: out === source ? [out] : right ? [out, source, right] : [out, source] });
}

/** 向量与矩阵批量运算支持的记录宽度。 */
type Width = 2 | 3 | 4;
/**
 * 校验并返回向量维度。
 * @param width 待校验的维度值。
 * @returns 校验通过的宽度 2、3 或 4。
 */
function dimension(width: Width) {
    if (width !== 2 && width !== 3 && width !== 4) throw new RangeError('需要 2、3 或 4 个分量。');
    return width;
}

/**
 * 为给定 GPU 命令记录器创建向量与矩阵批量运算接口。
 * @param rec 接收计算派发的 GPU 记录器。
 * @returns 提供 `transform`、`add`、`dot`、`normalize`、`cross`、`rotate`、`multiplyMatrices` 与 `multiplyQuaternions` 方法的运算对象。
 */
export function createVectorGPU(rec: GPURecorder) {
    return {
        /**
         * 记录批量 4×4 矩阵变换。
         * @param source 输入 GPUBuffer。
         * @param matrix 4×4 矩阵或含 16 个分量的数组（如带 `values` 的 Matrix）。
         * @param out 接收结果的输出 GPUBuffer；允许与 `source` 相同以原地写入。
         * @param count 记录数量。
         * @param width 每条记录的分量数，默认 3。
         */
        transform(source: GPUBuffer, matrix: Matrix | ArrayLike<number>, out: GPUBuffer, count: number, width: Width = 3) {
            const values = 'length' in matrix ? matrix : matrix.values;
            if (values.length !== 16) throw new RangeError('需要 4×4 矩阵。');
            recordVector(rec, 'transform', source, undefined, out, count, dimension(width), values);
        },
        /**
         * 记录批量向量加法 `a + b`。
         * @param a 第一个输入 GPUBuffer。
         * @param b 第二个输入 GPUBuffer。
         * @param out 接收结果的输出 GPUBuffer，须与输入独立。
         * @param count 记录数量。
         * @param width 每条记录的分量数，默认 3。
         */
        add(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number, width: Width = 3) {
            recordVector(rec, 'add', a, b, out, count, dimension(width));
        },
        /**
         * 记录批量向量点积，每对记录向输出写入一个 f32 标量。
         * @param a 第一个输入 GPUBuffer。
         * @param b 第二个输入 GPUBuffer。
         * @param out 接收标量结果的输出 GPUBuffer，须与输入独立。
         * @param count 记录数量。
         * @param width 每条记录的分量数，默认 3。
         */
        dot(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number, width: Width = 3) {
            recordVector(rec, 'dot', a, b, out, count, dimension(width));
        },
        /**
         * 记录批量向量归一化；零向量写入 NaN 位模式。
         * @param source 输入 GPUBuffer。
         * @param out 接收结果的输出 GPUBuffer，须与输入独立。
         * @param count 记录数量。
         * @param width 每条记录的分量数，默认 3。
         */
        normalize(source: GPUBuffer, out: GPUBuffer, count: number, width: Width = 3) {
            recordVector(rec, 'normalize', source, undefined, out, count, dimension(width));
        },
        /**
         * 记录批量三维叉积。
         * @param a 左侧三维向量输入 GPUBuffer。
         * @param b 右侧三维向量输入 GPUBuffer。
         * @param out 接收结果的输出 GPUBuffer，须与输入独立。
         * @param count 记录数量。
         */
        cross(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number) {
            recordVector(rec, 'cross', a, b, out, count, 3);
        },
        /**
         * 记录用四元数批量旋转三维点。
         * @param points 待旋转的三维点输入 GPUBuffer。
         * @param rotations xyzw 四元数输入 GPUBuffer。
         * @param out 接收结果的输出 GPUBuffer，须与输入独立。
         * @param count 记录数量。
         */
        rotate(points: GPUBuffer, rotations: GPUBuffer, out: GPUBuffer, count: number) {
            recordVector(rec, 'rotate', points, rotations, out, count, 3);
        },
        /**
         * 记录批量行主序 4×4 矩阵乘法。
         * @param a 左侧矩阵输入 GPUBuffer。
         * @param b 右侧矩阵输入 GPUBuffer。
         * @param out 接收结果的输出 GPUBuffer，须与输入独立。
         * @param count 记录数量。
         */
        multiplyMatrices(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number) {
            recordVector(rec, 'matrix', a, b, out, count, 16);
        },
        /**
         * 记录批量 xyzw 四元数 Hamilton 乘法。
         * @param a 左侧四元数输入 GPUBuffer。
         * @param b 右侧四元数输入 GPUBuffer。
         * @param out 接收结果的输出 GPUBuffer，须与输入独立。
         * @param count 记录数量。
         */
        multiplyQuaternions(a: GPUBuffer, b: GPUBuffer, out: GPUBuffer, count: number) {
            recordVector(rec, 'quaternion', a, b, out, count, 4);
        }
    };
}
