import { Matrix } from "./matrix.js";
import { Quaternion } from "./quaternion.js";
import { Matrix3x2, Matrix3x3 } from "./small-matrices.js";
import { Vector2 } from "./vector2.js";
import { Vector3 } from "./vector3.js";
/** 二维 TRS，旋转使用弧度。行向量按缩放、旋转、平移的顺序变换。 */
export declare class Transform2D {
    /** 本地空间原点在父空间中的平移分量。 */
    position: Vector2;
    /** 绕 Z 轴的旋转角，单位为弧度。 */
    rotation: number;
    /** 沿本地 X、Y 轴的缩放系数。 */
    scale: Vector2;
    /**
     * 从平移、旋转和缩放构造；复制向量，默认是单位变换。
     * @param position 平移分量，默认是 `Vector2.zero`。
     * @param rotation 绕 Z 轴的旋转角（弧度），默认是 0。
     * @param scale 沿 X、Y 轴的缩放系数，默认是 `Vector2.one`。
     */
    constructor(position?: Vector2, rotation?: number, scale?: Vector2);
    /**
     * 返回新的单位变换。
     * @returns 平移为零、旋转为零、缩放为一的新实例。
     */
    static get identity(): Transform2D;
    /**
     * 平移分量，与 `position` 指向同一向量。
     * @returns 当前的平移向量引用。
     */
    get translation(): Vector2;
    /**
     * 设置平移分量，直接替换 `position` 的引用。
     * @param value 新的平移向量。
     */
    set translation(value: Vector2);
    /**
     * 使局部 +X 从 `position` 朝向 `target`；两点重合时不旋转。
     * @param position 变换所在的位置。
     * @param target 要朝向的目标点。
     * @returns 局部 +X 轴指向 `target` 的新二维变换。
     */
    static lookAt(position: Vector2, target: Vector2): Transform2D;
    /**
     * 生成二维仿射矩阵；需要四维齐次矩阵时再调用其 `toMatrix()`。
     * @returns 由当前缩放、旋转和平移组成的 `Matrix3x2`。
     */
    toMatrix(): Matrix3x2;
    /**
     * 从二维仿射矩阵还原 TRS。反射符号归于 X；剪切、奇异、非有限或非二维矩阵抛出 RangeError。
     * 正交性按单精度矩阵的舍入误差判断。
     * @param matrix 要分解的二维仿射矩阵或 `Matrix`；传入 `Matrix` 时要求其余分量构成二维仿射变换。
     * @returns 还原出的 TRS 变换。
     */
    static fromMatrix(matrix: Matrix3x2 | Matrix): Transform2D;
    /**
     * 先应用 `a` 再应用 `b`，保留剪切及零缩放。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 两个变换组合后的二维仿射矩阵。
     */
    static combineMatrix(a: Transform2D, b: Transform2D): Matrix3x2;
    /**
     * 先应用当前变换再应用 `next`，返回完整矩阵。
     * @param next 后应用的变换。
     * @returns 当前变换与 `next` 组合后的二维仿射矩阵。
     */
    combineMatrix(next: Transform2D): Matrix3x2;
    /**
     * 先应用 `a` 再应用 `b`。结果带剪切或奇异时抛出 `RangeError`，请改用 `combineMatrix`。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 组合结果的可分解 TRS 变换。
     */
    static combine(a: Transform2D, b: Transform2D): Transform2D;
    /**
     * 先应用当前变换再应用 `next`，结果必须能分解为 TRS。
     * @param next 后应用的变换。
     * @returns 组合结果的可分解 TRS 变换。
     */
    combine(next: Transform2D): Transform2D;
    /**
     * 返回完整逆矩阵，保留剪切；不可逆时抛出 `RangeError`。
     * @returns 当前变换矩阵的逆矩阵。
     */
    inverseMatrix(): Matrix3x2;
    /**
     * 求逆变换。逆矩阵含剪切时抛出 `RangeError`，请改用 `inverseMatrix`。
     * @returns 当前变换的逆变换。
     */
    inverse(): Transform2D;
    /**
     * 求可分解为 TRS 的逆变换。
     * @param value 要求逆的变换。
     * @returns `value` 的逆变换。
     */
    static inverse(value: Transform2D): Transform2D;
    /**
     * 变换位移向量，仅应用缩放和旋转。
     * @param value 要变换的位移向量。
     * @returns 变换后的新向量。
     */
    transformVector(value: Vector2): Vector2;
    /**
     * 将局部点转换到父空间。
     * @param point 局部空间中的点。
     * @returns 父空间中的点。
     */
    transformPoint(point: Vector2): Vector2;
    /**
     * 按相反顺序撤销平移、旋转和缩放，不要求逆矩阵可分解为 TRS。
     * @param point 父空间中的点。
     * @returns 局部空间中的点；任一分量缩放为零时抛出 `RangeError`。
     */
    inverseTransformPoint(point: Vector2): Vector2;
    /**
     * 平移与缩放线性插值，角度沿最短路径插值。
     * @param a 起点变换。
     * @param b 终点变换。
     * @param amount 插值权重，通常位于 [0,1]。
     * @returns 插值得到的新变换。
     */
    static interpolate(a: Transform2D, b: Transform2D, amount: number): Transform2D;
}
/** 三维 TRS，局部前向为 -Z。行向量按缩放、单位四元数旋转、平移的顺序变换。 */
export declare class Transform3D {
    /** 本地空间原点在父空间中的平移分量。 */
    position: Vector3;
    /** 旋转四元数，构造时自动归一化；直接修改时应保持单位长度。 */
    rotation: Quaternion;
    /** 沿本地 X、Y、Z 轴的缩放系数。 */
    scale: Vector3;
    /**
     * 从平移、旋转和缩放构造；复制各分量，默认是单位变换。
     * @param position 平移分量，默认是 `Vector3.zero`。
     * @param rotation 旋转四元数，构造时会归一化，默认是 `Quaternion.identity`；必须有限且非零。
     * @param scale 沿 X、Y、Z 轴的缩放系数，默认是 `Vector3.one`。
     */
    constructor(position?: Vector3, rotation?: Quaternion, scale?: Vector3);
    /**
     * 返回新的单位变换。
     * @returns 平移为零、旋转为单位四元数、缩放为一的新实例。
     */
    static get identity(): Transform3D;
    /**
     * 平移分量，与 `position` 指向同一向量。
     * @returns 当前的平移向量引用。
     */
    get translation(): Vector3;
    /**
     * 设置平移分量，直接替换 `position` 的引用。
     * @param value 新的平移向量。
     */
    set translation(value: Vector3);
    /**
     * 返回从 `position` 朝向 `target` 的物体变换，不是相机视图矩阵。
     * @param position 物体所在的位置。
     * @param target 要朝向的目标点。
     * @param up 参考上方向，默认是 `Vector3.up`。
     * @returns 局部 -Z 轴指向 `target` 的新三维变换。
     */
    static lookAt(position: Vector3, target: Vector3, up?: Vector3): Transform3D;
    /**
     * 生成 S * R * T 矩阵。
     * @returns 由当前缩放、旋转和平移组成的四维齐次矩阵。
     */
    toMatrix(): Matrix;
    /**
     * 还原 TRS；剪切、奇异、非有限或非仿射矩阵抛出 `RangeError`。
     * @param matrix 要分解的四维仿射矩阵。
     * @returns 还原出的 TRS 变换。
     */
    static fromMatrix(matrix: Matrix): Transform3D;
    /**
     * 先应用 `a` 再应用 `b`，保留剪切及零缩放。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 两个变换组合后的完整矩阵。
     */
    static combineMatrix(a: Transform3D, b: Transform3D): Matrix;
    /**
     * 先应用当前变换再应用 `next`，返回完整矩阵。
     * @param next 后应用的变换。
     * @returns 当前变换与 `next` 组合后的完整矩阵。
     */
    combineMatrix(next: Transform3D): Matrix;
    /**
     * 先应用 `a` 再应用 `b`。结果带剪切或奇异时抛出 `RangeError`，请改用 `combineMatrix`。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 组合结果的可分解 TRS 变换。
     */
    static combine(a: Transform3D, b: Transform3D): Transform3D;
    /**
     * 先应用当前变换再应用 `next`，结果必须能分解为 TRS。
     * @param next 后应用的变换。
     * @returns 组合结果的可分解 TRS 变换。
     */
    combine(next: Transform3D): Transform3D;
    /**
     * 返回完整逆矩阵，保留剪切；不可逆时抛出 `RangeError`。
     * @returns 当前变换矩阵的逆矩阵。
     */
    inverseMatrix(): Matrix;
    /**
     * 求逆变换。逆矩阵含剪切时抛出 `RangeError`，请改用 `inverseMatrix`。
     * @returns 当前变换的逆变换。
     */
    inverse(): Transform3D;
    /**
     * 求可分解为 TRS 的逆变换。
     * @param value 要求逆的变换。
     * @returns `value` 的逆变换。
     */
    static inverse(value: Transform3D): Transform3D;
    /**
     * 变换位移向量，仅应用缩放和旋转。
     * @param value 要变换的位移向量。
     * @returns 变换后的新向量。
     */
    transformVector(value: Vector3): Vector3;
    /**
     * 将局部点转换到父空间。
     * @param point 局部空间中的点。
     * @returns 父空间中的点。
     */
    transformPoint(point: Vector3): Vector3;
    /**
     * 按相反顺序撤销平移、旋转和缩放，不要求逆矩阵可分解为 TRS。
     * @param point 父空间中的点。
     * @returns 局部空间中的点；任一分量缩放为零时抛出 `RangeError`。
     */
    inverseTransformPoint(point: Vector3): Vector3;
    /**
     * 平移与缩放线性插值，旋转采用四元数球面插值。
     * @param a 起点变换。
     * @param b 终点变换。
     * @param amount 插值权重，通常位于 [0,1]。
     * @returns 插值得到的新变换。
     */
    static interpolate(a: Transform3D, b: Transform3D, amount: number): Transform3D;
}
/** 三维基向量，按行保存局部 +X、+Y、+Z 在父空间中的方向，可包含缩放和剪切。 */
export declare class Basis {
    /** 局部 +X 轴在父空间中的方向向量。 */
    right: Vector3;
    /** 局部 +Y 轴在父空间中的方向向量。 */
    up: Vector3;
    /** 局部 +Z 轴在父空间中的方向向量。 */
    backward: Vector3;
    /**
     * 复制右、上、后向量；默认是单位基。
     * @param right 局部 +X 轴方向，默认是 `Vector3.right`。
     * @param up 局部 +Y 轴方向，默认是 `Vector3.up`。
     * @param backward 局部 +Z 轴方向，默认是 `Vector3.backward`。
     */
    constructor(right?: Vector3, up?: Vector3, backward?: Vector3);
    /**
     * 返回新的单位基。
     * @returns 由标准右、上、后向量组成的新基。
     */
    static get identity(): Basis;
    /**
     * 局部 -Z 轴；读取时返回副本。
     * @returns `backward` 取反后的新向量。
     */
    get forward(): Vector3;
    /**
     * 设置局部 -Z 轴方向，并将相反向量写入 `backward`。
     * @param value 新的前向向量。
     */
    set forward(value: Vector3);
    /**
     * 从前向和参考上向量构造正交单位基。
     * @param forward 前向方向向量。
     * @param up 参考上方向，默认是 `Vector3.up`。
     * @returns 右手正交单位基。
     */
    static lookAt(forward: Vector3, up?: Vector3): Basis;
    /**
     * 从单位四元数创建旋转基。
     * @param rotation 单位四元数。
     * @returns 由该旋转得到的基。
     */
    static fromQuaternion(rotation: Quaternion): Basis;
    /**
     * 保留矩阵的三行线性分量，不包含平移。
     * @param m 三维线性矩阵或四维仿射矩阵；只读取左上角 3×3 线性部分。
     * @returns 对应的基。
     */
    static fromMatrix(m: Matrix | Matrix3x3): Basis;
    /**
     * 按行写入三维线性矩阵。
     * @returns 以 `right`、`up`、`backward` 为三行的 `Matrix3x3`。
     */
    toMatrix3x3(): Matrix3x3;
    /**
     * 返回不带平移的四维齐次矩阵。
     * @returns 平移为零的四维齐次矩阵。
     */
    toMatrix(): Matrix;
    /**
     * 提取 TRS 的旋转，不能分解时抛出 `RangeError`。
     * @returns 从基矩阵提取的旋转四元数。
     */
    toQuaternion(): Quaternion;
    /**
     * 按前向和上向量重新构建右手正交单位基。
     * @returns 去除缩放与剪切后的正交单位基。
     */
    orthonormalized(): Basis;
    /**
     * 将局部向量表示到父空间。
     * @param v 局部空间中的向量。
     * @returns 父空间中的新向量。
     */
    transformVector(v: Vector3): Vector3;
    /**
     * 合并两个基，允许结果带剪切。
     * @param a 先应用的基。
     * @param b 后应用的基。
     * @returns 先 `a` 后 `b` 合并得到的新基。
     */
    static combine(a: Basis, b: Basis): Basis;
    /**
     * 返回逆基，奇异时抛出 `RangeError`。
     * @returns 当前基的逆基。
     */
    inverse(): Basis;
}
