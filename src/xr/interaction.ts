import { BoundingBox } from '../bounding-box.js';
import BoundingFrustum from '../bounding-frustum.js';
import { BoundingSphere } from '../bounding-sphere.js';
import { Sweep, type ConvexShape } from '../convex.js';
import { Plane } from '../plane.js';
import { Quaternion } from '../quaternion.js';
import Ray, { type RayTarget } from '../ray.js';
import { Vector3 } from '../vector3.js';
import { poseFromXR, type XRNativeTransformLike, type XRQuaternionLike, type XRRigidPoseLike,
    type XRTrackedPoseLike, type XRVectorLike } from './tracking.js';

/** WebXR 标准顺序；拇指没有中节指骨。所有坐标须在同一个参考空间中，单位为米。 */
export const XR_JOINTS = [
    'wrist',
    'thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip',
    'index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip',
    'middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip',
    'ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip',
    'pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip'
] as const;
/** WebXR 标准手部关节名称。 */
export type XRJointName = typeof XR_JOINTS[number];
/** 手部归属：左手、右手或未区分左右。 */
export type XRHandedness = 'left' | 'right' | 'none';
/** WebXR 关节名采用的五指前缀，按拇指至小指排列。 */
const FINGERS = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'] as const;
/** 按拇指至小指顺序排列的五指名称前缀，供调用方按 `XRFinger` 遍历。 */
export { FINGERS as XR_FINGERS };
/** 单根手指的名称，取值为 WebXR 关节名使用的五种前缀之一。 */
export type XRFinger = typeof FINGERS[number];

/**
 * 关节姿态可直接使用 `getJointPose` 的结果，也可传入脱离浏览器的刚体姿态。
 * 姿态可以携带可选的关节半径。
 */
export type XRJointPoseLike = (XRTrackedPoseLike | XRRigidPoseLike | XRNativeTransformLike) & {
    /** 关节半径（米）；`null` 或 `undefined` 表示未提供，常见于部分 WebXR 姿态。 */
    readonly radius?: number | null | undefined;
};
/** 按标准关节名查询值的通用只读接口，结果类型为 `T`。 */
export type JointLookup<T> = {
    /**
     * 按标准关节名获取对应值。
     * @param name 要查询的标准手部关节名。
     * @returns 与关节名对应的值；不存在时返回 `undefined`。
     */
    get(name: XRJointName): T | undefined;
};
/** 一帧关节姿态集合：既可按 `get` 方法查询，也可按关节名直接索引；空值表示该关节缺失或未追踪。 */
export type XRJointPoses = JointLookup<XRJointPoseLike | null> |
    Readonly<Partial<Record<XRJointName, XRJointPoseLike | null>>>;
/** 可迭代的 WebXR 手部对象，迭代项为“标准关节名—运行时关节对象”二元组；运行时关节对象类型为 `Space`。 */
export type XRHandLike<Space = unknown> = Iterable<readonly [string, Space]>;
/** 某一帧手部关节数据的离线快照，所有坐标位于同一参考空间，位置和半径单位为米。 */
export interface XRHandSample {
    /** 手部归属：左手、右手或未区分左右。 */
    readonly handedness: XRHandedness;
    /** 已追踪关节在参考空间中的位置，按标准关节名索引。 */
    readonly joints: ReadonlyMap<XRJointName, Vector3>;
    /** 已追踪关节在参考空间中的朝向，按标准关节名索引。 */
    readonly orientations: ReadonlyMap<XRJointName, Quaternion>;
    /** 已追踪关节的有效半径（米），按标准关节名索引；无效或缺失的半径不写入。 */
    readonly radii: ReadonlyMap<XRJointName, number>;
}
/** 两个手部关节之间的直线距离。 */
export interface XRJointDistance {
    /** 骨段起点关节名。 */
    readonly a: XRJointName;
    /** 骨段终点关节名。 */
    readonly b: XRJointName;
    /** 两关节中心之间的距离（米）。 */
    readonly distance: number;
}
/** 同时给出端点位置与可选端点半径的手部骨段。 */
export interface XRHandSegment extends XRJointDistance {
    /** 起点关节的位置，直接引用手部快照中的向量。 */
    readonly start: Vector3;
    /** 终点关节的位置，直接引用手部快照中的向量。 */
    readonly end: Vector3;
    /** 起点关节半径（米）；缺失时为 `undefined`。 */
    readonly radiusA?: number;
    /** 终点关节半径（米）；缺失时为 `undefined`。 */
    readonly radiusB?: number;
}

/** 各手指按标准顺序排列的关节名链，从掌骨延伸至指尖。 */
const CHAINS = new Map(FINGERS.map(finger => [finger, XR_JOINTS.filter(name => name.startsWith(`${finger}-`))]));

/** 各掌骨连接腕关节，再沿每根手指连接至指尖；共 24 条有向骨段。 */
export const XR_HAND_CONNECTIONS: readonly (readonly [XRJointName, XRJointName])[] = FINGERS.flatMap(finger =>
    CHAINS.get(finger)!.map((joint, i, chain) => [i === 0 ? 'wrist' : chain[i - 1], joint] as const));

/**
 * 按标准名称复制快照。`null` 和缺失的关节保留为空缺；无效半径略过，无效刚体姿态抛错。
 * 半径优先取 `radiusByName`，否则读取姿态自带的 `radius`。
 * @param hand 按标准关节名提供姿态的查询表或部分记录。
 * @param handedness 手部归属，默认 `'none'`。
 * @param radiusByName 可选的关节半径查询表（米），优先于姿态自带半径。
 * @returns 仅包含有效关节的离线手部快照，缺失关节不写入结果。
 */
export function sampleXRHand(hand: XRJointPoses, handedness: XRHandedness = 'none',
    radiusByName?: JointLookup<number>): XRHandSample {
    const joints = new Map<XRJointName, Vector3>(), orientations = new Map<XRJointName, Quaternion>();
    const radii = new Map<XRJointName, number>();
    for (const name of XR_JOINTS) {
        const joint = 'get' in hand ? hand.get(name) : hand[name];
        if (!joint) continue;
        const pose = poseFromXR(joint);
        joints.set(name, pose.position);
        orientations.set(name, pose.orientation);
        const radius = radiusByName?.get(name) ?? joint.radius;
        if (radius != null && Number.isFinite(radius) && radius >= 0) radii.set(name, radius);
    }
    return { handedness, joints, orientations, radii };
}

/**
 * 读取可迭代的 XRHand 和当前帧。半径来自关节姿态，而非关节空间；不持有帧引用。
 * @param hand 可迭代的手部对象，每项为关节名与运行时关节对象。
 * @param frame 提供 `getJointPose` 的帧对象；方法缺失时结果不含任何关节。
 * @param baseSpace 用于解释关节姿态的基准空间。
 * @param handedness 手部归属，默认 `'none'`。
 * @returns 当前帧的手部关节快照；未获得有效姿态的关节保持缺失。
 */
export function readXRHand<Space, Base>(hand: XRHandLike<Space>,
    frame: {
        /**
         * 读取指定关节相对于基准空间的姿态。
         * @param joint 待查询的运行时关节对象。
         * @param baseSpace 用于表达姿态的基准空间。
         * @returns 关节姿态；该帧未提供或未追踪时返回 `null` 或 `undefined`。
         */
        getJointPose?(joint: Space, baseSpace: Base): XRJointPoseLike | null | undefined;
    }, baseSpace: Base,
    handedness: XRHandedness = 'none'): XRHandSample {
    const poses = new Map<string, XRJointPoseLike | null>();
    if (frame.getJointPose) {
        for (const [name, joint] of hand) poses.set(name, frame.getJointPose(joint, baseSpace) ?? null);
    }
    return sampleXRHand(poses, handedness);
}

/**
 * 按标准顺序列出本帧已追踪的关节。
 * @param hand 手部关节快照。
 * @returns 已追踪关节名组成的新数组，顺序与 `XR_JOINTS` 一致。
 */
export function trackedXRJoints(hand: XRHandSample): XRJointName[] { return XR_JOINTS.filter(name => hand.joints.has(name)); }
/**
 * 按标准顺序列出本帧缺失的关节。
 * @param hand 手部关节快照。
 * @returns 缺失关节名组成的新数组，顺序与 `XR_JOINTS` 一致。
 */
export function untrackedXRJoints(hand: XRHandSample): XRJointName[] { return XR_JOINTS.filter(name => !hand.joints.has(name)); }

/**
 * 只输出两端都有追踪的骨段，端点引用对应快照中的坐标。
 * @param hand 手部关节快照。
 * @returns 可测骨段列表，顺序同 `XR_HAND_CONNECTIONS`；`start`、`end` 为快照内向量的引用，端点半径可能为 `undefined`。
 */
export function xrHandSegments(hand: XRHandSample): XRHandSegment[] {
    const segments: XRHandSegment[] = [];
    for (const [a, b] of XR_HAND_CONNECTIONS) {
        const start = hand.joints.get(a), end = hand.joints.get(b);
        if (start && end) segments.push({ a, b, start, end, distance: Vector3.distance(start, end),
            radiusA: hand.radii.get(a), radiusB: hand.radii.get(b) });
    }
    return segments;
}

/**
 * 返回本帧可测的逐段骨长（米）；不跨越丢失关节。
 * @param hand 手部关节快照。
 * @returns 仅含端点名和距离的骨段列表，顺序同 `XR_HAND_CONNECTIONS`。
 */
export function boneLengths(hand: XRHandSample): XRJointDistance[] {
    return xrHandSegments(hand).map(({ a, b, distance }) => ({ a, b, distance }));
}

/**
 * 掌心估计为手腕与四指近节根部中心的中点；沿手腕到指根方向发射，至少需要两个指根。
 * @param hand 手部关节快照。
 * @returns 从手腕与掌心估计的中点出发、指向掌心方向的射线；缺少手腕、可用指根不足两个或方向退化时返回 `null`。
 */
export function palmRay(hand: XRHandSample): Ray | null {
    const wrist = hand.joints.get('wrist');
    if (!wrist) return null;
    const center = new Vector3();
    let count = 0;
    for (const finger of FINGERS) {
        if (finger === 'thumb') continue;
        const joint = hand.joints.get(`${finger}-phalanx-proximal`);
        if (!joint) continue;
        Vector3.add(center, joint, center);
        count++;
    }
    if (count < 2) return null;
    Vector3.multiply(center, 1 / count, center);
    const direction = Vector3.subtract(center, wrist);
    if (!Vector3.tryNormalize(direction, direction, 1e-8)) return null;
    return new Ray(Vector3.lerp(wrist, center, 0.5), direction);
}

/** `pinch` 的进入阈值与释放迟滞设置，距离单位均为米。 */
export interface PinchOptions {
    /** 进入夹捏的两指尖中心距离（米），默认 0.025。 */
    readonly threshold?: number;
    /** 已夹捏时释放阈值增加的距离（米），默认 0.006。 */
    readonly hysteresis?: number;
}
/** 一次夹捏判定的结果。 */
export interface PinchResult {
    /** 当前是否处于夹捏状态；已激活时使用更宽的释放距离。 */
    readonly active: boolean;
    /** 两指尖中心的中点，位于输入快照的参考空间。 */
    readonly point: Vector3;
    /** 两指尖中心之间的当前距离（米）。 */
    readonly distance: number;
    /** 指尖中心间距除以进入阈值；1 表示刚好触发。 */
    readonly normalized: number;
}

/**
 * 默认拇指与食指夹捏；只依赖两指尖，返回夹捏中点、距离和带迟滞的状态。
 * @param hand 手部关节快照。
 * @param finger 与拇指配合的非拇指手指，默认 `'index-finger'`。
 * @param wasActive 上一次判定是否已处于夹捏状态，用于释放迟滞，默认 `false`。
 * @param options 阈值和迟滞设置，缺省阈值 0.025 米、迟滞 0.006 米。
 * @returns 夹捏结果；任一侧指尖缺失时返回 `null`，手指名或阈值配置无效时抛出 `RangeError`。
 */
export function pinch(hand: XRHandSample, finger: Exclude<XRFinger, 'thumb'> = 'index-finger',
    wasActive = false, options: PinchOptions = {}): PinchResult | null {
    const threshold = options.threshold ?? 0.025, hysteresis = options.hysteresis ?? 0.006;
    if (!(threshold > 0) || !(hysteresis >= 0) || !Number.isFinite(threshold + hysteresis) || FINGERS.indexOf(finger) < 1) {
        throw new RangeError('夹捏需要不同的手指、有限正阈值和非负迟滞距离。');
    }
    const tip = hand.joints.get(`${finger}-tip`), thumb = hand.joints.get('thumb-tip');
    if (!tip || !thumb) return null;
    const distance = Vector3.distance(thumb, tip);
    return { active: distance <= threshold + (wasActive ? hysteresis : 0), point: Vector3.lerp(thumb, tip, 0.5),
        distance, normalized: distance / threshold };
}

/**
 * 校验手势阈值是否位于闭区间 `[0, 1]`。
 * @param value 待校验的手势阈值。
 */
function checkFraction(value: number) {
    if (!(value >= 0 && value <= 1)) throw new RangeError('手势阈值必须在 [0, 1] 内。');
}

/**
 * 从掌骨至指尖累加相邻骨段的弯折角；伸直为 0，总弯折达 π 为 1。缺失或退化骨段返回 null。
 * @param hand 手部关节快照。
 * @param finger 待计算弯曲度的手指名称。
 * @returns 归一化弯曲度，范围为 `[0, 1]`；关节缺失或骨段退化时返回 `null`，手指名无效时抛出 `RangeError`。
 */
export function fingerCurl(hand: XRHandSample, finger: XRFinger): number | null {
    let previous: Vector3 | undefined, lastDirection: Vector3 | undefined, bend = 0;
    const chain = CHAINS.get(finger);
    if (!chain) throw new RangeError('无效的手指名称。');
    for (const name of chain) {
        const joint = hand.joints.get(name);
        if (!joint) return null;
        if (previous) {
            const direction = Vector3.subtract(joint, previous);
            if (Vector3.isZero(direction, 1e-8)) return null;
            if (lastDirection) bend += Vector3.angle(lastDirection, direction);
            lastDirection = direction;
        }
        previous = joint;
    }
    return Math.min(1, bend / Math.PI);
}

/**
 * 四指平均弯曲度判别抓握，不依赖拇指。至少两根完整手指；置信度为可测四指占比。
 * @param hand 手部关节快照。
 * @param threshold 抓握所需的平均弯曲度阈值，默认 0.55，范围为 `[0, 1]`。
 * @returns 抓握判定结果；完整可测的非拇指手指少于两根时返回 `null`。
 */
export function grab(hand: XRHandSample, threshold = 0.55): {
    /** 平均弯曲度是否达到抓握阈值。 */
    readonly active: boolean;
    /** 可测非拇指手指的平均弯曲度，范围为 `[0, 1]`。 */
    readonly strength: number;
    /** 可测非拇指手指占四根非拇指手指的比例，范围为 `[0, 1]`。 */
    readonly confidence: number;
} | null {
    checkFraction(threshold);
    let sum = 0, count = 0;
    for (const finger of FINGERS) {
        if (finger === 'thumb') continue;
        const curl = fingerCurl(hand, finger);
        if (curl !== null) { sum += curl; count++; }
    }
    if (count < 2) return null;
    const strength = sum / count;
    return { active: strength >= threshold, strength, confidence: count / 4 };
}

/**
 * 伸直度为 1 减去弯曲度；不将追踪不完整的手指判定为伸直。
 * @param hand 手部关节快照。
 * @param threshold 判定为伸直所需的最小伸直度，默认 0.75，范围为 `[0, 1]`。
 * @returns 按 `XR_FINGERS` 标准顺序排列的伸直手指名称；没有符合条件的手指时返回空数组。
 */
export function extendedFingers(hand: XRHandSample, threshold = 0.75): XRFinger[] {
    checkFraction(threshold);
    return FINGERS.filter(finger => {
        const curl = fingerCurl(hand, finger);
        return curl !== null && 1 - curl >= threshold;
    });
}

/**
 * 从指尖沿末节方向发射单位射线，支持拇指及其余四指；重合或缺失时不猜测方向。
 * @param hand 手部关节快照。
 * @param finger 用于指向的手指，默认 `'index-finger'`。
 * @returns 从指尖出发、方向由末节关节指向指尖的单位射线；指尖或末节缺失、方向退化时返回 `null`。
 */
export function pointingRay(hand: XRHandSample, finger: XRFinger = 'index-finger'): Ray | null {
    const tip = hand.joints.get(`${finger}-tip`), distal = hand.joints.get(`${finger}-phalanx-distal`);
    if (!tip || !distal) return null;
    const direction = Vector3.subtract(tip, distal);
    if (!Vector3.tryNormalize(direction, direction, 1e-8)) return null;
    return new Ray(new Vector3(tip.x, tip.y, tip.z), direction);
}

/**
 * 结构兼容主库 `Ray` 的眼动射线描述。方向允许非单位向量，位置与其他追踪数据处于同一参考空间。
 */
export interface EyeRay {
    /** 视线原点，通常为单眼姿态的位置。 */
    readonly position: XRVectorLike;
    /** 视线方向向量，可为非单位向量；计算时会单位化。 */
    readonly direction: XRVectorLike;
}
/** 双目视线会聚的几何结果，所有距离单位为米。 */
export interface GazeConvergence {
    /** 两条视线上最近点对的中点，位于输入参考空间。 */
    readonly point: Vector3;
    /** 两条视线的最近距离（米），可用于剔除异面误差过大的观测。 */
    readonly distance: number;
    /** 双眼中点到会聚点的距离（米）。 */
    readonly fixationDistance: number;
    /** 左眼沿单位视线方向到左眼最近点的参数距离（米）。 */
    readonly leftDistance: number;
    /** 右眼沿单位视线方向到右眼最近点的参数距离（米）。 */
    readonly rightDistance: number;
}

/**
 * 将 XR 向量转换为 `Vector3`，并校验三个分量均为有限数。
 * @param value 含 `x`、`y`、`z` 分量的 XR 向量。
 * @returns 包含相同分量的新 `Vector3`；任一分量非有限时抛出 `RangeError`。
 */
function position(value: XRVectorLike): Vector3 {
    if (![value.x, value.y, value.z].every(Number.isFinite)) throw new RangeError('注视位置必须为有限数。');
    return new Vector3(value.x, value.y, value.z);
}

/**
 * 将 XR 向量转换为单位 `Vector3`。
 * @param value 含 `x`、`y`、`z` 分量的 XR 向量。
 * @returns 单位化后的新 `Vector3`；向量分量非有限或向量为零时抛出 `RangeError`。
 */
function unit(value: XRVectorLike): Vector3 {
    const v = new Vector3(value.x, value.y, value.z);
    if (!Vector3.tryNormalize(v, v)) throw new RangeError('方向必须为有限非零向量。');
    return v;
}

/**
 * 将局部方向旋转到参考空间并单位化。右手系默认局部 -Z 为前向，+Y 朝上。
 * @param orientation 局部坐标系相对参考空间的朝向四元数。
 * @param localDirection 局部空间中的方向向量，默认 `Vector3.forward`（前向 -Z）；无需预先单位化。
 * @returns 旋转到参考空间的单位方向向量；四元数或方向无效时抛出 `RangeError`。
 */
export function localPointingDirection(orientation: XRQuaternionLike, localDirection: XRVectorLike = Vector3.forward): Vector3 {
    const q = new Quaternion(orientation.x, orientation.y, orientation.z, orientation.w);
    if (!Quaternion.tryNormalize(q, q)) throw new RangeError('无效的指向四元数。');
    return Vector3.transform(unit(localDirection), q);
}

/**
 * 从单眼注视姿态生成射线；普通相机姿态只能给出视轴，不等同于追踪到的眼球转动。
 * @param pose 单眼姿态，可为追踪姿态、刚体姿态或原生 WebXR 变换。
 * @returns 以姿态位置为原点、朝向为姿态局部前向的单位方向射线。
 */
export function eyeRay(pose: XRRigidPoseLike | XRTrackedPoseLike | XRNativeTransformLike): Ray {
    const { position, orientation } = poseFromXR(pose);
    return new Ray(position, Vector3.transform(Vector3.forward, orientation));
}

/**
 * 左右眼姿态或视线原点之间的瞳间距（米）。
 * @param left 左眼信息，其 `position` 为左眼视线原点坐标。
 * @param right 右眼信息，其 `position` 为右眼视线原点坐标。
 * @returns 两个视线原点之间的欧氏距离（米）；坐标分量非有限时抛出 `RangeError`。
 */
export function interpupillaryDistance(
    left: {
        /** 左眼视线原点的坐标。 */
        readonly position: XRVectorLike;
    },
    right: {
        /** 右眼视线原点的坐标。 */
        readonly position: XRVectorLike;
    }): number {
    return Vector3.distance(position(left.position), position(right.position));
}

/**
 * 两个方向的无符号夹角，范围为 `[0, π]` 弧度。
 * @param a 第一个方向向量，可为任意非零有限向量。
 * @param b 第二个方向向量，可为任意非零有限向量。
 * @returns 两个单位化方向之间的夹角（弧度）；任一方向非有限或为零时抛出 `RangeError`。
 */
export function angularSeparation(a: XRVectorLike, b: XRVectorLike): number {
    return Vector3.angle(unit(a), unit(b));
}

/**
 * 左右眼分别相对于参考系 -Z 的水平角（向右为正）和仰角（向上为正），及两眼夹角；单位均为弧度。
 * @param left 左眼视线，仅使用其 `direction`。
 * @param right 右眼视线，仅使用其 `direction`。
 * @returns 包含 `left`、`right` 与 `separation` 的对象：`left`、`right` 各含水平角 `yaw` 与仰角 `pitch`（弧度），`separation` 为两眼单位视线的无符号夹角（弧度）。
 */
export function gazeAngles(left: EyeRay, right: EyeRay) {
    /**
     * 将单位方向分解为相对于参考系 -Z 的水平角与仰角。
     * @param d 已单位化的参考空间方向向量。
     * @returns 含水平角 `yaw`（向右为正）与仰角 `pitch`（向上为正）的对象，单位为弧度。
     */
    function angles(d: Vector3) {
        const horizontal = Math.hypot(d.x, d.z);
        return {
            /** 绕 Y 轴的水平角，向右为正，单位为弧度。 */
            yaw: horizontal === 0 ? 0 : Math.atan2(d.x, -d.z),
            /** 相对 XZ 平面的仰角，向上为正，单位为弧度。 */
            pitch: Math.atan2(d.y, horizontal)
        };
    }
    const a = unit(left.direction), b = unit(right.direction);
    return {
        /** 左眼的水平角和仰角（弧度）。 */
        left: angles(a),
        /** 右眼的水平角和仰角（弧度）。 */
        right: angles(b),
        /** 左右眼视线的无符号夹角（弧度）。 */
        separation: Vector3.angle(a, b)
    };
}

/**
 * 双目会聚取两条视线上最近点的中点。近乎平行、交点在任一眼后方或原点处时返回 null。
 * @param left 左眼视线，使用 `position` 与 `direction`。
 * @param right 右眼视线，使用 `position` 与 `direction`。
 * @returns 会聚几何结果；视线近乎平行、最近点参数不为正或结果非有限时返回 `null`，输入无效时抛出 `RangeError`。
 */
export function gazeConvergence(left: EyeRay, right: EyeRay): GazeConvergence | null {
    const p = position(left.position), q = position(right.position), a = unit(left.direction), b = unit(right.direction);
    const n = Vector3.cross(a, b), denominator = Vector3.dot(n, n);
    if (denominator <= 1e-12) return null;
    const offset = Vector3.subtract(q, p);
    const s = Vector3.dot(Vector3.cross(offset, b), n) / denominator;
    const t = Vector3.dot(Vector3.cross(offset, a), n) / denominator;
    if (!(s > 0 && t > 0) || !Number.isFinite(s + t)) return null;
    const A = Vector3.add(p, Vector3.multiply(a, s)), B = Vector3.add(q, Vector3.multiply(b, t));
    const point = Vector3.lerp(A, B, 0.5);
    return { point, distance: Vector3.distance(A, B), fixationDistance: Vector3.distance(Vector3.lerp(p, q, 0.5), point),
        leftDistance: s, rightDistance: t };
}

/**
 * 沿视线拾取平面或凸体，返回首次命中点与距离（米）。一般凸体使用点对凸体的保守推进。
 * @param gaze 注视射线，包含位置与方向。
 * @param target 被拾取的平面、包围盒、包围球、包围视锥或凸体。
 * @param maxDistance 有效命中距离的上限（米），默认 `100`，必须为有限非负数。
 * @returns 命中结果：`point` 为参考空间中的命中点，`distance` 为沿单位视线方向的距离（米）；未命中时返回 `null`。
 */
export function gazeIntersection(gaze: EyeRay, target: RayTarget | ConvexShape, maxDistance = 100): {
    /** 参考空间中的命中点。 */
    point: Vector3;
    /** 从视线原点到命中点的距离（米）。 */
    distance: number;
} | null {
    if (!Number.isFinite(maxDistance) || maxDistance < 0) throw new RangeError('注视范围必须是有限非负距离。');
    const ray = new Ray(position(gaze.position), unit(gaze.direction));
    const distance = target instanceof Plane || target instanceof BoundingBox || target instanceof BoundingSphere || target instanceof BoundingFrustum
        ? ray.intersects(target)
        : Sweep.convex(() => ray.position, target, ray.direction, Vector3.zero, maxDistance)?.time ?? null;
    if (distance === null || !(distance >= 0 && distance <= maxDistance)) return null;
    return { distance, point: ray.at(distance) };
}

/** 手部与眼动交互的静态入口。 */
export class XRInteraction {
    /** WebXR 标准手部关节名列表，按标准顺序排列。 */
    static readonly jointNames = XR_JOINTS;
    /** 手腕到各指指尖的 24 条有向骨段连接。 */
    static readonly connections = XR_HAND_CONNECTIONS;
    /** 将关节姿态查询表复制为离线手部快照，对应 `sampleXRHand`。 */
    static readonly sampleHand = sampleXRHand;
    /** 从可迭代手部及帧读取当前帧快照，对应 `readXRHand`。 */
    static readonly readHand = readXRHand;
    /** 提取两端均已追踪的手部骨段，对应 `xrHandSegments`。 */
    static readonly segments = xrHandSegments;
    /** 返回可测骨段的长度列表，对应 `boneLengths`。 */
    static readonly boneLengths = boneLengths;
    /** 根据手腕与指根估计掌心射线，对应 `palmRay`。 */
    static readonly palmRay = palmRay;
    /** 计算带迟滞的拇指与手指夹捏状态，对应 `pinch`。 */
    static readonly pinch = pinch;
    /** 计算单根手指的归一化弯曲度，对应 `fingerCurl`。 */
    static readonly fingerCurl = fingerCurl;
    /** 根据四指平均弯曲度判定抓握，对应 `grab`。 */
    static readonly grab = grab;
    /** 列出达到伸直阈值的手指，对应 `extendedFingers`。 */
    static readonly extendedFingers = extendedFingers;
    /** 生成沿单指末节方向的单位指向射线，对应 `pointingRay`。 */
    static readonly pointingRay = pointingRay;
    /** 根据单眼姿态生成注视射线，对应 `eyeRay`。 */
    static readonly eyeRay = eyeRay;
    /** 计算左右眼原点之间的瞳间距，对应 `interpupillaryDistance`。 */
    static readonly interpupillaryDistance = interpupillaryDistance;
    /** 计算双眼各自的水平角、仰角及夹角，对应 `gazeAngles`。 */
    static readonly gazeAngles = gazeAngles;
    /** 根据双目视线求最近点中点及会聚距离，对应 `gazeConvergence`。 */
    static readonly gazeConvergence = gazeConvergence;
    /** 沿注视射线拾取平面或凸体并返回命中结果，对应 `gazeIntersection`。 */
    static readonly gazeIntersection = gazeIntersection;
}
