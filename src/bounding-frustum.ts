import List from "@jyostudio/list";
import overload from "@jyostudio/overload";
import { lazyCheckSetterType } from "@jyostudio/overload/decorator";
import { BoundingBox } from "./bounding-box.js";
import { BoundingSphere } from "./bounding-sphere.js";
import ContainmentType from "./containment-type.js";
import { Matrix } from "./matrix.js";
import { Plane } from "./plane.js";
import PlaneIntersectionType from "./plane-intersection-type.js";
import Ray from "./ray.js";
import type { ProjectionOptions } from "./projection.js";
import { Vector3 } from "./vector3.js";

const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 定义视锥并帮助确定图形是否与之相交。
 * @class
 */
export default class BoundingFrustum {
    /** 是否使用对称深度范围（[-1, 1] 约定）。 */
    #symmetricDepth = false;
    /** 是否交换近、远平面以匹配逆 Z（reverse-Z）投影。 */
    #reverseZ = false;
    /** 当前视锥是否为无有限远裁剪面的无限远视锥。 */
    #unbounded = false;

    /**
     * 是否为无有限远裁剪面的视锥。
     * @returns 远裁剪面为无限远时返回 true，否则返回 false。
     */
    get infiniteFar(): boolean { return this.#unbounded; }

    /**
     * 从视图投影矩阵提取裁剪面。深度范围、逆 Z 需要与投影一致。
     * @param matrix 视图矩阵与投影矩阵的组合矩阵。
     * @param options 投影约定；未指定时按右手系、深度范围 [0, 1]、非逆 Z 处理。
     * @returns 根据该矩阵提取出平面与角点的新 BoundingFrustum 实例。
     */
    static fromMatrix(matrix: Matrix, options: ProjectionOptions = {}): BoundingFrustum {
        return new BoundingFrustum(matrix, options);
    }
    /**
     * 指定 BoundingFrustum 中的角点总数 (8)。
     * @returns 角点总数，恒为 8。
     */
    public static get cornerCount(): number {
        return 8;
    }

    /**
     * 指定 BoundingFrustum 中的平面总数 (6)。
     * @returns 裁剪面总数，恒为 6。
     */
    static get #planeCount(): number {
        return 6;
    }

    /**
     * 描述此边界视锥的 Matrix。
     */
    #matrix: Matrix = null!;

    /**
     * 获取描述此边界视锥的 Matrix。
     * @returns 当前视图投影组合矩阵的引用。
     */
    public get matrix(): Matrix {
        return this.#matrix;
    }

    /**
     * 设置描述此边界视锥的 Matrix，并立即重新计算裁剪面与角点。
     * @param value 新的视图投影组合矩阵。
     */
    @lazyCheckSetterType(() => Matrix)
    public set matrix(value: Matrix) {
        this.#matrix = value;

        this.#createPlanes();
        this.#createCorners();
    }

    /**
     * 边界视锥的角点集合。
     */
    #corners: Vector3[] = [];

    /**
     * 边界视锥的平面集合。
     */
    #planes: Plane[] = [];

    /**
     * 获取 BoundingFrustum 的近处平面。
     * @returns 近裁剪面的 Plane 对象。
     */
    public get near() {
        return this.#planes[0];
    }

    /**
     * 获取 BoundingFrustum 的远处平面。
     * @returns 远裁剪面的 Plane 对象。
     */
    public get far() {
        return this.#planes[1];
    }

    /**
     * 获取 BoundingFrustum 的左侧平面。
     * @returns 左侧裁剪面的 Plane 对象。
     */
    public get left() {
        return this.#planes[2];
    }

    /**
     * 获取 BoundingFrustum 的右侧平面。
     * @returns 右侧裁剪面的 Plane 对象。
     */
    public get right() {
        return this.#planes[3];
    }

    /**
     * 获取 BoundingFrustum 的顶部平面。
     * @returns 顶部裁剪面的 Plane 对象。
     */
    public get top() {
        return this.#planes[4];
    }

    /**
     * 获取 BoundingFrustum 的底部平面。
     * @returns 底部裁剪面的 Plane 对象。
     */
    public get bottom() {
        return this.#planes[5];
    }

    /**
     * 新建 BoundingFrustum 实例。
     * @param value 通常用于视图 × 投影矩阵的组合矩阵。
     */
    constructor(value: Matrix);
    /**
     * 使用指定投影约定新建 BoundingFrustum 实例，以正确提取不同深度范围或逆 Z 投影的裁剪面。
     * @param value 视图矩阵与投影矩阵的组合矩阵。
     * @param options 投影约定，必须为对象，需与生成 `value` 的投影参数一致。
     */
    constructor(value: Matrix, options: ProjectionOptions);
    /**
     * 按重载签名转发构造参数，初始化新的 BoundingFrustum 实例。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        BoundingFrustum[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 构造重载分派器，支持仅传矩阵，或传矩阵加投影约定对象两种方式。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        BoundingFrustum[CONSTRUCTOR_SYMBOL] = overload([Matrix], function (this: BoundingFrustum, value) {
            this.matrix = value;
        }).add([Matrix, Object], function (this: BoundingFrustum, value, options) {
            if (!options || typeof options !== 'object') throw new TypeError('需要投影约定。');
            const convention: ProjectionOptions = options;
            this.#symmetricDepth = convention.depthRange === 'negative-one-to-one';
            this.#reverseZ = convention.reverseZ ?? false;
            this.matrix = value;
        }).compile();

        return BoundingFrustum[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 迭代当前视锥所基于的视图投影矩阵。
     * @returns 仅产出当前 matrix 的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<Matrix> {
        yield this.#matrix;
    }

    /**
     * 根据当前裁剪面重新计算视锥角点；无限远视锥仅生成近面的 4 个角点，否则生成全部 8 个角点。
     */
    #createCorners(): void {
        const p = this.#planes;
        this.#corners = [
            this.#intersectionPoint(p[0], p[2], p[4]),
            this.#intersectionPoint(p[0], p[3], p[4]),
            this.#intersectionPoint(p[0], p[3], p[5]),
            this.#intersectionPoint(p[0], p[2], p[5])
        ];
        if (!this.#unbounded) this.#corners.push(
            this.#intersectionPoint(p[1], p[2], p[4]),
            this.#intersectionPoint(p[1], p[3], p[4]),
            this.#intersectionPoint(p[1], p[3], p[5]),
            this.#intersectionPoint(p[1], p[2], p[5])
        );
    }

    /**
     * 从视图投影矩阵提取 6 个裁剪面，按逆 Z 约定交换近远面，归一化各平面并识别无限远视锥。
     */
    #createPlanes(): void {
        const m = this.#matrix;

        const m11 = m.m11, m12 = m.m12, m13 = m.m13, m14 = m.m14;
        const m21 = m.m21, m22 = m.m22, m23 = m.m23, m24 = m.m24;
        const m31 = m.m31, m32 = m.m32, m33 = m.m33, m34 = m.m34;
        const m41 = m.m41, m42 = m.m42, m43 = m.m43, m44 = m.m44;

        this.#planes = [
            this.#symmetricDepth ? new Plane(-m13 - m14, -m23 - m24, -m33 - m34, -m43 - m44) : new Plane(-m13, -m23, -m33, -m43),
            new Plane(m13 - m14, m23 - m24, m33 - m34, m43 - m44),
            new Plane(-m14 - m11, -m24 - m21, -m34 - m31, -m44 - m41),
            new Plane(m11 - m14, m21 - m24, m31 - m34, m41 - m44),
            new Plane(m12 - m14, m22 - m24, m32 - m34, m42 - m44),
            new Plane(-m14 - m12, -m24 - m22, -m34 - m32, -m44 - m42)
        ];

        if (this.#reverseZ) [this.#planes[0], this.#planes[1]] = [this.#planes[1], this.#planes[0]];
        this.#unbounded = this.far.normal.lengthSquared() === 0 && this.far.d < 0;
        for (const plane of this.#planes) {
            // 零法线、常负的远面表示全空间，而不是一个可归一化的平面。
            if (this.#unbounded && plane === this.far) continue;
            this.#normalizePlane(plane);
        }
    }

    /**
     * 计算三个平面的交点。
     * @param a 第一个平面。
     * @param b 第二个平面。
     * @param c 第三个平面。
     * @returns 由三个平面交点坐标构成的新 Vector3 实例。
     */
    #intersectionPoint(a: Plane, b: Plane, c: Plane): Vector3 {
        const { x: ax, y: ay, z: az } = a.normal;
        const { x: bx, y: by, z: bz } = b.normal;
        const { x: cx, y: cy, z: cz } = c.normal;
        // b × c 同时用于分母和分子；保留 Vector3.cross 的运算顺序。
        const bcx = by * cz - cy * bz, bcy = -(bx * cz - cx * bz), bcz = bx * cy - cx * by;
        const f = -(ax * bcx + ay * bcy + az * bcz);
        const ad = a.d, bd = b.d, cd = c.d;
        return new Vector3(
            (bcx * ad + (cy * az - ay * cz) * bd + (ay * bz - by * az) * cd) / f,
            (bcy * ad + -(cx * az - ax * cz) * bd + -(ax * bz - bx * az) * cd) / f,
            (bcz * ad + (cx * ay - ax * cy) * bd + (ax * by - bx * ay) * cd) / f
        );
    }

    /**
     * 将平面法线归一化为单位长度，并按相同比例缩放距离 d。
     * @param p 要原地归一化的平面。
     */
    #normalizePlane(p: Plane): void {
        const planeNormal = p.normal;
        const factor = 1 / planeNormal.length();
        planeNormal.x *= factor;
        planeNormal.y *= factor;
        planeNormal.z *= factor;
        p.d *= factor;
    }

    /**
     * 确定指定的 BoundingFrustum 是否等于当前 BoundingFrustum。
     * @param other 用于与当前 BoundingFrustum 比较的 BoundingFrustum。
     * @returns 两个 BoundingFrustum 是否相等。
     */
    public ["=="](other: BoundingFrustum): boolean;
    /**
     * 相等运算符重载实现，将实参转发给 `equals` 进行比较。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 BoundingFrustum 是否相等。
     */
    public ["=="](...params: any): any {
        return this.equals.apply(this, params);
    }

    /**
     * 确定指定的 BoundingFrustum 是否不等于当前 BoundingFrustum。
     * @param other 用于与当前 BoundingFrustum 比较的 BoundingFrustum。
     * @returns 两个 BoundingFrustum 是否不相等。
     */
    public ["!="](other: BoundingFrustum): boolean;
    /**
     * 不等运算符重载实现，将实参转发给 `equals` 后取反。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 BoundingFrustum 是否不相等。
     */
    public ["!="](...params: any): any {
        return !this.equals.apply(this, params);
    }

    /**
     * 检查当前 BoundingFrustum 中是否包含指定的 BoundingBox。
     * @param box 根据当前 BoundingFrustum 检查的 BoundingBox。
     * @returns 测试包含的结果。
     */
    public contains(box: BoundingBox): ContainmentType;
    /**
     * 检查当前 BoundingFrustum 中是否包含指定的 BoundingFrustum。
     * @param frustum 根据当前 BoundingFrustum 检查的 BoundingFrustum。
     * @returns 测试包含的结果。
     */
    public contains(frustum: BoundingFrustum): ContainmentType;
    /**
     * 检查当前 BoundingFrustum 中是否包含指定的 BoundingSphere。
     * @param sphere 根据当前 BoundingFrustum 检查的 BoundingSphere。
     * @returns 测试包含的结果。
     */
    public contains(sphere: BoundingSphere): ContainmentType;
    /**
     * 检查当前 BoundingFrustum 中是否包含指定的点。
     * @param point 根据当前 BoundingFrustum 检查的点。
     * @returns 测试包含的结果。
     */
    public contains(point: Vector3): ContainmentType;
    /**
     * 包含测试重载实现，按参数类型分派到 BoundingBox、BoundingFrustum、BoundingSphere 或 Vector3 的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 测试包含的结果。
     */
    public contains(...params: any): any {
        BoundingFrustum.prototype.contains = overload()
            .add([BoundingBox], function (this: BoundingFrustum, box) {
                let intersects = false;
                let planeCount = BoundingFrustum.#planeCount;
                for (let i = 0; i < planeCount; ++i) {
                    if (i === 1 && this.#unbounded) continue;
                    let planeIntersectionType = box.intersects(this.#planes[i]);
                    switch (planeIntersectionType) {
                        case PlaneIntersectionType.front:
                            return ContainmentType.disjoint;
                        case PlaneIntersectionType.intersecting:
                            intersects = true;
                            break;
                    }
                }
                return intersects ? ContainmentType.intersects : ContainmentType.contains;
            })
            .add([BoundingFrustum], function (this: BoundingFrustum, frustum) {
                if (this === frustum) return ContainmentType.contains;

                let intersects = false;
                const planeCount = BoundingFrustum.#planeCount;
                for (let i = 0; i < planeCount; ++i) {
                    if (i === 1 && this.#unbounded) continue;
                    let planeIntersectionType = frustum.intersects(this.#planes[i]);
                    switch (planeIntersectionType) {
                        case PlaneIntersectionType.front:
                            return ContainmentType.disjoint;
                        case PlaneIntersectionType.intersecting:
                            intersects = true;
                            break;
                    }
                }
                return intersects ? ContainmentType.intersects : ContainmentType.contains;
            })
            .add([BoundingSphere], function (this: BoundingFrustum, sphere) {
                let intersects = false;
                const planeCount = BoundingFrustum.#planeCount;
                for (let i = 0; i < planeCount; ++i) {
                    if (i === 1 && this.#unbounded) continue;
                    let planeIntersectionType = sphere.intersects(this.#planes[i]);
                    switch (planeIntersectionType) {
                        case PlaneIntersectionType.front:
                            return ContainmentType.disjoint;
                        case PlaneIntersectionType.intersecting:
                            intersects = true;
                            break;
                    }
                }
                return intersects ? ContainmentType.intersects : ContainmentType.contains;
            })
            .add([Vector3], function (this: BoundingFrustum, point) {
                const planeCount = BoundingFrustum.#planeCount;
                for (let i = 0; i < planeCount; ++i) {
                    let plane = this.#planes[i];
                    if (point.x * plane.normal.x + point.y * plane.normal.y + point.z * plane.normal.z + plane.d > 0) {
                        return ContainmentType.disjoint;
                    }
                }
                return ContainmentType.contains;
            }).compile();

        return BoundingFrustum.prototype.contains.apply(this, params);
    }

    /**
     * 确定指定的 BoundingFrustum 是否等于当前 BoundingFrustum。
     * @param other 用于与当前 BoundingFrustum 比较的 BoundingFrustum。
     * @returns 投影约定（逆 Z、对称深度）与矩阵是否均相等。
     */
    public equals(other: BoundingFrustum): boolean;
    /**
     * 相等比较重载实现，按参数类型分派；非 BoundingFrustum 参数返回 false。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定的 BoundingFrustum 是否等于当前 BoundingFrustum。
     */
    public equals(...params: any): any {
        BoundingFrustum.prototype.equals = overload([BoundingFrustum], function (this: BoundingFrustum, other) {
            return this.#reverseZ === other.#reverseZ && this.#symmetricDepth === other.#symmetricDepth && this.#matrix.equals(other.#matrix);
        }).any(() => false).compile();

        return BoundingFrustum.prototype.equals.apply(this, params);
    }

    /**
     * 获取组成 BoundingFrustum 角点的数据点数组。
     * @returns 包含 8 个角点副本的新 List；无限远视锥没有有限角点，会抛出 `RangeError`。
     */
    public getCorners(): List<Vector3>;
    /**
     * 获取组成 BoundingFrustum 角点的数据点数组，并写入提供的列表。
     * @param corners 至少具备 8 个 Vector3 数据点的现有数组；前 8 个元素会被原地写入角点坐标，缺失元素时自动补建 Vector3。
     */
    public getCorners(corners: List<Vector3>): void;
    /**
     * 角点获取重载实现，按是否提供 `corners` 分派到返回新列表或原地写入两种方式；无限远视锥会抛出 `RangeError`。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `corners` 时返回包含 8 个角点的新 List；提供 `corners` 时返回 `undefined`。
     */
    public getCorners(...params: any): any {
        BoundingFrustum.prototype.getCorners = overload()
            .add([], function (this: BoundingFrustum) {
                if (this.#unbounded) throw new RangeError('无限远视锥没有八个有限角点。');
                return new List(Vector3, this.#corners.map(p => new Vector3(p.x, p.y, p.z)));
            })
            .add([List.T(Vector3)], function (this: BoundingFrustum, corners) {
                if (this.#unbounded) throw new RangeError('无限远视锥没有八个有限角点。');
                if (corners.length < BoundingFrustum.cornerCount) {
                    throw new RangeError("corners 的长度小于 BoundingFrustum.cornerCount。");
                }

                for (let i = 0; i < this.#corners.length; i++) {
                    const source = this.#corners[i];
                    const target = corners[i] ??= new Vector3();
                    target.x = source.x;
                    target.y = source.y;
                    target.z = source.z;
                }
            }).compile() as typeof BoundingFrustum.prototype.getCorners;

        return BoundingFrustum.prototype.getCorners.apply(this, params);
    }

    /**
     * 检查当前 BoundingFrustum 是否与指定的 Plane 相交。
     * @param plane 用于相交检查的 Plane。
     * @returns 指示视锥位于平面前方、后方还是与平面相交的枚举值。
     */
    public intersects(plane: Plane): PlaneIntersectionType;
    /**
     * 检查当前 BoundingFrustum 是否与指定的 BoundingBox 相交。
     * @param box 用于相交检查的 BoundingBox。
     * @returns 是否相交。
     */
    public intersects(box: BoundingBox): boolean;
    /**
     * 检查当前 BoundingFrustum 是否与指定的 BoundingFrustum 相交。
     * @param frustum 用于相交检查的 BoundingFrustum。
     * @returns 是否相交。
     */
    public intersects(frustum: BoundingFrustum): boolean;
    /**
     * 检查当前 BoundingFrustum 是否与指定的 BoundingSphere 相交。
     * @param sphere 用于相交检查的 BoundingSphere。
     * @returns 是否相交。
     */
    public intersects(sphere: BoundingSphere): boolean;
    /**
     * 检查当前 BoundingFrustum 是否与指定的 Ray 相交。
     * @param ray 用于相交检查的 Ray。
     * @returns 如果相交则返回长度，否则为 null。
     */
    public intersects(ray: Ray): number | null;
    /**
     * 相交检查重载实现，按参数类型分派到 Plane、BoundingBox、BoundingFrustum、BoundingSphere 或 Ray 的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 根据具体重载返回平面相交类型、布尔值或射线相交距离参数（未相交时为 `null`）。
     */
    public intersects(...params: any): any {
        BoundingFrustum.prototype.intersects = overload()
            .add([Plane], function (this: BoundingFrustum, plane) {
                const corners = this.#corners;
                const result = plane.intersects(corners[0]);
                if (result === PlaneIntersectionType.intersecting) return result;
                for (let i = 1; i < corners.length; i++) {
                    if (plane.intersects(corners[i]) !== result) return PlaneIntersectionType.intersecting;
                }
                // 无限远时还要检查由相邻侧面构成的四条无界棱。
                if (this.#unbounded) {
                    const sign = result === PlaneIntersectionType.front ? 1 : -1;
                    for (const side of [this.left, this.right]) {
                        for (const cap of [this.top, this.bottom]) {
                            const edge = Vector3.cross(side.normal, cap.normal);
                            const inward = Vector3.dot(edge, this.near.normal) < 0 ? 1 : -1;
                            if (sign * inward * Vector3.dot(plane.normal, edge) < 0) return PlaneIntersectionType.intersecting;
                        }
                    }
                }
                return result;
            })
            .add([BoundingBox], function (this: BoundingFrustum, box) {
                return this.contains(box) !== ContainmentType.disjoint;
            })
            .add([BoundingFrustum], function (this: BoundingFrustum, frustum) {
                return this.contains(frustum) !== ContainmentType.disjoint;
            })
            .add([BoundingSphere], function (this: BoundingFrustum, sphere) {
                return this.contains(sphere) !== ContainmentType.disjoint;
            })
            .add([Ray], function (this: BoundingFrustum, ray) {
                // 外法线半空间 n·(p + t d) + D <= 0 的交集。
                const p = ray.position, d = ray.direction;
                const length = Math.hypot(d.x, d.y, d.z);
                if (!Number.isFinite(length)) return null;
                const divisor = length || 1;
                const dx = d.x / divisor, dy = d.y / divisor, dz = d.z / divisor;
                let enter = 0, exit = Infinity;
                for (const plane of this.#planes) {
                    const n = plane.normal;
                    const origin = n.x * p.x + n.y * p.y + n.z * p.z + plane.d;
                    const slope = n.x * dx + n.y * dy + n.z * dz;
                    if (slope === 0) {
                        if (origin > 0) return null;
                    } else if (slope < 0) enter = Math.max(enter, -origin / slope);
                    else exit = Math.min(exit, -origin / slope);
                    if (exit < enter) return null;
                }
                return enter;
            }).compile() as typeof BoundingFrustum.prototype.intersects;

        return BoundingFrustum.prototype.intersects.apply(this, params);
    }

    /**
     * 返回当前 BoundingFrustum 的字符串表示。
     * @returns 当前 BoundingFrustum 的 JSON 字符串表示。
     */
    public toString(): string;
    /**
     * 字符串转换重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前 BoundingFrustum 的 JSON 字符串表示。
     */
    public toString(...params: any): any {
        BoundingFrustum.prototype.toString = overload([], function (this: BoundingFrustum) {
            return JSON.stringify(this);
        }).compile();

        return BoundingFrustum.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 BoundingFrustum 的 JSON 表示形式。
     * @returns 包含六个裁剪面字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    public toJSON(): object {
        return {
            /** 近裁剪面。 */
            near: this.near,
            /** 远裁剪面。 */
            far: this.far,
            /** 左侧裁剪面。 */
            left: this.left,
            /** 右侧裁剪面。 */
            right: this.right,
            /** 顶部裁剪面。 */
            top: this.top,
            /** 底部裁剪面。 */
            bottom: this.bottom
        };
    }
}
