import type { WithResult } from "./internal/overload.js";
import List from "@jyostudio/list";
import { requireElement } from "./internal/list.js";
import overload from "@jyostudio/overload";
import { checkSetterType, lazyCheckSetterType } from "@jyostudio/overload/decorator";
import { BoundingBox } from "./bounding-box.js";
import BoundingFrustum from "./bounding-frustum.js";
import ContainmentType from "./containment-type.js";
import { Matrix } from "./matrix.js";
import { Plane } from "./plane.js";
import PlaneIntersectionType from "./plane-intersection-type.js";
import Ray from "./ray.js";
import { Vector3 } from "./vector3.js";

const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 计算一维区间两端点到给定中心的最大距离平方，NaN 距离按另一端点处理。
 * @param center 中心点在该轴上的坐标。
 * @param min 区间在该轴上的最小坐标。
 * @param max 区间在该轴上的最大坐标。
 * @returns 中心到两端点距离平方中的较大值；任一端点距离为 NaN 时返回另一端的距离平方，两者均为 NaN 时返回 NaN。
 */
function farthestDistanceSquared(center: number, min: number, max: number): number {
    const a = (center - min) ** 2, b = (center - max) ** 2;
    // 与逐角点比较一致：NaN 距离不会被判定为球外。
    return Number.isNaN(a) ? b : Number.isNaN(b) ? a : Math.max(a, b);
}

/**
 * 定义一个球体。
 * @class
 */
export class BoundingSphere {
    /**
     * 球体的中心点。
     */
    #center: Vector3 = null!;

    /**
     * 获取球体的中心点。
     * @returns 当前球心 Vector3 的引用。
     */
    public get center(): Vector3 {
        return this.#center;
    }

    /**
     * 设置球体的中心点。
     * @param value 新的球心，直接保存引用而不复制。
     */
    @lazyCheckSetterType(() => Vector3)
    public set center(value: Vector3) {
        this.#center = value;
    }

    /**
     * 球形半径。
     */
    #radius = 0;

    /**
     * 获取球形半径。
     * @returns 当前球体半径。
     */
    public get radius(): number {
        return this.#radius;
    }

    /**
     * 设置球形半径。
     * @param value 新的球体半径。
     */
    @checkSetterType(Number)
    public set radius(value: number) {
        this.#radius = value;
    }

    /**
     * 新建一个空的 BoundingSphere 实例。
     */
    constructor();
    /**
     * 新建 BoundingSphere 实例。
     * @param center 创建球形点。
     * @param radius 球形半径。
     */
    constructor(center: Vector3, radius: number);
    /**
     * 按重载签名转发构造参数，初始化新的 BoundingSphere 实例。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        BoundingSphere[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 结构化构造函数。
     * @returns 一个新的空 BoundingSphere 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"](): BoundingSphere {
        return new BoundingSphere();
    }

    /**
     * 构造重载分派器，支持无参或由球心与半径构造。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        BoundingSphere[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function (this: BoundingSphere) {
                this.#center = Vector3.zero;
                this.#radius = 0;
            })
            .add([Vector3, Number], function (this: BoundingSphere, center, radius) {
                this.#center = center;
                this.#radius = radius;
            }).compile();

        return BoundingSphere[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 按球心、半径的顺序迭代球体数据。
     * @returns 依次产出 center 与 radius 的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<Vector3 | number> {
        yield this.#center;
        yield this.#radius;
    }

    /**
     * 创建可包含一个指定 BoundingBox 的最小 BoundingSphere。
     * @param box 用于创建 BoundingSphere 的 BoundingBox。
     * @returns 包含该包围盒的新 BoundingSphere 实例。
     */
    public static createFromBoundingBox(box: BoundingBox): BoundingSphere;
    /**
     * 创建可包含一个指定 BoundingBox 的最小 BoundingSphere，并将结果写入现有实例。
     * @param box 用于创建 BoundingSphere 的 BoundingBox。
     * @param result [OutAttribute] 接收创建结果的 BoundingSphere，会被原地写入。
     */
    public static createFromBoundingBox(box: BoundingBox, result: BoundingSphere): void;
    /**
     * 从 BoundingBox 创建 BoundingSphere 的重载实现，按是否提供 `result` 分派到对应重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新的 BoundingSphere 实例；提供 `result` 时返回 `undefined`。
     */
    public static createFromBoundingBox(...params: any): any {
        BoundingSphere.createFromBoundingBox = overload()
            .add([BoundingBox], function (box) {
                const center = new Vector3(
                    (box.min.x + box.max.x) / 2.0,
                    (box.min.y + box.max.y) / 2.0,
                    (box.min.z + box.max.z) / 2.0
                );

                const radius = Vector3.distance(center, box.max);

                return new BoundingSphere(center, radius);
            })
            .add([BoundingBox, BoundingSphere], function (box, result) {
                result.center = new Vector3(
                    (box.min.x + box.max.x) / 2.0,
                    (box.min.y + box.max.y) / 2.0,
                    (box.min.z + box.max.z) / 2.0
                );

                result.radius = Vector3.distance(result.center, box.max);
            }).compile() as typeof BoundingSphere.createFromBoundingBox;

        return BoundingSphere.createFromBoundingBox.apply(this, params);
    }

    /**
     * 创建可包含一个指定 BoundingFrustum 的最小 BoundingSphere。
     * @param frustum 用于创建 BoundingSphere 的 BoundingFrustum。
     * @returns 包含该视锥所有角点的新 BoundingSphere 实例。
     */
    public static createFromFrustum(frustum: BoundingFrustum): BoundingSphere;
    /**
     * 从 BoundingFrustum 创建 BoundingSphere 的重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 包含该视锥所有角点的新 BoundingSphere 实例。
     */
    public static createFromFrustum(...params: any): any {
        BoundingSphere.createFromFrustum = overload([BoundingFrustum], function (frustum) {
            return BoundingSphere.createFromPoints(frustum.getCorners());
        }).compile();

        return BoundingSphere.createFromFrustum.apply(this, params);
    }

    /**
     * 创建一个可包含指定的点列表的 BoundingSphere。
     * @param points BoundingSphere 必须包含的点的列表，不能为空，否则抛出 `Error`。
     * @returns 包含所有给定点的 BoundingSphere 实例。
     */
    public static createFromPoints(points: List<Vector3>): BoundingSphere;
    /**
     * 从点列表创建 BoundingSphere 的重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 包含所有给定点的 BoundingSphere 实例。
     */
    public static createFromPoints(...params: any): any {
        BoundingSphere.createFromPoints = overload([List.T(Vector3)], function (points) {
            if (points.length === 0) {
                throw new Error("points 中应至少包含一个点。");
            }

            let minX = Infinity, minY = Infinity, minZ = Infinity;
            let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
            const get = points.get, length = points.length;
            for (let i = 0; i < length; ++i) {
                const { x, y, z } = requireElement(get(i));
                minX = Math.min(minX, x);
                maxX = Math.max(maxX, x);
                minY = Math.min(minY, y);
                maxY = Math.max(maxY, y);
                minZ = Math.min(minZ, z);
                maxZ = Math.max(maxZ, z);
            }

            // 按原有规则选取初始轴，跨度相等时保留 X 轴回退行为。
            const sqDistX = (minX - maxX) ** 2;
            const sqDistY = (minY - maxY) ** 2;
            const sqDistZ = (minZ - maxZ) ** 2;
            let cx = 0, cy = 0, cz = 0, extent;
            if (sqDistY > sqDistX && sqDistY > sqDistZ) {
                cy = (minY + maxY) * 0.5;
                extent = maxY - cy;
            } else if (sqDistZ > sqDistX && sqDistZ > sqDistY) {
                cz = (minZ + maxZ) * 0.5;
                extent = maxZ - cz;
            } else {
                cx = (minX + maxX) * 0.5;
                extent = maxX - cx;
            }

            let radius = Math.sqrt(extent ** 2);
            let sqRadius = radius * radius;

            for (let i = 0; i < length; ++i) {
                const { x, y, z } = requireElement(get(i));
                const dx = x - cx, dy = y - cy, dz = z - cz;
                const sqDist = dx ** 2 + dy ** 2 + dz ** 2;
                if (sqDist > sqRadius) {
                    const invDistance = 1 / Math.sqrt(sqDist);
                    cx = (cx - dx * invDistance * radius + x) * 0.5;
                    cy = (cy - dy * invDistance * radius + y) * 0.5;
                    cz = (cz - dz * invDistance * radius + z) * 0.5;
                    // 使用舍入后的球心计算半径，避免边界点改变后续扩张顺序。
                    radius = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2);
                    sqRadius = radius * radius;
                }
            }

            return new BoundingSphere(new Vector3(cx, cy, cz), radius);
        }).compile();

        return BoundingSphere.createFromPoints.apply(this, params);
    }

    /**
     * 计算包含两个球体的最小包围球；提供 `result` 时原地写入并复用该实例。
     * @param original 参与合并的第一个球体。
     * @param additional 参与合并的第二个球体。
     * @param result 可选的输出球体；提供时会被原地写入并作为返回值。
     * @returns 合并后的 BoundingSphere 实例（提供 `result` 时即 `result`）。
     */
    static #merge(original: BoundingSphere, additional: BoundingSphere, result?: BoundingSphere): BoundingSphere {
        const a = original.#center, b = additional.#center;
        const r1 = original.#radius, r2 = additional.#radius;
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        const distance = Math.sqrt(dx ** 2 + dy ** 2 + dz ** 2);
        let center, radius;
        if (distance <= r1 + r2 && distance <= r1 - r2) {
            center = a;
            radius = r1;
        } else if (distance <= r1 + r2 && distance <= r2 - r1) {
            center = b;
            radius = r2;
        } else {
            const leftRadius = Math.max(r1 - distance, r2);
            const rightRadius = Math.max(r1 + distance, r2);
            const adjustmentFactor = (leftRadius - rightRadius) / (2 * distance);
            center = new Vector3(
                a.x + (dx + dx * adjustmentFactor),
                a.y + (dy + dy * adjustmentFactor),
                a.z + (dz + dz * adjustmentFactor)
            );
            radius = (leftRadius + rightRadius) / 2;
        }

        if (!result) return new BoundingSphere(center, radius);
        result.#center = center;
        result.#radius = radius;
        return result;
    }

    /**
     * 创建包含两个指定 BoundingSphere 实例的 BoundingSphere。
     * 省略 `result` 时返回新实例；传入 `result` 时原地写入并返回 `void`。
     * @param original 要合并的 BoundingSphere。
     * @param additional 要合并的另一个 BoundingSphere。
     * @param result [OutAttribute] 接收合并结果的 BoundingSphere，会被原地写入。
     * @returns 省略 `result` 时返回合并后的新 BoundingSphere 实例；提供 `result` 时返回 `void`。
     */
    public static createMerged: WithResult<[original: BoundingSphere, additional: BoundingSphere], BoundingSphere> =
        overload()
            .add([BoundingSphere, BoundingSphere], function (original, additional) {
                return BoundingSphere.#merge(original, additional);
            })
            .add([BoundingSphere, BoundingSphere, BoundingSphere], function (original, additional, result) {
                BoundingSphere.#merge(original, additional, result);
            }).compile();

    /**
     * 确定指定的 BoundingSphere 是否等于当前 BoundingSphere。
     * @param other 用于与当前 BoundingSphere 比较的 BoundingSphere。
     * @returns 两个 BoundingSphere 是否相等。
     */
    public ["=="](other: BoundingSphere): boolean;
    /**
     * 相等运算符重载实现，将实参转发给 `equals` 进行比较。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 BoundingSphere 是否相等。
     */
    public ["=="](...params: any): any {
        return this.equals.apply(this, params);
    }

    /**
     * 确定指定的 BoundingSphere 是否不等于当前 BoundingSphere。
     * @param other 用于与当前 BoundingSphere 比较的 BoundingSphere。
     * @returns 两个 BoundingSphere 是否不相等。
     */
    public ["!="](other: BoundingSphere): boolean;
    /**
     * 不等运算符重载实现，将实参转发给 `equals` 后取反。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 BoundingSphere 是否不相等。
     */
    public ["!="](...params: any): any {
        return !this.equals.apply(this, params);
    }

    /**
     * 检查当前 BoundingSphere 中是否包含指定的 BoundingBox。
     * @param box 根据当前 BoundingSphere 检查的 BoundingBox。
     * @returns 测试包含结果。
     */
    public contains(box: BoundingBox): ContainmentType;
    /**
     * 检查当前 BoundingSphere 中是否包含指定的 BoundingFrustum。
     * @param frustum 根据当前 BoundingSphere 检查的 BoundingFrustum。
     * @returns 测试包含结果。
     */
    public contains(frustum: BoundingFrustum): ContainmentType;
    /**
     * 检查当前 BoundingSphere 中是否包含指定的 BoundingSphere。
     * @param sphere 根据当前 BoundingSphere 检查的 BoundingSphere。
     * @returns 测试包含结果。
     */
    public contains(sphere: BoundingSphere): ContainmentType;
    /**
     * 检查当前 BoundingSphere 中是否包含指定的点。
     * @param point 根据当前 BoundingSphere 检查的点。
     * @returns 测试包含结果。
     */
    public contains(point: Vector3): ContainmentType;
    /**
     * 包含测试重载实现，按参数类型分派到 BoundingBox、BoundingFrustum、BoundingSphere 或 Vector3 的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 测试包含结果。
     */
    public contains(...params: any): any {
        BoundingSphere.prototype.contains = overload()
            .add([BoundingBox], function (this: BoundingSphere, box) {
                const { x, y, z } = this.#center;
                const min = box.min, max = box.max;
                const sqRadius = this.#radius ** 2;
                // 沿各轴分别取最远端点，等价于检查全部八个角点（含边界）。
                const farthest = farthestDistanceSquared(x, min.x, max.x) +
                    farthestDistanceSquared(y, min.y, max.y) + farthestDistanceSquared(z, min.z, max.z);
                if (!(farthest > sqRadius)) return ContainmentType.contains;

                const dx = x < min.x ? x - min.x : x > max.x ? x - max.x : 0;
                const dy = y < min.y ? y - min.y : y > max.y ? y - max.y : 0;
                const dz = z < min.z ? z - min.z : z > max.z ? z - max.z : 0;
                return dx ** 2 + dy ** 2 + dz ** 2 <= sqRadius ? ContainmentType.intersects : ContainmentType.disjoint;
            })
            .add([BoundingFrustum], function (this: BoundingSphere, frustum) {
                let inside = true;
                const corners = frustum.getCorners();
                for (var i = 0; i < corners.length; i++) {
                    if (this.contains(requireElement(corners[i])) === ContainmentType.disjoint) {
                        inside = false;
                        break;
                    }
                }

                if (inside) return ContainmentType.contains;

                if (frustum.intersects(this)) {
                    return ContainmentType.intersects;
                }

                return ContainmentType.disjoint;
            })
            .add([BoundingSphere], function (this: BoundingSphere, sphere) {
                const sqDistance = Vector3.distanceSquared(sphere.#center, this.#center);
                const radiusSum = sphere.#radius + this.#radius;
                const radiusDiff = this.#radius - sphere.#radius;

                if (sqDistance > radiusSum * radiusSum) return ContainmentType.disjoint;
                else if (radiusDiff >= 0 && sqDistance <= radiusDiff * radiusDiff) return ContainmentType.contains;
                else return ContainmentType.intersects;
            })
            .add([Vector3], function (this: BoundingSphere, point) {
                const sqRadius = this.#radius ** 2;
                const sqDistance = Vector3.distanceSquared(point, this.#center);

                if (sqDistance > sqRadius) return ContainmentType.disjoint;
                else if (sqDistance < sqRadius) return ContainmentType.contains;
                else return ContainmentType.intersects;
            }).compile();

        return BoundingSphere.prototype.contains.apply(this, params);
    }

    /**
     * 确定指定的 BoundingSphere 是否等于当前 BoundingSphere。
     * @param other 用于与当前 BoundingSphere 比较的 BoundingSphere。
     * @returns 球心与半径是否均相等。
     */
    public equals(other: BoundingSphere): boolean;
    /**
     * 相等比较重载实现，按参数类型分派；非 BoundingSphere 参数返回 false。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定的 BoundingSphere 是否等于当前 BoundingSphere。
     */
    public equals(...params: any): any {
        BoundingSphere.prototype.equals = overload([BoundingSphere], function (this: BoundingSphere, other) {
            return this.#center.equals(other.#center) && this.#radius === other.#radius;
        }).any(() => false).compile();

        return BoundingSphere.prototype.equals.apply(this, params);
    }

    /**
     * 检查当前 BoundingSphere 是否与指定的 Plane 相交。
     * @param plane 用于与当前 BoundingSphere 做相交测试的 Plane。
     * @returns 指示球体位于平面前方、后方还是与平面相交的枚举值。
     */
    public intersects(plane: Plane): PlaneIntersectionType;
    /**
     * 检查当前 BoundingSphere 是否与指定的 BoundingBox 相交。
     * @param box 要检查与当前 BoundingSphere 是否相交的 BoundingBox。
     * @returns 是否相交。
     */
    public intersects(box: BoundingBox): boolean;
    /**
     * 检查当前 BoundingSphere 是否与指定的 BoundingFrustum 相交。
     * @param frustum 要检查与当前 BoundingSphere 是否相交的 BoundingFrustum。
     * @returns 是否相交。
     */
    public intersects(frustum: BoundingFrustum): boolean;
    /**
     * 检查当前 BoundingSphere 是否与指定的 BoundingSphere 相交。
     * @param sphere 要检查与当前 BoundingSphere 是否相交的 BoundingSphere。
     * @returns 是否相交。
     */
    public intersects(sphere: BoundingSphere): boolean;
    /**
     * 检查当前 BoundingSphere 是否与指定的 Ray 相交。
     * @param ray 要检查与当前 BoundingSphere 是否相交的 Ray。
     * @returns 如果相交则返回沿射线方向的距离参数，否则为 null。
     */
    public intersects(ray: Ray): number | null;
    /**
     * 相交检查重载实现，按参数类型分派到 Plane、BoundingBox、BoundingFrustum、BoundingSphere 或 Ray 的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 根据具体重载返回平面相交类型、布尔值或射线相交距离（未相交时为 `null`）。
     */
    public intersects(...params: any): any {
        BoundingSphere.prototype.intersects = overload()
            .add([Plane], function (this: BoundingSphere, plane) {
                let distance = Vector3.dot(plane.normal, this.#center);
                distance += plane.d;
                if (distance > this.#radius) return PlaneIntersectionType.front;
                else if (distance < -this.#radius) return PlaneIntersectionType.back;
                else return PlaneIntersectionType.intersecting;
            })
            .add([BoundingBox], function (this: BoundingSphere, box) {
                return box.intersects(this);
            })
            .add([BoundingFrustum], function (this: BoundingSphere, frustum) {
                return frustum.intersects(this);
            })
            .add([BoundingSphere], function (this: BoundingSphere, sphere) {
                const sqDistance = Vector3.distanceSquared(sphere.#center, this.#center);

                if (sqDistance > (sphere.#radius + this.#radius) ** 2) return false;
                else return true;
            })
            .add([Ray], function (this: BoundingSphere, ray) {
                return ray.intersects(this);
            }).compile() as typeof BoundingSphere.prototype.intersects;

        return BoundingSphere.prototype.intersects.apply(this, params);
    }

    /**
     * 使用给定 Matrix 平移和缩放 BoundingSphere。
     * @param matrix 可能包含平移、旋转或均匀缩放的变换矩阵。如果矩阵中存在非均匀缩放、切变或其他异常变换，结果将不正确，因为球体无法保持自身形状。
     * @returns 变换后的新 BoundingSphere 实例。
     */
    public transform(matrix: Matrix): BoundingSphere;
    /**
     * 使用给定 Matrix 平移和缩放 BoundingSphere，并将结果写入现有实例。
     * @param matrix 可能包含平移、旋转或均匀缩放的变换矩阵。如果矩阵中存在非均匀缩放、切变或其他异常变换，结果将不正确，因为球体无法保持自身形状。
     * @param result [OutAttribute] 接收变换结果的 BoundingSphere，会被原地写入。
     */
    public transform(matrix: Matrix, result: BoundingSphere): void;
    /**
     * 变换重载实现，按是否提供 `result` 分派到返回新实例或原地写入两种方式。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回变换后的新 BoundingSphere 实例；提供 `result` 时返回 `undefined`。
     */
    public transform(...params: any): any {
        BoundingSphere.prototype.transform = overload()
            .add([Matrix], function (this: BoundingSphere, matrix) {
                const center = Vector3.transform(this.#center, matrix);

                const m11 = matrix.m11, m12 = matrix.m12, m13 = matrix.m13;
                const m21 = matrix.m21, m22 = matrix.m22, m23 = matrix.m23;
                const m31 = matrix.m31, m32 = matrix.m32, m33 = matrix.m33;

                const max1 = Math.max((m11 * m11) + (m12 * m12) + (m13 * m13),
                    (m21 * m21) + (m22 * m22) + (m23 * m23));
                const max2 = Math.max(max1, (m31 * m31) + (m32 * m32) + (m33 * m33));

                return new BoundingSphere(center, this.#radius * Math.sqrt(max2));
            })
            .add([Matrix, BoundingSphere], function (this: BoundingSphere, matrix, result) {
                result.#center = Vector3.transform(this.#center, matrix);

                const m11 = matrix.m11, m12 = matrix.m12, m13 = matrix.m13;
                const m21 = matrix.m21, m22 = matrix.m22, m23 = matrix.m23;
                const m31 = matrix.m31, m32 = matrix.m32, m33 = matrix.m33;

                const max1 = Math.max((m11 * m11) + (m12 * m12) + (m13 * m13),
                    (m21 * m21) + (m22 * m22) + (m23 * m23));
                const max2 = Math.max(max1, (m31 * m31) + (m32 * m32) + (m33 * m33));

                result.#radius = this.#radius * Math.sqrt(max2);
            }).compile() as typeof BoundingSphere.prototype.transform;

        return BoundingSphere.prototype.transform.apply(this, params);
    }

    /**
     * 返回当前 BoundingSphere 的字符串表示。
     * @returns 当前 BoundingSphere 的 JSON 字符串表示。
     */
    public toString(): string;
    /**
     * 字符串转换重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前 BoundingSphere 的 JSON 字符串表示。
     */
    public toString(...params: any): any {
        BoundingSphere.prototype.toString = overload([], function (this: BoundingSphere) {
            return JSON.stringify(this);
        }).compile();

        return BoundingSphere.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 BoundingSphere 的 JSON 表示形式。
     * @returns 包含 center 和 radius 字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    public toJSON(): object {
        return {
            /** 球心坐标的 JSON 表示。 */
            center: this.#center.toJSON(),
            /** 球体半径。 */
            radius: this.#radius
        };
    }
}

export default BoundingSphere;
