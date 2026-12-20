import type { WithResult } from "./internal/overload.js";
import List from "@jyostudio/list";
import { requireElement } from "./internal/list.js";
import overload from "@jyostudio/overload";
import { lazyCheckSetterType } from "@jyostudio/overload/decorator";
import BoundingFrustum from "./bounding-frustum.js";
import { BoundingSphere } from "./bounding-sphere.js";
import ContainmentType from "./containment-type.js";
import { Plane } from "./plane.js";
import PlaneIntersectionType from "./plane-intersection-type.js";
import Ray from "./ray.js";
import { Vector3 } from "./vector3.js";

const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 定义通过轴对齐的盒形 3D 物体。
 * @class
 */
export class BoundingBox {
    /**
     * 指定 BoundingBox 中的角点总数 (8)。
     * @returns 角点总数，恒为 8。
     */
    public static get cornerCount(): number {
        return 8;
    }

    /**
     * BoundingBox 包含的最多点。
     */
    #max: Vector3 = null!;

    /**
     * 获取 BoundingBox 包含的最多点。
     * @returns 当前最大角点 Vector3 的引用。
     */
    public get max(): Vector3 {
        return this.#max;
    }

    /**
     * 设置 BoundingBox 包含的最多点。
     * @param value 新的最大角点，直接保存引用而不复制。
     */
    @lazyCheckSetterType(() => Vector3)
    public set max(value: Vector3) {
        this.#max = value;
    }

    /**
     * BoundingBox 包含的最少点。
     */
    #min: Vector3 = null!;

    /**
     * 获取 BoundingBox 包含的最少点。
     * @returns 当前最小角点 Vector3 的引用。
     */
    public get min(): Vector3 {
        return this.#min;
    }

    /**
     * 设置 BoundingBox 包含的最少点。
     * @param value 新的最小角点，直接保存引用而不复制。
     */
    @lazyCheckSetterType(() => Vector3)
    public set min(value: Vector3) {
        this.#min = value;
    }

    /**
     * 新建一个空的 BoundingBox 实例。
     */
    constructor();
    /**
     * 创建 BoundingBox 的实例。
     * @param min BoundingBox 包含的最少点。
     * @param max BoundingBox 包含的最多点。
     */
    constructor(min: Vector3, max: Vector3);
    /**
     * 按重载签名转发构造参数，初始化新的 BoundingBox 实例。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        BoundingBox[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 结构化构造函数。
     * @returns 一个新的空 BoundingBox 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"]() {
        return new BoundingBox();
    }

    /**
     * 构造重载分派器，支持无参或由 min、max 两个 Vector3 构造。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        BoundingBox[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function (this: BoundingBox) {
                this.#min = Vector3.zero;
                this.#max = Vector3.zero;
            })
            .add([Vector3, Vector3], function (this: BoundingBox, min, max) {
                this.#min = min;
                this.#max = max;
            }).compile();

        return BoundingBox[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 按 min、max 的顺序迭代 BoundingBox 的两个边界点。
     * @returns 依次产出最小点与最大点的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<Vector3> {
        yield this.#min;
        yield this.#max;
    }

    /**
     * 创建包含一个点组的最小 BoundingBox。
     * @param points BoundingBox 应包含的点的列表，不能为空，否则抛出 `RangeError`。
     * @returns 包含所有给定点的最小 BoundingBox 实例。
     */
    public static createFromPoints(points: List<Vector3>): BoundingBox;
    /**
     * 从点列表创建 BoundingBox 的重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 包含所有给定点的最小 BoundingBox 实例。
     */
    public static createFromPoints(...params: any): any {
        BoundingBox.createFromPoints = overload([List.T(Vector3)], function (points) {
            if (!points.length) throw new RangeError("列表中没有点。");
            let minX = Infinity, minY = Infinity, minZ = Infinity;
            let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
            for (const point of points) {
                const { x, y, z } = requireElement(point);
                minX = minX < x ? minX : x;
                minY = minY < y ? minY : y;
                minZ = minZ < z ? minZ : z;
                maxX = maxX > x ? maxX : x;
                maxY = maxY > y ? maxY : y;
                maxZ = maxZ > z ? maxZ : z;
            }
            return new BoundingBox(new Vector3(minX, minY, minZ), new Vector3(maxX, maxY, maxZ));
        }).compile();

        return BoundingBox.createFromPoints.apply(this, params);
    }

    /**
     * 创建包含指定 BoundingSphere 的最小 BoundingBox。
     * @param sphere 要包含的 BoundingSphere。
     * @returns 包含该球体的最小 BoundingBox 实例。
     */
    public static createFromSphere(sphere: BoundingSphere): BoundingBox;
    /**
     * 创建包含指定 BoundingSphere 的最小 BoundingBox，并将结果写入现有实例。
     * @param sphere 要包含的 BoundingSphere。
     * @param result [OutAttribute] 接收创建结果的 BoundingBox，会被原地写入。
     */
    public static createFromSphere(sphere: BoundingSphere, result: BoundingBox): void;
    /**
     * 从球体创建 BoundingBox 的重载实现，按是否提供 `result` 分派到对应重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `result` 时返回新的 BoundingBox 实例；提供 `result` 时返回 `undefined`。
     */
    public static createFromSphere(...params: any): any {
        BoundingBox.createFromSphere = overload()
            .add([BoundingSphere], function (sphere) {
                const corner = new Vector3(sphere.radius);
                return new BoundingBox(
                    Vector3.subtract(sphere.center, corner),
                    Vector3.add(sphere.center, corner)
                );
            })
            .add([BoundingSphere, BoundingBox], function (sphere, result) {
                const corner = new Vector3(sphere.radius);
                result.min = Vector3.subtract(sphere.center, corner);
                result.max = Vector3.add(sphere.center, corner);
            }).compile() as typeof BoundingBox.createFromSphere;

        return BoundingBox.createFromSphere.apply(this, params);
    }

    /**
     * 创建包含两个指定 BoundingBox 实例的最小 BoundingBox。
     * 省略 `result` 时返回新实例；传入 `result` 时原地写入并返回 `void`。
     * @param original 要包含的一个 BoundingBox。
     * @param additional 要包含的另一个 BoundingBox。
     * @param result [OutAttribute] 接收合并结果的 BoundingBox，会被原地写入。
     * @returns 省略 `result` 时返回合并后的新 BoundingBox 实例；提供 `result` 时返回 `void`。
     */
    public static createMerged: WithResult<[original: BoundingBox, additional: BoundingBox], BoundingBox> =
        overload()
            .add([BoundingBox, BoundingBox], function (original, additional) {
                const oMin = original.#min, oMax = original.#max;
                const aMin = additional.#min, aMax = additional.#max;

                const vec3Min = new Vector3(
                    Math.min(oMin.x, aMin.x),
                    Math.min(oMin.y, aMin.y),
                    Math.min(oMin.z, aMin.z)
                );

                const vec3Max = new Vector3(
                    Math.max(oMax.x, aMax.x),
                    Math.max(oMax.y, aMax.y),
                    Math.max(oMax.z, aMax.z)
                );

                return new BoundingBox(vec3Min, vec3Max);
            })
            .add([BoundingBox, BoundingBox, BoundingBox], function (original, additional, result) {
                const oMin = original.#min, oMax = original.#max;
                const aMin = additional.#min, aMax = additional.#max;

                result.min = new Vector3(
                    Math.min(oMin.x, aMin.x),
                    Math.min(oMin.y, aMin.y),
                    Math.min(oMin.z, aMin.z)
                );

                result.max = new Vector3(
                    Math.max(oMax.x, aMax.x),
                    Math.max(oMax.y, aMax.y),
                    Math.max(oMax.z, aMax.z)
                );
            }).compile();

    /**
     * 确定指定的 BoundingBox 是否等于当前 BoundingBox。
     * @param other 用于与当前 BoundingBox 比较的 BoundingBox。
     * @returns 两个 BoundingBox 是否相等。
     */
    public ["=="](other: BoundingBox): boolean;
    /**
     * 相等运算符重载实现，将实参转发给 `equals` 进行比较。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 BoundingBox 是否相等。
     */
    public ["=="](...params: any): any {
        return this.equals.apply(this, params);
    }

    /**
     * 确定指定的 BoundingBox 是否不等于当前 BoundingBox。
     * @param other 用于与当前 BoundingBox 比较的 BoundingBox。
     * @returns 两个 BoundingBox 是否不相等。
     */
    public ["!="](other: BoundingBox): boolean;
    /**
     * 不等运算符重载实现，将实参转发给 `equals` 后取反。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 BoundingBox 是否不相等。
     */
    public ["!="](...params: any): any {
        return !this.equals.apply(this, params);
    }

    /**
     * 测试 BoundingBox 中是否包含其他 BoundingBox。
     * @param box 用于重叠测试的 BoundingBox。
     * @returns 测试包含的结果。
     */
    public contains(box: BoundingBox): ContainmentType;
    /**
     * 测试 BoundingBox 中是否包含 BoundingFrustum。
     * @param frustum 用于重叠测试的 BoundingFrustum。
     * @returns 测试包含的结果。
     */
    public contains(frustum: BoundingFrustum): ContainmentType;
    /**
     * 测试 BoundingBox 中是否包含 BoundingSphere。
     * @param sphere 用于重叠测试的 BoundingSphere。
     * @returns 测试包含的结果。
     */
    public contains(sphere: BoundingSphere): ContainmentType;
    /**
     * 测试 BoundingBox 中是否包含点。
     * @param point 用于重叠测试的点。
     * @returns 测试包含的结果。
     */
    public contains(point: Vector3): ContainmentType;
    /**
     * 包含测试重载实现，按参数类型分派到 BoundingBox、BoundingFrustum、BoundingSphere 或 Vector3 的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 测试包含的结果。
     */
    public contains(...params: any): any {
        BoundingBox.prototype.contains = overload()
            .add([BoundingBox], function (this: BoundingBox, box) {
                const bMin = box.#min, bMax = box.#max;
                const min = this.#min, max = this.#max;
                if (bMax.x < min.x ||
                    bMin.x > max.x ||
                    bMax.y < min.y ||
                    bMin.y > max.y ||
                    bMax.z < min.z ||
                    bMin.z > max.z) {
                    return ContainmentType.disjoint;
                }


                if (bMin.x >= min.x &&
                    bMax.x <= max.x &&
                    bMin.y >= min.y &&
                    bMax.y <= max.y &&
                    bMin.z >= min.z &&
                    bMax.z <= max.z) {
                    return ContainmentType.contains;
                }

                return ContainmentType.intersects;
            })
            .add([BoundingFrustum], function (this: BoundingBox, frustum) {
                const corners = frustum.getCorners();
                let i;
                for (i = 0; i < corners.length; i++) {
                    if (this.contains(requireElement(corners[i])) === ContainmentType.disjoint) {
                        break;
                    }
                }

                if (i === corners.length) {
                    return ContainmentType.contains;
                }

                if (this.intersects(frustum)) {
                    return ContainmentType.intersects;
                }

                return ContainmentType.disjoint;
            })
            .add([BoundingSphere], function (this: BoundingBox, sphere) {
                const r = sphere.radius;
                const sphereCenter = sphere.center;
                const cx = sphereCenter.x, cy = sphereCenter.y, cz = sphereCenter.z;
                const minx = this.#min.x, miny = this.#min.y, minz = this.#min.z;
                const maxx = this.#max.x, maxy = this.#max.y, maxz = this.#max.z;

                if (cx - minx >= r && cy - miny >= r && cz - minz >= r &&
                    maxx - cx >= r && maxy - cy >= r && maxz - cz >= r) {
                    return ContainmentType.contains;
                }

                let dmin = 0;
                const coords = [
                    { c: cx, min: minx, max: maxx },
                    { c: cy, min: miny, max: maxy },
                    { c: cz, min: minz, max: maxz }
                ];

                for (const { c, min, max } of coords) {
                    let e = c - min;
                    if (e < 0) {
                        if (e < -r) {
                            return ContainmentType.disjoint;
                        }
                        dmin += e * e;
                    } else {
                        e = c - max;
                        if (e > 0) {
                            if (e > r) {
                                return ContainmentType.disjoint;
                            }
                            dmin += e * e;
                        }
                    }
                }

                if (dmin <= r * r) {
                    return ContainmentType.intersects;
                }

                return ContainmentType.disjoint;
            })
            .add([Vector3], function (this: BoundingBox, point) {
                const px = point.x, py = point.y, pz = point.z;
                const minx = this.#min.x, miny = this.#min.y, minz = this.#min.z;
                const maxx = this.#max.x, maxy = this.#max.y, maxz = this.#max.z;

                if (px < minx ||
                    px > maxx ||
                    py < miny ||
                    py > maxy ||
                    pz < minz ||
                    pz > maxz) {
                    return ContainmentType.disjoint;
                }

                if (px == minx ||
                    px == maxx ||
                    py == miny ||
                    py == maxy ||
                    pz == minz ||
                    pz == maxz) {
                    return ContainmentType.intersects;
                }

                return ContainmentType.contains;
            }).compile();

        return BoundingBox.prototype.contains.apply(this, params);
    }

    /**
     * 确定指定的 BoundingBox 是否等于当前 BoundingBox。
     * @param other 用于与当前 BoundingBox 比较的 BoundingBox。
     * @returns min 与 max 是否均相等。
     */
    public equals(other: BoundingBox): boolean;
    /**
     * 相等比较重载实现，按参数类型分派；非 BoundingBox 参数返回 false。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定的 BoundingBox 是否等于当前 BoundingBox。
     */
    public equals(...params: any): any {
        BoundingBox.prototype.equals = overload([BoundingBox], function (this: BoundingBox, box) {
            return this.#min.equals(box.#min) && this.#max.equals(box.#max);
        }).any(() => false).compile();

        return BoundingBox.prototype.equals.apply(this, params);
    }

    /**
     * 获取组成 BoundingBox 角点的数据点数组。
     * @returns 按固定顺序包含 8 个角点的新 List。
     */
    public getCorners(): List<Vector3>;
    /**
     * 获取组成 BoundingBox 角点的数据点数组，并写入提供的列表。
     * @param corners 至少具备 8 个 Vector3 数据点的现有数组；前 8 个元素会被原地写入角点坐标，缺失元素时自动补建 Vector3。
     */
    public getCorners(corners: List<Vector3>): void;
    /**
     * 角点获取重载实现，按是否提供 `corners` 分派到返回新列表或原地写入两种方式。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 `corners` 时返回包含 8 个角点的新 List；提供 `corners` 时返回 `undefined`。
     */
    public getCorners(...params: any): any {
        BoundingBox.prototype.getCorners = overload()
            .add([], function (this: BoundingBox) {
                const minx = this.#min.x, miny = this.#min.y, minz = this.#min.z;
                const maxx = this.#max.x, maxy = this.#max.y, maxz = this.#max.z;
                return new List(Vector3, [
                    new Vector3(minx, maxy, maxz),
                    new Vector3(maxx, maxy, maxz),
                    new Vector3(maxx, miny, maxz),
                    new Vector3(minx, miny, maxz),
                    new Vector3(minx, maxy, minz),
                    new Vector3(maxx, maxy, minz),
                    new Vector3(maxx, miny, minz),
                    new Vector3(minx, miny, minz)
                ]);
            })
            .add([List.T(Vector3)], function (this: BoundingBox, corners) {
                if (corners.length < 8) {
                    throw new RangeError("列表必须至少有 8 个元素。");
                }

                const minx = this.#min.x, miny = this.#min.y, minz = this.#min.z;
                const maxx = this.#max.x, maxy = this.#max.y, maxz = this.#max.z;

                const offsets = [
                    { x: minx, y: maxy, z: maxz },
                    { x: maxx, y: maxy, z: maxz },
                    { x: maxx, y: miny, z: maxz },
                    { x: minx, y: miny, z: maxz },
                    { x: minx, y: maxy, z: minz },
                    { x: maxx, y: maxy, z: minz },
                    { x: maxx, y: miny, z: minz },
                    { x: minx, y: miny, z: minz }
                ];

                for (let i = 0; i < 8; i++) {
                    const target = corners[i] ??= new Vector3();
                    target.x = offsets[i].x;
                    target.y = offsets[i].y;
                    target.z = offsets[i].z;
                }
            }).compile() as typeof BoundingBox.prototype.getCorners;

        return BoundingBox.prototype.getCorners.apply(this, params);
    }

    /**
     * 检查当前 BoundingBox 是否与其他 BoundingBox 相交。
     * @param box 用于相交检查的 BoundingBox。
     * @returns 是否相交。
     */
    public intersects(box: BoundingBox): boolean;
    /**
     * 检查当前 BoundingBox 是否与某个 BoundingFrustum 相交。
     * @param frustum 用于相交检查的 BoundingFrustum。
     * @returns 是否相交。
     */
    public intersects(frustum: BoundingFrustum): boolean;
    /**
     * 检查当前 BoundingBox 是否与某个 BoundingSphere 相交。
     * @param sphere 用于相交检查的 BoundingSphere。
     * @returns 是否相交。
     */
    public intersects(sphere: BoundingSphere): boolean;
    /**
     * 检查当前 BoundingBox 是否与某个 Plane 相交。
     * @param plane 用于相交检查的 Plane。
     * @returns 测试相交结果。
     */
    public intersects(plane: Plane): PlaneIntersectionType;
    /**
     * 检查当前 BoundingBox 是否与某个 Ray 相交。
     * @param ray 用于相交检查的 Ray。
     * @returns 如果相交则返回长度，否则为 null。
     */
    public intersects(ray: Ray): number | null;
    /**
     * 相交检查重载实现，按参数类型分派到 BoundingBox、BoundingFrustum、BoundingSphere、Plane 或 Ray 的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 根据具体重载返回布尔值、平面相交类型，或射线相交距离（未相交时为 `null`）。
     */
    public intersects(...params: any): any {
        BoundingBox.prototype.intersects = overload()
            .add([BoundingBox], function (this: BoundingBox, box) {
                const minx = this.#min.x, miny = this.#min.y, minz = this.#min.z;
                const maxx = this.#max.x, maxy = this.#max.y, maxz = this.#max.z;
                const bMinx = box.min.x, bMiny = box.min.y, bMinz = box.min.z;
                const bMaxx = box.max.x, bMaxy = box.max.y, bMaxz = box.max.z;
                if ((maxx >= bMinx) && (minx <= bMaxx)) {
                    if ((maxy < bMiny) || (miny > bMaxy)) return false;
                    return (maxz >= bMinz) && (minz <= bMaxz);
                }
                return false;
            })
            .add([BoundingFrustum], function (this: BoundingBox, frustum) {
                return frustum.intersects(this);
            })
            .add([BoundingSphere], function (this: BoundingBox, sphere) {
                return this.contains(sphere) !== ContainmentType.disjoint;
            })
            .add([Plane], function (this: BoundingBox, plane) {
                const positiveVertex = new Vector3();
                const negativeVertex = new Vector3();

                const planeNormal = plane.normal;
                const px = planeNormal.x, py = planeNormal.y, pz = planeNormal.z;
                const pd = plane.d;

                const minx = this.#min.x, miny = this.#min.y, minz = this.#min.z;
                const maxx = this.#max.x, maxy = this.#max.y, maxz = this.#max.z;

                /**
                 * 根据平面法线在指定轴上的符号，选择包围盒该轴的最大或最小坐标写入正、负顶点。
                 * @param planeNormalComponent 平面法线在当前轴上的分量。
                 * @param minComponent 包围盒在当前轴上的最小坐标。
                 * @param maxComponent 包围盒在当前轴上的最大坐标。
                 * @param positiveVertex 接收正向顶点坐标的向量，会被原地写入。
                 * @param negativeVertex 接收负向顶点坐标的向量，会被原地写入。
                 * @param axis 当前处理的坐标轴名。
                 */
                const setVertexCoordinates = (planeNormalComponent: number, minComponent: number, maxComponent: number, positiveVertex: Vector3, negativeVertex: Vector3, axis: "x" | "y" | "z") => {
                    if (planeNormalComponent >= 0) {
                        positiveVertex[axis] = maxComponent;
                        negativeVertex[axis] = minComponent;
                    } else {
                        positiveVertex[axis] = minComponent;
                        negativeVertex[axis] = maxComponent;
                    }
                }

                setVertexCoordinates(px, minx, maxx, positiveVertex, negativeVertex, "x");
                setVertexCoordinates(py, miny, maxy, positiveVertex, negativeVertex, "y");
                setVertexCoordinates(pz, minz, maxz, positiveVertex, negativeVertex, "z");

                let distance = px * negativeVertex.x + py * negativeVertex.y + pz * negativeVertex.z + pd;
                if (distance > 0) return PlaneIntersectionType.front;

                distance = px * positiveVertex.x + py * positiveVertex.y + pz * positiveVertex.z + pd;
                if (distance < 0) return PlaneIntersectionType.back;

                return PlaneIntersectionType.intersecting;
            })
            .add([Ray], function (this: BoundingBox, ray) {
                return ray.intersects(this);
            }).compile() as typeof BoundingBox.prototype.intersects;

        return BoundingBox.prototype.intersects.apply(this, params);
    }

    /**
     * 返回当前 BoundingBox 的字符串表示。
     * @returns 当前 BoundingBox 的 JSON 字符串表示。
     */
    public toString(): string;
    /**
     * 字符串转换重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前 BoundingBox 的 JSON 字符串表示。
     */
    public toString(...params: any): any {
        BoundingBox.prototype.toString = overload([], function (this: BoundingBox) {
            return JSON.stringify(this);
        }).compile();

        return BoundingBox.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 BoundingBox 的 JSON 表示形式。
     * @returns 包含 min 和 max 字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    public toJSON(): object {
        return {
            /** 包围盒的最小角点。 */
            min: this.#min,
            /** 包围盒的最大角点。 */
            max: this.#max
        };
    }
}

export default BoundingBox;
