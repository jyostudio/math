import type { WithResult } from "./internal/overload.js";
import type { OffCenterOptions, OrthographicOptions, PerspectiveOptions, ProjectionOptions } from "./projection.js";
import { Plane } from "./plane.js";
import { Quaternion } from "./quaternion.js";
import { Matrix3x3 } from "./small-matrices.js";
import { Vector3 } from "./vector3.js";
/** 用于缓存重载构造器实现的私有符号。 */
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 表示一个 4×4 矩阵，内部以行主序的 `Float32Array` 存储 16 个单精度浮点元素。
 * @class
 */
export declare class Matrix {
    #private;
    /**
     * 返回单位矩阵（标识矩阵）的新实例。
     * @returns 新建的 4×4 单位矩阵。
     */
    static get identity(): Matrix;
    /**
     * 获取矩阵第 1 行第 1 列的值。
     * @returns 第 1 行第 1 列的元素值。
     */
    get m11(): number;
    /**
     * 设置矩阵第 1 行第 1 列的值。
     * @param value 写入第 1 行第 1 列的新元素值。
     */
    set m11(value: number);
    /**
     * 获取矩阵第 1 行第 2 列的值。
     * @returns 第 1 行第 2 列的元素值。
     */
    get m12(): number;
    /**
     * 设置矩阵第 1 行第 2 列的值。
     * @param value 写入第 1 行第 2 列的新元素值。
     */
    set m12(value: number);
    /**
     * 获取矩阵第 1 行第 3 列的值。
     * @returns 第 1 行第 3 列的元素值。
     */
    get m13(): number;
    /**
     * 设置矩阵第 1 行第 3 列的值。
     * @param value 写入第 1 行第 3 列的新元素值。
     */
    set m13(value: number);
    /**
     * 获取矩阵第 1 行第 4 列的值。
     * @returns 第 1 行第 4 列的元素值。
     */
    get m14(): number;
    /**
     * 设置矩阵第 1 行第 4 列的值。
     * @param value 写入第 1 行第 4 列的新元素值。
     */
    set m14(value: number);
    /**
     * 获取矩阵第 2 行第 1 列的值。
     * @returns 第 2 行第 1 列的元素值。
     */
    get m21(): number;
    /**
     * 设置矩阵第 2 行第 1 列的值。
     * @param value 写入第 2 行第 1 列的新元素值。
     */
    set m21(value: number);
    /**
     * 获取矩阵第 2 行第 2 列的值。
     * @returns 第 2 行第 2 列的元素值。
     */
    get m22(): number;
    /**
     * 设置矩阵第 2 行第 2 列的值。
     * @param value 写入第 2 行第 2 列的新元素值。
     */
    set m22(value: number);
    /**
     * 获取矩阵第 2 行第 3 列的值。
     * @returns 第 2 行第 3 列的元素值。
     */
    get m23(): number;
    /**
     * 设置矩阵第 2 行第 3 列的值。
     * @param value 写入第 2 行第 3 列的新元素值。
     */
    set m23(value: number);
    /**
     * 获取矩阵第 2 行第 4 列的值。
     * @returns 第 2 行第 4 列的元素值。
     */
    get m24(): number;
    /**
     * 设置矩阵第 2 行第 4 列的值。
     * @param value 写入第 2 行第 4 列的新元素值。
     */
    set m24(value: number);
    /**
     * 获取矩阵第 3 行第 1 列的值。
     * @returns 第 3 行第 1 列的元素值。
     */
    get m31(): number;
    /**
     * 设置矩阵第 3 行第 1 列的值。
     * @param value 写入第 3 行第 1 列的新元素值。
     */
    set m31(value: number);
    /**
     * 获取矩阵第 3 行第 2 列的值。
     * @returns 第 3 行第 2 列的元素值。
     */
    get m32(): number;
    /**
     * 设置矩阵第 3 行第 2 列的值。
     * @param value 写入第 3 行第 2 列的新元素值。
     */
    set m32(value: number);
    /**
     * 获取矩阵第 3 行第 3 列的值。
     * @returns 第 3 行第 3 列的元素值。
     */
    get m33(): number;
    /**
     * 设置矩阵第 3 行第 3 列的值。
     * @param value 写入第 3 行第 3 列的新元素值。
     */
    set m33(value: number);
    /**
     * 获取矩阵第 3 行第 4 列的值。
     * @returns 第 3 行第 4 列的元素值。
     */
    get m34(): number;
    /**
     * 设置矩阵第 3 行第 4 列的值。
     * @param value 写入第 3 行第 4 列的新元素值。
     */
    set m34(value: number);
    /**
     * 获取矩阵第 4 行第 1 列的值。
     * @returns 第 4 行第 1 列的元素值。
     */
    get m41(): number;
    /**
     * 设置矩阵第 4 行第 1 列的值。
     * @param value 写入第 4 行第 1 列的新元素值。
     */
    set m41(value: number);
    /**
     * 获取矩阵第 4 行第 2 列的值。
     * @returns 第 4 行第 2 列的元素值。
     */
    get m42(): number;
    /**
     * 设置矩阵第 4 行第 2 列的值。
     * @param value 写入第 4 行第 2 列的新元素值。
     */
    set m42(value: number);
    /**
     * 获取矩阵第 4 行第 3 列的值。
     * @returns 第 4 行第 3 列的元素值。
     */
    get m43(): number;
    /**
     * 设置矩阵第 4 行第 3 列的值。
     * @param value 写入第 4 行第 3 列的新元素值。
     */
    set m43(value: number);
    /**
     * 获取矩阵第 4 行第 4 列的值。
     * @returns 第 4 行第 4 列的元素值。
     */
    get m44(): number;
    /**
     * 设置矩阵第 4 行第 4 列的值。
     * @param value 写入第 4 行第 4 列的新元素值。
     */
    set m44(value: number);
    /**
     * 获取 Matrix 的后向矢量。
     * @returns 由矩阵第三行前三个元素（m31、m32、m33）组成的后向基矢量。
     */
    get backward(): Vector3;
    /**
     * 设置 Matrix 的后向矢量。
     * @param value 新的后向矢量，其 x、y、z 分量分别写入矩阵第三行前三列。
     */
    set backward(value: Vector3);
    /**
     * 获取 Matrix 的向下矢量。
     * @returns 由矩阵第二行前三个元素取反（-m21、-m22、-m23）得到的向下基矢量。
     */
    get down(): Vector3;
    /**
     * 设置 Matrix 的向下矢量。
     * @param value 新的向下矢量，其 x、y、z 分量的相反数分别写入矩阵第二行前三列。
     */
    set down(value: Vector3);
    /**
     * 获取 Matrix 的向前矢量。
     * @returns 由矩阵第三行前三个元素取反（-m31、-m32、-m33）得到的向前基矢量。
     */
    get forward(): Vector3;
    /**
     * 设置 Matrix 的向前矢量。
     * @param value 新的向前矢量，其 x、y、z 分量的相反数分别写入矩阵第三行前三列。
     */
    set forward(value: Vector3);
    /**
     * 获取 Matrix 的向左矢量。
     * @returns 由矩阵第一行前三个元素取反（-m11、-m12、-m13）得到的向左基矢量。
     */
    get left(): Vector3;
    /**
     * 设置 Matrix 的向左矢量。
     * @param value 新的向左矢量，其 x、y、z 分量的相反数分别写入矩阵第一行前三列。
     */
    set left(value: Vector3);
    /**
     * 获取 Matrix 的向右矢量。
     * @returns 由矩阵第一行前三个元素（m11、m12、m13）组成的向右基矢量。
     */
    get right(): Vector3;
    /**
     * 设置 Matrix 的向右矢量。
     * @param value 新的向右矢量，其 x、y、z 分量分别写入矩阵第一行前三列。
     */
    set right(value: Vector3);
    /**
     * 获取 Matrix 的平移矢量。
     * @returns 由矩阵第四行前三个元素（m41、m42、m43）组成的平移矢量。
     */
    get translation(): Vector3;
    /**
     * 设置 Matrix 的平移矢量。
     * @param value 新的平移矢量，其 x、y、z 分量分别写入矩阵第四行前三列。
     */
    set translation(value: Vector3);
    /**
     * 获取 Matrix 的向上矢量。
     * @returns 由矩阵第二行前三个元素（m21、m22、m23）组成的向上基矢量。
     */
    get up(): Vector3;
    /**
     * 设置 Matrix 的向上矢量。
     * @param value 新的向上矢量，其 x、y、z 分量分别写入矩阵第二行前三列。
     */
    set up(value: Vector3);
    /**
     * 获取矩阵元素数组。
     * @returns 直接引用内部存储的行主序 `Float32Array`，修改其内容会同时改变矩阵本身。
     */
    get values(): Float32Array;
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
    constructor(m11: number, m12: number, m13: number, m14: number, m21: number, m22: number, m23: number, m24: number, m31: number, m32: number, m33: number, m34: number, m41: number, m42: number, m43: number, m44: number);
    /**
     * 结构化构造函数。
     * @returns 新建的空 Matrix 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): Matrix;
    /**
     * 初始化构造器重载并分发构造参数。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 按行主序依次迭代矩阵的 16 个元素。
     * @returns 依次产生各元素值的迭代器。
     */
    [Symbol.iterator](): IterableIterator<number>;
    /**
     * 将两个矩阵逐元素相加。
     * @param matrix1 第一个源矩阵。
     * @param matrix2 第二个源矩阵。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入两个矩阵对应元素之和。
     * @returns 未提供 `result` 时返回包含两个矩阵对应元素之和的新矩阵。
     */
    static add: WithResult<[matrix1: Matrix, matrix2: Matrix], Matrix>;
    /**
     * 创建一个朝向摄影机、绕指定对象位置旋转的公告板（billboard）矩阵。
     * @param objectPosition 公告板所围绕对象的位置，同时作为矩阵的平移部分。
     * @param cameraPosition 摄影机位置。
     * @param cameraUpVector 摄影机的向上矢量。
     * @param cameraForwardVector 可选的摄影机向前矢量；当对象与摄影机位置重合时用于确定朝向，可为 `null`。
     * @returns 新创建的公告板矩阵。
     */
    static createBillboard(objectPosition: Vector3, cameraPosition: Vector3, cameraUpVector: Vector3, cameraForwardVector: Vector3 | null): Matrix;
    /**
     * 创建一个朝向摄影机、绕指定对象位置旋转的公告板（billboard）矩阵，并写入现有矩阵。
     * @param objectPosition 公告板所围绕对象的位置，同时作为矩阵的平移部分。
     * @param cameraPosition 摄影机位置。
     * @param cameraUpVector 摄影机的向上矢量。
     * @param cameraForwardVector 可选的摄影机向前矢量；当对象与摄影机位置重合时用于确定朝向，可为 `null`。
     * @param result [OutAttribute] 用于接收结果的公告板矩阵。
     */
    static createBillboard(objectPosition: Vector3, cameraPosition: Vector3, cameraUpVector: Vector3, cameraForwardVector: Vector3 | null, result: Matrix): void;
    /**
     * 创建一个绕指定旋转轴旋转的受约束公告板（billboard）矩阵。
     * @param objectPosition 公告板所围绕对象的位置，同时作为矩阵的平移部分。
     * @param cameraPosition 摄影机位置。
     * @param rotateAxis 公告板的旋转轴。
     * @param cameraForwardVector 可选的摄影机向前矢量；当对象与摄影机位置重合时用于确定朝向，可为 `null`。
     * @param objectForwardVector 可选的对象向前矢量；当对象朝向与旋转轴平行时用于确定朝向，可为 `null`。
     * @returns 新创建的受约束公告板矩阵。
     */
    static createConstrainedBillboard(objectPosition: Vector3, cameraPosition: Vector3, rotateAxis: Vector3, cameraForwardVector: Vector3 | null, objectForwardVector: Vector3 | null): Matrix;
    /**
     * 创建一个绕指定旋转轴旋转的受约束公告板（billboard）矩阵，并写入现有矩阵。
     * @param objectPosition 公告板所围绕对象的位置，同时作为矩阵的平移部分。
     * @param cameraPosition 摄影机位置。
     * @param rotateAxis 公告板的旋转轴。
     * @param cameraForwardVector 可选的摄影机向前矢量；当对象与摄影机位置重合时用于确定朝向，可为 `null`。
     * @param objectForwardVector 可选的对象向前矢量；当对象朝向与旋转轴平行时用于确定朝向，可为 `null`。
     * @param result [OutAttribute] 用于接收结果的受约束公告板矩阵。
     */
    static createConstrainedBillboard(objectPosition: Vector3, cameraPosition: Vector3, rotateAxis: Vector3, cameraForwardVector: Vector3 | null, objectForwardVector: Vector3 | null, result: Matrix): void;
    /**
     * 新建一个绕任意矢量旋转的 Matrix。
     * @param axis 要围绕旋转的轴。
     * @param angle 绕矢量旋转的角度，以弧度计。
     * @returns 新建的旋转矩阵。
     */
    static createFromAxisAngle(axis: Vector3, angle: number): Matrix;
    /**
     * 新建一个绕任意矢量旋转的 Matrix。
     * @param axis 要围绕旋转的轴。
     * @param angle 绕矢量旋转的角度，以弧度计。
     * @param result [OutAttribute] 用于接收旋转矩阵的现有矩阵。
     */
    static createFromAxisAngle(axis: Vector3, angle: number, result: Matrix): void;
    /**
     * 从 Quaternion 创建一个旋转 Matrix。
     * @param quaternion 用于创建 Matrix 的 Quaternion。
     * @returns 新建的旋转矩阵。
     */
    static createFromQuaternion(quaternion: Quaternion): Matrix;
    /**
     * 从 Quaternion 创建一个旋转 Matrix。
     * @param quaternion 用于创建 Matrix 的 Quaternion。
     * @param result [OutAttribute] 用于接收旋转矩阵的现有矩阵。
     */
    static createFromQuaternion(quaternion: Quaternion, result: Matrix): void;
    /**
     * 用指定的偏转、俯仰和侧滚新建旋转矩阵。
     * @param yaw 绕 y 轴的旋转角度，以弧度计。
     * @param pitch 绕 x 轴的旋转角度，以弧度计。
     * @param roll 绕 z 轴的旋转角度，以弧度计。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
     * @returns 未提供 `result` 时返回新建的旋转矩阵。
     */
    static createFromYawPitchRoll: WithResult<[yaw: number, pitch: number, roll: number], Matrix>;
    /**
     * 创建视图矩阵。
     * @param cameraPosition 摄影机位置。
     * @param cameraTarget 摄影机指向的目标。
     * @param cameraUpVector 摄影机视点中的“上”方向。
     * @returns 新建的视图矩阵。
     */
    static createLookAt(cameraPosition: Vector3, cameraTarget: Vector3, cameraUpVector: Vector3): Matrix;
    /**
     * 创建视图矩阵。
     * @param cameraPosition 摄影机位置。
     * @param cameraTarget 摄影机指向的目标。
     * @param cameraUpVector 摄影机视点中的“上”方向。
     * @param result [OutAttribute] 用于接收视图矩阵的现有矩阵。
     */
    static createLookAt(cameraPosition: Vector3, cameraTarget: Vector3, cameraUpVector: Vector3, result: Matrix): void;
    /**
     * 按选项构造正交投影矩阵，可用选项指定手性、深度区间和逆 Z。
     * @param options 正交投影选项，包含宽、高、近远裁剪面及投影约定。
     * @returns 新建的正交投影矩阵。
     */
    static createOrthographic(options: OrthographicOptions): Matrix;
    /**
     * 按宽度、高度和近远裁剪面构造传统右手正交投影矩阵。
     * @param width 视体宽度。
     * @param height 视体高度。
     * @param zNearPlane 近裁剪面距离。
     * @param zFarPlane 远裁剪面距离。
     * @returns 新建的正交投影矩阵。
     */
    static createOrthographic(width: number, height: number, zNearPlane: number, zFarPlane: number): Matrix;
    /**
     * 将传统右手正交投影写入现有矩阵。
     * @param width 视体宽度。
     * @param height 视体高度。
     * @param zNearPlane 近裁剪面距离。
     * @param zFarPlane 远裁剪面距离。
     * @param result [OutAttribute] 用于接收投影矩阵的现有矩阵。
     */
    static createOrthographic(width: number, height: number, zNearPlane: number, zFarPlane: number, result: Matrix): void;
    /**
     * 由视体边界及投影约定构造偏心正交投影矩阵。
     * @param options 偏心正交投影选项，包含左、右、下、上边界、近远裁剪面及投影约定。
     * @returns 新建的偏心正交投影矩阵。
     */
    static createOrthographicOffCenter(options: OffCenterOptions): Matrix;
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
    static createOrthographicOffCenter(left: number, right: number, bottom: number, top: number, zNearPlane: number, zFarPlane: number): Matrix;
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
    static createOrthographicOffCenter(left: number, right: number, bottom: number, top: number, zNearPlane: number, zFarPlane: number, result: Matrix): void;
    /**
     * 从垂直视场角、宽高比及投影约定构造透视矩阵，`far` 可取 `Infinity`。
     * @param options 透视投影选项，包含视场角、宽高比、近远裁剪面及投影约定。
     * @returns 新建的透视投影矩阵。
     */
    static createPerspective(options: PerspectiveOptions): Matrix;
    /**
     * 按近裁剪面宽高构造传统右手透视投影矩阵。
     * @param width 近裁剪面宽度。
     * @param height 近裁剪面高度。
     * @param nearPlaneDistance 近裁剪面距离。
     * @param farPlaneDistance 远裁剪面距离。
     * @returns 新建的透视投影矩阵。
     */
    static createPerspective(width: number, height: number, nearPlaneDistance: number, farPlaneDistance: number): Matrix;
    /**
     * 按近裁剪面宽高构造透视投影并写入现有矩阵。
     * @param width 近裁剪面宽度。
     * @param height 近裁剪面高度。
     * @param nearPlaneDistance 近裁剪面距离。
     * @param farPlaneDistance 远裁剪面距离。
     * @param result [OutAttribute] 用于接收投影矩阵的现有矩阵。
     */
    static createPerspective(width: number, height: number, nearPlaneDistance: number, farPlaneDistance: number, result: Matrix): void;
    /**
     * 按垂直视场角构造左手透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离，可为 `Infinity`。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
     */
    static createPerspectiveLH(fieldOfView: number, aspectRatio: number, near: number, far: number, out?: Matrix): Matrix;
    /**
     * 按垂直视场角构造右手透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离，可为 `Infinity`。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
     */
    static createPerspectiveRH(fieldOfView: number, aspectRatio: number, near: number, far: number, out?: Matrix): Matrix;
    /**
     * 构造右手逆 Z 透视投影矩阵，近裁剪面映射到 1，远裁剪面映射到 0。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离，可为 `Infinity`。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
     */
    static createPerspectiveReverseZ(fieldOfView: number, aspectRatio: number, near: number, far: number, out?: Matrix): Matrix;
    /**
     * 构造右手无限远透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
     */
    static createPerspectiveInfinite(fieldOfView: number, aspectRatio: number, near: number, out?: Matrix): Matrix;
    /**
     * 构造右手无限远逆 Z 透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param near 近裁剪面距离。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
     */
    static createPerspectiveInfiniteReverseZ(fieldOfView: number, aspectRatio: number, near: number, out?: Matrix): Matrix;
    /**
     * 构造左手正交投影矩阵。
     * @param width 视体宽度。
     * @param height 视体高度。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的正交投影矩阵，或写入结果后的 `out`。
     */
    static createOrthographicLH(width: number, height: number, near: number, far: number, out?: Matrix): Matrix;
    /**
     * 构造右手正交投影矩阵。
     * @param width 视体宽度。
     * @param height 视体高度。
     * @param near 近裁剪面距离。
     * @param far 远裁剪面距离。
     * @param out 可选的输出矩阵；提供时写入该矩阵。
     * @returns 新建的正交投影矩阵，或写入结果后的 `out`。
     */
    static createOrthographicRH(width: number, height: number, near: number, far: number, out?: Matrix): Matrix;
    /**
     * 由垂直视场角、宽高比及近远裁剪面构造右手透视投影矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param nearPlaneDistance 近裁剪面距离。
     * @param farPlaneDistance 远裁剪面距离。
     * @returns 新建的透视投影矩阵。
     */
    static createPerspectiveFieldOfView(fieldOfView: number, aspectRatio: number, nearPlaneDistance: number, farPlaneDistance: number): Matrix;
    /**
     * 将按视场角构造的右手透视投影写入现有矩阵。
     * @param fieldOfView 垂直视场角，以弧度计。
     * @param aspectRatio 视口宽高比（宽度除以高度）。
     * @param nearPlaneDistance 近裁剪面距离。
     * @param farPlaneDistance 远裁剪面距离。
     * @param result [OutAttribute] 用于接收投影矩阵的现有矩阵。
     */
    static createPerspectiveFieldOfView(fieldOfView: number, aspectRatio: number, nearPlaneDistance: number, farPlaneDistance: number, result: Matrix): void;
    /**
     * 由近裁剪面边界及投影约定构造偏心透视投影矩阵。
     * @param options 偏心透视投影选项，包含左、右、下、上边界、近远裁剪面及投影约定。
     * @returns 新建的偏心透视投影矩阵。
     */
    static createPerspectiveOffCenter(options: OffCenterOptions): Matrix;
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
    static createPerspectiveOffCenter(left: number, right: number, bottom: number, top: number, nearPlaneDistance: number, farPlaneDistance: number): Matrix;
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
    static createPerspectiveOffCenter(left: number, right: number, bottom: number, top: number, nearPlaneDistance: number, farPlaneDistance: number, result: Matrix): void;
    /**
     * 以视空间平面替换近裁剪面，构造斜投影矩阵，保留 `normal·point + d ≥ 0` 的一侧。
     * @param projection 原投影矩阵。
     * @param plane 视空间中的裁剪平面。
     * @param options 可选的投影约定选项，深度范围与逆 Z 必须与原矩阵一致。
     * @returns 新建的斜投影矩阵（不修改 `projection`）。
     */
    static createObliqueProjection(projection: Matrix, plane: Plane, options?: ProjectionOptions): Matrix;
    /**
     * 为投影矩阵添加 NDC 抖动；正方向为右、上，若给出视口宽高，则抖动量按像素计且 Y 轴向下。
     * @param projection 原投影矩阵。
     * @param dx 水平方向抖动量。
     * @param dy 垂直方向抖动量。
     * @param width 可选的视口宽度（像素）；提供时 `dx` 按像素计。
     * @param height 可选的视口高度（像素）；提供时 `dy` 按像素计。
     * @returns 添加抖动后的新投影矩阵（不修改 `projection`）。
     */
    static createJitteredProjection(projection: Matrix, dx: number, dy: number, width?: number, height?: number): Matrix;
    /**
     * 创建一个关于指定 Plane 的反射矩阵。
     * @param value 作为反射平面的 Plane。
     * @returns 新建的反射矩阵。
     */
    static createReflection(value: Plane): Matrix;
    /**
     * 创建关于指定 Plane 的反射矩阵并写入现有矩阵。
     * @param value 作为反射平面的 Plane。
     * @param result [OutAttribute] 用于接收反射矩阵的现有矩阵。
     */
    static createReflection(value: Plane, result: Matrix): void;
    /**
     * 创建绕 x 轴旋转的矩阵。
     * @param radians 绕 x 轴旋转的角度，以弧度计；可使用 `ToRadians` 将角度转换为弧度。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
     * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入该矩阵。
     */
    static createRotationX: WithResult<[radians: number], Matrix>;
    /**
     * 创建绕 y 轴旋转的矩阵。
     * @param radians 绕 y 轴旋转的角度，以弧度计；可使用 `ToRadians` 将角度转换为弧度。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
     * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入该矩阵。
     */
    static createRotationY: WithResult<[radians: number], Matrix>;
    /**
     * 创建绕 z 轴旋转的矩阵。
     * @param radians 绕 z 轴旋转的角度，以弧度计；可使用 `ToRadians` 将角度转换为弧度。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
     * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入该矩阵。
     */
    static createRotationZ: WithResult<[radians: number], Matrix>;
    /**
     * 创建一个缩放 Matrix。
     * @param scale 缩放程度。
     * @returns 缩放矩阵。
     */
    static createScale(scale: number): Matrix;
    /**
     * 创建一个缩放 Matrix。
     * @param scale 缩放值。
     * @param result [OutAttribute] 创建的缩放 Matrix。
     */
    static createScale(scale: number, result: Matrix): void;
    /**
     * 创建一个缩放 Matrix。
     * @param xScale x 轴上的缩放值。
     * @param yScale y 轴上的缩放值。
     * @param zScale z 轴上的缩放值。
     * @returns 缩放矩阵。
     */
    static createScale(xScale: number, yScale: number, zScale: number): Matrix;
    /**
     * 创建一个缩放 Matrix。
     * @param xScale x 轴上的缩放值。
     * @param yScale y 轴上的缩放值。
     * @param zScale z 轴上的缩放值。
     * @param result [OutAttribute] 创建的缩放 Matrix。
     */
    static createScale(xScale: number, yScale: number, zScale: number, result: Matrix): void;
    /**
     * 创建一个缩放 Matrix。
     * @param scales x、y 和 z 轴上的缩放程度。
     * @returns 缩放矩阵。
     */
    static createScale(scales: Vector3): Matrix;
    /**
     * 创建一个缩放 Matrix。
     * @param scales x、y 和 z 轴上的缩放程度。
     * @param result [OutAttribute] 创建的缩放 Matrix。
     */
    static createScale(scales: Vector3, result: Matrix): void;
    /**
     * 创建一个将几何体展平为指定 Plane 的 Matrix（就像从指定的光源投射阴影）。
     * @param lightDirection 指定投影灯光方向的 Vector3。
     * @param plane 新矩阵为投射阴影而将几何体展平到的 Plane。
     * @returns 可以用于从指定方向将几何图形平展到指定三维平面上的新矩阵。
     */
    static createShadow(lightDirection: Vector3, plane: Plane): Matrix;
    /**
     * 填充一个将几何体展平为指定 Plane 的 Matrix（就像从指定的光源投射阴影）。
     * @param lightDirection 指定投影灯光方向的 Vector3。
     * @param plane 新矩阵为投射阴影而将几何体展平到的 Plane。
     * @param result [OutAttribute] 可从指定方向将几何体展平到指定平面的 Matrix。
     */
    static createShadow(lightDirection: Vector3, plane: Plane, result: Matrix): void;
    /**
     * 创建一个平移 Matrix。
     * @param xPosition x 轴上的平移值。
     * @param yPosition y 轴上的平移值。
     * @param zPosition z 轴上的平移值。
     * @returns 平移矩阵。
     */
    static createTranslation(xPosition: number, yPosition: number, zPosition: number): Matrix;
    /**
     * 创建一个平移 Matrix。
     * @param xPosition x 轴上的平移值。
     * @param yPosition y 轴上的平移值。
     * @param zPosition z 轴上的平移值。
     * @param result [OutAttribute] 创建的平移 Matrix。
     */
    static createTranslation(xPosition: number, yPosition: number, zPosition: number, result: Matrix): void;
    /**
     * 创建一个平移 Matrix。
     * @param position x、y 和 z 轴上的平移程度。
     * @returns 平移矩阵。
     */
    static createTranslation(position: Vector3): Matrix;
    /**
     * 创建一个平移 Matrix。
     * @param position x、y 和 z 轴上的平移程度。
     * @param result [OutAttribute] 创建的平移 Matrix。
     */
    static createTranslation(position: Vector3, result: Matrix): void;
    /**
     * 用指定的位置、前方和上方方向创建世界矩阵。
     * @param position 对象位置。该值被用于平移操作。
     * @param forward 对象的前方方向。
     * @param up 对象的上方向；通常是 [0, 1, 0]。
     * @returns 新建的世界矩阵。
     */
    static createWorld(position: Vector3, forward: Vector3, up: Vector3): Matrix;
    /**
     * 用指定的位置、前方和上方方向创建世界矩阵，并写入现有矩阵。
     * @param position 对象位置。该值被用于平移操作。
     * @param forward 对象的前方方向。
     * @param up 对象的上方向；通常是 [0, 1, 0]。
     * @param result [OutAttribute] 用于接收世界矩阵的现有矩阵。
     */
    static createWorld(position: Vector3, forward: Vector3, up: Vector3, result: Matrix): void;
    /**
     * 将矩阵与标量或另一个矩阵逐元素相除。
     * @param matrix1 被除矩阵。
     * @param divider 标量除数，用于 `[Matrix, number]` 重载。
     * @param matrix2 矩阵除数，逐元素相除，用于 `[Matrix, Matrix]` 重载。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入相除结果。
     * @returns 未提供 `result` 时返回相除后的新矩阵。
     */
    static divide: WithResult<[matrix1: Matrix, divider: number], Matrix> & WithResult<[matrix1: Matrix, matrix2: Matrix], Matrix>;
    /**
     * 判断矩阵是否奇异或含非有限分量。按各行长度缩放阈值，仿射矩阵不计平移。
     * @param input 要检测的矩阵。
     * @param epsilon 相对行列式容差，默认为 `1e-7`；设为 0 可只排除零行列式及非有限输入。
     * @returns 矩阵奇异或含非有限分量时返回 `true`，否则返回 `false`。
     * @throws RangeError 当 `epsilon` 不是非负有限数时抛出。
     */
    static isSingular(input: Matrix, epsilon?: number): boolean;
    /**
     * 按与 `isSingular` 相同的相对容差判断可逆性。
     * @param input 要检测的矩阵。
     * @param epsilon 相对行列式容差，默认为 `1e-7`。
     * @returns 矩阵可逆（非奇异且元素有限）时返回 `true`，否则返回 `false`。
     */
    static isInvertible(input: Matrix, epsilon?: number): boolean;
    /**
     * 安全求逆。输入与输出可相同；矩阵奇异或逆超出 Float32 范围时不改写输出。
     * @param input 要求逆的矩阵。
     * @param out 用于接收逆矩阵的输出矩阵；成功时被写入。
     * @param epsilon 相对行列式容差，默认为 `1e-7`。
     * @returns 求逆成功并写入 `out` 时返回 `true`；失败时返回 `false` 且保持 `out` 不变。
     */
    static tryInvert(input: Matrix, out: Matrix, epsilon?: number): boolean;
    /**
     * 判断当前矩阵是否奇异或含非有限分量。
     * @param epsilon 相对行列式容差，默认为 `1e-7`。
     * @returns 当前矩阵奇异或含非有限分量时返回 `true`，否则返回 `false`。
     */
    isSingular(epsilon?: number): boolean;
    /**
     * 判断当前矩阵是否可逆。
     * @param epsilon 相对行列式容差，默认为 `1e-7`。
     * @returns 当前矩阵可逆时返回 `true`，否则返回 `false`。
     */
    isInvertible(epsilon?: number): boolean;
    /**
     * 将当前矩阵的逆写入 `out`，失败时保持 `out` 不变。
     * @param out 用于接收逆矩阵的输出矩阵；成功时被写入。
     * @param epsilon 相对行列式容差，默认为 `1e-7`。
     * @returns 求逆成功并写入 `out` 时返回 `true`；失败时返回 `false` 且保持 `out` 不变。
     */
    tryInvert(out: Matrix, epsilon?: number): boolean;
    /**
     * 返回仿射矩阵线性部分的逆转置。法线应以行向量右乘该矩阵并重新归一化。
     * @param input 可逆的有限仿射矩阵。
     * @returns 输入矩阵线性部分逆转置得到的 3×3 矩阵。
     * @throws RangeError 输入不是可逆的有限仿射变换。
     */
    static createNormalMatrix(input: Matrix): Matrix3x3;
    /**
     * 对含缩放或剪切的可逆仿射矩阵求逆；可原地写入。
     * @param input 要求逆的可逆仿射矩阵。
     * @param out 可选的输出矩阵，可与 `input` 为同一实例；省略时新建矩阵。
     * @returns 逆矩阵（即 `out` 或新建的矩阵）。
     * @throws RangeError 当 `input` 不是可逆的有限仿射矩阵时抛出。
     */
    static invertAffine(input: Matrix, out?: Matrix): Matrix;
    /**
     * 借助正交基的转置求刚体变换的逆，不接受缩放、剪切或投影。
     * @param input 要求逆的刚体变换矩阵（仿射且线性部分正交）。
     * @param out 可选的输出矩阵，可与 `input` 为同一实例；省略时新建矩阵。
     * @returns 逆矩阵（即 `out` 或新建的矩阵）。
     * @throws RangeError 当 `input` 不是正交的仿射矩阵时抛出。
     */
    static invertRigid(input: Matrix, out?: Matrix): Matrix;
    /**
     * 计算矩阵的逆矩阵。
     * @param matrix 源矩阵。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入逆矩阵，可与 `matrix` 为同一实例。
     * @returns 未提供 `result` 时返回新建的逆矩阵。
     */
    static invert: WithResult<[matrix: Matrix], Matrix>;
    /**
     * 在两个矩阵的对应值之间执行线性插值。
     * @param matrix1 起始矩阵。
     * @param matrix2 目标矩阵。
     * @param amount 插值系数，0 对应 `matrix1`，1 对应 `matrix2`。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入插值结果。
     * @returns 未提供 `result` 时返回新建的插值结果矩阵。
     */
    static lerp: WithResult<[matrix1: Matrix, matrix2: Matrix, amount: number], Matrix>;
    /**
     * 将矩阵与标量或另一个矩阵相乘。
     * @param matrix1 被乘矩阵。
     * @param scaleFactor 标量缩放因子，用于 `[Matrix, number]` 重载。
     * @param matrix2 右乘矩阵，用于 `[Matrix, Matrix]` 重载。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入相乘结果。
     * @returns 未提供 `result` 时返回缩放或矩阵相乘后的新矩阵。
     */
    static multiply: WithResult<[matrix1: Matrix, scaleFactor: number], Matrix> & WithResult<[matrix1: Matrix, matrix2: Matrix], Matrix>;
    /**
     * 将矩阵的每个元素取反。
     * @param matrix 源矩阵。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入取反结果。
     * @returns 未提供 `result` 时返回新建的取反矩阵。
     */
    static negate: WithResult<[matrix: Matrix], Matrix>;
    /**
     * 将两个矩阵逐元素相减。
     * @param matrix1 被减矩阵。
     * @param matrix2 减数矩阵。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入差值。
     * @returns 未提供 `result` 时返回新建的差值矩阵。
     */
    static subtract: WithResult<[matrix1: Matrix, matrix2: Matrix], Matrix>;
    /**
     * 通过应用 Quaternion 旋转变换 Matrix。
     * @param value 要变换的 Matrix。
     * @param rotation 要应用的旋转,表达为 Quaternion。
     * @returns 变换后的矩阵。
     */
    static transform(value: Matrix, rotation: Quaternion): Matrix;
    /**
     * 通过应用 Quaternion 旋转变换 Matrix。
     * @param value 要变换的 Matrix。
     * @param rotation 要应用的旋转,表达为 Quaternion。
     * @param result [OutAttribute] 使用变换结果进行填充的现有 Matrix。
     */
    static transform(value: Matrix, rotation: Quaternion, result: Matrix): void;
    /**
     * 转置矩阵的行和列。
     * @param matrix 源矩阵。
     * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入转置结果，可与 `matrix` 为同一实例。
     * @returns 未提供 `result` 时返回新建的转置矩阵。
     */
    static transpose: WithResult<[matrix: Matrix], Matrix>;
    /**
     * 对矩阵的单个元素求反。
     * @param matrix 源矩阵。
     * @returns 求反后的矩阵。
     */
    static ["-"](matrix: Matrix): Matrix;
    /**
     * 将当前 Matrix 与另一个 Matrix 相加。
     * @param other 要添加到当前 Matrix 的 Matrix。
     * @returns 包含两个矩阵总和的矩阵。
     */
    ["+"](other: Matrix): Matrix;
    /**
     * 将当前 Matrix 与另一个 Matrix 相减。
     * @param other 要从当前 Matrix 中减去的 Matrix。
     * @returns 包含两个矩阵差值的矩阵。
     */
    ["-"](other: Matrix): Matrix;
    /**
     * 将当前 Matrix 与另一个 Matrix 相乘。
     * @param other 要与当前 Matrix 相乘的 Matrix。
     * @returns 两个矩阵的乘积。
     */
    ["*"](other: Matrix): Matrix;
    /**
     * 将当前 Matrix 与另一个 Matrix 相除。
     * @param other 要被当前 Matrix 除的 Matrix。
     * @returns 两个矩阵的商。
     */
    ["/"](other: Matrix): Matrix;
    /**
     * 确定指定的 Matrix 是否等于当前 Matrix。
     * @param other 用于与当前 Matrix 比较的 Matrix。
     * @returns 是否相等。
     */
    ["=="](other: Matrix): boolean;
    /**
     * 确定指定的 Matrix 是否不等于当前 Matrix。
     * @param other 用于与当前 Matrix 比较的 Matrix。
     * @returns 是否不相等。
     */
    ["!="](other: Matrix): boolean;
    /**
     * 从 3D 缩放/旋转/平移 (SRT) Matrix 中提取标量、平移和旋转组件。
     * @param scale [OutAttribute] 转换矩阵的标量组件，表达为 Vector3。
     * @param rotation [OutAttribute] 转换矩阵的旋转组件，表达为 Quaternion。
     * @param translation [OutAttribute] 转换矩阵的平移组件，表达为 Vector3。
     * @returns 是否可以被分解。
     */
    decompose(scale: Vector3, rotation: Quaternion, translation: Vector3): boolean;
    /**
     * 安全分解当前矩阵，失败时保持输出不变。
     * @param scale [OutAttribute] 用于接收缩放组件的矢量。
     * @param rotation [OutAttribute] 用于接收旋转组件的四元数。
     * @param translation [OutAttribute] 用于接收平移组件的矢量。
     * @returns 分解成功时返回 `true`，失败时返回 `false` 且不改写输出。
     */
    tryDecompose(scale: Vector3, rotation: Quaternion, translation: Vector3): boolean;
    /**
     * 按行向量约定分解 S·R·T。缩放符号并不唯一，若有镜像，将负号归于 X 轴。
     * 含剪切、透视、非有限值或退化轴时返回 `false`，不改写输出。
     * @param input 要分解的 SRT 矩阵。
     * @param scale [OutAttribute] 用于接收缩放组件的矢量。
     * @param rotation [OutAttribute] 用于接收旋转组件的四元数。
     * @param translation [OutAttribute] 用于接收平移组件的矢量。
     * @returns 分解成功时返回 `true`，失败时返回 `false` 且不改写输出。
     */
    static tryDecompose(input: Matrix, scale: Vector3, rotation: Quaternion, translation: Vector3): boolean;
    /**
     * 计算当前矩阵的行列式。
     * @returns 矩阵的行列式。
     */
    determinant(): number;
    /**
     * 确定指定对象是否等于当前 Matrix。
     * @param other 用于与当前 Matrix 比较的对象。
     * @returns 当 `other` 为 Matrix 且全部元素严格相等时返回 `true`，否则返回 `false`。
     */
    equals(other: Matrix): boolean;
    /**
     * 返回当前矩阵的字符串表示（JSON 文本）。
     * @returns 当前矩阵的 JSON 字符串。
     */
    toString(): string;
    /**
     * 返回当前 Matrix 的 JSON 表示形式。
     * @returns 当前 Matrix 的 JSON 表示形式。
     */
    toJSON(): object;
}
export default Matrix;
