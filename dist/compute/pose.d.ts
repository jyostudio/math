import { Vector3Buffer } from '../buffers.js';
import { type NumericArray, type Precision } from '../internal/batch-types.js';
import { Quaternion } from '../quaternion.js';
import { Vector3 } from '../vector3.js';
import { type XRVectorLike, type XRRigidPoseLike, type XRPose } from '../xr/tracking.js';
import { type XRHandSample, type XRHandedness, type XRJointPoseLike, type EyeRay } from '../xr/interaction.js';
/** 位置、速度、旋转默认采用 float32。时间戳始终以双精度毫秒存储。 */
export interface XRBufferOptions {
    /** 位置、速度与旋转分量使用的数值精度，默认 `'float32'`。 */
    precision?: Precision;
}
/** 写入姿态缓冲区的输入样本，包含刚体姿态以及可选的速度、时间戳与模拟位置标记。 */
type PoseSample = XRRigidPoseLike & {
    /** 参考系中的线速度（米/秒），缺省时按零向量处理且不置位对应标记。 */
    readonly linearVelocity?: XRVectorLike;
    /** 参考系中的角速度（弧度/秒），缺省时按零向量处理且不置位对应标记。 */
    readonly angularVelocity?: XRVectorLike;
    /** 采样时间戳（毫秒），缺省时存储为 `NaN`。 */
    readonly timestamp?: number;
    /** 位置是否由运行时模拟得出，缺省时表示该信息未提供。 */
    readonly emulatedPosition?: boolean;
};
/** 每列连续存储：位置与两类速度为 xyz，单位旋转为 xyzw。默认值是无时间戳的单位姿态。 */
export declare class XRPoseBuffer {
    readonly count: number;
    /** 连续存储的位置分量，每记录 3 个值，按 xyz 排列。 */
    readonly positions: NumericArray;
    /** 连续存储的单位四元数分量，每记录 4 个值，按 xyzw 排列。 */
    readonly orientations: NumericArray;
    /** 连续存储的线速度分量，每记录 3 个值，单位米/秒。 */
    readonly linearVelocities: NumericArray;
    /** 连续存储的角速度分量，每记录 3 个值，单位弧度/秒。 */
    readonly angularVelocities: NumericArray;
    /** 未指定时间戳以 NaN 表示。 */
    readonly timestamps: Float64Array;
    /** 位 0、1 表示有线速度、角速度，位 2 为模拟位置值，位 3 表示该值有效。 */
    readonly flags: Uint8Array;
    /** 位置、速度与旋转数组采用的数值精度。 */
    readonly precision: Precision;
    /**
     * 创建指定记录数的姿态缓冲区，并初始化为无速度、无时间戳的单位姿态。
     * @param count 记录数量，必须为非负安全整数。
     * @param options 缓冲区选项，可指定数值精度，默认 `'float32'`。
     */
    constructor(count: number, options?: XRBufferOptions);
    /**
     * 由姿态采样列表构建姿态缓冲区。
     * @param samples 按顺序写入的采样列表，每个采样占据一个记录槽位。
     * @param options 缓冲区选项，可指定数值精度。
     * @returns 新建并填充完毕的 `XRPoseBuffer`。
     */
    static from(samples: readonly PoseSample[], options?: XRBufferOptions): XRPoseBuffer;
    /**
     * 复制并归一化姿态；速度按参考系中的米/秒和弧度/秒解释。
     * @param i 写入的记录下标。
     * @param sample 待写入的姿态采样，写入时会校验分量有限且四元数可归一化。
     * @returns 当前缓冲区自身，便于链式调用。
     */
    set(i: number, sample: PoseSample): this;
    /**
     * 读取指定记录并返回独立快照，不保留指向缓冲区的引用。
     * @param i 读取的记录下标。
     * @returns 包含 `position`、`orientation` 及可选 `linearVelocity`、`angularVelocity`、`timestamp`、`emulatedPosition` 的独立姿态对象。
     */
    get(i: number): XRPose;
}
/** 连续关节快照；tracked=0 表示丢失，半径为 NaN 表示未知，半径为 0 仍有效。 */
export declare class XRJointBuffer {
    readonly count: number;
    /** 连续存储的关节位置，每记录 3 个值，按 xyz 排列。 */
    readonly positions: NumericArray;
    /** 连续存储的关节旋转四元数，每记录 4 个值，按 xyzw 排列；全零表示未提供旋转。 */
    readonly orientations: NumericArray;
    /** 每个关节的半径（米），缺失或无效时为 `NaN`。 */
    readonly radii: NumericArray;
    /** 每个关节的追踪标记，`1` 表示已追踪，`0` 表示丢失。 */
    readonly tracked: Uint8Array;
    /** 位置、旋转与半径数组采用的数值精度。 */
    readonly precision: Precision;
    /**
     * 创建指定记录数的关节缓冲区，初始化为未追踪状态且半径未知。
     * @param count 关节记录数量，必须为非负安全整数。
     * @param options 缓冲区选项，可指定数值精度。
     */
    constructor(count: number, options?: XRBufferOptions);
    /**
     * 由关节姿态采样列表（允许缺失项）构建关节缓冲区。
     * @param samples 按顺序写入的关节姿态列表，`null` 或 `undefined` 表示该槽位未追踪。
     * @param options 缓冲区选项，可指定数值精度。
     * @returns 新建并填充完毕的 `XRJointBuffer`。
     */
    static from(samples: readonly (XRJointPoseLike | null | undefined)[], options?: XRBufferOptions): XRJointBuffer;
    /**
     * 写入一个关节姿态；传入空样本时清除该槽位的追踪状态与数据。
     * @param i 写入的记录下标。
     * @param sample 关节姿态采样，`null` 或 `undefined` 表示该关节丢失追踪。
     * @returns 当前缓冲区自身，便于链式调用。
     */
    set(i: number, sample?: XRJointPoseLike | null): this;
    /**
     * 读取指定关节记录；位置已追踪但未提供旋转时，orientation 保持 undefined。
     * @param i 读取的记录下标。
     * @returns 已追踪时返回包含 `position`、可选 `orientation` 与可选 `radius` 的对象；未追踪时返回 `null`。
     */
    get(i: number): {
        position: Vector3;
        orientation: Quaternion | undefined;
        radius: number | undefined;
    } | null;
}
/** 每手按 XR_JOINTS 排列 25 个连续关节，重复写入时清除上一帧已丢失的关节。 */
export declare class XRHandBuffer {
    readonly count: number;
    /** 按手顺序平铺的关节缓冲区，每只手占 `XR_JOINTS.length` 个连续槽位。 */
    readonly joints: XRJointBuffer;
    /** 每只手的手性标记，初始为 `'none'`。 */
    readonly handedness: XRHandedness[];
    /**
     * 创建包含指定手数的批处理手部缓冲区，所有手性初始为 `'none'`。
     * @param count 手部记录数量，必须为非负安全整数。
     * @param options 缓冲区选项，可指定数值精度。
     */
    constructor(count: number, options?: XRBufferOptions);
    /**
     * 由手部采样列表构建手部缓冲区。
     * @param hands 按顺序写入的手部采样列表。
     * @param options 缓冲区选项，可指定数值精度。
     * @returns 新建并填充完毕的 `XRHandBuffer`。
     */
    static from(hands: readonly XRHandSample[], options?: XRBufferOptions): XRHandBuffer;
    /**
     * 写入一只手的全部关节、旋转、半径与手性；缺失的关节会被清空。
     * @param i 写入的手部记录下标。
     * @param hand 手部采样数据。
     * @returns 当前缓冲区自身，便于链式调用。
     */
    set(i: number, hand: XRHandSample): this;
    /**
     * 读取指定手部记录并重建手部采样。
     * @param i 读取的手部记录下标。
     * @returns 包含 `handedness` 以及 `joints`、`orientations`、`radii` 映射表的独立手部采样。
     */
    get(i: number): XRHandSample;
}
/** 每条视线按 xyz 存储起点和方向，不改变非单位方向长度。失去追踪时 get 返回 null。 */
export declare class XRGazeBuffer {
    readonly count: number;
    /** 连续存储的视线起点，每记录 3 个值，按 xyz 排列。 */
    readonly positions: NumericArray;
    /** 连续存储的视线方向，每记录 3 个值，保持调用方传入的方向长度。 */
    readonly directions: NumericArray;
    /** 每条视线的追踪标记，`1` 表示有效，`0` 表示丢失。 */
    readonly tracked: Uint8Array;
    /** 起点与方向数组采用的数值精度。 */
    readonly precision: Precision;
    /**
     * 创建指定记录数的视线缓冲区，初始化为未追踪状态。
     * @param count 视线记录数量，必须为非负安全整数。
     * @param options 缓冲区选项，可指定数值精度。
     */
    constructor(count: number, options?: XRBufferOptions);
    /**
     * 由视线采样列表（允许缺失项）构建视线缓冲区。
     * @param samples 按顺序写入的视线列表，`null` 或 `undefined` 表示该槽位未追踪。
     * @param options 缓冲区选项，可指定数值精度。
     * @returns 新建并填充完毕的 `XRGazeBuffer`。
     */
    static from(samples: readonly (EyeRay | null | undefined)[], options?: XRBufferOptions): XRGazeBuffer;
    /**
     * 写入一条视线；传入空值时会将该槽位标记为未追踪并清零对应分量。
     * @param i 写入的记录下标。
     * @param value 视线起点与方向，`null` 或 `undefined` 表示丢失追踪。
     * @returns 当前缓冲区自身，便于链式调用。
     */
    set(i: number, value?: EyeRay | null): this;
    /**
     * 读取指定视线记录。
     * @param i 读取的记录下标。
     * @returns 已追踪时返回包含 `position` 与 `direction` 的独立快照，否则返回 `null`。
     */
    get(i: number): {
        position: Vector3;
        direction: Vector3;
    } | null;
}
/** 基于手部缓冲区的手势批量计算工具。 */
export declare class XRHandBatch {
    /**
     * 按手、XR_HAND_CONNECTIONS 的顺序写入骨长（米）。任一端缺失则该槽为 NaN，绝不跨节。
     * @param hands 提供关节位置与追踪标记的手部缓冲区。
     * @param out 可选输出数组，长度为手数乘以骨骼连接数；省略时按手部缓冲区精度新建。
     * @returns 写入骨长结果的输出数组，任一端未追踪的槽位为 `NaN`。
     */
    static computeBoneLengths(hands: XRHandBuffer, out?: NumericArray): NumericArray;
}
/** 点批量运算接受的输入类型：`Vector3Buffer` 或紧密排列的数值数组。 */
type Points = Vector3Buffer | NumericArray;
/** 按记录配对的批量刚体运算。所有方法可复用输出，允许原地写回。 */
export declare class PoseBatch {
    /**
     * 先应用 local，再应用 parent；只组合空间信息。
     * @param parent 父坐标系姿态缓冲区。
     * @param local 局部姿态缓冲区，记录数须与 parent 一致。
     * @param out 可选输出缓冲区，默认为与 parent 同记录数和精度的新缓冲区，可传入输入以原地写回。
     * @returns 写入组合结果的输出缓冲区。
     */
    static compose(parent: XRPoseBuffer, local: XRPoseBuffer, out?: XRPoseBuffer): XRPoseBuffer;
    /**
     * 计算姿态的逆变换。
     * @param value 待求逆的姿态缓冲区。
     * @param out 可选输出缓冲区，默认为与 value 同记录数和精度的新缓冲区。
     * @returns 写入逆变换结果的输出缓冲区。
     */
    static inverse(value: XRPoseBuffer, out?: XRPoseBuffer): XRPoseBuffer;
    /**
     * 将 value 变换至 reference 的局部坐标系。
     * @param value 待变换的姿态缓冲区。
     * @param reference 作为参考坐标系的姿态缓冲区，记录数须与 value 一致。
     * @param out 可选输出缓冲区，默认为与 value 同记录数和精度的新缓冲区。
     * @returns 写入相对姿态结果的输出缓冲区。
     */
    static relative(value: XRPoseBuffer, reference: XRPoseBuffer, out?: XRPoseBuffer): XRPoseBuffer;
    /**
     * 最短弧球面插值，比例钳至 [0,1]；仅在两端均有速度或时间时插值对应列。
     * @param a 起始姿态缓冲区。
     * @param b 结束姿态缓冲区，记录数须与 a 一致。
     * @param t 插值比例，会被钳制到 `[0, 1]`，且必须为有限数。
     * @param out 可选输出缓冲区，默认为与 a 同记录数和精度的新缓冲区。
     * @returns 写入插值结果的输出缓冲区。
     */
    static interpolate(a: XRPoseBuffer, b: XRPoseBuffer, t: number, out?: XRPoseBuffer): XRPoseBuffer;
    /**
     * 同一时钟的目标毫秒时间，可反向预测。世界系角速度的增量左乘当前姿态。
     * @param value 待预测的姿态缓冲区。
     * @param targetTimestamp 目标时间戳（毫秒），每项时间差须在 `maxDeltaMs` 窗口内。
     * @param maxDeltaMs 允许的最大时间差绝对值（毫秒），默认 `Infinity`。
     * @param out 可选输出缓冲区，默认为与 value 同记录数和精度的新缓冲区。
     * @returns 时间戳统一更新为目标时间的预测姿态缓冲区。
     */
    static predict(value: XRPoseBuffer, targetTimestamp: number, maxDeltaMs?: number, out?: XRPoseBuffer): XRPoseBuffer;
    /**
     * 使用逐点或广播姿态变换点集，并将结果写入调用方提供的输出。支持 xyz、带步长和 SoA。
     * @param poses 姿态缓冲区；记录数为 1 时广播到所有点，否则须与点数一致。
     * @param points 待变换点，支持 `Vector3Buffer`、带步长视图或紧密排列的 xyz 数组。
     * @param out 接收变换结果的输出点集或数值数组。
     * @returns 写入变换结果后的 `out`。
     */
    static transformPoints<T extends Points>(poses: XRPoseBuffer, points: Points, out: T): T;
    /**
     * 使用逐点或广播姿态变换点集，并自动分配输出。支持 xyz、带步长和 SoA。
     * @param poses 姿态缓冲区；记录数为 1 时广播到所有点，否则须与点数一致。
     * @param points 待变换点，支持 `Vector3Buffer`、带步长视图或紧密排列的 xyz 数组。
     * @returns 与输入点数相同的新输出；输入为 `Vector3Buffer` 时返回新的 `Vector3Buffer`，否则返回对应精度的数值数组。
     */
    static transformPoints<T extends Points>(poses: XRPoseBuffer, points: T): T;
}
export {};
