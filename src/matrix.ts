import type { WithResult } from "./internal/overload.js";
import overload from "@jyostudio/overload";
import { checkSetterType, lazyCheckSetterType } from "@jyostudio/overload/decorator";
import { Projection } from "./projection.js";
import type { OffCenterOptions, OrthographicOptions, PerspectiveOptions, ProjectionOptions } from "./projection.js";
import { Plane } from "./plane.js";
import { Quaternion } from "./quaternion.js";
import { Matrix3x3 } from "./small-matrices.js";
import { Vector3 } from "./vector3.js";

/** 用于缓存重载构造器实现的私有符号。 */
const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 表示一个 4×4 矩阵，内部以行主序的 `Float32Array` 存储 16 个单精度浮点元素。
 * @class
 */
export class Matrix {
    /**
     * 返回单位矩阵（标识矩阵）的新实例。
     * @returns 新建的 4×4 单位矩阵。
     */
    public static get identity(): Matrix {
        return new Matrix(
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1
        );
    }

    /**
     * 获取矩阵第 1 行第 1 列的值。
     * @returns 第 1 行第 1 列的元素值。
     */
    public get m11(): number {
        return this.#values[0];
    }

    /**
     * 设置矩阵第 1 行第 1 列的值。
     * @param value 写入第 1 行第 1 列的新元素值。
     */
    @checkSetterType(Number)
    public set m11(value: number) {
        this.#values[0] = value;
    }

    /**
     * 获取矩阵第 1 行第 2 列的值。
     * @returns 第 1 行第 2 列的元素值。
     */
    public get m12(): number {
        return this.#values[1];
    }

    /**
     * 设置矩阵第 1 行第 2 列的值。
     * @param value 写入第 1 行第 2 列的新元素值。
     */
    @checkSetterType(Number)
    public set m12(value: number) {
        this.#values[1] = value;
    }

    /**
     * 获取矩阵第 1 行第 3 列的值。
     * @returns 第 1 行第 3 列的元素值。
     */
    public get m13(): number {
        return this.#values[2];
    }

    /**
     * 设置矩阵第 1 行第 3 列的值。
     * @param value 写入第 1 行第 3 列的新元素值。
     */
    @checkSetterType(Number)
    public set m13(value: number) {
        this.#values[2] = value;
    }

    /**
     * 获取矩阵第 1 行第 4 列的值。
     * @returns 第 1 行第 4 列的元素值。
     */
    public get m14(): number {
        return this.#values[3];
    }

    /**
     * 设置矩阵第 1 行第 4 列的值。
     * @param value 写入第 1 行第 4 列的新元素值。
     */
    @checkSetterType(Number)
    public set m14(value: number) {
        this.#values[3] = value;
    }

    /**
     * 获取矩阵第 2 行第 1 列的值。
     * @returns 第 2 行第 1 列的元素值。
     */
    public get m21(): number {
        return this.#values[4];
    }

    /**
     * 设置矩阵第 2 行第 1 列的值。
     * @param value 写入第 2 行第 1 列的新元素值。
     */
    @checkSetterType(Number)
    public set m21(value: number) {
        this.#values[4] = value;
    }

    /**
     * 获取矩阵第 2 行第 2 列的值。
     * @returns 第 2 行第 2 列的元素值。
     */
    public get m22(): number {
        return this.#values[5];
    }

    /**
     * 设置矩阵第 2 行第 2 列的值。
     * @param value 写入第 2 行第 2 列的新元素值。
     */
    @checkSetterType(Number)
    public set m22(value: number) {
        this.#values[5] = value;
    }

    /**
     * 获取矩阵第 2 行第 3 列的值。
     * @returns 第 2 行第 3 列的元素值。
     */
    public get m23(): number {
        return this.#values[6];
    }

    /**
     * 设置矩阵第 2 行第 3 列的值。
     * @param value 写入第 2 行第 3 列的新元素值。
     */
    @checkSetterType(Number)
    public set m23(value: number) {
        this.#values[6] = value;
    }

    /**
     * 获取矩阵第 2 行第 4 列的值。
     * @returns 第 2 行第 4 列的元素值。
     */
    public get m24(): number {
        return this.#values[7];
    }

    /**
     * 设置矩阵第 2 行第 4 列的值。
     * @param value 写入第 2 行第 4 列的新元素值。
     */
    @checkSetterType(Number)
    public set m24(value: number) {
        this.#values[7] = value;
    }

    /**
     * 获取矩阵第 3 行第 1 列的值。
     * @returns 第 3 行第 1 列的元素值。
     */
    public get m31(): number {
        return this.#values[8];
    }

    /**
     * 设置矩阵第 3 行第 1 列的值。
     * @param value 写入第 3 行第 1 列的新元素值。
     */
    @checkSetterType(Number)
    public set m31(value: number) {
        this.#values[8] = value;
    }

    /**
     * 获取矩阵第 3 行第 2 列的值。
     * @returns 第 3 行第 2 列的元素值。
     */
    public get m32(): number {
        return this.#values[9];
    }

    /**
     * 设置矩阵第 3 行第 2 列的值。
     * @param value 写入第 3 行第 2 列的新元素值。
     */
    @checkSetterType(Number)
    public set m32(value: number) {
        this.#values[9] = value;
    }

    /**
     * 获取矩阵第 3 行第 3 列的值。
     * @returns 第 3 行第 3 列的元素值。
     */
    public get m33(): number {
        return this.#values[10];
    }

    /**
     * 设置矩阵第 3 行第 3 列的值。
     * @param value 写入第 3 行第 3 列的新元素值。
     */
    @checkSetterType(Number)
    public set m33(value: number) {
        this.#values[10] = value;
    }

    /**
     * 获取矩阵第 3 行第 4 列的值。
     * @returns 第 3 行第 4 列的元素值。
     */
    public get m34(): number {
        return this.#values[11];
    }

    /**
     * 设置矩阵第 3 行第 4 列的值。
     * @param value 写入第 3 行第 4 列的新元素值。
     */
    @checkSetterType(Number)
    public set m34(value: number) {
        this.#values[11] = value;
    }

    /**
     * 获取矩阵第 4 行第 1 列的值。
     * @returns 第 4 行第 1 列的元素值。
     */
    public get m41(): number {
        return this.#values[12];
    }

    /**
     * 设置矩阵第 4 行第 1 列的值。
     * @param value 写入第 4 行第 1 列的新元素值。
     */
    @checkSetterType(Number)
    public set m41(value: number) {
        this.#values[12] = value;
    }

    /**
     * 获取矩阵第 4 行第 2 列的值。
     * @returns 第 4 行第 2 列的元素值。
     */
    public get m42(): number {
        return this.#values[13];
    }

    /**
     * 设置矩阵第 4 行第 2 列的值。
     * @param value 写入第 4 行第 2 列的新元素值。
     */
    @checkSetterType(Number)
    public set m42(value: number) {
        this.#values[13] = value;
    }

    /**
     * 获取矩阵第 4 行第 3 列的值。
     * @returns 第 4 行第 3 列的元素值。
     */
    public get m43(): number {
        return this.#values[14];
    }

    /**
     * 设置矩阵第 4 行第 3 列的值。
     * @param value 写入第 4 行第 3 列的新元素值。
     */
    @checkSetterType(Number)
    public set m43(value: number) {
        this.#values[14] = value;
    }

    /**
     * 获取矩阵第 4 行第 4 列的值。
     * @returns 第 4 行第 4 列的元素值。
     */
    public get m44(): number {
        return this.#values[15];
    }

    /**
     * 设置矩阵第 4 行第 4 列的值。
     * @param value 写入第 4 行第 4 列的新元素值。
     */
    @checkSetterType(Number)
    public set m44(value: number) {
        this.#values[15] = value;
    }

    /**
     * 获取 Matrix 的后向矢量。
     * @returns 由矩阵第三行前三个元素（m31、m32、m33）组成的后向基矢量。
     */
    public get backward(): Vector3 {
        return new Vector3(this.#values[8], this.#values[9], this.#values[10]);
    }

    /**
     * 设置 Matrix 的后向矢量。
     * @param value 新的后向矢量，其 x、y、z 分量分别写入矩阵第三行前三列。
     */
    @lazyCheckSetterType(() => Vector3)
    public set backward(value: Vector3) {
        this.#values[8] = value.x;
        this.#values[9] = value.y;
        this.#values[10] = value.z;
    }

    /**
     * 获取 Matrix 的向下矢量。
     * @returns 由矩阵第二行前三个元素取反（-m21、-m22、-m23）得到的向下基矢量。
     */
    public get down(): Vector3 {
        return new Vector3(-this.#values[4], -this.#values[5], -this.#values[6]);
    }

    /**
     * 设置 Matrix 的向下矢量。
     * @param value 新的向下矢量，其 x、y、z 分量的相反数分别写入矩阵第二行前三列。
     */
    @lazyCheckSetterType(() => Vector3)
    public set down(value: Vector3) {
        this.#values[4] = -value.x;
        this.#values[5] = -value.y;
        this.#values[6] = -value.z;
    }

    /**
     * 获取 Matrix 的向前矢量。
     * @returns 由矩阵第三行前三个元素取反（-m31、-m32、-m33）得到的向前基矢量。
     */
    public get forward(): Vector3 {
        return new Vector3(-this.#values[8], -this.#values[9], -this.#values[10]);
    }

    /**
     * 设置 Matrix 的向前矢量。
     * @param value 新的向前矢量，其 x、y、z 分量的相反数分别写入矩阵第三行前三列。
     */
    @lazyCheckSetterType(() => Vector3)
    public set forward(value: Vector3) {
        this.#values[8] = -value.x;
        this.#values[9] = -value.y;
        this.#values[10] = -value.z;
    }

    /**
     * 获取 Matrix 的向左矢量。
     * @returns 由矩阵第一行前三个元素取反（-m11、-m12、-m13）得到的向左基矢量。
     */
    public get left(): Vector3 {
        return new Vector3(-this.#values[0], -this.#values[1], -this.#values[2]);
    }

    /**
     * 设置 Matrix 的向左矢量。
     * @param value 新的向左矢量，其 x、y、z 分量的相反数分别写入矩阵第一行前三列。
     */
    @lazyCheckSetterType(() => Vector3)
    public set left(value: Vector3) {
        this.#values[0] = -value.x;
        this.#values[1] = -value.y;
        this.#values[2] = -value.z;
    }

    /**
     * 获取 Matrix 的向右矢量。
     * @returns 由矩阵第一行前三个元素（m11、m12、m13）组成的向右基矢量。
     */
    public get right(): Vector3 {
        return new Vector3(this.#values[0], this.#values[1], this.#values[2]);
    }

    /**
     * 设置 Matrix 的向右矢量。
     * @param value 新的向右矢量，其 x、y、z 分量分别写入矩阵第一行前三列。
     */
    @lazyCheckSetterType(() => Vector3)
    public set right(value: Vector3) {
        this.#values[0] = value.x;
        this.#values[1] = value.y;
        this.#values[2] = value.z;
    }

    /**
     * 获取 Matrix 的平移矢量。
     * @returns 由矩阵第四行前三个元素（m41、m42、m43）组成的平移矢量。
     */
    public get translation(): Vector3 {
        return new Vector3(this.#values[12], this.#values[13], this.#values[14]);
    }

    /**
     * 设置 Matrix 的平移矢量。
     * @param value 新的平移矢量，其 x、y、z 分量分别写入矩阵第四行前三列。
     */
    @lazyCheckSetterType(() => Vector3)
    public set translation(value: Vector3) {
        this.#values[12] = value.x;
        this.#values[13] = value.y;
        this.#values[14] = value.z;
    }

    /**
     * 获取 Matrix 的向上矢量。
     * @returns 由矩阵第二行前三个元素（m21、m22、m23）组成的向上基矢量。
     */
    public get up(): Vector3 {
        return new Vector3(this.#values[4], this.#values[5], this.#values[6]);
    }

    /**
     * 设置 Matrix 的向上矢量。
     * @param value 新的向上矢量，其 x、y、z 分量分别写入矩阵第二行前三列。
     */
    @lazyCheckSetterType(() => Vector3)
    public set up(value: Vector3) {
        this.#values[4] = value.x;
        this.#values[5] = value.y;
        this.#values[6] = value.z;
    }

    /**
     * 按行主序保存 16 个矩阵元素的内部数组。
     */
    #values = new Float32Array(16);

    /**
     * 获取矩阵元素数组。
     * @returns 直接引用内部存储的行主序 `Float32Array`，修改其内容会同时改变矩阵本身。
     */
    get values(): Float32Array {
        return this.#values;
    }

    /**
     * 新建一个空的 Matrix 实例，所有元素初始化为 0。
     */
    constructor();
    /**
     * 初始化新的 Matrix 实例。
     * @param m11 m11 的初始化值。
     * @param m12 m12 的初始化值。
     * @param m13 m13 的初始化值。
     * @param m14 m14 的初始化值。
     * @param m21 m21 的初始化值。
     * @param m22 m22 的初始化值。
     * @param m23 m23 的初始化值。
     * @param m24 m24 的初始化值。
     * @param m31 m31 的初始化值。
     * @param m32 m32 的初始化值。
     * @param m33 m33 的初始化值。
     * @param m34 m34 的初始化值。
     * @param m41 m41 的初始化值。
     * @param m42 m42 的初始化值。
     * @param m43 m43 的初始化值。
     * @param m44 m44 的初始化值。
     */
    constructor(
        m11: number,
        m12: number,
        m13: number,
        m14: number,
        m21: number,
        m22: number,
        m23: number,
        m24: number,
        m31: number,
        m32: number,
        m33: number,
        m34: number,
        m41: number,
        m42: number,
        m43: number,
        m44: number
    );
    /**
     * 按重载签名接收的实参构造矩阵实例。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        Matrix[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 结构化构造函数。
     * @returns 新建的空 Matrix 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"]() {
        return new Matrix();
    }

    /**
     * 初始化构造器重载并分发构造参数。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        Matrix[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function () { })
            .add([Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number], function (this: Matrix, m11, m12, m13, m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44) {
                this.#values[0] = m11, this.#values[1] = m12, this.#values[2] = m13, this.#values[3] = m14;
                this.#values[4] = m21, this.#values[5] = m22, this.#values[6] = m23, this.#values[7] = m24;
                this.#values[8] = m31, this.#values[9] = m32, this.#values[10] = m33, this.#values[11] = m34;
                this.#values[12] = m41, this.#values[13] = m42, this.#values[14] = m43, this.#values[15] = m44;
            }).compile();

        return Matrix[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 按行主序依次迭代矩阵的 16 个元素。
     * @returns 依次产生各元素值的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<number> {
        const elements = [
            this.#values[0], this.#values[1], this.#values[2], this.#values[3],
            this.#values[4], this.#values[5], this.#values[6], this.#values[7],
            this.#values[8], this.#values[9], this.#values[10], this.#values[11],
            this.#values[12], this.#values[13], this.#values[14], this.#values[15]
        ];
        for (const element of elements) {
            yield element;
        }
    }

    /**
     * 将两个矩阵逐元素相加。
     * @param matrix1 第一个源矩阵。
     * @param matrix2 第二个源矩阵。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入两个矩阵对应元素之和。
     * @returns 未提供 `result` 时返回包含两个矩阵对应元素之和的新矩阵。
     */
    public static add: WithResult<[matrix1: Matrix, matrix2: Matrix], Matrix> =
        overload()
            .add([Matrix, Matrix], function (matrix1, matrix2) {
                return new Matrix(
                    matrix1.#values[0] + matrix2.#values[0], matrix1.#values[1] + matrix2.#values[1], matrix1.#values[2] + matrix2.#values[2], matrix1.#values[3] + matrix2.#values[3],
                    matrix1.#values[4] + matrix2.#values[4], matrix1.#values[5] + matrix2.#values[5], matrix1.#values[6] + matrix2.#values[6], matrix1.#values[7] + matrix2.#values[7],
                    matrix1.#values[8] + matrix2.#values[8], matrix1.#values[9] + matrix2.#values[9], matrix1.#values[10] + matrix2.#values[10], matrix1.#values[11] + matrix2.#values[11],
                    matrix1.#values[12] + matrix2.#values[12], matrix1.#values[13] + matrix2.#values[13], matrix1.#values[14] + matrix2.#values[14], matrix1.#values[15] + matrix2.#values[15]
                );
            })
            .add([Matrix, Matrix, Matrix], function (matrix1, matrix2, result) {
                result.#values[0] = matrix1.#values[0] + matrix2.#values[0];
                result.#values[1] = matrix1.#values[1] + matrix2.#values[1];
                result.#values[2] = matrix1.#values[2] + matrix2.#values[2];
                result.#values[3] = matrix1.#values[3] + matrix2.#values[3];
                result.#values[4] = matrix1.#values[4] + matrix2.#values[4];
                result.#values[5] = matrix1.#values[5] + matrix2.#values[5];
                result.#values[6] = matrix1.#values[6] + matrix2.#values[6];
                result.#values[7] = matrix1.#values[7] + matrix2.#values[7];
                result.#values[8] = matrix1.#values[8] + matrix2.#values[8];
                result.#values[9] = matrix1.#values[9] + matrix2.#values[9];
                result.#values[10] = matrix1.#values[10] + matrix2.#values[10];
                result.#values[11] = matrix1.#values[11] + matrix2.#values[11];
                result.#values[12] = matrix1.#values[12] + matrix2.#values[12];
                result.#values[13] = matrix1.#values[13] + matrix2.#values[13];
                result.#values[14] = matrix1.#values[14] + matrix2.#values[14];
                result.#values[15] = matrix1.#values[15] + matrix2.#values[15];
            }).compile();

    /**
     * 创建一个朝向摄影机、绕指定对象位置旋转的公告板（billboard）矩阵。
     * @param objectPosition 公告板所围绕对象的位置，同时作为矩阵的平移部分。
     * @param cameraPosition 摄影机位置。
     * @param cameraUpVector 摄影机的向上矢量。
     * @param cameraForwardVector 可选的摄影机向前矢量；当对象与摄影机位置重合时用于确定朝向，可为 `null`。
     * @returns 新创建的公告板矩阵。
     */
    public static createBillboard(
        objectPosition: Vector3,
        cameraPosition: Vector3,
        cameraUpVector: Vector3,
        cameraForwardVector: Vector3 | null
    ): Matrix;
    /**
     * 创建一个朝向摄影机、绕指定对象位置旋转的公告板（billboard）矩阵，并写入现有矩阵。
     * @param objectPosition 公告板所围绕对象的位置，同时作为矩阵的平移部分。
     * @param cameraPosition 摄影机位置。
     * @param cameraUpVector 摄影机的向上矢量。
     * @param cameraForwardVector 可选的摄影机向前矢量；当对象与摄影机位置重合时用于确定朝向，可为 `null`。
     * @param result [OutAttribute] 用于接收结果的公告板矩阵。
     */
    public static createBillboard(
        objectPosition: Vector3,
        cameraPosition: Vector3,
        cameraUpVector: Vector3,
        cameraForwardVector: Vector3 | null,
        result: Matrix
    ): void;
    /**
     * 按重载签名创建公告板矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的公告板矩阵；提供时写入并返回 `undefined`。
     */
    public static createBillboard(...params: any): any {
        Matrix.createBillboard = overload()
            .add([Vector3, Vector3, Vector3, [Vector3, null]], function (objectPosition, cameraPosition, cameraUpVector, cameraForwardVector) {
                const ox = objectPosition.x, oy = objectPosition.y, oz = objectPosition.z;
                const cx = cameraPosition.x, cy = cameraPosition.y, cz = cameraPosition.z;
                const cux = cameraUpVector.x, cuy = cameraUpVector.y, cuz = cameraUpVector.z;

                let vx = ox - cx;
                let vy = oy - cy;
                let vz = oz - cz;

                const num = vx * vx + vy * vy + vz * vz;

                if (num < 0.0001) {
                    if (null === cameraForwardVector) {
                        vx = 0; vy = 0; vz = -1; // 等价于 Vector3.forward
                    } else {
                        vx = -cameraForwardVector.x;
                        vy = -cameraForwardVector.y;
                        vz = -cameraForwardVector.z;
                    }
                } else {
                    const invLen = 1 / Math.sqrt(num);
                    vx *= invLen;
                    vy *= invLen;
                    vz *= invLen;
                }

                // 计算叉积 vector2 = cross(cameraUpVector, vector)
                let v2x = cuy * vz - cuz * vy;
                let v2y = cuz * vx - cux * vz;
                let v2z = cux * vy - cuy * vx;

                // 将 vector2 归一化
                const len2 = v2x * v2x + v2y * v2y + v2z * v2z;
                const invLen2 = 1 / Math.sqrt(len2);
                v2x *= invLen2;
                v2y *= invLen2;
                v2z *= invLen2;

                // 计算叉积 vector3 = cross(vector, vector2)
                const v3x = vy * v2z - vz * v2y;
                const v3y = vz * v2x - vx * v2z;
                const v3z = vx * v2y - vy * v2x;

                return new Matrix(
                    v2x, v2y, v2z, 0,
                    v3x, v3y, v3z, 0,
                    vx, vy, vz, 0,
                    ox, oy, oz, 1
                );
            })
            .add([Vector3, Vector3, Vector3, [Vector3, null], Matrix], function (objectPosition, cameraPosition, cameraUpVector, cameraForwardVector, result) {
                const ox = objectPosition.x, oy = objectPosition.y, oz = objectPosition.z;
                const cx = cameraPosition.x, cy = cameraPosition.y, cz = cameraPosition.z;
                const cux = cameraUpVector.x, cuy = cameraUpVector.y, cuz = cameraUpVector.z;

                let vx = ox - cx;
                let vy = oy - cy;
                let vz = oz - cz;

                const num = vx * vx + vy * vy + vz * vz;

                if (num < 0.0001) {
                    if (null === cameraForwardVector) {
                        vx = 0; vy = 0; vz = -1; // 等价于 Vector3.forward
                    } else {
                        vx = -cameraForwardVector.x;
                        vy = -cameraForwardVector.y;
                        vz = -cameraForwardVector.z;
                    }
                } else {
                    const invLen = 1 / Math.sqrt(num);
                    vx *= invLen;
                    vy *= invLen;
                    vz *= invLen;
                }

                // 计算叉积 vector2 = cross(cameraUpVector, vector)
                let v2x = cuy * vz - cuz * vy;
                let v2y = cuz * vx - cux * vz;
                let v2z = cux * vy - cuy * vx;

                // 将 vector2 归一化
                const len2 = v2x * v2x + v2y * v2y + v2z * v2z;
                const invLen2 = 1 / Math.sqrt(len2);
                v2x *= invLen2;
                v2y *= invLen2;
                v2z *= invLen2;

                // 计算叉积 vector3 = cross(vector, vector2)
                const v3x = vy * v2z - vz * v2y;
                const v3y = vz * v2x - vx * v2z;
                const v3z = vx * v2y - vy * v2x;

                result.#values[0] = v2x;
                result.#values[1] = v2y;
                result.#values[2] = v2z;
                result.#values[3] = 0;
                result.#values[4] = v3x;
                result.#values[5] = v3y;
                result.#values[6] = v3z;
                result.#values[7] = 0;
                result.#values[8] = vx;
                result.#values[9] = vy;
                result.#values[10] = vz;
                result.#values[11] = 0;
                result.#values[12] = ox;
                result.#values[13] = oy;
                result.#values[14] = oz;
                result.#values[15] = 1;
            }).compile() as typeof Matrix.createBillboard;

        return Matrix.createBillboard.apply(this, params);
    }

    /**
     * 创建一个绕指定旋转轴旋转的受约束公告板（billboard）矩阵。
     * @param objectPosition 公告板所围绕对象的位置，同时作为矩阵的平移部分。
     * @param cameraPosition 摄影机位置。
     * @param rotateAxis 公告板的旋转轴。
     * @param cameraForwardVector 可选的摄影机向前矢量；当对象与摄影机位置重合时用于确定朝向，可为 `null`。
     * @param objectForwardVector 可选的对象向前矢量；当对象朝向与旋转轴平行时用于确定朝向，可为 `null`。
     * @returns 新创建的受约束公告板矩阵。
     */
    public static createConstrainedBillboard(
        objectPosition: Vector3,
        cameraPosition: Vector3,
        rotateAxis: Vector3,
        cameraForwardVector: Vector3 | null,
        objectForwardVector: Vector3 | null
    ): Matrix;
    /**
     * 创建一个绕指定旋转轴旋转的受约束公告板（billboard）矩阵，并写入现有矩阵。
     * @param objectPosition 公告板所围绕对象的位置，同时作为矩阵的平移部分。
     * @param cameraPosition 摄影机位置。
     * @param rotateAxis 公告板的旋转轴。
     * @param cameraForwardVector 可选的摄影机向前矢量；当对象与摄影机位置重合时用于确定朝向，可为 `null`。
     * @param objectForwardVector 可选的对象向前矢量；当对象朝向与旋转轴平行时用于确定朝向，可为 `null`。
     * @param result [OutAttribute] 用于接收结果的受约束公告板矩阵。
     */
    public static createConstrainedBillboard(
        objectPosition: Vector3,
        cameraPosition: Vector3,
        rotateAxis: Vector3,
        cameraForwardVector: Vector3 | null,
        objectForwardVector: Vector3 | null,
        result: Matrix
    ): void;
    /**
     * 按重载签名创建受约束公告板矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的受约束公告板矩阵；提供时写入并返回 `undefined`。
     */
    public static createConstrainedBillboard(...params: any): any {
        Matrix.createConstrainedBillboard = overload()
            .add([Vector3, Vector3, Vector3, [Vector3, null], [Vector3, null]], function (objectPosition, cameraPosition, rotateAxis, cameraForwardVector, objectForwardVector) {
                const ox = objectPosition.x, oy = objectPosition.y, oz = objectPosition.z;

                let v2x = ox - cameraPosition.x;
                let v2y = oy - cameraPosition.y;
                let v2z = oz - cameraPosition.z;

                let num2 = v2x * v2x + v2y * v2y + v2z * v2z;
                if (num2 < 0.0001) {
                    if (!cameraForwardVector) {
                        v2x = 0; v2y = 0; v2z = -1; // 等价于 Vector3.forward
                    } else {
                        v2x = -cameraForwardVector.x;
                        v2y = -cameraForwardVector.y;
                        v2z = -cameraForwardVector.z;
                    }
                } else {
                    const val = 1 / Math.sqrt(num2);
                    v2x *= val;
                    v2y *= val;
                    v2z *= val;
                }

                const v4x = rotateAxis.x;
                const v4y = rotateAxis.y;
                const v4z = rotateAxis.z;
                let num = v4x * v2x + v4y * v2y + v4z * v2z;

                let vx, vy, vz;
                let v3x, v3y, v3z;

                if (Math.abs(num) > 0.9982547) {
                    let vec3ForwardX = 0, vec3ForwardY = 0, vec3ForwardZ = -1; // 等价于 Vector3.forward
                    if (objectForwardVector) {
                        vx = objectForwardVector.x;
                        vy = objectForwardVector.y;
                        vz = objectForwardVector.z;
                        num = v4x * vx + v4y * vy + v4z * vz;
                        if (Math.abs(num) > 0.9982547) {
                            num = ((v4x * vec3ForwardX) + (v4y * vec3ForwardY)) + (v4z * vec3ForwardZ);
                            if (Math.abs(num) > 0.9982547) {
                                vx = 1; vy = 0; vz = 0; // 等价于 Vector3.right
                            } else {
                                vx = vec3ForwardX; vy = vec3ForwardY; vz = vec3ForwardZ;
                            }
                        }
                    } else {
                        num = ((v4x * vec3ForwardX) + (v4y * vec3ForwardY)) + (v4z * vec3ForwardZ);
                        if (Math.abs(num) > 0.9982547) {
                            vx = 1; vy = 0; vz = 0; // 等价于 Vector3.right
                        } else {
                            vx = vec3ForwardX; vy = vec3ForwardY; vz = vec3ForwardZ;
                        }
                    }

                    // 计算叉积 vector3 = cross(rotateAxis, vector)
                    v3x = v4y * vz - v4z * vy;
                    v3y = v4z * vx - v4x * vz;
                    v3z = v4x * vy - v4y * vx;

                    // 将 vector3 归一化
                    const len3 = v3x * v3x + v3y * v3y + v3z * v3z;
                    const invLen3 = 1 / Math.sqrt(len3);
                    v3x *= invLen3;
                    v3y *= invLen3;
                    v3z *= invLen3;

                    // 计算叉积 vector = cross(vector3, rotateAxis)
                    vx = v3y * v4z - v3z * v4y;
                    vy = v3z * v4x - v3x * v4z;
                    vz = v3x * v4y - v3y * v4x;

                    // 将 vector 归一化
                    const len = vx * vx + vy * vy + vz * vz;
                    const invLen = 1 / Math.sqrt(len);
                    vx *= invLen;
                    vy *= invLen;
                    vz *= invLen;
                } else {
                    // 计算叉积 vector3 = cross(rotateAxis, vector2)
                    v3x = v4y * v2z - v4z * v2y;
                    v3y = v4z * v2x - v4x * v2z;
                    v3z = v4x * v2y - v4y * v2x;

                    // 将 vector3 归一化
                    const len3 = v3x * v3x + v3y * v3y + v3z * v3z;
                    const invLen3 = 1 / Math.sqrt(len3);
                    v3x *= invLen3;
                    v3y *= invLen3;
                    v3z *= invLen3;

                    // 计算叉积 vector = cross(vector3, vector4)，其中 vector4 即 rotateAxis
                    vx = v3y * v4z - v3z * v4y;
                    vy = v3z * v4x - v3x * v4z;
                    vz = v3x * v4y - v3y * v4x;

                    // 将 vector 归一化
                    const len = vx * vx + vy * vy + vz * vz;
                    const invLen = 1 / Math.sqrt(len);
                    vx *= invLen;
                    vy *= invLen;
                    vz *= invLen;
                }

                return new Matrix(
                    v3x, v3y, v3z, 0,
                    v4x, v4y, v4z, 0,
                    vx, vy, vz, 0,
                    ox, oy, oz, 1
                );
            })
            .add([Vector3, Vector3, Vector3, [Vector3, null], [Vector3, null], Matrix], function (objectPosition, cameraPosition, rotateAxis, cameraForwardVector, objectForwardVector, result) {
                const ox = objectPosition.x, oy = objectPosition.y, oz = objectPosition.z;

                let v2x = ox - cameraPosition.x;
                let v2y = oy - cameraPosition.y;
                let v2z = oz - cameraPosition.z;

                let num2 = v2x * v2x + v2y * v2y + v2z * v2z;
                if (num2 < 0.0001) {
                    if (!cameraForwardVector) {
                        v2x = 0; v2y = 0; v2z = -1; // 等价于 Vector3.forward
                    } else {
                        v2x = -cameraForwardVector.x;
                        v2y = -cameraForwardVector.y;
                        v2z = -cameraForwardVector.z;
                    }
                } else {
                    const val = 1 / Math.sqrt(num2);
                    v2x *= val;
                    v2y *= val;
                    v2z *= val;
                }

                const v4x = rotateAxis.x;
                const v4y = rotateAxis.y;
                const v4z = rotateAxis.z;
                let num = v4x * v2x + v4y * v2y + v4z * v2z;

                let vx, vy, vz;
                let v3x, v3y, v3z;

                if (Math.abs(num) > 0.9982547) {
                    let vec3ForwardX = 0, vec3ForwardY = 0, vec3ForwardZ = -1; // 等价于 Vector3.forward
                    if (objectForwardVector) {
                        vx = objectForwardVector.x;
                        vy = objectForwardVector.y;
                        vz = objectForwardVector.z;
                        num = v4x * vx + v4y * vy + v4z * vz;
                        if (Math.abs(num) > 0.9982547) {
                            num = ((v4x * vec3ForwardX) + (v4y * vec3ForwardY)) + (v4z * vec3ForwardZ);
                            if (Math.abs(num) > 0.9982547) {
                                vx = 1; vy = 0; vz = 0; // 等价于 Vector3.right
                            } else {
                                vx = vec3ForwardX; vy = vec3ForwardY; vz = vec3ForwardZ;
                            }
                        }
                    } else {
                        num = ((v4x * vec3ForwardX) + (v4y * vec3ForwardY)) + (v4z * vec3ForwardZ);
                        if (Math.abs(num) > 0.9982547) {
                            vx = 1; vy = 0; vz = 0; // 等价于 Vector3.right
                        } else {
                            vx = vec3ForwardX; vy = vec3ForwardY; vz = vec3ForwardZ;
                        }
                    }

                    // 计算叉积 vector3 = cross(rotateAxis, vector)
                    v3x = v4y * vz - v4z * vy;
                    v3y = v4z * vx - v4x * vz;
                    v3z = v4x * vy - v4y * vx;

                    // 将 vector3 归一化
                    const len3 = v3x * v3x + v3y * v3y + v3z * v3z;
                    const invLen3 = 1 / Math.sqrt(len3);
                    v3x *= invLen3;
                    v3y *= invLen3;
                    v3z *= invLen3;

                    // 计算叉积 vector = cross(vector3, rotateAxis)
                    vx = v3y * v4z - v3z * v4y;
                    vy = v3z * v4x - v3x * v4z;
                    vz = v3x * v4y - v3y * v4x;

                    // 将 vector 归一化
                    const len = vx * vx + vy * vy + vz * vz;
                    const invLen = 1 / Math.sqrt(len);
                    vx *= invLen;
                    vy *= invLen;
                    vz *= invLen;
                } else {
                    // 计算叉积 vector3 = cross(rotateAxis, vector2)
                    v3x = v4y * v2z - v4z * v2y;
                    v3y = v4z * v2x - v4x * v2z;
                    v3z = v4x * v2y - v4y * v2x;

                    // 将 vector3 归一化
                    const len3 = v3x * v3x + v3y * v3y + v3z * v3z;
                    const invLen3 = 1 / Math.sqrt(len3);
                    v3x *= invLen3;
                    v3y *= invLen3;
                    v3z *= invLen3;

                    // 计算叉积 vector = cross(vector3, vector4)，其中 vector4 即 rotateAxis
                    vx = v3y * v4z - v3z * v4y;
                    vy = v3z * v4x - v3x * v4z;
                    vz = v3x * v4y - v3y * v4x;

                    // 将 vector 归一化
                    const len = vx * vx + vy * vy + vz * vz;
                    const invLen = 1 / Math.sqrt(len);
                    vx *= invLen;
                    vy *= invLen;
                    vz *= invLen;
                }

                result.#values[0] = v3x;
                result.#values[1] = v3y;
                result.#values[2] = v3z;
                result.#values[3] = 0;
                result.#values[4] = v4x;
                result.#values[5] = v4y;
                result.#values[6] = v4z;
                result.#values[7] = 0;
                result.#values[8] = vx;
                result.#values[9] = vy;
                result.#values[10] = vz;
                result.#values[11] = 0;
                result.#values[12] = ox;
                result.#values[13] = oy;
                result.#values[14] = oz;
                result.#values[15] = 1;
            }).compile() as typeof Matrix.createConstrainedBillboard;

        return Matrix.createConstrainedBillboard.apply(this, params);
    }

    /**
     * 新建一个绕任意矢量旋转的 Matrix。
     * @param axis 要围绕旋转的轴。
     * @param angle 绕矢量旋转的角度，以弧度计。
     * @returns 新建的旋转矩阵。
     */
    public static createFromAxisAngle(axis: Vector3, angle: number): Matrix;
    /**
     * 新建一个绕任意矢量旋转的 Matrix。
     * @param axis 要围绕旋转的轴。
     * @param angle 绕矢量旋转的角度，以弧度计。
     * @param result [OutAttribute] 用于接收旋转矩阵的现有矩阵。
     */
    public static createFromAxisAngle(axis: Vector3, angle: number, result: Matrix): void;
    /**
     * 按重载签名创建绕任意轴旋转的矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入并返回 `undefined`。
     */
    public static createFromAxisAngle(...params: any): any {
        Matrix.createFromAxisAngle = overload()
            .add([Vector3, Number], function (axis, angle) {
                const axisX = axis.x, axisY = axis.y, axisZ = axis.z;
                const sinAngle = Math.sin(angle), cosAngle = Math.cos(angle);
                const axisXSquare = axisX ** 2, axisYSquare = axisY ** 2, axisZSquare = axisZ ** 2;
                const axisXY = axisX * axisY, axisXZ = axisX * axisZ, axisYZ = axisY * axisZ;

                const a = axisXY - (cosAngle * axisXY);
                const b = sinAngle * axisZ;
                const c = axisXZ - (cosAngle * axisXZ);
                const d = sinAngle * axisY;
                const e = axisYZ - (cosAngle * axisYZ);
                const f = sinAngle * axisX;

                return new Matrix(
                    axisXSquare + (cosAngle * (1 - axisXSquare)), a + b, c - d, 0,
                    a - b, axisYSquare + (cosAngle * (1 - axisYSquare)), e + f, 0,
                    c + d, e - f, axisZSquare + (cosAngle * (1 - axisZSquare)), 0,
                    0, 0, 0, 1
                );
            })
            .add([Vector3, Number, Matrix], function (axis, angle, result) {
                const axisX = axis.x, axisY = axis.y, axisZ = axis.z;
                const sinAngle = Math.sin(angle), cosAngle = Math.cos(angle);
                const axisXSquare = axisX ** 2, axisYSquare = axisY ** 2, axisZSquare = axisZ ** 2;
                const axisXY = axisX * axisY, axisXZ = axisX * axisZ, axisYZ = axisY * axisZ;

                const a = axisXY - (cosAngle * axisXY);
                const b = sinAngle * axisZ;
                const c = axisXZ - (cosAngle * axisXZ);
                const d = sinAngle * axisY;
                const e = axisYZ - (cosAngle * axisYZ);
                const f = sinAngle * axisX;

                result.#values[0] = axisXSquare + (cosAngle * (1 - axisXSquare));
                result.#values[1] = a + b;
                result.#values[2] = c - d;
                result.#values[3] = 0;
                result.#values[4] = a - b;
                result.#values[5] = axisYSquare + (cosAngle * (1 - axisYSquare));
                result.#values[6] = e + f;
                result.#values[7] = 0;
                result.#values[8] = c + d;
                result.#values[9] = e - f;
                result.#values[10] = axisZSquare + (cosAngle * (1 - axisZSquare));
                result.#values[11] = 0;
                result.#values[12] = 0;
                result.#values[13] = 0;
                result.#values[14] = 0;
                result.#values[15] = 1;
            }).compile() as typeof Matrix.createFromAxisAngle;

        return Matrix.createFromAxisAngle.apply(this, params);
    }

    /**
     * 从 Quaternion 创建一个旋转 Matrix。
     * @param quaternion 用于创建 Matrix 的 Quaternion。
     * @returns 新建的旋转矩阵。
     */
    public static createFromQuaternion(quaternion: Quaternion): Matrix;
    /**
     * 从 Quaternion 创建一个旋转 Matrix。
     * @param quaternion 用于创建 Matrix 的 Quaternion。
     * @param result [OutAttribute] 用于接收旋转矩阵的现有矩阵。
     */
    public static createFromQuaternion(quaternion: Quaternion, result: Matrix): void;
    /**
     * 按重载签名从四元数创建旋转矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入并返回 `undefined`。
     */
    public static createFromQuaternion(...params: any): any {
        Matrix.createFromQuaternion = overload()
            .add([Quaternion], function (quaternion) {
                const x = quaternion.x, y = quaternion.y, z = quaternion.z, w = quaternion.w;

                const xx = x ** 2, yy = y ** 2, zz = z ** 2;

                const xy = x * y, xz = x * z, yz = y * z;
                const wx = w * x, wy = w * y, wz = w * z;

                return new Matrix(
                    1 - 2 * (yy + zz), 2 * (xy + wz), 2 * (xz - wy), 0,
                    2 * (xy - wz), 1 - 2 * (zz + xx), 2 * (yz + wx), 0,
                    2 * (xz + wy), 2 * (yz - wx), 1 - 2 * (yy + xx), 0,
                    0, 0, 0, 1
                );
            })
            .add([Quaternion, Matrix], function (quaternion, result) {
                const x = quaternion.x, y = quaternion.y, z = quaternion.z, w = quaternion.w;

                const xx = x ** 2, yy = y ** 2, zz = z ** 2;

                const xy = x * y, xz = x * z, yz = y * z;
                const wx = w * x, wy = w * y, wz = w * z;

                result.#values[0] = 1 - 2 * (yy + zz);
                result.#values[1] = 2 * (xy + wz);
                result.#values[2] = 2 * (xz - wy);
                result.#values[3] = 0;
                result.#values[4] = 2 * (xy - wz);
                result.#values[5] = 1 - 2 * (zz + xx);
                result.#values[6] = 2 * (yz + wx);
                result.#values[7] = 0;
                result.#values[8] = 2 * (xz + wy);
                result.#values[9] = 2 * (yz - wx);
                result.#values[10] = 1 - 2 * (yy + xx);
                result.#values[11] = 0;
                result.#values[12] = 0;
                result.#values[13] = 0;
                result.#values[14] = 0;
                result.#values[15] = 1;
            }).compile() as typeof Matrix.createFromQuaternion;

        return Matrix.createFromQuaternion.apply(this, params);
    }

    /**
     * 用指定的偏转、俯仰和侧滚新建旋转矩阵。
     * @param yaw 绕 y 轴的旋转角度，以弧度计。
     * @param pitch 绕 x 轴的旋转角度，以弧度计。
     * @param roll 绕 z 轴的旋转角度，以弧度计。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
     * @returns 未提供 `result` 时返回新建的旋转矩阵。
     */
    public static createFromYawPitchRoll: WithResult<[yaw: number, pitch: number, roll: number], Matrix> =
        overload()
            .add([Number, Number, Number], function (yaw, pitch, roll) {
                const halfRoll = roll * 0.5;
                const halfPitch = pitch * 0.5;
                const halfYaw = yaw * 0.5;

                const sinRoll = Math.sin(halfRoll);
                const cosRoll = Math.cos(halfRoll);
                const sinPitch = Math.sin(halfPitch);
                const cosPitch = Math.cos(halfPitch);
                const sinYaw = Math.sin(halfYaw);
                const cosYaw = Math.cos(halfYaw);

                const qx = (cosYaw * sinPitch * cosRoll) + (sinYaw * cosPitch * sinRoll);
                const qy = (sinYaw * cosPitch * cosRoll) - (cosYaw * sinPitch * sinRoll);
                const qz = (cosYaw * cosPitch * sinRoll) - (sinYaw * sinPitch * cosRoll);
                const qw = (cosYaw * cosPitch * cosRoll) + (sinYaw * sinPitch * sinRoll);

                const xx = qx * qx;
                const yy = qy * qy;
                const zz = qz * qz;
                const xy = qx * qy;
                const xz = qx * qz;
                const yz = qy * qz;
                const wx = qw * qx;
                const wy = qw * qy;
                const wz = qw * qz;

                return new Matrix(
                    1 - 2 * (yy + zz), 2 * (xy + wz), 2 * (xz - wy), 0,
                    2 * (xy - wz), 1 - 2 * (zz + xx), 2 * (yz + wx), 0,
                    2 * (xz + wy), 2 * (yz - wx), 1 - 2 * (yy + xx), 0,
                    0, 0, 0, 1
                );
            })
            .add([Number, Number, Number, Matrix], function (yaw, pitch, roll, result) {
                const halfRoll = roll * 0.5;
                const halfPitch = pitch * 0.5;
                const halfYaw = yaw * 0.5;

                const sinRoll = Math.sin(halfRoll);
                const cosRoll = Math.cos(halfRoll);
                const sinPitch = Math.sin(halfPitch);
                const cosPitch = Math.cos(halfPitch);
                const sinYaw = Math.sin(halfYaw);
                const cosYaw = Math.cos(halfYaw);

                const qx = (cosYaw * sinPitch * cosRoll) + (sinYaw * cosPitch * sinRoll);
                const qy = (sinYaw * cosPitch * cosRoll) - (cosYaw * sinPitch * sinRoll);
                const qz = (cosYaw * cosPitch * sinRoll) - (sinYaw * sinPitch * cosRoll);
                const qw = (cosYaw * cosPitch * cosRoll) + (sinYaw * sinPitch * sinRoll);

                const xx = qx * qx;
                const yy = qy * qy;
                const zz = qz * qz;
                const xy = qx * qy;
                const xz = qx * qz;
                const yz = qy * qz;
                const wx = qw * qx;
                const wy = qw * qy;
                const wz = qw * qz;

                result.#values[0] = 1 - 2 * (yy + zz);
                result.#values[1] = 2 * (xy + wz);
                result.#values[2] = 2 * (xz - wy);
                result.#values[3] = 0;
                result.#values[4] = 2 * (xy - wz);
                result.#values[5] = 1 - 2 * (zz + xx);
                result.#values[6] = 2 * (yz + wx);
                result.#values[7] = 0;
                result.#values[8] = 2 * (xz + wy);
                result.#values[9] = 2 * (yz - wx);
                result.#values[10] = 1 - 2 * (yy + xx);
                result.#values[11] = 0;
                result.#values[12] = 0;
                result.#values[13] = 0;
                result.#values[14] = 0;
                result.#values[15] = 1;
            }).compile();

    /**
     * 创建视图矩阵。
     * @param cameraPosition 摄影机位置。
     * @param cameraTarget 摄影机指向的目标。
     * @param cameraUpVector 摄影机视点中的“上”方向。
     * @returns 新建的视图矩阵。
     */
    public static createLookAt(
        cameraPosition: Vector3,
        cameraTarget: Vector3,
        cameraUpVector: Vector3
    ): Matrix;
    /**
     * 创建视图矩阵。
     * @param cameraPosition 摄影机位置。
     * @param cameraTarget 摄影机指向的目标。
     * @param cameraUpVector 摄影机视点中的“上”方向。
     * @param result [OutAttribute] 用于接收视图矩阵的现有矩阵。
     */
    public static createLookAt(
        cameraPosition: Vector3,
        cameraTarget: Vector3,
        cameraUpVector: Vector3,
        result: Matrix
    ): void;
    /**
     * 按重载签名创建视图矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的视图矩阵；提供时写入并返回 `undefined`。
     */
    public static createLookAt(...params: any): any {
        Matrix.createLookAt = overload()
            .add([Vector3, Vector3, Vector3], function (cameraPosition, cameraTarget, cameraUpVector) {
                const vzx = cameraPosition.x - cameraTarget.x;
                const vzy = cameraPosition.y - cameraTarget.y;
                const vzz = cameraPosition.z - cameraTarget.z;
                let len = Math.sqrt(vzx * vzx + vzy * vzy + vzz * vzz);
                const invLen = 1 / len;
                const vzx_n = vzx * invLen;
                const vzy_n = vzy * invLen;
                const vzz_n = vzz * invLen;

                const vxx = cameraUpVector.y * vzz_n - cameraUpVector.z * vzy_n;
                const vxy = cameraUpVector.z * vzx_n - cameraUpVector.x * vzz_n;
                const vxz = cameraUpVector.x * vzy_n - cameraUpVector.y * vzx_n;
                len = Math.sqrt(vxx * vxx + vxy * vxy + vxz * vxz);
                const invLen2 = 1 / len;
                const vxx_n = vxx * invLen2;
                const vxy_n = vxy * invLen2;
                const vxz_n = vxz * invLen2;

                const vyx = vzy_n * vxz_n - vzz_n * vxy_n;
                const vyy = vzz_n * vxx_n - vzx_n * vxz_n;
                const vyz = vzx_n * vxy_n - vzy_n * vxx_n;

                return new Matrix(
                    vxx_n, vyx, vzx_n, 0,
                    vxy_n, vyy, vzy_n, 0,
                    vxz_n, vyz, vzz_n, 0,
                    -(vxx_n * cameraPosition.x + vxy_n * cameraPosition.y + vxz_n * cameraPosition.z),
                    -(vyx * cameraPosition.x + vyy * cameraPosition.y + vyz * cameraPosition.z),
                    -(vzx_n * cameraPosition.x + vzy_n * cameraPosition.y + vzz_n * cameraPosition.z),
                    1
                );
            })
            .add([Vector3, Vector3, Vector3, Matrix], function (cameraPosition, cameraTarget, cameraUpVector, result) {
                const vzx = cameraPosition.x - cameraTarget.x;
                const vzy = cameraPosition.y - cameraTarget.y;
                const vzz = cameraPosition.z - cameraTarget.z;
                let len = Math.sqrt(vzx * vzx + vzy * vzy + vzz * vzz);
                const invLen = 1 / len;
                const vzx_n = vzx * invLen;
                const vzy_n = vzy * invLen;
                const vzz_n = vzz * invLen;

                const vxx = cameraUpVector.y * vzz_n - cameraUpVector.z * vzy_n;
                const vxy = cameraUpVector.z * vzx_n - cameraUpVector.x * vzz_n;
                const vxz = cameraUpVector.x * vzy_n - cameraUpVector.y * vzx_n;
                len = Math.sqrt(vxx * vxx + vxy * vxy + vxz * vxz);
                const invLen2 = 1 / len;
                const vxx_n = vxx * invLen2;
                const vxy_n = vxy * invLen2;
                const vxz_n = vxz * invLen2;

                const vyx = vzy_n * vxz_n - vzz_n * vxy_n;
                const vyy = vzz_n * vxx_n - vzx_n * vxz_n;
                const vyz = vzx_n * vxy_n - vzy_n * vxx_n;

                result.#values[0] = vxx_n;
                result.#values[1] = vyx;
                result.#values[2] = vzx_n;
                result.#values[3] = 0;
                result.#values[4] = vxy_n;
                result.#values[5] = vyy;
                result.#values[6] = vzy_n;
                result.#values[7] = 0;
                result.#values[8] = vxz_n;
                result.#values[9] = vyz;
                result.#values[10] = vzz_n;
                result.#values[11] = 0;
                result.#values[12] = -(vxx_n * cameraPosition.x + vxy_n * cameraPosition.y + vxz_n * cameraPosition.z);
                result.#values[13] = -(vyx * cameraPosition.x + vyy * cameraPosition.y + vyz * cameraPosition.z);
                result.#values[14] = -(vzx_n * cameraPosition.x + vzy_n * cameraPosition.y + vzz_n * cameraPosition.z);
                result.#values[15] = 1;
            }).compile() as typeof Matrix.createLookAt;

        return Matrix.createLookAt.apply(this, params);
    }

    /**
     * 按选项构造正交投影矩阵，可用选项指定手性、深度区间和逆 Z。
     * @param options 正交投影选项，包含宽、高、近远裁剪面及投影约定。
     * @returns 新建的正交投影矩阵。
     */
    public static createOrthographic(options: OrthographicOptions): Matrix;
    /**
     * 按宽度、高度和近远裁剪面构造传统右手正交投影矩阵。
     * @param width 视体宽度。
     * @param height 视体高度。
     * @param zNearPlane 近裁剪面距离。
     * @param zFarPlane 远裁剪面距离。
     * @returns 新建的正交投影矩阵。
     */
    public static createOrthographic(width: number, height: number, zNearPlane: number, zFarPlane: number): Matrix;
    /**
     * 将传统右手正交投影写入现有矩阵。
     * @param width 视体宽度。
     * @param height 视体高度。
     * @param zNearPlane 近裁剪面距离。
     * @param zFarPlane 远裁剪面距离。
     * @param result [OutAttribute] 用于接收投影矩阵的现有矩阵。
     */
    public static createOrthographic(width: number, height: number, zNearPlane: number, zFarPlane: number, result: Matrix): void;
    /**
     * 按选项或传统参数创建正交投影矩阵。
     * @param width 正交投影选项对象，或视体宽度。
     * @param height 视体高度；当 `width` 为选项对象时忽略。
     * @param near 近裁剪面距离；当 `width` 为选项对象时忽略。
     * @param far 远裁剪面距离；当 `width` 为选项对象时忽略。
     * @param result 可选的输出矩阵；提供时写入该矩阵。
     * @returns 传入选项对象或省略 `result` 时返回新建的投影矩阵；写入 `result` 时返回 `undefined`。
     */
    public static createOrthographic(width: number | OrthographicOptions, height?: number, near?: number, far?: number, result?: Matrix): Matrix | void {
        if (typeof width !== "number") return Projection.createOrthographic(width);
        const projection = Projection.createOrthographic({ width, height: height!, near: near!, far: far! }, result);
        if (!result) return projection;
    }

    /**
     * 由视体边界及投影约定构造偏心正交投影矩阵。
     * @param options 偏心正交投影选项，包含左、右、下、上边界、近远裁剪面及投影约定。
     * @returns 新建的偏心正交投影矩阵。
     */
    public static createOrthographicOffCenter(options: OffCenterOptions): Matrix;
    /**
     * 从视体边界构造传统右手偏心正交投影矩阵。
     * @param left 视体左边界。
     * @param right 视体右边界。
     * @param bottom 视体下边界。
     * @param top 视体上边界。
     * @param zNearPlane 近裁剪面距离。
     * @param zFarPlane 远裁剪面距离。
     * @returns 新建的偏心正交投影矩阵。
     */
    public static createOrthographicOffCenter(left: number, right: number, bottom: number, top: number, zNearPlane: number, zFarPlane: number): Matrix;
    /**
     * 将偏心正交投影写入现有矩阵。
     * @param left 视体左边界。
     * @param right 视体右边界。
     * @param bottom 视体下边界。
     * @param top 视体上边界。
     * @param zNearPlane 近裁剪面距离。
     * @param zFarPlane 远裁剪面距离。
     * @param result [OutAttribute] 用于接收投影矩阵的现有矩阵。
     */
    public static createOrthographicOffCenter(left: number, right: number, bottom: number, top: number, zNearPlane: number, zFarPlane: number, result: Matrix): void;
    /**
     * 按选项或边界参数创建偏心正交投影矩阵。
     * @param left 偏心正交投影选项对象，或视体左边界。
     * @param right 视体右边界；当 `left` 为选项对象时忽略。
     * @param bottom 视体下边界；当 `left` 为选项对象时忽略。
     * @param top 视体上边界；当 `left` 为选项对象时忽略。
     * @param near 近裁剪面距离；当 `left` 为选项对象时忽略。
     * @param far 远裁剪面距离；当 `left` 为选项对象时忽略。
     * @param result 可选的输出矩阵；提供时写入该矩阵。
     * @returns 传入选项对象或省略 `result` 时返回新建的投影矩阵；写入 `result` 时返回 `undefined`。
     */
    public static createOrthographicOffCenter(left: number | OffCenterOptions, right?: number, bottom?: number, top?: number, near?: number, far?: number, result?: Matrix): Matrix | void {
        if (typeof left !== "number") return Projection.createOrthographicOffCenter(left);
        const projection = Projection.createOrthographicOffCenter({ left, right: right!, bottom: bottom!, top: top!, near: near!, far: far! }, result);
        if (!result) return projection;
    }

    /**
     * 从垂直视场角、宽高比及投影约定构造透视矩阵，`far` 可取 `Infinity`。
     * @param options 透视投影选项，包含视场角、宽高比、近远裁剪面及投影约定。
     * @returns 新建的透视投影矩阵。
     */
    public static createPerspective(options: PerspectiveOptions): Matrix;
    /**
     * 按近裁剪面宽高构造传统右手透视投影矩阵。
     * @param width 近裁剪面宽度。
     * @param height 近裁剪面高度。
     * @param nearPlaneDistance 近裁剪面距离。
     * @param farPlaneDistance 远裁剪面距离。
     * @returns 新建的透视投影矩阵。
     */
    public static createPerspective(width: number, height: number, nearPlaneDistance: number, farPlaneDistance: number): Matrix;
    /**
     * 按近裁剪面宽高构造透视投影并写入现有矩阵。
     * @param width 近裁剪面宽度。
     * @param height 近裁剪面高度。
     * @param nearPlaneDistance 近裁剪面距离。
     * @param farPlaneDistance 远裁剪面距离。
     * @param result [OutAttribute] 用于接收投影矩阵的现有矩阵。
     */
    public static createPerspective(width: number, height: number, nearPlaneDistance: number, farPlaneDistance: number, result: Matrix): void;
    /**
     * 按选项或近裁剪面宽高创建透视投影矩阵。
     * @param width 透视投影选项对象，或近裁剪面宽度。
     * @param height 近裁剪面高度；当 `width` 为选项对象时忽略。
     * @param near 近裁剪面距离；当 `width` 为选项对象时忽略。
     * @param far 远裁剪面距离；当 `width` 为选项对象时忽略。
     * @param result 可选的输出矩阵；提供时写入该矩阵。
     * @returns 传入选项对象或省略 `result` 时返回新建的投影矩阵；写入 `result` 时返回 `undefined`。
     */
    public static createPerspective(width: number | PerspectiveOptions, height?: number, near?: number, far?: number, result?: Matrix): Matrix | void {
        if (typeof width !== "number") return Projection.createPerspective(width);
        const projection = Projection.createPerspectiveOffCenter({
            left: -width / 2, right: width / 2, bottom: -height! / 2, top: height! / 2, near: near!, far: far!
        }, result);
        if (!result) return projection;
    }

    /**
     * 按垂直视场角构造左手透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离，可为 `Infinity`。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
     */
    static createPerspectiveLH(fieldOfView: number, aspectRatio: number, near: number, far: number, out?: Matrix): Matrix {
        return Projection.createPerspective({ fieldOfView, aspectRatio, near, far, handedness: 'left' }, out);
    }

    /**
     * 按垂直视场角构造右手透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离，可为 `Infinity`。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
     */
    static createPerspectiveRH(fieldOfView: number, aspectRatio: number, near: number, far: number, out?: Matrix): Matrix {
        return Projection.createPerspective({ fieldOfView, aspectRatio, near, far }, out);
    }

    /**
     * 构造右手逆 Z 透视投影矩阵，近裁剪面映射到 1，远裁剪面映射到 0。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离，可为 `Infinity`。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
     */
    static createPerspectiveReverseZ(fieldOfView: number, aspectRatio: number, near: number, far: number, out?: Matrix): Matrix {
        return Projection.createPerspective({ fieldOfView, aspectRatio, near, far, reverseZ: true }, out);
    }

    /**
     * 构造右手无限远透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
     */
    static createPerspectiveInfinite(fieldOfView: number, aspectRatio: number, near: number, out?: Matrix): Matrix {
        return Matrix.createPerspectiveRH(fieldOfView, aspectRatio, near, Infinity, out);
    }

    /**
     * 构造右手无限远逆 Z 透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
     */
    static createPerspectiveInfiniteReverseZ(fieldOfView: number, aspectRatio: number, near: number, out?: Matrix): Matrix {
        return Matrix.createPerspectiveReverseZ(fieldOfView, aspectRatio, near, Infinity, out);
    }

    /**
     * 构造左手正交投影矩阵。
     * @param width 视体宽度。
     * @param height 视体高度。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的正交投影矩阵，或写入结果后的 `out`。
     */
    static createOrthographicLH(width: number, height: number, near: number, far: number, out?: Matrix): Matrix {
        return Projection.createOrthographic({ width, height, near, far, handedness: 'left' }, out);
    }

    /**
     * 构造右手正交投影矩阵。
     * @param width 视体宽度。
     * @param height 视体高度。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的正交投影矩阵，或写入结果后的 `out`。
     */
    static createOrthographicRH(width: number, height: number, near: number, far: number, out?: Matrix): Matrix {
        return Projection.createOrthographic({ width, height, near, far }, out);
    }

    /**
     * 由垂直视场角、宽高比及近远裁剪面构造右手透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param nearPlaneDistance 近裁剪面距离。
     * @param farPlaneDistance 远裁剪面距离。
     * @returns 新建的透视投影矩阵。
     */
    public static createPerspectiveFieldOfView(fieldOfView: number, aspectRatio: number, nearPlaneDistance: number, farPlaneDistance: number): Matrix;
    /**
     * 将按视场角构造的右手透视投影写入现有矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param nearPlaneDistance 近裁剪面距离。
     * @param farPlaneDistance 远裁剪面距离。
     * @param result [OutAttribute] 用于接收投影矩阵的现有矩阵。
     */
    public static createPerspectiveFieldOfView(fieldOfView: number, aspectRatio: number, nearPlaneDistance: number, farPlaneDistance: number, result: Matrix): void;
    /**
     * 由视场角参数创建右手透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离。
     * @param result 可选的输出矩阵；提供时写入该矩阵。
     * @returns 未提供 `result` 时返回新建的透视投影矩阵；提供时写入并返回 `undefined`。
     */
    public static createPerspectiveFieldOfView(fieldOfView: number, aspectRatio: number, near: number, far: number, result?: Matrix): Matrix | void {
        const projection = Projection.createPerspective({ fieldOfView, aspectRatio, near, far }, result);
        if (!result) return projection;
    }

    /**
     * 由近裁剪面边界及投影约定构造偏心透视投影矩阵。
     * @param options 偏心透视投影选项，包含左、右、下、上边界、近远裁剪面及投影约定。
     * @returns 新建的偏心透视投影矩阵。
     */
    public static createPerspectiveOffCenter(options: OffCenterOptions): Matrix;
    /**
     * 由近裁剪面边界构造传统右手偏心透视投影矩阵。
     * @param left 近裁剪面左边界。
     * @param right 近裁剪面右边界。
     * @param bottom 近裁剪面下边界。
     * @param top 近裁剪面上边界。
     * @param nearPlaneDistance 近裁剪面距离。
     * @param farPlaneDistance 远裁剪面距离。
     * @returns 新建的偏心透视投影矩阵。
     */
    public static createPerspectiveOffCenter(left: number, right: number, bottom: number, top: number, nearPlaneDistance: number, farPlaneDistance: number): Matrix;
    /**
     * 将偏心透视投影写入现有矩阵。
     * @param left 近裁剪面左边界。
     * @param right 近裁剪面右边界。
     * @param bottom 近裁剪面下边界。
     * @param top 近裁剪面上边界。
     * @param nearPlaneDistance 近裁剪面距离。
     * @param farPlaneDistance 远裁剪面距离。
     * @param result [OutAttribute] 用于接收投影矩阵的现有矩阵。
     */
    public static createPerspectiveOffCenter(left: number, right: number, bottom: number, top: number, nearPlaneDistance: number, farPlaneDistance: number, result: Matrix): void;
    /**
     * 按选项或近裁剪面边界创建偏心透视投影矩阵。
     * @param left 偏心透视投影选项对象，或近裁剪面左边界。
     * @param right 近裁剪面右边界；当 `left` 为选项对象时忽略。
     * @param bottom 近裁剪面下边界；当 `left` 为选项对象时忽略。
     * @param top 近裁剪面上边界；当 `left` 为选项对象时忽略。
     * @param near 近裁剪面距离；当 `left` 为选项对象时忽略。
     * @param far 远裁剪面距离；当 `left` 为选项对象时忽略。
     * @param result 可选的输出矩阵；提供时写入该矩阵。
     * @returns 传入选项对象或省略 `result` 时返回新建的投影矩阵；写入 `result` 时返回 `undefined`。
     */
    public static createPerspectiveOffCenter(left: number | OffCenterOptions, right?: number, bottom?: number, top?: number, near?: number, far?: number, result?: Matrix): Matrix | void {
        if (typeof left !== "number") return Projection.createPerspectiveOffCenter(left);
        const projection = Projection.createPerspectiveOffCenter({ left, right: right!, bottom: bottom!, top: top!, near: near!, far: far! }, result);
        if (!result) return projection;
    }

    /**
     * 以视空间平面替换近裁剪面，构造斜投影矩阵，保留 `normal·point + d ≥ 0` 的一侧。
     * @param projection 原投影矩阵。
     * @param plane 视空间中的裁剪平面。
     * @param options 可选的投影约定选项，深度范围与逆 Z 必须与原矩阵一致。
     * @returns 新建的斜投影矩阵（不修改 `projection`）。
     */
    public static createObliqueProjection(projection: Matrix, plane: Plane, options?: ProjectionOptions): Matrix {
        return Projection.createObliqueProjection(projection, plane, options);
    }

    /**
     * 为投影矩阵添加 NDC 抖动；正方向为右、上，若给出视口宽高，则抖动量按像素计且 Y 轴向下。
     * @param projection 原投影矩阵。
     * @param dx 水平方向抖动量。
     * @param dy 垂直方向抖动量。
     * @param width 可选的视口宽度（像素）；提供时 `dx` 按像素计。
     * @param height 可选的视口高度（像素）；提供时 `dy` 按像素计。
     * @returns 添加抖动后的新投影矩阵（不修改 `projection`）。
     */
    public static createJitteredProjection(projection: Matrix, dx: number, dy: number, width?: number, height?: number): Matrix {
        return Projection.createJitteredProjection(projection, dx, dy, width, height);
    }

    /**
     * 创建一个关于指定 Plane 的反射矩阵。
     * @param value 作为反射平面的 Plane。
     * @returns 新建的反射矩阵。
     */
    public static createReflection(value: Plane): Matrix;
    /**
     * 创建关于指定 Plane 的反射矩阵并写入现有矩阵。
     * @param value 作为反射平面的 Plane。
     * @param result [OutAttribute] 用于接收反射矩阵的现有矩阵。
     */
    public static createReflection(value: Plane, result: Matrix): void;
    /**
     * 按重载签名创建关于指定平面的反射矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的反射矩阵；提供时写入并返回 `undefined`。
     */
    public static createReflection(...params: any): any {
        Matrix.createReflection = overload()
            .add([Plane], function (value) {
                const normal = value.normal;
                const x = normal.x;
                const y = normal.y;
                const z = normal.z;
                const d = value.d;

                const lenSq = x * x + y * y + z * z;
                const invLen = 1.0 / Math.sqrt(lenSq);

                const nx = x * invLen;
                const ny = y * invLen;
                const nz = z * invLen;
                const nd = d * invLen;

                const num3 = -2 * nx;
                const num2 = -2 * ny;
                const num = -2 * nz;

                return new Matrix(
                    (num3 * nx) + 1, num2 * nx, num * nx, 0,
                    num3 * ny, (num2 * ny) + 1, num * ny, 0,
                    num3 * nz, num2 * nz, (num * nz) + 1, 0,
                    num3 * nd, num2 * nd, num * nd, 1
                );
            })
            .add([Plane, Matrix], function (value, result) {
                const normal = value.normal;
                const x = normal.x;
                const y = normal.y;
                const z = normal.z;
                const d = value.d;

                const lenSq = x * x + y * y + z * z;
                const invLen = 1.0 / Math.sqrt(lenSq);

                const nx = x * invLen;
                const ny = y * invLen;
                const nz = z * invLen;
                const nd = d * invLen;

                const num3 = -2 * nx;
                const num2 = -2 * ny;
                const num = -2 * nz;

                result.#values[0] = (num3 * nx) + 1;
                result.#values[1] = num2 * nx;
                result.#values[2] = num * nx;
                result.#values[3] = 0;
                result.#values[4] = num3 * ny;
                result.#values[5] = (num2 * ny) + 1;
                result.#values[6] = num * ny;
                result.#values[7] = 0;
                result.#values[8] = num3 * nz;
                result.#values[9] = num2 * nz;
                result.#values[10] = (num * nz) + 1;
                result.#values[11] = 0;
                result.#values[12] = num3 * nd;
                result.#values[13] = num2 * nd;
                result.#values[14] = num * nd;
                result.#values[15] = 1;
            }).compile() as typeof Matrix.createReflection;

        return Matrix.createReflection.apply(this, params);
    }

    /**
     * 创建绕 x 轴旋转的矩阵。
     * @param radians 绕 x 轴旋转的角度，以弧度计；可使用 `ToRadians` 将角度转换为弧度。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
     * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入该矩阵。
     */
    public static createRotationX: WithResult<[radians: number], Matrix> =
        overload()
            .add([Number], function (radians) {
                const result = Matrix.identity;
                const val1 = Math.cos(radians);
                const val2 = Math.sin(radians);
                result.#values[5] = val1;
                result.#values[6] = val2;
                result.#values[9] = -val2;
                result.#values[10] = val1;
                return result;
            })
            .add([Number, Matrix], function (radians, result) {
                const val1 = Math.cos(radians);
                const val2 = Math.sin(radians);
                result.#values[0] = 1;
                result.#values[1] = 0;
                result.#values[2] = 0;
                result.#values[3] = 0;
                result.#values[4] = 0;
                result.#values[5] = val1;
                result.#values[6] = val2;
                result.#values[7] = 0;
                result.#values[8] = 0;
                result.#values[9] = -val2;
                result.#values[10] = val1;
                result.#values[11] = 0;
                result.#values[12] = 0;
                result.#values[13] = 0;
                result.#values[14] = 0;
                result.#values[15] = 1;
            }).compile();

    /**
     * 创建绕 y 轴旋转的矩阵。
     * @param radians 绕 y 轴旋转的角度，以弧度计；可使用 `ToRadians` 将角度转换为弧度。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
     * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入该矩阵。
     */
    public static createRotationY: WithResult<[radians: number], Matrix> =
        overload()
            .add([Number], function (radians) {
                const result = Matrix.identity;
                const val1 = Math.cos(radians);
                const val2 = Math.sin(radians);
                result.#values[0] = val1;
                result.#values[2] = -val2;
                result.#values[8] = val2;
                result.#values[10] = val1;
                return result;
            })
            .add([Number, Matrix], function (radians, result) {
                const val1 = Math.cos(radians);
                const val2 = Math.sin(radians);
                result.#values[0] = val1;
                result.#values[1] = 0;
                result.#values[2] = -val2;
                result.#values[3] = 0;
                result.#values[4] = 0;
                result.#values[5] = 1;
                result.#values[6] = 0;
                result.#values[7] = 0;
                result.#values[8] = val2;
                result.#values[9] = 0;
                result.#values[10] = val1;
                result.#values[11] = 0;
                result.#values[12] = 0;
                result.#values[13] = 0;
                result.#values[14] = 0;
                result.#values[15] = 1;
            }).compile();

    /**
     * 创建绕 z 轴旋转的矩阵。
     * @param radians 绕 z 轴旋转的角度，以弧度计；可使用 `ToRadians` 将角度转换为弧度。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
     * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入该矩阵。
     */
    public static createRotationZ: WithResult<[radians: number], Matrix> =
        overload()
            .add([Number], function (radians) {
                const result = Matrix.identity;
                const val1 = Math.cos(radians);
                const val2 = Math.sin(radians);
                result.#values[0] = val1;
                result.#values[1] = val2;
                result.#values[4] = -val2;
                result.#values[5] = val1;
                return result;
            })
            .add([Number, Matrix], function (radians, result) {
                const val1 = Math.cos(radians);
                const val2 = Math.sin(radians);
                result.#values[0] = val1;
                result.#values[1] = val2;
                result.#values[2] = 0;
                result.#values[3] = 0;
                result.#values[4] = -val2;
                result.#values[5] = val1;
                result.#values[6] = 0;
                result.#values[7] = 0;
                result.#values[8] = 0;
                result.#values[9] = 0;
                result.#values[10] = 1;
                result.#values[11] = 0;
                result.#values[12] = 0;
                result.#values[13] = 0;
                result.#values[14] = 0;
                result.#values[15] = 1;
            }).compile();

    /**
     * 创建一个缩放 Matrix。
     * @param scale 缩放程度。
     * @returns 缩放矩阵。
     */
    public static createScale(scale: number): Matrix;
    /**
     * 创建一个缩放 Matrix。
     * @param scale 缩放值。
     * @param result [OutAttribute] 创建的缩放 Matrix。
     */
    public static createScale(scale: number, result: Matrix): void;
    /**
     * 创建一个缩放 Matrix。
     * @param xScale x 轴上的缩放值。
     * @param yScale y 轴上的缩放值。
     * @param zScale z 轴上的缩放值。
     * @returns 缩放矩阵。
     */
    public static createScale(xScale: number, yScale: number, zScale: number): Matrix;
    /**
     * 创建一个缩放 Matrix。
     * @param xScale x 轴上的缩放值。
     * @param yScale y 轴上的缩放值。
     * @param zScale z 轴上的缩放值。
     * @param result [OutAttribute] 创建的缩放 Matrix。
     */
    public static createScale(xScale: number, yScale: number, zScale: number, result: Matrix): void;
    /**
     * 创建一个缩放 Matrix。
     * @param scales x、y 和 z 轴上的缩放程度。
     * @returns 缩放矩阵。
     */
    public static createScale(scales: Vector3): Matrix;
    /**
     * 创建一个缩放 Matrix。
     * @param scales x、y 和 z 轴上的缩放程度。
     * @param result [OutAttribute] 创建的缩放 Matrix。
     */
    public static createScale(scales: Vector3, result: Matrix): void;
    /**
     * 按重载签名创建缩放矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的缩放矩阵；提供时写入并返回 `undefined`。
     */
    public static createScale(...params: any): any {
        Matrix.createScale = overload()
            .add([Number], function (scale) {
                const result = new Matrix();
                result.#values[0] = scale;
                result.#values[5] = scale;
                result.#values[10] = scale;
                result.#values[15] = 1;
                return result;
            })
            .add([Number, Matrix], function (scale, result) {
                result.#values[0] = scale;
                result.#values[1] = 0;
                result.#values[2] = 0;
                result.#values[3] = 0;
                result.#values[4] = 0;
                result.#values[5] = scale;
                result.#values[6] = 0;
                result.#values[7] = 0;
                result.#values[8] = 0;
                result.#values[9] = 0;
                result.#values[10] = scale;
                result.#values[11] = 0;
                result.#values[12] = 0;
                result.#values[13] = 0;
                result.#values[14] = 0;
                result.#values[15] = 1;
            })
            .add([Number, Number, Number], function (xScale, yScale, zScale) {
                const result = new Matrix();
                result.#values[0] = xScale;
                result.#values[5] = yScale;
                result.#values[10] = zScale;
                result.#values[15] = 1;
                return result;
            })
            .add([Number, Number, Number, Matrix], function (xScale, yScale, zScale, result) {
                result.#values[0] = xScale;
                result.#values[1] = 0;
                result.#values[2] = 0;
                result.#values[3] = 0;
                result.#values[4] = 0;
                result.#values[5] = yScale;
                result.#values[6] = 0;
                result.#values[7] = 0;
                result.#values[8] = 0;
                result.#values[9] = 0;
                result.#values[10] = zScale;
                result.#values[11] = 0;
                result.#values[12] = 0;
                result.#values[13] = 0;
                result.#values[14] = 0;
                result.#values[15] = 1;
            })
            .add([Vector3], function (scales) {
                const result = new Matrix();
                result.#values[0] = scales.x;
                result.#values[5] = scales.y;
                result.#values[10] = scales.z;
                result.#values[15] = 1;
                return result;
            })
            .add([Vector3, Matrix], function (scales, result) {
                result.#values[0] = scales.x;
                result.#values[1] = 0;
                result.#values[2] = 0;
                result.#values[3] = 0;
                result.#values[4] = 0;
                result.#values[5] = scales.y;
                result.#values[6] = 0;
                result.#values[7] = 0;
                result.#values[8] = 0;
                result.#values[9] = 0;
                result.#values[10] = scales.z;
                result.#values[11] = 0;
                result.#values[12] = 0;
                result.#values[13] = 0;
                result.#values[14] = 0;
                result.#values[15] = 1;
            }).compile() as typeof Matrix.createScale;

        return Matrix.createScale.apply(this, params);
    }

    /**
     * 创建一个将几何体展平为指定 Plane 的 Matrix（就像从指定的光源投射阴影）。
     * @param lightDirection 指定投影灯光方向的 Vector3。
     * @param plane 新矩阵为投射阴影而将几何体展平到的 Plane。
     * @returns 可以用于从指定方向将几何图形平展到指定三维平面上的新矩阵。
     */
    public static createShadow(lightDirection: Vector3, plane: Plane): Matrix;
    /**
     * 填充一个将几何体展平为指定 Plane 的 Matrix（就像从指定的光源投射阴影）。
     * @param lightDirection 指定投影灯光方向的 Vector3。
     * @param plane 新矩阵为投射阴影而将几何体展平到的 Plane。
     * @param result [OutAttribute] 可从指定方向将几何体展平到指定平面的 Matrix。
     */
    public static createShadow(lightDirection: Vector3, plane: Plane, result: Matrix): void;
    /**
     * 按重载签名创建将几何体展平到指定平面的阴影矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的阴影矩阵；提供时写入并返回 `undefined`。
     */
    public static createShadow(...params: any): any {
        Matrix.createShadow = overload()
            .add([Vector3, Plane], function (lightDirection, plane) {
                const ldx = lightDirection.x, ldy = lightDirection.y, ldz = lightDirection.z;
                const planeNormal = plane.normal;
                const dot = Vector3.dot(planeNormal, lightDirection);
                const x = -planeNormal.x, y = -planeNormal.y, z = -planeNormal.z;
                const d = -plane.d;

                const result = new Matrix();
                result.#values[0] = (x * ldx) + dot;
                result.#values[1] = x * ldy;
                result.#values[2] = x * ldz;
                result.#values[3] = 0;
                result.#values[4] = y * ldx;
                result.#values[5] = (y * ldy) + dot;
                result.#values[6] = y * ldz;
                result.#values[7] = 0;
                result.#values[8] = z * ldx;
                result.#values[9] = z * ldy;
                result.#values[10] = (z * ldz) + dot;
                result.#values[11] = 0;
                result.#values[12] = d * ldx;
                result.#values[13] = d * ldy;
                result.#values[14] = d * ldz;
                result.#values[15] = dot;
                return result;
            })
            .add([Vector3, Plane, Matrix], function (lightDirection, plane, result) {
                const ldx = lightDirection.x, ldy = lightDirection.y, ldz = lightDirection.z;
                const planeNormal = plane.normal;
                const dot = Vector3.dot(planeNormal, lightDirection);
                const x = -planeNormal.x, y = -planeNormal.y, z = -planeNormal.z;
                const d = -plane.d;

                result.#values[0] = (x * ldx) + dot;
                result.#values[1] = x * ldy;
                result.#values[2] = x * ldz;
                result.#values[3] = 0;
                result.#values[4] = y * ldx;
                result.#values[5] = (y * ldy) + dot;
                result.#values[6] = y * ldz;
                result.#values[7] = 0;
                result.#values[8] = z * ldx;
                result.#values[9] = z * ldy;
                result.#values[10] = (z * ldz) + dot;
                result.#values[11] = 0;
                result.#values[12] = d * ldx;
                result.#values[13] = d * ldy;
                result.#values[14] = d * ldz;
                result.#values[15] = dot;
            }).compile() as typeof Matrix.createShadow;

        return Matrix.createShadow.apply(this, params);
    }

    /**
     * 创建一个平移 Matrix。
     * @param xPosition x 轴上的平移值。
     * @param yPosition y 轴上的平移值。
     * @param zPosition z 轴上的平移值。
     * @returns 平移矩阵。
     */
    public static createTranslation(
        xPosition: number,
        yPosition: number,
        zPosition: number
    ): Matrix;
    /**
     * 创建一个平移 Matrix。
     * @param xPosition x 轴上的平移值。
     * @param yPosition y 轴上的平移值。
     * @param zPosition z 轴上的平移值。
     * @param result [OutAttribute] 创建的平移 Matrix。
     */
    public static createTranslation(
        xPosition: number,
        yPosition: number,
        zPosition: number,
        result: Matrix
    ): void;
    /**
     * 创建一个平移 Matrix。
     * @param position x、y 和 z 轴上的平移程度。
     * @returns 平移矩阵。
     */
    public static createTranslation(position: Vector3): Matrix;
    /**
     * 创建一个平移 Matrix。
     * @param position x、y 和 z 轴上的平移程度。
     * @param result [OutAttribute] 创建的平移 Matrix。
     */
    public static createTranslation(position: Vector3, result: Matrix): void;
    /**
     * 按重载签名创建平移矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的平移矩阵；提供时写入并返回 `undefined`。
     */
    public static createTranslation(...params: any): any {
        Matrix.createTranslation = overload()
            .add([Number, Number, Number], function (xPosition, yPosition, zPosition) {
                const result = new Matrix();
                result.#values[0] = 1;
                result.#values[5] = 1;
                result.#values[10] = 1;
                result.#values[12] = xPosition;
                result.#values[13] = yPosition;
                result.#values[14] = zPosition;
                result.#values[15] = 1;
                return result;
            })
            .add([Number, Number, Number, Matrix], function (xPosition, yPosition, zPosition, result) {
                result.#values[0] = 1;
                result.#values[1] = 0;
                result.#values[2] = 0;
                result.#values[3] = 0;
                result.#values[4] = 0;
                result.#values[5] = 1;
                result.#values[6] = 0;
                result.#values[7] = 0;
                result.#values[8] = 0;
                result.#values[9] = 0;
                result.#values[10] = 1;
                result.#values[11] = 0;
                result.#values[12] = xPosition;
                result.#values[13] = yPosition;
                result.#values[14] = zPosition;
                result.#values[15] = 1;
            })
            .add([Vector3], function (position) {
                const result = new Matrix();
                result.#values[0] = 1;
                result.#values[5] = 1;
                result.#values[10] = 1;
                result.#values[12] = position.x;
                result.#values[13] = position.y;
                result.#values[14] = position.z;
                result.#values[15] = 1;
                return result;
            })
            .add([Vector3, Matrix], function (position, result) {
                result.#values[0] = 1;
                result.#values[1] = 0;
                result.#values[2] = 0;
                result.#values[3] = 0;
                result.#values[4] = 0;
                result.#values[5] = 1;
                result.#values[6] = 0;
                result.#values[7] = 0;
                result.#values[8] = 0;
                result.#values[9] = 0;
                result.#values[10] = 1;
                result.#values[11] = 0;
                result.#values[12] = position.x;
                result.#values[13] = position.y;
                result.#values[14] = position.z;
                result.#values[15] = 1;
            }).compile() as typeof Matrix.createTranslation;

        return Matrix.createTranslation.apply(this, params);
    }

    /**
     * 用指定的位置、前方和上方方向创建世界矩阵。
     * @param position 对象位置。该值被用于平移操作。
     * @param forward 对象的前方方向。
     * @param up 对象的上方向；通常是 [0, 1, 0]。
     * @returns 新建的世界矩阵。
     */
    public static createWorld(position: Vector3, forward: Vector3, up: Vector3): Matrix;
    /**
     * 用指定的位置、前方和上方方向创建世界矩阵，并写入现有矩阵。
     * @param position 对象位置。该值被用于平移操作。
     * @param forward 对象的前方方向。
     * @param up 对象的上方向；通常是 [0, 1, 0]。
     * @param result [OutAttribute] 用于接收世界矩阵的现有矩阵。
     */
    public static createWorld(position: Vector3, forward: Vector3, up: Vector3, result: Matrix): void;
    /**
     * 按重载签名创建世界变换矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的世界矩阵；提供时写入并返回 `undefined`。
     */
    public static createWorld(...params: any): any {
        Matrix.createWorld = overload()
            .add([Vector3, Vector3, Vector3], function (position, forward, up) {
                const x = forward.x;
                const y = forward.y;
                const z = forward.z;
                let len = Math.sqrt(x * x + y * y + z * z);
                const invLen = 1 / len;
                const zx = x * invLen;
                const zy = y * invLen;
                const zz = z * invLen;

                const x_x = zy * up.z - zz * up.y;
                const x_y = zz * up.x - zx * up.z;
                const x_z = zx * up.y - zy * up.x;
                len = Math.sqrt(x_x * x_x + x_y * x_y + x_z * x_z);
                const invLen2 = 1 / len;
                const xx = x_x * invLen2;
                const xy = x_y * invLen2;
                const xz = x_z * invLen2;

                const yx = xy * zz - xz * zy;
                const yy = xz * zx - xx * zz;
                const yz = xx * zy - xy * zx;

                const result = new Matrix();
                result.#values[0] = xx;
                result.#values[1] = xy;
                result.#values[2] = xz;
                result.#values[3] = 0;

                result.#values[4] = yx;
                result.#values[5] = yy;
                result.#values[6] = yz;
                result.#values[7] = 0;

                result.#values[8] = -zx;
                result.#values[9] = -zy;
                result.#values[10] = -zz;
                result.#values[11] = 0;

                result.#values[12] = position.x;
                result.#values[13] = position.y;
                result.#values[14] = position.z;
                result.#values[15] = 1;
                return result;
            })
            .add([Vector3, Vector3, Vector3, Matrix], function (position, forward, up, result) {
                const x = forward.x;
                const y = forward.y;
                const z = forward.z;
                let len = Math.sqrt(x * x + y * y + z * z);
                const invLen = 1 / len;
                const zx = x * invLen;
                const zy = y * invLen;
                const zz = z * invLen;

                const x_x = zy * up.z - zz * up.y;
                const x_y = zz * up.x - zx * up.z;
                const x_z = zx * up.y - zy * up.x;
                len = Math.sqrt(x_x * x_x + x_y * x_y + x_z * x_z);
                const invLen2 = 1 / len;
                const xx = x_x * invLen2;
                const xy = x_y * invLen2;
                const xz = x_z * invLen2;

                const yx = xy * zz - xz * zy;
                const yy = xz * zx - xx * zz;
                const yz = xx * zy - xy * zx;

                result.#values[0] = xx;
                result.#values[1] = xy;
                result.#values[2] = xz;
                result.#values[3] = 0;

                result.#values[4] = yx;
                result.#values[5] = yy;
                result.#values[6] = yz;
                result.#values[7] = 0;

                result.#values[8] = -zx;
                result.#values[9] = -zy;
                result.#values[10] = -zz;
                result.#values[11] = 0;

                result.#values[12] = position.x;
                result.#values[13] = position.y;
                result.#values[14] = position.z;
                result.#values[15] = 1;
            }).compile() as typeof Matrix.createWorld;

        return Matrix.createWorld.apply(this, params);
    }

    /**
     * 将矩阵与标量或另一个矩阵逐元素相除。
     * @param matrix1 被除矩阵。
     * @param divider 标量除数，用于 `[Matrix, number]` 重载。
     * @param matrix2 矩阵除数，逐元素相除，用于 `[Matrix, Matrix]` 重载。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入相除结果。
     * @returns 未提供 `result` 时返回相除后的新矩阵。
     */
    public static divide: WithResult<[matrix1: Matrix, divider: number], Matrix> &
        WithResult<[matrix1: Matrix, matrix2: Matrix], Matrix> =
        overload()
            .add([Matrix, Number], function (matrix1, divider) {
                const num = 1 / divider;
                return new Matrix(
                    matrix1.#values[0] * num, matrix1.#values[1] * num, matrix1.#values[2] * num, matrix1.#values[3] * num,
                    matrix1.#values[4] * num, matrix1.#values[5] * num, matrix1.#values[6] * num, matrix1.#values[7] * num,
                    matrix1.#values[8] * num, matrix1.#values[9] * num, matrix1.#values[10] * num, matrix1.#values[11] * num,
                    matrix1.#values[12] * num, matrix1.#values[13] * num, matrix1.#values[14] * num, matrix1.#values[15] * num
                );
            })
            .add([Matrix, Number, Matrix], function (matrix1, divider, result) {
                const num = 1 / divider;
                result.#values[0] = matrix1.#values[0] * num;
                result.#values[1] = matrix1.#values[1] * num;
                result.#values[2] = matrix1.#values[2] * num;
                result.#values[3] = matrix1.#values[3] * num;
                result.#values[4] = matrix1.#values[4] * num;
                result.#values[5] = matrix1.#values[5] * num;
                result.#values[6] = matrix1.#values[6] * num;
                result.#values[7] = matrix1.#values[7] * num;
                result.#values[8] = matrix1.#values[8] * num;
                result.#values[9] = matrix1.#values[9] * num;
                result.#values[10] = matrix1.#values[10] * num;
                result.#values[11] = matrix1.#values[11] * num;
                result.#values[12] = matrix1.#values[12] * num;
                result.#values[13] = matrix1.#values[13] * num;
                result.#values[14] = matrix1.#values[14] * num;
                result.#values[15] = matrix1.#values[15] * num;
            })
            .add([Matrix, Matrix], function (matrix1, matrix2) {
                return new Matrix(
                    matrix1.#values[0] / matrix2.#values[0], matrix1.#values[1] / matrix2.#values[1], matrix1.#values[2] / matrix2.#values[2], matrix1.#values[3] / matrix2.#values[3],
                    matrix1.#values[4] / matrix2.#values[4], matrix1.#values[5] / matrix2.#values[5], matrix1.#values[6] / matrix2.#values[6], matrix1.#values[7] / matrix2.#values[7],
                    matrix1.#values[8] / matrix2.#values[8], matrix1.#values[9] / matrix2.#values[9], matrix1.#values[10] / matrix2.#values[10], matrix1.#values[11] / matrix2.#values[11],
                    matrix1.#values[12] / matrix2.#values[12], matrix1.#values[13] / matrix2.#values[13], matrix1.#values[14] / matrix2.#values[14], matrix1.#values[15] / matrix2.#values[15]
                );
            })
            .add([Matrix, Matrix, Matrix], function (matrix1, matrix2, result) {
                result.#values[0] = matrix1.#values[0] / matrix2.#values[0];
                result.#values[1] = matrix1.#values[1] / matrix2.#values[1];
                result.#values[2] = matrix1.#values[2] / matrix2.#values[2];
                result.#values[3] = matrix1.#values[3] / matrix2.#values[3];
                result.#values[4] = matrix1.#values[4] / matrix2.#values[4];
                result.#values[5] = matrix1.#values[5] / matrix2.#values[5];
                result.#values[6] = matrix1.#values[6] / matrix2.#values[6];
                result.#values[7] = matrix1.#values[7] / matrix2.#values[7];
                result.#values[8] = matrix1.#values[8] / matrix2.#values[8];
                result.#values[9] = matrix1.#values[9] / matrix2.#values[9];
                result.#values[10] = matrix1.#values[10] / matrix2.#values[10];
                result.#values[11] = matrix1.#values[11] / matrix2.#values[11];
                result.#values[12] = matrix1.#values[12] / matrix2.#values[12];
                result.#values[13] = matrix1.#values[13] / matrix2.#values[13];
                result.#values[14] = matrix1.#values[14] / matrix2.#values[14];
                result.#values[15] = matrix1.#values[15] / matrix2.#values[15];
            }).compile();

    /**
     * 判断矩阵是否为行向量约定的有限仿射矩阵。
     * @param m 按行主序保存 16 个元素的矩阵数组。
     * @returns 当第四列前三个元素为 0、`m44` 为 1 且所有元素均为有限数时返回 `true`。
     */
    static #isAffine(m: Float32Array): boolean {
        return m[3] === 0 && m[7] === 0 && m[11] === 0 && m[15] === 1 && m.every(Number.isFinite);
    }

    /**
     * 判断矩阵是否奇异或含非有限分量。按各行长度缩放阈值，仿射矩阵不计平移。
     * @param input 要检测的矩阵。
     * @param epsilon 相对行列式容差，默认为 `1e-7`；设为 0 可只排除零行列式及非有限输入。
     * @returns 矩阵奇异或含非有限分量时返回 `true`，否则返回 `false`。
     * @throws RangeError 当 `epsilon` 不是非负有限数时抛出。
     */
    public static isSingular(input: Matrix, epsilon = 1e-7): boolean {
        if (!Number.isFinite(epsilon) || epsilon < 0) throw new RangeError("epsilon 必须为非负有限数。");
        const m = input.#values;
        const det = input.determinant();
        if (!Number.isFinite(det) || det === 0) return true;
        const bound = Math.hypot(m[0], m[1], m[2], m[3]) * Math.hypot(m[4], m[5], m[6], m[7])
            * Math.hypot(m[8], m[9], m[10], m[11]) * (Matrix.#isAffine(m) ? 1 : Math.hypot(m[12], m[13], m[14], m[15]));
        return Math.abs(det) <= epsilon * bound;
    }

    /**
     * 按与 `isSingular` 相同的相对容差判断可逆性。
     * @param input 要检测的矩阵。
     * @param epsilon 相对行列式容差，默认为 `1e-7`。
     * @returns 矩阵可逆（非奇异且元素有限）时返回 `true`，否则返回 `false`。
     */
    public static isInvertible(input: Matrix, epsilon = 1e-7): boolean {
        return !Matrix.isSingular(input, epsilon);
    }

    /**
     * 安全求逆。输入与输出可相同；矩阵奇异或逆超出 Float32 范围时不改写输出。
     * @param input 要求逆的矩阵。
     * @param out 用于接收逆矩阵的输出矩阵；成功时被写入。
     * @param epsilon 相对行列式容差，默认为 `1e-7`。
     * @returns 求逆成功并写入 `out` 时返回 `true`；失败时返回 `false` 且保持 `out` 不变。
     */
    public static tryInvert(input: Matrix, out: Matrix, epsilon = 1e-7): boolean {
        if (Matrix.isSingular(input, epsilon)) return false;
        const inverse = Matrix.invert(input);
        if (!inverse.#values.every(Number.isFinite)) return false;
        out.#values.set(inverse.#values);
        return true;
    }

    /**
     * 判断当前矩阵是否奇异或含非有限分量。
     * @param epsilon 相对行列式容差，默认为 `1e-7`。
     * @returns 当前矩阵奇异或含非有限分量时返回 `true`，否则返回 `false`。
     */
    public isSingular(epsilon = 1e-7): boolean { return Matrix.isSingular(this, epsilon); }

    /**
     * 判断当前矩阵是否可逆。
     * @param epsilon 相对行列式容差，默认为 `1e-7`。
     * @returns 当前矩阵可逆时返回 `true`，否则返回 `false`。
     */
    public isInvertible(epsilon = 1e-7): boolean { return Matrix.isInvertible(this, epsilon); }

    /**
     * 将当前矩阵的逆写入 `out`，失败时保持 `out` 不变。
     * @param out 用于接收逆矩阵的输出矩阵；成功时被写入。
     * @param epsilon 相对行列式容差，默认为 `1e-7`。
     * @returns 求逆成功并写入 `out` 时返回 `true`；失败时返回 `false` 且保持 `out` 不变。
     */
    public tryInvert(out: Matrix, epsilon = 1e-7): boolean { return Matrix.tryInvert(this, out, epsilon); }

    /**
     * 返回仿射矩阵线性部分的逆转置。法线应以行向量右乘该矩阵并重新归一化。
     * @param input 可逆的有限仿射矩阵。
     * @returns 输入矩阵线性部分逆转置得到的 3×3 矩阵。
     * @throws RangeError 输入不是可逆的有限仿射变换。
     */
    public static createNormalMatrix(input: Matrix): Matrix3x3 {
        const m = input.#values;
        if (!Matrix.#isAffine(m) || Matrix.isSingular(input)) throw new RangeError("需要可逆的仿射矩阵。");
        const k = 1 / input.determinant();
        return new Matrix3x3(
            (m[5] * m[10] - m[6] * m[9]) * k, (m[6] * m[8] - m[4] * m[10]) * k, (m[4] * m[9] - m[5] * m[8]) * k,
            (m[2] * m[9] - m[1] * m[10]) * k, (m[0] * m[10] - m[2] * m[8]) * k, (m[1] * m[8] - m[0] * m[9]) * k,
            (m[1] * m[6] - m[2] * m[5]) * k, (m[2] * m[4] - m[0] * m[6]) * k, (m[0] * m[5] - m[1] * m[4]) * k
        );
    }

    /**
     * 对含缩放或剪切的可逆仿射矩阵求逆；可原地写入。
     * @param input 要求逆的可逆仿射矩阵。
     * @param out 可选的输出矩阵，可与 `input` 为同一实例；省略时新建矩阵。
     * @returns 逆矩阵（即 `out` 或新建的矩阵）。
     * @throws RangeError 当 `input` 不是可逆的有限仿射矩阵时抛出。
     */
    public static invertAffine(input: Matrix, out?: Matrix): Matrix {
        return Matrix.#affineInverse(input, Matrix.createNormalMatrix(input), out);
    }

    /**
     * 借助正交基的转置求刚体变换的逆，不接受缩放、剪切或投影。
     * @param input 要求逆的刚体变换矩阵（仿射且线性部分正交）。
     * @param out 可选的输出矩阵，可与 `input` 为同一实例；省略时新建矩阵。
     * @returns 逆矩阵（即 `out` 或新建的矩阵）。
     * @throws RangeError 当 `input` 不是正交的仿射矩阵时抛出。
     */
    public static invertRigid(input: Matrix, out?: Matrix): Matrix {
        if (!Matrix.#isAffine(input.#values) || !Matrix.#isOrthonormal(input.#values)) {
            throw new RangeError("刚体求逆需要正交的仿射矩阵。");
        }
        return Matrix.#affineInverse(input, input, out);
    }

    /**
     * 计算仿射矩阵的逆：行向量平移项为 -t·A⁻¹；先缓存各分量，允许原地求逆。
     * @param input 要求逆的仿射矩阵。
     * @param normal 输入矩阵线性部分的逆转置，用于重建线性部分。
     * @param out 用于接收结果的输出矩阵，默认为新建矩阵。
     * @returns 写入结果后的 `out`。
     * @throws RangeError 当逆矩阵元素超出 Float32 可表示范围时抛出。
     */
    static #affineInverse(input: Matrix, normal: Matrix3x3 | Matrix, out = new Matrix()): Matrix {
        const { m11: a, m12: b, m13: c, m21: d, m22: e, m23: f, m31: g, m32: h, m33: i } = normal;
        const { m41: x, m42: y, m43: z } = input;
        const tx = -(x * a + y * b + z * c), ty = -(x * d + y * e + z * f), tz = -(x * g + y * h + z * i);
        const values = [a, d, g, 0, b, e, h, 0, c, f, i, 0, tx, ty, tz, 1];
        if (!values.every(value => Number.isFinite(Math.fround(value)))) throw new RangeError("逆矩阵超出 Float32 范围。");
        out.#values.set(values);
        return out;
    }

    /**
     * 计算矩阵的逆矩阵。
     * @param matrix 源矩阵。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入逆矩阵，可与 `matrix` 为同一实例。
     * @returns 未提供 `result` 时返回新建的逆矩阵。
     */
    public static invert: WithResult<[matrix: Matrix], Matrix> =
        overload()
            .add([Matrix], function (matrix) {
                const m11 = matrix.#values[0], m12 = matrix.#values[1], m13 = matrix.#values[2], m14 = matrix.#values[3];
                const m21 = matrix.#values[4], m22 = matrix.#values[5], m23 = matrix.#values[6], m24 = matrix.#values[7];
                const m31 = matrix.#values[8], m32 = matrix.#values[9], m33 = matrix.#values[10], m34 = matrix.#values[11];
                const m41 = matrix.#values[12], m42 = matrix.#values[13], m43 = matrix.#values[14], m44 = matrix.#values[15];

                const result = new Matrix();

                const minor33_44 = (m33 * m44 - m34 * m43);
                const minor32_44 = (m32 * m44 - m34 * m42);
                const minor32_43 = (m32 * m43 - m33 * m42);
                const minor31_44 = (m31 * m44 - m34 * m41);
                const minor31_43 = (m31 * m43 - m33 * m41);
                const minor31_42 = (m31 * m42 - m32 * m41);

                const cofactor11 = (m22 * minor33_44 - m23 * minor32_44 + m24 * minor32_43);
                const cofactor12 = -(m21 * minor33_44 - m23 * minor31_44 + m24 * minor31_43);
                const cofactor13 = (m21 * minor32_44 - m22 * minor31_44 + m24 * minor31_42);
                const cofactor14 = -(m21 * minor32_43 - m22 * minor31_43 + m23 * minor31_42);

                const determinant = (1.0 / (m11 * cofactor11 + m12 * cofactor12 + m13 * cofactor13 + m14 * cofactor14));

                result.#values[0] = cofactor11 * determinant;
                result.#values[4] = cofactor12 * determinant;
                result.#values[8] = cofactor13 * determinant;
                result.#values[12] = cofactor14 * determinant;

                result.#values[1] = -(m12 * minor33_44 - m13 * minor32_44 + m14 * minor32_43) * determinant;
                result.#values[5] = (m11 * minor33_44 - m13 * minor31_44 + m14 * minor31_43) * determinant;
                result.#values[9] = -(m11 * minor32_44 - m12 * minor31_44 + m14 * minor31_42) * determinant;
                result.#values[13] = (m11 * minor32_43 - m12 * minor31_43 + m13 * minor31_42) * determinant;

                const minor23_44 = (m23 * m44 - m24 * m43);
                const minor22_44 = (m22 * m44 - m24 * m42);
                const minor22_43 = (m22 * m43 - m23 * m42);
                const minor21_44 = (m21 * m44 - m24 * m41);
                const minor21_43 = (m21 * m43 - m23 * m41);
                const minor21_42 = (m21 * m42 - m22 * m41);

                result.#values[2] = (m12 * minor23_44 - m13 * minor22_44 + m14 * minor22_43) * determinant;
                result.#values[6] = -(m11 * minor23_44 - m13 * minor21_44 + m14 * minor21_43) * determinant;
                result.#values[10] = (m11 * minor22_44 - m12 * minor21_44 + m14 * minor21_42) * determinant;
                result.#values[14] = -(m11 * minor22_43 - m12 * minor21_43 + m13 * minor21_42) * determinant;

                const minor23_34 = (m23 * m34 - m24 * m33);
                const minor22_34 = (m22 * m34 - m24 * m32);
                const minor22_33 = (m22 * m33 - m23 * m32);
                const minor21_34 = (m21 * m34 - m24 * m31);
                const minor21_33 = (m21 * m33 - m23 * m31);
                const minor21_32 = (m21 * m32 - m22 * m31);

                result.#values[3] = -(m12 * minor23_34 - m13 * minor22_34 + m14 * minor22_33) * determinant;
                result.#values[7] = (m11 * minor23_34 - m13 * minor21_34 + m14 * minor21_33) * determinant;
                result.#values[11] = -(m11 * minor22_34 - m12 * minor21_34 + m14 * minor21_32) * determinant;
                result.#values[15] = (m11 * minor22_33 - m12 * minor21_33 + m13 * minor21_32) * determinant;

                return result;
            })
            .add([Matrix, Matrix], function (matrix, result) {
                const m11 = matrix.#values[0], m12 = matrix.#values[1], m13 = matrix.#values[2], m14 = matrix.#values[3];
                const m21 = matrix.#values[4], m22 = matrix.#values[5], m23 = matrix.#values[6], m24 = matrix.#values[7];
                const m31 = matrix.#values[8], m32 = matrix.#values[9], m33 = matrix.#values[10], m34 = matrix.#values[11];
                const m41 = matrix.#values[12], m42 = matrix.#values[13], m43 = matrix.#values[14], m44 = matrix.#values[15];

                const minor33_44 = (m33 * m44 - m34 * m43);
                const minor32_44 = (m32 * m44 - m34 * m42);
                const minor32_43 = (m32 * m43 - m33 * m42);
                const minor31_44 = (m31 * m44 - m34 * m41);
                const minor31_43 = (m31 * m43 - m33 * m41);
                const minor31_42 = (m31 * m42 - m32 * m41);

                const cofactor11 = (m22 * minor33_44 - m23 * minor32_44 + m24 * minor32_43);
                const cofactor12 = -(m21 * minor33_44 - m23 * minor31_44 + m24 * minor31_43);
                const cofactor13 = (m21 * minor32_44 - m22 * minor31_44 + m24 * minor31_42);
                const cofactor14 = -(m21 * minor32_43 - m22 * minor31_43 + m23 * minor31_42);

                const determinant = (1.0 / (m11 * cofactor11 + m12 * cofactor12 + m13 * cofactor13 + m14 * cofactor14));

                result.#values[0] = cofactor11 * determinant;
                result.#values[4] = cofactor12 * determinant;
                result.#values[8] = cofactor13 * determinant;
                result.#values[12] = cofactor14 * determinant;

                result.#values[1] = -(m12 * minor33_44 - m13 * minor32_44 + m14 * minor32_43) * determinant;
                result.#values[5] = (m11 * minor33_44 - m13 * minor31_44 + m14 * minor31_43) * determinant;
                result.#values[9] = -(m11 * minor32_44 - m12 * minor31_44 + m14 * minor31_42) * determinant;
                result.#values[13] = (m11 * minor32_43 - m12 * minor31_43 + m13 * minor31_42) * determinant;

                const minor23_44 = (m23 * m44 - m24 * m43);
                const minor22_44 = (m22 * m44 - m24 * m42);
                const minor22_43 = (m22 * m43 - m23 * m42);
                const minor21_44 = (m21 * m44 - m24 * m41);
                const minor21_43 = (m21 * m43 - m23 * m41);
                const minor21_42 = (m21 * m42 - m22 * m41);

                result.#values[2] = (m12 * minor23_44 - m13 * minor22_44 + m14 * minor22_43) * determinant;
                result.#values[6] = -(m11 * minor23_44 - m13 * minor21_44 + m14 * minor21_43) * determinant;
                result.#values[10] = (m11 * minor22_44 - m12 * minor21_44 + m14 * minor21_42) * determinant;
                result.#values[14] = -(m11 * minor22_43 - m12 * minor21_43 + m13 * minor21_42) * determinant;

                const minor23_34 = (m23 * m34 - m24 * m33);
                const minor22_34 = (m22 * m34 - m24 * m32);
                const minor22_33 = (m22 * m33 - m23 * m32);
                const minor21_34 = (m21 * m34 - m24 * m31);
                const minor21_33 = (m21 * m33 - m23 * m31);
                const minor21_32 = (m21 * m32 - m22 * m31);

                result.#values[3] = -(m12 * minor23_34 - m13 * minor22_34 + m14 * minor22_33) * determinant;
                result.#values[7] = (m11 * minor23_34 - m13 * minor21_34 + m14 * minor21_33) * determinant;
                result.#values[11] = -(m11 * minor22_34 - m12 * minor21_34 + m14 * minor21_32) * determinant;
                result.#values[15] = (m11 * minor22_33 - m12 * minor21_33 + m13 * minor21_32) * determinant;
            }).compile();

    /**
     * 在两个矩阵的对应值之间执行线性插值。
     * @param matrix1 起始矩阵。
     * @param matrix2 目标矩阵。
     * @param amount 插值系数，0 对应 `matrix1`，1 对应 `matrix2`。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入插值结果。
     * @returns 未提供 `result` 时返回新建的插值结果矩阵。
     */
    public static lerp: WithResult<[matrix1: Matrix, matrix2: Matrix, amount: number], Matrix> =
        overload()
            .add([Matrix, Matrix, Number], function (matrix1, matrix2, amount) {
                return new Matrix(
                    matrix1.#values[0] + ((matrix2.#values[0] - matrix1.#values[0]) * amount), matrix1.#values[1] + ((matrix2.#values[1] - matrix1.#values[1]) * amount), matrix1.#values[2] + ((matrix2.#values[2] - matrix1.#values[2]) * amount), matrix1.#values[3] + ((matrix2.#values[3] - matrix1.#values[3]) * amount),
                    matrix1.#values[4] + ((matrix2.#values[4] - matrix1.#values[4]) * amount), matrix1.#values[5] + ((matrix2.#values[5] - matrix1.#values[5]) * amount), matrix1.#values[6] + ((matrix2.#values[6] - matrix1.#values[6]) * amount), matrix1.#values[7] + ((matrix2.#values[7] - matrix1.#values[7]) * amount),
                    matrix1.#values[8] + ((matrix2.#values[8] - matrix1.#values[8]) * amount), matrix1.#values[9] + ((matrix2.#values[9] - matrix1.#values[9]) * amount), matrix1.#values[10] + ((matrix2.#values[10] - matrix1.#values[10]) * amount), matrix1.#values[11] + ((matrix2.#values[11] - matrix1.#values[11]) * amount),
                    matrix1.#values[12] + ((matrix2.#values[12] - matrix1.#values[12]) * amount), matrix1.#values[13] + ((matrix2.#values[13] - matrix1.#values[13]) * amount), matrix1.#values[14] + ((matrix2.#values[14] - matrix1.#values[14]) * amount), matrix1.#values[15] + ((matrix2.#values[15] - matrix1.#values[15]) * amount)
                );
            })
            .add([Matrix, Matrix, Number, Matrix], function (matrix1, matrix2, amount, result) {
                result.#values[0] = matrix1.#values[0] + ((matrix2.#values[0] - matrix1.#values[0]) * amount);
                result.#values[1] = matrix1.#values[1] + ((matrix2.#values[1] - matrix1.#values[1]) * amount);
                result.#values[2] = matrix1.#values[2] + ((matrix2.#values[2] - matrix1.#values[2]) * amount);
                result.#values[3] = matrix1.#values[3] + ((matrix2.#values[3] - matrix1.#values[3]) * amount);
                result.#values[4] = matrix1.#values[4] + ((matrix2.#values[4] - matrix1.#values[4]) * amount);
                result.#values[5] = matrix1.#values[5] + ((matrix2.#values[5] - matrix1.#values[5]) * amount);
                result.#values[6] = matrix1.#values[6] + ((matrix2.#values[6] - matrix1.#values[6]) * amount);
                result.#values[7] = matrix1.#values[7] + ((matrix2.#values[7] - matrix1.#values[7]) * amount);
                result.#values[8] = matrix1.#values[8] + ((matrix2.#values[8] - matrix1.#values[8]) * amount);
                result.#values[9] = matrix1.#values[9] + ((matrix2.#values[9] - matrix1.#values[9]) * amount);
                result.#values[10] = matrix1.#values[10] + ((matrix2.#values[10] - matrix1.#values[10]) * amount);
                result.#values[11] = matrix1.#values[11] + ((matrix2.#values[11] - matrix1.#values[11]) * amount);
                result.#values[12] = matrix1.#values[12] + ((matrix2.#values[12] - matrix1.#values[12]) * amount);
                result.#values[13] = matrix1.#values[13] + ((matrix2.#values[13] - matrix1.#values[13]) * amount);
                result.#values[14] = matrix1.#values[14] + ((matrix2.#values[14] - matrix1.#values[14]) * amount);
                result.#values[15] = matrix1.#values[15] + ((matrix2.#values[15] - matrix1.#values[15]) * amount);
            }).compile();

    /**
     * 计算两个 4×4 矩阵的乘积并写入 `result`，支持三个参数指向同一矩阵。
     * @param left 左矩阵。
     * @param right 右矩阵。
     * @param result 用于接收乘积的输出矩阵。
     */
    static #multiplyMatrices(left: Matrix, right: Matrix, result: Matrix): void {
        const a = left.#values, b = right.#values, out = result.#values;
        // 右矩阵会被每一行复用，左矩阵只需在写回前读取当前行。允许三个参数指向同一矩阵。
        const b11 = b[0], b12 = b[1], b13 = b[2], b14 = b[3];
        const b21 = b[4], b22 = b[5], b23 = b[6], b24 = b[7];
        const b31 = b[8], b32 = b[9], b33 = b[10], b34 = b[11];
        const b41 = b[12], b42 = b[13], b43 = b[14], b44 = b[15];
        for (let i = 0; i < 16; i += 4) {
            const x = a[i], y = a[i + 1], z = a[i + 2], w = a[i + 3];
            out[i] = x * b11 + y * b21 + z * b31 + w * b41;
            out[i + 1] = x * b12 + y * b22 + z * b32 + w * b42;
            out[i + 2] = x * b13 + y * b23 + z * b33 + w * b43;
            out[i + 3] = x * b14 + y * b24 + z * b34 + w * b44;
        }
    }

    /**
     * 将矩阵与标量或另一个矩阵相乘。
     * @param matrix1 被乘矩阵。
     * @param scaleFactor 标量缩放因子，用于 `[Matrix, number]` 重载。
     * @param matrix2 右乘矩阵，用于 `[Matrix, Matrix]` 重载。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入相乘结果。
     * @returns 未提供 `result` 时返回缩放或矩阵相乘后的新矩阵。
     */
    public static multiply: WithResult<[matrix1: Matrix, scaleFactor: number], Matrix> &
        WithResult<[matrix1: Matrix, matrix2: Matrix], Matrix> =
        overload()
            .add([Matrix, Number], function (matrix1, scaleFactor) {
                return new Matrix(
                    matrix1.#values[0] * scaleFactor, matrix1.#values[1] * scaleFactor, matrix1.#values[2] * scaleFactor, matrix1.#values[3] * scaleFactor,
                    matrix1.#values[4] * scaleFactor, matrix1.#values[5] * scaleFactor, matrix1.#values[6] * scaleFactor, matrix1.#values[7] * scaleFactor,
                    matrix1.#values[8] * scaleFactor, matrix1.#values[9] * scaleFactor, matrix1.#values[10] * scaleFactor, matrix1.#values[11] * scaleFactor,
                    matrix1.#values[12] * scaleFactor, matrix1.#values[13] * scaleFactor, matrix1.#values[14] * scaleFactor, matrix1.#values[15] * scaleFactor
                );
            })
            .add([Matrix, Matrix], function (matrix1, matrix2) {
                const matrix = new Matrix();
                Matrix.#multiplyMatrices(matrix1, matrix2, matrix);
                return matrix;
            })
            .add([Matrix, Number, Matrix], function (matrix1, scaleFactor, result) {
                result.#values[0] = matrix1.#values[0] * scaleFactor;
                result.#values[1] = matrix1.#values[1] * scaleFactor;
                result.#values[2] = matrix1.#values[2] * scaleFactor;
                result.#values[3] = matrix1.#values[3] * scaleFactor;
                result.#values[4] = matrix1.#values[4] * scaleFactor;
                result.#values[5] = matrix1.#values[5] * scaleFactor;
                result.#values[6] = matrix1.#values[6] * scaleFactor;
                result.#values[7] = matrix1.#values[7] * scaleFactor;
                result.#values[8] = matrix1.#values[8] * scaleFactor;
                result.#values[9] = matrix1.#values[9] * scaleFactor;
                result.#values[10] = matrix1.#values[10] * scaleFactor;
                result.#values[11] = matrix1.#values[11] * scaleFactor;
                result.#values[12] = matrix1.#values[12] * scaleFactor;
                result.#values[13] = matrix1.#values[13] * scaleFactor;
                result.#values[14] = matrix1.#values[14] * scaleFactor;
                result.#values[15] = matrix1.#values[15] * scaleFactor;
            })
            .add([Matrix, Matrix, Matrix], function (matrix1, matrix2, result) {
                Matrix.#multiplyMatrices(matrix1, matrix2, result);
            }).compile();

    /**
     * 将矩阵的每个元素取反。
     * @param matrix 源矩阵。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入取反结果。
     * @returns 未提供 `result` 时返回新建的取反矩阵。
     */
    public static negate: WithResult<[matrix: Matrix], Matrix> =
        overload()
            .add([Matrix], function (matrix) {
                return new Matrix(
                    -matrix.#values[0], -matrix.#values[1], -matrix.#values[2], -matrix.#values[3],
                    -matrix.#values[4], -matrix.#values[5], -matrix.#values[6], -matrix.#values[7],
                    -matrix.#values[8], -matrix.#values[9], -matrix.#values[10], -matrix.#values[11],
                    -matrix.#values[12], -matrix.#values[13], -matrix.#values[14], -matrix.#values[15]
                );
            })
            .add([Matrix, Matrix], function (matrix, result) {
                result.#values[0] = -matrix.#values[0];
                result.#values[1] = -matrix.#values[1];
                result.#values[2] = -matrix.#values[2];
                result.#values[3] = -matrix.#values[3];
                result.#values[4] = -matrix.#values[4];
                result.#values[5] = -matrix.#values[5];
                result.#values[6] = -matrix.#values[6];
                result.#values[7] = -matrix.#values[7];
                result.#values[8] = -matrix.#values[8];
                result.#values[9] = -matrix.#values[9];
                result.#values[10] = -matrix.#values[10];
                result.#values[11] = -matrix.#values[11];
                result.#values[12] = -matrix.#values[12];
                result.#values[13] = -matrix.#values[13];
                result.#values[14] = -matrix.#values[14];
                result.#values[15] = -matrix.#values[15];
            }).compile();

    /**
     * 将两个矩阵逐元素相减。
     * @param matrix1 被减矩阵。
     * @param matrix2 减数矩阵。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入差值。
     * @returns 未提供 `result` 时返回新建的差值矩阵。
     */
    public static subtract: WithResult<[matrix1: Matrix, matrix2: Matrix], Matrix> =
        overload()
            .add([Matrix, Matrix], function (matrix1, matrix2) {
                return new Matrix(
                    matrix1.#values[0] - matrix2.#values[0], matrix1.#values[1] - matrix2.#values[1], matrix1.#values[2] - matrix2.#values[2], matrix1.#values[3] - matrix2.#values[3],
                    matrix1.#values[4] - matrix2.#values[4], matrix1.#values[5] - matrix2.#values[5], matrix1.#values[6] - matrix2.#values[6], matrix1.#values[7] - matrix2.#values[7],
                    matrix1.#values[8] - matrix2.#values[8], matrix1.#values[9] - matrix2.#values[9], matrix1.#values[10] - matrix2.#values[10], matrix1.#values[11] - matrix2.#values[11],
                    matrix1.#values[12] - matrix2.#values[12], matrix1.#values[13] - matrix2.#values[13], matrix1.#values[14] - matrix2.#values[14], matrix1.#values[15] - matrix2.#values[15]
                );
            })
            .add([Matrix, Matrix, Matrix], function (matrix1, matrix2, result) {
                result.#values[0] = matrix1.#values[0] - matrix2.#values[0];
                result.#values[1] = matrix1.#values[1] - matrix2.#values[1];
                result.#values[2] = matrix1.#values[2] - matrix2.#values[2];
                result.#values[3] = matrix1.#values[3] - matrix2.#values[3];
                result.#values[4] = matrix1.#values[4] - matrix2.#values[4];
                result.#values[5] = matrix1.#values[5] - matrix2.#values[5];
                result.#values[6] = matrix1.#values[6] - matrix2.#values[6];
                result.#values[7] = matrix1.#values[7] - matrix2.#values[7];
                result.#values[8] = matrix1.#values[8] - matrix2.#values[8];
                result.#values[9] = matrix1.#values[9] - matrix2.#values[9];
                result.#values[10] = matrix1.#values[10] - matrix2.#values[10];
                result.#values[11] = matrix1.#values[11] - matrix2.#values[11];
                result.#values[12] = matrix1.#values[12] - matrix2.#values[12];
                result.#values[13] = matrix1.#values[13] - matrix2.#values[13];
                result.#values[14] = matrix1.#values[14] - matrix2.#values[14];
                result.#values[15] = matrix1.#values[15] - matrix2.#values[15];
            }).compile();

    /**
     * 通过应用 Quaternion 旋转变换 Matrix。
     * @param value 要变换的 Matrix。
     * @param rotation 要应用的旋转,表达为 Quaternion。
     * @returns 变换后的矩阵。
     */
    public static transform(value: Matrix, rotation: Quaternion): Matrix;
    /**
     * 通过应用 Quaternion 旋转变换 Matrix。
     * @param value 要变换的 Matrix。
     * @param rotation 要应用的旋转,表达为 Quaternion。
     * @param result [OutAttribute] 使用变换结果进行填充的现有 Matrix。
     */
    public static transform(value: Matrix, rotation: Quaternion, result: Matrix): void;
    /**
     * 按重载签名应用四元数旋转来变换矩阵。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新建的变换后矩阵；提供时写入并返回 `undefined`。
     */
    public static transform(...params: any): any {
        Matrix.transform = overload()
            .add([Matrix, Quaternion], function (value, rotation) {
                const x = rotation.x, y = rotation.y, z = rotation.z, w = rotation.w;
                const m11 = value.#values[0], m12 = value.#values[1], m13 = value.#values[2], m14 = value.#values[3];
                const m21 = value.#values[4], m22 = value.#values[5], m23 = value.#values[6], m24 = value.#values[7];
                const m31 = value.#values[8], m32 = value.#values[9], m33 = value.#values[10], m34 = value.#values[11];
                const m41 = value.#values[12], m42 = value.#values[13], m43 = value.#values[14], m44 = value.#values[15];

                const x2 = x + x, y2 = y + y, z2 = z + z;
                const wx2 = w * x2, wy2 = w * y2, wz2 = w * z2;
                const xx2 = x * x2, xy2 = x * y2, xz2 = x * z2;
                const yy2 = y * y2, yz2 = y * z2, zz2 = z * z2;

                const q11 = 1.0 - yy2 - zz2, q21 = xy2 - wz2, q31 = xz2 + wy2;
                const q12 = xy2 + wz2, q22 = 1.0 - xx2 - zz2, q32 = yz2 - wx2;
                const q13 = xz2 - wy2, q23 = yz2 + wx2, q33 = 1.0 - xx2 - yy2;

                return new Matrix(
                    m11 * q11 + m12 * q21 + m13 * q31, m11 * q12 + m12 * q22 + m13 * q32, m11 * q13 + m12 * q23 + m13 * q33, m14,
                    m21 * q11 + m22 * q21 + m23 * q31, m21 * q12 + m22 * q22 + m23 * q32, m21 * q13 + m22 * q23 + m23 * q33, m24,
                    m31 * q11 + m32 * q21 + m33 * q31, m31 * q12 + m32 * q22 + m33 * q32, m31 * q13 + m32 * q23 + m33 * q33, m34,
                    m41 * q11 + m42 * q21 + m43 * q31, m41 * q12 + m42 * q22 + m43 * q32, m41 * q13 + m42 * q23 + m43 * q33, m44
                );
            })
            .add([Matrix, Quaternion, Matrix], function (value, rotation, result) {
                const x = rotation.x, y = rotation.y, z = rotation.z, w = rotation.w;
                const m11 = value.#values[0], m12 = value.#values[1], m13 = value.#values[2], m14 = value.#values[3];
                const m21 = value.#values[4], m22 = value.#values[5], m23 = value.#values[6], m24 = value.#values[7];
                const m31 = value.#values[8], m32 = value.#values[9], m33 = value.#values[10], m34 = value.#values[11];
                const m41 = value.#values[12], m42 = value.#values[13], m43 = value.#values[14], m44 = value.#values[15];

                const x2 = x + x, y2 = y + y, z2 = z + z;
                const wx2 = w * x2, wy2 = w * y2, wz2 = w * z2;
                const xx2 = x * x2, xy2 = x * y2, xz2 = x * z2;
                const yy2 = y * y2, yz2 = y * z2, zz2 = z * z2;

                const q11 = 1.0 - yy2 - zz2, q21 = xy2 - wz2, q31 = xz2 + wy2;
                const q12 = xy2 + wz2, q22 = 1.0 - xx2 - zz2, q32 = yz2 - wx2;
                const q13 = xz2 - wy2, q23 = yz2 + wx2, q33 = 1.0 - xx2 - yy2;

                result.#values[0] = m11 * q11 + m12 * q21 + m13 * q31;
                result.#values[1] = m11 * q12 + m12 * q22 + m13 * q32;
                result.#values[2] = m11 * q13 + m12 * q23 + m13 * q33;
                result.#values[3] = m14;
                result.#values[4] = m21 * q11 + m22 * q21 + m23 * q31;
                result.#values[5] = m21 * q12 + m22 * q22 + m23 * q32;
                result.#values[6] = m21 * q13 + m22 * q23 + m23 * q33;
                result.#values[7] = m24;
                result.#values[8] = m31 * q11 + m32 * q21 + m33 * q31;
                result.#values[9] = m31 * q12 + m32 * q22 + m33 * q32;
                result.#values[10] = m31 * q13 + m32 * q23 + m33 * q33;
                result.#values[11] = m34;
                result.#values[12] = m41 * q11 + m42 * q21 + m43 * q31;
                result.#values[13] = m41 * q12 + m42 * q22 + m43 * q32;
                result.#values[14] = m41 * q13 + m42 * q23 + m43 * q33;
                result.#values[15] = m44;
            }).compile() as typeof Matrix.transform;

        return Matrix.transform.apply(this, params);
    }

    /**
     * 转置矩阵的行和列。
     * @param matrix 源矩阵。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入转置结果，可与 `matrix` 为同一实例。
     * @returns 未提供 `result` 时返回新建的转置矩阵。
     */
    public static transpose: WithResult<[matrix: Matrix], Matrix> =
        overload()
            .add([Matrix], function (matrix) {
                return new Matrix(
                    matrix.#values[0], matrix.#values[4], matrix.#values[8], matrix.#values[12],
                    matrix.#values[1], matrix.#values[5], matrix.#values[9], matrix.#values[13],
                    matrix.#values[2], matrix.#values[6], matrix.#values[10], matrix.#values[14],
                    matrix.#values[3], matrix.#values[7], matrix.#values[11], matrix.#values[15]
                );
            })
            .add([Matrix, Matrix], function (matrix, result) {
                const src = matrix.#values, out = result.#values;
                // 原地转置时，先保存将被覆盖的上三角元素。
                const m12 = src[1], m13 = src[2], m14 = src[3];
                const m23 = src[6], m24 = src[7], m34 = src[11];
                out[0] = src[0]; out[1] = src[4]; out[2] = src[8]; out[3] = src[12];
                out[4] = m12; out[5] = src[5]; out[6] = src[9]; out[7] = src[13];
                out[8] = m13; out[9] = m23; out[10] = src[10]; out[11] = src[14];
                out[12] = m14; out[13] = m24; out[14] = m34; out[15] = src[15];
            }).compile();

    /**
     * 对矩阵的单个元素求反。
     * @param matrix 源矩阵。
     * @returns 求反后的矩阵。
     */
    public static ["-"](matrix: Matrix): Matrix;
    /**
     * 按重载签名对矩阵取反。
     * @param params 按重载签名接收的实参列表。
     * @returns 对应矩阵各元素取反后的新矩阵。
     */
    public static ["-"](...params: any): any {
        return Matrix.negate.apply(this, params);
    }

    /**
     * 将当前 Matrix 与另一个 Matrix 相加。
     * @param other 要添加到当前 Matrix 的 Matrix。
     * @returns 包含两个矩阵总和的矩阵。
     */
    public ["+"](other: Matrix): Matrix;
    /**
     * 按重载签名将当前 Matrix 与另一个 Matrix 相加。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个矩阵对应元素之和。
     */
    public ["+"](...params: any): any {
        return Matrix.add.apply(this, params);
    }

    /**
     * 将当前 Matrix 与另一个 Matrix 相减。
     * @param other 要从当前 Matrix 中减去的 Matrix。
     * @returns 包含两个矩阵差值的矩阵。
     */
    public ["-"](other: Matrix): Matrix;
    /**
     * 按重载签名将当前 Matrix 与另一个 Matrix 相减。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个矩阵对应元素之差。
     */
    public ["-"](...params: any): any {
        return Matrix.subtract.apply(this, params);
    }

    /**
     * 将当前 Matrix 与另一个 Matrix 相乘。
     * @param other 要与当前 Matrix 相乘的 Matrix。
     * @returns 两个矩阵的乘积。
     */
    public ["*"](other: Matrix): Matrix;
    /**
     * 按重载签名将当前 Matrix 与另一个 Matrix 相乘。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个矩阵的乘积矩阵。
     */
    public ["*"](...params: any): any {
        return Matrix.multiply.apply(this, params);
    }

    /**
     * 将当前 Matrix 与另一个 Matrix 相除。
     * @param other 要被当前 Matrix 除的 Matrix。
     * @returns 两个矩阵的商。
     */
    public ["/"](other: Matrix): Matrix;
    /**
     * 按重载签名将当前 Matrix 与另一个 Matrix 相除。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个矩阵对应元素之商。
     */
    public ["/"](...params: any): any {
        return Matrix.divide.apply(this, params);
    }

    /**
     * 确定指定的 Matrix 是否等于当前 Matrix。
     * @param other 用于与当前 Matrix 比较的 Matrix。
     * @returns 是否相等。
     */
    public ["=="](other: Matrix): boolean;
    /**
     * 按重载签名判断当前 Matrix 是否与另一个 Matrix 相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 当 `other` 为 Matrix 且全部元素严格相等时返回 `true`，否则返回 `false`。
     */
    public ["=="](...params: any): any {
        return this.equals.apply(this, params);
    }

    /**
     * 确定指定的 Matrix 是否不等于当前 Matrix。
     * @param other 用于与当前 Matrix 比较的 Matrix。
     * @returns 是否不相等。
     */
    public ["!="](other: Matrix): boolean;
    /**
     * 按重载签名判断当前 Matrix 是否与另一个 Matrix 不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 当 `other` 不为 Matrix 或存在元素不相等时返回 `true`，否则返回 `false`。
     */
    public ["!="](...params: any): any {
        return !this.equals.apply(this, params);
    }

    /**
     * 从 3D 缩放/旋转/平移 (SRT) Matrix 中提取标量、平移和旋转组件。
     * @param scale [OutAttribute] 转换矩阵的标量组件，表达为 Vector3。
     * @param rotation [OutAttribute] 转换矩阵的旋转组件，表达为 Quaternion。
     * @param translation [OutAttribute] 转换矩阵的平移组件，表达为 Vector3。
     * @returns 是否可以被分解。
     */
    public decompose(scale: Vector3, rotation: Quaternion, translation: Vector3): boolean {
        return Matrix.tryDecompose(this, scale, rotation, translation);
    }

    /**
     * 安全分解当前矩阵，失败时保持输出不变。
     * @param scale [OutAttribute] 用于接收缩放组件的矢量。
     * @param rotation [OutAttribute] 用于接收旋转组件的四元数。
     * @param translation [OutAttribute] 用于接收平移组件的矢量。
     * @returns 分解成功时返回 `true`，失败时返回 `false` 且不改写输出。
     */
    public tryDecompose(scale: Vector3, rotation: Quaternion, translation: Vector3): boolean {
        return Matrix.tryDecompose(this, scale, rotation, translation);
    }

    /**
     * 按行向量约定分解 S·R·T。缩放符号并不唯一，若有镜像，将负号归于 X 轴。
     * 含剪切、透视、非有限值或退化轴时返回 `false`，不改写输出。
     * @param input 要分解的 SRT 矩阵。
     * @param scale [OutAttribute] 用于接收缩放组件的矢量。
     * @param rotation [OutAttribute] 用于接收旋转组件的四元数。
     * @param translation [OutAttribute] 用于接收平移组件的矢量。
     * @returns 分解成功时返回 `true`，失败时返回 `false` 且不改写输出。
     */
    public static tryDecompose(input: Matrix, scale: Vector3, rotation: Quaternion, translation: Vector3): boolean {
        const m = input.#values;
        if (!Matrix.#isAffine(m) || scale === translation) return false;
        const sx = Math.hypot(m[0], m[1], m[2]) * Math.sign(input.determinant());
        const sy = Math.hypot(m[4], m[5], m[6]);
        const sz = Math.hypot(m[8], m[9], m[10]);
        if (!sx || !sy || !sz) return false;

        const basis = new Matrix(
            m[0] / sx, m[1] / sx, m[2] / sx, 0,
            m[4] / sy, m[5] / sy, m[6] / sy, 0,
            m[8] / sz, m[9] / sz, m[10] / sz, 0,
            0, 0, 0, 1
        );
        if (!Matrix.#isOrthonormal(basis.#values)) return false;
        Quaternion.createFromRotationMatrix(basis, rotation);
        rotation.normalize();
        scale.x = sx; scale.y = sy; scale.z = sz;
        translation.x = m[12]; translation.y = m[13]; translation.z = m[14];
        return true;
    }

    /**
     * 检查线性部分各行长度为一且两两垂直，容许 Float32 舍入误差。
     * @param m 按行主序保存 16 个元素的矩阵数组。
     * @returns 前三行单位正交时返回 `true`，否则返回 `false`。
     */
    static #isOrthonormal(m: Float32Array): boolean {
        for (let i = 0; i < 12; i += 4) {
            for (let j = i; j < 12; j += 4) {
                const dot = m[i] * m[j] + m[i + 1] * m[j + 1] + m[i + 2] * m[j + 2];
                if (Math.abs(dot - (i === j ? 1 : 0)) > 1e-6) return false;
            }
        }
        return true;
    }

    /**
     * 计算当前矩阵的行列式。
     * @returns 矩阵的行列式。
     */
    public determinant(): number;
    /**
     * 按重载签名计算当前矩阵的行列式。
     * @param params 按重载签名接收的实参列表（无参数）。
     * @returns 当前矩阵的行列式值。
     */
    public determinant(...params: any): any {
        Matrix.prototype.determinant = overload([], function (this: Matrix) {
            const m11 = this.#values[0], m12 = this.#values[1], m13 = this.#values[2], m14 = this.#values[3];
            const m21 = this.#values[4], m22 = this.#values[5], m23 = this.#values[6], m24 = this.#values[7];
            const m31 = this.#values[8], m32 = this.#values[9], m33 = this.#values[10], m34 = this.#values[11];
            const m41 = this.#values[12], m42 = this.#values[13], m43 = this.#values[14], m44 = this.#values[15];

            const a = (m33 * m44) - (m34 * m43);
            const b = (m32 * m44) - (m34 * m42);
            const c = (m32 * m43) - (m33 * m42);
            const d = (m31 * m44) - (m34 * m41);
            const e = (m31 * m43) - (m33 * m41);
            const f = (m31 * m42) - (m32 * m41);

            return (
                (m11 * ((m22 * a) - (m23 * b) + (m24 * c))) -
                (m12 * ((m21 * a) - (m23 * d) + (m24 * e))) +
                (m13 * ((m21 * b) - (m22 * d) + (m24 * f))) -
                (m14 * ((m21 * c) - (m22 * e) + (m23 * f)))
            );
        }).compile();

        return Matrix.prototype.determinant.apply(this, params);
    }

    /**
     * 确定指定对象是否等于当前 Matrix。
     * @param other 用于与当前 Matrix 比较的对象。
     * @returns 当 `other` 为 Matrix 且全部元素严格相等时返回 `true`，否则返回 `false`。
     */
    public equals(other: Matrix): boolean;
    /**
     * 按重载签名比较当前矩阵与另一个对象是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个矩阵全部 16 个元素严格相等时返回 `true`，否则返回 `false`。
     */
    public equals(...params: any): any {
        Matrix.prototype.equals = overload([Matrix], function (this: Matrix, other) {
            return (this.#values[0] === other.#values[0]) &&
                (this.#values[5] === other.#values[5]) &&
                (this.#values[10] === other.#values[10]) &&
                (this.#values[15] === other.#values[15]) &&
                (this.#values[1] === other.#values[1]) &&
                (this.#values[2] === other.#values[2]) &&
                (this.#values[3] === other.#values[3]) &&
                (this.#values[4] === other.#values[4]) &&
                (this.#values[6] === other.#values[6]) &&
                (this.#values[7] === other.#values[7]) &&
                (this.#values[8] === other.#values[8]) &&
                (this.#values[9] === other.#values[9]) &&
                (this.#values[11] === other.#values[11]) &&
                (this.#values[12] === other.#values[12]) &&
                (this.#values[13] === other.#values[13]) &&
                (this.#values[14] === other.#values[14])
        }).any(() => false).compile();

        return Matrix.prototype.equals.apply(this, params);
    }

    /**
     * 返回当前矩阵的字符串表示（JSON 文本）。
     * @returns 当前矩阵的 JSON 字符串。
     */
    public toString(): string;
    /**
     * 按重载签名返回当前矩阵的 JSON 字符串。
     * @param params 按重载签名接收的实参列表（无参数）。
     * @returns 由 `JSON.stringify(this)` 生成的 JSON 字符串。
     */
    public toString(...params: any): any {
        Matrix.prototype.toString = overload([], function (this: Matrix) {
            return JSON.stringify(this);
        }).compile();

        return Matrix.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 Matrix 的 JSON 表示形式。
     * @returns 当前 Matrix 的 JSON 表示形式。
     */
    public toJSON(): object {
        return {
            /** 第 1 行第 1 列的元素值。 */
            m11: this.#values[0],
            /** 第 1 行第 2 列的元素值。 */
            m12: this.#values[1],
            /** 第 1 行第 3 列的元素值。 */
            m13: this.#values[2],
            /** 第 1 行第 4 列的元素值。 */
            m14: this.#values[3],
            /** 第 2 行第 1 列的元素值。 */
            m21: this.#values[4],
            /** 第 2 行第 2 列的元素值。 */
            m22: this.#values[5],
            /** 第 2 行第 3 列的元素值。 */
            m23: this.#values[6],
            /** 第 2 行第 4 列的元素值。 */
            m24: this.#values[7],
            /** 第 3 行第 1 列的元素值。 */
            m31: this.#values[8],
            /** 第 3 行第 2 列的元素值。 */
            m32: this.#values[9],
            /** 第 3 行第 3 列的元素值。 */
            m33: this.#values[10],
            /** 第 3 行第 4 列的元素值。 */
            m34: this.#values[11],
            /** 第 4 行第 1 列的元素值。 */
            m41: this.#values[12],
            /** 第 4 行第 2 列的元素值。 */
            m42: this.#values[13],
            /** 第 4 行第 3 列的元素值。 */
            m43: this.#values[14],
            /** 第 4 行第 4 列的元素值。 */
            m44: this.#values[15]
        };
    }
}

export default Matrix;
