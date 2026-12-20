import { Matrix } from './matrix.js';
import { Vector3 } from './vector3.js';

import type { Point3 as XYZ } from './spatial/common.js';

/** 三维双精度向量。各分量和中间结果均为 binary64，不借用单精度缓冲区。 */
export class Vector3Double {
    /**
     * 省略参数得到零向量；单个数值填充全部分量。
     * @param x X 分量，默认值为 `0`。
     * @param y Y 分量，默认等于 `x`。
     * @param z Z 分量，默认等于 `x`。
     */
    constructor(
        /** X 分量。 */
        public x = 0,
        /** Y 分量，默认等于 `x`。 */
        public y = x,
        /** Z 分量，默认等于 `x`。 */
        public z = x
    ) {}

    /**
     * 返回新的零向量。
     * @returns 新的零向量实例。
     */
    static get zero() { return new Vector3Double(); }
    /**
     * 返回新的全 1 向量。
     * @returns 三个分量均为 `1` 的新向量实例。
     */
    static get one() { return new Vector3Double(1); }
    /**
     * 返回 +X 方向的单位向量。
     * @returns 新的单位 X 向量实例。
     */
    static get unitX() { return new Vector3Double(1, 0, 0); }
    /**
     * 返回 +Y 方向的单位向量。
     * @returns 新的单位 Y 向量实例。
     */
    static get unitY() { return new Vector3Double(0, 1, 0); }
    /**
     * 返回 +Z 方向的单位向量。
     * @returns 新的单位 Z 向量实例。
     */
    static get unitZ() { return new Vector3Double(0, 0, 1); }

    /**
     * 复制坐标，不持有原向量的引用。
     * @param v 提供坐标的任意三维点或向量对象。
     * @returns 新的双精度向量副本。
     */
    static fromVector3(v: XYZ) { return new Vector3Double(v.x, v.y, v.z); }
    /**
     * 转换为单精度三维向量。
     * @returns 由当前坐标新建的单精度 `Vector3`。
     */
    toVector3() { return new Vector3(this.x, this.y, this.z); }
    /**
     * 创建当前向量的独立副本。
     * @returns 新的双精度向量副本。
     */
    clone() { return Vector3Double.fromVector3(this); }
    /**
     * 按 X、Y、Z 顺序迭代分量。
     * @returns 依次生成 `x`、`y`、`z` 的生成器。
     */
    *[Symbol.iterator]() { yield this.x; yield this.y; yield this.z; }

    /**
     * 计算两向量之和。
     * @param a 第一个向量。
     * @param b 第二个向量。
     * @returns 分量相加得到的新向量。
     */
    static add(a: XYZ, b: XYZ) { return new Vector3Double(a.x + b.x, a.y + b.y, a.z + b.z); }
    /**
     * 计算两向量之差。
     * @param a 被减向量。
     * @param b 减去的向量。
     * @returns `a - b` 的新向量。
     */
    static subtract(a: XYZ, b: XYZ) { return new Vector3Double(a.x - b.x, a.y - b.y, a.z - b.z); }
    /**
     * 按标量或逐分量乘以向量。
     * @param a 被乘向量。
     * @param b 标量系数或逐分量相乘的向量。
     * @returns 新的乘积向量。
     */
    static multiply(a: XYZ, b: number | XYZ) {
        return typeof b === 'number' ? new Vector3Double(a.x * b, a.y * b, a.z * b)
            : new Vector3Double(a.x * b.x, a.y * b.y, a.z * b.z);
    }
    /**
     * 按标量或逐分量除以向量。
     * @param a 被除向量。
     * @param b 标量除数或逐分量相除的向量。
     * @returns 新的商向量。
     */
    static divide(a: XYZ, b: number | XYZ) {
        return typeof b === 'number' ? new Vector3Double(a.x / b, a.y / b, a.z / b)
            : new Vector3Double(a.x / b.x, a.y / b.y, a.z / b.z);
    }
    /**
     * 计算两向量的点积。
     * @param a 第一个向量。
     * @param b 第二个向量。
     * @returns 点积标量。
     */
    static dot(a: XYZ, b: XYZ) { return a.x * b.x + a.y * b.y + a.z * b.z; }
    /**
     * 右手系叉积。
     * @param a 左向量。
     * @param b 右向量。
     * @returns 新的叉积向量。
     */
    static cross(a: XYZ, b: XYZ) {
        return new Vector3Double(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
    }
    /**
     * 计算两点间的欧氏距离。
     * @param a 第一个点或向量。
     * @param b 第二个点或向量。
     * @returns 两点间的欧氏距离。
     */
    static distance(a: XYZ, b: XYZ) { return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
    /**
     * 计算两点间欧氏距离的平方。
     * @param a 第一个点或向量。
     * @param b 第二个点或向量。
     * @returns 两点间欧氏距离的平方。
     */
    static distanceSquared(a: XYZ, b: XYZ) { return Vector3Double.subtract(a, b).lengthSquared(); }
    /**
     * 计算向量的欧氏长度。
     * @returns 向量长度。
     */
    length() { return Math.hypot(this.x, this.y, this.z); }
    /**
     * 计算向量长度的平方。
     * @returns 向量长度平方。
     */
    lengthSquared() { return Vector3Double.dot(this, this); }

    /**
     * 先按最大分量缩放，以免求长度时上溢或下溢；零向量返回零。
     * @param v 待归一化的向量。
     * @returns 新的单位向量；零向量返回零向量。
     */
    static normalize(v: XYZ) {
        const scale = Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z));
        if (scale === 0) return Vector3Double.zero;
        const scaled = Vector3Double.divide(v, scale);
        return Vector3Double.divide(scaled, scaled.length());
    }

    /**
     * 与 Vector3.transform 一样按位置变换，不做透视除法。
     * @param point 待变换的三维点。
     * @param matrix 应用的双精度变换矩阵。
     * @returns 变换后的新点。
     */
    static transform(point: XYZ, matrix: Matrix4x4Double) { return matrix.transformPoint(point); }
    /**
     * 仅变换方向，不加平移量。
     * @param direction 待变换的方向向量。
     * @param matrix 应用的双精度变换矩阵。
     * @returns 仅受线性部分变换后的新方向向量。
     */
    static transformNormal(direction: XYZ, matrix: Matrix4x4Double) { return matrix.transformDirection(direction); }
}

/** 双精度 4×4 矩阵。与 Matrix 一致，行主序存储，行向量右乘，平移在第四行。 */
export class Matrix4x4Double {
    /** 可直接读写的行主序元素。 */
    readonly values = new Float64Array(16);

    /**
     * 不传值时为零矩阵，也可按行传入 16 个值。
     * @param values 按行主序传入的 16 个矩阵元素；省略时保持零矩阵，长度不为 0 或 16 时抛出 `RangeError`。
     */
    constructor(...values: number[]) {
        if (values.length !== 0 && values.length !== 16) throw new RangeError('需要 16 个矩阵元素。');
        this.values.set(values);
    }

    /**
     * 返回新的 4×4 单位矩阵。
     * @returns 新建的单位矩阵。
     */
    static get identity() {
        return new Matrix4x4Double(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    }

    /**
     * 读取第 1 行第 1 列分量。
     * @returns 当前矩阵的 `m11` 分量。
     */
    get m11() { return this.values[0]; }
    /**
     * 设置第 1 行第 1 列分量。
     * @param v 新的 `m11` 分量值。
     */
    set m11(v: number) { this.values[0] = v; }
    /**
     * 读取第 1 行第 2 列分量。
     * @returns 当前矩阵的 `m12` 分量。
     */
    get m12() { return this.values[1]; }
    /**
     * 设置第 1 行第 2 列分量。
     * @param v 新的 `m12` 分量值。
     */
    set m12(v: number) { this.values[1] = v; }
    /**
     * 读取第 1 行第 3 列分量。
     * @returns 当前矩阵的 `m13` 分量。
     */
    get m13() { return this.values[2]; }
    /**
     * 设置第 1 行第 3 列分量。
     * @param v 新的 `m13` 分量值。
     */
    set m13(v: number) { this.values[2] = v; }
    /**
     * 读取第 1 行第 4 列分量。
     * @returns 当前矩阵的 `m14` 分量。
     */
    get m14() { return this.values[3]; }
    /**
     * 设置第 1 行第 4 列分量。
     * @param v 新的 `m14` 分量值。
     */
    set m14(v: number) { this.values[3] = v; }
    /**
     * 读取第 2 行第 1 列分量。
     * @returns 当前矩阵的 `m21` 分量。
     */
    get m21() { return this.values[4]; }
    /**
     * 设置第 2 行第 1 列分量。
     * @param v 新的 `m21` 分量值。
     */
    set m21(v: number) { this.values[4] = v; }
    /**
     * 读取第 2 行第 2 列分量。
     * @returns 当前矩阵的 `m22` 分量。
     */
    get m22() { return this.values[5]; }
    /**
     * 设置第 2 行第 2 列分量。
     * @param v 新的 `m22` 分量值。
     */
    set m22(v: number) { this.values[5] = v; }
    /**
     * 读取第 2 行第 3 列分量。
     * @returns 当前矩阵的 `m23` 分量。
     */
    get m23() { return this.values[6]; }
    /**
     * 设置第 2 行第 3 列分量。
     * @param v 新的 `m23` 分量值。
     */
    set m23(v: number) { this.values[6] = v; }
    /**
     * 读取第 2 行第 4 列分量。
     * @returns 当前矩阵的 `m24` 分量。
     */
    get m24() { return this.values[7]; }
    /**
     * 设置第 2 行第 4 列分量。
     * @param v 新的 `m24` 分量值。
     */
    set m24(v: number) { this.values[7] = v; }
    /**
     * 读取第 3 行第 1 列分量。
     * @returns 当前矩阵的 `m31` 分量。
     */
    get m31() { return this.values[8]; }
    /**
     * 设置第 3 行第 1 列分量。
     * @param v 新的 `m31` 分量值。
     */
    set m31(v: number) { this.values[8] = v; }
    /**
     * 读取第 3 行第 2 列分量。
     * @returns 当前矩阵的 `m32` 分量。
     */
    get m32() { return this.values[9]; }
    /**
     * 设置第 3 行第 2 列分量。
     * @param v 新的 `m32` 分量值。
     */
    set m32(v: number) { this.values[9] = v; }
    /**
     * 读取第 3 行第 3 列分量。
     * @returns 当前矩阵的 `m33` 分量。
     */
    get m33() { return this.values[10]; }
    /**
     * 设置第 3 行第 3 列分量。
     * @param v 新的 `m33` 分量值。
     */
    set m33(v: number) { this.values[10] = v; }
    /**
     * 读取第 3 行第 4 列分量。
     * @returns 当前矩阵的 `m34` 分量。
     */
    get m34() { return this.values[11]; }
    /**
     * 设置第 3 行第 4 列分量。
     * @param v 新的 `m34` 分量值。
     */
    set m34(v: number) { this.values[11] = v; }
    /**
     * 读取第 4 行第 1 列分量（X 轴平移）。
     * @returns 当前矩阵的 `m41` 分量。
     */
    get m41() { return this.values[12]; }
    /**
     * 设置第 4 行第 1 列分量（X 轴平移）。
     * @param v 新的 `m41` 分量值。
     */
    set m41(v: number) { this.values[12] = v; }
    /**
     * 读取第 4 行第 2 列分量（Y 轴平移）。
     * @returns 当前矩阵的 `m42` 分量。
     */
    get m42() { return this.values[13]; }
    /**
     * 设置第 4 行第 2 列分量（Y 轴平移）。
     * @param v 新的 `m42` 分量值。
     */
    set m42(v: number) { this.values[13] = v; }
    /**
     * 读取第 4 行第 3 列分量（Z 轴平移）。
     * @returns 当前矩阵的 `m43` 分量。
     */
    get m43() { return this.values[14]; }
    /**
     * 设置第 4 行第 3 列分量（Z 轴平移）。
     * @param v 新的 `m43` 分量值。
     */
    set m43(v: number) { this.values[14] = v; }
    /**
     * 读取第 4 行第 4 列分量。
     * @returns 当前矩阵的 `m44` 分量。
     */
    get m44() { return this.values[15]; }
    /**
     * 设置第 4 行第 4 列分量。
     * @param v 新的 `m44` 分量值。
     */
    set m44(v: number) { this.values[15] = v; }

    /**
     * 平移分量，读取时返回副本。
     * @returns 由 `m41`、`m42`、`m43` 新建的平移向量。
     */
    get translation() { return new Vector3Double(this.m41, this.m42, this.m43); }
    /**
     * 设置平移分量。
     * @param v 提供新 `m41`、`m42`、`m43` 分量的平移向量。
     */
    set translation(v: XYZ) { this.m41 = v.x; this.m42 = v.y; this.m43 = v.z; }
    /**
     * 按行主序迭代 16 个矩阵元素。
     * @returns 与内部 `values` 共享存储的迭代器。
     */
    [Symbol.iterator]() { return this.values[Symbol.iterator](); }
    /**
     * 创建当前矩阵的独立副本。
     * @returns 新的双精度矩阵。
     */
    clone() { return new Matrix4x4Double(...this.values); }
    /**
     * 提升已有 Matrix；无法恢复其写入时已舍去的位。
     * @param matrix 待提升的单精度矩阵。
     * @returns 由源矩阵元素构造的新双精度矩阵。
     */
    static fromMatrix(matrix: Matrix) { return new Matrix4x4Double(...matrix.values); }
    /**
     * 显式转换回单精度 Matrix，建议先减去大世界原点。
     * @returns 写入当前双精度元素后的新单精度矩阵。
     */
    toMatrix() {
        const matrix = new Matrix();
        matrix.values.set(this.values);
        return matrix;
    }

    /**
     * 从位置向量创建平移矩阵。
     * @param position 平移位置向量。
     * @returns 新的纯平移矩阵。
     */
    static createTranslation(position: XYZ): Matrix4x4Double;
    /**
     * 从三个平移分量创建平移矩阵。
     * @param x X 轴平移量。
     * @param y Y 轴平移量。
     * @param z Z 轴平移量。
     * @returns 新的纯平移矩阵。
     */
    static createTranslation(x: number, y: number, z: number): Matrix4x4Double;
    /**
     * 从位置向量或三个数值分量创建平移矩阵。
     * @param x 平移位置向量或 X 轴平移量。
     * @param y `x` 为数值时的 Y 轴平移量，默认 `0`；`x` 为向量时忽略。
     * @param z `x` 为数值时的 Z 轴平移量，默认 `0`；`x` 为向量时忽略。
     * @returns 新的纯平移矩阵。
     */
    static createTranslation(x: XYZ | number, y = 0, z = 0) {
        const m = Matrix4x4Double.identity;
        m.translation = typeof x === 'number' ? { x, y, z } : x;
        return m;
    }

    /**
     * 从缩放向量或均匀系数创建缩放矩阵。
     * @param scale 均匀缩放系数或三分量缩放向量。
     * @returns 新的三维缩放矩阵。
     */
    static createScale(scale: XYZ | number): Matrix4x4Double;
    /**
     * 从三个缩放分量创建缩放矩阵。
     * @param x X 轴缩放系数。
     * @param y Y 轴缩放系数。
     * @param z Z 轴缩放系数。
     * @returns 新的三维缩放矩阵。
     */
    static createScale(x: number, y: number, z: number): Matrix4x4Double;
    /**
     * 创建均匀或分轴三维缩放矩阵。
     * @param x 均匀缩放系数或三分量缩放向量。
     * @param y `x` 为数值时的 Y 轴缩放系数，省略时取 `x`；`x` 为向量时忽略。
     * @param z `x` 为数值时的 Z 轴缩放系数，省略时取 `x`；`x` 为向量时忽略。
     * @returns 新的三维缩放矩阵。
     */
    static createScale(x: XYZ | number, y?: number, z?: number) {
        const s = typeof x === 'number' ? new Vector3Double(x, y, z) : x;
        return new Matrix4x4Double(s.x, 0, 0, 0, 0, s.y, 0, 0, 0, 0, s.z, 0, 0, 0, 0, 1);
    }

    /**
     * 绕 X 轴旋转，单位为弧度。
     * @param angle 绕 X 轴旋转的弧度角。
     * @returns 新的绕 X 轴旋转矩阵。
     */
    static createRotationX(angle: number) {
        const c = Math.cos(angle), s = Math.sin(angle);
        return new Matrix4x4Double(1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1);
    }
    /**
     * 绕 Y 轴旋转，单位为弧度。
     * @param angle 绕 Y 轴旋转的弧度角。
     * @returns 新的绕 Y 轴旋转矩阵。
     */
    static createRotationY(angle: number) {
        const c = Math.cos(angle), s = Math.sin(angle);
        return new Matrix4x4Double(c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1);
    }
    /**
     * 绕 Z 轴旋转，单位为弧度。
     * @param angle 绕 Z 轴旋转的弧度角。
     * @returns 新的绕 Z 轴旋转矩阵。
     */
    static createRotationZ(angle: number) {
        const c = Math.cos(angle), s = Math.sin(angle);
        return new Matrix4x4Double(c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    }

    /**
     * 组合变换，先作用 a 再作用 b。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 新建的组合矩阵。
     */
    static multiply(a: Matrix4x4Double, b: Matrix4x4Double) {
        const out = new Matrix4x4Double(), l = a.values, r = b.values;
        for (let i = 0; i < 16; i += 4) {
            for (let j = 0; j < 4; j++) {
                out.values[i + j] = l[i] * r[j] + l[i + 1] * r[4 + j] + l[i + 2] * r[8 + j] + l[i + 3] * r[12 + j];
            }
        }
        return out;
    }

    /**
     * 计算矩阵的转置。
     * @param m 待转置的矩阵。
     * @returns 新的转置矩阵。
     */
    static transpose(m: Matrix4x4Double) {
        const out = new Matrix4x4Double();
        for (let i = 0; i < 16; i++) out.values[i] = m.values[(i % 4) * 4 + Math.floor(i / 4)];
        return out;
    }

    /**
     * 部分选主元的 Gauss-Jordan 求逆。奇异或结果非有限时抛出 RangeError。
     * @param matrix 待求逆的矩阵，不会被修改。
     * @returns 矩阵的逆；矩阵奇异、包含非有限值或逆包含非有限值时抛出 `RangeError`。
     */
    static invert(matrix: Matrix4x4Double) {
        const a = matrix.values.slice(), inverse = Matrix4x4Double.identity, b = inverse.values;
        // 仿射矩阵只对线性部分消元，避免巨大平移量参与选主元。
        const n = a[3] === 0 && a[7] === 0 && a[11] === 0 && a[15] === 1 ? 3 : 4;
        for (let col = 0; col < n; col++) {
            const row = col * 4;
            let pivot = row;
            for (let k = row + 4; k < n * 4; k += 4) {
                if (Math.abs(a[k + col]) > Math.abs(a[pivot + col])) pivot = k;
            }
            const value = a[pivot + col];
            if (value === 0 || !Number.isFinite(value)) throw new RangeError('矩阵奇异或包含非有限值。');
            if (row !== pivot) {
                for (let j = 0; j < n; j++) {
                    [a[row + j], a[pivot + j]] = [a[pivot + j], a[row + j]];
                    [b[row + j], b[pivot + j]] = [b[pivot + j], b[row + j]];
                }
            }
            for (let j = 0; j < n; j++) {
                a[row + j] /= value;
                b[row + j] /= value;
            }
            for (let k = 0; k < n * 4; k += 4) {
                if (k === row) continue;
                const factor = a[k + col];
                for (let j = 0; j < n; j++) {
                    a[k + j] -= factor * a[row + j];
                    b[k + j] -= factor * b[row + j];
                }
            }
        }
        if (n === 3) inverse.translation = Vector3Double.multiply(inverse.transformDirection(matrix.translation), -1);
        if (!b.every(Number.isFinite)) throw new RangeError('矩阵逆包含非有限值。');
        return inverse;
    }

    /**
     * 按 w=0 变换方向。
     * @param point 待变换的方向向量。
     * @returns 仅受线性部分变换后的新方向向量。
     */
    transformDirection(point: XYZ) {
        const { x, y, z } = point;
        return new Vector3Double(x * this.m11 + y * this.m21 + z * this.m31,
            x * this.m12 + y * this.m22 + z * this.m32, x * this.m13 + y * this.m23 + z * this.m33);
    }

    /**
     * 按 w=1 变换点；投影矩阵需要透视除法时请调用 projectPoint。
     * @param point 待变换的三维点。
     * @returns 应用矩阵后的新点。
     */
    transformPoint(point: XYZ) {
        const result = this.transformDirection(point);
        result.x += this.m41; result.y += this.m42; result.z += this.m43;
        return result;
    }

    /**
     * 按 w=1 变换点并做透视除法。
     * @param point 待投影的三维点。
     * @returns 透视除法后的新点；齐次坐标 `w` 为零或非有限时抛出 `RangeError`。
     */
    projectPoint(point: XYZ) {
        const w = point.x * this.m14 + point.y * this.m24 + point.z * this.m34 + this.m44;
        if (w === 0 || !Number.isFinite(w)) throw new RangeError('无效的齐次坐标。');
        return Vector3Double.divide(this.transformPoint(point), w);
    }
}

/** 浮动原点。先在双精度世界空间做差，再将局部量交给单精度渲染管线。 */
export class WorldOrigin {
    /** 当前世界原点的双精度坐标。 */
    #origin: Vector3Double;

    /**
     * 创建浮动原点。
     * @param origin 初始世界原点坐标，默认为零向量。
     */
    constructor(origin: XYZ = Vector3Double.zero) { this.#origin = Vector3Double.fromVector3(origin); }
    /**
     * 当前世界原点的副本，修改它不会改变此坐标系。
     * @returns 当前世界原点的独立副本。
     */
    get origin() { return this.#origin.clone(); }
    /**
     * 将世界坐标转换为相对当前原点的局部坐标。
     * @param world 世界空间中的点。
     * @returns 新的局部坐标向量。
     */
    toLocal(world: XYZ) { return Vector3Double.subtract(world, this.#origin); }
    /**
     * 将局部坐标转换为世界坐标。
     * @param local 相对当前原点的局部坐标点。
     * @returns 新的世界坐标向量。
     */
    toWorld(local: XYZ) { return Vector3Double.add(local, this.#origin); }

    /**
     * 切换到新原点，返回应叠加到已有局部坐标的偏移（旧原点减新原点）。
     * @param newOrigin 新的世界原点坐标。
     * @returns 应叠加到已有局部坐标上的偏移。
     */
    rebase(newOrigin: XYZ) {
        const shift = Vector3Double.subtract(this.#origin, newOrigin);
        this.#origin = Vector3Double.fromVector3(newOrigin);
        return shift;
    }

    /**
     * 将世界仿射变换的平移改为相对原点的偏移，保留线性部分。
     * @param world 待转换的双精度仿射世界矩阵。
     * @returns 平移已改为相对原点偏移的新矩阵；矩阵不是仿射矩阵时抛出 `RangeError`。
     */
    toLocalMatrix(world: Matrix4x4Double) {
        if (world.m14 !== 0 || world.m24 !== 0 || world.m34 !== 0 || world.m44 !== 1) {
            throw new RangeError('需要仿射矩阵。');
        }
        const local = world.clone();
        local.translation = this.toLocal(world.translation);
        return local;
    }

    /**
     * 将标量或向量拆成两个可由 float32 表示的近似分量；超出范围时抛出 RangeError。
     * @param value 待拆分的标量。
     * @returns 由高位近似值和低位补偿值组成的对象。
     */
    static split(value: number): {
        /** 最接近原值的 float32 近似值。 */
        high: number;
        /** 原值减去 `high` 后的 float32 补偿值。 */
        low: number;
    };
    /**
     * 将三维向量拆成两个可由 float32 表示的近似向量；任一分量超出范围时抛出 RangeError。
     * @param value 待拆分的三维向量。
     * @returns 由高位近似向量和低位补偿向量组成的对象。
     */
    static split(value: XYZ): {
        /** 各分量最接近原值的 float32 近似向量。 */
        high: Vector3;
        /** 各分量原值减去 `high` 后的 float32 补偿向量。 */
        low: Vector3;
    };
    /**
     * 将标量或向量拆成两个可由 float32 表示的近似分量；超出范围时抛出 RangeError。
     * @param value 待拆分的标量或三维向量。
     * @returns 标量输入时返回 `{ high, low }` 数值对象，向量输入时返回 `{ high, low }` 向量对象。
     */
    static split(value: number | XYZ) {
        if (typeof value === 'number') {
            const high = Math.fround(value);
            if (!Number.isFinite(high)) throw new RangeError('数值超出 float32 可表示范围。');
            return {
                /** 最接近原值的 float32 近似值。 */
                high,
                /** 原值减去 `high` 后的 float32 补偿值。 */
                low: Math.fround(value - high)
            };
        }
        const x = WorldOrigin.split(value.x), y = WorldOrigin.split(value.y), z = WorldOrigin.split(value.z);
        return {
            /** 各分量最接近原值的 float32 近似向量。 */
            high: new Vector3(x.high, y.high, z.high),
            /** 各分量原值减去 `high` 后的 float32 补偿向量。 */
            low: new Vector3(x.low, y.low, z.low)
        };
    }
}
