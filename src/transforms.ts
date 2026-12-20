import { Matrix } from "./matrix.js";
import { Quaternion } from "./quaternion.js";
import { Matrix3x2, Matrix3x3 } from "./small-matrices.js";
import { Vector2 } from "./vector2.js";
import { Vector3 } from "./vector3.js";

/** 二维 TRS，旋转使用弧度。行向量按缩放、旋转、平移的顺序变换。 */
export class Transform2D {
    /** 本地空间原点在父空间中的平移分量。 */
    public position: Vector2;
    /** 绕 Z 轴的旋转角，单位为弧度。 */
    public rotation: number;
    /** 沿本地 X、Y 轴的缩放系数。 */
    public scale: Vector2;

    /**
     * 从平移、旋转和缩放构造；复制向量，默认是单位变换。
     * @param position 平移分量，默认是 `Vector2.zero`。
     * @param rotation 绕 Z 轴的旋转角（弧度），默认是 0。
     * @param scale 沿 X、Y 轴的缩放系数，默认是 `Vector2.one`。
     */
    public constructor(position = Vector2.zero, rotation = 0, scale = Vector2.one) {
        this.position = new Vector2(position.x, position.y);
        this.rotation = rotation;
        this.scale = new Vector2(scale.x, scale.y);
    }

    /**
     * 返回新的单位变换。
     * @returns 平移为零、旋转为零、缩放为一的新实例。
     */
    public static get identity(): Transform2D { return new Transform2D(); }

    /**
     * 平移分量，与 `position` 指向同一向量。
     * @returns 当前的平移向量引用。
     */
    public get translation(): Vector2 { return this.position; }
    /**
     * 设置平移分量，直接替换 `position` 的引用。
     * @param value 新的平移向量。
     */
    public set translation(value: Vector2) { this.position = value; }

    /**
     * 使局部 +X 从 `position` 朝向 `target`；两点重合时不旋转。
     * @param position 变换所在的位置。
     * @param target 要朝向的目标点。
     * @returns 局部 +X 轴指向 `target` 的新二维变换。
     */
    public static lookAt(position: Vector2, target: Vector2): Transform2D {
        const x = target.x - position.x, y = target.y - position.y;
        return new Transform2D(position, x === 0 && y === 0 ? 0 : Math.atan2(y, x));
    }

    /**
     * 生成二维仿射矩阵；需要四维齐次矩阵时再调用其 `toMatrix()`。
     * @returns 由当前缩放、旋转和平移组成的 `Matrix3x2`。
     */
    public toMatrix(): Matrix3x2 {
        const c = Math.cos(this.rotation), s = Math.sin(this.rotation);
        return new Matrix3x2(this.scale.x * c, this.scale.x * s, -this.scale.y * s, this.scale.y * c, this.position.x, this.position.y);
    }

    /**
     * 从二维仿射矩阵还原 TRS。反射符号归于 X；剪切、奇异、非有限或非二维矩阵抛出 RangeError。
     * 正交性按单精度矩阵的舍入误差判断。
     * @param matrix 要分解的二维仿射矩阵或 `Matrix`；传入 `Matrix` 时要求其余分量构成二维仿射变换。
     * @returns 还原出的 TRS 变换。
     */
    public static fromMatrix(matrix: Matrix3x2 | Matrix): Transform2D {
        if (matrix instanceof Matrix && (matrix.m13 !== 0 || matrix.m14 !== 0 || matrix.m23 !== 0 || matrix.m24 !== 0 ||
            matrix.m31 !== 0 || matrix.m32 !== 0 || matrix.m33 !== 1 || matrix.m34 !== 0 || matrix.m43 !== 0 || matrix.m44 !== 1)) {
            throw new RangeError("需要二维仿射矩阵");
        }
        const m = matrix instanceof Matrix ? Matrix3x2.fromMatrix(matrix) : matrix;
        const sx = Math.hypot(m.m11, m.m12), sy = Math.hypot(m.m21, m.m22);
        const dot = m.m11 * m.m21 + m.m12 * m.m22;
        if (!m.values.every(Number.isFinite) || sx === 0 || sy === 0 || Math.abs(dot) > 1e-6 * sx * sy) {
            throw new RangeError("矩阵不能分解为二维 TRS；请保留原矩阵");
        }
        const sign = m.determinant() < 0 ? -1 : 1;
        return new Transform2D(m.translation, Math.atan2(sign * m.m12, sign * m.m11), new Vector2(sign * sx, sy));
    }

    /**
     * 先应用 `a` 再应用 `b`，保留剪切及零缩放。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 两个变换组合后的二维仿射矩阵。
     */
    public static combineMatrix(a: Transform2D, b: Transform2D): Matrix3x2 {
        return Matrix3x2.multiply(a.toMatrix(), b.toMatrix());
    }

    /**
     * 先应用当前变换再应用 `next`，返回完整矩阵。
     * @param next 后应用的变换。
     * @returns 当前变换与 `next` 组合后的二维仿射矩阵。
     */
    public combineMatrix(next: Transform2D): Matrix3x2 { return Transform2D.combineMatrix(this, next); }

    /**
     * 先应用 `a` 再应用 `b`。结果带剪切或奇异时抛出 `RangeError`，请改用 `combineMatrix`。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 组合结果的可分解 TRS 变换。
     */
    public static combine(a: Transform2D, b: Transform2D): Transform2D {
        return Transform2D.fromMatrix(Transform2D.combineMatrix(a, b));
    }

    /**
     * 先应用当前变换再应用 `next`，结果必须能分解为 TRS。
     * @param next 后应用的变换。
     * @returns 组合结果的可分解 TRS 变换。
     */
    public combine(next: Transform2D): Transform2D { return Transform2D.combine(this, next); }

    /**
     * 返回完整逆矩阵，保留剪切；不可逆时抛出 `RangeError`。
     * @returns 当前变换矩阵的逆矩阵。
     */
    public inverseMatrix(): Matrix3x2 { return Matrix3x2.invert(this.toMatrix()); }

    /**
     * 求逆变换。逆矩阵含剪切时抛出 `RangeError`，请改用 `inverseMatrix`。
     * @returns 当前变换的逆变换。
     */
    public inverse(): Transform2D { return Transform2D.fromMatrix(this.inverseMatrix()); }

    /**
     * 求可分解为 TRS 的逆变换。
     * @param value 要求逆的变换。
     * @returns `value` 的逆变换。
     */
    public static inverse(value: Transform2D): Transform2D { return value.inverse(); }

    /**
     * 变换位移向量，仅应用缩放和旋转。
     * @param value 要变换的位移向量。
     * @returns 变换后的新向量。
     */
    public transformVector(value: Vector2): Vector2 {
        const c = Math.cos(this.rotation), s = Math.sin(this.rotation);
        const x = value.x * this.scale.x, y = value.y * this.scale.y;
        return new Vector2(x * c - y * s, x * s + y * c);
    }

    /**
     * 将局部点转换到父空间。
     * @param point 局部空间中的点。
     * @returns 父空间中的点。
     */
    public transformPoint(point: Vector2): Vector2 {
        return Vector2.add(this.transformVector(point), this.position);
    }

    /**
     * 按相反顺序撤销平移、旋转和缩放，不要求逆矩阵可分解为 TRS。
     * @param point 父空间中的点。
     * @returns 局部空间中的点；任一分量缩放为零时抛出 `RangeError`。
     */
    public inverseTransformPoint(point: Vector2): Vector2 {
        if (!this.scale.x || !this.scale.y) throw new RangeError("缩放不可逆");
        const c = Math.cos(this.rotation), s = Math.sin(this.rotation);
        const x = point.x - this.position.x, y = point.y - this.position.y;
        return new Vector2((x * c + y * s) / this.scale.x, (y * c - x * s) / this.scale.y);
    }

    /**
     * 平移与缩放线性插值，角度沿最短路径插值。
     * @param a 起点变换。
     * @param b 终点变换。
     * @param amount 插值权重，通常位于 [0,1]。
     * @returns 插值得到的新变换。
     */
    public static interpolate(a: Transform2D, b: Transform2D, amount: number): Transform2D {
        const delta = b.rotation - a.rotation;
        return new Transform2D(
            Vector2.lerp(a.position, b.position, amount),
            a.rotation + Math.atan2(Math.sin(delta), Math.cos(delta)) * amount,
            Vector2.lerp(a.scale, b.scale, amount)
        );
    }
}

/** 三维 TRS，局部前向为 -Z。行向量按缩放、单位四元数旋转、平移的顺序变换。 */
export class Transform3D {
    /** 本地空间原点在父空间中的平移分量。 */
    public position: Vector3;
    /** 旋转四元数，构造时自动归一化；直接修改时应保持单位长度。 */
    public rotation: Quaternion;
    /** 沿本地 X、Y、Z 轴的缩放系数。 */
    public scale: Vector3;

    /**
     * 从平移、旋转和缩放构造；复制各分量，默认是单位变换。
     * @param position 平移分量，默认是 `Vector3.zero`。
     * @param rotation 旋转四元数，构造时会归一化，默认是 `Quaternion.identity`；必须有限且非零。
     * @param scale 沿 X、Y、Z 轴的缩放系数，默认是 `Vector3.one`。
     */
    public constructor(position = Vector3.zero, rotation = Quaternion.identity, scale = Vector3.one) {
        this.position = new Vector3(position.x, position.y, position.z);
        const length = Math.hypot(rotation.x, rotation.y, rotation.z, rotation.w);
        if (!Number.isFinite(length) || length === 0) throw new RangeError("旋转四元数必须有限且非零");
        this.rotation = new Quaternion(rotation.x / length, rotation.y / length, rotation.z / length, rotation.w / length);
        this.scale = new Vector3(scale.x, scale.y, scale.z);
    }

    /**
     * 返回新的单位变换。
     * @returns 平移为零、旋转为单位四元数、缩放为一的新实例。
     */
    public static get identity(): Transform3D { return new Transform3D(); }

    /**
     * 平移分量，与 `position` 指向同一向量。
     * @returns 当前的平移向量引用。
     */
    public get translation(): Vector3 { return this.position; }
    /**
     * 设置平移分量，直接替换 `position` 的引用。
     * @param value 新的平移向量。
     */
    public set translation(value: Vector3) { this.position = value; }

    /**
     * 返回从 `position` 朝向 `target` 的物体变换，不是相机视图矩阵。
     * @param position 物体所在的位置。
     * @param target 要朝向的目标点。
     * @param up 参考上方向，默认是 `Vector3.up`。
     * @returns 局部 -Z 轴指向 `target` 的新三维变换。
     */
    public static lookAt(position: Vector3, target: Vector3, up = Vector3.up): Transform3D {
        return new Transform3D(position, Quaternion.lookRotation(Vector3.subtract(target, position), up));
    }

    /**
     * 生成 S * R * T 矩阵。
     * @returns 由当前缩放、旋转和平移组成的四维齐次矩阵。
     */
    public toMatrix(): Matrix {
        const m = Matrix.createFromQuaternion(this.rotation);
        for (let i = 0; i < 3; i++) {
            m.values[i] *= this.scale.x;
            m.values[i + 4] *= this.scale.y;
            m.values[i + 8] *= this.scale.z;
        }
        m.translation = this.position;
        return m;
    }

    /**
     * 还原 TRS；剪切、奇异、非有限或非仿射矩阵抛出 `RangeError`。
     * @param matrix 要分解的四维仿射矩阵。
     * @returns 还原出的 TRS 变换。
     */
    public static fromMatrix(matrix: Matrix): Transform3D {
        const scale = new Vector3(), rotation = new Quaternion(), position = new Vector3();
        if (!Matrix.tryDecompose(matrix, scale, rotation, position)) {
            throw new RangeError("矩阵不能分解为三维 TRS；请保留原矩阵");
        }
        return new Transform3D(position, rotation, scale);
    }

    /**
     * 先应用 `a` 再应用 `b`，保留剪切及零缩放。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 两个变换组合后的完整矩阵。
     */
    public static combineMatrix(a: Transform3D, b: Transform3D): Matrix {
        return Matrix.multiply(a.toMatrix(), b.toMatrix());
    }

    /**
     * 先应用当前变换再应用 `next`，返回完整矩阵。
     * @param next 后应用的变换。
     * @returns 当前变换与 `next` 组合后的完整矩阵。
     */
    public combineMatrix(next: Transform3D): Matrix { return Transform3D.combineMatrix(this, next); }

    /**
     * 先应用 `a` 再应用 `b`。结果带剪切或奇异时抛出 `RangeError`，请改用 `combineMatrix`。
     * @param a 先应用的变换。
     * @param b 后应用的变换。
     * @returns 组合结果的可分解 TRS 变换。
     */
    public static combine(a: Transform3D, b: Transform3D): Transform3D {
        return Transform3D.fromMatrix(Transform3D.combineMatrix(a, b));
    }

    /**
     * 先应用当前变换再应用 `next`，结果必须能分解为 TRS。
     * @param next 后应用的变换。
     * @returns 组合结果的可分解 TRS 变换。
     */
    public combine(next: Transform3D): Transform3D { return Transform3D.combine(this, next); }

    /**
     * 返回完整逆矩阵，保留剪切；不可逆时抛出 `RangeError`。
     * @returns 当前变换矩阵的逆矩阵。
     */
    public inverseMatrix(): Matrix {
        const out = new Matrix();
        if (!Matrix.tryInvert(this.toMatrix(), out)) throw new RangeError("三维变换不可逆");
        return out;
    }

    /**
     * 求逆变换。逆矩阵含剪切时抛出 `RangeError`，请改用 `inverseMatrix`。
     * @returns 当前变换的逆变换。
     */
    public inverse(): Transform3D { return Transform3D.fromMatrix(this.inverseMatrix()); }

    /**
     * 求可分解为 TRS 的逆变换。
     * @param value 要求逆的变换。
     * @returns `value` 的逆变换。
     */
    public static inverse(value: Transform3D): Transform3D { return value.inverse(); }

    /**
     * 变换位移向量，仅应用缩放和旋转。
     * @param value 要变换的位移向量。
     * @returns 变换后的新向量。
     */
    public transformVector(value: Vector3): Vector3 {
        return Vector3.transform(Vector3.multiply(value, this.scale), this.rotation);
    }

    /**
     * 将局部点转换到父空间。
     * @param point 局部空间中的点。
     * @returns 父空间中的点。
     */
    public transformPoint(point: Vector3): Vector3 {
        return Vector3.add(this.transformVector(point), this.position);
    }

    /**
     * 按相反顺序撤销平移、旋转和缩放，不要求逆矩阵可分解为 TRS。
     * @param point 父空间中的点。
     * @returns 局部空间中的点；任一分量缩放为零时抛出 `RangeError`。
     */
    public inverseTransformPoint(point: Vector3): Vector3 {
        if (!this.scale.x || !this.scale.y || !this.scale.z) throw new RangeError("缩放不可逆");
        const offset = Vector3.subtract(point, this.position);
        return Vector3.divide(Vector3.transform(offset, Quaternion.conjugate(this.rotation)), this.scale);
    }

    /**
     * 平移与缩放线性插值，旋转采用四元数球面插值。
     * @param a 起点变换。
     * @param b 终点变换。
     * @param amount 插值权重，通常位于 [0,1]。
     * @returns 插值得到的新变换。
     */
    public static interpolate(a: Transform3D, b: Transform3D, amount: number): Transform3D {
        return new Transform3D(
            Vector3.lerp(a.position, b.position, amount),
            Quaternion.slerp(a.rotation, b.rotation, amount),
            Vector3.lerp(a.scale, b.scale, amount)
        );
    }
}

/** 三维基向量，按行保存局部 +X、+Y、+Z 在父空间中的方向，可包含缩放和剪切。 */
export class Basis {
    /** 局部 +X 轴在父空间中的方向向量。 */
    public right: Vector3;
    /** 局部 +Y 轴在父空间中的方向向量。 */
    public up: Vector3;
    /** 局部 +Z 轴在父空间中的方向向量。 */
    public backward: Vector3;

    /**
     * 复制右、上、后向量；默认是单位基。
     * @param right 局部 +X 轴方向，默认是 `Vector3.right`。
     * @param up 局部 +Y 轴方向，默认是 `Vector3.up`。
     * @param backward 局部 +Z 轴方向，默认是 `Vector3.backward`。
     */
    public constructor(right = Vector3.right, up = Vector3.up, backward = Vector3.backward) {
        this.right = new Vector3(right.x, right.y, right.z);
        this.up = new Vector3(up.x, up.y, up.z);
        this.backward = new Vector3(backward.x, backward.y, backward.z);
    }

    /**
     * 返回新的单位基。
     * @returns 由标准右、上、后向量组成的新基。
     */
    public static get identity(): Basis { return new Basis(); }

    /**
     * 局部 -Z 轴；读取时返回副本。
     * @returns `backward` 取反后的新向量。
     */
    public get forward(): Vector3 { return Vector3.negate(this.backward); }
    /**
     * 设置局部 -Z 轴方向，并将相反向量写入 `backward`。
     * @param value 新的前向向量。
     */
    public set forward(value: Vector3) { this.backward = Vector3.negate(value); }

    /**
     * 从前向和参考上向量构造正交单位基。
     * @param forward 前向方向向量。
     * @param up 参考上方向，默认是 `Vector3.up`。
     * @returns 右手正交单位基。
     */
    public static lookAt(forward: Vector3, up = Vector3.up): Basis {
        return Basis.fromQuaternion(Quaternion.lookRotation(forward, up));
    }

    /**
     * 从单位四元数创建旋转基。
     * @param rotation 单位四元数。
     * @returns 由该旋转得到的基。
     */
    public static fromQuaternion(rotation: Quaternion): Basis {
        return Basis.fromMatrix(Matrix.createFromQuaternion(rotation));
    }

    /**
     * 保留矩阵的三行线性分量，不包含平移。
     * @param m 三维线性矩阵或四维仿射矩阵；只读取左上角 3×3 线性部分。
     * @returns 对应的基。
     */
    public static fromMatrix(m: Matrix | Matrix3x3): Basis {
        return new Basis(new Vector3(m.m11, m.m12, m.m13), new Vector3(m.m21, m.m22, m.m23), new Vector3(m.m31, m.m32, m.m33));
    }

    /**
     * 按行写入三维线性矩阵。
     * @returns 以 `right`、`up`、`backward` 为三行的 `Matrix3x3`。
     */
    public toMatrix3x3(): Matrix3x3 {
        return new Matrix3x3(
            this.right.x, this.right.y, this.right.z,
            this.up.x, this.up.y, this.up.z,
            this.backward.x, this.backward.y, this.backward.z
        );
    }

    /**
     * 返回不带平移的四维齐次矩阵。
     * @returns 平移为零的四维齐次矩阵。
     */
    public toMatrix(): Matrix { return this.toMatrix3x3().toMatrix(); }

    /**
     * 提取 TRS 的旋转，不能分解时抛出 `RangeError`。
     * @returns 从基矩阵提取的旋转四元数。
     */
    public toQuaternion(): Quaternion { return Transform3D.fromMatrix(this.toMatrix()).rotation; }

    /**
     * 按前向和上向量重新构建右手正交单位基。
     * @returns 去除缩放与剪切后的正交单位基。
     */
    public orthonormalized(): Basis { return Basis.lookAt(this.forward, this.up); }

    /**
     * 将局部向量表示到父空间。
     * @param v 局部空间中的向量。
     * @returns 父空间中的新向量。
     */
    public transformVector(v: Vector3): Vector3 {
        const { right, up, backward } = this;
        return new Vector3(
            v.x * right.x + v.y * up.x + v.z * backward.x,
            v.x * right.y + v.y * up.y + v.z * backward.y,
            v.x * right.z + v.y * up.z + v.z * backward.z
        );
    }

    /**
     * 合并两个基，允许结果带剪切。
     * @param a 先应用的基。
     * @param b 后应用的基。
     * @returns 先 `a` 后 `b` 合并得到的新基。
     */
    public static combine(a: Basis, b: Basis): Basis {
        return new Basis(b.transformVector(a.right), b.transformVector(a.up), b.transformVector(a.backward));
    }

    /**
     * 返回逆基，奇异时抛出 `RangeError`。
     * @returns 当前基的逆基。
     */
    public inverse(): Basis { return Basis.fromMatrix(Matrix3x3.invert(this.toMatrix3x3())); }
}
