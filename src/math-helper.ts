import overload from "@jyostudio/overload";

/** smoothDamp 的速度状态，跨帧复用。 */
export interface DampingState {
    /** 当前速度，由 `smoothDamp` 原地更新并用于下一帧计算。 */
    velocity: number;
}

/**
 * 校验数值非负，否则抛出 `RangeError`。
 * @param value 要校验的数值；`NaN` 也会被拒绝。
 * @param name 用于错误消息的参数名称。
 * @returns 原样返回 `value`。
 */
function nonnegative(value: number, name: string): number {
    if (!(value >= 0)) throw new RangeError(`${name} 必须非负。`);
    return value;
}

/**
 * 计算数值除以正倍数的向下取整余数，结果始终位于 `[0, multiple)`。
 * @param value 被除数，必须为安全整数。
 * @param multiple 正整数倍数，必须为安全整数。
 * @returns 非负余数。
 */
function alignment(value: number, multiple: number): number {
    if (!Number.isSafeInteger(value) || !Number.isSafeInteger(multiple) || multiple <= 0) {
        throw new RangeError('对齐需要安全整数和正整数倍数。');
    }
    const remainder = value % multiple;
    return remainder < 0 ? remainder + multiple : remainder;
}

/**
 * 包含常用的预计算值。
 * @class
 */
export class MathHelper {
    /** 默认几何比较容差。机器精度另见 epsilon32、epsilon64。 */
    static readonly epsilon = 1e-6;
    /** 单精度浮点数的机器精度，等于 2^-23。 */
    static readonly epsilon32 = 2 ** -23;
    /** 双精度浮点数的机器精度，等于 `Number.EPSILON`。 */
    static readonly epsilon64 = Number.EPSILON;
    /** π/2。 */
    static readonly halfPi = Math.PI / 2;
    /** 1/π。 */
    static readonly invPi = 1 / Math.PI;
    /** 1/(2π)。 */
    static readonly invTwoPi = 1 / (2 * Math.PI);
    /** √2。 */
    static readonly sqrt2 = Math.SQRT2;
    /** √3。 */
    static readonly sqrt3 = Math.sqrt(3);
    /** 1/√2。 */
    static readonly invSqrt2 = Math.SQRT1_2;
    /** 黄金比例 (1+√5)/2。 */
    static readonly goldenRatio = (1 + Math.sqrt(5)) / 2;
    /** 度转弧度的乘数，等于 π/180。 */
    static readonly deg2Rad = Math.PI / 180;
    /** 弧度转度的乘数，等于 180/π。 */
    static readonly rad2Deg = 180 / Math.PI;

    /**
     * 根据数值量级计算相对容差。
     * @param a 第一个参与比较的数值。
     * @param b 第二个参与比较的数值。
     * @param relative 相对容差系数，默认是 `MathHelper.epsilon`；必须非负。
     * @returns 相对容差绝对值，等于 `relative * max(|a|, |b|)`。
     */
    static relativeEpsilon(a: number, b: number, relative = MathHelper.epsilon): number {
        return nonnegative(relative, 'relative') * Math.max(Math.abs(a), Math.abs(b));
    }

    /**
     * 使用绝对和相对容差比较两个数值。NaN 从不相等，同号无穷相等。
     * @param a 第一个数值。
     * @param b 第二个数值。
     * @param absolute 绝对容差，默认是 `MathHelper.epsilon`；必须非负。
     * @param relative 相对容差系数，默认与 `absolute` 相同；必须非负。
     * @returns 两数在容差内相等，或同为相同符号的无穷时返回 `true`。
     */
    static nearlyEqual(a: number, b: number, absolute = MathHelper.epsilon, relative = absolute): boolean {
        const tolerance = Math.max(nonnegative(absolute, 'absolute'), MathHelper.relativeEpsilon(a, b, relative));
        return a === b || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance);
    }
    /** 与 `nearlyEqual` 等价的别名。 */
    static readonly approximately = MathHelper.nearlyEqual;
    /** 与 `Number.isFinite` 等价的别名，仅对有限数值返回 `true`。 */
    static readonly isFinite = Number.isFinite;

    /**
     * 判断数值是否位于零附近，只使用绝对误差。
     * @param value 要检查的数值。
     * @param epsilon 绝对容差，默认是 `MathHelper.epsilon`；必须非负。
     * @returns 当 `|value| <= epsilon` 时返回 `true`。
     */
    static nearlyZero(value: number, epsilon = MathHelper.epsilon): boolean {
        return Math.abs(value) <= nonnegative(epsilon, 'epsilon');
    }
    /** 与 `nearlyZero` 等价的别名。 */
    static readonly isNearlyZero = MathHelper.nearlyZero;
    /** 与 `Math.sign` 等价的别名，返回数值的符号（-1、0 或 1）。 */
    static readonly sign = Math.sign;
    /**
     * 复制符号，保留负零。
     * @param value 提供绝对值的数值。
     * @param sign 提供符号的数值；为负（含 `-0`）时结果带负号。
     * @returns 具有 `sign` 的符号和 `value` 的绝对值的数值。
     */
    static copySign(value: number, sign: number): number {
        return sign < 0 || Object.is(sign, -0) ? -Math.abs(value) : Math.abs(value);
    }
    /**
     * 计算数值的平方。
     * @param x 要平方的数值。
     * @returns `x * x`。
     */
    static square(x: number): number { return x * x; }
    /**
     * 计算数值的立方。
     * @param x 要立方的数值。
     * @returns `x * x * x`。
     */
    static cube(x: number): number { return x * x * x; }
    /**
     * 取 [0,1] 内的饱和值。
     * @param x 输入值。
     * @returns 钳制到 [0,1] 后的值。
     */
    static saturate(x: number): number { return Math.min(1, Math.max(0, x)); }
    /**
     * 计算小数部分，负数按向下取整计算。
     * @param x 输入值。
     * @returns 位于 [0,1) 的小数部分。
     */
    static frac(x: number): number { return x - Math.floor(x); }
    /**
     * 计算非负欧几里得余数。
     * @param x 被除数。
     * @param modulus 模数，取绝对值参与计算；必须为非零有限数。
     * @returns 位于 `[0, |modulus|)` 的余数；模数非法时抛出 `RangeError`。
     */
    static mod(x: number, modulus: number): number {
        const m = Math.abs(modulus);
        if (!m || !Number.isFinite(m)) throw new RangeError('模数必须为非零有限数。');
        const r = x % m;
        return r < 0 ? (r + m) % m : r === 0 ? 0 : r;
    }
    /**
     * 按指定周期循环。
     * @param value 输入值。
     * @param length 循环周期，默认是 1；必须非负。
     * @returns 位于 `[0, length)` 的循环结果。
     */
    static repeat(value: number, length = 1): number {
        return MathHelper.mod(value, nonnegative(length, 'length'));
    }
    /**
     * 在 0 和 `length` 之间往返。
     * @param value 输入值。
     * @param length 往返区间的长度，默认是 1；必须非负。
     * @returns 位于 `[0, length]` 的往返值。
     */
    static pingPong(value: number, length = 1): number {
        return length - Math.abs(MathHelper.repeat(value, 2 * nonnegative(length, 'length')) - length);
    }
    /**
     * 返回未截断的插值比例；退化区间返回 0。
     * @param start 区间起点。
     * @param end 区间终点。
     * @param value 区间内的取值。
     * @returns 未截断的插值比例；`start === end` 时返回 0。
     */
    static inverseLerp(start: number, end: number, value: number): number {
        return start === end ? 0 : (value - start) / (end - start);
    }
    /**
     * 从一个区间线性映射到另一个区间，允许外推。
     * @param value 输入值。
     * @param fromMin 源区间下界。
     * @param fromMax 源区间上界。
     * @param toMin 目标区间下界。
     * @param toMax 目标区间上界。
     * @returns 映射后的值，允许超出目标区间。
     */
    static remap(value: number, fromMin: number, fromMax: number, toMin: number, toMax: number): number {
        return toMin + (toMax - toMin) * MathHelper.inverseLerp(fromMin, fromMax, value);
    }
    /**
     * 将值吸附到以 `origin` 为原点的等距网格。
     * @param value 要吸附的数值。
     * @param spacing 网格间距，必须为有限正数。
     * @param origin 网格原点，默认是 0。
     * @returns 最接近的网格点；`spacing` 非法时抛出 `RangeError`。
     */
    static snap(value: number, spacing: number, origin = 0): number {
        if (!(spacing > 0) || !Number.isFinite(spacing)) throw new RangeError('网格间距必须为有限正数。');
        return origin + Math.round((value - origin) / spacing) * spacing;
    }
    /**
     * 每次最多朝目标移动 `maxDelta`。
     * @param current 当前值。
     * @param target 目标值。
     * @param maxDelta 单次最大移动量，必须非负。
     * @returns 朝目标移动至多 `maxDelta` 后的值；到达或越过目标时返回 `target`。
     */
    static moveTowards(current: number, target: number, maxDelta: number): number {
        const delta = target - current;
        return Math.abs(delta) <= nonnegative(maxDelta, 'maxDelta') ? target : current + Math.sign(delta) * maxDelta;
    }
    /**
     * 按秒计算的指数衰减插值。
     * @param current 当前值。
     * @param target 目标值。
     * @param lambda 衰减速率，必须非负。
     * @param deltaTime 经过的时间（秒），必须非负。
     * @returns 插值后的值；`deltaTime` 为 0 时返回 `current`。
     */
    static damp(current: number, target: number, lambda: number, deltaTime: number): number {
        const t = nonnegative(lambda, 'lambda') * nonnegative(deltaTime, 'deltaTime');
        return deltaTime === 0 ? current : current - (target - current) * Math.expm1(-t);
    }
    /**
     * 临界阻尼弹簧。原地更新速度，时间以秒计。
     * @param current 当前值。
     * @param target 目标值。
     * @param state 速度状态，会被原地更新。
     * @param smoothTime 期望到达目标的大致时间（秒），内部下限为 1e-6；必须非负。
     * @param deltaTime 经过的时间（秒），必须非负。
     * @param maxSpeed 最大移动速度，默认是 `Infinity`；必须非负。
     * @returns 更新后的值；到达目标或越过目标时返回 `target` 并将速度清零。
     */
    static smoothDamp(current: number, target: number, state: DampingState, smoothTime: number, deltaTime: number, maxSpeed = Infinity): number {
        nonnegative(deltaTime, 'deltaTime');
        nonnegative(maxSpeed, 'maxSpeed');
        if (!deltaTime) return current;
        const time = Math.max(1e-6, nonnegative(smoothTime, 'smoothTime'));
        const omega = 2 / time, decay = Math.exp(-omega * deltaTime);
        const limit = maxSpeed * time;
        const change = Math.max(-limit, Math.min(current - target, limit));
        const temp = (state.velocity + omega * change) * deltaTime;
        const next = current - change + (change + temp) * decay;
        if (current === target || (target > current ? next >= target : next <= target)) {
            state.velocity = 0;
            return target;
        }
        state.velocity = (state.velocity - omega * temp) * decay;
        return next;
    }
    /**
     * 五次平滑插值，端点处速度、加速度均为零。
     * @param a 起点值。
     * @param b 终点值。
     * @param amount 插值权重，内部会饱和到 [0,1]。
     * @returns 五次平滑插值结果。
     */
    static smootherStep(a: number, b: number, amount: number): number {
        const t = MathHelper.saturate(amount);
        return a + (b - a) * (t * t * t * (t * (t * 6 - 15) + 10));
    }
    /**
     * 阶跃函数：`x < edge` 时返回 0，否则返回 1。
     * @param edge 阶跃阈值。
     * @param x 输入值。
     * @returns 0 或 1。
     */
    static step(edge: number, x: number): number { return x < edge ? 0 : 1; }

    /**
     * 归一化至 [-π,π)，角度函数均使用弧度。
     * @param angle 输入角度（弧度）。
     * @returns 归一化到 [-π,π) 的角度。
     */
    static normalizeAngle(angle: number): number {
        if (angle >= -Math.PI && angle < Math.PI) return angle;
        const a = MathHelper.wrapAnglePositive(angle);
        return a >= Math.PI ? a - 2 * Math.PI : a;
    }
    /**
     * 将角度归一化到 `[0, 2π)` 区间。
     * @param angle 输入角度（弧度）。
     * @returns 位于 `[0, 2π)` 的角度。
     */
    static wrapAnglePositive(angle: number): number { return MathHelper.mod(angle, 2 * Math.PI); }
    /**
     * 计算从 `from` 到 `to` 的最短有符号角度差。
     * @param from 起始角度（弧度）。
     * @param to 目标角度（弧度）。
     * @returns 位于 [-π,π) 的最短角度差。
     */
    static deltaAngle(from: number, to: number): number { return MathHelper.normalizeAngle(to - from); }
    /**
     * 沿最短弧插值，可返回超出主值范围的连续角度。
     * @param from 起始角度（弧度）。
     * @param to 目标角度（弧度）。
     * @param t 插值权重。
     * @returns 从 `from` 沿最短弧转动到 `to` 的插值角度。
     */
    static lerpAngle(from: number, to: number, t: number): number { return from + MathHelper.deltaAngle(from, to) * t; }
    /**
     * 沿最短弧朝目标角度移动至多 `maxDelta` 弧度。
     * @param from 当前角度（弧度）。
     * @param to 目标角度（弧度）。
     * @param maxDelta 单次最大转动角度（弧度），必须非负。
     * @returns 移动后的角度。
     */
    static moveTowardsAngle(from: number, to: number, maxDelta: number): number {
        return MathHelper.moveTowards(from, from + MathHelper.deltaAngle(from, to), maxDelta);
    }
    /**
     * 沿最短弧对角度执行临界阻尼平滑。
     * @param from 当前角度（弧度）。
     * @param to 目标角度（弧度）。
     * @param state 速度状态，会被原地更新。
     * @param smoothTime 期望到达目标的大致时间（秒）。
     * @param deltaTime 经过的时间（秒），必须非负。
     * @param maxSpeed 最大角速度（弧度/秒），默认是 `Infinity`。
     * @returns 平滑后的角度。
     */
    static smoothDampAngle(from: number, to: number, state: DampingState, smoothTime: number, deltaTime: number, maxSpeed = Infinity): number {
        return MathHelper.smoothDamp(from, from + MathHelper.deltaAngle(from, to), state, smoothTime, deltaTime, maxSpeed);
    }
    /**
     * 限制在从 `min` 正向转到 `max` 的弧上，支持跨越 ±π。
     * @param angle 要限制的角度（弧度）。
     * @param min 允许弧的起始角度（弧度）。
     * @param max 允许弧的结束角度（弧度）。
     * @returns 限制在弧上的角度。
     */
    static clampAngle(angle: number, min: number, max: number): number {
        if (Math.abs(max - min) >= 2 * Math.PI) return MathHelper.normalizeAngle(angle);
        const length = MathHelper.wrapAnglePositive(max - min);
        if (MathHelper.wrapAnglePositive(angle - min) <= length) return MathHelper.normalizeAngle(angle);
        return Math.abs(MathHelper.deltaAngle(angle, min)) <= Math.abs(MathHelper.deltaAngle(angle, max)) ? min : max;
    }
    /**
     * 同时计算角度的正弦与余弦。
     * @param angle 输入角度（弧度）。
     * @returns 二元组 `[sin(angle), cos(angle)]`。
     */
    static sinCos(angle: number): [number, number] { return [Math.sin(angle), Math.cos(angle)]; }

    /**
     * 计算正安全整数的二进制数量级，避免 32 位截断和大整数 log2 向上舍入。
     * @param n 正安全整数。
     * @returns `floor(log2(n))`，即不超过 `n` 的最大二次幂的指数；参数非法时抛出 `RangeError`。
     */
    static log2Floor(n: number): number {
        if (!Number.isSafeInteger(n) || n <= 0) throw new RangeError('需要正安全整数。');
        return n < 2 ** 32 ? 31 - Math.clz32(n) : 63 - Math.clz32(Math.floor(n / 2 ** 32));
    }
    /**
     * 计算正安全整数的二进制数量级上取整。
     * @param n 正安全整数。
     * @returns `ceil(log2(n))`；参数非法时抛出 `RangeError`。
     */
    static log2Ceil(n: number): number {
        const power = MathHelper.log2Floor(n);
        return n === 2 ** power ? power : power + 1;
    }
    /**
     * 上取整到二次幂，输入已为二次幂则不变。
     * @param n 非负安全整数。
     * @returns 不小于 `n` 的最小二次幂；`n` 为 0 时返回 1。
     */
    static nextPowerOfTwo(n: number): number { return n === 0 ? 1 : 2 ** MathHelper.log2Ceil(n); }
    /**
     * 下取整到二次幂。与旧版 MSAA 接口不同，1 返回 1。
     * @param n 非负安全整数。
     * @returns 不大于 `n` 的最大二次幂；`n` 为 0 时返回 0。
     */
    static previousPowerOfTwo(n: number): number { return n === 0 ? 0 : 2 ** MathHelper.log2Floor(n); }
    /**
     * 返回离 `n` 最近的二次幂；距离相等时取较大值。
     * @param n 非负安全整数。
     * @returns 最接近 `n` 的二次幂。
     */
    static closestPowerOfTwo(n: number): number {
        const lo = MathHelper.previousPowerOfTwo(n), hi = MathHelper.nextPowerOfTwo(n);
        return n - lo < hi - n ? lo : hi;
    }
    /**
     * 将数值向下对齐到整数倍。
     * @param value 要对齐的安全整数，可为负数。
     * @param multiple 正整数对齐倍数。
     * @returns 不大于 `value` 的最大对齐值；结果超出安全整数范围时抛出 `RangeError`。
     */
    static alignDown(value: number, multiple: number): number {
        const result = value - alignment(value, multiple);
        if (!Number.isSafeInteger(result)) throw new RangeError('对齐结果越界。');
        return result;
    }
    /**
     * 将数值向上对齐到整数倍。
     * @param value 要对齐的安全整数，可为负数。
     * @param multiple 正整数对齐倍数。
     * @returns 不小于 `value` 的最小对齐值；结果超出安全整数范围时抛出 `RangeError`。
     */
    static alignUp(value: number, multiple: number): number {
        const r = alignment(value, multiple);
        const result = r ? value + (multiple - r) : value;
        if (!Number.isSafeInteger(result)) throw new RangeError('对齐结果越界。');
        return result;
    }
    /**
     * 判断数值是否为整数倍的倍数。
     * @param value 要检查的安全整数，可为负数。
     * @param multiple 正整数倍数。
     * @returns 当 `value` 能被 `multiple` 整除时返回 `true`。
     */
    static isAligned(value: number, multiple: number): boolean { return alignment(value, multiple) === 0; }

    /** 禁止实例化；调用时抛出 `Error`。 */
    constructor() {
        throw new Error("MathHelper 类不能被实例化。");
    }

    /**
     * 呈现数学常量 e。
     * @returns 单精度近似的自然常数 e。
     */
    public static get e(): number {
        return 2.71828175;
    }

    /**
     * 呈现以 10 为底 e 的对数。
     * @returns 单精度近似的 log10(e)。
     */
    public static get log10e(): number {
        return 0.4342945;
    }

    /**
     * 呈现以 2 为底 e 的对数。
     * @returns 单精度近似的 log2(e)。
     */
    public static get log2e(): number {
        return 1.442695;
    }

    /**
     * 呈现 pi 的值。
     * @returns 单精度近似的 π。
     */
    public static get pi(): number {
        return 3.14159274;
    }

    /**
     * 呈现 pi 除以二的值。
     * @returns 单精度近似的 π/2。
     */
    public static get piOver2(): number {
        return 1.57079637;
    }

    /**
     * 呈现 pi 除以四的值。
     * @returns 单精度近似的 π/4。
     */
    public static get piOver4(): number {
        return 0.7853982;
    }

    /**
     * 呈现 2π 的值。
     * @returns 单精度近似的 2π。
     */
    public static get twoPi(): number {
        return 6.28318548;
    }

    /**
     * 返回给定三角形定义的某个点在一个轴上的 Cartesian 坐标，以及两个法线化质心（重心）坐标。
     * @param value1 定义三角形的顶点 1 在一个轴上的坐标。
     * @param value2 定义三角形的顶点 2 在一个轴上的坐标。
     * @param value3 定义三角形的顶点 3 在一个轴上的坐标。
     * @param amount1 法线化质心（重心）坐标 b2，等于顶点 2 的权重因子，该顶点的坐标已在 value2 中指定。
     * @param amount2 法线化质心（重心）坐标 b3，等于顶点 3 的权重因子，该顶点的坐标已在 value3 中指定。
     * @returns 给定三角形定义的某个点在一个轴上的 Cartesian 坐标，以及两个法线化质心（重心）坐标。
     */
    public static barycentric: (value1: number, value2: number, value3: number, amount1: number, amount2: number) => number =
        overload([Number, Number, Number, Number, Number], (value1, value2, value3, amount1, amount2) =>
            value1 + (value2 - value1) * amount1 + (value3 - value1) * amount2
        ).compile();

    /**
     * 用指定的位置执行 Catmull-Rom 插值。
     * @param value1 插值中的第一个位置。
     * @param value2 插值中的第二个位置。
     * @param value3 插值中的第三个位置。
     * @param value4 插值中的第四个位置。
     * @param amount 权重因子。
     * @returns 插值结果。
     */
    public static catmullRom: (value1: number, value2: number, value3: number, value4: number, amount: number) => number =
        overload([Number, Number, Number, Number, Number], function (value1, value2, value3, value4, amount) {
            const amountSquared = amount * amount;
            const amountCubed = amountSquared * amount;
            return 0.5 * (2.0 * value2 +
                (value3 - value1) * amount +
                (2.0 * value1 - 5.0 * value2 + 4.0 * value3 - value4) * amountSquared +
                (3.0 * value2 - value1 - 3.0 * value3 + value4) * amountCubed);
        }).compile();

    /**
     * 将值限制在指定范围内。
     * @param value 要限制的值。
     * @param min 最小值。如果 value 小于 min，将返回 min。
     * @param max 最大值。如果 value 大于 max，将返回 max。
     * @returns 限制后的值。
     */
    public static clamp: (value: number, min: number, max: number) => number =
        overload([Number, Number, Number], (value, min, max) => Math.min(Math.max(value, min), max)).compile();

    /**
     * 计算两个值之差的绝对值。
     * @param value1 源值。
     * @param value2 源值。
     * @returns 两个值之差的绝对值。
     */
    public static distance: (value1: number, value2: number) => number =
        overload([Number, Number], (value1, value2) => Math.abs(value1 - value2)).compile();

    /**
     * 执行 Hermite 样条插值。
     * @param value1 源位置。
     * @param tangent1 源切线。
     * @param value2 源位置。
     * @param tangent2 源切线。
     * @param amount 权重因子。
     * @returns 插值结果。
     */
    public static hermite: (value1: number, tangent1: number, value2: number, tangent2: number, amount: number) => number =
        overload([Number, Number, Number, Number, Number], function (value1, tangent1, value2, tangent2, amount) {
            const sCubed = amount * amount * amount;
            const sSquared = amount * amount;

            return (amount === 0) ? value1 :
                (amount === 1) ? value2 :
                    (2 * value1 - 2 * value2 + tangent2 + tangent1) * sCubed +
                    (3 * value2 - 3 * value1 - 2 * tangent1 - tangent2) * sSquared +
                    tangent1 * amount +
                    value1;
        }).compile();

    /**
     * 在两个值之间执行线性插值。
     * @param value1 源值。
     * @param value2 源值。
     * @param amount 指示 value2 权重的 0 到 1 之间的值。
     * @returns 插值结果。
     */
    public static lerp: (value1: number, value2: number, amount: number) => number =
        overload([Number, Number, Number], (value1, value2, amount) => value1 + (value2 - value1) * amount).compile();

    /**
     * 返回两个值中的较大值。
     * @param value1 源值。
     * @param value2 源值。
     * @returns 两个值中的较大值。
     */
    public static max: (value1: number, value2: number) => number =
        overload([Number, Number], (value1, value2) => Math.max(value1, value2)).compile();

    /**
     * 返回两个值中的较小值。
     * @param value1 源值。
     * @param value2 源值。
     * @returns 两个值中的较小值。
     */
    public static min: (value1: number, value2: number) => number =
        overload([Number, Number], (value1, value2) => Math.min(value1, value2)).compile();

    /**
     * 使用三次方程计算两个值之间的插值。
     * @param value1 源值。
     * @param value2 源值。
     * @param amount 权重值。
     * @returns 插值结果。
     */
    public static smoothStep: (value1: number, value2: number, amount: number) => number =
        overload([Number, Number, Number], (value1, value2, amount) => MathHelper.hermite(value1, 0, value2, 0, MathHelper.clamp(amount, 0, 1))).compile();

    /**
     * 将弧度转换为角度。
     * @param radians 以弧度表示的角。
     * @returns 角度。
     */
    public static toDegrees: (radians: number) => number =
        overload([Number], radians => radians * 57.29577793714917).compile();

    /**
     * 将角度转换为弧度。
     * @param degrees 以角度表示的角。
     * @returns 弧度。
     */
    public static toRadians: (degrees: number) => number =
        overload([Number], degrees => degrees * 0.017453293).compile();

    /**
     * 将一个给定角度减小到介于 π 和 -π 的值。
     * @param angle 要减少的角度，以弧度计。
     * @returns 角度减小到介于 π 和 -π 的值。
     */
    public static wrapAngle: (angle: number) => number =
        overload([Number], function (angle) {
            const { pi, twoPi } = MathHelper;

            if (angle > -pi && angle <= pi) return angle;

            angle %= twoPi;

            if (angle <= -pi) return angle + twoPi;
            if (angle > pi) return angle - twoPi;

            return angle;
        }).compile();

    /**
     * 判断一个数值是否为 2 的次方。
     * @param value 要判断的数值。
     * @returns 是否为 2 的次方。
     */
    public static isPowerOfTwo: (value: number) => boolean =
        overload([Number], value => Number.isSafeInteger(value) && value > 0 && 2 ** MathHelper.log2Floor(value) === value).compile();

    /**
     * 计算给定数字的最接近的（为了安全向下取整）多重采样抗锯齿（MSAA）功率值。
     * @param value 指定的值。
     * @returns 最接近的 MSAA 功率值。
     */
    public static floorPowerOfTwo: (value: number) => number =
        overload([Number], function (value) {
            return value <= 1 ? 0 : MathHelper.previousPowerOfTwo(Math.floor(value));
        }).compile();
}

export default MathHelper;
