import type { WithResult } from "./internal/overload.js";
import List from "@jyostudio/list";
import type { NumericArray } from "./internal/batch-types.js";
import { Vector2Buffer } from "./buffers.js";
import { Matrix } from "./matrix.js";
import { Quaternion } from "./quaternion.js";
/** 用于延迟初始化构造器重载分派的私有符号键。 */
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 定义具有两个组件的矢量。
 * @class
 */
export declare class Vector2 {
    #private;
    /**
     * 同步变换连续数组或带步长的缓冲区，允许原地写入。
     * @param source 源向量缓冲区或连续数值数组。
     * @param matrix 变换矩阵。
     * @param destination 目标缓冲区或数组，必须与 source 等长且同精度；结果写入其中。
     * @returns 写入结果后的 destination（与传入对象为同一引用）。
     */
    static transformBatch<T extends Vector2Buffer | NumericArray>(source: Vector2Buffer | NumericArray, matrix: Matrix, destination: T): T;
    /**
     * 可在 WebGPU 上执行的异步版本。完成前不要改写输入或输出。
     * @param source 源向量缓冲区或连续数值数组。
     * @param matrix 变换矩阵。
     * @param destination 目标缓冲区或数组，必须与 source 等长且同精度；结果写入其中。
     * @returns 解析为写入结果后的 destination（与传入对象为同一引用）。
     */
    static transformBatchAsync<T extends Vector2Buffer | NumericArray>(source: Vector2Buffer | NumericArray, matrix: Matrix, destination: T): Promise<T>;
    /**
     * 返回两个组件均设置为一的 Vector2。
     * @returns 两个分量均为 1 的新 Vector2 实例。
     */
    static get one(): Vector2;
    /**
     * 返回 x 轴的单位矢量。
     * @returns 分量为 (1, 0) 的新 Vector2 实例。
     */
    static get unitX(): Vector2;
    /**
     * 返回 y 轴的单位矢量。
     * @returns 分量为 (0, 1) 的新 Vector2 实例。
     */
    static get unitY(): Vector2;
    /**
     * 返回所有组件均设置为零的 Vector2。
     * @returns 两个分量均为 0 的新 Vector2 实例。
     */
    static get zero(): Vector2;
    /**
     * 获取矢量的 x 值。
     * @returns 当前的 x 分量。
     */
    get x(): number;
    /**
     * 设置矢量的 x 值。
     * @param value 新的 x 分量值。
     */
    set x(value: number);
    /**
     * 获取矢量的 y 值。
     * @returns 当前的 y 分量。
     */
    get y(): number;
    /**
     * 设置矢量的 y 值。
     * @param value 新的 y 分量值。
     */
    set y(value: number);
    /**
     * 新建一个两个分量均为零的 Vector2 实例。
     */
    constructor();
    /**
     * 新建两个分量均等于给定标量的 Vector2 实例。
     * @param value 同时作为 x 与 y 分量的标量值。
     */
    constructor(value: number);
    /**
     * 初始化新的 Vector2 实例。
     * @param x 矢量 x 的初始值。
     * @param y 矢量 y 的初始值。
     */
    constructor(x: number, y: number);
    /**
     * 结构化构造函数，用于创建默认的零向量。
     * @returns Vector2 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): Vector2;
    /**
     * 延迟编译并分派构造器重载，兼容无参、单标量与双分量三种调用方式。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 依次产出 x 与 y 分量，便于使用 `for...of` 或展开运算符遍历向量。
     * @returns 按 x、y 顺序产出分量值的迭代器。
     */
    [Symbol.iterator](): IterableIterator<number>;
    /**
     * 获取由当前 x、y 分量组成的独立副本；修改返回的向量不会影响当前实例。
     * @returns 分量为当前 (x, y) 的新 Vector2 实例。
     */
    get xy(): Vector2;
    /**
     * 从给定向量复制 x、y 分量到当前实例。
     * @param value 提供新 x、y 分量的向量（不会被修改）。
     */
    set xy(value: Vector2);
    /**
     * 从数组的元素偏移处读取一对数值，支持复用结果向量。
     * @param array 源数组（类数组对象，按连续两个元素读取 x、y）。
     * @param offset 读取起始元素偏移量，默认 0；必须是非负安全整数且 `offset + 2` 不越界。
     * @param result 可选的输出向量；传入时原地写入并返回该实例。
     * @returns 读取到的向量；未传入 result 时为新建实例。
     */
    static fromArray(array: ArrayLike<number>, offset?: number, result?: Vector2): Vector2;
    /**
     * 按记录索引读取向量缓冲区（含 SoA、带步长视图）或连续浮点数组。
     * @param buffer 源缓冲区：Vector2Buffer（按记录索引读取）或连续数值数组（按 `index * 2` 偏移读取）。
     * @param index 记录索引（Vector2Buffer）或向量索引（连续数组），默认 0；连续数组要求为安全整数。
     * @param result 可选的输出向量；传入时原地写入并返回该实例。
     * @returns 读取到的向量；未传入 result 时为新建实例。
     */
    static fromBuffer(buffer: Vector2Buffer | NumericArray, index?: number, result?: Vector2): Vector2;
    /**
     * 按 x、y 分量顺序导出为新的普通数字数组。
     * @returns 包含 x、y 两个元素的新数组。
     */
    toArray(): number[];
    /**
     * 将 x、y 分量写入现有数组的指定偏移处。
     * @param array 目标数组（普通数组或类型化数组）。
     * @param offset 写入起始元素偏移量，默认 0；必须是非负安全整数且 `offset + 2` 不越界。
     * @returns 写入后的目标数组（与传入的 array 为同一引用）。
     */
    toArray<T extends number[] | NumericArray>(array: T, offset?: number): T;
    /**
     * 导出到单精度浮点数组，分量按 IEEE 754 单精度存储。
     * @param array 目标 Float32Array，默认新建长度为 2 的数组。
     * @param offset 写入起始元素偏移量，默认 0。
     * @returns 写入 x、y 分量后的 Float32Array（与传入的 array 为同一引用）。
     */
    toFloat32Array(array?: Float32Array, offset?: number): Float32Array;
    /**
     * 导出到双精度浮点数组。
     * @param array 目标 Float64Array，默认新建长度为 2 的数组。
     * @param offset 写入起始元素偏移量，默认 0。
     * @returns 写入 x、y 分量后的 Float64Array（与传入的 array 为同一引用）。
     */
    toFloat64Array(array?: Float64Array, offset?: number): Float64Array;
    /**
     * 逐分量取绝对值。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量取绝对值后的结果向量。
     */
    static abs(value: Vector2, result?: Vector2): Vector2;
    /**
     * 逐分量向下取整。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量向下取整后的结果向量。
     */
    static floor(value: Vector2, result?: Vector2): Vector2;
    /**
     * 逐分量向上取整。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量向上取整后的结果向量。
     */
    static ceil(value: Vector2, result?: Vector2): Vector2;
    /**
     * 逐分量四舍五入（半值向正无穷取整，与 `Math.round` 一致）。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量四舍五入后的结果向量。
     */
    static round(value: Vector2, result?: Vector2): Vector2;
    /**
     * 逐分量截去小数部分，向零取整。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量截断后的结果向量。
     */
    static trunc(value: Vector2, result?: Vector2): Vector2;
    /**
     * 逐分量取符号，返回 -1、0、1 或 NaN。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量符号值组成的结果向量。
     */
    static sign(value: Vector2, result?: Vector2): Vector2;
    /**
     * 逐分量取平方根；负分量得到 NaN。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量平方根组成的结果向量。
     */
    static sqrt(value: Vector2, result?: Vector2): Vector2;
    /**
     * 逐分量计算自然指数。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量以 e 为底的指数组成的结果向量。
     */
    static exp(value: Vector2, result?: Vector2): Vector2;
    /**
     * 逐分量求倒数，保留 IEEE 754 零除行为。
     * @param value 源向量（不会被修改）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量倒数组成的结果向量。
     */
    static reciprocal(value: Vector2, result?: Vector2): Vector2;
    /**
     * 逐分量求幂，支持标量指数或每个分量各自的指数。
     * @param value 源向量（不会被修改）。
     * @param exponent 标量指数，或提供各分量指数的 Vector2。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 各分量幂运算结果组成的向量。
     */
    static pow(value: Vector2, exponent: number | Vector2, result?: Vector2): Vector2;
    /**
     * 返回两个分量中的最小值。
     * @param value 源向量。
     * @returns x 与 y 中较小的分量。
     */
    static minComponent(value: Vector2): number;
    /**
     * 返回两个分量中的最大值。
     * @param value 源向量。
     * @returns x 与 y 中较大的分量。
     */
    static maxComponent(value: Vector2): number;
    /**
     * 返回所有分量之和。
     * @param value 源向量。
     * @returns x 与 y 分量相加的结果。
     */
    static sum(value: Vector2): number;
    /**
     * 判断两向量各分量的绝对误差是否均在容差内。
     * @param a 第一个向量。
     * @param b 第二个向量。
     * @param epsilon 每个分量允许的绝对误差上限，默认 `1e-6`。
     * @returns 两个分量的绝对差均不超过 epsilon 时返回真，否则返回假。
     */
    static approximately(a: Vector2, b: Vector2, epsilon?: number): boolean;
    /**
     * 判断所有分量是否均为有限数。
     * @param value 待检查的向量。
     * @returns x 与 y 均为有限数（非 NaN、非 ±Infinity）时返回真。
     */
    static isFinite(value: Vector2): boolean;
    /**
     * 判断是否存在 NaN 分量。
     * @param value 待检查的向量。
     * @returns x 或 y 任一分量为 NaN 时返回真。
     */
    static isNaN(value: Vector2): boolean;
    /**
     * 判断向量长度是否不超过给定容差，默认精确判断零向量。
     * @param value 待检查的向量。
     * @param epsilon 长度容差，默认 0（仅零向量返回真）。
     * @returns 向量长度小于或等于 epsilon 时返回真。
     */
    static isZero(value: Vector2, epsilon?: number): boolean;
    /**
     * 尝试单位化向量；输入非有限、为零向量或长度不超过容差时返回假，并保持 result 不变。
     * @param value 待单位化的源向量（不会被修改，可与 result 为同一实例）。
     * @param result 用于写入单位向量的输出向量；失败时保持原值不变。
     * @param epsilon 长度容差，默认 0；长度不超过该值时视为退化向量。
     * @returns 成功单位化并写入 result 时返回真，否则返回假。
     */
    static tryNormalize(value: Vector2, result: Vector2, epsilon?: number): boolean;
    /**
     * 安全单位化向量；输入退化时复制 fallback，未指定 fallback 时写入零向量。
     * @param value 待单位化的源向量（不会被修改）。
     * @param fallback 退化时用于复制的回退向量；省略时结果为 (0, 0)。
     * @param result 输出向量，默认新建零向量；成功或回退的结果均写入并返回该实例。
     * @param epsilon 长度容差，默认 0；长度不超过该值时视为退化向量。
     * @returns 写入结果后的输出向量（result）。
     */
    static normalizeSafe(value: Vector2, fallback?: Vector2, result?: Vector2, epsilon?: number): Vector2;
    /**
     * 计算两个方向之间的无符号夹角（0 至 π 弧度）；任一为零向量或分量非有限时按 0 处理。
     * @param from 起始方向向量。
     * @param to 目标方向向量。
     * @returns 两方向夹角，单位为弧度，范围 [0, π]。
     */
    static angle(from: Vector2, to: Vector2): number;
    /**
     * 计算从起始方向转到目标方向的有符号角度，逆时针为正。
     * @param from 起始方向向量。
     * @param to 目标方向向量。
     * @returns 有符号弧度，范围 [-π, π]；任一方向退化或非有限时返回 0。
     */
    static signedAngle(from: Vector2, to: Vector2): number;
    /**
     * 将向量投影到任意长度的方向上；目标方向为零向量或非有限时投影结果为零向量。
     * @param value 待投影的向量。
     * @param onto 投影目标方向向量（无需单位化）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns value 在 onto 方向上的投影向量。
     */
    static project(value: Vector2, onto: Vector2, result?: Vector2): Vector2;
    /**
     * 移除向量在指定方向上的投影，保留与其正交的分量。
     * @param value 源向量。
     * @param onto 要移除投影的方向向量（无需单位化）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 与 onto 正交的分量；onto 退化或非有限时返回 value 的副本。
     */
    static reject(value: Vector2, onto: Vector2, result?: Vector2): Vector2;
    /**
     * 沿表面滑动向量，保留与法线正交的分量；法线不要求为单位向量。
     * @param value 待滑动的向量。
     * @param normal 表面法线（无需单位化）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 沿表面滑动后的向量，等价于移除法线方向投影后的结果。
     */
    static slide(value: Vector2, normal: Vector2, result?: Vector2): Vector2;
    /**
     * 沿表面反弹向量；法线不要求为单位向量。
     * @param value 入射向量。
     * @param normal 表面法线（无需单位化）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 关于表面法线反射后的向量；法线退化或非有限时返回 value 的副本。
     */
    static bounce(value: Vector2, normal: Vector2, result?: Vector2): Vector2;
    /**
     * 计算折射向量。eta 为入射介质与出射介质折射率之比；结果保留入射向量长度，发生全反射或输入退化时返回零向量。
     * @param incident 入射向量（不会被修改）。
     * @param normal 界面法线向量（内部会单位化）。
     * @param eta 入射介质与出射介质的折射率之比。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 折射后的向量；全反射、退化或非有限输入时为 (0, 0)。
     */
    static refract(incident: Vector2, normal: Vector2, eta: number, result?: Vector2): Vector2;
    /**
     * 从当前位置向目标移动最多 maxDistance 的距离，不会越过目标；负步长按零处理。
     * @param current 起点向量。
     * @param target 目标向量。
     * @param maxDistance 本次允许移动的最大距离；负值按 0 处理。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 移动后的向量；距离不超出 maxDistance 时返回 target 的副本。
     */
    static moveTowards(current: Vector2, target: Vector2, maxDistance: number, result?: Vector2): Vector2;
    /**
     * 限制向量长度而不改变方向；非正的长度上限按零处理。
     * @param value 源向量。
     * @param maxLength 允许的最大长度；小于或等于 0 时结果为零向量。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 长度不超过 maxLength 且方向保持不变的向量。
     */
    static clampMagnitude(value: Vector2, maxLength: number, result?: Vector2): Vector2;
    /**
     * 按临界阻尼平滑跟随目标，时间以秒计，原地更新 velocity；result 可复用当前位置或目标。
     * 通过限制初始位置误差的长度限速；非正时间步不改变状态。
     * @param current 当前位置向量（不会被修改）。
     * @param target 目标位置向量（不会被修改）。
     * @param velocity 当前速度向量，会被原地更新。
     * @param smoothTime 平滑时间（秒），内部最小按 `1e-4` 处理。
     * @param deltaTime 时间步长（秒）；小于或等于 0 时直接返回当前位置副本且不改变状态。
     * @param maxSpeed 最大速度限制，默认 `Infinity`；负值按 0 处理。
     * @param result 可选的输出向量；可与 current 或 target 为同一实例，但不得与 velocity 相同。
     * @returns 平滑更新后的位置向量；速度在调用中被原地更新。
     */
    static smoothDamp(current: Vector2, target: Vector2, velocity: Vector2, smoothTime: number, deltaTime: number, maxSpeed?: number, result?: Vector2): Vector2;
    /**
     * 将向量围绕原点逆时针旋转指定弧度。
     * @param value 源向量。
     * @param radians 逆时针旋转角度（弧度）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 旋转后的向量。
     */
    static rotate(value: Vector2, radians: number, result?: Vector2): Vector2;
    /**
     * 将点围绕指定中心逆时针旋转给定弧度。
     * @param point 要旋转的点向量。
     * @param center 旋转中心点。
     * @param radians 逆时针旋转角度（弧度）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 绕 center 旋转后的点向量。
     */
    static rotateAround(point: Vector2, center: Vector2, radians: number, result?: Vector2): Vector2;
    /**
     * 返回逆时针旋转 π/2 后的等长垂直向量 `(-y, x)`。
     * @param value 源向量。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 与源向量等长且垂直的向量。
     */
    static perpendicular(value: Vector2, result?: Vector2): Vector2;
    /**
     * 从正 X 轴逆时针量取给定弧度，构造对应的单位向量。
     * @param radians 与正 X 轴的夹角（弧度，逆时针为正）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 该方向的单位向量。
     */
    static fromAngle(radians: number, result?: Vector2): Vector2;
    /**
     * 根据极坐标半径和相对于正 X 轴的逆时针角度构造笛卡尔向量。
     * @param radius 极坐标半径。
     * @param angle 相对正 X 轴的逆时针角度（弧度）。
     * @param result 可选的输出向量；传入时原地写入并返回。
     * @returns 对应的笛卡尔向量 `(radius * cos(angle), radius * sin(angle))`。
     */
    static fromPolar(radius: number, angle: number, result?: Vector2): Vector2;
    /**
     * 将向量转为极坐标；零向量的角度按 0 处理。
     * @param value 源向量。
     * @returns 极坐标对象，包含半径 `radius` 与角度 `angle`（弧度）。
     */
    static toPolar(value: Vector2): {
        /** 极坐标半径，等于向量的欧几里得长度。 */
        radius: number;
        /** 相对正 X 轴的逆时针角度（弧度）；零向量的角度为 0。 */
        angle: number;
    };
    /**
     * 取当前向量的极坐标（角度单位为弧度）。
     * @returns 极坐标对象，包含半径 `radius` 与角度 `angle`。
     */
    toPolar(): {
        /** 极坐标半径，等于当前向量的欧几里得长度。 */
        radius: number;
        /** 相对正 X 轴的逆时针角度（弧度）；零向量的角度为 0。 */
        angle: number;
    };
    /**
     * 将两个矢量相加。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 源矢量之和。
     * @returns 相加后的矢量。
     */
    static add: WithResult<[value1: Vector2, value2: Vector2], Vector2>;
    /**
     * 返回一个相对于 2D 三角形的质心（重心）坐标中某指定点的 2D Cartesian 坐标所在的 Vector2。
     * @param value1 包含三角形顶点 1 的 2D Cartesian 坐标的 Vector2。
     * @param value2 包含三角形顶点 2 的 2D Cartesian 坐标的 Vector2。
     * @param value3 包含三角形顶点 3 的 2D Cartesian 坐标的 Vector2。
     * @param amount1 质心坐标 b2，用于表达趋向顶点 2 的权重因子（在 value2 中指定）。
     * @param amount2 质心坐标 b3，用于表达趋向顶点 3 的权重因子（在 value3 中指定）。
     * @param result [OutAttribute] 在退出时，指定点的 2D Cartesian 坐标放置在该 Vector2 中。
     * @returns 相对于 2D 三角形的质心（重心）坐标中某指定点的 2D Cartesian 坐标所在的 Vector2。
     */
    static barycentric: WithResult<[value1: Vector2, value2: Vector2, value3: Vector2, amount1: number, amount2: number], Vector2>;
    /**
     * 用指定的位置执行 Catmull-Rom 插值。
     * @param value1 插值中的第一个位置。
     * @param value2 插值中的第二个位置。
     * @param value3 插值中的第三个位置。
     * @param value4 插值中的第四个位置。
     * @param amount 权重因子。
     * @param result [OutAttribute] 作为 Catmull-Rom 插值结果的矢量。
     * @returns 插值结果。
     */
    static catmullRom: WithResult<[value1: Vector2, value2: Vector2, value3: Vector2, value4: Vector2, amount: number], Vector2>;
    /**
     * 将值限制在指定范围内。
     * @param value1 要限制的值。
     * @param min 最小值。
     * @param max 最大值。
     * @param result [OutAttribute] 限制的值。
     * @returns 限制后的值。
     */
    static clamp: WithResult<[value1: Vector2, min: Vector2, max: Vector2], Vector2>;
    /**
     * 计算两个矢量的叉积。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 两个矢量的叉积。
     */
    static cross: (value1: Vector2, value2: Vector2) => number;
    /**
     * 计算两个矢量之间的距离。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 两个矢量之间的距离。
     */
    static distance: (value1: Vector2, value2: Vector2) => number;
    /**
     * 计算两个矢量之间的平方距离（省去开方运算）。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 两个矢量之间的平方距离。
     */
    static distanceSquared: (value1: Vector2, value2: Vector2) => number;
    /**
     * 将矢量与标量或另一个矢量相除，支持逐分量相除。
     * @param value1 源矢量。
     * @param divider 标量除数（标量重载），除以零时遵循 IEEE 754 得到 Infinity 或 NaN。
     * @param value2 除数矢量（逐分量相除重载）。
     * @param result [OutAttribute] 可选的输出矢量；提供时将相除结果写入该实例。
     * @returns 结果矢量。
     */
    static divide: WithResult<[value1: Vector2, divider: number], Vector2> & WithResult<[value1: Vector2, value2: Vector2], Vector2>;
    /**
     * 计算两个矢量的点积。如果两个矢量均为单位矢量，则点积返回 -1 到 1 之间的浮点值，该值可以用来确定两个矢量之间的角度的一些性质。例如，它可以显示这些矢量是正交、平行，还是互为锐角或钝角。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @returns 点积。
     */
    static dot: (value1: Vector2, value2: Vector2) => number;
    /**
     * 执行 Hermite 样条插值。
     * @param value1 源位置矢量。
     * @param tangent1 源切线矢量。
     * @param value2 源位置矢量。
     * @param tangent2 源切线矢量。
     * @param amount 权重因子。
     * @param result [OutAttribute] 插值结果。
     * @returns 插值结果。
     */
    static hermite: WithResult<[value1: Vector2, tangent1: Vector2, value2: Vector2, tangent2: Vector2, amount: number], Vector2>;
    /**
     * 在两个矢量之间执行线性插值。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param amount 指示 value2 权重的 0 到 1 之间的值。
     * @param result [OutAttribute] 插值的结果。
     * @returns 插值结果。
     */
    static lerp: WithResult<[value1: Vector2, value2: Vector2, amount: number], Vector2>;
    /**
     * 从每个匹配的组件对中返回包含最大值的矢量。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 最大化的矢量。
     * @returns 结果矢量。
     */
    static max: WithResult<[value1: Vector2, value2: Vector2], Vector2>;
    /**
     * 从每个匹配的组件对中返回包含最小值的矢量。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 最小化的矢量。
     * @returns 结果矢量。
     */
    static min: WithResult<[value1: Vector2, value2: Vector2], Vector2>;
    /**
     * 将矢量与标量或另一个矢量相乘，支持逐分量相乘。
     * @param value1 源矢量。
     * @param scaleFactor 标量乘数（标量重载）。
     * @param value2 乘数矢量（逐分量相乘重载）。
     * @param result [OutAttribute] 可选的输出矢量；提供时将相乘结果写入该实例。
     * @returns 结果矢量。
     */
    static multiply: WithResult<[value1: Vector2, scaleFactor: number], Vector2> & WithResult<[value1: Vector2, value2: Vector2], Vector2>;
    /**
     * 返回指向反方向的矢量。
     * @param value 源矢量。
     * @param result [OutAttribute] 指向反方向的矢量。
     * @returns 结果矢量。
     */
    static negate: WithResult<[value: Vector2], Vector2>;
    /**
     * 根据指定的矢量创建单位矢量。结果是与原始矢量相同方向的长度矢量单位。
     * @param value 源 Vector2。
     * @param result [OutAttribute] 法线化的矢量。
     * @returns 结果矢量。
     */
    static normalize: WithResult<[value: Vector2], Vector2>;
    /**
     * 确定给定矢量和法线的反射矢量。
     * @param vector 源矢量。
     * @param normal vector 的法线。
     * @param result [OutAttribute] 创建的反射矢量。
     * @returns 结果矢量。
     */
    static reflect: WithResult<[vector: Vector2, normal: Vector2], Vector2>;
    /**
     * 使用三次方程计算两个值之间的插值。
     * @param value1 源值。
     * @param value2 源值。
     * @param amount 权重值。
     * @param result [OutAttribute] 插入值。
     * @returns 矢量插值结果。
     */
    static smoothStep: WithResult<[value1: Vector2, value2: Vector2, amount: number], Vector2>;
    /**
     * 将一个矢量减去一个矢量。
     * @param value1 源矢量。
     * @param value2 源矢量。
     * @param result [OutAttribute] 相减结果。
     * @returns 结果矢量。
     */
    static subtract: WithResult<[value1: Vector2, value2: Vector2], Vector2>;
    /**
     * 将整批向量按矩阵变换到等长、同精度的缓冲区。
     * @param source 源向量缓冲区（Vector2Buffer，支持 SoA 与带步长视图）。
     * @param matrix 变换矩阵。
     * @param destination 目标缓冲区，须与 source 等长且同精度；结果原地写入其中。
     */
    static transform(source: Vector2Buffer, matrix: Matrix, destination: Vector2Buffer): void;
    /**
     * 通过指定矩阵变换矢量 (x, y, 0, 1)，包含平移分量。
     * @param position 源矢量。
     * @param matrix 变换矩阵。
     * @returns 结果矢量。
     */
    static transform(position: Vector2, matrix: Matrix): Vector2;
    /**
     * 通过给定 Matrix 变换 Vector2。
     * @param position 源 Vector2。
     * @param matrix 变换 Matrix。
     * @param result [OutAttribute] 通过变换得到的 Vector2。
     */
    static transform(position: Vector2, matrix: Matrix, result: Vector2): void;
    /**
     * 通过指定 Quaternion 旋转变换 Vector2（视为矢量 (x, y, 0, 0)，不受平移影响）。
     * @param value 要旋转的矢量。
     * @param rotation 要应用的 Quaternion 旋转。
     * @returns 结果矢量。
     */
    static transform(value: Vector2, rotation: Quaternion): Vector2;
    /**
     * 通过指定 Quaternion 旋转变换 Vector2（视为矢量 (x, y, 0, 0)，不受平移影响），并写入指定输出向量。
     * @param value 要旋转的矢量。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param result [OutAttribute] 使用旋转结果进行填充的现有 Vector2。
     */
    static transform(value: Vector2, rotation: Quaternion, result: Vector2): void;
    /**
     * 通过指定 Matrix 变换 Vector2 列表中的指定范围，并将结果放置在目标列表的指定范围内。
     * @param sourceArray 源列表。
     * @param sourceIndex 源列表中要变换的首个 Vector2 的索引。
     * @param matrix 要通过其变换的 Matrix。
     * @param destinationArray 结果 Vector2 将被写入的目标列表。
     * @param destinationIndex 目标列表中应将首个结果 Vector2 写入到的位置的索引。
     * @param length 要变换的 Vector2 的数量。
     */
    static transform(sourceArray: List<Vector2>, sourceIndex: number, matrix: Matrix, destinationArray: List<Vector2>, destinationIndex: number, length: number): void;
    /**
     * 通过指定 Quaternion 变换 Vector2 列表中的指定范围，并将结果放置在目标列表的指定范围内。
     * @param sourceArray 源列表。
     * @param sourceIndex 源列表中要变换的首个 Vector2 的索引。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param destinationArray 结果 Vector2 被写入的目标列表。
     * @param destinationIndex 目标列表中应将首个结果 Vector2 写入到的位置的索引。
     * @param length 要变换的 Vector2 的数量。
     */
    static transform(sourceArray: List<Vector2>, sourceIndex: number, rotation: Quaternion, destinationArray: List<Vector2>, destinationIndex: number, length: number): void;
    /**
     * 通过指定 Matrix 变换 Vector2 列表。
     * @param sourceArray 要变换的 Vector2 列表。
     * @param matrix 要应用的变换 Matrix。
     * @param destinationArray 变换后的 Vector2 被写入的现有列表。
     */
    static transform(sourceArray: List<Vector2>, matrix: Matrix, destinationArray: List<Vector2>): void;
    /**
     * 通过指定 Quaternion 变换 Vector2 列表。
     * @param sourceArray 要变换的 Vector2 列表。
     * @param rotation 要应用的 Quaternion 旋转。
     * @param destinationArray 变换后的 Vector2 被写入的现有列表。
     */
    static transform(sourceArray: List<Vector2>, rotation: Quaternion, destinationArray: List<Vector2>): void;
    /**
     * 通过矩阵变换 2D 矢量法线。
     * @param normal 源矢量。
     * @param matrix 变换矩阵。
     * @returns 结果矢量。
     */
    static transformNormal(normal: Vector2, matrix: Matrix): Vector2;
    /**
     * 通过矩阵变换矢量法线。
     * @param normal 源矢量。
     * @param matrix 变换矩阵。
     * @param result [OutAttribute] 通过变换得到的 Vector2。
     */
    static transformNormal(normal: Vector2, matrix: Matrix, result: Vector2): void;
    /**
     * 通过指定 Matrix 变换 Vector2 矢量法线列表中的指定范围，并将结果放置在目标列表的指定范围内。
     * @param sourceArray 源列表。
     * @param sourceIndex 源列表中要变换的首个 Vector2 的索引。
     * @param matrix 要应用的 Matrix。
     * @param destinationArray 结果 Vector2 被写入的目标列表。
     * @param destinationIndex 目标列表中应将首个结果 Vector2 写入到的位置的索引。
     * @param length 要变换的矢量法线的数量。
     */
    static transformNormal(sourceArray: List<Vector2>, sourceIndex: number, matrix: Matrix, destinationArray: List<Vector2>, destinationIndex: number, length: number): void;
    /**
     * 通过指定 Matrix 变换 Vector2 矢量法线列表。
     * @param sourceArray 要变换的矢量法线列表。
     * @param matrix 要应用的变换 Matrix。
     * @param destinationArray 变换后的矢量法线被写入的现有列表。
     */
    static transformNormal(sourceArray: List<Vector2>, matrix: Matrix, destinationArray: List<Vector2>): void;
    /**
     * 对传入的 Vector2 取反。
     * @param other 用于取反的 Vector2。
     * @returns 取反后的 Vector2。
     */
    static ["-"](other: Vector2): Vector2;
    /**
     * 将当前 Vector2 与另一个 Vector2 相加。
     * @param other 用于相加的 Vector2。
     * @returns 相加后的 Vector2。
     */
    ["+"](other: Vector2): Vector2;
    /**
     * 将当前 Vector2 与另一个 Vector2 相减。
     * @param other 用于相减的 Vector2。
     * @returns 相减后的 Vector2。
     */
    ["-"](other: Vector2): Vector2;
    /**
     * 将当前 Vector2 与另一个 Vector2 相乘。
     * @param other 用于相乘的 Vector2。
     * @returns 相乘后的 Vector2。
     */
    ["*"](other: Vector2): Vector2;
    /**
     * 将当前 Vector2 与一个标量值相乘。
     * @param scale 标量值。
     * @returns 相乘后的 Vector2。
     */
    ["*"](scale: number): Vector2;
    /**
     * 将当前 Vector2 与另一个 Vector2 相除。
     * @param other 用于相除的 Vector2。
     * @returns 相除后的 Vector2。
     */
    ["/"](other: Vector2): Vector2;
    /**
     * 将当前 Vector2 除以一个标量值。
     * @param divider 标量值。
     * @returns 相除后的 Vector2。
     */
    ["/"](divider: number): Vector2;
    /**
     * 确定指定的 Vector2 是否等于当前 Vector2。
     * @param other 用于与当前 Vector2 比较的 Vector2。
     * @returns 是否相等。
     */
    ["=="](other: Vector2): boolean;
    /**
     * 确定指定的 Vector2 是否不等于当前 Vector2。
     * @param other 用于与当前 Vector2 比较的 Vector2。
     * @returns 是否不相等。
     */
    ["!="](other: Vector2): boolean;
    /**
     * 计算矢量的长度。
     * @returns 矢量的长度。
     */
    length(): number;
    /**
     * 计算当前矢量长度的平方。
     * @returns 当前矢量长度平方 `x² + y²`。
     */
    lengthSquared(): number;
    /**
     * 将当前矢量原地转为单位矢量，结果与原始矢量方向相同且长度为 1。
     */
    normalize(): void;
    /**
     * 确定指定的 Vector2 是否等于当前 Vector2。
     * @param other 用于与当前 Vector2 比较的 Vector2。
     * @returns 是否相等。
     */
    equals(other: Vector2): boolean;
    /**
     * 检索当前对象的字符串呈现。
     * @returns 当前对象的字符串呈现。
     */
    toString(): string;
    /**
     * 返回当前 Vector2 的 JSON 表示形式。
     * @returns 当前 Vector2 的 JSON 表示形式。
     */
    toJSON(): object;
}
export default Vector2;
