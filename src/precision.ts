import type { Point2, Point3 } from './spatial/common.js';

/** 同时提供绝对和相对误差的容差策略。 */
export class Tolerance {
    /** 绝对误差的固定下限，使用与输入相同的尺度单位。 */
    readonly absolute: number;
    /** 相对于问题尺度的误差比例系数。 */
    readonly relative: number;

    /**
     * 创建同时支持绝对与相对误差的容差策略。
     * @param absolute 非负有限绝对误差下限，默认 `1e-12`。
     * @param relative 非负有限相对误差系数，默认 `1e-12`。
     * @throws {RangeError} 当任一参数不是有限非负数时抛出。
     */
    constructor(absolute = 1e-12, relative = 1e-12) {
        if (!Number.isFinite(absolute) || !Number.isFinite(relative) || absolute < 0 || relative < 0) {
            throw new RangeError('容差值必须为有限非负数。');
        }
        this.absolute = absolute;
        this.relative = relative;
    }

    /**
     * 计算在给定尺度下允许的最大误差。
     * @param scale 参与比较的数值尺度，默认 1。
     * @returns `max(absolute, relative × |scale|)`。
     */
    limit(scale = 1) { return Math.max(this.absolute, this.relative * Math.abs(scale)); }
    /**
     * 按较大的绝对值定标判断两个数是否在容差内相等。相同无穷值相等，NaN 与任何值均不相等。
     * @param a 第一个待比较的数值。
     * @param b 第二个待比较的数值。
     * @param scale 相对误差参照尺度，默认取 `|a|` 与 `|b|` 的较大值。
     * @returns 若两数在给定容差内相等则为 `true`。
     */
    equals(a: number, b: number, scale = Math.max(Math.abs(a), Math.abs(b))) {
        if (a === b) return true;
        if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
        const delta = Math.abs(a - b);
        // 两个异号大数的差和相对容差阈值可能同时溢出。
        if (!Number.isFinite(delta)) return Math.abs(a / scale - b / scale) <= this.relative;
        return delta <= this.limit(scale);
    }
    /**
     * 判断数值是否在零的容差范围内。默认只用绝对误差；可传入问题尺度以启用相对误差。
     * @param value 待判断的数值。
     * @param scale 相对误差参照尺度，默认 0。
     * @returns 若 `value` 与 0 在容差内相等则为 `true`。
     */
    zero(value: number, scale = 0) { return this.equals(value, 0, scale); }
    /**
     * 判断 `a` 是否明确小于 `b`，容差内的相等不视为小于。
     * @param a 左侧数值。
     * @param b 右侧数值。
     * @param scale 可选相对误差参照尺度；省略时取两数绝对值的较大值。
     * @returns 若 `a < b` 且二者不相等则为 `true`。
     */
    less(a: number, b: number, scale?: number) { return a < b && !this.equals(a, b, scale); }
    /**
     * 判断 `a` 是否明确大于 `b`，容差内的相等不视为大于。
     * @param a 左侧数值。
     * @param b 右侧数值。
     * @param scale 可选相对误差参照尺度；省略时取两数绝对值的较大值。
     * @returns 若 `a > b` 且二者不相等则为 `true`。
     */
    greater(a: number, b: number, scale?: number) { return a > b && !this.equals(a, b, scale); }
    /**
     * 在容差意义下比较两个数。
     * @param a 左侧数值。
     * @param b 右侧数值。
     * @param scale 可选相对误差参照尺度。
     * @returns 容差内返回 0，否则按数值顺序返回 `-1` 或 `1`。
     * @throws {RangeError} 当任一输入为 NaN 时抛出。
     */
    compare(a: number, b: number, scale?: number) {
        if (Number.isNaN(a) || Number.isNaN(b)) throw new RangeError('无法比较 NaN。');
        return this.equals(a, b, scale) ? 0 : (a < b ? -1 : 1);
    }
}

/** 有向符号：负、零、正分别表示为 `-1`、`0`、`1`。 */
type Sign = -1 | 0 | 1;
/** 对外导出的几何方向符号类型。 */
export type { Sign as OrientationSign };

// 把所有原始坐标（不是已舍入的差）转为公用二进制指数下的有符号整数。
// 行列式只差一个正的比例因子，因此可直接取 BigInt 的符号。
const bits = new DataView(new ArrayBuffer(8));

/**
 * 将若干有限浮点坐标无损转换为具有共同二进制指数缩放比例的 BigInt。
 * @param values 参与精确行列式计算的原始坐标值。
 * @returns 与输入顺序对应、保留精确相对比例的整数数组。
 * @throws {RangeError} 当任一坐标不是有限数时抛出。
 */
function exactCoordinates(...values: number[]) {
    let minimum = 2047;
    const exponents: number[] = [];
    const integers = values.map(value => {
        if (!Number.isFinite(value)) throw new RangeError('谓词输入必须为有限数。');
        bits.setFloat64(0, value);
        const raw = bits.getBigUint64(0), biased = Number((raw >> 52n) & 2047n);
        // 次正规数与最小正规数指数相同，但没有隐含的首位 1。
        const exponent = biased || 1;
        exponents.push(exponent);
        if (value !== 0) minimum = Math.min(minimum, exponent);
        const mantissa = (raw & 0xfffffffffffffn) | (biased ? 1n << 52n : 0n);
        return value < 0 ? -mantissa : mantissa;
    });
    return integers.map((n, i) => n === 0n ? 0n : n << BigInt(exponents[i] - minimum));
}

// 过滤器只处理这个范围内的边分量，保证三次乘积及其误差界不会上下溢。
/**
 * 判断浮点分量是否处于快速过滤器的安全动态范围内。
 * @param value 待检查的浮点分量。
 * @returns 值为零或绝对值位于 `[2^-250, 2^250]` 时为 `true`。
 */
function safe(value: number) {
    return value === 0 || (Math.abs(value) >= 2 ** -250 && Math.abs(value) <= 2 ** 250);
}

/**
 * 将 BigInt 行列式结果映射为方向符号。
 * @param value 精确计算得到的行列式值。
 * @returns 负值返回 `-1`，正值返回 `1`，零返回 `0`。
 */
function sign(value: bigint): Sign { return value < 0n ? -1 : value > 0n ? 1 : 0; }

/**
 * 计算标量二维定向面积的符号；先用误差界过滤，不确定时回退到精确算术。
 * @param ax 第一个点的 x 坐标。
 * @param ay 第一个点的 y 坐标。
 * @param bx 第二个点的 x 坐标。
 * @param by 第二个点的 y 坐标。
 * @param cx 第三个点的 x 坐标。
 * @param cy 第三个点的 y 坐标。
 * @returns 逆时针为正、顺时针为负、共线为零的符号。
 */
function orientPlane(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): Sign {
    const u = bx - ax, v = by - ay, s = cx - ax, t = cy - ay;
    const left = u * t, right = v * s, det = left - right;
    const bound = (Math.abs(left) + Math.abs(right)) * (4 * Number.EPSILON);
    if (Math.abs(det) > bound && safe(u) && safe(v) && safe(s) && safe(t)) return det < 0 ? -1 : 1;
    const [x, y, x1, y1, x2, y2] = exactCoordinates(ax, ay, bx, by, cx, cy);
    return sign((x1 - x) * (y2 - y) - (y1 - y) * (x2 - x));
}

/** 自适应精度的常用几何符号谓词。结果为 -1、0、1。 */
export class Predicates {
    /**
     * 计算二维有向面积的符号：逆时针为正，顺时针为负，共线为零。
     * @param a 第一个点。
     * @param b 第二个点。
     * @param c 第三个点。
     * @returns 定向符号：`-1` 为顺时针，`0` 为共线，`1` 为逆时针。
     */
    static orient2d(a: Point2, b: Point2, c: Point2): Sign {
        return orientPlane(a.x, a.y, b.x, b.y, c.x, c.y);
    }

    /**
     * 计算右手系三重积 `((b-a)×(c-a))·(d-a)` 的符号。
     * @param a 三角形的第一个顶点。
     * @param b 三角形的第二个顶点。
     * @param c 三角形的第三个顶点。
     * @param d 参与定向的第四个点；位于法向一侧时结果为正。
     * @returns 负、零或正对应的方向符号。
     */
    static orient3d(a: Point3, b: Point3, c: Point3, d: Point3): Sign {
        const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
        const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
        const wx = d.x - a.x, wy = d.y - a.y, wz = d.z - a.z;
        const p = vy * wz, q = vz * wy, r = vz * wx, s = vx * wz, t = vx * wy, u = vy * wx;
        const det = ux * (p - q) + uy * (r - s) + uz * (t - u);
        // 上界使用六个单项式的绝对值之和，不能先在子式内相消。
        const permanent = Math.abs(ux) * (Math.abs(p) + Math.abs(q))
            + Math.abs(uy) * (Math.abs(r) + Math.abs(s)) + Math.abs(uz) * (Math.abs(t) + Math.abs(u));
        if (Math.abs(det) > permanent * (8 * Number.EPSILON)
            && safe(ux) && safe(uy) && safe(uz) && safe(vx) && safe(vy) && safe(vz) && safe(wx) && safe(wy) && safe(wz)) {
            return det < 0 ? -1 : 1;
        }
        const [x, y, z, bx, by, bz, cx, cy, cz, dx, dy, dz] = exactCoordinates(
            a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, d.x, d.y, d.z);
        return sign((bx - x) * ((cy - y) * (dz - z) - (cz - z) * (dy - y))
            + (by - y) * ((cz - z) * (dx - x) - (cx - x) * (dz - z))
            + (bz - z) * ((cx - x) * (dy - y) - (cy - y) * (dx - x)));
    }

    /**
     * 判断二维或三维共线；三维点须在三个坐标平面上的投影均共线。
     * @param a 第一个点。
     * @param b 第二个点。
     * @param c 第三个点。
     * @returns 三点共线时为 `true`。
     * @throws {TypeError} 当三个点的维度不一致时抛出。
     */
    static collinear(a: Point2 | Point3, b: Point2 | Point3, c: Point2 | Point3) {
        if ('z' in a && 'z' in b && 'z' in c) {
            return this.orient2d(a, b, c) === 0 && orientPlane(a.x, a.z, b.x, b.z, c.x, c.z) === 0
                && orientPlane(a.y, a.z, b.y, b.z, c.y, c.z) === 0;
        }
        if ('z' in a || 'z' in b || 'z' in c) throw new TypeError('所有点必须具有相同的维度。');
        return this.orient2d(a, b, c) === 0;
    }
    /**
     * 判断四个三维点是否共面，含退化情形。
     * @param a 第一个点。
     * @param b 第二个点。
     * @param c 第三个点。
     * @param d 第四个点。
     * @returns 四点共面时为 `true`。
     */
    static coplanar(a: Point3, b: Point3, c: Point3, d: Point3) { return this.orient3d(a, b, c, d) === 0; }
    /**
     * 闭半空间测试；在平面上的点视作同时位于两侧。
     * @param a 第一个待测试点。
     * @param b 第二个待测试点。
     * @param planeA 定义有向平面的第一个点。
     * @param planeB 定义有向平面的第二个点。
     * @param planeC 定义有向平面的第三个点。
     * @returns 若两点位于同一闭半空间（含平面本身）则为 `true`。
     */
    static sameSide(a: Point3, b: Point3, planeA: Point3, planeB: Point3, planeC: Point3) {
        const first = this.orient3d(planeA, planeB, planeC, a), second = this.orient3d(planeA, planeB, planeC, b);
        return first === 0 || second === 0 || first === second;
    }
    /**
     * 判断二维点是否在非退化三角形内部或边上。
     * @param point 待测试的点。
     * @param a 三角形的第一个顶点。
     * @param b 三角形的第二个顶点。
     * @param c 三角形的第三个顶点。
     * @returns 点位于三角形内部或边上时为 `true`；退化三角形返回 `false`。
     */
    static pointInTriangle(point: Point2, a: Point2, b: Point2, c: Point2) {
        if (this.orient2d(a, b, c) === 0) return false;
        const ab = this.orient2d(a, b, point), bc = this.orient2d(b, c, point), ca = this.orient2d(c, a, point);
        return (ab >= 0 && bc >= 0 && ca >= 0) || (ab <= 0 && bc <= 0 && ca <= 0);
    }
}
