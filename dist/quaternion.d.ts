import type { WithResult } from "./internal/overload.js";
import { Euler, EulerOrder } from "./euler.js";
import { Matrix } from "./matrix.js";
import { Vector3 } from "./vector3.js";
/** 用于延迟编译构造器重载的私有符号键。 */
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 定义一个四维矢量 (x,y,z,w)，它可用于有效地将某个对象围绕 (x, y, z) 矢量旋转 angle theta，其中 w = cos(theta/2)。
 * @class
 */
export declare class Quaternion {
    #private;
    /**
     * 返回呈现无旋转的 Quaternion。
     * @returns 单位四元数 (0, 0, 0, 1)。
     */
    static get identity(): Quaternion;
    /**
     * 获取四元数矢量部分的 x 分量。
     * @returns 四元数矢量部分的 x 分量。
     */
    get x(): number;
    /**
     * 设置四元数矢量部分的 x 分量。
     * @param value 要设置的 x 分量。
     */
    set x(value: number);
    /**
     * 获取四元数矢量部分的 y 分量。
     * @returns 四元数矢量部分的 y 分量。
     */
    get y(): number;
    /**
     * 设置四元数矢量部分的 y 分量。
     * @param value 要设置的 y 分量。
     */
    set y(value: number);
    /**
     * 获取四元数矢量部分的 z 分量。
     * @returns 四元数矢量部分的 z 分量。
     */
    get z(): number;
    /**
     * 设置四元数矢量部分的 z 分量。
     * @param value 要设置的 z 分量。
     */
    set z(value: number);
    /**
     * 获取四元数的旋转（标量）分量。
     * @returns 四元数的旋转（标量）分量。
     */
    get w(): number;
    /**
     * 设置四元数的旋转（标量）分量。
     * @param value 要设置的旋转（标量）分量。
     */
    set w(value: number);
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
     * 结构化构造函数。
     * @returns 新的 Quaternion 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"](): Quaternion;
    /**
     * 首次调用时编译并缓存构造器重载，随后按实参列表分发到对应重载。
     * @param params 按构造器重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 按 x、y、z、w 的顺序迭代四元数的四个分量。
     * @returns 依次产生四个分量的生成器。
     */
    [Symbol.iterator](): Generator<number, void, unknown>;
    /**
     * 将两个四元数逐分量相加。
     * 重载形式包括 (quaternion1, quaternion2) 与带输出参数 result 的三参数形式。
     * @param quaternion1 参与相加的第一个四元数。
     * @param quaternion2 参与相加的第二个四元数。
     * @param result 可选输出四元数；提供时原地写入相加结果。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    static add: WithResult<[quaternion1: Quaternion, quaternion2: Quaternion], Quaternion>;
    /**
     * 连接两个 Quaternion；结果中先后呈现了 value1 旋转和 value2 旋转。
     * 重载形式包括 (value1, value2) 与带输出参数 result 的三参数形式。
     * @param value1 序列中的第一个 Quaternion 旋转。
     * @param value2 序列中的第二个 Quaternion 旋转。
     * @param result 可选输出四元数；提供时原地写入连接结果。
     * @returns 未提供 result 时返回新的连接结果四元数；提供 result 时原地写入并返回 void。
     */
    static concatenate: WithResult<[value1: Quaternion, value2: Quaternion], Quaternion>;
    /**
     * 返回指定 Quaternion 的共轭。
     * 重载形式包括 (value) 与带输出参数 result 的双参数形式。
     * @param value 要求取其共轭的四元数。
     * @param result 可选输出四元数；提供时原地写入共轭结果。
     * @returns 未提供 result 时返回新的共轭四元数；提供 result 时原地写入并返回 void。
     */
    static conjugate: WithResult<[value: Quaternion], Quaternion>;
    /**
     * 尝试将四元数归一化并写入 result。长度不大于 epsilon 或分量非有限时返回 false，且不更改 result。
     * @param value 待归一化的源四元数，不会被修改。
     * @param result 接收归一化结果的四元数，可能被原地写入。
     * @param epsilon 判定有效长度的最小阈值，默认值为 0；长度不大于该阈值时判定失败。
     * @returns 归一化成功时返回 true，否则返回 false。
     */
    static tryNormalize(value: Quaternion, result: Quaternion, epsilon?: number): boolean;
    /**
     * 安全归一化；失败时复制 fallback，默认使用单位旋转。result 可与任意输入相同。
     * @param value 待归一化的源四元数。
     * @param fallback 归一化失败时复制的备用四元数；省略时使用单位四元数 (0, 0, 0, 1)。
     * @param result 接收结果的四元数，默认新建实例；允许与任意输入为同一对象。
     * @param epsilon 判定有效长度的最小阈值，默认值为 0。
     * @returns 写入归一化结果或备用值的 result 实例。
     */
    static normalizeSafe(value: Quaternion, fallback?: Quaternion, result?: Quaternion, epsilon?: number): Quaternion;
    /**
     * 求将 from 对准 to 的最短旋转。任一方向无效时返回单位旋转；
     * 反平行时构造确定的单位垂直旋转轴。
     * @param from 起始方向向量，无需预先归一化。
     * @param to 目标方向向量，无需预先归一化。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 表示最短旋转的 result 四元数。
     */
    static fromToRotation(from: Vector3, to: Vector3, result?: Quaternion): Quaternion;
    /**
     * 使局部前向 -Z 对准 forward，局部 +Y 对准 up 在垂直平面上的投影。
     * 无效前向返回单位旋转，up 无效或与前向共线时保留最短旋转，不追加侧滚。
     * @param forward 期望的局部 -Z 朝向向量。
     * @param up 期望的局部 +Y 参考方向，默认值为 Vector3.up。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 表示目标朝向的 result 四元数。
     */
    static lookRotation(forward: Vector3, up?: Vector3, result?: Quaternion): Quaternion;
    /**
     * 由欧拉角创建旋转，顺序取自 Euler 对象。
     * @param euler 提供 x、y、z 弧度角与旋转顺序的欧拉角对象。
     * @param result 可选输出四元数；提供时原地写入结果。
     * @returns 表示该欧拉角旋转的四元数。
     */
    static fromEuler(euler: Euler, result?: Quaternion): Quaternion;
    /**
     * 由 x、y、z 三个弧度值和内禀旋转顺序创建旋转。
     * @param x 绕 X 轴的旋转角，单位为弧度。
     * @param y 绕 Y 轴的旋转角，单位为弧度。
     * @param z 绕 Z 轴的旋转角，单位为弧度。
     * @param order 内禀旋转顺序，默认值为 EulerOrder.XYZ。
     * @param result 可选输出四元数；提供时原地写入结果。
     * @returns 表示该欧拉角旋转的四元数。
     */
    static fromEuler(x: number, y: number, z: number, order?: EulerOrder, result?: Quaternion): Quaternion;
    /**
     * 提取指定内禀顺序的欧拉角（弧度）。中间角位于 [-π/2, π/2]，
     * 万向锁时令最后一个角为零，合并旋转到第一个角。
     * @param value 待转换的四元数。
     * @param order 目标内禀旋转顺序，默认值为 EulerOrder.XYZ。
     * @param result 接收欧拉角的 Euler 对象，默认新建实例；会被原地写入。
     * @returns 写入欧拉角并更新 order 的 result 对象。
     */
    static toEuler(value: Quaternion, order?: EulerOrder, result?: Euler): Euler;
    /**
     * 提取最短旋转的单位轴与弧度角 [0, π]；零角度时取 +X 轴。
     * @param value 待转换的四元数，内部会先安全归一化。
     * @param axis 接收单位旋转轴的 Vector3 对象，默认新建实例；会被原地写入。
     * @returns 包含单位旋转轴与最短旋转角的对象。
     */
    static toAxisAngle(value: Quaternion, axis?: Vector3): {
        /** 单位旋转轴。 */
        axis: Vector3;
        /** 最短旋转角，单位为弧度，范围 [0, π]。 */
        angle: number;
    };
    /**
     * 返回两个旋转间的最短弧度角 [0, π]；符号相反的四元数表示同一旋转。
     * @param from 起始旋转四元数，无需预先归一化。
     * @param to 目标旋转四元数，无需预先归一化。
     * @returns 两个旋转之间的最短角距离，单位为弧度，范围 [0, π]。
     */
    static angle(from: Quaternion, to: Quaternion): number;
    /**
     * 沿最短弧朝目标旋转至多 maxRadiansDelta 弧度，非正步长保持起始方向。
     * @param from 起始旋转四元数。
     * @param to 目标旋转四元数。
     * @param maxRadiansDelta 单次最多旋转的弧度角；不大于 0 时保持起始方向。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 朝目标旋转后的四元数。
     */
    static rotateTowards(from: Quaternion, to: Quaternion, maxRadiansDelta: number, result?: Quaternion): Quaternion;
    /**
     * 计算四元数的主对数，实部为模长的自然对数；单位旋转的虚部长度为半角。
     * 负实轴处选 +X 为旋转轴，零或非有限输入返回全零四元数（等价于按单位旋转取对数）。
     * @param value 待求对数的四元数。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 以 (x, y, z) 为虚部、w 为实部的对数四元数；零或非有限输入返回全零四元数。
     */
    static log(value: Quaternion, result?: Quaternion): Quaternion;
    /**
     * 计算四元数指数；纯虚四元数的指数为单位旋转，零的指数为单位四元数。
     * @param value 待求指数的四元数。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 指数映射后的四元数。
     */
    static exp(value: Quaternion, result?: Quaternion): Quaternion;
    /**
     * 按主对数计算实数次幂 exp(exponent · log(value))，不自动翻转四元数符号。
     * @param value 底数四元数。
     * @param exponent 实数指数。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 按主对数计算得到的幂四元数。
     */
    static pow(value: Quaternion, exponent: number, result?: Quaternion): Quaternion;
    /**
     * 用四个连续、等时间间隔的关键帧构造 q1 到 q2 的球面三次插值段。
     * 返回两端的控制旋转 a、b 和与 q1 同半球的终点 c，供 squad(q1, a, b, c, t) 使用。
     * @param q0 插值段之前的关键帧四元数。
     * @param q1 插值段的起始关键帧四元数。
     * @param q2 插值段的结束关键帧四元数。
     * @param q3 插值段之后的关键帧四元数。
     * @returns 包含两个控制旋转 a、b 与终点 c 的对象。
     */
    static squadSetup(q0: Quaternion, q1: Quaternion, q2: Quaternion, q3: Quaternion): {
        /** 起始端控制旋转。 */
        a: Quaternion;
        /** 结束端控制旋转。 */
        b: Quaternion;
        /** 与 q1 对齐到同一半球后的终点旋转。 */
        c: Quaternion;
    };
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
    static squad(start: Quaternion, a: Quaternion, b: Quaternion, c: Quaternion, amount: number, result?: Quaternion): Quaternion;
    /**
     * 分解为摆动和绕局部 axis 的扭转，使得 value 的旋转等于 multiply(swing, twist)。
     * 轴无效或垂直轴半周旋转导致扭转不唯一时令 twist 为单位旋转。两个输出不能相同。
     * @param value 待分解的旋转四元数。
     * @param axis 扭转所围绕的局部轴向量，无需预先归一化。
     * @param swing 接收摆动分量的四元数，默认新建实例；会被原地写入。
     * @param twist 接收扭转分量的四元数，默认新建实例；会被原地写入，且必须与 swing 为不同对象。
     * @returns 包含摆动分量 swing 与扭转分量 twist 的对象。
     */
    static swingTwist(value: Quaternion, axis: Vector3, swing?: Quaternion, twist?: Quaternion): {
        /** 摆动分量旋转。 */
        swing: Quaternion;
        /** 绕局部轴 axis 的扭转分量旋转。 */
        twist: Quaternion;
    };
    /**
     * 在 deltaTime 秒内对恒定的世界空间角速度（弧度/秒）做指数映射积分。
     * 增量左乘当前旋转；负时间反向积分，零或无效增量保持原方向。
     * @param value 起始旋转四元数。
     * @param angularVelocity 世界空间角速度向量，单位为弧度/秒。
     * @param deltaTime 积分时间间隔，单位为秒；为负时反向积分。
     * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
     * @returns 积分后的单位四元数。
     */
    static integrateAngularVelocity(value: Quaternion, angularVelocity: Vector3, deltaTime: number, result?: Quaternion): Quaternion;
    /**
     * 归一化加权线性混合。将各单位旋转与首个有效、非零权重旋转对齐到同一半球，
     * 跳过无效四元数和非有限权重；无贡献或恰好抵消时返回单位旋转。可原地写回任一输入。
     * @param values 待混合的四元数列表，无效元素会被跳过。
     * @param weights 与 values 一一对应的权重列表，长度必须与 values 相同。
     * @param result 接收结果的四元数，默认新建实例；可原地写回任一输入。
     * @returns 归一化加权混合后的单位四元数；无有效贡献或结果恰好抵消时返回单位旋转。
     */
    static weightedBlend(values: readonly Quaternion[], weights: ArrayLike<number>, result?: Quaternion): Quaternion;
    /**
     * 用矢量和绕其旋转的角度创建 Quaternion。
     * @param axis 要围绕旋转的轴向量，内部不会自动归一化。
     * @param angle 绕该轴旋转的角度，单位为弧度。
     * @returns 表示该轴角旋转的新四元数。
     */
    static createFromAxisAngle(axis: Vector3, angle: number): Quaternion;
    /**
     * 用矢量和绕其旋转的角度创建 Quaternion。
     * @param axis 要围绕旋转的轴向量，内部不会自动归一化。
     * @param angle 绕该轴旋转的角度，单位为弧度。
     * @param result 输出参数：接收旋转结果的四元数，会被原地写入。
     */
    static createFromAxisAngle(axis: Vector3, angle: number, result: Quaternion): void;
    /**
     * 从旋转 Matrix 创建一个 Quaternion。
     * @param matrix 用于创建 Quaternion 的旋转 Matrix。
     * @returns 表示该旋转矩阵的新四元数。
     */
    static createFromRotationMatrix(matrix: Matrix): Quaternion;
    /**
     * 从旋转 Matrix 创建一个 Quaternion。
     * @param matrix 用于创建 Quaternion 的旋转 Matrix。
     * @param result 输出参数：接收旋转结果的四元数，会被原地写入。
     */
    static createFromRotationMatrix(matrix: Matrix, result: Quaternion): void;
    /**
     * 用指定的偏转、俯仰和侧滚角度新建 Quaternion。
     * 重载形式包括 (yaw, pitch, roll) 与带输出参数 result 的四参数形式。
     * @param yaw 绕 y 轴的偏转角度，以弧度计。
     * @param pitch 绕 x 轴的俯仰角度，以弧度计。
     * @param roll 绕 z 轴的侧滚角度，以弧度计。
     * @param result 可选输出四元数；提供时原地写入结果。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    static createFromYawPitchRoll: WithResult<[yaw: number, pitch: number, roll: number], Quaternion>;
    /**
     * 用一个 Quaternion 除以另一个 Quaternion。
     * 重载形式包括 (quaternion1, quaternion2) 与带输出参数 result 的三参数形式。
     * @param quaternion1 源 Quaternion。
     * @param quaternion2 除数。
     * @param result 可选输出四元数；提供时原地写入相除结果。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    static divide: WithResult<[quaternion1: Quaternion, quaternion2: Quaternion], Quaternion>;
    /**
     * 计算两个四元数的点积。
     * @param quaternion1 参与点积运算的第一个四元数。
     * @param quaternion2 参与点积运算的第二个四元数。
     * @returns 两个四元数四个对应分量乘积之和。
     */
    static dot: (quaternion1: Quaternion, quaternion2: Quaternion) => number;
    /**
     * 返回 Quaternion 的逆四元数。
     * 重载形式包括 (quaternion) 与带输出参数 result 的双参数形式。
     * @param quaternion 源 Quaternion。
     * @param result 可选输出四元数；提供时原地写入逆四元数。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    static inverse: WithResult<[quaternion: Quaternion], Quaternion>;
    /**
     * 在两个四元数之间执行线性插值。
     * 重载形式包括 (quaternion1, quaternion2, amount) 与带输出参数 result 的四参数形式。
     * @param quaternion1 源四元数。
     * @param quaternion2 源四元数。
     * @param amount 指示四元数之间的插值距离的值。
     * @param result 可选输出四元数；提供时原地写入插值结果。
     * @returns 未提供 result 时返回新的归一化插值结果；提供 result 时原地写入并返回 void。
     */
    static lerp: WithResult<[quaternion1: Quaternion, quaternion2: Quaternion, amount: number], Quaternion>;
    /**
     * 将四元数与标量或另一个四元数相乘。
     * 重载形式包括 (quaternion1, scaleFactor)、(quaternion1, quaternion2) 及其带输出参数 result 的变体。
     * @param quaternion1 源四元数。
     * @param scaleFactor 标量乘数，用于标量乘法重载。
     * @param quaternion2 右乘的四元数，用于四元数乘法重载。
     * @param result 可选输出四元数；提供时原地写入相乘结果。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    static multiply: WithResult<[quaternion1: Quaternion, scaleFactor: number], Quaternion> & WithResult<[quaternion1: Quaternion, quaternion2: Quaternion], Quaternion>;
    /**
     * 对四元数每个组件的符号取反。
     * 重载形式包括 (quaternion) 与带输出参数 result 的双参数形式。
     * @param quaternion 源四元数。
     * @param result 可选输出四元数；提供时原地写入取反结果。
     * @returns 未提供 result 时返回新的取反结果四元数；提供 result 时原地写入并返回 void。
     */
    static negate: WithResult<[quaternion: Quaternion], Quaternion>;
    /**
     * 以四元数的长度除四元数的每个组件。
     * 重载形式包括 (quaternion) 与带输出参数 result 的双参数形式。
     * @param quaternion 源四元数。
     * @param result 可选输出四元数；提供时原地写入归一化结果。
     * @returns 未提供 result 时返回新的归一化结果四元数；提供 result 时原地写入并返回 void。
     */
    static normalize: WithResult<[quaternion: Quaternion], Quaternion>;
    /**
     * 使用球面线性插值计算两个四元数之间的插值。
     * 重载形式包括 (quaternion1, quaternion2, amount) 与带输出参数 result 的四参数形式。
     * @param quaternion1 源四元数。
     * @param quaternion2 源四元数。
     * @param amount 指示要在四元数之间插入多远距离的值。
     * @param result 可选输出四元数；提供时原地写入插值结果。
     * @returns 未提供 result 时返回新的插值结果四元数；提供 result 时原地写入并返回 void。
     */
    static slerp: WithResult<[quaternion1: Quaternion, quaternion2: Quaternion, amount: number], Quaternion>;
    /**
     * 将一个四元数减去另一个四元数。
     * 重载形式包括 (quaternion1, quaternion2) 与带输出参数 result 的三参数形式。
     * @param quaternion1 源四元数。
     * @param quaternion2 源四元数。
     * @param result 可选输出四元数；提供时原地写入相减结果。
     * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
     */
    static subtract: WithResult<[quaternion1: Quaternion, quaternion2: Quaternion], Quaternion>;
    /**
     * 对传入的四元数取反。
     * @param other 用于取反的四元数。
     * @returns 取反后的四元数。
     */
    static ["-"](other: Quaternion): Quaternion;
    /**
     * 将当前四元数与另一个四元数相加。
     * @param other 用于相加的四元数。
     * @returns 相加后的四元数。
     */
    ["+"](other: Quaternion): Quaternion;
    /**
     * 将当前四元数与另一个四元数相减。
     * @param other 用于相减的四元数。
     * @returns 相减后的四元数。
     */
    ["-"](other: Quaternion): Quaternion;
    /**
     * 将当前四元数与另一个四元数相乘。
     * @param other 用于相乘的四元数。
     * @returns 相乘后的四元数。
     */
    ["*"](other: Quaternion): Quaternion;
    /**
     * 将当前四元数与一个标量值相乘。
     * @param scaleFactor 标量值。
     * @returns 相乘后的四元数。
     */
    ["*"](scaleFactor: number): Quaternion;
    /**
     * 将当前四元数与另一个四元数相除。
     * @param other 用于相除的四元数。
     * @returns 相除后的四元数。
     */
    ["/"](other: Quaternion): Quaternion;
    /**
     * 确定指定的四元数是否等于当前四元数。
     * @param other 用于与当前四元数比较的四元数。
     * @returns 是否相等。
     */
    ["=="](other: Quaternion): boolean;
    /**
     * 确定指定的四元数是否不等于当前四元数。
     * @param other 用于与当前四元数比较的四元数。
     * @returns 是否不相等。
     */
    ["!="](other: Quaternion): boolean;
    /**
     * 将该 Quaternion 变换为其共轭。
     */
    conjugate(): void;
    /**
     * 计算四元数的长度。
     * @returns 四元数的长度。
     */
    length(): number;
    /**
     * 计算四元数的平方长度。
     * @returns 四元数的平方长度。
     */
    lengthSquared(): number;
    /**
     * 以四元数的长度除四元数的每个组件。
     */
    normalize(): void;
    /**
     * 确定指定的 Object 是否等于 Quaternion。
     * @param other 用于与当前 Quaternion 比较的 Quaternion。
     * @returns 是否相等。
     */
    equals(other: Quaternion): boolean;
    /**
     * 检索当前对象的字符串呈现。
     * @returns 当前对象的字符串呈现。
     */
    toString(): string;
    /**
     * 返回当前 Quaternion 的 JSON 表示形式。
     * @returns 当前 Quaternion 的 JSON 表示形式。
     */
    toJSON(): object;
}
export default Quaternion;
