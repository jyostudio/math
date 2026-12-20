import { Matrix } from "./matrix.js";
import { Quaternion } from "./quaternion.js";
import { Vector2 } from "./vector2.js";
import { Vector3 } from "./vector3.js";

/**
 * 仅在逆矩阵的所有分量都能表示为有限的单精度数时才写回。
 * @param out 接收逆矩阵分量的行主序单精度数组。
 * @param values 待写入的逆矩阵分量，按行主序排列。
 * @returns 所有分量均可表示为有限单精度数并成功写回时为 `true`，否则为 `false`。
 */
function storeInverse(out: Float32Array, values: number[]): boolean {
    if (!values.every(value => Number.isFinite(Math.fround(value)))) return false;
    out.set(values);
    return true;
}

/**
 * 二维仿射变换。按行存放六个元素，省略齐次矩阵的末列 (0, 0, 1)。
 * 行向量从左乘矩阵，第三行是平移。无参构造零矩阵，单位变换请用 identity。
 */
export class Matrix3x2 {
    /** 与各分量共享存储的行主序数组。 */
    public readonly values = new Float32Array(6);

    /** 构造零矩阵。 */
    public constructor();
    /**
     * 按行主序用六个元素构造二维仿射矩阵。
     * @param m11 第 1 行第 1 列元素。
     * @param m12 第 1 行第 2 列元素。
     * @param m21 第 2 行第 1 列元素。
     * @param m22 第 2 行第 2 列元素。
     * @param m31 第 3 行第 1 列元素（X 轴平移分量）。
     * @param m32 第 3 行第 2 列元素（Y 轴平移分量）。
     */
    public constructor(m11: number, m12: number, m21: number, m22: number, m31: number, m32: number);
    /**
     * 无参时构造零矩阵，否则按行主序写入六个矩阵元素。
     * @param values 按行主序传入的矩阵元素；省略时保持零矩阵，长度不为 0 或 6 时抛出 `TypeError`。
     */
    public constructor(...values: number[]) {
        if (values.length === 0) return;
        if (values.length !== 6 || values.some(v => typeof v !== "number")) throw new TypeError("需要六个矩阵元素");
        this.values.set(values);
    }

    /**
     * 读取第 1 行第 1 列分量。
     * @returns 当前矩阵的 `m11` 分量。
     */
    public get m11(): number { return this.values[0]; }
    /**
     * 设置第 1 行第 1 列分量。
     * @param v 新的 `m11` 分量值。
     */
    public set m11(v: number) { this.values[0] = v; }
    /**
     * 读取第 1 行第 2 列分量。
     * @returns 当前矩阵的 `m12` 分量。
     */
    public get m12(): number { return this.values[1]; }
    /**
     * 设置第 1 行第 2 列分量。
     * @param v 新的 `m12` 分量值。
     */
    public set m12(v: number) { this.values[1] = v; }
    /**
     * 读取第 2 行第 1 列分量。
     * @returns 当前矩阵的 `m21` 分量。
     */
    public get m21(): number { return this.values[2]; }
    /**
     * 设置第 2 行第 1 列分量。
     * @param v 新的 `m21` 分量值。
     */
    public set m21(v: number) { this.values[2] = v; }
    /**
     * 读取第 2 行第 2 列分量。
     * @returns 当前矩阵的 `m22` 分量。
     */
    public get m22(): number { return this.values[3]; }
    /**
     * 设置第 2 行第 2 列分量。
     * @param v 新的 `m22` 分量值。
     */
    public set m22(v: number) { this.values[3] = v; }
    /**
     * 读取第 3 行第 1 列分量（X 轴平移）。
     * @returns 当前矩阵的 `m31` 分量。
     */
    public get m31(): number { return this.values[4]; }
    /**
     * 设置第 3 行第 1 列分量（X 轴平移）。
     * @param v 新的 `m31` 分量值。
     */
    public set m31(v: number) { this.values[4] = v; }
    /**
     * 读取第 3 行第 2 列分量（Y 轴平移）。
     * @returns 当前矩阵的 `m32` 分量。
     */
    public get m32(): number { return this.values[5]; }
    /**
     * 设置第 3 行第 2 列分量（Y 轴平移）。
     * @param v 新的 `m32` 分量值。
     */
    public set m32(v: number) { this.values[5] = v; }

    /**
     * 按行主序迭代六个矩阵元素。
     * @returns 与内部 `values` 共享存储的迭代器。
     */
    public [Symbol.iterator](): IterableIterator<number> { return this.values[Symbol.iterator](); }

    /**
     * 平移分量，读取时返回副本。
     * @returns 由 `m31`、`m32` 新建的平移向量。
     */
    public get translation(): Vector2 { return new Vector2(this.m31, this.m32); }
    /**
     * 设置平移分量。
     * @param value 提供新 `m31`、`m32` 分量的平移向量。
     */
    public set translation(value: Vector2) { this.m31 = value.x; this.m32 = value.y; }

    /**
     * 返回新的单位变换。
     * @returns 新的单位变换矩阵。
     */
    public static get identity(): Matrix3x2 { return new Matrix3x2(1, 0, 0, 1, 0, 0); }

    /**
     * 从平移向量创建变换。
     * @param offset 平移偏移量，其 `x`、`y` 分量写入 `m31`、`m32`。
     * @returns 新的纯平移变换矩阵。
     */
    public static createTranslation(offset: Vector2): Matrix3x2;
    /**
     * 从两个平移分量创建变换。
     * @param x 平移的 X 分量。
     * @param y 平移的 Y 分量。
     * @returns 新的纯平移变换矩阵。
     */
    public static createTranslation(x: number, y: number): Matrix3x2;
    /**
     * 从平移向量或两个分量创建变换。
     * @param x 平移向量或 X 轴平移分量。
     * @param y `x` 为数值时使用的 Y 轴平移分量；`x` 为向量时忽略。
     * @returns 新的纯平移变换矩阵。
     */
    public static createTranslation(x: number | Vector2, y?: number): Matrix3x2 {
        return typeof x === "number" ? new Matrix3x2(1, 0, 0, 1, x, y!) : new Matrix3x2(1, 0, 0, 1, x.x, x.y);
    }

    /**
     * 从缩放向量创建均匀或分轴缩放。
     * @param scale 缩放向量，其 `x`、`y` 分量分别作为 X、Y 轴缩放系数。
     * @returns 新的缩放矩阵。
     */
    public static createScale(scale: Vector2): Matrix3x2;
    /**
     * 从数值系数创建均匀或分轴缩放。
     * @param x X 轴缩放系数；省略 `y` 时同时作为 Y 轴缩放系数。
     * @param y 可选的 Y 轴缩放系数，默认等于 `x`。
     * @returns 新的缩放矩阵。
     */
    public static createScale(x: number, y?: number): Matrix3x2;
    /**
     * 创建均匀或分轴缩放。
     * @param x 缩放向量或 X 轴缩放系数。
     * @param y `x` 为数值时的 Y 轴缩放系数，省略时取 `x`；`x` 为向量时忽略。
     * @returns 新的缩放矩阵。
     */
    public static createScale(x: number | Vector2, y?: number): Matrix3x2 {
        return typeof x === "number" ? new Matrix3x2(x, 0, 0, y ?? x, 0, 0) : new Matrix3x2(x.x, 0, 0, x.y, 0, 0);
    }

    /**
     * 绕原点旋转，弧度为正时从 +X 转向 +Y。
     * @param radians 旋转角，单位为弧度；正值从 +X 转向 +Y。
     * @returns 新的绕原点旋转矩阵。
     */
    public static createRotation(radians: number): Matrix3x2 {
        const c = Math.cos(radians), s = Math.sin(radians);
        return new Matrix3x2(c, s, -s, c, 0, 0);
    }

    /**
     * 返回二维线性部分的行列式。
     * @returns 二维线性部分的行列式。
     */
    public determinant(): number { return this.m11 * this.m22 - this.m12 * this.m21; }

    /**
     * 先应用 a 再应用 b；输出可与任意输入重合。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 新建的组合变换矩阵。
     */
    public static multiply(a: Matrix3x2, b: Matrix3x2): Matrix3x2;
    /**
     * 先应用 a 再应用 b，将组合结果写入 `result`；输出可与任意输入重合。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @param result 接收组合结果的矩阵，可与 `a` 或 `b` 重合。
     */
    public static multiply(a: Matrix3x2, b: Matrix3x2, result: Matrix3x2): void;
    /**
     * 先应用 a 再应用 b；输出可与任意输入重合。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @param result 可选的输出矩阵，可与输入重合；省略时新建矩阵并返回。
     * @returns 省略 `result` 时返回新建的组合矩阵，否则无返回值。
     */
    public static multiply(a: Matrix3x2, b: Matrix3x2, result?: Matrix3x2): Matrix3x2 | void {
        const out = result ?? new Matrix3x2();
        const { m11, m12, m21, m22, m31, m32 } = b;
        const { m11: x, m12: y, m21: z, m22: w, m31: tx, m32: ty } = a;
        out.m11 = x * m11 + y * m21;
        out.m12 = x * m12 + y * m22;
        out.m21 = z * m11 + w * m21;
        out.m22 = z * m12 + w * m22;
        out.m31 = tx * m11 + ty * m21 + m31;
        out.m32 = tx * m12 + ty * m22 + m32;
        if (!result) return out;
    }

    /**
     * 尝试求逆。奇异或结果非有限时返回 false，不修改输出。
     * @param input 待求逆的仿射矩阵，不会被修改。
     * @param result 成功时接收逆矩阵的输出矩阵，失败时保持不变。
     * @returns 求逆成功且所有分量可表示为有限单精度数时为 `true`，否则为 `false`。
     */
    public static tryInvert(input: Matrix3x2, result: Matrix3x2): boolean {
        const det = input.determinant();
        if (!Number.isFinite(det) || det === 0) return false;
        const { m11, m12, m21, m22, m31, m32 } = input;
        return storeInverse(result.values, [
            m22 / det, -m12 / det, -m21 / det, m11 / det,
            (m32 * m21 - m31 * m22) / det, (m31 * m12 - m32 * m11) / det
        ]);
    }

    /**
     * 求仿射逆矩阵，可原地写回；不可逆时抛出 RangeError。
     * @param input 待求逆的仿射矩阵。
     * @returns 新的逆矩阵；矩阵不可逆或结果非有限时抛出 `RangeError`。
     */
    public static invert(input: Matrix3x2): Matrix3x2;
    /**
     * 求仿射逆矩阵并写入 `result`；不可逆时抛出 RangeError。
     * @param input 待求逆的仿射矩阵。
     * @param result 接收逆矩阵的输出矩阵，可与 `input` 重合。
     */
    public static invert(input: Matrix3x2, result: Matrix3x2): void;
    /**
     * 求仿射逆矩阵，可原地写回；不可逆时抛出 RangeError。
     * @param input 待求逆的仿射矩阵。
     * @param result 可选的输出矩阵，可与 `input` 重合；省略时新建矩阵并返回。
     * @returns 省略 `result` 时返回新的逆矩阵，否则无返回值。
     */
    public static invert(input: Matrix3x2, result?: Matrix3x2): Matrix3x2 | void {
        const out = result ?? new Matrix3x2();
        if (!Matrix3x2.tryInvert(input, out)) throw new RangeError("二维仿射矩阵不可逆");
        if (!result) return out;
    }

    /**
     * 转置二维线性部分；仿射平移仍保持在第三行。
     * @param input 待转置的矩阵。
     * @returns 新的转置矩阵。
     */
    public static transpose(input: Matrix3x2): Matrix3x2;
    /**
     * 转置二维线性部分并写入 `result`；仿射平移仍保持在第三行。
     * @param input 待转置的矩阵。
     * @param result 接收转置结果的输出矩阵，可与 `input` 重合。
     */
    public static transpose(input: Matrix3x2, result: Matrix3x2): void;
    /**
     * 转置二维线性部分；仿射平移仍保持在第三行。
     * @param input 待转置的矩阵。
     * @param result 可选的输出矩阵，可与 `input` 重合；省略时新建矩阵并返回。
     * @returns 省略 `result` 时返回新的转置矩阵，否则无返回值。
     */
    public static transpose(input: Matrix3x2, result?: Matrix3x2): Matrix3x2 | void {
        const out = result ?? new Matrix3x2();
        const { m12, m21 } = input;
        out.m11 = input.m11; out.m12 = m21; out.m21 = m12; out.m22 = input.m22;
        out.m31 = input.m31; out.m32 = input.m32;
        if (!result) return out;
    }

    /**
     * 变换二维点，可将结果原地写回。
     * @param point 待变换的二维点。
     * @param matrix 应用的仿射变换。
     * @returns 新的变换后点。
     */
    public static transform(point: Vector2, matrix: Matrix3x2): Vector2;
    /**
     * 变换二维点并写入 `result`，可将结果原地写回。
     * @param point 待变换的二维点。
     * @param matrix 应用的仿射变换。
     * @param result 接收变换结果的点，可与 `point` 重合。
     */
    public static transform(point: Vector2, matrix: Matrix3x2, result: Vector2): void;
    /**
     * 变换二维点，可将结果原地写回。
     * @param point 待变换的二维点。
     * @param matrix 应用的仿射变换。
     * @param result 可选的输出点，可与 `point` 重合；省略时新建点并返回。
     * @returns 省略 `result` 时返回新的变换后点，否则无返回值。
     */
    public static transform(point: Vector2, matrix: Matrix3x2, result?: Vector2): Vector2 | void {
        const { x, y } = point;
        const out = result ?? new Vector2();
        out.x = x * matrix.m11 + y * matrix.m21 + matrix.m31;
        out.y = x * matrix.m12 + y * matrix.m22 + matrix.m32;
        if (!result) return out;
    }

    /**
     * 变换二维点，包含平移。
     * @param point 待变换的二维点。
     * @returns 包含平移的新点。
     */
    public transformPoint(point: Vector2): Vector2 { return Matrix3x2.transform(point, this); }

    /**
     * 变换位移向量，不包含平移。
     * @param v 待变换的位移向量。
     * @returns 忽略平移后的新方向向量。
     */
    public transformVector(v: Vector2): Vector2 {
        return new Vector2(v.x * this.m11 + v.y * this.m21, v.x * this.m12 + v.y * this.m22);
    }

    /**
     * 补齐齐次列，供 (x, y, 1) 左乘。
     * @returns 补齐最后一列 `(0, 0, 1)` 的 3×3 齐次矩阵。
     */
    public toMatrix3x3(): Matrix3x3 {
        return new Matrix3x3(this.m11, this.m12, 0, this.m21, this.m22, 0, this.m31, this.m32, 1);
    }

    /**
     * 嵌入四维齐次矩阵，保持 Z 坐标不变。
     * @returns 在 XY 平面执行相同变换、保持 Z 坐标不变的四维齐次矩阵。
     */
    public toMatrix(): Matrix {
        return new Matrix(this.m11, this.m12, 0, 0, this.m21, this.m22, 0, 0, 0, 0, 1, 0, this.m31, this.m32, 0, 1);
    }

    /**
     * 从四维齐次矩阵提取 XY 平面线性部分及平移，忽略 Z 和透视项。
     * @param m 源四维齐次矩阵。
     * @returns 提取出的二维仿射矩阵。
     */
    public static fromMatrix(m: Matrix): Matrix3x2 {
        return new Matrix3x2(m.m11, m.m12, m.m21, m.m22, m.m41, m.m42);
    }
}

/** 三维线性矩阵，使用行向量、行主序。无参构造零矩阵，单位矩阵请用 identity。 */
export class Matrix3x3 {
    /** 与各分量共享存储的行主序数组。 */
    public readonly values = new Float32Array(9);

    /** 构造 3×3 零矩阵。 */
    public constructor();
    /**
     * 按行主序用九个元素构造三维线性矩阵。
     * @param m11 第 1 行第 1 列元素。
     * @param m12 第 1 行第 2 列元素。
     * @param m13 第 1 行第 3 列元素。
     * @param m21 第 2 行第 1 列元素。
     * @param m22 第 2 行第 2 列元素。
     * @param m23 第 2 行第 3 列元素。
     * @param m31 第 3 行第 1 列元素。
     * @param m32 第 3 行第 2 列元素。
     * @param m33 第 3 行第 3 列元素。
     */
    public constructor(m11: number, m12: number, m13: number, m21: number, m22: number, m23: number, m31: number, m32: number, m33: number);
    /**
     * 无参时构造 3×3 零矩阵，否则按行主序写入九个矩阵元素。
     * @param values 按行主序传入的矩阵元素；省略时保持零矩阵，长度不为 0 或 9 时抛出 `TypeError`。
     */
    public constructor(...values: number[]) {
        if (values.length === 0) return;
        if (values.length !== 9 || values.some(v => typeof v !== "number")) throw new TypeError("需要九个矩阵元素");
        this.values.set(values);
    }

    /**
     * 读取第 1 行第 1 列分量。
     * @returns 当前矩阵的 `m11` 分量。
     */
    public get m11(): number { return this.values[0]; }
    /**
     * 设置第 1 行第 1 列分量。
     * @param v 新的 `m11` 分量值。
     */
    public set m11(v: number) { this.values[0] = v; }
    /**
     * 读取第 1 行第 2 列分量。
     * @returns 当前矩阵的 `m12` 分量。
     */
    public get m12(): number { return this.values[1]; }
    /**
     * 设置第 1 行第 2 列分量。
     * @param v 新的 `m12` 分量值。
     */
    public set m12(v: number) { this.values[1] = v; }
    /**
     * 读取第 1 行第 3 列分量。
     * @returns 当前矩阵的 `m13` 分量。
     */
    public get m13(): number { return this.values[2]; }
    /**
     * 设置第 1 行第 3 列分量。
     * @param v 新的 `m13` 分量值。
     */
    public set m13(v: number) { this.values[2] = v; }
    /**
     * 读取第 2 行第 1 列分量。
     * @returns 当前矩阵的 `m21` 分量。
     */
    public get m21(): number { return this.values[3]; }
    /**
     * 设置第 2 行第 1 列分量。
     * @param v 新的 `m21` 分量值。
     */
    public set m21(v: number) { this.values[3] = v; }
    /**
     * 读取第 2 行第 2 列分量。
     * @returns 当前矩阵的 `m22` 分量。
     */
    public get m22(): number { return this.values[4]; }
    /**
     * 设置第 2 行第 2 列分量。
     * @param v 新的 `m22` 分量值。
     */
    public set m22(v: number) { this.values[4] = v; }
    /**
     * 读取第 2 行第 3 列分量。
     * @returns 当前矩阵的 `m23` 分量。
     */
    public get m23(): number { return this.values[5]; }
    /**
     * 设置第 2 行第 3 列分量。
     * @param v 新的 `m23` 分量值。
     */
    public set m23(v: number) { this.values[5] = v; }
    /**
     * 读取第 3 行第 1 列分量。
     * @returns 当前矩阵的 `m31` 分量。
     */
    public get m31(): number { return this.values[6]; }
    /**
     * 设置第 3 行第 1 列分量。
     * @param v 新的 `m31` 分量值。
     */
    public set m31(v: number) { this.values[6] = v; }
    /**
     * 读取第 3 行第 2 列分量。
     * @returns 当前矩阵的 `m32` 分量。
     */
    public get m32(): number { return this.values[7]; }
    /**
     * 设置第 3 行第 2 列分量。
     * @param v 新的 `m32` 分量值。
     */
    public set m32(v: number) { this.values[7] = v; }
    /**
     * 读取第 3 行第 3 列分量。
     * @returns 当前矩阵的 `m33` 分量。
     */
    public get m33(): number { return this.values[8]; }
    /**
     * 设置第 3 行第 3 列分量。
     * @param v 新的 `m33` 分量值。
     */
    public set m33(v: number) { this.values[8] = v; }

    /**
     * 按行主序迭代九个矩阵元素。
     * @returns 与内部 `values` 共享存储的迭代器。
     */
    public [Symbol.iterator](): IterableIterator<number> { return this.values[Symbol.iterator](); }

    /**
     * 返回新的单位矩阵。
     * @returns 新的 3×3 单位矩阵。
     */
    public static get identity(): Matrix3x3 { return new Matrix3x3(1, 0, 0, 0, 1, 0, 0, 0, 1); }

    /**
     * 从缩放向量或均匀系数创建三维缩放矩阵。
     * @param scale 均匀缩放系数或三分量缩放向量。
     * @returns 新的三维缩放矩阵。
     */
    public static createScale(scale: Vector3 | number): Matrix3x3;
    /**
     * 从三个分量创建三维缩放矩阵。
     * @param x X 轴缩放系数。
     * @param y Y 轴缩放系数。
     * @param z Z 轴缩放系数。
     * @returns 新的三维缩放矩阵。
     */
    public static createScale(x: number, y: number, z: number): Matrix3x3;
    /**
     * 创建均匀或分轴三维缩放矩阵。
     * @param x 均匀缩放系数或三分量缩放向量。
     * @param y `x` 为数值时的 Y 轴缩放系数，省略时取 `x`；`x` 为向量时忽略。
     * @param z `x` 为数值时的 Z 轴缩放系数，省略时取 `x`；`x` 为向量时忽略。
     * @returns 新的三维缩放矩阵。
     */
    public static createScale(x: Vector3 | number, y?: number, z?: number): Matrix3x3 {
        return typeof x === "number" ? new Matrix3x3(x, 0, 0, 0, y ?? x, 0, 0, 0, z ?? x)
            : new Matrix3x3(x.x, 0, 0, 0, x.y, 0, 0, 0, x.z);
    }

    /**
     * 从单位四元数创建旋转矩阵。
     * @param rotation 表示旋转的单位四元数。
     * @returns 由该四元数构造的 3×3 旋转矩阵。
     */
    public static createFromQuaternion(rotation: Quaternion): Matrix3x3 {
        return Matrix3x3.fromMatrix(Matrix.createFromQuaternion(rotation));
    }

    /**
     * 按第一行展开得到行列式。
     * @returns 3×3 矩阵的行列式。
     */
    public determinant(): number {
        const { m11, m12, m13, m21, m22, m23, m31, m32, m33 } = this;
        return m11 * (m22 * m33 - m23 * m32) - m12 * (m21 * m33 - m23 * m31) + m13 * (m21 * m32 - m22 * m31);
    }

    /**
     * 先应用 a 再应用 b；输出可与任意输入重合。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 新建的组合矩阵。
     */
    public static multiply(a: Matrix3x3, b: Matrix3x3): Matrix3x3;
    /**
     * 先应用 a 再应用 b，将组合结果写入 `result`；输出可与任意输入重合。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @param result 接收组合结果的矩阵，可与 `a` 或 `b` 重合。
     */
    public static multiply(a: Matrix3x3, b: Matrix3x3, result: Matrix3x3): void;
    /**
     * 先应用 a 再应用 b；输出可与任意输入重合。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @param result 可选的输出矩阵，可与输入重合；省略时新建矩阵并返回。
     * @returns 省略 `result` 时返回新建的组合矩阵，否则无返回值。
     */
    public static multiply(a: Matrix3x3, b: Matrix3x3, result?: Matrix3x3): Matrix3x3 | void {
        const out = result ?? new Matrix3x3();
        const { m11, m12, m13, m21, m22, m23, m31, m32, m33 } = b;
        for (let i = 0; i < 9; i += 3) {
            const x = a.values[i], y = a.values[i + 1], z = a.values[i + 2];
            out.values[i] = x * m11 + y * m21 + z * m31;
            out.values[i + 1] = x * m12 + y * m22 + z * m32;
            out.values[i + 2] = x * m13 + y * m23 + z * m33;
        }
        if (!result) return out;
    }

    /**
     * 尝试求逆。奇异或结果非有限时返回 false，不修改输出。
     * @param input 待求逆的三维矩阵，不会被修改。
     * @param result 成功时接收逆矩阵的输出矩阵，失败时保持不变。
     * @returns 求逆成功且所有分量可表示为有限单精度数时为 `true`，否则为 `false`。
     */
    public static tryInvert(input: Matrix3x3, result: Matrix3x3): boolean {
        const { m11: a, m12: b, m13: c, m21: d, m22: e, m23: f, m31: g, m32: h, m33: i } = input;
        const det = input.determinant();
        if (!Number.isFinite(det) || det === 0) return false;
        return storeInverse(result.values, [
            (e * i - f * h) / det, (c * h - b * i) / det, (b * f - c * e) / det,
            (f * g - d * i) / det, (a * i - c * g) / det, (c * d - a * f) / det,
            (d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det
        ]);
    }

    /**
     * 求逆，可原地写回；不可逆时抛出 RangeError。
     * @param input 待求逆的三维矩阵。
     * @returns 新的逆矩阵；矩阵不可逆或结果非有限时抛出 `RangeError`。
     */
    public static invert(input: Matrix3x3): Matrix3x3;
    /**
     * 求逆并写入 `result`；不可逆时抛出 RangeError。
     * @param input 待求逆的三维矩阵。
     * @param result 接收逆矩阵的输出矩阵，可与 `input` 重合。
     */
    public static invert(input: Matrix3x3, result: Matrix3x3): void;
    /**
     * 求逆，可原地写回；不可逆时抛出 RangeError。
     * @param input 待求逆的三维矩阵。
     * @param result 可选的输出矩阵，可与 `input` 重合；省略时新建矩阵并返回。
     * @returns 省略 `result` 时返回新的逆矩阵，否则无返回值。
     */
    public static invert(input: Matrix3x3, result?: Matrix3x3): Matrix3x3 | void {
        const out = result ?? new Matrix3x3();
        if (!Matrix3x3.tryInvert(input, out)) throw new RangeError("三维线性矩阵不可逆");
        if (!result) return out;
    }

    /**
     * 交换行列，可原地写回。
     * @param input 待转置的矩阵。
     * @returns 新的转置矩阵。
     */
    public static transpose(input: Matrix3x3): Matrix3x3;
    /**
     * 交换行列并写入 `result`，可原地写回。
     * @param input 待转置的矩阵。
     * @param result 接收转置结果的输出矩阵，可与 `input` 重合。
     */
    public static transpose(input: Matrix3x3, result: Matrix3x3): void;
    /**
     * 交换行列，可原地写回。
     * @param input 待转置的矩阵。
     * @param result 可选的输出矩阵，可与 `input` 重合；省略时新建矩阵并返回。
     * @returns 省略 `result` 时返回新的转置矩阵，否则无返回值。
     */
    public static transpose(input: Matrix3x3, result?: Matrix3x3): Matrix3x3 | void {
        const out = result ?? new Matrix3x3();
        const { m12, m13, m23 } = input;
        out.m11 = input.m11; out.m12 = input.m21; out.m13 = input.m31;
        out.m21 = m12; out.m22 = input.m22; out.m23 = input.m32;
        out.m31 = m13; out.m32 = m23; out.m33 = input.m33;
        if (!result) return out;
    }

    /**
     * 左乘三维行向量，可原地写回。
     * @param value 待变换的三维向量。
     * @param matrix 应用的线性变换矩阵。
     * @returns 新的变换后向量。
     */
    public static transform(value: Vector3, matrix: Matrix3x3): Vector3;
    /**
     * 左乘三维行向量并写入 `result`，可原地写回。
     * @param value 待变换的三维向量。
     * @param matrix 应用的线性变换矩阵。
     * @param result 接收变换结果的向量，可与 `value` 重合。
     */
    public static transform(value: Vector3, matrix: Matrix3x3, result: Vector3): void;
    /**
     * 左乘三维行向量，可原地写回。
     * @param value 待变换的三维向量。
     * @param matrix 应用的线性变换矩阵。
     * @param result 可选的输出向量，可与 `value` 重合；省略时新建向量并返回。
     * @returns 省略 `result` 时返回新的变换后向量，否则无返回值。
     */
    public static transform(value: Vector3, matrix: Matrix3x3, result?: Vector3): Vector3 | void {
        const { x, y, z } = value;
        const out = result ?? new Vector3();
        out.x = x * matrix.m11 + y * matrix.m21 + z * matrix.m31;
        out.y = x * matrix.m12 + y * matrix.m22 + z * matrix.m32;
        out.z = x * matrix.m13 + y * matrix.m23 + z * matrix.m33;
        if (!result) return out;
    }

    /**
     * 变换三维向量。
     * @param value 待变换的三维向量。
     * @returns 新的变换后向量。
     */
    public transform(value: Vector3): Vector3 { return Matrix3x3.transform(value, this); }

    /**
     * 嵌入四维齐次矩阵，不包含平移。
     * @returns 线性部分相同、平移为零的四维齐次矩阵。
     */
    public toMatrix(): Matrix {
        return new Matrix(
            this.m11, this.m12, this.m13, 0,
            this.m21, this.m22, this.m23, 0,
            this.m31, this.m32, this.m33, 0,
            0, 0, 0, 1
        );
    }

    /**
     * 提取四维齐次矩阵左上角的 3×3 线性部分。
     * @param m 源四维齐次矩阵。
     * @returns 由左上角 3×3 元素构造的线性矩阵。
     */
    public static fromMatrix(m: Matrix): Matrix3x3 {
        return new Matrix3x3(m.m11, m.m12, m.m13, m.m21, m.m22, m.m23, m.m31, m.m32, m.m33);
    }
}
