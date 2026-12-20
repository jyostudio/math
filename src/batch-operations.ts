import { measureJS } from './compute/runtime.js';
import BoundingBox from './bounding-box.js';
import Vector3 from './vector3.js';
import { Vector2Buffer, Vector3Buffer, Vector4Buffer, QuaternionBuffer, MatrixBuffer } from './buffers.js';
import { safeSource, span, type NumericArray, type View } from './internal/batch-types.js';
import { tryPair, tryPairGPU } from './internal/compute-context.js';

/** 2/3/4 维向量批量缓冲区类型的联合。 */
export type VectorBuffer = Vector2Buffer | Vector3Buffer | Vector4Buffer;
/** 批量运算的校验逻辑接受的数值缓冲区构造器联合。 */
type BufferClass = typeof Vector2Buffer | typeof Vector3Buffer | typeof Vector4Buffer |
    typeof QuaternionBuffer | typeof MatrixBuffer;

/**
 * 根据向量缓冲区实例确定其对应的具体缓冲区构造器。
 * @param value 一个 2/3/4 维向量缓冲区。
 * @returns 与 `value` 维度匹配的向量缓冲区类。
 */
function vectorClass(value: VectorBuffer) {
    if (value instanceof Vector2Buffer) return Vector2Buffer;
    if (value instanceof Vector3Buffer) return Vector3Buffer;
    if (value instanceof Vector4Buffer) return Vector4Buffer;
    throw new TypeError('期望向量缓冲区。');
}

/**
 * 校验缓冲区实例类型、视图边界，以及（提供参照视图时）记录数和浮点精度是否一致。
 * @param type 期望的缓冲区构造器。
 * @param value 待校验的缓冲区视图。
 * @param reference 可选的参照视图；提供时要求记录数与浮点精度一致。
 */
function check(type: BufferClass, value: View, reference?: View) {
    if (!(value instanceof type)) throw new TypeError(`期望 ${type.name} 类型的值。`);
    if (value.offset + span(value) > value.data.length) throw new RangeError('缓冲区已分离或大小已改变。');
    if (reference) {
        if (value.count !== reference.count) throw new RangeError('记录数量不匹配。');
        if (value.data.BYTES_PER_ELEMENT !== reference.data.BYTES_PER_ELEMENT) throw new TypeError('精度不匹配。');
    }
}

/**
 * 校验点积运算的左右向量缓冲区，以及输出标量数组的类型、精度和长度。
 * @param left 左侧向量缓冲区。
 * @param right 右侧向量缓冲区，须与左侧维度、记录数和精度一致。
 * @param out 接收每个点积结果的浮点数组，须与输入精度一致且长度等于记录数。
 */
function checkDot(left: VectorBuffer, right: VectorBuffer, out: NumericArray) {
    const type = vectorClass(left);
    check(type, left);
    check(type, right, left);
    if (!(out instanceof Float32Array || out instanceof Float64Array) || out.BYTES_PER_ELEMENT !== left.data.BYTES_PER_ELEMENT) {
        throw new TypeError('期望精度匹配的浮点数组。');
    }
    if (out.length !== left.count) throw new RangeError('输出长度不匹配。');
}

// 标量与掩码输出可能与更宽的输入共享存储，只需暂存较小的输出。
/**
 * 判断输出数组是否与源视图占用的字节区间重叠。
 * @param out 输出数组。
 * @param source 源视图。
 * @returns 两者位于同一 ArrayBuffer 且字节区间相交时返回 `true`。
 */
function overlaps(out: NumericArray | Uint8Array, source: View) {
    const data = source.data;
    if (out.buffer !== data.buffer || !out.length) return false;
    const start = data.byteOffset + source.offset * data.BYTES_PER_ELEMENT;
    return start < out.byteOffset + out.byteLength && out.byteOffset < start + span(source) * data.BYTES_PER_ELEMENT;
}

/**
 * 批量运算要求记录数与浮点精度一致，允许混用布局、原地写入或部分重叠。
 * Async 版本对达到 gpuThreshold 的紧密 Float32 AoS 使用 WebGPU（强制 webgpu 模式忽略阈值）。
 * 无设备、超出存储绑定限制、Float64、SoA 或带填充的记录都沿用同步 SIMD/JS 路径，不降精度。
 * WebGPU 使用 f32 中间值，舍入、融合乘加及极小数处理可能与 CPU 不同。异步完成前勿修改或分离相关数组。
 */
export class Batch {
    /**
     * 异步逐对相加 2/3/4 维向量，优先尝试 WebGPU，完成后返回 out。
     * @param left 左侧向量缓冲区。
     * @param right 右侧向量缓冲区，须与左侧维度、记录数和精度一致。
     * @param out 接收逐对相加结果的输出缓冲区，可与输入部分重叠或原地写入。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static async addAsync<T extends VectorBuffer>(left: T, right: NoInfer<T>, out: NoInfer<T>): Promise<T> {
        const type = vectorClass(left);
        check(type, left);
        check(type, right, left);
        check(type, out, left);
        return await tryPairGPU('add', left, right, out) ? out : Batch.add(left, right, out);
    }

    /**
     * 异步逐对点积；out 为与 2/3/4 维输入等精度的连续数组，每对写入一个标量。
     * @param left 左侧向量缓冲区。
     * @param right 右侧向量缓冲区，须与左侧维度、记录数和精度一致。
     * @param out 接收点积标量的浮点数组，长度须等于记录数。
     * @returns 解析为写入点积结果后的输出数组 `out` 的 Promise。
     */
    static async dotAsync<T extends VectorBuffer, D extends NumericArray>(left: T, right: NoInfer<T>, out: D): Promise<D> {
        checkDot(left, right, out);
        const result = { data: out, count: out.length, width: 1, stride: 1, componentStride: 1, offset: 0 };
        return await tryPairGPU('dot', left, right, result) ? out : Batch.dot(left, right, out);
    }

    /**
     * 异步逐条归一化 2/3/4 维向量；零向量各分量写入 NaN。
     * @param source 待归一化的向量缓冲区。
     * @param out 接收归一化结果的输出缓冲区，可与输入部分重叠或原地写入。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static async normalizeAsync<T extends VectorBuffer>(source: T, out: NoInfer<T>): Promise<T> {
        const type = vectorClass(source);
        check(type, source);
        check(type, out, source);
        return await tryPairGPU('normalize', source, undefined, out) ? out : Batch.normalize(source, out);
    }

    /**
     * 异步逐对计算三维叉积 left × right。
     * @param left 左侧三维向量缓冲区。
     * @param right 右侧三维向量缓冲区，须与左侧记录数和精度一致。
     * @param out 接收叉积结果的输出三维向量缓冲区。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static async crossAsync(left: Vector3Buffer, right: Vector3Buffer, out: Vector3Buffer): Promise<Vector3Buffer> {
        check(Vector3Buffer, left);
        check(Vector3Buffer, right, left);
        check(Vector3Buffer, out, left);
        return await tryPairGPU('cross', left, right, out) ? out : Batch.cross(left, right, out);
    }

    /**
     * 异步用每条 xyzw 四元数旋转对应的 xyz 点，不自动归一化四元数。
     * @param points 待旋转的三维点缓冲区。
     * @param rotations 四元数缓冲区，须与点缓冲区记录数和精度一致。
     * @param out 接收旋转后三维点的输出缓冲区。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static async rotateAsync(points: Vector3Buffer, rotations: QuaternionBuffer, out: Vector3Buffer): Promise<Vector3Buffer> {
        check(Vector3Buffer, points);
        check(QuaternionBuffer, rotations, points);
        check(Vector3Buffer, out, points);
        return await tryPairGPU('rotate', points, rotations, out) ? out : Batch.rotate(points, rotations, out);
    }

    /**
     * 异步逐对计算行主序 4×4 矩阵乘积，顺序同 Matrix.multiply。
     * @param left 左侧矩阵缓冲区。
     * @param right 右侧矩阵缓冲区，须与左侧记录数和精度一致。
     * @param out 接收矩阵乘积的输出缓冲区。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static async multiplyMatricesAsync(left: MatrixBuffer, right: MatrixBuffer, out: MatrixBuffer): Promise<MatrixBuffer> {
        check(MatrixBuffer, left);
        check(MatrixBuffer, right, left);
        check(MatrixBuffer, out, left);
        return await tryPairGPU('matrix', left, right, out) ? out : Batch.multiplyMatrices(left, right, out);
    }

    /**
     * 异步逐对计算 xyzw 四元数的 Hamilton 积，顺序同 Quaternion.multiply。
     * @param left 左侧四元数缓冲区。
     * @param right 右侧四元数缓冲区，须与左侧记录数和精度一致。
     * @param out 接收四元数乘积的输出缓冲区。
     * @returns 解析为写入结果的输出缓冲区 `out` 的 Promise。
     */
    static async multiplyQuaternionsAsync(left: QuaternionBuffer, right: QuaternionBuffer, out: QuaternionBuffer): Promise<QuaternionBuffer> {
        check(QuaternionBuffer, left);
        check(QuaternionBuffer, right, left);
        check(QuaternionBuffer, out, left);
        return await tryPairGPU('quaternion', left, right, out) ? out : Batch.multiplyQuaternions(left, right, out);
    }

    /**
     * 逐对相加对应的 2D、3D 或 4D 向量。
     * @param left 左侧向量缓冲区。
     * @param right 右侧向量缓冲区，须与左侧维度、记录数和精度一致。
     * @param out 接收逐对相加结果的输出缓冲区，可与输入部分重叠或原地写入。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static add<T extends VectorBuffer>(left: T, right: NoInfer<T>, out: NoInfer<T>): T {
        const type = vectorClass(left);
        check(type, left);
        check(type, right, left);
        check(type, out, left);
        const a = safeSource(left, out), b = safeSource(right, out);
        if (tryPair('add', a, b, out)) return out;
        return measureJS('add', out.count, () => {
            const x = a.data, y = b.data, d = out.data;
            const ac = a.componentStride, bc = b.componentStride, dc = out.componentStride, width = out.width;
            let p = a.offset, q = b.offset, r = out.offset;
            for (let i = 0; i < out.count; i++, p += a.stride, q += b.stride, r += out.stride) {
                d[r] = x[p] + y[q];
                d[r + dc] = x[p + ac] + y[q + bc];
                if (width >= 3) d[r + 2 * dc] = x[p + 2 * ac] + y[q + 2 * bc];
                if (width === 4) d[r + 3 * dc] = x[p + 3 * ac] + y[q + 3 * bc];
            }
            return out;
        });
    }

    /**
     * 为每一对向量写入一个点积标量，输出数组须与输入精度一致且记录连续。
     * @param left 左侧向量缓冲区。
     * @param right 右侧向量缓冲区，须与左侧维度、记录数和精度一致。
     * @param out 接收点积标量的浮点数组，长度须等于记录数；允许与输入存储重叠。
     * @returns 写入点积结果后的输出数组 `out`。
     */
    static dot<T extends VectorBuffer, D extends NumericArray>(left: T, right: NoInfer<T>, out: D): D {
        checkDot(left, right, out);
        const d = overlaps(out, left) || overlaps(out, right)
            ? (out instanceof Float32Array ? new Float32Array(out.length) : new Float64Array(out.length)) : out;
        if (d === out && tryPair('dot', left, right, { data: out, offset: 0, count: out.length,
            width: 1, stride: 1, componentStride: out.length })) return out;
        return measureJS('dot', left.count, () => {
            const x = left.data, y = right.data, width = left.width;
            const ac = left.componentStride, bc = right.componentStride;
            let p = left.offset, q = right.offset;
            for (let i = 0; i < left.count; i++, p += left.stride, q += right.stride) {
                let sum = x[p] * y[q] + x[p + ac] * y[q + bc];
                if (width >= 3) sum += x[p + 2 * ac] * y[q + 2 * bc];
                if (width === 4) sum += x[p + 3 * ac] * y[q + 3 * bc];
                d[i] = sum;
            }
            if (d !== out) out.set(d);
            return out;
        });
    }

    /**
     * 逐条归一化向量；与标量 API 一致，零向量的各分量结果为 NaN。
     * @param source 待归一化的向量缓冲区。
     * @param out 接收归一化结果的输出缓冲区，可与输入部分重叠或原地写入。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static normalize<T extends VectorBuffer>(source: T, out: NoInfer<T>): T {
        const type = vectorClass(source);
        check(type, source);
        check(type, out, source);
        const a = safeSource(source, out);
        if (tryPair('normalize', a, a, out)) return out;
        return measureJS('normalize', out.count, () => {
            const data = a.data, d = out.data, width = out.width;
            const ac = a.componentStride, dc = out.componentStride;
            let p = a.offset, r = out.offset;
            for (let i = 0; i < out.count; i++, p += a.stride, r += out.stride) {
                const x = data[p], y = data[p + ac];
                const z = width >= 3 ? data[p + 2 * ac] : 0, w = width === 4 ? data[p + 3 * ac] : 0;
                const scale = 1 / Math.sqrt(x * x + y * y + z * z + w * w);
                d[r] = x * scale;
                d[r + dc] = y * scale;
                if (width >= 3) d[r + 2 * dc] = z * scale;
                if (width === 4) d[r + 3 * dc] = w * scale;
            }
            return out;
        });
    }

    /**
     * 逐对计算三维向量叉积 left × right。
     * @param left 左侧三维向量缓冲区。
     * @param right 右侧三维向量缓冲区，须与左侧记录数和精度一致。
     * @param out 接收叉积结果的输出三维向量缓冲区。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static cross(left: Vector3Buffer, right: Vector3Buffer, out: Vector3Buffer): Vector3Buffer {
        check(Vector3Buffer, left);
        check(Vector3Buffer, right, left);
        check(Vector3Buffer, out, left);
        const a = safeSource(left, out), b = safeSource(right, out);
        if (tryPair('cross', a, b, out)) return out;
        return measureJS('cross', out.count, () => {
            const ac = a.componentStride, bc = b.componentStride, dc = out.componentStride;
            let p = a.offset, q = b.offset, r = out.offset;
            for (let i = 0; i < out.count; i++, p += a.stride, q += b.stride, r += out.stride) {
                const ax = a.data[p], ay = a.data[p + ac], az = a.data[p + 2 * ac];
                const bx = b.data[q], by = b.data[q + bc], bz = b.data[q + 2 * bc];
                out.data[r] = ay * bz - by * az;
                out.data[r + dc] = -(ax * bz - bx * az);
                out.data[r + 2 * dc] = ax * by - bx * ay;
            }
            return out;
        });
    }

    /**
     * 用每条 (x, y, z, w) 四元数变换对应的向量，不自动归一化四元数。
     * @param points 待旋转的三维点缓冲区。
     * @param rotations 四元数缓冲区，须与点缓冲区记录数和精度一致。
     * @param out 接收旋转后三维点的输出缓冲区。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static rotate(points: Vector3Buffer, rotations: QuaternionBuffer, out: Vector3Buffer): Vector3Buffer {
        check(Vector3Buffer, points);
        check(QuaternionBuffer, rotations, points);
        check(Vector3Buffer, out, points);
        const a = safeSource(points, out), b = safeSource(rotations, out);
        if (tryPair('rotate', a, b, out)) return out;
        return measureJS('rotate', out.count, () => {
            const ac = a.componentStride, bc = b.componentStride, dc = out.componentStride;
            let p = a.offset, q = b.offset, r = out.offset;
            for (let i = 0; i < out.count; i++, p += a.stride, q += b.stride, r += out.stride) {
                const vx = a.data[p], vy = a.data[p + ac], vz = a.data[p + 2 * ac];
                const rx = b.data[q], ry = b.data[q + bc], rz = b.data[q + 2 * bc], rw = b.data[q + 3 * bc];
                const x = 2 * (ry * vz - rz * vy), y = 2 * (rz * vx - rx * vz), z = 2 * (rx * vy - ry * vx);
                out.data[r] = vx + x * rw + (ry * z - rz * y);
                out.data[r + dc] = vy + y * rw + (rz * x - rx * z);
                out.data[r + 2 * dc] = vz + z * rw + (rx * y - ry * x);
            }
            return out;
        });
    }

    /**
     * 按 Matrix.multiply 的顺序逐对相乘行主序 4×4 矩阵。
     * @param left 左侧矩阵缓冲区。
     * @param right 右侧矩阵缓冲区，须与左侧记录数和精度一致。
     * @param out 接收矩阵乘积的输出缓冲区。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static multiplyMatrices(left: MatrixBuffer, right: MatrixBuffer, out: MatrixBuffer): MatrixBuffer {
        check(MatrixBuffer, left);
        check(MatrixBuffer, right, left);
        check(MatrixBuffer, out, left);
        const a = safeSource(left, out), b = safeSource(right, out);
        if (tryPair('matrix', a, b, out)) return out;
        return measureJS('matrix', out.count, () => {
            const x = a.data, y = b.data, d = out.data;
            const ac = a.componentStride, bc = b.componentStride, dc = out.componentStride;
            let p = a.offset, q = b.offset, r = out.offset;
            for (let i = 0; i < out.count; i++, p += a.stride, q += b.stride, r += out.stride) {
                // 写入前先缓存右侧矩阵与左侧当前行，即使 A = A * A 也能安全原地计算。
                const b11 = y[q], b12 = y[q + bc], b13 = y[q + 2 * bc], b14 = y[q + 3 * bc];
                const b21 = y[q + 4 * bc], b22 = y[q + 5 * bc], b23 = y[q + 6 * bc], b24 = y[q + 7 * bc];
                const b31 = y[q + 8 * bc], b32 = y[q + 9 * bc], b33 = y[q + 10 * bc], b34 = y[q + 11 * bc];
                const b41 = y[q + 12 * bc], b42 = y[q + 13 * bc], b43 = y[q + 14 * bc], b44 = y[q + 15 * bc];
                for (let row = 0; row < 16; row += 4) {
                    const s = p + row * ac, t = r + row * dc;
                    const a1 = x[s], a2 = x[s + ac], a3 = x[s + 2 * ac], a4 = x[s + 3 * ac];
                    d[t] = a1 * b11 + a2 * b21 + a3 * b31 + a4 * b41;
                    d[t + dc] = a1 * b12 + a2 * b22 + a3 * b32 + a4 * b42;
                    d[t + 2 * dc] = a1 * b13 + a2 * b23 + a3 * b33 + a4 * b43;
                    d[t + 3 * dc] = a1 * b14 + a2 * b24 + a3 * b34 + a4 * b44;
                }
            }
            return out;
        });
    }

    /**
     * 按 Quaternion.multiply 的顺序逐对计算 Hamilton 积。
     * @param left 左侧四元数缓冲区。
     * @param right 右侧四元数缓冲区，须与左侧记录数和精度一致。
     * @param out 接收四元数乘积的输出缓冲区。
     * @returns 写入结果后的输出缓冲区 `out`。
     */
    static multiplyQuaternions(left: QuaternionBuffer, right: QuaternionBuffer, out: QuaternionBuffer): QuaternionBuffer {
        check(QuaternionBuffer, left);
        check(QuaternionBuffer, right, left);
        check(QuaternionBuffer, out, left);
        const a = safeSource(left, out), b = safeSource(right, out);
        if (tryPair('quaternion', a, b, out)) return out;
        return measureJS('quaternion', out.count, () => {
            const ac = a.componentStride, bc = b.componentStride, dc = out.componentStride;
            let p = a.offset, q = b.offset, r = out.offset;
            for (let i = 0; i < out.count; i++, p += a.stride, q += b.stride, r += out.stride) {
                const ax = a.data[p], ay = a.data[p + ac], az = a.data[p + 2 * ac], aw = a.data[p + 3 * ac];
                const bx = b.data[q], by = b.data[q + bc], bz = b.data[q + 2 * bc], bw = b.data[q + 3 * bc];
                out.data[r] = ax * bw + bx * aw + (ay * bz - az * by);
                out.data[r + dc] = ay * bw + by * aw + (az * bx - ax * bz);
                out.data[r + 2 * dc] = az * bw + bz * aw + (ax * by - ay * bx);
                out.data[r + 3 * dc] = aw * bw - (ax * bx + ay * by + az * bz);
            }
            return out;
        });
    }

    /**
     * 将非空点集归约为一个轴对齐包围盒。
     * @param points 待计算包围盒的三维点缓冲区，记录数至少为 1。
     * @returns 包含最小角点与最大角点的新包围盒。
     */
    static boundingBox(points: Vector3Buffer): BoundingBox {
        check(Vector3Buffer, points);
        const { data, offset, count, stride, componentStride: c } = points;
        if (!count) throw new RangeError('至少需要一个点。');
        let minX = data[offset], minY = data[offset + c], minZ = data[offset + 2 * c];
        let maxX = minX, maxY = minY, maxZ = minZ;
        for (let i = 1, p = offset + stride; i < count; i++, p += stride) {
            const x = data[p], y = data[p + c], z = data[p + 2 * c];
            minX = minX < x ? minX : x;
            minY = minY < y ? minY : y;
            minZ = minZ < z ? minZ : z;
            maxX = maxX > x ? maxX : x;
            maxY = maxY > y ? maxY : y;
            maxZ = maxZ > z ? maxZ : z;
        }
        return new BoundingBox(new Vector3(minX, minY, minZ), new Vector3(maxX, maxY, maxZ));
    }

    /**
     * 逐对判断两个轴对齐包围盒是否相交（接触也视为相交），相交写 1，否则写 0。
     * @param minA 第一组包围盒的最小角点缓冲区。
     * @param maxA 第一组包围盒的最大角点缓冲区，须与 `minA` 记录数和精度一致。
     * @param minB 第二组包围盒的最小角点缓冲区，须与 `minA` 记录数和精度一致。
     * @param maxB 第二组包围盒的最大角点缓冲区，须与 `minA` 记录数和精度一致。
     * @param out 接收 0/1 掩码的 Uint8Array，长度须等于记录数；允许与输入存储重叠。
     * @returns 写入掩码后的输出数组 `out`。
     */
    static intersectsBoxes(minA: Vector3Buffer, maxA: Vector3Buffer, minB: Vector3Buffer, maxB: Vector3Buffer,
        out: Uint8Array): Uint8Array {
        check(Vector3Buffer, minA);
        check(Vector3Buffer, maxA, minA);
        check(Vector3Buffer, minB, minA);
        check(Vector3Buffer, maxB, minA);
        if (!(out instanceof Uint8Array)) throw new TypeError('期望 Uint8Array 类型的值。');
        if (out.length !== minA.count) throw new RangeError('输出长度不匹配。');
        const mask = overlaps(out, minA) || overlaps(out, maxA) || overlaps(out, minB) || overlaps(out, maxB)
            ? new Uint8Array(out.length) : out;
        const a = minA.data, b = maxA.data, c = minB.data, d = maxB.data;
        const ac = minA.componentStride, bc = maxA.componentStride, cc = minB.componentStride, dc = maxB.componentStride;
        let p = minA.offset, q = maxA.offset, r = minB.offset, s = maxB.offset;
        for (let i = 0; i < minA.count; i++, p += minA.stride, q += maxA.stride, r += minB.stride, s += maxB.stride) {
            // 与 BoundingBox.intersects 保持一致，包括在 Y 轴上的提前拒绝逻辑。
            mask[i] = b[q] >= c[r] && a[p] <= d[s] &&
                !(b[q + bc] < c[r + cc] || a[p + ac] > d[s + dc]) &&
                b[q + 2 * bc] >= c[r + 2 * cc] && a[p + 2 * ac] <= d[s + 2 * dc] ? 1 : 0;
        }
        if (mask !== out) out.set(mask);
        return out;
    }
}
