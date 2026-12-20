import { Matrix } from '../matrix.js';
import { Quaternion } from '../quaternion.js';
import { Vector3 } from '../vector3.js';
/** 结构类型兼容 DOMPointReadOnly 和 OpenXR 的向量，无需在 Node 中安装浏览器环境。 */
export interface XRVectorLike {
    /** X 分量。 */
    readonly x: number;
    /** Y 分量。 */
    readonly y: number;
    /** Z 分量。 */
    readonly z: number;
}
/** 结构兼容 WebXR 四元数的旋转表示。 */
export interface XRQuaternionLike extends XRVectorLike {
    /** 标量分量 `w`。 */
    readonly w: number;
}
/** 由位置与四元数姿态组成的刚体位姿。 */
export interface XRRigidPoseLike {
    /** 所在参考空间中的位置，单位为米。 */
    readonly position: XRVectorLike;
    /** 表示旋转的单位四元数。 */
    readonly orientation: XRQuaternionLike;
}
/** 携带列主序 4×4 变换矩阵的原生变换对象，例如 WebXR 的 `XRRigidTransform`。 */
export interface XRNativeTransformLike {
    /** 长度为 16、按列主序排列的齐次变换矩阵元素。 */
    readonly matrix: ArrayLike<number>;
}
/** 带可选速度与模拟标记的追踪位姿输入，可来自 WebXR 位姿或 OpenXR 姿态。 */
export interface XRTrackedPoseLike {
    /** 矩阵或刚体形式的当前位姿。 */
    readonly transform: XRNativeTransformLike | XRRigidPoseLike;
    /** 参考空间中的线速度；单位为米/秒，`null` 或缺失表示未提供。 */
    readonly linearVelocity?: XRVectorLike | null | undefined;
    /** 参考空间中的角速度；单位为弧度/秒，`null` 或缺失表示未提供。 */
    readonly angularVelocity?: XRVectorLike | null | undefined;
    /** 位姿是否由系统模拟预测得出，而非直接追踪。 */
    readonly emulatedPosition?: boolean;
}
/** 时间戳为同一时钟的毫秒数，速度在参考空间中表示，单位为米/秒、弧度/秒。 */
export interface XRPose {
    /** 参考空间中的位置，单位为米。 */
    readonly position: Vector3;
    /** 参考空间中的姿态四元数。 */
    readonly orientation: Quaternion;
    /** 参考空间中的线速度，单位为米/秒；缺失表示未提供。 */
    readonly linearVelocity?: Vector3;
    /** 参考空间中的角速度，单位为弧度/秒；缺失表示未提供。 */
    readonly angularVelocity?: Vector3;
    /** 采样时刻的毫秒时间戳，须与同一时钟对齐。 */
    readonly timestamp?: number;
    /** 位姿是否由系统模拟预测得出，而非直接追踪。 */
    readonly emulatedPosition?: boolean;
}
/**
 * WebXR 的列主序矩阵与本库的行主序矩阵布局相同，直接复制而不转置。
 * @param values 长度为 16 的列主序齐次矩阵元素，按 WebXR 布局排列。
 * @returns 复制了 `values`、不与其共享存储的 `Matrix`。
 */
export declare function matrixFromXR(values: ArrayLike<number>): Matrix;
/**
 * 将矩阵元素复制到 WebXR/WebGL 使用的列主序数组，不引用源矩阵。
 * @param matrix 待输出的矩阵；本库行主序存储与 WebXR 列主序数组布局相同。
 * @param out 可选的长度为 16 的输出数组，缺省新建 `Float32Array(16)`；已有内容会被覆盖。
 * @returns 写入后的 `out`。
 */
export declare function matrixToXR(matrix: Matrix, out?: Float32Array<ArrayBuffer>): Float32Array;
/**
 * 从刚体矩阵提取姿态，拒绝缩放、镜像、剪切和投影。
 * @param matrix 待分解的矩阵，须为正交且不含反射、缩放、剪切或投影。
 * @returns 仅含 `position` 与 `orientation` 的独立位姿。
 */
export declare function poseFromMatrix(matrix: Matrix): XRPose;
/**
 * 读取 `XRRigidTransform`、`XRView` 的变换、OpenXR 姿态或完整 WebXR `XRPose` 的独立快照。
 * @param value `XRRigidTransform`、`XRView` 的变换、OpenXR 姿态或带速度字段的完整追踪位姿。
 * @param timestamp 可选的外部采样时间戳（毫秒）；提供时写入结果，未提供时结果的 `timestamp` 为 `undefined`。
 * @returns 包含位置、姿态以及可用速度、时间戳和模拟标记的新位姿。
 */
export declare function poseFromXR(value: XRTrackedPoseLike | XRNativeTransformLike | XRRigidPoseLike, timestamp?: number): XRPose;
/**
 * 将控制器、空间锚点等相对于 `base` 的姿态复制为独立样本，失去追踪时返回 `null`。
 * @param frame 提供 `getPose` 查询方法的 WebXR 帧对象。
 * @param space 要查询的控制器、空间锚点等追踪空间。
 * @param base 作为参考基准的追踪空间。
 * @param timestamp 可选的外部采样时间戳（毫秒）；提供时写入结果。
 * @returns 从当前帧读取的独立位姿快照；失去追踪或帧返回空值时返回 `null`。
 */
export declare function readXRPose<Space, Base>(frame: {
    /**
     * 查询指定空间相对于基准空间的当前位姿。
     * @param space 待查询的追踪空间。
     * @param base 作为参考基准的追踪空间。
     * @returns 当前追踪位姿；空间关系尚未建立或追踪丢失时返回 `null` 或 `undefined`。
     */
    getPose(space: Space, base: Base): XRTrackedPoseLike | null | undefined;
}, space: Space, base: Base, timestamp?: number): XRPose | null;
/**
 * 由 XR 刚体位姿构造局部到参考空间的齐次矩阵。
 * @param transform 矩阵或刚体形式的位姿。
 * @returns 由姿态和位置构造的刚体变换矩阵。
 */
export declare function rigidMatrixFromXR(transform: XRRigidPoseLike | XRNativeTransformLike): Matrix;
/** `rigidMatrixFromXR` 的别名，直接由 XR 局部位姿构造局部到世界的刚体矩阵。 */
export declare const worldFromXRTransform: typeof rigidMatrixFromXR;
/**
 * 由 XR 位姿构造视图矩阵，它是相机世界矩阵的逆，不是相机的世界变换。
 * @param transform 相机或视图的刚体位姿。
 * @returns 从世界空间变换到视图空间的刚体矩阵。
 */
export declare function viewFromXRTransform(transform: XRRigidPoseLike | XRNativeTransformLike): Matrix;
/**
 * 组合刚体姿态：先应用 `local`，再应用 `parent`；只组合空间，不推算速度。
 * @param parent 父级参考空间到世界空间的位姿。
 * @param local 子对象在父级参考空间中的位姿。
 * @returns 仅含位置和姿态的组合结果，不包含速度或时间戳。
 */
export declare function composePoses(parent: XRRigidPoseLike, local: XRRigidPoseLike): XRPose;
/**
 * 求刚体位姿的反向变换，输入与输出位于相反的参考空间。
 * @param value 待求逆的刚体位姿。
 * @returns 位于相反参考空间中的逆位姿。
 */
export declare function inversePose(value: XRRigidPoseLike): XRPose;
/**
 * 将世界位姿变换到 `reference` 所定义的局部坐标系。
 * @param value 待转换的刚体位姿。
 * @param reference 定义目标局部坐标系的参考位姿。
 * @returns `value` 在 `reference` 局部坐标系中的新位姿。
 */
export declare function relativePose(value: XRRigidPoseLike, reference: XRRigidPoseLike): XRPose;
/** 用同一物理锚点的两份观测求参考空间到世界的刚体配准。 */
export declare class XRSpaceAlignment {
    /** 参考空间到固定世界空间的刚体变换。 */
    private readonly offset;
    /**
     * 创建参考空间到世界空间的配准器。
     * @param referenceToWorld 参考空间到世界空间的刚体变换，缺省为位于原点且无旋转的单位位姿。
     */
    constructor(referenceToWorld?: XRRigidPoseLike);
    /**
     * 根据同一物理锚点在参考空间和世界空间中的观测建立配准。
     * @param anchorInReference 锚点在参考空间中的位姿。
     * @param anchorInWorld 同一锚点在世界空间中的位姿。
     * @returns 将参考空间映射到世界空间的新配准器。
     */
    static fromAnchor(anchorInReference: XRRigidPoseLike, anchorInWorld: XRRigidPoseLike): XRSpaceAlignment;
    /**
     * 参考空间重置后，用同一锚点的旧、新观测保持世界坐标连续。
     * @param previous 参考空间重置前记录的锚点位姿。
     * @param current 参考空间重置后观测到的同一锚点位姿。
     * @returns 以当前锚点为基准重建、可保持旧世界坐标连续的新配准器。
     */
    rebase(previous: XRRigidPoseLike, current: XRRigidPoseLike): XRSpaceAlignment;
    /**
     * 将参考空间中的位姿变换到世界空间。
     * @param local 参考空间中的刚体位姿。
     * @returns 对应的世界空间位姿。
     */
    toWorld(local: XRRigidPoseLike): XRPose;
    /**
     * 将世界空间中的位姿变换回参考空间。
     * @param world 世界空间中的刚体位姿。
     * @returns 参考空间中的对应位姿。
     */
    toReference(world: XRRigidPoseLike): XRPose;
    /**
     * 获取参考空间到世界空间的配准矩阵。
     * @returns 描述 `offset` 的刚体变换矩阵。
     */
    toMatrix(): Matrix;
    /**
     * 将位置、姿态及速度统一旋转到固定世界系，平移不作用于速度。
     * @param local 参考空间中的追踪位姿，可携带线速度与角速度。
     * @returns 世界空间中的新位姿；时间戳与模拟标记沿用输入，速度只旋转不平移。
     */
    transformTracking(local: XRPose): XRPose;
}
/**
 * 恒速度短时外推；缺少时间戳或目标超出显式指定的窗口时拒绝计算。
 * @param pose 带时间戳的起始位姿；可选线速度单位为米/秒，角速度单位为弧度/秒。
 * @param targetTimestamp 外推目标时刻的毫秒时间戳，须与 `pose.timestamp` 使用同一时钟。
 * @param maxDeltaMs 允许的最大绝对时间差（毫秒），缺省为 `Infinity`。
 * @returns 目标时刻的新位姿；未提供速度分量时，对应结果为 `undefined`。
 */
export declare function predictPose(pose: XRPose, targetTimestamp: number, maxDeltaMs?: number): XRPose;
/**
 * 平移和速度线性插值，姿态沿最短弧插值，`t` 限制在 `[0,1]`。
 * @param a 起始位姿，提供位置、姿态和可选速度及时间戳。
 * @param b 结束位姿，提供位置、姿态和可选速度及时间戳。
 * @param t 插值比例；超出 `[0,1]` 时先截断到该区间，非有限值会抛出 `RangeError`。
 * @returns 插值后的新位姿；只有两端均具备速度或时间戳时才插值对应字段，模拟标记按逻辑或合并。
 */
export declare function interpolatePose(a: XRPose, b: XRPose, t: number): XRPose;
/**
 * 从两个有序的观测样本估算世界空间速度，四元数符号翻转不造成整圈旋转。
 * @param a 较早的位姿样本，必须带时间戳。
 * @param b 较晚的位姿样本，时间戳须严格晚于 `a.timestamp`。
 * @returns 沿用 `b` 的时间戳与模拟标记，并写入估算世界空间线速度（米/秒）和角速度（弧度/秒）的新位姿。
 */
export declare function estimatePoseVelocity(a: XRPose, b: XRPose): XRPose;
/**
 * 在两个采样时间之间插值；时间窗口外默认返回最近端点，外推应显式调用 `predictPose`。
 * @param a 时间窗口起点的位姿样本，必须带时间戳。
 * @param b 时间窗口终点的位姿样本，时间戳须严格晚于 `a.timestamp`。
 * @param timestamp 采样时刻的毫秒时间戳，须与样本时间戳使用同一时钟；窗口外会夹取到最近端点。
 * @returns 采样时刻的插值位姿，不会执行外推。
 */
export declare function samplePoseAt(a: XRPose, b: XRPose, timestamp: number): XRPose;
