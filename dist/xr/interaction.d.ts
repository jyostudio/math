import { type ConvexShape } from '../convex.js';
import { Quaternion } from '../quaternion.js';
import Ray, { type RayTarget } from '../ray.js';
import { Vector3 } from '../vector3.js';
import { type XRNativeTransformLike, type XRQuaternionLike, type XRRigidPoseLike, type XRTrackedPoseLike, type XRVectorLike } from './tracking.js';
/** WebXR 标准顺序；拇指没有中节指骨。所有坐标须在同一个参考空间中，单位为米。 */
export declare const XR_JOINTS: readonly ["wrist", "thumb-metacarpal", "thumb-phalanx-proximal", "thumb-phalanx-distal", "thumb-tip", "index-finger-metacarpal", "index-finger-phalanx-proximal", "index-finger-phalanx-intermediate", "index-finger-phalanx-distal", "index-finger-tip", "middle-finger-metacarpal", "middle-finger-phalanx-proximal", "middle-finger-phalanx-intermediate", "middle-finger-phalanx-distal", "middle-finger-tip", "ring-finger-metacarpal", "ring-finger-phalanx-proximal", "ring-finger-phalanx-intermediate", "ring-finger-phalanx-distal", "ring-finger-tip", "pinky-finger-metacarpal", "pinky-finger-phalanx-proximal", "pinky-finger-phalanx-intermediate", "pinky-finger-phalanx-distal", "pinky-finger-tip"];
/** WebXR 标准手部关节名称。 */
export type XRJointName = typeof XR_JOINTS[number];
/** 手部归属：左手、右手或未区分左右。 */
export type XRHandedness = 'left' | 'right' | 'none';
/** WebXR 关节名采用的五指前缀，按拇指至小指排列。 */
declare const FINGERS: readonly ["thumb", "index-finger", "middle-finger", "ring-finger", "pinky-finger"];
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
export type XRJointPoses = JointLookup<XRJointPoseLike | null> | Readonly<Partial<Record<XRJointName, XRJointPoseLike | null>>>;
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
/** 各掌骨连接腕关节，再沿每根手指连接至指尖；共 24 条有向骨段。 */
export declare const XR_HAND_CONNECTIONS: readonly (readonly [XRJointName, XRJointName])[];
/**
 * 按标准名称复制快照。`null` 和缺失的关节保留为空缺；无效半径略过，无效刚体姿态抛错。
 * 半径优先取 `radiusByName`，否则读取姿态自带的 `radius`。
 * @param hand 按标准关节名提供姿态的查询表或部分记录。
 * @param handedness 手部归属，默认 `'none'`。
 * @param radiusByName 可选的关节半径查询表（米），优先于姿态自带半径。
 * @returns 仅包含有效关节的离线手部快照，缺失关节不写入结果。
 */
export declare function sampleXRHand(hand: XRJointPoses, handedness?: XRHandedness, radiusByName?: JointLookup<number>): XRHandSample;
/**
 * 读取可迭代的 XRHand 和当前帧。半径来自关节姿态，而非关节空间；不持有帧引用。
 * @param hand 可迭代的手部对象，每项为关节名与运行时关节对象。
 * @param frame 提供 `getJointPose` 的帧对象；方法缺失时结果不含任何关节。
 * @param baseSpace 用于解释关节姿态的基准空间。
 * @param handedness 手部归属，默认 `'none'`。
 * @returns 当前帧的手部关节快照；未获得有效姿态的关节保持缺失。
 */
export declare function readXRHand<Space, Base>(hand: XRHandLike<Space>, frame: {
    /**
     * 读取指定关节相对于基准空间的姿态。
     * @param joint 待查询的运行时关节对象。
     * @param baseSpace 用于表达姿态的基准空间。
     * @returns 关节姿态；该帧未提供或未追踪时返回 `null` 或 `undefined`。
     */
    getJointPose?(joint: Space, baseSpace: Base): XRJointPoseLike | null | undefined;
}, baseSpace: Base, handedness?: XRHandedness): XRHandSample;
/**
 * 按标准顺序列出本帧已追踪的关节。
 * @param hand 手部关节快照。
 * @returns 已追踪关节名组成的新数组，顺序与 `XR_JOINTS` 一致。
 */
export declare function trackedXRJoints(hand: XRHandSample): XRJointName[];
/**
 * 按标准顺序列出本帧缺失的关节。
 * @param hand 手部关节快照。
 * @returns 缺失关节名组成的新数组，顺序与 `XR_JOINTS` 一致。
 */
export declare function untrackedXRJoints(hand: XRHandSample): XRJointName[];
/**
 * 只输出两端都有追踪的骨段，端点引用对应快照中的坐标。
 * @param hand 手部关节快照。
 * @returns 可测骨段列表，顺序同 `XR_HAND_CONNECTIONS`；`start`、`end` 为快照内向量的引用，端点半径可能为 `undefined`。
 */
export declare function xrHandSegments(hand: XRHandSample): XRHandSegment[];
/**
 * 返回本帧可测的逐段骨长（米）；不跨越丢失关节。
 * @param hand 手部关节快照。
 * @returns 仅含端点名和距离的骨段列表，顺序同 `XR_HAND_CONNECTIONS`。
 */
export declare function boneLengths(hand: XRHandSample): XRJointDistance[];
/**
 * 掌心估计为手腕与四指近节根部中心的中点；沿手腕到指根方向发射，至少需要两个指根。
 * @param hand 手部关节快照。
 * @returns 从手腕与掌心估计的中点出发、指向掌心方向的射线；缺少手腕、可用指根不足两个或方向退化时返回 `null`。
 */
export declare function palmRay(hand: XRHandSample): Ray | null;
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
export declare function pinch(hand: XRHandSample, finger?: Exclude<XRFinger, 'thumb'>, wasActive?: boolean, options?: PinchOptions): PinchResult | null;
/**
 * 从掌骨至指尖累加相邻骨段的弯折角；伸直为 0，总弯折达 π 为 1。缺失或退化骨段返回 null。
 * @param hand 手部关节快照。
 * @param finger 待计算弯曲度的手指名称。
 * @returns 归一化弯曲度，范围为 `[0, 1]`；关节缺失或骨段退化时返回 `null`，手指名无效时抛出 `RangeError`。
 */
export declare function fingerCurl(hand: XRHandSample, finger: XRFinger): number | null;
/**
 * 四指平均弯曲度判别抓握，不依赖拇指。至少两根完整手指；置信度为可测四指占比。
 * @param hand 手部关节快照。
 * @param threshold 抓握所需的平均弯曲度阈值，默认 0.55，范围为 `[0, 1]`。
 * @returns 抓握判定结果；完整可测的非拇指手指少于两根时返回 `null`。
 */
export declare function grab(hand: XRHandSample, threshold?: number): {
    /** 平均弯曲度是否达到抓握阈值。 */
    readonly active: boolean;
    /** 可测非拇指手指的平均弯曲度，范围为 `[0, 1]`。 */
    readonly strength: number;
    /** 可测非拇指手指占四根非拇指手指的比例，范围为 `[0, 1]`。 */
    readonly confidence: number;
} | null;
/**
 * 伸直度为 1 减去弯曲度；不将追踪不完整的手指判定为伸直。
 * @param hand 手部关节快照。
 * @param threshold 判定为伸直所需的最小伸直度，默认 0.75，范围为 `[0, 1]`。
 * @returns 按 `XR_FINGERS` 标准顺序排列的伸直手指名称；没有符合条件的手指时返回空数组。
 */
export declare function extendedFingers(hand: XRHandSample, threshold?: number): XRFinger[];
/**
 * 从指尖沿末节方向发射单位射线，支持拇指及其余四指；重合或缺失时不猜测方向。
 * @param hand 手部关节快照。
 * @param finger 用于指向的手指，默认 `'index-finger'`。
 * @returns 从指尖出发、方向由末节关节指向指尖的单位射线；指尖或末节缺失、方向退化时返回 `null`。
 */
export declare function pointingRay(hand: XRHandSample, finger?: XRFinger): Ray | null;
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
 * 将局部方向旋转到参考空间并单位化。右手系默认局部 -Z 为前向，+Y 朝上。
 * @param orientation 局部坐标系相对参考空间的朝向四元数。
 * @param localDirection 局部空间中的方向向量，默认 `Vector3.forward`（前向 -Z）；无需预先单位化。
 * @returns 旋转到参考空间的单位方向向量；四元数或方向无效时抛出 `RangeError`。
 */
export declare function localPointingDirection(orientation: XRQuaternionLike, localDirection?: XRVectorLike): Vector3;
/**
 * 从单眼注视姿态生成射线；普通相机姿态只能给出视轴，不等同于追踪到的眼球转动。
 * @param pose 单眼姿态，可为追踪姿态、刚体姿态或原生 WebXR 变换。
 * @returns 以姿态位置为原点、朝向为姿态局部前向的单位方向射线。
 */
export declare function eyeRay(pose: XRRigidPoseLike | XRTrackedPoseLike | XRNativeTransformLike): Ray;
/**
 * 左右眼姿态或视线原点之间的瞳间距（米）。
 * @param left 左眼信息，其 `position` 为左眼视线原点坐标。
 * @param right 右眼信息，其 `position` 为右眼视线原点坐标。
 * @returns 两个视线原点之间的欧氏距离（米）；坐标分量非有限时抛出 `RangeError`。
 */
export declare function interpupillaryDistance(left: {
    /** 左眼视线原点的坐标。 */
    readonly position: XRVectorLike;
}, right: {
    /** 右眼视线原点的坐标。 */
    readonly position: XRVectorLike;
}): number;
/**
 * 两个方向的无符号夹角，范围为 `[0, π]` 弧度。
 * @param a 第一个方向向量，可为任意非零有限向量。
 * @param b 第二个方向向量，可为任意非零有限向量。
 * @returns 两个单位化方向之间的夹角（弧度）；任一方向非有限或为零时抛出 `RangeError`。
 */
export declare function angularSeparation(a: XRVectorLike, b: XRVectorLike): number;
/**
 * 左右眼分别相对于参考系 -Z 的水平角（向右为正）和仰角（向上为正），及两眼夹角；单位均为弧度。
 * @param left 左眼视线，仅使用其 `direction`。
 * @param right 右眼视线，仅使用其 `direction`。
 * @returns 包含 `left`、`right` 与 `separation` 的对象：`left`、`right` 各含水平角 `yaw` 与仰角 `pitch`（弧度），`separation` 为两眼单位视线的无符号夹角（弧度）。
 */
export declare function gazeAngles(left: EyeRay, right: EyeRay): {
    /** 左眼的水平角和仰角（弧度）。 */
    left: {
        /** 绕 Y 轴的水平角，向右为正，单位为弧度。 */
        yaw: number;
        /** 相对 XZ 平面的仰角，向上为正，单位为弧度。 */
        pitch: number;
    };
    /** 右眼的水平角和仰角（弧度）。 */
    right: {
        /** 绕 Y 轴的水平角，向右为正，单位为弧度。 */
        yaw: number;
        /** 相对 XZ 平面的仰角，向上为正，单位为弧度。 */
        pitch: number;
    };
    /** 左右眼视线的无符号夹角（弧度）。 */
    separation: number;
};
/**
 * 双目会聚取两条视线上最近点的中点。近乎平行、交点在任一眼后方或原点处时返回 null。
 * @param left 左眼视线，使用 `position` 与 `direction`。
 * @param right 右眼视线，使用 `position` 与 `direction`。
 * @returns 会聚几何结果；视线近乎平行、最近点参数不为正或结果非有限时返回 `null`，输入无效时抛出 `RangeError`。
 */
export declare function gazeConvergence(left: EyeRay, right: EyeRay): GazeConvergence | null;
/**
 * 沿视线拾取平面或凸体，返回首次命中点与距离（米）。一般凸体使用点对凸体的保守推进。
 * @param gaze 注视射线，包含位置与方向。
 * @param target 被拾取的平面、包围盒、包围球、包围视锥或凸体。
 * @param maxDistance 有效命中距离的上限（米），默认 `100`，必须为有限非负数。
 * @returns 命中结果：`point` 为参考空间中的命中点，`distance` 为沿单位视线方向的距离（米）；未命中时返回 `null`。
 */
export declare function gazeIntersection(gaze: EyeRay, target: RayTarget | ConvexShape, maxDistance?: number): {
    /** 参考空间中的命中点。 */
    point: Vector3;
    /** 从视线原点到命中点的距离（米）。 */
    distance: number;
} | null;
/** 手部与眼动交互的静态入口。 */
export declare class XRInteraction {
    /** WebXR 标准手部关节名列表，按标准顺序排列。 */
    static readonly jointNames: readonly ["wrist", "thumb-metacarpal", "thumb-phalanx-proximal", "thumb-phalanx-distal", "thumb-tip", "index-finger-metacarpal", "index-finger-phalanx-proximal", "index-finger-phalanx-intermediate", "index-finger-phalanx-distal", "index-finger-tip", "middle-finger-metacarpal", "middle-finger-phalanx-proximal", "middle-finger-phalanx-intermediate", "middle-finger-phalanx-distal", "middle-finger-tip", "ring-finger-metacarpal", "ring-finger-phalanx-proximal", "ring-finger-phalanx-intermediate", "ring-finger-phalanx-distal", "ring-finger-tip", "pinky-finger-metacarpal", "pinky-finger-phalanx-proximal", "pinky-finger-phalanx-intermediate", "pinky-finger-phalanx-distal", "pinky-finger-tip"];
    /** 手腕到各指指尖的 24 条有向骨段连接。 */
    static readonly connections: readonly (readonly ["wrist" | "thumb-metacarpal" | "thumb-phalanx-proximal" | "thumb-phalanx-distal" | "thumb-tip" | "index-finger-metacarpal" | "index-finger-phalanx-proximal" | "index-finger-phalanx-intermediate" | "index-finger-phalanx-distal" | "index-finger-tip" | "middle-finger-metacarpal" | "middle-finger-phalanx-proximal" | "middle-finger-phalanx-intermediate" | "middle-finger-phalanx-distal" | "middle-finger-tip" | "ring-finger-metacarpal" | "ring-finger-phalanx-proximal" | "ring-finger-phalanx-intermediate" | "ring-finger-phalanx-distal" | "ring-finger-tip" | "pinky-finger-metacarpal" | "pinky-finger-phalanx-proximal" | "pinky-finger-phalanx-intermediate" | "pinky-finger-phalanx-distal" | "pinky-finger-tip", "wrist" | "thumb-metacarpal" | "thumb-phalanx-proximal" | "thumb-phalanx-distal" | "thumb-tip" | "index-finger-metacarpal" | "index-finger-phalanx-proximal" | "index-finger-phalanx-intermediate" | "index-finger-phalanx-distal" | "index-finger-tip" | "middle-finger-metacarpal" | "middle-finger-phalanx-proximal" | "middle-finger-phalanx-intermediate" | "middle-finger-phalanx-distal" | "middle-finger-tip" | "ring-finger-metacarpal" | "ring-finger-phalanx-proximal" | "ring-finger-phalanx-intermediate" | "ring-finger-phalanx-distal" | "ring-finger-tip" | "pinky-finger-metacarpal" | "pinky-finger-phalanx-proximal" | "pinky-finger-phalanx-intermediate" | "pinky-finger-phalanx-distal" | "pinky-finger-tip"])[];
    /** 将关节姿态查询表复制为离线手部快照，对应 `sampleXRHand`。 */
    static readonly sampleHand: typeof sampleXRHand;
    /** 从可迭代手部及帧读取当前帧快照，对应 `readXRHand`。 */
    static readonly readHand: typeof readXRHand;
    /** 提取两端均已追踪的手部骨段，对应 `xrHandSegments`。 */
    static readonly segments: typeof xrHandSegments;
    /** 返回可测骨段的长度列表，对应 `boneLengths`。 */
    static readonly boneLengths: typeof boneLengths;
    /** 根据手腕与指根估计掌心射线，对应 `palmRay`。 */
    static readonly palmRay: typeof palmRay;
    /** 计算带迟滞的拇指与手指夹捏状态，对应 `pinch`。 */
    static readonly pinch: typeof pinch;
    /** 计算单根手指的归一化弯曲度，对应 `fingerCurl`。 */
    static readonly fingerCurl: typeof fingerCurl;
    /** 根据四指平均弯曲度判定抓握，对应 `grab`。 */
    static readonly grab: typeof grab;
    /** 列出达到伸直阈值的手指，对应 `extendedFingers`。 */
    static readonly extendedFingers: typeof extendedFingers;
    /** 生成沿单指末节方向的单位指向射线，对应 `pointingRay`。 */
    static readonly pointingRay: typeof pointingRay;
    /** 根据单眼姿态生成注视射线，对应 `eyeRay`。 */
    static readonly eyeRay: typeof eyeRay;
    /** 计算左右眼原点之间的瞳间距，对应 `interpupillaryDistance`。 */
    static readonly interpupillaryDistance: typeof interpupillaryDistance;
    /** 计算双眼各自的水平角、仰角及夹角，对应 `gazeAngles`。 */
    static readonly gazeAngles: typeof gazeAngles;
    /** 根据双目视线求最近点中点及会聚距离，对应 `gazeConvergence`。 */
    static readonly gazeConvergence: typeof gazeConvergence;
    /** 沿注视射线拾取平面或凸体并返回命中结果，对应 `gazeIntersection`。 */
    static readonly gazeIntersection: typeof gazeIntersection;
}
