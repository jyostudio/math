import type { WithResult } from "./internal/overload.js";
import overload from "@jyostudio/overload";
import { checkSetterType } from "@jyostudio/overload/decorator";
import { Euler, EulerOrder } from "./euler.js";
import { Matrix } from "./matrix.js";
import { Vector3 } from "./vector3.js";

/** 用于延迟编译构造器重载的私有符号键。 */
const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 各欧拉角顺序对应的轴配置：前三个数是各轴的分量下标，最后一个数是坐标置换的符号（反射时叉积反号）。
 */
const eulerAxes = {
    /** XYZ 顺序对应的轴下标与坐标置换符号。 */
    XYZ: [0, 1, 2, 1],
    /** XZY 顺序对应的轴下标与坐标置换符号。 */
    XZY: [0, 2, 1, -1],
    /** YXZ 顺序对应的轴下标与坐标置换符号。 */
    YXZ: [1, 0, 2, -1],
    /** YZX 顺序对应的轴下标与坐标置换符号。 */
    YZX: [1, 2, 0, 1],
    /** ZXY 顺序对应的轴下标与坐标置换符号。 */
    ZXY: [2, 0, 1, 1],
    /** ZYX 顺序对应的轴下标与坐标置换符号。 */
    ZYX: [2, 1, 0, -1]
} as const;

/**
 * 根据欧拉角顺序获取对应的轴下标与坐标置换符号。
 * @param order 内禀欧拉角旋转顺序。
 * @returns 由三个轴下标和一个坐标置换符号组成的只读元组。
 */
function axesFor(order: EulerOrder) {
    if (!Object.prototype.hasOwnProperty.call(eulerAxes, order)) throw new RangeError("无效的欧拉角顺序");
    return eulerAxes[order];
}

/**
 * 将超出 [-π, π] 区间的角度平移一个 2π 周期。
 * @param angle 待规范的角度，单位为弧度。
 * @returns 规范到 [-π, π] 附近的角度，单位为弧度。
 */
function wrapAngle(angle: number): number {
    if (angle > Math.PI) return angle - 2 * Math.PI;
    if (angle < -Math.PI) return angle + 2 * Math.PI;
    return angle;
}

/**
 * 尝试将向量归一化为单位方向向量。
 * @param value 待归一化的向量，不会被修改。
 * @returns 归一化后的新向量；向量为零或包含非有限分量时返回 undefined。
 */
function unitDirection(value: Vector3): Vector3 | undefined {
    const result = new Vector3();
    return Vector3.tryNormalize(value, result) ? result : undefined;
}

/**
 * 定义一个四维矢量 (x,y,z,w)，它可用于有效地将某个对象围绕 (x, y, z) 矢量旋转 angle theta，其中 w = cos(theta/2)。
 * @class
 */
export class Quaternion {
    /**
     * 返回呈现无旋转的 Quaternion。
     * @returns 单位四元数 (0, 0, 0, 1)。
     */
    public static get identity() {
        return new Quaternion(0, 0, 0, 1);
    }

    /**
     * 四元数矢量部分的 x 分量。
     */
    #x = 0;

    /**
     * 获取四元数矢量部分的 x 分量。
     * @returns 四元数矢量部分的 x 分量。
     */
    public get x(): number {
        return this.#x;
    }

    /**
     * 设置四元数矢量部分的 x 分量。
     * @param value 要设置的 x 分量。
     */
    @checkSetterType(Number)
    public set x(value: number) {
        this.#x = value;
    }

    /**
     * 四元数矢量部分的 y 分量。
     */
    #y = 0;

    /**
     * 获取四元数矢量部分的 y 分量。
     * @returns 四元数矢量部分的 y 分量。
     */
    public get y(): number {
        return this.#y;
    }

    /**
     * 设置四元数矢量部分的 y 分量。
     * @param value 要设置的 y 分量。
     */
    @checkSetterType(Number)
    public set y(value: number) {
        this.#y = value;
    }

    /**
     * 四元数矢量部分的 z 分量。
     */
    #z = 0;

    /**
     * 获取四元数矢量部分的 z 分量。
     * @returns 四元数矢量部分的 z 分量。
     */
    public get z(): number {
        return this.#z;
    }

    /**
     * 设置四元数矢量部分的 z 分量。
     * @param value 要设置的 z 分量。
     */
    @checkSetterType(Number)
    public set z(value: number) {
        this.#z = value;
    }

    /**
     * 四元数的旋转（标量）分量。
     */
    #w = 0;

    /**
     * 获取四元数的旋转（标量）分量。
     * @returns 四元数的旋转（标量）分量。
     */
    public get w(): number {
        return this.#w;
    }

    /**
     * 设置四元数的旋转（标量）分量。
     * @param value 要设置的旋转（标量）分量。
     */
    @checkSetterType(Number)
    public set w(value: number) {
        this.#w = value;
    }

    /**
     * 新建一个各分量均初始化为 0 的 Quaternion 实例。
     */
    constructor();
    /**
     * 初始化新的 Quaternion 实例。
     * @param x 四元数的 x 值。
     * @param y 四元数的 y 值。
     * @param z 四元数的 z 值。
     * @param w 四元数的 w 值。
     */
    constructor(x: number, y: number, z: number, w: number);
    /**
     * 初始化新的 Quaternion 实例。
     * @param vectorPart 四元数的矢量组件。
     * @param scalarPart 四元数的旋转组件。
     */
    constructor(vectorPart: Vector3, scalarPart: number);
    /**
     * 构造器重载实现，将实参委托给已编译的构造器重载函数。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        Quaternion[CONSTRUCTOR_SYMBOL].apply(this, params);
    }
    /**
     * 结构化构造函数。
     * @returns 新的 Quaternion 实例。
     */
    public static ["##STRUCT_CONSTRUCTOR##"](): Quaternion {
        return new Quaternion();
    }

    /**
     * 首次调用时编译并缓存构造器重载，随后按实参列表分发到对应重载。
     * @param params 按构造器重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        Quaternion[CONSTRUCTOR_SYMBOL] = overload()
            .add([], function () { })
            .add([Number, Number, Number, Number], function (this: Quaternion, x, y, z, w) {
                this.#x = x;
                this.#y = y;
                this.#z = z;
                this.#w = w;
            })
            .add([Vector3, Number], function (this: Quaternion, vectorPart, scalarPart) {
                this.#x = vectorPart.x;
                this.#y = vectorPart.y;
                this.#z = vectorPart.z;
                this.#w = scalarPart;
            }).compile();

        return Quaternion[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 按 x、y、z、w 的顺序迭代四元数的四个分量。
     * @returns 依次产生四个分量的生成器。
     */
    public *[Symbol.iterator]() {
        yield this.#x;
        yield this.#y;
        yield this.#z;
        yield this.#w;
    }

    /**
     * 将两个四元数逐分量相加。
     * 重载形式包括 (quaternion1, quaternion2) 与带输出参数 result 的三参数形式。
     * @param quaternion1 参与相加的第一个四元数。
     * @param quaternion2 参与相加的第二个四元数。
     * @param result 可选输出四元数；提供时原地写入相加结果。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    public static add: WithResult<[quaternion1: Quaternion, quaternion2: Quaternion], Quaternion> =
        overload()
            .add([Quaternion, Quaternion], function (quaternion1, quaternion2) {
                return new Quaternion(
                    quaternion1.#x + quaternion2.#x,
                    quaternion1.#y + quaternion2.#y,
                    quaternion1.#z + quaternion2.#z,
                    quaternion1.#w + quaternion2.#w
                );
            })
            .add([Quaternion, Quaternion, Quaternion], function (quaternion1, quaternion2, result) {
                result.#x = quaternion1.#x + quaternion2.#x;
                result.#y = quaternion1.#y + quaternion2.#y;
                result.#z = quaternion1.#z + quaternion2.#z;
                result.#w = quaternion1.#w + quaternion2.#w;
            }).compile();

    /**
     * 连接两个 Quaternion；结果中先后呈现了 value1 旋转和 value2 旋转。
     * 重载形式包括 (value1, value2) 与带输出参数 result 的三参数形式。
     * @param value1 序列中的第一个 Quaternion 旋转。
     * @param value2 序列中的第二个 Quaternion 旋转。
     * @param result 可选输出四元数；提供时原地写入连接结果。
     * @returns 未提供 result 时返回新的连接结果四元数；提供 result 时原地写入并返回 void。
     */
    public static concatenate: WithResult<[value1: Quaternion, value2: Quaternion], Quaternion> =
        overload()
            .add([Quaternion, Quaternion], function (value1, value2) {
                const x1 = value1.#x, y1 = value1.#y, z1 = value1.#z, w1 = value1.#w;
                const x2 = value2.#x, y2 = value2.#y, z2 = value2.#z, w2 = value2.#w;

                return new Quaternion(
                    ((x2 * w1) + (x1 * w2)) + ((y2 * z1) - (z2 * y1)),
                    ((y2 * w1) + (y1 * w2)) + ((z2 * x1) - (x2 * z1)),
                    ((z2 * w1) + (z1 * w2)) + ((x2 * y1) - (y2 * x1)),
                    (w2 * w1) - (((x2 * x1) + (y2 * y1)) + (z2 * z1))
                );
            })
            .add([Quaternion, Quaternion, Quaternion], function (value1, value2, result) {
                const x1 = value1.#x, y1 = value1.#y, z1 = value1.#z, w1 = value1.#w;
                const x2 = value2.#x, y2 = value2.#y, z2 = value2.#z, w2 = value2.#w;

                result.#x = ((x2 * w1) + (x1 * w2)) + ((y2 * z1) - (z2 * y1));
                result.#y = ((y2 * w1) + (y1 * w2)) + ((z2 * x1) - (x2 * z1));
                result.#z = ((z2 * w1) + (z1 * w2)) + ((x2 * y1) - (y2 * x1));
                result.#w = (w2 * w1) - (((x2 * x1) + (y2 * y1)) + (z2 * z1));
            }).compile();

    /**
     * 返回指定 Quaternion 的共轭。
     * 重载形式包括 (value) 与带输出参数 result 的双参数形式。
     * @param value 要求取其共轭的四元数。
     * @param result 可选输出四元数；提供时原地写入共轭结果。
     * @returns 未提供 result 时返回新的共轭四元数；提供 result 时原地写入并返回 void。
     */
    public static conjugate: WithResult<[value: Quaternion], Quaternion> =
        overload()
            .add([Quaternion], function (value) {
                return new Quaternion(-value.#x, -value.#y, -value.#z, value.#w);
            })
            .add([Quaternion, Quaternion], function (value, result) {
                result.#x = -value.#x;
                result.#y = -value.#y;
                result.#z = -value.#z;
                result.#w = value.#w;
            }).compile();

    /**
     * 将四个分量写入指定四元数实例并返回该实例。
     * @param result 接收写入的目标四元数，会被原地修改。
     * @param x 要写入的 x 分量。
     * @param y 要写入的 y 分量。
     * @param z 要写入的 z 分量。
     * @param w 要写入的 w 分量。
     * @returns 已写入分量的 result 实例。
     */
    static #write(result: Quaternion, x: number, y: number, z: number, w: number): Quaternion {
        result.#x = x;
        result.#y = y;
        result.#z = z;
        result.#w = w;
        return result;
    }

    /**
     * 尝试将四元数归一化并写入 result。长度不大于 epsilon 或分量非有限时返回 false，且不更改 result。
     * @param value 待归一化的源四元数，不会被修改。
     * @param result 接收归一化结果的四元数，可能被原地写入。
     * @param epsilon 判定有效长度的最小阈值，默认值为 0；长度不大于该阈值时判定失败。
     * @returns 归一化成功时返回 true，否则返回 false。
     */
    public static tryNormalize(value: Quaternion, result: Quaternion, epsilon = 0): boolean {
        const scale = Math.max(Math.abs(value.#x), Math.abs(value.#y), Math.abs(value.#z), Math.abs(value.#w));
        if (!Number.isFinite(scale) || scale === 0) return false;
        const x = value.#x / scale, y = value.#y / scale, z = value.#z / scale, w = value.#w / scale;
        const length = Math.hypot(x, y, z, w);
        if (!(length > epsilon / scale)) return false;
        Quaternion.#write(result, x / length, y / length, z / length, w / length);
        return true;
    }

    /**
     * 安全归一化；失败时复制 fallback，默认使用单位旋转。result 可与任意输入相同。
     * @param value 待归一化的源四元数。
     * @param fallback 归一化失败时复制的备用四元数；省略时使用单位四元数 (0, 0, 0, 1)。
     * @param result 接收结果的四元数，默认新建实例；允许与任意输入为同一对象。
     * @param epsilon 判定有效长度的最小阈值，默认值为 0。
     * @returns 写入归一化结果或备用值的 result 实例。
     */
    public static normalizeSafe(value: Quaternion, fallback?: Quaternion, result = new Quaternion(), epsilon = 0): Quaternion {
        if (Quaternion.tryNormalize(value, result, epsilon)) return result;
        if (fallback) return Quaternion.#write(result, fallback.#x, fallback.#y, fallback.#z, fallback.#w);
        return Quaternion.#write(result, 0, 0, 0, 1);
    }

    /**
     * 求将 from 对准 to 的最短旋转。任一方向无效时返回单位旋转；
     * 反平行时构造确定的单位垂直旋转轴。
     * @param from 起始方向向量，无需预先归一化。
     * @param to 目标方向向量，无需预先归一化。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 表示最短旋转的 result 四元数。
     */
    public static fromToRotation(from: Vector3, to: Vector3, result = new Quaternion()): Quaternion {
        const a = unitDirection(from), b = unitDirection(to);
        if (!a || !b) return Quaternion.#write(result, 0, 0, 0, 1);
        const cos = Vector3.dot(a, b);
        // 反平行附近 a × (a+b) 与 a × b 等价，先求和可避免叉积的相消误差被放大。
        if (cos < -0.5) Vector3.add(a, b, b);
        const axis = Vector3.cross(a, b);
        const sin = Math.hypot(axis.x, axis.y, axis.z);
        if (sin <= 8 * Number.EPSILON) {
            if (cos >= 0) return Quaternion.#write(result, 0, 0, 0, 1);
            const normal = Vector3.orthogonal(a);
            return Quaternion.#write(result, normal.x, normal.y, normal.z, 0);
        }
        const half = Math.atan2(sin, cos) / 2, scale = Math.sin(half) / sin;
        return Quaternion.#write(result, axis.x * scale, axis.y * scale, axis.z * scale, Math.cos(half));
    }

    /**
     * 使局部前向 -Z 对准 forward，局部 +Y 对准 up 在垂直平面上的投影。
     * 无效前向返回单位旋转，up 无效或与前向共线时保留最短旋转，不追加侧滚。
     * @param forward 期望的局部 -Z 朝向向量。
     * @param up 期望的局部 +Y 参考方向，默认值为 Vector3.up。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 表示目标朝向的 result 四元数。
     */
    public static lookRotation(forward: Vector3, up = Vector3.up, result = new Quaternion()): Quaternion {
        const direction = unitDirection(forward);
        if (!direction) return Quaternion.#write(result, 0, 0, 0, 1);
        Quaternion.fromToRotation(Vector3.forward, direction, result);
        const normal = unitDirection(up);
        if (!normal) return result;
        const local = Vector3.transform(normal, Quaternion.conjugate(result));
        if (Math.hypot(local.x, local.y) <= 1e-12) return result;
        const roll = Quaternion.createFromAxisAngle(Vector3.unitZ, Math.atan2(-local.x, local.y));
        Quaternion.multiply(result, roll, result);
        return result;
    }

    /**
     * 由欧拉角创建旋转，顺序取自 Euler 对象。
     * @param euler 提供 x、y、z 弧度角与旋转顺序的欧拉角对象。
     * @param result 可选输出四元数；提供时原地写入结果。
     * @returns 表示该欧拉角旋转的四元数。
     */
    public static fromEuler(euler: Euler, result?: Quaternion): Quaternion;
    /**
     * 由 x、y、z 三个弧度值和内禀旋转顺序创建旋转。
     * @param x 绕 X 轴的旋转角，单位为弧度。
     * @param y 绕 Y 轴的旋转角，单位为弧度。
     * @param z 绕 Z 轴的旋转角，单位为弧度。
     * @param order 内禀旋转顺序，默认值为 EulerOrder.XYZ。
     * @param result 可选输出四元数；提供时原地写入结果。
     * @returns 表示该欧拉角旋转的四元数。
     */
    public static fromEuler(x: number, y: number, z: number, order?: EulerOrder, result?: Quaternion): Quaternion;
    /**
     * 欧拉角转四元数的重载实现，支持传入 Euler 对象或 x、y、z 数值参数。
     * @param value Euler 对象或绕 X 轴的旋转角（弧度）。
     * @param y 绕 Y 轴的旋转角（弧度）；当 value 为 Euler 对象时改作可选输出参数 result。
     * @param z 绕 Z 轴的旋转角，仅在数值参数重载中使用。
     * @param order 内禀旋转顺序，仅在数值参数重载中生效，默认值为 EulerOrder.XYZ；传入 Euler 对象时会被 euler.order 覆盖。
     * @param result 可选输出四元数；当 value 为 Euler 对象时由 y 位置传入。
     * @returns 表示对应旋转的 result 四元数；未提供 result 时返回新实例。
     */
    public static fromEuler(value: Euler | number, y?: number | Quaternion, z?: number, order: EulerOrder = EulerOrder.XYZ, result?: Quaternion): Quaternion {
        if (typeof value !== "number") {
            result = y as Quaternion | undefined;
            order = value.order;
        }
        const [i, j, k, sign] = axesFor(order);
        const angles = typeof value === "number" ? [value, y as number, z!] : [value.x, value.y, value.z];
        const a = angles[i] / 2, b = angles[j] / 2, c = angles[k] / 2;
        const sa = Math.sin(a), sb = Math.sin(b), sc = Math.sin(c);
        const ca = Math.cos(a), cb = Math.cos(b), cc = Math.cos(c);
        // 内禀顺序 i,j,k 对应 Hamilton 乘积 qi * qj * qk。
        angles[i] = sa * cb * cc + sign * ca * sb * sc;
        angles[j] = ca * sb * cc - sign * sa * cb * sc;
        angles[k] = ca * cb * sc + sign * sa * sb * cc;
        return Quaternion.#write(result ?? new Quaternion(), angles[0], angles[1], angles[2], ca * cb * cc - sign * sa * sb * sc);
    }

    /**
     * 提取指定内禀顺序的欧拉角（弧度）。中间角位于 [-π/2, π/2]，
     * 万向锁时令最后一个角为零，合并旋转到第一个角。
     * @param value 待转换的四元数。
     * @param order 目标内禀旋转顺序，默认值为 EulerOrder.XYZ。
     * @param result 接收欧拉角的 Euler 对象，默认新建实例；会被原地写入。
     * @returns 写入欧拉角并更新 order 的 result 对象。
     */
    public static toEuler(value: Quaternion, order: EulerOrder = EulerOrder.XYZ, result = new Euler()): Euler {
        const [i, j, k, sign] = axesFor(order);
        const q = Quaternion.normalizeSafe(value);
        const v = [q.#x, q.#y, q.#z];
        const x = sign * v[i], y = sign * v[j], z = sign * v[k];
        // 两组数对的幅值为 cos(b/2) ± sin(b/2)，相位为首尾角的半和与半差。
        // 直接处理幅值，避免在万向锁附近用 asin 丢失精度。
        const plus = Math.hypot(x + z, q.#w + y), minus = Math.hypot(x - z, q.#w - y);
        const sum = Math.atan2(x + z, q.#w + y), difference = Math.atan2(x - z, q.#w - y);
        if (Math.min(plus, minus) <= 8 * Number.EPSILON) {
            v[i] = wrapAngle(2 * sign * (plus > minus ? sum : difference));
            v[k] = 0;
        } else {
            v[i] = wrapAngle(sign * (sum + difference));
            v[k] = wrapAngle(sign * (sum - difference));
        }
        v[j] = 2 * sign * Math.atan2(plus - minus, plus + minus);
        result.x = v[0];
        result.y = v[1];
        result.z = v[2];
        result.order = order;
        return result;
    }

    /**
     * 提取最短旋转的单位轴与弧度角 [0, π]；零角度时取 +X 轴。
     * @param value 待转换的四元数，内部会先安全归一化。
     * @param axis 接收单位旋转轴的 Vector3 对象，默认新建实例；会被原地写入。
     * @returns 包含单位旋转轴与最短旋转角的对象。
     */
    public static toAxisAngle(value: Quaternion, axis = new Vector3()): {
        /** 单位旋转轴。 */
        axis: Vector3;
        /** 最短旋转角，单位为弧度，范围 [0, π]。 */
        angle: number;
    } {
        const q = Quaternion.normalizeSafe(value);
        const length = Math.hypot(q.#x, q.#y, q.#z);
        const sign = q.#w < 0 ? -1 : 1;
        axis.x = length ? sign * q.#x / length : 1;
        axis.y = length ? sign * q.#y / length : 0;
        axis.z = length ? sign * q.#z / length : 0;
        return {
            /** 单位旋转轴。 */
            axis,
            /** 最短旋转角，单位为弧度，范围 [0, π]。 */
            angle: 2 * Math.atan2(length, Math.abs(q.#w))
        };
    }

    /**
     * 计算两个单位四元数所表示旋转之间的最短角距离。
     * @param a 第一个单位四元数。
     * @param b 第二个单位四元数。
     * @returns 最短旋转角，单位为弧度，范围 [0, π]。
     */
    static #angle(a: Quaternion, b: Quaternion): number {
        // 用弦长避免 acos 在小角度下舍入为零。
        const diff = Math.hypot(a.#x - b.#x, a.#y - b.#y, a.#z - b.#z, a.#w - b.#w);
        const sum = Math.hypot(a.#x + b.#x, a.#y + b.#y, a.#z + b.#z, a.#w + b.#w);
        return 4 * Math.atan2(Math.min(sum, diff), Math.max(sum, diff));
    }

    /**
     * 返回两个旋转间的最短弧度角 [0, π]；符号相反的四元数表示同一旋转。
     * @param from 起始旋转四元数，无需预先归一化。
     * @param to 目标旋转四元数，无需预先归一化。
     * @returns 两个旋转之间的最短角距离，单位为弧度，范围 [0, π]。
     */
    public static angle(from: Quaternion, to: Quaternion): number {
        return Quaternion.#angle(Quaternion.normalizeSafe(from), Quaternion.normalizeSafe(to));
    }

    /**
     * 沿最短弧朝目标旋转至多 maxRadiansDelta 弧度，非正步长保持起始方向。
     * @param from 起始旋转四元数。
     * @param to 目标旋转四元数。
     * @param maxRadiansDelta 单次最多旋转的弧度角；不大于 0 时保持起始方向。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 朝目标旋转后的四元数。
     */
    public static rotateTowards(from: Quaternion, to: Quaternion, maxRadiansDelta: number, result = new Quaternion()): Quaternion {
        if (!(maxRadiansDelta > 0)) return Quaternion.normalizeSafe(from, undefined, result);
        const a = Quaternion.normalizeSafe(from), b = Quaternion.normalizeSafe(to);
        const angle = Quaternion.#angle(a, b);
        if (angle <= maxRadiansDelta) return Quaternion.normalizeSafe(to, undefined, result);
        const start = Math.sin((angle - maxRadiansDelta) / 2);
        const end = Math.sin(maxRadiansDelta / 2) * (Quaternion.dot(a, b) < 0 ? -1 : 1);
        Quaternion.multiply(a, start, a);
        Quaternion.multiply(b, end, b);
        Quaternion.add(a, b, result);
        return Quaternion.normalizeSafe(result, undefined, result);
    }

    /**
     * 计算四元数的主对数，实部为模长的自然对数；单位旋转的虚部长度为半角。
     * 负实轴处选 +X 为旋转轴，零或非有限输入返回全零四元数（等价于按单位旋转取对数）。
     * @param value 待求对数的四元数。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 以 (x, y, z) 为虚部、w 为实部的对数四元数；零或非有限输入返回全零四元数。
     */
    public static log(value: Quaternion, result = new Quaternion()): Quaternion {
        const scale = Math.max(Math.abs(value.#x), Math.abs(value.#y), Math.abs(value.#z), Math.abs(value.#w));
        if (scale === 0 || !Number.isFinite(scale)) return Quaternion.#write(result, 0, 0, 0, 0);
        const x = value.#x / scale, y = value.#y / scale, z = value.#z / scale, w = value.#w / scale;
        const length = Math.hypot(x, y, z);
        const real = Math.log(scale) + Math.log(Math.hypot(length, w));
        if (length === 0) return Quaternion.#write(result, w < 0 ? Math.PI : 0, 0, 0, real);
        const angle = Math.atan2(length, w);
        return Quaternion.#write(result, x / length * angle, y / length * angle, z / length * angle, real);
    }

    /**
     * 计算四元数指数；纯虚四元数的指数为单位旋转，零的指数为单位四元数。
     * @param value 待求指数的四元数。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 指数映射后的四元数。
     */
    public static exp(value: Quaternion, result = new Quaternion()): Quaternion {
        const length = Math.hypot(value.#x, value.#y, value.#z);
        const magnitude = Math.exp(value.#w);
        const scale = length === 0 ? magnitude : magnitude * (Math.sin(length) / length);
        return Quaternion.#write(result, value.#x * scale, value.#y * scale, value.#z * scale, magnitude * Math.cos(length));
    }

    /**
     * 按主对数计算实数次幂 exp(exponent · log(value))，不自动翻转四元数符号。
     * @param value 底数四元数。
     * @param exponent 实数指数。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 按主对数计算得到的幂四元数。
     */
    public static pow(value: Quaternion, exponent: number, result = new Quaternion()): Quaternion {
        Quaternion.log(value, result);
        Quaternion.multiply(result, exponent, result);
        return Quaternion.exp(result, result);
    }

    /**
     * 计算 squad 球面三次插值在 current 处的控制旋转。
     * @param previous 前一个关键帧四元数。
     * @param current 当前关键帧四元数。
     * @param next 后一个关键帧四元数。
     * @returns 由相邻关键帧对数平均得到的控制四元数。
     */
    static #squadControl(previous: Quaternion, current: Quaternion, next: Quaternion): Quaternion {
        const inverse = Quaternion.conjugate(current);
        const before = Quaternion.log(Quaternion.multiply(inverse, previous));
        const after = Quaternion.log(Quaternion.multiply(inverse, next));
        Quaternion.add(before, after, before);
        Quaternion.multiply(before, -0.25, before);
        // 消除单位输入的模长舍入误差，只保留旋转切向分量。
        before.#w = 0;
        Quaternion.exp(before, before);
        Quaternion.multiply(current, before, before);
        return Quaternion.normalizeSafe(before, undefined, before);
    }

    /**
     * 用四个连续、等时间间隔的关键帧构造 q1 到 q2 的球面三次插值段。
     * 返回两端的控制旋转 a、b 和与 q1 同半球的终点 c，供 squad(q1, a, b, c, t) 使用。
     * @param q0 插值段之前的关键帧四元数。
     * @param q1 插值段的起始关键帧四元数。
     * @param q2 插值段的结束关键帧四元数。
     * @param q3 插值段之后的关键帧四元数。
     * @returns 包含两个控制旋转 a、b 与终点 c 的对象。
     */
    public static squadSetup(q0: Quaternion, q1: Quaternion, q2: Quaternion, q3: Quaternion): {
        /** 起始端控制旋转。 */
        a: Quaternion;
        /** 结束端控制旋转。 */
        b: Quaternion;
        /** 与 q1 对齐到同一半球后的终点旋转。 */
        c: Quaternion;
    } {
        const previous = Quaternion.normalizeSafe(q0), start = Quaternion.normalizeSafe(q1);
        const c = Quaternion.normalizeSafe(q2), next = Quaternion.normalizeSafe(q3);
        if (Quaternion.dot(start, previous) < 0) Quaternion.negate(previous, previous);
        if (Quaternion.dot(start, c) < 0) Quaternion.negate(c, c);
        if (Quaternion.dot(c, next) < 0) Quaternion.negate(next, next);
        return {
            /** 起始端控制旋转。 */
            a: Quaternion.#squadControl(previous, start, c),
            /** 结束端控制旋转。 */
            b: Quaternion.#squadControl(start, c, next),
            /** 与 q1 对齐到同一半球后的终点旋转。 */
            c
        };
    }

    /**
     * 球面三次插值；amount 从 0 到 1 时自 start 到 c，a、b 是两端的控制旋转。
     * @param start 起始旋转四元数。
     * @param a 起始端控制旋转四元数。
     * @param b 结束端控制旋转四元数。
     * @param c 结束旋转四元数。
     * @param amount 插值参数，0 对应 start，1 对应 c。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 球面三次插值后的单位四元数。
     */
    public static squad(start: Quaternion, a: Quaternion, b: Quaternion, c: Quaternion, amount: number, result = new Quaternion()): Quaternion {
        const ends = Quaternion.slerp(Quaternion.normalizeSafe(start), Quaternion.normalizeSafe(c), amount);
        const controls = Quaternion.slerp(Quaternion.normalizeSafe(a), Quaternion.normalizeSafe(b), amount);
        Quaternion.normalizeSafe(ends, undefined, ends);
        Quaternion.normalizeSafe(controls, undefined, controls);
        Quaternion.slerp(ends, controls, 2 * amount * (1 - amount), result);
        return Quaternion.normalizeSafe(result, undefined, result);
    }

    /**
     * 分解为摆动和绕局部 axis 的扭转，使得 value 的旋转等于 multiply(swing, twist)。
     * 轴无效或垂直轴半周旋转导致扭转不唯一时令 twist 为单位旋转。两个输出不能相同。
     * @param value 待分解的旋转四元数。
     * @param axis 扭转所围绕的局部轴向量，无需预先归一化。
     * @param swing 接收摆动分量的四元数，默认新建实例；会被原地写入。
     * @param twist 接收扭转分量的四元数，默认新建实例；会被原地写入，且必须与 swing 为不同对象。
     * @returns 包含摆动分量 swing 与扭转分量 twist 的对象。
     */
    public static swingTwist(value: Quaternion, axis: Vector3, swing = new Quaternion(), twist = new Quaternion()): {
        /** 摆动分量旋转。 */
        swing: Quaternion;
        /** 绕局部轴 axis 的扭转分量旋转。 */
        twist: Quaternion;
    } {
        if (swing === twist) throw new RangeError("摆动和扭转需要不同的输出对象");
        const q = Quaternion.normalizeSafe(value), n = unitDirection(axis);
        const projection = n ? n.x * q.#x + n.y * q.#y + n.z * q.#z : 0;
        const length = Math.hypot(q.#w, projection);
        if (!n || length <= 8 * Number.EPSILON) {
            Quaternion.#write(twist, 0, 0, 0, 1);
        } else {
            const factor = projection / length;
            Quaternion.#write(twist, n.x * factor, n.y * factor, n.z * factor, q.#w / length);
        }
        Quaternion.conjugate(twist, swing);
        Quaternion.multiply(q, swing, swing);
        return {
            /** 摆动分量旋转。 */
            swing,
            /** 绕局部轴 axis 的扭转分量旋转。 */
            twist
        };
    }

    /**
     * 在 deltaTime 秒内对恒定的世界空间角速度（弧度/秒）做指数映射积分。
     * 增量左乘当前旋转；负时间反向积分，零或无效增量保持原方向。
     * @param value 起始旋转四元数。
     * @param angularVelocity 世界空间角速度向量，单位为弧度/秒。
     * @param deltaTime 积分时间间隔，单位为秒；为负时反向积分。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 积分后的单位四元数。
     */
    public static integrateAngularVelocity(value: Quaternion, angularVelocity: Vector3, deltaTime: number, result = new Quaternion()): Quaternion {
        Quaternion.normalizeSafe(value, undefined, result);
        const speed = Math.hypot(angularVelocity.x, angularVelocity.y, angularVelocity.z);
        const angle = deltaTime * speed;
        if (!Number.isFinite(angle) || angle === 0) return result;
        const direction = unitDirection(angularVelocity)!;
        const delta = Quaternion.createFromAxisAngle(direction, angle);
        Quaternion.multiply(delta, result, result);
        return Quaternion.normalizeSafe(result, undefined, result);
    }

    /**
     * 归一化加权线性混合。将各单位旋转与首个有效、非零权重旋转对齐到同一半球，
     * 跳过无效四元数和非有限权重；无贡献或恰好抵消时返回单位旋转。可原地写回任一输入。
     * @param values 待混合的四元数列表，无效元素会被跳过。
     * @param weights 与 values 一一对应的权重列表，长度必须与 values 相同。
     * @param result 接收结果的四元数，默认新建实例；可原地写回任一输入。
     * @returns 归一化加权混合后的单位四元数；无有效贡献或结果恰好抵消时返回单位旋转。
     */
    public static weightedBlend(values: readonly Quaternion[], weights: ArrayLike<number>, result = new Quaternion()): Quaternion {
        if (values.length !== weights.length) throw new RangeError("旋转和权重的数量必须相同");
        const current = new Quaternion();
        let reference: Quaternion | undefined;
        let x = 0, y = 0, z = 0, w = 0, scale = 0;
        for (let i = 0; i < values.length; i++) {
            const weight = weights[i];
            if (!Number.isFinite(weight) || weight === 0 || !Quaternion.tryNormalize(values[i], current)) continue;
            reference ??= new Quaternion(current.#x, current.#y, current.#z, current.#w);
            // 相对于最大权重累加，避免多个大权重相加溢出。
            if (Math.abs(weight) > scale) {
                const factor = scale / Math.abs(weight);
                x *= factor; y *= factor; z *= factor; w *= factor;
                scale = Math.abs(weight);
            }
            const factor = (Quaternion.dot(reference, current) < 0 ? -weight : weight) / scale;
            x += current.#x * factor;
            y += current.#y * factor;
            z += current.#z * factor;
            w += current.#w * factor;
        }
        Quaternion.#write(result, x, y, z, w);
        return Quaternion.normalizeSafe(result, undefined, result);
    }

    /**
     * 用矢量和绕其旋转的角度创建 Quaternion。
     * @param axis 要围绕旋转的轴向量，内部不会自动归一化。
     * @param angle 绕该轴旋转的角度，单位为弧度。
     * @returns 表示该轴角旋转的新四元数。
     */
    public static createFromAxisAngle(axis: Vector3, angle: number): Quaternion;
    /**
     * 用矢量和绕其旋转的角度创建 Quaternion。
     * @param axis 要围绕旋转的轴向量，内部不会自动归一化。
     * @param angle 绕该轴旋转的角度，单位为弧度。
     * @param result 输出参数：接收旋转结果的四元数，会被原地写入。
     */
    public static createFromAxisAngle(axis: Vector3, angle: number, result: Quaternion): void;
    /**
     * 轴角转四元数的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 result 时返回新的四元数；提供 result 时原地写入并返回 undefined。
     */
    public static createFromAxisAngle(...params: any): any {
        Quaternion.createFromAxisAngle = overload()
            .add([Vector3, Number], function (axis, angle) {
                const x = axis.x, y = axis.y, z = axis.z;
                const half = angle * 0.5;
                const sin = Math.sin(half);
                const cos = Math.cos(half);
                return new Quaternion(
                    x * sin,
                    y * sin,
                    z * sin,
                    cos
                );
            })
            .add([Vector3, Number, Quaternion], function (axis, angle, result) {
                const x = axis.x, y = axis.y, z = axis.z;
                const half = angle * 0.5;
                const sin = Math.sin(half);
                const cos = Math.cos(half);
                result.#x = x * sin;
                result.#y = y * sin;
                result.#z = z * sin;
                result.#w = cos;
            }).compile() as typeof Quaternion.createFromAxisAngle;

        return Quaternion.createFromAxisAngle.apply(this, params);
    }

    /**
     * 从旋转 Matrix 创建一个 Quaternion。
     * @param matrix 用于创建 Quaternion 的旋转 Matrix。
     * @returns 表示该旋转矩阵的新四元数。
     */
    public static createFromRotationMatrix(matrix: Matrix): Quaternion;
    /**
     * 从旋转 Matrix 创建一个 Quaternion。
     * @param matrix 用于创建 Quaternion 的旋转 Matrix。
     * @param result 输出参数：接收旋转结果的四元数，会被原地写入。
     */
    public static createFromRotationMatrix(matrix: Matrix, result: Quaternion): void;
    /**
     * 旋转矩阵转四元数的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 未提供 result 时返回新的四元数；提供 result 时原地写入并返回 undefined。
     */
    public static createFromRotationMatrix(...params: any): any {
        Quaternion.createFromRotationMatrix = overload()
            .add([Matrix], function (matrix) {
                const scale = matrix.m11 + matrix.m22 + matrix.m33;
                let sqrt, half;
                const result = new Quaternion();

                if (scale > 0.0) {
                    sqrt = Math.sqrt(scale + 1.0);
                    result.#w = sqrt * 0.5;
                    sqrt = 0.5 / sqrt;

                    result.#x = (matrix.m23 - matrix.m32) * sqrt;
                    result.#y = (matrix.m31 - matrix.m13) * sqrt;
                    result.#z = (matrix.m12 - matrix.m21) * sqrt;
                } else if ((matrix.m11 >= matrix.m22) && (matrix.m11 >= matrix.m33)) {
                    sqrt = Math.sqrt(1.0 + matrix.m11 - matrix.m22 - matrix.m33);
                    half = 0.5 / sqrt;

                    result.#x = 0.5 * sqrt;
                    result.#y = (matrix.m12 + matrix.m21) * half;
                    result.#z = (matrix.m13 + matrix.m31) * half;
                    result.#w = (matrix.m23 - matrix.m32) * half;
                } else if (matrix.m22 > matrix.m33) {
                    sqrt = Math.sqrt(1.0 + matrix.m22 - matrix.m11 - matrix.m33);
                    half = 0.5 / sqrt;

                    result.#x = (matrix.m21 + matrix.m12) * half;
                    result.#y = 0.5 * sqrt;
                    result.#z = (matrix.m32 + matrix.m23) * half;
                    result.#w = (matrix.m31 - matrix.m13) * half;
                } else {
                    sqrt = Math.sqrt(1.0 + matrix.m33 - matrix.m11 - matrix.m22);
                    half = 0.5 / sqrt;

                    result.#x = (matrix.m31 + matrix.m13) * half;
                    result.#y = (matrix.m32 + matrix.m23) * half;
                    result.#z = 0.5 * sqrt;
                    result.#w = (matrix.m12 - matrix.m21) * half;
                }
                return result;
            })
            .add([Matrix, Quaternion], function (matrix, result) {
                const scale = matrix.m11 + matrix.m22 + matrix.m33;
                let sqrt, half;

                if (scale > 0.0) {
                    sqrt = Math.sqrt(scale + 1.0);
                    result.#w = sqrt * 0.5;
                    sqrt = 0.5 / sqrt;

                    result.#x = (matrix.m23 - matrix.m32) * sqrt;
                    result.#y = (matrix.m31 - matrix.m13) * sqrt;
                    result.#z = (matrix.m12 - matrix.m21) * sqrt;
                } else if ((matrix.m11 >= matrix.m22) && (matrix.m11 >= matrix.m33)) {
                    sqrt = Math.sqrt(1.0 + matrix.m11 - matrix.m22 - matrix.m33);
                    half = 0.5 / sqrt;

                    result.#x = 0.5 * sqrt;
                    result.#y = (matrix.m12 + matrix.m21) * half;
                    result.#z = (matrix.m13 + matrix.m31) * half;
                    result.#w = (matrix.m23 - matrix.m32) * half;
                } else if (matrix.m22 > matrix.m33) {
                    sqrt = Math.sqrt(1.0 + matrix.m22 - matrix.m11 - matrix.m33);
                    half = 0.5 / sqrt;

                    result.#x = (matrix.m21 + matrix.m12) * half;
                    result.#y = 0.5 * sqrt;
                    result.#z = (matrix.m32 + matrix.m23) * half;
                    result.#w = (matrix.m31 - matrix.m13) * half;
                } else {
                    sqrt = Math.sqrt(1.0 + matrix.m33 - matrix.m11 - matrix.m22);
                    half = 0.5 / sqrt;

                    result.#x = (matrix.m31 + matrix.m13) * half;
                    result.#y = (matrix.m32 + matrix.m23) * half;
                    result.#z = 0.5 * sqrt;
                    result.#w = (matrix.m12 - matrix.m21) * half;
                }
            }).compile() as typeof Quaternion.createFromRotationMatrix;

        return Quaternion.createFromRotationMatrix.apply(this, params);
    }

    /**
     * 用指定的偏转、俯仰和侧滚角度新建 Quaternion。
     * 重载形式包括 (yaw, pitch, roll) 与带输出参数 result 的四参数形式。
     * @param yaw 绕 y 轴的偏转角度，以弧度计。
     * @param pitch 绕 x 轴的俯仰角度，以弧度计。
     * @param roll 绕 z 轴的侧滚角度，以弧度计。
     * @param result 可选输出四元数；提供时原地写入结果。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    public static createFromYawPitchRoll: WithResult<[yaw: number, pitch: number, roll: number], Quaternion> =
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

                return new Quaternion(
                    (cosYaw * sinPitch * cosRoll) + (sinYaw * cosPitch * sinRoll),
                    (sinYaw * cosPitch * cosRoll) - (cosYaw * sinPitch * sinRoll),
                    (cosYaw * cosPitch * sinRoll) - (sinYaw * sinPitch * cosRoll),
                    (cosYaw * cosPitch * cosRoll) + (sinYaw * sinPitch * sinRoll)
                );
            })
            .add([Number, Number, Number, Quaternion], function (yaw, pitch, roll, result) {
                const halfRoll = roll * 0.5;
                const halfPitch = pitch * 0.5;
                const halfYaw = yaw * 0.5;

                const sinRoll = Math.sin(halfRoll);
                const cosRoll = Math.cos(halfRoll);

                const sinPitch = Math.sin(halfPitch);
                const cosPitch = Math.cos(halfPitch);

                const sinYaw = Math.sin(halfYaw);
                const cosYaw = Math.cos(halfYaw);

                result.#x = (cosYaw * sinPitch * cosRoll) + (sinYaw * cosPitch * sinRoll);
                result.#y = (sinYaw * cosPitch * cosRoll) - (cosYaw * sinPitch * sinRoll);
                result.#z = (cosYaw * cosPitch * sinRoll) - (sinYaw * sinPitch * cosRoll);
                result.#w = (cosYaw * cosPitch * cosRoll) + (sinYaw * sinPitch * sinRoll);
            }).compile();

    /**
     * 用一个 Quaternion 除以另一个 Quaternion。
     * 重载形式包括 (quaternion1, quaternion2) 与带输出参数 result 的三参数形式。
     * @param quaternion1 源 Quaternion。
     * @param quaternion2 除数。
     * @param result 可选输出四元数；提供时原地写入相除结果。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    public static divide: WithResult<[quaternion1: Quaternion, quaternion2: Quaternion], Quaternion> =
        overload()
            .add([Quaternion, Quaternion], function (quaternion1, quaternion2) {
                const q1x = quaternion1.#x, q1y = quaternion1.#y, q1z = quaternion1.#z, q1w = quaternion1.#w;
                const q2x = quaternion2.#x, q2y = quaternion2.#y, q2z = quaternion2.#z, q2w = quaternion2.#w;

                const q2MagnitudeSquared = q2x ** 2 + q2y ** 2 + q2z ** 2 + q2w ** 2;
                const inverseQ2Magnitude = 1 / q2MagnitudeSquared;

                const inverseQ2x = -q2x * inverseQ2Magnitude;
                const inverseQ2y = -q2y * inverseQ2Magnitude;
                const inverseQ2z = -q2z * inverseQ2Magnitude;
                const inverseQ2w = q2w * inverseQ2Magnitude;

                const crossProductYz = (q1y * inverseQ2z) - (q1z * inverseQ2y);
                const crossProductZx = (q1z * inverseQ2x) - (q1x * inverseQ2z);
                const crossProductXy = (q1x * inverseQ2y) - (q1y * inverseQ2x);
                const dotProduct = (q1x * inverseQ2x) + (q1y * inverseQ2y) + (q1z * inverseQ2z);

                return new Quaternion(
                    (q1x * inverseQ2w) + (inverseQ2x * q1w) + crossProductYz,
                    (q1y * inverseQ2w) + (inverseQ2y * q1w) + crossProductZx,
                    (q1z * inverseQ2w) + (inverseQ2z * q1w) + crossProductXy,
                    (q1w * inverseQ2w) - dotProduct
                );
            })
            .add([Quaternion, Quaternion, Quaternion], function (quaternion1, quaternion2, result) {
                const q1x = quaternion1.#x, q1y = quaternion1.#y, q1z = quaternion1.#z, q1w = quaternion1.#w;
                const q2x = quaternion2.#x, q2y = quaternion2.#y, q2z = quaternion2.#z, q2w = quaternion2.#w;

                const q2MagnitudeSquared = q2x ** 2 + q2y ** 2 + q2z ** 2 + q2w ** 2;
                const inverseQ2Magnitude = 1 / q2MagnitudeSquared;

                const inverseQ2x = -q2x * inverseQ2Magnitude;
                const inverseQ2y = -q2y * inverseQ2Magnitude;
                const inverseQ2z = -q2z * inverseQ2Magnitude;
                const inverseQ2w = q2w * inverseQ2Magnitude;

                const crossProductYz = (q1y * inverseQ2z) - (q1z * inverseQ2y);
                const crossProductZx = (q1z * inverseQ2x) - (q1x * inverseQ2z);
                const crossProductXy = (q1x * inverseQ2y) - (q1y * inverseQ2x);
                const dotProduct = (q1x * inverseQ2x) + (q1y * inverseQ2y) + (q1z * inverseQ2z);

                result.#x = (q1x * inverseQ2w) + (inverseQ2x * q1w) + crossProductYz;
                result.#y = (q1y * inverseQ2w) + (inverseQ2y * q1w) + crossProductZx;
                result.#z = (q1z * inverseQ2w) + (inverseQ2z * q1w) + crossProductXy;
                result.#w = (q1w * inverseQ2w) - dotProduct;
            }).compile();

    /**
     * 计算两个四元数的点积。
     * @param quaternion1 参与点积运算的第一个四元数。
     * @param quaternion2 参与点积运算的第二个四元数。
     * @returns 两个四元数四个对应分量乘积之和。
     */
    public static dot: (quaternion1: Quaternion, quaternion2: Quaternion) => number =
        overload()
            .add([Quaternion, Quaternion], function (quaternion1, quaternion2) {
                const x1 = quaternion1.#x, y1 = quaternion1.#y, z1 = quaternion1.#z, w1 = quaternion1.#w;
                const x2 = quaternion2.#x, y2 = quaternion2.#y, z2 = quaternion2.#z, w2 = quaternion2.#w;
                return (x1 * x2) + (y1 * y2) + (z1 * z2) + (w1 * w2);
            }).compile();

    /**
     * 返回 Quaternion 的逆四元数。
     * 重载形式包括 (quaternion) 与带输出参数 result 的双参数形式。
     * @param quaternion 源 Quaternion。
     * @param result 可选输出四元数；提供时原地写入逆四元数。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    public static inverse: WithResult<[quaternion: Quaternion], Quaternion> =
        overload()
            .add([Quaternion], function (quaternion) {
                const x = quaternion.#x, y = quaternion.#y, z = quaternion.#z, w = quaternion.#w;
                const x2 = x * x, y2 = y * y, z2 = z * z, w2 = w * w;
                const num = 1 / (x2 + y2 + z2 + w2);

                return new Quaternion(
                    -x * num,
                    -y * num,
                    -z * num,
                    w * num
                );
            })
            .add([Quaternion, Quaternion], function (quaternion, result) {
                const x = quaternion.#x, y = quaternion.#y, z = quaternion.#z, w = quaternion.#w;
                const x2 = x * x, y2 = y * y, z2 = z * z, w2 = w * w;
                const num = 1 / (x2 + y2 + z2 + w2);

                result.#x = -x * num;
                result.#y = -y * num;
                result.#z = -z * num;
                result.#w = w * num;
            }).compile();

    /**
     * 在两个四元数之间执行线性插值。
     * 重载形式包括 (quaternion1, quaternion2, amount) 与带输出参数 result 的四参数形式。
     * @param quaternion1 源四元数。
     * @param quaternion2 源四元数。
     * @param amount 指示四元数之间的插值距离的值。
     * @param result 可选输出四元数；提供时原地写入插值结果。
     * @returns 未提供 result 时返回新的归一化插值结果；提供 result 时原地写入并返回 void。
     */
    public static lerp: WithResult<[quaternion1: Quaternion, quaternion2: Quaternion, amount: number], Quaternion> =
        overload()
            .add([Quaternion, Quaternion, Number], function (quaternion1, quaternion2, amount) {
                const x1 = quaternion1.#x, y1 = quaternion1.#y, z1 = quaternion1.#z, w1 = quaternion1.#w;
                const x2 = quaternion2.#x, y2 = quaternion2.#y, z2 = quaternion2.#z, w2 = quaternion2.#w;

                const weight = 1 - amount;
                const signedAmount = Quaternion.dot(quaternion1, quaternion2) >= 0 ? amount : -amount;

                const result = new Quaternion(
                    weight * x1 + signedAmount * x2,
                    weight * y1 + signedAmount * y2,
                    weight * z1 + signedAmount * z2,
                    weight * w1 + signedAmount * w2
                );

                Quaternion.normalize(result, result);

                return result;
            })
            .add([Quaternion, Quaternion, Number, Quaternion], function (quaternion1, quaternion2, amount, result) {
                const x1 = quaternion1.#x, y1 = quaternion1.#y, z1 = quaternion1.#z, w1 = quaternion1.#w;
                const x2 = quaternion2.#x, y2 = quaternion2.#y, z2 = quaternion2.#z, w2 = quaternion2.#w;

                const weight = 1 - amount;
                const signedAmount = Quaternion.dot(quaternion1, quaternion2) >= 0 ? amount : -amount;

                result.#x = weight * x1 + signedAmount * x2;
                result.#y = weight * y1 + signedAmount * y2;
                result.#z = weight * z1 + signedAmount * z2;
                result.#w = weight * w1 + signedAmount * w2;

                Quaternion.normalize(result, result);
            }).compile();

    /**
     * 将四元数与标量或另一个四元数相乘。
     * 重载形式包括 (quaternion1, scaleFactor)、(quaternion1, quaternion2) 及其带输出参数 result 的变体。
     * @param quaternion1 源四元数。
     * @param scaleFactor 标量乘数，用于标量乘法重载。
     * @param quaternion2 右乘的四元数，用于四元数乘法重载。
     * @param result 可选输出四元数；提供时原地写入相乘结果。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    public static multiply: WithResult<[quaternion1: Quaternion, scaleFactor: number], Quaternion> &
        WithResult<[quaternion1: Quaternion, quaternion2: Quaternion], Quaternion> =
        overload()
            .add([Quaternion, Number], function (quaternion1, scaleFactor) {
                return new Quaternion(
                    quaternion1.#x * scaleFactor,
                    quaternion1.#y * scaleFactor,
                    quaternion1.#z * scaleFactor,
                    quaternion1.#w * scaleFactor
                );
            })
            .add([Quaternion, Number, Quaternion], function (quaternion1, scaleFactor, result) {
                result.#x = quaternion1.#x * scaleFactor;
                result.#y = quaternion1.#y * scaleFactor;
                result.#z = quaternion1.#z * scaleFactor;
                result.#w = quaternion1.#w * scaleFactor;
            })
            .add([Quaternion, Quaternion], function (quaternion1, quaternion2) {
                const x1 = quaternion1.#x, y1 = quaternion1.#y, z1 = quaternion1.#z, w1 = quaternion1.#w;
                const x2 = quaternion2.#x, y2 = quaternion2.#y, z2 = quaternion2.#z, w2 = quaternion2.#w;

                const yz = (y1 * z2) - (z1 * y2);
                const zx = (z1 * x2) - (x1 * z2);
                const xy = (x1 * y2) - (y1 * x2);
                const xyz = ((x1 * x2) + (y1 * y2)) + (z1 * z2);

                return new Quaternion(
                    ((x1 * w2) + (x2 * w1)) + yz,
                    ((y1 * w2) + (y2 * w1)) + zx,
                    ((z1 * w2) + (z2 * w1)) + xy,
                    (w1 * w2) - xyz
                );
            })
            .add([Quaternion, Quaternion, Quaternion], function (quaternion1, quaternion2, result) {
                const x1 = quaternion1.#x, y1 = quaternion1.#y, z1 = quaternion1.#z, w1 = quaternion1.#w;
                const x2 = quaternion2.#x, y2 = quaternion2.#y, z2 = quaternion2.#z, w2 = quaternion2.#w;

                const yz = (y1 * z2) - (z1 * y2);
                const zx = (z1 * x2) - (x1 * z2);
                const xy = (x1 * y2) - (y1 * x2);
                const xyz = ((x1 * x2) + (y1 * y2)) + (z1 * z2);

                result.#x = ((x1 * w2) + (x2 * w1)) + yz;
                result.#y = ((y1 * w2) + (y2 * w1)) + zx;
                result.#z = ((z1 * w2) + (z2 * w1)) + xy;
                result.#w = (w1 * w2) - xyz;
            }).compile();

    /**
     * 对四元数每个组件的符号取反。
     * 重载形式包括 (quaternion) 与带输出参数 result 的双参数形式。
     * @param quaternion 源四元数。
     * @param result 可选输出四元数；提供时原地写入取反结果。
     * @returns 未提供 result 时返回新的取反结果四元数；提供 result 时原地写入并返回 void。
     */
    public static negate: WithResult<[quaternion: Quaternion], Quaternion> =
        overload()
            .add([Quaternion], function (quaternion) {
                return new Quaternion(-quaternion.#x, -quaternion.#y, -quaternion.#z, -quaternion.#w);
            })
            .add([Quaternion, Quaternion], function (quaternion, result) {
                result.#x = -quaternion.#x;
                result.#y = -quaternion.#y;
                result.#z = -quaternion.#z;
                result.#w = -quaternion.#w;
            }).compile();

    /**
     * 以四元数的长度除四元数的每个组件。
     * 重载形式包括 (quaternion) 与带输出参数 result 的双参数形式。
     * @param quaternion 源四元数。
     * @param result 可选输出四元数；提供时原地写入归一化结果。
     * @returns 未提供 result 时返回新的归一化结果四元数；提供 result 时原地写入并返回 void。
     */
    public static normalize: WithResult<[quaternion: Quaternion], Quaternion> =
        overload()
            .add([Quaternion], function (quaternion) {
                const factor = 1 / Math.sqrt(quaternion.#x ** 2 + quaternion.#y ** 2 + quaternion.#z ** 2 + quaternion.#w ** 2);

                return new Quaternion(
                    quaternion.#x * factor,
                    quaternion.#y * factor,
                    quaternion.#z * factor,
                    quaternion.#w * factor
                );
            })
            .add([Quaternion, Quaternion], function (quaternion, result) {
                const factor = 1 / Math.sqrt(quaternion.#x ** 2 + quaternion.#y ** 2 + quaternion.#z ** 2 + quaternion.#w ** 2);

                result.#x = quaternion.#x * factor;
                result.#y = quaternion.#y * factor;
                result.#z = quaternion.#z * factor;
                result.#w = quaternion.#w * factor;
            }).compile();

    /**
     * 使用球面线性插值计算两个四元数之间的插值。
     * 重载形式包括 (quaternion1, quaternion2, amount) 与带输出参数 result 的四参数形式。
     * @param quaternion1 源四元数。
     * @param quaternion2 源四元数。
     * @param amount 指示要在四元数之间插入多远距离的值。
     * @param result 可选输出四元数；提供时原地写入插值结果。
     * @returns 未提供 result 时返回新的插值结果四元数；提供 result 时原地写入并返回 void。
     */
    public static slerp: WithResult<[quaternion1: Quaternion, quaternion2: Quaternion, amount: number], Quaternion> =
        overload()
            .add([Quaternion, Quaternion, Number], function (quaternion1, quaternion2, amount) {
                const x1 = quaternion1.#x, y1 = quaternion1.#y, z1 = quaternion1.#z, w1 = quaternion1.#w;
                const x2 = quaternion2.#x, y2 = quaternion2.#y, z2 = quaternion2.#z, w2 = quaternion2.#w;

                let dotProduct = Quaternion.dot(quaternion1, quaternion2);
                const isNegative = dotProduct < 0;
                dotProduct = isNegative ? -dotProduct : dotProduct;

                let scale0, scale1;
                if (dotProduct > 0.999999) {
                    scale1 = 1 - amount;
                    scale0 = isNegative ? -amount : amount;
                } else {
                    const angle = Math.acos(dotProduct);
                    const sinAngle = 1.0 / Math.sin(angle);
                    scale1 = Math.sin((1 - amount) * angle) * sinAngle;
                    scale0 = Math.sin(amount * angle) * sinAngle;
                    isNegative && (scale0 = -scale0);
                }

                return new Quaternion(
                    scale1 * x1 + scale0 * x2,
                    scale1 * y1 + scale0 * y2,
                    scale1 * z1 + scale0 * z2,
                    scale1 * w1 + scale0 * w2
                );
            })
            .add([Quaternion, Quaternion, Number, Quaternion], function (quaternion1, quaternion2, amount, result) {
                const x1 = quaternion1.#x, y1 = quaternion1.#y, z1 = quaternion1.#z, w1 = quaternion1.#w;
                const x2 = quaternion2.#x, y2 = quaternion2.#y, z2 = quaternion2.#z, w2 = quaternion2.#w;

                let dotProduct = Quaternion.dot(quaternion1, quaternion2);
                const isNegative = dotProduct < 0;
                dotProduct = isNegative ? -dotProduct : dotProduct;

                let scale0, scale1;
                if (dotProduct > 0.999999) {
                    scale1 = 1 - amount;
                    scale0 = isNegative ? -amount : amount;
                } else {
                    const angle = Math.acos(dotProduct);
                    const sinAngle = 1.0 / Math.sin(angle);
                    scale1 = Math.sin((1 - amount) * angle) * sinAngle;
                    scale0 = Math.sin(amount * angle) * sinAngle;
                    isNegative && (scale0 = -scale0);
                }

                result.#x = scale1 * x1 + scale0 * x2;
                result.#y = scale1 * y1 + scale0 * y2;
                result.#z = scale1 * z1 + scale0 * z2;
                result.#w = scale1 * w1 + scale0 * w2;
            }).compile();

    /**
     * 将一个四元数减去另一个四元数。
     * 重载形式包括 (quaternion1, quaternion2) 与带输出参数 result 的三参数形式。
     * @param quaternion1 源四元数。
     * @param quaternion2 源四元数。
     * @param result 可选输出四元数；提供时原地写入相减结果。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    public static subtract: WithResult<[quaternion1: Quaternion, quaternion2: Quaternion], Quaternion> =
        overload()
            .add([Quaternion, Quaternion], function (quaternion1, quaternion2) {
                return new Quaternion(
                    quaternion1.#x - quaternion2.#x,
                    quaternion1.#y - quaternion2.#y,
                    quaternion1.#z - quaternion2.#z,
                    quaternion1.#w - quaternion2.#w
                );
            })
            .add([Quaternion, Quaternion, Quaternion], function (quaternion1, quaternion2, result) {
                result.#x = quaternion1.#x - quaternion2.#x;
                result.#y = quaternion1.#y - quaternion2.#y;
                result.#z = quaternion1.#z - quaternion2.#z;
                result.#w = quaternion1.#w - quaternion2.#w;
            }).compile();

    /**
     * 对传入的四元数取反。
     * @param other 用于取反的四元数。
     * @returns 取反后的四元数。
     */
    public static ["-"](other: Quaternion): Quaternion;
    /**
     * 静态取反运算符 `-` 的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 传入四元数逐分量取反后的新四元数。
     */
    public static ["-"](...params: any): any {
        Quaternion["-"] = overload([Quaternion], function (other: Quaternion) {
            return Quaternion.negate(other);
        }).compile();

        return Quaternion["-"].apply(this, params);
    }

    /**
     * 将当前四元数与另一个四元数相加。
     * @param other 用于相加的四元数。
     * @returns 相加后的四元数。
     */
    public ["+"](other: Quaternion): Quaternion;
    /**
     * 实例加法运算符 `+` 的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前四元数与另一个四元数相加后的新四元数。
     */
    public ["+"](...params: any): any {
        Quaternion.prototype["+"] = overload([Quaternion], function (this: Quaternion, other: Quaternion) {
            return Quaternion.add(this, other);
        }).compile();

        return Quaternion.prototype["+"].apply(this, params);
    }

    /**
     * 将当前四元数与另一个四元数相减。
     * @param other 用于相减的四元数。
     * @returns 相减后的四元数。
     */
    public ["-"](other: Quaternion): Quaternion;
    /**
     * 实例减法运算符 `-` 的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前四元数减去另一个四元数后的新四元数。
     */
    public ["-"](...params: any): any {
        Quaternion.prototype["-"] = overload([Quaternion], function (this: Quaternion, other: Quaternion) {
            return Quaternion.subtract(this, other);
        }).compile();

        return Quaternion.prototype["-"].apply(this, params);
    }

    /**
     * 将当前四元数与另一个四元数相乘。
     * @param other 用于相乘的四元数。
     * @returns 相乘后的四元数。
     */
    public ["*"](other: Quaternion): Quaternion;
    /**
     * 将当前四元数与一个标量值相乘。
     * @param scaleFactor 标量值。
     * @returns 相乘后的四元数。
     */
    public ["*"](scaleFactor: number): Quaternion;
    /**
     * 实例乘法运算符 `*` 的重载实现，支持与四元数或标量相乘，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 相乘后的新四元数。
     */
    public ["*"](...params: any): any {
        Quaternion.prototype["*"] = overload()
            .add([Quaternion], function (this: Quaternion, other: Quaternion) {
                return Quaternion.multiply(this, other);
            })
            .add([Number], function (this: Quaternion, scaleFactor: number) {
                return Quaternion.multiply(this, scaleFactor);
            }).compile();

        return Quaternion.prototype["*"].apply(this, params);
    }

    /**
     * 将当前四元数与另一个四元数相除。
     * @param other 用于相除的四元数。
     * @returns 相除后的四元数。
     */
    public ["/"](other: Quaternion): Quaternion;
    /**
     * 实例除法运算符 `/` 的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前四元数除以另一个四元数后的新四元数。
     */
    public ["/"](...params: any): any {
        Quaternion.prototype["/"] = overload([Quaternion], function (this: Quaternion, other: Quaternion) {
            return Quaternion.divide(this, other);
        }).compile();

        return Quaternion.prototype["/"].apply(this, params);
    }

    /**
     * 确定指定的四元数是否等于当前四元数。
     * @param other 用于与当前四元数比较的四元数。
     * @returns 是否相等。
     */
    public ["=="](other: Quaternion): boolean;
    /**
     * 实例相等比较运算符 `==` 的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 当 other 为 Quaternion 且四个分量完全相等时返回 true，否则返回 false。
     */
    public ["=="](...params: any): any {
        Quaternion.prototype["=="] = overload([Quaternion], function (this: Quaternion, other: Quaternion) {
            return this.equals(other);
        }).compile();

        return Quaternion.prototype["=="].apply(this, params);
    }

    /**
     * 确定指定的四元数是否不等于当前四元数。
     * @param other 用于与当前四元数比较的四元数。
     * @returns 是否不相等。
     */
    public ["!="](other: Quaternion): boolean;
    /**
     * 实例不等比较运算符 `!=` 的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 当当前四元数与 other 不相等时返回 true，否则返回 false。
     */
    public ["!="](...params: any): any {
        Quaternion.prototype["!="] = overload([Quaternion], function (this: Quaternion, other: Quaternion) {
            return !this.equals(other);
        }).compile();

        return Quaternion.prototype["!="].apply(this, params);
    }

    /**
     * 将该 Quaternion 变换为其共轭。
     */
    public conjugate(): void;
    /**
     * 实例共轭操作的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 无返回值；直接原地将当前实例的 x、y、z 分量取反。
     */
    public conjugate(...params: any): any {
        Quaternion.prototype.conjugate = overload([], function (this: Quaternion) {
            this.#x = -this.#x;
            this.#y = -this.#y;
            this.#z = -this.#z;
        }).compile();

        return Quaternion.prototype.conjugate.apply(this, params);
    }

    /**
     * 计算四元数的长度。
     * @returns 四元数的长度。
     */
    public length(): number;
    /**
     * 实例长度计算的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前四元数的欧几里得长度。
     */
    public length(...params: any): any {
        Quaternion.prototype.length = overload([], function (this: Quaternion) {
            return Math.sqrt(this.#x ** 2 + this.#y ** 2 + this.#z ** 2 + this.#w ** 2);
        }).compile();

        return Quaternion.prototype.length.apply(this, params);
    }

    /**
     * 计算四元数的平方长度。
     * @returns 四元数的平方长度。
     */
    public lengthSquared(): number;
    /**
     * 实例平方长度计算的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前四元数四个分量平方之和。
     */
    public lengthSquared(...params: any): any {
        Quaternion.prototype.lengthSquared = overload([], function (this: Quaternion) {
            return this.#x ** 2 + this.#y ** 2 + this.#z ** 2 + this.#w ** 2;
        }).compile();

        return Quaternion.prototype.lengthSquared.apply(this, params);
    }

    /**
     * 以四元数的长度除四元数的每个组件。
     */
    public normalize(): void;
    /**
     * 实例归一化操作的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 无返回值；直接原地归一化当前实例。
     */
    public normalize(...params: any): any {
        Quaternion.prototype.normalize = overload([], function (this: Quaternion) {
            const num = 1 / Math.sqrt(this.#x ** 2 + this.#y ** 2 + this.#z ** 2 + this.#w ** 2);
            this.#x *= num;
            this.#y *= num;
            this.#z *= num;
            this.#w *= num;
        }).compile();

        return Quaternion.prototype.normalize.apply(this, params);
    }

    /**
     * 确定指定的 Object 是否等于 Quaternion。
     * @param other 用于与当前 Quaternion 比较的 Quaternion。
     * @returns 是否相等。
     */
    public equals(other: Quaternion): boolean;
    /**
     * 实例相等比较的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 当 other 为 Quaternion 且四个分量完全相等时返回 true，否则返回 false。
     */
    public equals(...params: any): any {
        Quaternion.prototype.equals = overload([Quaternion], function (this: Quaternion, other) {
            return this.#x === other.#x && this.#y === other.#y && this.#z === other.#z && this.#w === other.#w;
        }).any(() => false).compile();

        return Quaternion.prototype.equals.apply(this, params);
    }

    /**
     * 检索当前对象的字符串呈现。
     * @returns 当前对象的字符串呈现。
     */
    public toString(): string;
    /**
     * 实例字符串化的重载实现，首次调用时编译并缓存重载函数。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前实例的 JSON 字符串表示。
     */
    public toString(...params: any): any {
        Quaternion.prototype.toString = overload([], function (this: Quaternion) {
            return JSON.stringify(this);
        }).compile();

        return Quaternion.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 Quaternion 的 JSON 表示形式。
     * @returns 当前 Quaternion 的 JSON 表示形式。
     */
    public toJSON(): object {
        return {
            /** 四元数的 x 分量。 */
            x: this.#x,
            /** 四元数的 y 分量。 */
            y: this.#y,
            /** 四元数的 z 分量。 */
            z: this.#z,
            /** 四元数的 w 分量。 */
            w: this.#w
        };
    }
}

export default Quaternion;
