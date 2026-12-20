import type { WithResult } from "./internal/overload.js";
import overload from "@jyostudio/overload";
import { checkSetterType, lazyCheckSetterType } from "@jyostudio/overload/decorator";
import { BoundingBox } from "./bounding-box.js";
import BoundingFrustum from "./bounding-frustum.js";
import { BoundingSphere } from "./bounding-sphere.js";
import { Matrix } from "./matrix.js";
import PlaneIntersectionType from "./plane-intersection-type.js";
import { Quaternion } from "./quaternion.js";
import { Vector3 } from "./vector3.js";
import { Vector4 } from "./vector4.js";

const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 定义一个平面。
 * @class
 */
export class Plane {
    /**
     * 安全归一化平面系数；法线退化、非有限或距离无法表示时保持输出不变。
     * @param value 待归一化的平面，只读不修改。
     * @param result 接收归一化结果的平面，成功时会被原地写入。
     * @param epsilon 法线长度的最小阈值，默认 0；长度必须严格大于该值。
     * @returns 归一化成功返回 true；法线长度不大于 `epsilon`、非有限或 `d / length` 无法表示时返回 false 且不修改 `result`。
     */
    static tryNormalize(value: Plane, result: Plane, epsilon = 0): boolean {
        const { x, y, z } = value.normal;
        const length = Math.hypot(x, y, z);
        if (!(length > epsilon) || !Number.isFinite(length) || !Number.isFinite(value.d / length)) return false;
        const d = value.d / length;
        result.normal.x = x / length;
        result.normal.y = y / length;
        result.normal.z = z / length;
        result.d = d;
        return true;
    }

    /**
     * 原地安全归一化当前平面。
     * @param epsilon 法线长度的最小阈值，默认 0；长度必须严格大于该值。
     * @returns 归一化成功返回 true 并原地更新 `normal` 与 `d`；失败返回 false 且保持原值不变。
     */
    tryNormalize(epsilon = 0): boolean { return Plane.tryNormalize(this, this, epsilon); }

    /**
     * Plane 的法线矢量。
     */
    #normal: Vector3 = null!;

    /**
     * 获取 Plane 的法线矢量。
     * @returns 当前法线 Vector3 的引用。
     */
    public get normal(): Vector3 {
        return this.#normal;
    }

    /**
     * 设置 Plane 的法线矢量。
     * @param value 新的法线矢量，直接保存引用而不复制。
     */
    @lazyCheckSetterType(() => Vector3)
    public set normal(value: Vector3) {
        this.#normal = value;
    }

    /**
     * Plane 从原点位置起沿法线方向的距离。
     */
    #d = 0;

    /**
     * 获取 Plane 从原点位置起沿法线方向的距离。
     * @returns 平面方程 n·p + d = 0 中的常数项 d。
     */
    public get d(): number {
        return this.#d;
    }

    /**
     * 设置 Plane 从原点位置起沿法线方向的距离。
     * @param value 新的距离常数 d。
     */
    @checkSetterType(Number)
    public set d(value: number) {
        this.#d = value;
    }

    /**
     * 结构化构造函数。
     * @returns 一个新的空 Plane 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"](): Plane {
        return new Plane();
    }

    /**
     * 新建一个空的 Plane 实例。
     */
    constructor();
    /**
     * 新建 Plane 实例。
     * @param a 定义 Plane 的法线 x 分量。
     * @param b 定义 Plane 的法线 y 分量。
     * @param c 定义 Plane 的法线 z 分量。
     * @param d Plane 从原点位置起沿法线方向的距离。
     */
    constructor(a: number, b: number, c: number, d: number);
    /**
     * 新建 Plane 实例。
     * @param normal Plane 的法线矢量。
     * @param d Plane 从原点位置起沿法线方向的距离。
     */
    constructor(normal: Vector3, d: number);
    /**
     * 新建 Plane 实例。
     * @param point1 一个定义 Plane 的三角形点。
     * @param point2 一个定义 Plane 的三角形点。
     * @param point3 一个定义 Plane 的三角形点。
     */
    constructor(point1: Vector3, point2: Vector3, point3: Vector3);
    /**
     * 新建 Plane 实例。
     * @param value 带有 X、Y 和 Z 分量（定义 Plane 的法线）的 Vector4。W 分量定义 Plane 从原点位置起沿法线方向的距离。
     */
    constructor(value: Vector4);
    /**
     * 按重载签名转发构造参数，并用默认法线与距离初始化实例。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        this.#normal = Vector3.zero;

        Plane[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 构造重载分派器，支持四数值、法线与距离、三点、Vector4 四种构造方式。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        Plane[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function () { })
            .add([Number, Number, Number, Number], function (this: Plane, a, b, c, d) {
                this.#normal.x = a;
                this.#normal.y = b;
                this.#normal.z = c;
                this.#d = d;
            })
            .add([Vector3, Number], function (this: Plane, normal, d) {
                this.#normal.x = normal.x;
                this.#normal.y = normal.y;
                this.#normal.z = normal.z;
                this.#d = d;
            })
            .add([Vector3, Vector3, Vector3], function (this: Plane, point1, point2, point3) {
                const ab = Vector3.subtract(point2, point1);
                const ac = Vector3.subtract(point3, point1);

                const cross = Vector3.cross(ab, ac);
                const normal = Vector3.normalize(cross);

                this.#normal.x = normal.x;
                this.#normal.y = normal.y;
                this.#normal.z = normal.z;
                this.#d = -(Vector3.dot(normal, point1));
            })
            .add([Vector4], function (this: Plane, value) {
                this.#normal.x = value.x;
                this.#normal.y = value.y;
                this.#normal.z = value.z;
                this.#d = value.w;
            }).compile();

        return Plane[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 按法线矢量、距离的顺序迭代平面数据。
     * @returns 依次产出 normal 与 d 的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<Vector3 | number> {
        yield this.#normal;
        yield this.#d;
    }

    /**
     * 更改 Plane 的 Normal 矢量系数以使其成为单位长度，并按相同比例缩放距离。
     * 省略 `result` 时返回新平面；传入 `result` 时原地写入并返回 `void`。
     * @param value 要归一化的 Plane。
     * @param result [OutAttribute] 接收归一化结果的现有 Plane，会被原地写入。
     * @returns 省略 `result` 时返回归一化后的新 Plane；提供 `result` 时返回 `void`。
     */
    public static normalize: WithResult<[value: Plane], Plane> =
        overload()
            .add([Plane], function (value) {
                const result = new Plane();
                Vector3.normalize(value.#normal, result.#normal);
                const x1 = result.#normal.x, y1 = result.#normal.y, z1 = result.#normal.z;
                const x2 = value.#normal.x, y2 = value.#normal.y, z2 = value.#normal.z;

                const factor = Math.sqrt(x1 ** 2 + y1 ** 2 + z1 ** 2) /
                    Math.sqrt(x2 ** 2 + y2 ** 2 + z2 ** 2);
                result.#d = value.#d * factor;
                return result;
            })
            .add([Plane, Plane], function (value, result) {
                const length = value.#normal.length();
                Vector3.normalize(value.#normal, result.#normal);
                result.#d = value.#d / length;
            }).compile();

    /**
     * 通过 Matrix 变换已归一化的 Plane。
     * @param plane 要变换的已归一化 Plane。该 Plane 必须已完成归一化，使 Normal 矢量为单位长度。
     * @param matrix 要应用到 Plane 的变换 Matrix。
     * @returns 变换后的新 Plane 实例。
     */
    public static transform(plane: Plane, matrix: Matrix): Plane;
    /**
     * 通过 Matrix 变换已归一化的 Plane，并将结果写入现有平面。
     * @param plane 要变换的已归一化 Plane。该 Plane 必须已完成归一化，使 Normal 矢量为单位长度。
     * @param matrix 要应用到 Plane 的变换 Matrix。
     * @param result [OutAttribute] 接收变换结果的现有 Plane，会被原地写入。
     */
    public static transform(plane: Plane, matrix: Matrix, result: Plane): void;
    /**
     * 通过 Quaternion 旋转变换已归一化的 Plane。
     * @param plane 要变换的已归一化 Plane。该 Plane 必须已完成归一化，使 Normal 矢量为单位长度。
     * @param rotation 要应用到 Plane 的 Quaternion 旋转。
     * @returns 变换后的新 Plane 实例。
     */
    public static transform(plane: Plane, rotation: Quaternion): Plane;
    /**
     * 通过 Quaternion 旋转变换已归一化的 Plane，并将结果写入现有平面。
     * @param plane 要变换的已归一化 Plane。该 Plane 必须已完成归一化，使 Normal 矢量为单位长度。
     * @param rotation 要应用到 Plane 的 Quaternion 旋转。
     * @param result [OutAttribute] 接收旋转结果的现有 Plane，会被原地写入。
     */
    public static transform(plane: Plane, rotation: Quaternion, result: Plane): void;
    /**
     * 变换重载实现，按参数类型分派到 Matrix 或 Quaternion 变换，并支持传入 `result` 原地写入。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回变换后的新 Plane；提供 `result` 时返回 `undefined`。
     */
    public static transform(...params: any): any {
        Plane.transform = overload()
            .add([Plane, Matrix], function (plane, matrix) {
                const transformedMatrix = Matrix.transpose(Matrix.invert(matrix));
                const vector = new Vector4(plane.#normal, plane.#d);
                return new Plane(Vector4.transform(vector, transformedMatrix));
            })
            .add([Plane, Matrix, Plane], function (plane, matrix, result) {
                const transformedMatrix = Matrix.transpose(Matrix.invert(matrix));
                const vector = new Vector4(plane.#normal, plane.#d);
                Vector4.transform(vector, transformedMatrix, vector);
                result.#normal.x = vector.x;
                result.#normal.y = vector.y;
                result.#normal.z = vector.z;
                result.#d = vector.w;
            })
            .add([Plane, Quaternion], function (plane, rotation) {
                const result = new Plane();
                result.#normal = Vector3.transform(plane.#normal, rotation);
                result.#d = plane.#d;
                return result;
            })
            .add([Plane, Quaternion, Plane], function (plane, rotation, result) {
                Vector3.transform(plane.#normal, rotation, result.#normal);
                result.#d = plane.#d;
            }).compile() as typeof Plane.transform;

        return Plane.transform.apply(this, params);
    }

    /**
     * 确定指定的 Plane 是否等于当前 Plane。
     * @param other 用于与当前 Plane 比较的 Plane。
     * @returns 两个 Plane 是否相等。
     */
    public ["=="](other: Plane): boolean;
    /**
     * 相等运算符重载实现，将实参转发给 `equals` 进行比较。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 Plane 是否相等。
     */
    public ["=="](...params: any): any {
        return this.equals.apply(this, params);
    }

    /**
     * 确定指定的 Plane 是否不等于当前 Plane。
     * @param other 用于与当前 Plane 比较的 Plane。
     * @returns 两个 Plane 是否不相等。
     */
    public ["!="](other: Plane): boolean;
    /**
     * 不等运算符重载实现，将实参转发给 `equals` 后取反。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 Plane 是否不相等。
     */
    public ["!="](...params: any): any {
        return !this.equals.apply(this, params);
    }

    /**
     * 计算指定的 Vector4 和此 Plane 的点积。
     * @param value 要乘以此 Plane 的 Vector4。
     * @returns 点积。
     */
    public dot(value: Vector4): number;
    /**
     * 点积重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定的 Vector4 与此 Plane 的点积。
     */
    public dot(...params: any): any {
        Plane.prototype.dot = overload()
            .add([Vector4], function (this: Plane, value) {
                const normal = this.#normal;
                const nx = normal.x, ny = normal.y, nz = normal.z;
                const vx = value.x, vy = value.y, vz = value.z, vw = value.w;
                return (nx * vx) + (ny * vy) + (nz * vz) + (this.#d * vw);
            }).compile();

        return Plane.prototype.dot.apply(this, params);
    }

    /**
     * 返回指定的 Vector3 和此 Plane 的 Normal 矢量的点积加上 Plane 的距离 (D) 值。
     * @param value 要乘以的 Vector3。
     * @returns 点积加上 Plane 的距离 (D) 值。
     */
    public dotCoordinate(value: Vector3): number;
    /**
     * 点坐标计算重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定的 Vector3 与法线的点积再加上距离值 d。
     */
    public dotCoordinate(...params: any): any {
        Plane.prototype.dotCoordinate = overload()
            .add([Vector3], function (this: Plane, value) {
                const normal = this.#normal;
                const nx = normal.x, ny = normal.y, nz = normal.z;
                const vx = value.x, vy = value.y, vz = value.z;
                return (nx * vx) + (ny * vy) + (nz * vz) + this.#d;
            }).compile();

        return Plane.prototype.dotCoordinate.apply(this, params);
    }

    /**
     * 返回指定的 Vector3 和此 Plane 的 Normal 矢量的点积。
     * @param value 要乘以的 Vector3。
     * @returns 点积。
     */
    public dotNormal(value: Vector3): number;
    /**
     * 法线点积重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定的 Vector3 与此 Plane 法线的点积。
     */
    public dotNormal(...params: any): any {
        Plane.prototype.dotNormal = overload()
            .add([Vector3], function (this: Plane, value) {
                const normal = this.#normal;
                const nx = normal.x, ny = normal.y, nz = normal.z;
                const vx = value.x, vy = value.y, vz = value.z;
                return nx * vx + ny * vy + nz * vz;
            }).compile();

        return Plane.prototype.dotNormal.apply(this, params);
    }

    /**
     * 确定指定的 Plane 是否等于当前 Plane。
     * @param other 用于与当前 Plane 比较的 Plane。
     * @returns 法线与距离 d 是否均相等。
     */
    public equals(other: Plane): boolean;
    /**
     * 相等比较重载实现，按参数类型分派；非 Plane 参数返回 false。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定的 Plane 是否等于当前 Plane。
     */
    public equals(...params: any): any {
        Plane.prototype.equals = overload([Plane], function (this: Plane, other) {
            return this.#normal.equals(other.#normal) && this.#d === other.#d;
        }).any(() => false).compile();

        return Plane.prototype.equals.apply(this, params);
    }

    /**
     * 检查当前 Plane 是否与指定的 BoundingBox 相交。
     * @param box 用于相交测试的 BoundingBox。
     * @returns 指示 BoundingBox 位于平面前方、后方还是与平面相交的枚举值。
     */
    public intersects(box: BoundingBox): PlaneIntersectionType;
    /**
     * 检查当前 Plane 是否与指定的 BoundingFrustum 相交。
     * @param frustum 用于相交检查的 BoundingFrustum。
     * @returns 指示 BoundingFrustum 位于平面前方、后方还是与平面相交的枚举值。
     */
    public intersects(frustum: BoundingFrustum): PlaneIntersectionType;
    /**
     * 检查当前 Plane 是否与指定的 BoundingSphere 相交。
     * @param sphere 用于相交检查的 BoundingSphere。
     * @returns 指示 BoundingSphere 位于平面前方、后方还是与平面相交的枚举值。
     */
    public intersects(sphere: BoundingSphere): PlaneIntersectionType;
    /**
     * 检查当前 Plane 是否与指定的点相交。
     * @param vec3 用于相交检查的点。
     * @returns `distance > 0` 时为前方，`distance < 0` 时为后方，等于 0 时为相交。
     */
    public intersects(vec3: Vector3): PlaneIntersectionType;
    /**
     * 相交检查重载实现，按参数类型分派到 BoundingBox、BoundingFrustum、BoundingSphere 或 Vector3 的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 平面相交类型枚举值。
     */
    public intersects(...params: any): any {
        Plane.prototype.intersects = overload()
            .add([BoundingBox], function (this: Plane, box) {
                return box.intersects(this);
            })
            .add([BoundingFrustum], function (this: Plane, frustum) {
                return frustum.intersects(this);
            })
            .add([BoundingSphere], function (this: Plane, sphere) {
                return sphere.intersects(this);
            })
            .add([Vector3], function (this: Plane, vec3) {
                const distance = this.dotCoordinate(vec3);
                if (distance > 0) return PlaneIntersectionType.front;
                else if (distance < 0) return PlaneIntersectionType.back;
                else return PlaneIntersectionType.intersecting;
            }).compile();

        return Plane.prototype.intersects.apply(this, params);
    }

    /**
     * 更改该 Plane 的 Normal 矢量系数以使其成为单位长度，并按相同比例缩放距离 d。
     */
    public normalize(): void;
    /**
     * 原地归一化重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 无返回值（返回 `undefined`）。
     */
    public normalize(...params: any): any {
        Plane.prototype.normalize = overload([], function (this: Plane) {
            const factor = 1 / this.#normal.length();
            this.#normal = Vector3.multiply(this.#normal, factor);
            this.#d *= factor;
        }).compile();

        return Plane.prototype.normalize.apply(this, params);
    }

    /**
     * 返回当前 Plane 的字符串表示。
     * @returns 当前 Plane 的 JSON 字符串表示。
     */
    public toString(): string;
    /**
     * 字符串转换重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前 Plane 的 JSON 字符串表示。
     */
    public toString(...params: any): any {
        Plane.prototype.toString = overload([], function (this: Plane) {
            return JSON.stringify(this);
        }).compile();

        return Plane.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 Plane 的 JSON 表示形式。
     * @returns 包含 normal 和 d 字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    public toJSON(): object {
        return {
            /** 平面的法线矢量。 */
            normal: this.#normal,
            /** 平面方程中的距离常数 d。 */
            d: this.#d
        };
    }
}

export default Plane;
