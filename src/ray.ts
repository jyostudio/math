import overload from "@jyostudio/overload";
import { lazyCheckSetterType } from "@jyostudio/overload/decorator";
import { BoundingBox } from "./bounding-box.js";
import BoundingFrustum from "./bounding-frustum.js";
import { BoundingSphere } from "./bounding-sphere.js";
import { Plane } from "./plane.js";
import { Vector3 } from "./vector3.js";
import type { Vector2 } from "./vector2.js";
import type { Matrix } from "./matrix.js";
import type { Viewport } from "./viewport.js";

/** 射线与几何体求交后的命中信息。 */
export interface RayIntersection {
    /** 起点到交点的世界空间距离。 */
    distance: number;
    /** `position + direction * t` 中的系数。 */
    t: number;
    /** 世界空间中的交点坐标。 */
    point: Vector3;
}

/** 射线可检测的目标几何体类型。 */
type Target = BoundingBox | BoundingSphere | BoundingFrustum | Plane;
export type { Target as RayTarget };

const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 定义一条射线。
 * @class
 */
export default class Ray {
    /**
     * Ray 的方向，不要求是单位向量。
     */
    #direction: Vector3 | null = null;

    /**
     * 获取 Ray 的方向。
     * @returns 当前的方向向量，不要求为单位向量。
     */
    public get direction(): Vector3 {
        return this.#direction!;
    }

    /**
     * 设置 Ray 的方向。
     * @param value 新的方向向量，直接保存其引用而不复制，不要求为单位向量。
     */
    @lazyCheckSetterType(() => Vector3)
    public set direction(value: Vector3) {
        this.#direction = value;
    }

    /**
     * Ray 的起点。
     */
    #position: Vector3 | null = null;

    /**
     * 获取 Ray 的起点。
     * @returns 当前的起点向量。
     */
    public get position(): Vector3 {
        return this.#position!;
    }

    /**
     * 设置 Ray 的起点。
     * @param value 新的起点向量，直接保存其引用而不复制。
     */
    @lazyCheckSetterType(() => Vector3)
    public set position(value: Vector3) {
        this.#position = value;
    }

    /**
     * 新建一个空的 Ray 实例，起点和方向均为零向量。
     */
    constructor();
    /**
     * 新建 Ray 实例。
     * @param position Ray 的起始点。
     * @param direction 描述 Ray 方向的矢量。相交距离不随其长度变化。
     */
    constructor(position: Vector3, direction: Vector3);
    /**
     * 创建 Ray 实例，实参交由重载构造函数分发。
     * @param params 按重载签名接收的实参列表：无参时使用零向量，或依次为起点与方向。
     */
    constructor(...params: any) {
        Ray[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 结构化构造函数。
     * @returns Ray 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"]() {
        return new Ray();
    }

    /**
     * 编译重载构造函数并将本次构造参数分发给匹配的重载。
     * @param params 按重载签名接收的实参列表：无参时使用零向量，或依次为起点与方向。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        Ray[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function (this: Ray) {
                this.#position = Vector3.zero;
                this.#direction = Vector3.zero;
            })
            .add([Vector3, Vector3], function (this: Ray, position, direction) {
                this.#position = position;
                this.#direction = direction;
            }).compile();

        return Ray[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 依次迭代射线的起点与方向。
     * @returns 依次产出起点与方向的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<Vector3> {
        yield this.#position!;
        yield this.#direction!;
    }

    /**
     * 从视口的近裁剪面向远处发出射线。
     * @param point 屏幕空间坐标点。
     * @param viewport 定义屏幕坐标映射的视口。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @returns 由视口计算得到、从近裁剪面发出的射线。
     */
    static fromScreenPoint(point: Vector2, viewport: Viewport, view: Matrix, projection: Matrix): Ray {
        return viewport.screenPointToRay(point, view, projection);
    }

    /**
     * 从归一化视口坐标创建射线，左上角为 (0,0)。
     * @param point 归一化视口坐标，左上角为 `(0, 0)`。
     * @param viewport 定义视口坐标映射的视口。
     * @param view 视图矩阵。
     * @param projection 投影矩阵。
     * @returns 由视口计算得到的射线。
     */
    static fromViewportPoint(point: Vector2, viewport: Viewport, view: Matrix, projection: Matrix): Ray {
        return viewport.viewportPointToRay(point, view, projection);
    }

    /**
     * 按射线参数（非距离）计算点。
     * @param t 射线参数，与方向向量长度成比例；方向归一化时才等于世界距离。
     * @param result 接收结果的输出向量，默认新建 `Vector3`；会被写入并返回。
     * @returns 点 `position + direction * t`。
     */
    at(t: number, result = new Vector3()): Vector3 {
        const p = this.position, d = this.direction;
        result.x = p.x + t * d.x;
        result.y = p.y + t * d.y;
        result.z = p.z + t * d.z;
        return result;
    }

    /**
     * 成功时一次性写入距离、射线参数和命中点；失败不修改 result。
     * @param target 待求交的目标几何体：包围盒、包围球、包围视锥或平面。
     * @param result 接收命中信息的对象；成功时写入 `distance`、`t` 并改写其 `point`。
     * @returns 相交时返回 `true`；不相交时返回 `false` 且不修改 `result`。
     */
    tryIntersect(target: Target, result: RayIntersection): boolean {
        const distance = this.intersects(target);
        if (distance === null) return false;
        const d = this.direction;
        const t = distance === 0 ? 0 : distance / Math.hypot(d.x, d.y, d.z);
        this.at(t, result.point);
        result.distance = distance;
        result.t = t;
        return true;
    }

    /**
     * 确定指定的 Ray 是否等于当前 Ray。
     * @param other 用于与当前 Ray 比较的 Ray。
     * @returns 是否相等。
     */
    public ["=="](other: Ray): boolean;
    /**
     * 以重载方式比较当前 Ray 与指定 Ray 是否相等。
     * @param params 按重载签名接收的实参列表，首项为用于比较的 Ray。
     * @returns 是否相等；传入非 Ray 实参时返回 `false`。
     */
    public ["=="](...params: any): any {
        return this.equals.apply(this, params);
    }

    /**
     * 确定指定的 Ray 是否不等于当前 Ray。
     * @param other 用于与当前 Ray 比较的 Ray。
     * @returns 是否不相等。
     */
    public ["!="](other: Ray): boolean;
    /**
     * 以重载方式比较当前 Ray 与指定 Ray 是否不相等。
     * @param params 按重载签名接收的实参列表，首项为用于比较的 Ray。
     * @returns 是否不相等；传入非 Ray 实参时返回 `true`。
     */
    public ["!="](...params: any): any {
        return !this.equals.apply(this, params);
    }

    /**
     * 检查 Ray 是否与指定的 BoundingBox 相交。
     * @param box 要检查与 Ray 是否相交的 BoundingBox。
     * @returns 如果相交则返回长度，否则为 null。
     */
    public intersects(box: BoundingBox): number | null;
    /**
     * 检查 Ray 是否与指定的 BoundingFrustum 相交。
     * @param frustum 检查与 Ray 之间交集的 BoundingFrustum。
     * @returns 如果相交则返回长度，否则为 null。
     */
    public intersects(frustum: BoundingFrustum): number | null;
    /**
     * 检查 Ray 是否与指定的 BoundingSphere 相交。
     * @param sphere 检查与 Ray 的相交性的 BoundingSphere。
     * @returns 如果相交则返回长度，否则为 null。
     */
    public intersects(sphere: BoundingSphere): number | null;
    /**
     * 确定该 Ray 是否与指定的 Plane 相交。
     * @param plane 用于计算与该 Ray 交集的 Plane。
     * @returns 如果相交则返回长度，否则为 null。
     */
    public intersects(plane: Plane): number | null;
    /**
     * 检查 Ray 是否与指定的目标几何体相交。
     * @param target 要检查与 Ray 是否相交的目标几何体。
     * @returns 如果相交则返回长度，否则为 null。
     */
    public intersects(target: Target): number | null;
    /**
     * 以重载方式检测 Ray 与目标几何体的相交情况。
     * @param params 按重载签名接收的实参列表，首项为包围盒、包围视锥、包围球或平面。
     * @returns 如果相交则返回自起点沿归一化方向到首个交点的距离，否则为 null。
     */
    public intersects(...params: any): any {
        Ray.prototype.intersects = overload()
            .add([BoundingBox], function (this: Ray, box) {
                let tMin = 0;
                let tMax = Infinity;
                const positionX = this.#position!.x, positionY = this.#position!.y, positionZ = this.#position!.z;
                const directionX = this.#direction!.x, directionY = this.#direction!.y, directionZ = this.#direction!.z;
                const length = Math.hypot(directionX, directionY, directionZ);
                if (!Number.isFinite(length)) return null;

                /**
                 * 用平板法更新单个坐标轴上的射线参数区间。
                 * @param position 射线起点在该轴上的坐标。
                 * @param direction 射线单位方向在该轴上的分量。
                 * @param min 包围盒在该轴上的最小值。
                 * @param max 包围盒在该轴上的最大值。
                 * @returns 该轴仍可能相交时返回 `true`；轴平行且起点在盒外，或参数区间失效时返回 `false`。
                 */
                const checkAxis = (position: number, direction: number, min: number, max: number): boolean => {
                    if (direction === 0) {
                        if (position < min || position > max) return false;
                    } else {
                        let t1 = (min - position) / direction;
                        let t2 = (max - position) / direction;
                        if (t1 > t2) [t1, t2] = [t2, t1];
                        if (t1 > tMin) tMin = t1;
                        if (t2 < tMax) tMax = t2;
                        if (tMin > tMax) return false;
                    }
                    return true;
                };

                const divisor = length || 1;
                if (!checkAxis(positionX, directionX / divisor, box.min.x, box.max.x) ||
                    !checkAxis(positionY, directionY / divisor, box.min.y, box.max.y) ||
                    !checkAxis(positionZ, directionZ / divisor, box.min.z, box.max.z)) {
                    return null;
                }

                return tMin;
            })
            .add([BoundingFrustum], function (this: Ray, frustum) {
                return frustum.intersects(this);
            })
            .add([BoundingSphere], function (this: Ray, sphere) {
                const p = this.position, d = this.direction, center = sphere.center;
                const x = center.x - p.x, y = center.y - p.y, z = center.z - p.z;
                if (Math.hypot(x, y, z) <= sphere.radius) return 0;
                const length = Math.hypot(d.x, d.y, d.z);
                if (!length || !Number.isFinite(length)) return null;
                const u = d.x / length, v = d.y / length, w = d.z / length;
                const along = x * u + y * v + z * w;
                if (along < 0) return null;
                // 用叉积求垂距，避免远距离近切线情况下两个大平方数相减。
                const h = Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u);
                if (h > sphere.radius) return null;
                return Math.max(0, along - Math.sqrt((sphere.radius - h) * (sphere.radius + h)));
            })
            .add([Plane], function (this: Ray, plane) {
                const d = this.direction, n = plane.normal;
                const length = Math.hypot(d.x, d.y, d.z);
                if (!length || !Number.isFinite(length)) return null;
                const den = d.x / length * n.x + d.y / length * n.y + d.z / length * n.z;
                if (Math.abs(den) <= Number.EPSILON * Math.hypot(n.x, n.y, n.z)) return null;
                const result = (-plane.d - Vector3.dot(n, this.position)) / den;
                return result >= 0 ? Math.max(0, result) : null;
            }).compile();

        return Ray.prototype.intersects.apply(this, params);
    }

    /**
     * 确定指定的 Ray 是否等于当前 Ray。
     * @param other 用于与当前 Ray 比较的 Ray。
     * @returns 是否相等。
     */
    public equals(other: Ray): boolean;
    /**
     * 以重载方式判断两条 Ray 是否具有相同的起点与方向。
     * @param params 按重载签名接收的实参列表，首项为用于比较的 Ray。
     * @returns 起点与方向均相等时返回 `true`；传入非 Ray 实参时返回 `false`。
     */
    public equals(...params: any): any {
        Ray.prototype.equals = overload([Ray], function (this: Ray, other) {
            return this.#direction!.equals(other.#direction!) && this.#position!.equals(other.#position!);
        }).any(() => false).compile();

        return Ray.prototype.equals.apply(this, params);
    }

    /**
     * 返回呈现当前 Ray 的 String。
     * @returns 呈现当前 Ray 的 String。
     */
    public toString(): string;
    /**
     * 以重载方式返回当前 Ray 的 JSON 字符串表示。
     * @param params 按重载签名接收的实参列表，应为空。
     * @returns 包含 `position` 与 `direction` 字段的 JSON 字符串。
     */
    public toString(...params: any): any {
        Ray.prototype.toString = overload([], function (this: Ray) {
            return JSON.stringify(this);
        }).compile();

        return Ray.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 Ray 的 JSON 表示形式。
     * @returns 当前 Ray 的 JSON 表示形式。
     */
    public toJSON() {
        return {
            /** 射线起点。 */
            position: this.#position,
            /** 射线方向。 */
            direction: this.#direction
        };
    }
}
