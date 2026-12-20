import { Matrix } from "./matrix.js";
import { Quaternion } from "./quaternion.js";
import { Vector2 } from "./vector2.js";
import { Vector3 } from "./vector3.js";
/**
 * 二维仿射变换。按行存放六个元素，省略齐次矩阵的末列 (0, 0, 1)。
 * 行向量从左乘矩阵，第三行是平移。无参构造零矩阵，单位变换请用 identity。
 */
export declare class Matrix3x2 {
    /** 与各分量共享存储的行主序数组。 */
    readonly values: Float32Array<ArrayBuffer>;
    /** 构造零矩阵。 */
    constructor();
    /**
     * 按行主序用六个元素构造二维仿射矩阵。
     * @param m11 第 1 行第 1 列元素。
     * @param m12 第 1 行第 2 列元素。
     * @param m21 第 2 行第 1 列元素。
     * @param m22 第 2 行第 2 列元素。
     * @param m31 第 3 行第 1 列元素（X 轴平移分量）。
     * @param m32 第 3 行第 2 列元素（Y 轴平移分量）。
     */
    constructor(m11: number, m12: number, m21: number, m22: number, m31: number, m32: number);
    /**
     * 读取第 1 行第 1 列分量。
     * @returns 当前矩阵的 `m11` 分量。
     */
    get m11(): number;
    /**
     * 设置第 1 行第 1 列分量。
     * @param v 新的 `m11` 分量值。
     */
    set m11(v: number);
    /**
     * 读取第 1 行第 2 列分量。
     * @returns 当前矩阵的 `m12` 分量。
     */
    get m12(): number;
    /**
     * 设置第 1 行第 2 列分量。
     * @param v 新的 `m12` 分量值。
     */
    set m12(v: number);
    /**
     * 读取第 2 行第 1 列分量。
     * @returns 当前矩阵的 `m21` 分量。
     */
    get m21(): number;
    /**
     * 设置第 2 行第 1 列分量。
     * @param v 新的 `m21` 分量值。
     */
    set m21(v: number);
    /**
     * 读取第 2 行第 2 列分量。
     * @returns 当前矩阵的 `m22` 分量。
     */
    get m22(): number;
    /**
     * 设置第 2 行第 2 列分量。
     * @param v 新的 `m22` 分量值。
     */
    set m22(v: number);
    /**
     * 读取第 3 行第 1 列分量（X 轴平移）。
     * @returns 当前矩阵的 `m31` 分量。
     */
    get m31(): number;
    /**
     * 设置第 3 行第 1 列分量（X 轴平移）。
     * @param v 新的 `m31` 分量值。
     */
    set m31(v: number);
    /**
     * 读取第 3 行第 2 列分量（Y 轴平移）。
     * @returns 当前矩阵的 `m32` 分量。
     */
    get m32(): number;
    /**
     * 设置第 3 行第 2 列分量（Y 轴平移）。
     * @param v 新的 `m32` 分量值。
     */
    set m32(v: number);
    /**
     * 按行主序迭代六个矩阵元素。
     * @returns 与内部 `values` 共享存储的迭代器。
     */
    [Symbol.iterator](): IterableIterator<number>;
    /**
     * 平移分量，读取时返回副本。
     * @returns 由 `m31`、`m32` 新建的平移向量。
     */
    get translation(): Vector2;
    /**
     * 设置平移分量。
     * @param value 提供新 `m31`、`m32` 分量的平移向量。
     */
    set translation(value: Vector2);
    /**
     * 返回新的单位变换。
     * @returns 新的单位变换矩阵。
     */
    static get identity(): Matrix3x2;
    /**
     * 从平移向量创建变换。
     * @param offset 平移偏移量，其 `x`、`y` 分量写入 `m31`、`m32`。
     * @returns 新的纯平移变换矩阵。
     */
    static createTranslation(offset: Vector2): Matrix3x2;
    /**
     * 从两个平移分量创建变换。
     * @param x 平移的 X 分量。
     * @param y 平移的 Y 分量。
     * @returns 新的纯平移变换矩阵。
     */
    static createTranslation(x: number, y: number): Matrix3x2;
    /**
     * 从缩放向量创建均匀或分轴缩放。
     * @param scale 缩放向量，其 `x`、`y` 分量分别作为 X、Y 轴缩放系数。
     * @returns 新的缩放矩阵。
     */
    static createScale(scale: Vector2): Matrix3x2;
    /**
     * 从数值系数创建均匀或分轴缩放。
     * @param x X 轴缩放系数；省略 `y` 时同时作为 Y 轴缩放系数。
     * @param y 可选的 Y 轴缩放系数，默认等于 `x`。
     * @returns 新的缩放矩阵。
     */
    static createScale(x: number, y?: number): Matrix3x2;
    /**
     * 绕原点旋转，弧度为正时从 +X 转向 +Y。
     * @param radians 旋转角，单位为弧度；正值从 +X 转向 +Y。
     * @returns 新的绕原点旋转矩阵。
     */
    static createRotation(radians: number): Matrix3x2;
    /**
     * 返回二维线性部分的行列式。
     * @returns 二维线性部分的行列式。
     */
    determinant(): number;
    /**
     * 先应用 a 再应用 b；输出可与任意输入重合。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 新建的组合变换矩阵。
     */
    static multiply(a: Matrix3x2, b: Matrix3x2): Matrix3x2;
    /**
     * 先应用 a 再应用 b，将组合结果写入 `result`；输出可与任意输入重合。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @param result 接收组合结果的矩阵，可与 `a` 或 `b` 重合。
     */
    static multiply(a: Matrix3x2, b: Matrix3x2, result: Matrix3x2): void;
    /**
     * 尝试求逆。奇异或结果非有限时返回 false，不修改输出。
     * @param input 待求逆的仿射矩阵，不会被修改。
     * @param result 成功时接收逆矩阵的输出矩阵，失败时保持不变。
     * @returns 求逆成功且所有分量可表示为有限单精度数时为 `true`，否则为 `false`。
     */
    static tryInvert(input: Matrix3x2, result: Matrix3x2): boolean;
    /**
     * 求仿射逆矩阵，可原地写回；不可逆时抛出 RangeError。
     * @param input 待求逆的仿射矩阵。
     * @returns 新的逆矩阵；矩阵不可逆或结果非有限时抛出 `RangeError`。
     */
    static invert(input: Matrix3x2): Matrix3x2;
    /**
     * 求仿射逆矩阵并写入 `result`；不可逆时抛出 RangeError。
     * @param input 待求逆的仿射矩阵。
     * @param result 接收逆矩阵的输出矩阵，可与 `input` 重合。
     */
    static invert(input: Matrix3x2, result: Matrix3x2): void;
    /**
     * 转置二维线性部分；仿射平移仍保持在第三行。
     * @param input 待转置的矩阵。
     * @returns 新的转置矩阵。
     */
    static transpose(input: Matrix3x2): Matrix3x2;
    /**
     * 转置二维线性部分并写入 `result`；仿射平移仍保持在第三行。
     * @param input 待转置的矩阵。
     * @param result 接收转置结果的输出矩阵，可与 `input` 重合。
     */
    static transpose(input: Matrix3x2, result: Matrix3x2): void;
    /**
     * 变换二维点，可将结果原地写回。
     * @param point 待变换的二维点。
     * @param matrix 应用的仿射变换。
     * @returns 新的变换后点。
     */
    static transform(point: Vector2, matrix: Matrix3x2): Vector2;
    /**
     * 变换二维点并写入 `result`，可将结果原地写回。
     * @param point 待变换的二维点。
     * @param matrix 应用的仿射变换。
     * @param result 接收变换结果的点，可与 `point` 重合。
     */
    static transform(point: Vector2, matrix: Matrix3x2, result: Vector2): void;
    /**
     * 变换二维点，包含平移。
     * @param point 待变换的二维点。
     * @returns 包含平移的新点。
     */
    transformPoint(point: Vector2): Vector2;
    /**
     * 变换位移向量，不包含平移。
     * @param v 待变换的位移向量。
     * @returns 忽略平移后的新方向向量。
     */
    transformVector(v: Vector2): Vector2;
    /**
     * 补齐齐次列，供 (x, y, 1) 左乘。
     * @returns 补齐最后一列 `(0, 0, 1)` 的 3×3 齐次矩阵。
     */
    toMatrix3x3(): Matrix3x3;
    /**
     * 嵌入四维齐次矩阵，保持 Z 坐标不变。
     * @returns 在 XY 平面执行相同变换、保持 Z 坐标不变的四维齐次矩阵。
     */
    toMatrix(): Matrix;
    /**
     * 从四维齐次矩阵提取 XY 平面线性部分及平移，忽略 Z 和透视项。
     * @param m 源四维齐次矩阵。
     * @returns 提取出的二维仿射矩阵。
     */
    static fromMatrix(m: Matrix): Matrix3x2;
}
/** 三维线性矩阵，使用行向量、行主序。无参构造零矩阵，单位矩阵请用 identity。 */
export declare class Matrix3x3 {
    /** 与各分量共享存储的行主序数组。 */
    readonly values: Float32Array<ArrayBuffer>;
    /** 构造 3×3 零矩阵。 */
    constructor();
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
    constructor(m11: number, m12: number, m13: number, m21: number, m22: number, m23: number, m31: number, m32: number, m33: number);
    /**
     * 读取第 1 行第 1 列分量。
     * @returns 当前矩阵的 `m11` 分量。
     */
    get m11(): number;
    /**
     * 设置第 1 行第 1 列分量。
     * @param v 新的 `m11` 分量值。
     */
    set m11(v: number);
    /**
     * 读取第 1 行第 2 列分量。
     * @returns 当前矩阵的 `m12` 分量。
     */
    get m12(): number;
    /**
     * 设置第 1 行第 2 列分量。
     * @param v 新的 `m12` 分量值。
     */
    set m12(v: number);
    /**
     * 读取第 1 行第 3 列分量。
     * @returns 当前矩阵的 `m13` 分量。
     */
    get m13(): number;
    /**
     * 设置第 1 行第 3 列分量。
     * @param v 新的 `m13` 分量值。
     */
    set m13(v: number);
    /**
     * 读取第 2 行第 1 列分量。
     * @returns 当前矩阵的 `m21` 分量。
     */
    get m21(): number;
    /**
     * 设置第 2 行第 1 列分量。
     * @param v 新的 `m21` 分量值。
     */
    set m21(v: number);
    /**
     * 读取第 2 行第 2 列分量。
     * @returns 当前矩阵的 `m22` 分量。
     */
    get m22(): number;
    /**
     * 设置第 2 行第 2 列分量。
     * @param v 新的 `m22` 分量值。
     */
    set m22(v: number);
    /**
     * 读取第 2 行第 3 列分量。
     * @returns 当前矩阵的 `m23` 分量。
     */
    get m23(): number;
    /**
     * 设置第 2 行第 3 列分量。
     * @param v 新的 `m23` 分量值。
     */
    set m23(v: number);
    /**
     * 读取第 3 行第 1 列分量。
     * @returns 当前矩阵的 `m31` 分量。
     */
    get m31(): number;
    /**
     * 设置第 3 行第 1 列分量。
     * @param v 新的 `m31` 分量值。
     */
    set m31(v: number);
    /**
     * 读取第 3 行第 2 列分量。
     * @returns 当前矩阵的 `m32` 分量。
     */
    get m32(): number;
    /**
     * 设置第 3 行第 2 列分量。
     * @param v 新的 `m32` 分量值。
     */
    set m32(v: number);
    /**
     * 读取第 3 行第 3 列分量。
     * @returns 当前矩阵的 `m33` 分量。
     */
    get m33(): number;
    /**
     * 设置第 3 行第 3 列分量。
     * @param v 新的 `m33` 分量值。
     */
    set m33(v: number);
    /**
     * 按行主序迭代九个矩阵元素。
     * @returns 与内部 `values` 共享存储的迭代器。
     */
    [Symbol.iterator](): IterableIterator<number>;
    /**
     * 返回新的单位矩阵。
     * @returns 新的 3×3 单位矩阵。
     */
    static get identity(): Matrix3x3;
    /**
     * 从缩放向量或均匀系数创建三维缩放矩阵。
     * @param scale 均匀缩放系数或三分量缩放向量。
     * @returns 新的三维缩放矩阵。
     */
    static createScale(scale: Vector3 | number): Matrix3x3;
    /**
     * 从三个分量创建三维缩放矩阵。
     * @param x X 轴缩放系数。
     * @param y Y 轴缩放系数。
     * @param z Z 轴缩放系数。
     * @returns 新的三维缩放矩阵。
     */
    static createScale(x: number, y: number, z: number): Matrix3x3;
    /**
     * 从单位四元数创建旋转矩阵。
     * @param rotation 表示旋转的单位四元数。
     * @returns 由该四元数构造的 3×3 旋转矩阵。
     */
    static createFromQuaternion(rotation: Quaternion): Matrix3x3;
    /**
     * 按第一行展开得到行列式。
     * @returns 3×3 矩阵的行列式。
     */
    determinant(): number;
    /**
     * 先应用 a 再应用 b；输出可与任意输入重合。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 新建的组合矩阵。
     */
    static multiply(a: Matrix3x3, b: Matrix3x3): Matrix3x3;
    /**
     * 先应用 a 再应用 b，将组合结果写入 `result`；输出可与任意输入重合。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @param result 接收组合结果的矩阵，可与 `a` 或 `b` 重合。
     */
    static multiply(a: Matrix3x3, b: Matrix3x3, result: Matrix3x3): void;
    /**
     * 尝试求逆。奇异或结果非有限时返回 false，不修改输出。
     * @param input 待求逆的三维矩阵，不会被修改。
     * @param result 成功时接收逆矩阵的输出矩阵，失败时保持不变。
     * @returns 求逆成功且所有分量可表示为有限单精度数时为 `true`，否则为 `false`。
     */
    static tryInvert(input: Matrix3x3, result: Matrix3x3): boolean;
    /**
     * 求逆，可原地写回；不可逆时抛出 RangeError。
     * @param input 待求逆的三维矩阵。
     * @returns 新的逆矩阵；矩阵不可逆或结果非有限时抛出 `RangeError`。
     */
    static invert(input: Matrix3x3): Matrix3x3;
    /**
     * 求逆并写入 `result`；不可逆时抛出 RangeError。
     * @param input 待求逆的三维矩阵。
     * @param result 接收逆矩阵的输出矩阵，可与 `input` 重合。
     */
    static invert(input: Matrix3x3, result: Matrix3x3): void;
    /**
     * 交换行列，可原地写回。
     * @param input 待转置的矩阵。
     * @returns 新的转置矩阵。
     */
    static transpose(input: Matrix3x3): Matrix3x3;
    /**
     * 交换行列并写入 `result`，可原地写回。
     * @param input 待转置的矩阵。
     * @param result 接收转置结果的输出矩阵，可与 `input` 重合。
     */
    static transpose(input: Matrix3x3, result: Matrix3x3): void;
    /**
     * 左乘三维行向量，可原地写回。
     * @param value 待变换的三维向量。
     * @param matrix 应用的线性变换矩阵。
     * @returns 新的变换后向量。
     */
    static transform(value: Vector3, matrix: Matrix3x3): Vector3;
    /**
     * 左乘三维行向量并写入 `result`，可原地写回。
     * @param value 待变换的三维向量。
     * @param matrix 应用的线性变换矩阵。
     * @param result 接收变换结果的向量，可与 `value` 重合。
     */
    static transform(value: Vector3, matrix: Matrix3x3, result: Vector3): void;
    /**
     * 变换三维向量。
     * @param value 待变换的三维向量。
     * @returns 新的变换后向量。
     */
    transform(value: Vector3): Vector3;
    /**
     * 嵌入四维齐次矩阵，不包含平移。
     * @returns 线性部分相同、平移为零的四维齐次矩阵。
     */
    toMatrix(): Matrix;
    /**
     * 提取四维齐次矩阵左上角的 3×3 线性部分。
     * @param m 源四维齐次矩阵。
     * @returns 由左上角 3×3 元素构造的线性矩阵。
     */
    static fromMatrix(m: Matrix): Matrix3x3;
}
