import { Vector3Buffer } from '../buffers.js';
import { arrayType, safeSource, span, type NumericArray, type Precision } from '../internal/batch-types.js';
import { Quaternion } from '../quaternion.js';
import { Vector3 } from '../vector3.js';
import { poseFromXR, type XRVectorLike, type XRRigidPoseLike, type XRPose } from '../xr/tracking.js';
import { XR_JOINTS, XR_HAND_CONNECTIONS, type XRJointName, type XRHandSample, type XRHandedness,
    type XRJointPoseLike, type EyeRay } from '../xr/interaction.js';
import { measureJS, trySIMD } from './runtime.js';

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

/**
 * 校验并返回 XR 记录数。
 * @param n 待校验的记录数。
 * @returns 通过校验的记录数。
 */
function size(n: number) {
    if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('无效的 XR 记录数。');
    return n;
}
/**
 * 校验记录下标是否位于 `[0, count)` 区间内。
 * @param i 待校验的记录下标。
 * @param count 记录总数。
 */
function index(i: number, count: number) {
    if (!Number.isInteger(i) || i < 0 || i >= count) throw new RangeError('XR 记录越界。');
}
/**
 * 校验两个数量是否一致。
 * @param a 第一个用于比较的数量。
 * @param b 第二个用于比较的数量。
 */
function same(a: number, b: number) {
    if (a !== b) throw new RangeError('XR 记录数不匹配。');
}
/**
 * 校验数值是否为有限数。
 * @param x 待校验的数值。
 * @returns 原样返回通过校验的数值 `x`。
 */
function finite(x: number) {
    if (!Number.isFinite(x)) throw new RangeError('XR 数据必须为有限数。');
    return x;
}
/**
 * 校验数值数组中从下标 `j` 开始的连续三个分量均为有限数。
 * @param a 待检查的数值数组。
 * @param j 三元组起始下标。
 */
function check3(a: NumericArray, j: number) {
    finite(a[j]); finite(a[j + 1]); finite(a[j + 2]);
}
/**
 * 将可选三维向量的 x、y、z 分量写入数组指定位置，缺失分量按 0 处理。
 * @param a 目标数值数组。
 * @param j 写入的起始下标。
 * @param v 可选的三维向量，省略时写入零向量。
 */
function put3(a: NumericArray, j: number, v?: XRVectorLike) {
    a[j] = v?.x ?? 0; a[j + 1] = v?.y ?? 0; a[j + 2] = v?.z ?? 0;
}
/**
 * 从数值数组指定位置读取 x、y、z 分量并构造新的三维向量。
 * @param a 源数值数组。
 * @param j 读取的起始下标。
 * @returns 由数组分量构造的独立 `Vector3` 实例。
 */
function get3(a: NumericArray, j: number) { return new Vector3(a[j], a[j + 1], a[j + 2]); }
/**
 * 将四元数的 x、y、z、w 分量写入数组指定位置。
 * @param a 目标数值数组。
 * @param k 写入的起始下标。
 * @param q 提供分量的四元数。
 */
function putQ(a: NumericArray, k: number, q: Quaternion) {
    a[k] = q.x; a[k + 1] = q.y; a[k + 2] = q.z; a[k + 3] = q.w;
}
/**
 * 从数组指定位置读取四元数分量并归一化，无法归一化时抛出异常。
 * @param a 源数值数组。
 * @param k 读取的起始下标。
 * @param q 接收读数结果的四元数，会被就地归一化。
 * @returns 归一化后的 `q` 本身。
 */
function readQ(a: NumericArray, k: number, q: Quaternion) {
    q.x = a[k]; q.y = a[k + 1]; q.z = a[k + 2]; q.w = a[k + 3];
    if (!Quaternion.tryNormalize(q, q)) throw new RangeError('无效的 XR 姿态四元数。');
    return q;
}
/**
 * 按目标精度校验向量的三个分量均为有限数。
 * @param v 待校验的 XR 三维向量。
 * @param precision 目标存储精度，`'float32'` 时先四舍五入到单精度再检查。
 */
function checkedVector(v: XRVectorLike, precision: Precision) {
    const f = precision === 'float32' ? Math.fround : Number;
    finite(f(finite(v.x))); finite(f(finite(v.y))); finite(f(finite(v.z)));
}

/** 姿态标志位：线速度、角速度、模拟位置值以及模拟位置标记是否有效。 */
const LINEAR = 1, ANGULAR = 2, EMULATED = 4, HAS_EMULATION = 8;

/** 每列连续存储：位置与两类速度为 xyz，单位旋转为 xyzw。默认值是无时间戳的单位姿态。 */
export class XRPoseBuffer {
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
    constructor(readonly count: number, options: XRBufferOptions = {}) {
        const Float = arrayType(this.precision = options.precision ?? 'float32');
        this.positions = new Float(3 * size(count));
        this.orientations = new Float(4 * count);
        for (let i = 3; i < this.orientations.length; i += 4) this.orientations[i] = 1;
        this.linearVelocities = new Float(3 * count);
        this.angularVelocities = new Float(3 * count);
        this.timestamps = new Float64Array(count).fill(NaN);
        this.flags = new Uint8Array(count);
    }

    /**
     * 由姿态采样列表构建姿态缓冲区。
     * @param samples 按顺序写入的采样列表，每个采样占据一个记录槽位。
     * @param options 缓冲区选项，可指定数值精度。
     * @returns 新建并填充完毕的 `XRPoseBuffer`。
     */
    static from(samples: readonly PoseSample[], options?: XRBufferOptions) {
        const out = new XRPoseBuffer(samples.length, options);
        samples.forEach((sample, i) => out.set(i, sample));
        return out;
    }
    /**
     * 复制并归一化姿态；速度按参考系中的米/秒和弧度/秒解释。
     * @param i 写入的记录下标。
     * @param sample 待写入的姿态采样，写入时会校验分量有限且四元数可归一化。
     * @returns 当前缓冲区自身，便于链式调用。
     */
    set(i: number, sample: PoseSample): this {
        index(i, this.count);
        const { position, orientation, linearVelocity: v, angularVelocity: w, timestamp, emulatedPosition } = sample;
        checkedVector(position, this.precision);
        if (v) checkedVector(v, this.precision);
        if (w) checkedVector(w, this.precision);
        if (timestamp !== undefined) finite(timestamp);
        const q = new Quaternion(orientation.x, orientation.y, orientation.z, orientation.w);
        if (!Quaternion.tryNormalize(q, q)) throw new RangeError('无效的 XR 姿态四元数。');
        put3(this.positions, 3 * i, position);
        putQ(this.orientations, 4 * i, q);
        put3(this.linearVelocities, 3 * i, v);
        put3(this.angularVelocities, 3 * i, w);
        this.timestamps[i] = timestamp ?? NaN;
        this.flags[i] = (v ? LINEAR : 0) | (w ? ANGULAR : 0) |
            (emulatedPosition === undefined ? 0 : HAS_EMULATION) | (emulatedPosition ? EMULATED : 0);
        return this;
    }
    /**
     * 读取指定记录并返回独立快照，不保留指向缓冲区的引用。
     * @param i 读取的记录下标。
     * @returns 包含 `position`、`orientation` 及可选 `linearVelocity`、`angularVelocity`、`timestamp`、`emulatedPosition` 的独立姿态对象。
     */
    get(i: number): XRPose {
        index(i, this.count);
        const f = this.flags[i], j = 3 * i;
        return { position: get3(this.positions, j), orientation: readQ(this.orientations, 4 * i, new Quaternion()),
            linearVelocity: f & LINEAR ? get3(this.linearVelocities, j) : undefined,
            angularVelocity: f & ANGULAR ? get3(this.angularVelocities, j) : undefined,
            timestamp: Number.isNaN(this.timestamps[i]) ? undefined : this.timestamps[i],
            emulatedPosition: f & HAS_EMULATION ? !!(f & EMULATED) : undefined };
    }
}

/** 连续关节快照；tracked=0 表示丢失，半径为 NaN 表示未知，半径为 0 仍有效。 */
export class XRJointBuffer {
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
    constructor(readonly count: number, options: XRBufferOptions = {}) {
        const Float = arrayType(this.precision = options.precision ?? 'float32');
        this.positions = new Float(3 * size(count));
        this.orientations = new Float(4 * count);
        this.radii = new Float(count).fill(NaN);
        this.tracked = new Uint8Array(count);
    }
    /**
     * 由关节姿态采样列表（允许缺失项）构建关节缓冲区。
     * @param samples 按顺序写入的关节姿态列表，`null` 或 `undefined` 表示该槽位未追踪。
     * @param options 缓冲区选项，可指定数值精度。
     * @returns 新建并填充完毕的 `XRJointBuffer`。
     */
    static from(samples: readonly (XRJointPoseLike | null | undefined)[], options?: XRBufferOptions) {
        const out = new XRJointBuffer(samples.length, options);
        samples.forEach((sample, i) => out.set(i, sample));
        return out;
    }
    /**
     * 写入一个关节姿态；传入空样本时清除该槽位的追踪状态与数据。
     * @param i 写入的记录下标。
     * @param sample 关节姿态采样，`null` 或 `undefined` 表示该关节丢失追踪。
     * @returns 当前缓冲区自身，便于链式调用。
     */
    set(i: number, sample?: XRJointPoseLike | null): this {
        index(i, this.count);
        if (!sample) {
            this.tracked[i] = 0; this.radii[i] = NaN;
            this.positions.fill(0, i * 3, i * 3 + 3);
            this.orientations.fill(0, i * 4, i * 4 + 4);
            return this;
        }
        const pose = poseFromXR(sample), radius = sample.radius;
        checkedVector(pose.position, this.precision);
        put3(this.positions, 3 * i, pose.position);
        putQ(this.orientations, 4 * i, pose.orientation);
        this.radii[i] = radius != null && radius >= 0 && Number.isFinite(radius) ? radius : NaN;
        if (!Number.isFinite(this.radii[i])) this.radii[i] = NaN;
        this.tracked[i] = 1;
        return this;
    }
    /**
     * 读取指定关节记录；位置已追踪但未提供旋转时，orientation 保持 undefined。
     * @param i 读取的记录下标。
     * @returns 已追踪时返回包含 `position`、可选 `orientation` 与可选 `radius` 的对象；未追踪时返回 `null`。
     */
    get(i: number) {
        index(i, this.count);
        if (!this.tracked[i]) return null;
        const q = this.orientations, o = 4 * i;
        const orientation = q[o] || q[o+1] || q[o+2] || q[o+3] ? readQ(q, o, new Quaternion()) : undefined;
        return { position: get3(this.positions, 3 * i), orientation,
            radius: Number.isNaN(this.radii[i]) ? undefined : this.radii[i] };
    }
}

const jointsPerHand = XR_JOINTS.length;
const connections = XR_HAND_CONNECTIONS.map(([a,b]) => [XR_JOINTS.indexOf(a), XR_JOINTS.indexOf(b)] as const);

/** 每手按 XR_JOINTS 排列 25 个连续关节，重复写入时清除上一帧已丢失的关节。 */
export class XRHandBuffer {
    /** 按手顺序平铺的关节缓冲区，每只手占 `XR_JOINTS.length` 个连续槽位。 */
    readonly joints: XRJointBuffer;
    /** 每只手的手性标记，初始为 `'none'`。 */
    readonly handedness: XRHandedness[];
    /**
     * 创建包含指定手数的批处理手部缓冲区，所有手性初始为 `'none'`。
     * @param count 手部记录数量，必须为非负安全整数。
     * @param options 缓冲区选项，可指定数值精度。
     */
    constructor(readonly count: number, options?: XRBufferOptions) {
        this.joints = new XRJointBuffer(size(count) * jointsPerHand, options);
        this.handedness = new Array<XRHandedness>(count).fill('none');
    }
    /**
     * 由手部采样列表构建手部缓冲区。
     * @param hands 按顺序写入的手部采样列表。
     * @param options 缓冲区选项，可指定数值精度。
     * @returns 新建并填充完毕的 `XRHandBuffer`。
     */
    static from(hands: readonly XRHandSample[], options?: XRBufferOptions) {
        const out = new XRHandBuffer(hands.length, options);
        hands.forEach((hand, i) => out.set(i, hand));
        return out;
    }
    /**
     * 写入一只手的全部关节、旋转、半径与手性；缺失的关节会被清空。
     * @param i 写入的手部记录下标。
     * @param hand 手部采样数据。
     * @returns 当前缓冲区自身，便于链式调用。
     */
    set(i: number, hand: XRHandSample): this {
        index(i, this.count);
        for (let j = 0; j < jointsPerHand; ++j) {
            const name = XR_JOINTS[j], position = hand.joints.get(name), orientation = hand.orientations.get(name);
            const k = i * jointsPerHand + j;
            this.joints.set(k, position ? { position, orientation: orientation ?? Quaternion.identity, radius: hand.radii.get(name) } : null);
            // 手工构造的快照可只有位置，仍可量骨长，但不能在回读时凭空补方向。
            if (position && !orientation) this.joints.orientations.fill(0, 4 * k, 4 * k + 4);
        }
        this.handedness[i] = hand.handedness;
        return this;
    }
    /**
     * 读取指定手部记录并重建手部采样。
     * @param i 读取的手部记录下标。
     * @returns 包含 `handedness` 以及 `joints`、`orientations`、`radii` 映射表的独立手部采样。
     */
    get(i: number): XRHandSample {
        index(i, this.count);
        const joints = new Map<XRJointName, Vector3>(), orientations = new Map<XRJointName, Quaternion>();
        const radii = new Map<XRJointName, number>();
        for (let j = 0; j < jointsPerHand; ++j) {
            const joint = this.joints.get(i * jointsPerHand + j), name = XR_JOINTS[j];
            if (!joint) continue;
            joints.set(name, joint.position);
            if (joint.orientation) orientations.set(name, joint.orientation);
            if (joint.radius !== undefined) radii.set(name, joint.radius);
        }
        return { handedness: this.handedness[i], joints, orientations, radii };
    }
}

/** 每条视线按 xyz 存储起点和方向，不改变非单位方向长度。失去追踪时 get 返回 null。 */
export class XRGazeBuffer {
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
    constructor(readonly count: number, options: XRBufferOptions = {}) {
        const Float = arrayType(this.precision = options.precision ?? 'float32');
        this.positions = new Float(3 * size(count));
        this.directions = new Float(3 * count);
        this.tracked = new Uint8Array(count);
    }
    /**
     * 由视线采样列表（允许缺失项）构建视线缓冲区。
     * @param samples 按顺序写入的视线列表，`null` 或 `undefined` 表示该槽位未追踪。
     * @param options 缓冲区选项，可指定数值精度。
     * @returns 新建并填充完毕的 `XRGazeBuffer`。
     */
    static from(samples: readonly (EyeRay | null | undefined)[], options?: XRBufferOptions) {
        const out = new XRGazeBuffer(samples.length, options);
        samples.forEach((sample, i) => out.set(i, sample));
        return out;
    }
    /**
     * 写入一条视线；传入空值时会将该槽位标记为未追踪并清零对应分量。
     * @param i 写入的记录下标。
     * @param value 视线起点与方向，`null` 或 `undefined` 表示丢失追踪。
     * @returns 当前缓冲区自身，便于链式调用。
     */
    set(i: number, value?: EyeRay | null): this {
        index(i, this.count);
        if (value) {
            checkedVector(value.position, this.precision); checkedVector(value.direction, this.precision);
            const { x, y, z } = value.direction, f = this.precision === 'float32' ? Math.fround : Number;
            if (!(f(x) || f(y) || f(z))) throw new RangeError('注视方向不能为零。');
        }
        put3(this.positions, 3 * i, value?.position);
        put3(this.directions, 3 * i, value?.direction);
        this.tracked[i] = value ? 1 : 0;
        return this;
    }
    /**
     * 读取指定视线记录。
     * @param i 读取的记录下标。
     * @returns 已追踪时返回包含 `position` 与 `direction` 的独立快照，否则返回 `null`。
     */
    get(i: number) {
        index(i, this.count);
        return this.tracked[i] ? { position: get3(this.positions, 3 * i), direction: get3(this.directions, 3 * i) } : null;
    }
}

/** 基于手部缓冲区的手势批量计算工具。 */
export class XRHandBatch {
    /**
     * 按手、XR_HAND_CONNECTIONS 的顺序写入骨长（米）。任一端缺失则该槽为 NaN，绝不跨节。
     * @param hands 提供关节位置与追踪标记的手部缓冲区。
     * @param out 可选输出数组，长度为手数乘以骨骼连接数；省略时按手部缓冲区精度新建。
     * @returns 写入骨长结果的输出数组，任一端未追踪的槽位为 `NaN`。
     */
    static computeBoneLengths(hands: XRHandBuffer, out: NumericArray = new (arrayType(hands.joints.precision))(hands.count * connections.length)): NumericArray {
        const n = hands.count * connections.length;
        same(out.length, n);
        const { positions, tracked } = hands.joints;
        const p = positions.buffer === out.buffer ? positions.slice() : positions;
        const valid = tracked.buffer === out.buffer ? tracked.slice() : tracked;
        return measureJS('xr.computeBoneLengths', n, () => {
            let k = 0;
            for (let i = 0; i < hands.count; ++i) {
                const base = i * jointsPerHand;
                for (let j = 0; j < connections.length; ++j) {
                    const a = base + connections[j][0], b = base + connections[j][1];
                    const s = 3 * a, t = 3 * b;
                    out[k++] = valid[a] && valid[b] ? Math.hypot(p[s]-p[t], p[s+1]-p[t+1], p[s+2]-p[t+2]) : NaN;
                }
            }
            return out;
        });
    }
}

// SIMD 对单位附近的 float32 做快速归一化。用户直接改写列时，极大或极小的
// 四元数走按最大分量缩放的 JS 路径，以免 float32 平方溢出或下溢。
/**
 * 校验姿态缓冲区各存储数组的长度与记录数一致。
 * @param poses 待校验的姿态缓冲区。
 */
function checkStorage(poses: XRPoseBuffer) {
    const n = poses.count;
    same(poses.positions.length, n*3); same(poses.orientations.length, n*4);
    same(poses.linearVelocities.length, n*3); same(poses.angularVelocities.length, n*3);
    same(poses.flags.length, n); same(poses.timestamps.length, n);
}
/**
 * 校验姿态缓冲区存储结构与数据有效性，并判断是否适合走 float32 SIMD 路径。
 * @param poses 待校验的姿态缓冲区。
 * @returns 所有记录位置有限、四元数有效且分量接近单位长度（适合 SIMD）时为 `true`，否则为 `false`。
 */
function validate(poses: XRPoseBuffer): boolean {
    checkStorage(poses);
    let simd = poses.precision === 'float32';
    const q = poses.orientations;
    for (let i = 0; i < poses.count; ++i) {
        check3(poses.positions, 3 * i);
        const k = i * 4, x = q[k], y = q[k+1], z = q[k+2], w = q[k+3];
        const scale = Math.max(Math.abs(x), Math.abs(y), Math.abs(z), Math.abs(w));
        if (!(scale > 0 && Number.isFinite(scale))) throw new RangeError('无效的 XR 姿态四元数。');
        if (scale < 0.25 || scale > 2) simd = false;
    }
    return simd;
}

/**
 * 用单位四元数旋转点并加上平移：v + 2 (w (q × v) + q × (q × v)) + translation，允许原地覆盖。
 * @param out 写入结果的数值数组。
 * @param j 结果第一个分量的起始下标。
 * @param stride 相邻分量之间的下标步长。
 * @param q 用于旋转的单位四元数。
 * @param x 待旋转点的 x 分量。
 * @param y 待旋转点的 y 分量。
 * @param z 待旋转点的 z 分量。
 * @param tx 平移向量的 x 分量。
 * @param ty 平移向量的 y 分量。
 * @param tz 平移向量的 z 分量。
 */
function rotate(out: NumericArray, j: number, stride: number, q: Quaternion,
    x: number, y: number, z: number, tx: number, ty: number, tz: number) {
    const a = q.x, b = q.y, c = q.z, w = q.w;
    const dx = b*z-c*y, dy = c*x-a*z, dz = a*y-b*x;
    out[j] = x + 2 * (w*dx + b*dz - c*dy) + tx;
    out[j+stride] = y + 2 * (w*dy + c*dx - a*dz) + ty;
    out[j+2*stride] = z + 2 * (w*dz + a*dy - b*dx) + tz;
}

/**
 * 执行批量刚体运算：`compose` 组合父姿态与局部姿态，`inverse` 求逆，`relative` 求相对姿态。
 * @param mode 运算类型。
 * @param a `compose` 时为父姿态，`inverse` 时为待求逆姿态，`relative` 时为参考姿态。
 * @param b `compose` 时为局部姿态，`relative` 时为待变换姿态，`inverse` 时省略。
 * @param out 接收结果的姿态缓冲区，记录数须与输入一致，可与输入相同。
 * @returns 写入结果后的 `out`。
 */
function rigid(mode: 'compose' | 'inverse' | 'relative', a: XRPoseBuffer, b: XRPoseBuffer | undefined, out: XRPoseBuffer) {
    const n = a.count, operation = `pose.${mode}`;
    same(n, out.count); checkStorage(out);
    if (b) same(n, b.count);
    const fastA = validate(a), fastB = !b || validate(b);
    const p = a.positions, q = a.orientations;
    if (!(fastA && fastB && out.precision === 'float32' && trySIMD(operation, n, `pose_${mode}`,
        b ? [p,q,b.positions,b.orientations] : [p,q], [out.positions,out.orientations], [n]))) {
        measureJS(operation, n, () => {
            const left = new Quaternion(), right = new Quaternion();
            for (let i = 0; i < n; ++i) {
                const j = 3*i, k = 4*i;
                readQ(q, k, left);
                if (mode !== 'compose') Quaternion.conjugate(left, left);
                if (b) {
                    const v = b.positions;
                    if (mode === 'compose') rotate(out.positions, j, 1, left, v[j], v[j+1], v[j+2], p[j], p[j+1], p[j+2]);
                    else rotate(out.positions, j, 1, left, v[j]-p[j], v[j+1]-p[j+1], v[j+2]-p[j+2], 0,0,0);
                    readQ(b.orientations, k, right);
                    Quaternion.multiply(left, right, left);
                    Quaternion.tryNormalize(left, left);
                } else rotate(out.positions, j, 1, left, -p[j], -p[j+1], -p[j+2], 0,0,0);
                putQ(out.orientations, k, left);
            }
        });
    }
    // 与标量 composePoses 等一致：只组合空间，不遗留复用输出中的速度或时间。
    out.timestamps.fill(NaN); out.flags.fill(0);
    out.linearVelocities.fill(0); out.angularVelocities.fill(0);
    return out;
}

/**
 * 对从下标 `j` 开始的三个连续分量做线性插值；`present` 为假时写入零。
 * @param dst 写入结果的数值数组。
 * @param a 插值起点数值数组。
 * @param b 插值终点数值数组。
 * @param j 三元组起始下标。
 * @param t 插值比例。
 * @param present 是否进行插值，默认 `true`；为 `false` 时写入零。
 */
function mix3(dst: NumericArray, a: NumericArray, b: NumericArray, j: number, t: number, present = true) {
    for (let k = j; k < j + 3; ++k) dst[k] = present ? a[k] + (b[k]-a[k])*t : 0;
}

/** 点批量运算接受的输入类型：`Vector3Buffer` 或紧密排列的数值数组。 */
type Points = Vector3Buffer | NumericArray;

/** 按记录配对的批量刚体运算。所有方法可复用输出，允许原地写回。 */
export class PoseBatch {
    /**
     * 先应用 local，再应用 parent；只组合空间信息。
     * @param parent 父坐标系姿态缓冲区。
     * @param local 局部姿态缓冲区，记录数须与 parent 一致。
     * @param out 可选输出缓冲区，默认为与 parent 同记录数和精度的新缓冲区，可传入输入以原地写回。
     * @returns 写入组合结果的输出缓冲区。
     */
    static compose(parent: XRPoseBuffer, local: XRPoseBuffer, out = new XRPoseBuffer(parent.count, parent)) {
        return rigid('compose', parent, local, out);
    }
    /**
     * 计算姿态的逆变换。
     * @param value 待求逆的姿态缓冲区。
     * @param out 可选输出缓冲区，默认为与 value 同记录数和精度的新缓冲区。
     * @returns 写入逆变换结果的输出缓冲区。
     */
    static inverse(value: XRPoseBuffer, out = new XRPoseBuffer(value.count, value)) {
        return rigid('inverse', value, undefined, out);
    }
    /**
     * 将 value 变换至 reference 的局部坐标系。
     * @param value 待变换的姿态缓冲区。
     * @param reference 作为参考坐标系的姿态缓冲区，记录数须与 value 一致。
     * @param out 可选输出缓冲区，默认为与 value 同记录数和精度的新缓冲区。
     * @returns 写入相对姿态结果的输出缓冲区。
     */
    static relative(value: XRPoseBuffer, reference: XRPoseBuffer, out = new XRPoseBuffer(value.count, value)) {
        return rigid('relative', reference, value, out);
    }
    /**
     * 最短弧球面插值，比例钳至 [0,1]；仅在两端均有速度或时间时插值对应列。
     * @param a 起始姿态缓冲区。
     * @param b 结束姿态缓冲区，记录数须与 a 一致。
     * @param t 插值比例，会被钳制到 `[0, 1]`，且必须为有限数。
     * @param out 可选输出缓冲区，默认为与 a 同记录数和精度的新缓冲区。
     * @returns 写入插值结果的输出缓冲区。
     */
    static interpolate(a: XRPoseBuffer, b: XRPoseBuffer, t: number, out = new XRPoseBuffer(a.count, a)) {
        same(a.count, b.count); same(a.count, out.count); checkStorage(out);
        t = Math.min(1, Math.max(0, finite(t)));
        validate(a); validate(b);
        return measureJS('pose.interpolate', a.count, () => {
            const left = new Quaternion(), right = new Quaternion();
            for (let i = 0; i < a.count; ++i) {
                const j = 3*i, k = 4*i, both = a.flags[i] & b.flags[i], either = a.flags[i] | b.flags[i];
                const ta = a.timestamps[i], tb = b.timestamps[i];
                if (both & LINEAR) { check3(a.linearVelocities, j); check3(b.linearVelocities, j); }
                if (both & ANGULAR) { check3(a.angularVelocities, j); check3(b.angularVelocities, j); }
                out.timestamps[i] = Number.isNaN(ta) || Number.isNaN(tb) ? NaN : finite(ta)*(1-t) + finite(tb)*t;
                mix3(out.positions, a.positions, b.positions, j, t);
                mix3(out.linearVelocities, a.linearVelocities, b.linearVelocities, j, t, !!(both & LINEAR));
                mix3(out.angularVelocities, a.angularVelocities, b.angularVelocities, j, t, !!(both & ANGULAR));
                Quaternion.slerp(readQ(a.orientations, k, left), readQ(b.orientations, k, right), t, left);
                Quaternion.tryNormalize(left, left);
                putQ(out.orientations, k, left);
                out.flags[i] = (both & (LINEAR | ANGULAR)) | (either & EMULATED) | HAS_EMULATION;
            }
            return out;
        });
    }
    /**
     * 同一时钟的目标毫秒时间，可反向预测。世界系角速度的增量左乘当前姿态。
     * @param value 待预测的姿态缓冲区。
     * @param targetTimestamp 目标时间戳（毫秒），每项时间差须在 `maxDeltaMs` 窗口内。
     * @param maxDeltaMs 允许的最大时间差绝对值（毫秒），默认 `Infinity`。
     * @param out 可选输出缓冲区，默认为与 value 同记录数和精度的新缓冲区。
     * @returns 时间戳统一更新为目标时间的预测姿态缓冲区。
     */
    static predict(value: XRPoseBuffer, targetTimestamp: number, maxDeltaMs = Infinity, out = new XRPoseBuffer(value.count, value)) {
        same(value.count, out.count); checkStorage(out); finite(targetTimestamp); validate(value);
        if (!(maxDeltaMs >= 0)) throw new RangeError('无效的预测窗口。');
        const v = value.linearVelocities, w = value.angularVelocities;
        // 先检查整批时间，避免原地写入时遇到过期样本只更新前半批。
        for (let i = 0; i < value.count; ++i) {
            const ms = targetTimestamp - value.timestamps[i];
            if (!Number.isFinite(ms) || Math.abs(ms) > maxDeltaMs) throw new RangeError('预测需要窗口内的有效时间戳。');
            if (value.flags[i] & LINEAR) check3(v, 3*i);
            if (value.flags[i] & ANGULAR) check3(w, 3*i);
        }
        return measureJS('pose.predict', value.count, () => {
            const q = new Quaternion(), dq = new Quaternion();
            for (let i = 0; i < value.count; ++i) {
                const j = 3*i, k = 4*i, dt = (targetTimestamp - value.timestamps[i]) / 1000;
                for (let s = j; s < j+3; ++s) out.positions[s] = value.positions[s] + (value.flags[i] & LINEAR ? v[s]*dt : 0);
                readQ(value.orientations, k, q);
                if (value.flags[i] & ANGULAR) {
                    const speed = Math.hypot(w[j], w[j+1], w[j+2]), angle = speed*dt;
                    if (angle && Number.isFinite(angle)) {
                        const sin = Math.sin(angle/2);
                        dq.x = w[j]/speed*sin; dq.y = w[j+1]/speed*sin; dq.z = w[j+2]/speed*sin; dq.w = Math.cos(angle/2);
                        Quaternion.multiply(dq, q, q);
                        Quaternion.tryNormalize(q, q);
                    }
                }
                putQ(out.orientations, k, q);
            }
            if (out !== value) {
                out.flags.set(value.flags); out.angularVelocities.set(w); out.linearVelocities.set(v);
            }
            out.timestamps.fill(targetTimestamp);
            return out;
        });
    }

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
    /**
     * `transformPoints` 的重载实现：统一处理 `Vector3Buffer` 与数值数组输入并写回输出。
     * @param poses 姿态缓冲区；记录数为 1 时广播到所有点，否则须与点数一致。
     * @param points 待变换点，支持 `Vector3Buffer`、带步长视图或紧密排列的 xyz 数组。
     * @param out 可选输出点集或数值数组；省略时按输入类型与精度自动分配。
     * @returns 写入变换结果后的输出对象或数组。
     */
    static transformPoints(poses: XRPoseBuffer, points: Points, out?: Points): Points {
        const src = points instanceof Vector3Buffer ? points : new Vector3Buffer(points);
        const n = src.count, precision = src.data instanceof Float64Array ? 'float64' : 'float32';
        if (poses.count !== 1) same(poses.count, n);
        out ??= points instanceof Vector3Buffer ? new Vector3Buffer(n, { precision }) : new (arrayType(precision))(3*n);
        const dst = out instanceof Vector3Buffer ? out : new Vector3Buffer(out);
        same(dst.count, n);
        if (src.data.length < src.offset + span(src) || dst.data.length < dst.offset + span(dst)) {
            throw new RangeError('点缓冲区已分离或长度不足。');
        }
        const p = poses.positions, q = poses.orientations;
        if (validate(poses) && src.data instanceof Float32Array && dst.data instanceof Float32Array &&
            src.stride === 3 && dst.stride === 3 && trySIMD('pose.transformPoints', n, 'pose_transformPoints',
                [p, q, src.data.subarray(src.offset, src.offset + n*3)],
                [dst.data.subarray(dst.offset, dst.offset + n*3)], [n, poses.count === 1 ? 0 : 1])) return out;
        const input = safeSource(src, dst), d = input.componentStride;
        const pos = dst.data.buffer === p.buffer ? p.slice() : p;
        const rot = dst.data.buffer === q.buffer ? q.slice() : q;
        measureJS('pose.transformPoints', n, () => {
            const orientation = new Quaternion();
            for (let i = 0; i < n; ++i) {
                const s = input.offset + i*input.stride, k = poses.count === 1 ? 0 : i, j = 3*k;
                if (!i || k) readQ(rot, 4*k, orientation);
                rotate(dst.data, dst.offset + i*dst.stride, dst.componentStride, orientation,
                    input.data[s], input.data[s+d], input.data[s+2*d], pos[j], pos[j+1], pos[j+2]);
            }
        });
        return out;
    }
}
