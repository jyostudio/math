import { Matrix } from './matrix.js';
import { Quaternion } from './quaternion.js';
import { Vector3 } from './vector3.js';
import type { NumericArray } from './internal/batch-types.js';
/** IK 可接受的三维点：`Vector3`，或前三个元素依次为 x、y、z 的数组式对象。 */
type Point = Vector3 | ArrayLike<number>;
/** IK 关节链：点序列，或按每 3 个连续数值存储一个 xyz 点的数组式对象。 */
type Chain = readonly Point[] | ArrayLike<number>;
/** 线性混合蒙皮调色板：矩阵数组，或每根骨骼 16 个分量的连续行主序数值数组。 */
type MatrixPalette = readonly Matrix[] | NumericArray;
/** 双四元数蒙皮调色板：刚体矩阵或双四元数数组，或每根骨骼 8 个分量的连续数值数组。 */
type DualPalette = readonly (DualQuaternion | Matrix)[] | NumericArray;
/** 对外导出的 IK 点、关节链与两种蒙皮调色板别名。 */
export type { Point as IKPoint, Chain as IKChain, MatrixPalette, DualPalette };
/** 刚体双四元数，连续布局为实部 xyzw 后接对偶部 xyzw。 */
export declare class DualQuaternion {
    /** 实部表示旋转，单位双四元数满足 |real| = 1。 */
    readonly real: Quaternion;
    /** 对偶部为 0.5 × (平移, 0) × real。 */
    readonly dual: Quaternion;
    /**
     * 创建刚体双四元数，并复制实部与对偶部的四个分量。
     * @param real 旋转部分，默认单位四元数 `Quaternion.identity`。
     * @param dual 对偶部分，默认零四元数，对应无平移。
     */
    constructor(real?: Quaternion, dual?: Quaternion);
    /**
     * 返回不旋转、不平移的单位双四元数。
     * @returns 新建的单位变换实例。
     */
    static get identity(): DualQuaternion;
    /**
     * 依次遍历实部的 x、y、z、w 与对偶部的 x、y、z、w 共八个分量。
     * @returns 按实部在前、对偶部在后顺序产出分量的生成器。
     */
    [Symbol.iterator](): Generator<number, void, unknown>;
    /**
     * 从连续数组的指定偏移处读取 8 个分量构造双四元数，不自动归一化。
     * @param data 实部 xyzw 后接对偶部 xyzw 的连续数值数组。
     * @param offset 起始下标，默认 0；必须为非负整数且保证 `offset + 8` 不超过数组长度。
     * @returns 复制对应分量得到的新双四元数。
     * @throws {RangeError} 当偏移无效或剩余数据不足 8 个分量时抛出。
     */
    static fromArray(data: ArrayLike<number>, offset?: number): DualQuaternion;
    /**
     * 构造先旋转再平移的刚体变换；零旋转四元数按单位旋转处理。
     * @param rotation 旋转四元数，经 `Quaternion.normalizeSafe` 归一化。
     * @param translation 平移向量，可为 `Vector3` 或前三个元素为 xyz 的数组式点。
     * @returns 对应刚体变换的新单位双四元数。
     * @throws {RangeError} 当平移分量不是有限数时抛出。
     */
    static fromRotationTranslation(rotation: Quaternion, translation: Point): DualQuaternion;
    /**
     * 从刚体矩阵提取变换；拒绝含缩放、剪切、镜像或透视的矩阵。
     * @param matrix 待提取的矩阵；其基向量须正交归一，第四列前三项 `m14`、`m24`、`m34` 为 0 且 `m44` 为 1。
     * @returns 由矩阵旋转和平移构造的新单位双四元数。
     * @throws {RangeError} 当矩阵与刚体变换的偏差超过 `1e-5` 或平移分量非有限时抛出。
     */
    static fromMatrix(matrix: Matrix): DualQuaternion;
    /**
     * 返回单位双四元数副本；实部退化为零时返回单位变换。
     * @returns 新建的归一化双四元数，不修改当前实例。
     */
    normalize(): DualQuaternion;
    /**
     * 返回归一化副本，不修改输入。
     * @param value 待归一化的双四元数。
     * @returns 新的单位双四元数；实部退化时为单位变换。
     */
    static normalize(value: DualQuaternion): DualQuaternion;
    /**
     * 计算双四元数的哈密顿积，与 `Quaternion.multiply` 一致：先应用右操作数，再应用左操作数。
     * @param left 左侧双四元数，对应后应用的变换。
     * @param right 右侧双四元数，对应先应用的变换。
     * @returns 未归一化的乘积双四元数。
     */
    static multiply(left: DualQuaternion, right: DualQuaternion): DualQuaternion;
    /**
     * 按行向量顺序先应用 `first` 再应用 `second`，对应 `first.toMatrix() × second.toMatrix()`。
     * @param first 先应用的变换。
     * @param second 后应用的变换。
     * @returns 归一化后的合成双四元数。
     */
    static concatenate(first: DualQuaternion, second: DualQuaternion): DualQuaternion;
    /**
     * 求刚体变换的逆。
     * @returns 归一化后对实部与对偶部同时取共轭得到的新双四元数。
     */
    inverse(): DualQuaternion;
    /**
     * 解码双四元数表示的平移；先归一化，因此对同时缩放过的实部、对偶部也适用。
     * @returns 新建的平移向量，其分量为 `2 * (dual * conjugate(real))` 的向量部分。
     */
    get translation(): Vector3;
    /**
     * 转为本库的行向量矩阵，平移位于第四行。
     * @returns 使用归一化安全旋转与解码平移构造的新 `Matrix`；实部退化时按单位旋转处理。
     */
    toMatrix(): Matrix;
    /**
     * 使用本变换的旋转部分变换方向，忽略平移。
     * @param direction 待旋转的方向，可为 `Vector3` 或前三个元素为 xyz 的数组式点。
     * @returns 旋转后的新 `Vector3`；零实部按单位旋转处理。
     * @throws {RangeError} 当方向分量不是有限数时抛出。
     */
    transformDirection(direction: Point): Vector3;
    /**
     * 对点先旋转再平移。
     * @param position 待变换的世界空间点，可为 `Vector3` 或前三个元素为 xyz 的数组式点。
     * @returns 依次应用旋转与平移后的新 `Vector3`。
     * @throws {RangeError} 当点分量不是有限数时抛出。
     */
    transformPoint(position: Point): Vector3;
    /**
     * 对齐旋转半球后对双四元数作非负加权混合；空输入或全零权重返回单位变换。
     * @param values 待混合的双四元数数组；每个元素会先归一化以消除缩放影响。
     * @param weights 与 `values` 等长的非负有限权重数组。
     * @returns 归一化后的新双四元数；实部退化时返回单位变换。
     * @throws {RangeError} 当权重数量不匹配、权重非有限或为负，或任一输入矩阵不是刚体变换时抛出。
     */
    static blend(values: readonly DualQuaternion[], weights: ArrayLike<number>): DualQuaternion;
}
/**
 * 对齐旋转半球的四元数加权混合；退化时返回单位旋转。
 * @param values 待混合的四元数列表。
 * @param weights 与 `values` 等长的权重数组。
 * @returns 委托给 `Quaternion.weightedBlend` 得到的新四元数。
 */
export declare function blendQuaternions(values: readonly Quaternion[], weights: ArrayLike<number>): Quaternion;
/** 骨骼层级与蒙皮。调色板应为已乘逆绑定矩阵的最终变换，不自动扣除绑定姿势。 */
export declare class Skinning {
    /**
     * 按 `local × parentWorld` 批量求世界矩阵，根索引为 -1；支持使用 `destination` 原地组合。
     * @param local 每根骨骼的局部矩阵数组。
     * @param parents 父节点索引数组，长度须与 `local` 相同；`-1` 表示根，父子顺序可任意排列。
     * @param destination 可选的 `Matrix[]` 输出数组；提供时会复用并调整长度，否则新建结果数组。
     * @returns 包含每根骨骼世界矩阵的数组；传入 `destination` 时返回同一数组。
     * @throws {RangeError} 当骨骼数量不匹配、父索引无效或层级成环时抛出。
     */
    static composeHierarchy(local: readonly Matrix[], parents: ArrayLike<number>, destination?: Matrix[]): Matrix[];
    /**
     * 连续行主序版本，每根骨骼 16 个分量；不通过 `Matrix` 中转，中间运算保持双精度。
     * @param local 连续的局部矩阵数组，每根骨骼按行主序占 16 个分量。
     * @param parents 父节点索引数组，长度须与骨骼数一致；`-1` 表示根，父子顺序可任意排列。
     * @param destination 可选的同长度数值输出数组；提供时会先复制 `local` 再就地合成并返回。
     * @returns 连续的骨骼世界矩阵数组；传入 `destination` 时返回同一数组，否则返回与 `local` 同类型的新数组。
     * @throws {RangeError} 当骨骼数量不匹配、父索引无效、层级成环或输出缓冲区无效时抛出。
     */
    static composeHierarchy(local: NumericArray, parents: ArrayLike<number>, destination?: NumericArray): NumericArray;
    /**
     * 线性混合蒙皮。位置为连续 xyz；索引、非负权重按顶点等宽排列，影响数由长度推断。
     * 权重按顶点归一化，全零时保留原位置。调色板为 Matrix 数组或连续行主序矩阵。
     * @param positions 连续的 xyz 顶点坐标数组，长度须为 3 的倍数。
     * @param indices 每个顶点、每个影响对应的骨骼索引数组，长度须与 `weights` 相同。
     * @param weights 每个顶点、每个影响对应的非负有限权重数组；同一顶点的权重会归一化，全零时保留原坐标。
     * @param palette 刚体矩阵数组，或每根骨骼 16 个分量的连续行主序 `Float32Array`/`Float64Array`。
     * @param destination 可选的同长度数值输出数组；提供时会写入并返回该数组。
     * @returns 变换后的连续 xyz 位置；不提供 `destination` 时返回新分配的数值数组。
     * @throws {RangeError} 当顶点/影响数量或长度无效、调色板数据长度不是 16 的倍数、索引越界或权重无效时抛出。
     */
    static linearBlend(positions: ArrayLike<number>, indices: ArrayLike<number>, weights: ArrayLike<number>, palette: MatrixPalette, destination?: NumericArray): NumericArray;
    /**
     * 双四元数蒙皮。布局同 `linearBlend`；调色板为刚体矩阵、双四元数对象或连续八分量双四元数。
     * @param positions 连续的 xyz 顶点坐标数组，长度须为 3 的倍数。
     * @param indices 每个顶点、每个影响对应的骨骼索引数组，长度须与 `weights` 相同。
     * @param weights 每个顶点、每个影响对应的非负有限权重数组；混合时按旋转半球对齐并归一化，全零影响得到单位变换。
     * @param palette 刚体矩阵数组、双四元数数组，或每根骨骼 8 个分量的连续 `Float32Array`/`Float64Array`（实部 xyzw 后接对偶部 xyzw）。
     * @param destination 可选的同长度数值输出数组；提供时会写入并返回该数组。
     * @returns 变换后的连续 xyz 位置；不提供 `destination` 时返回新分配的数值数组。
     * @throws {RangeError} 当顶点/影响数量或长度无效、调色板数据不完整、矩阵不是刚体变换、索引越界或权重无效时抛出。
     */
    static dualQuaternion(positions: ArrayLike<number>, indices: ArrayLike<number>, weights: ArrayLike<number>, palette: DualPalette, destination?: NumericArray): NumericArray;
}
/** IK 迭代参数；角度均为弧度。 */
export interface IKOptions {
    /** 最大迭代轮数，默认 32；零次时原样返回输入姿势的副本。 */
    maxIterations?: number;
    /** 末端至目标的距离容差，默认 1e-5。 */
    tolerance?: number;
    /** CCD 铰链约束，索引为关节编号；未指定的关节自由旋转。 */
    constraints?: readonly (RotationConstraint | undefined)[];
}
/** 铰链轴以初始世界坐标给出，随上游关节转动；角度为相对初始姿势的累计弧度。 */
export interface RotationConstraint {
    /** 铰链轴方向，以初始世界坐标给出；必须非零，内部会归一化并随上游关节旋转。 */
    axis: Point;
    /** 允许的最小累计角度（弧度），默认 `-Math.PI`，范围为 `[-π, maxAngle]`。 */
    minAngle?: number;
    /** 允许的最大累计角度（弧度），默认 `Math.PI`，范围为 `[minAngle, π]`。 */
    maxAngle?: number;
}
/** IK 的链位置和收敛信息。 */
export interface IKResult {
    /** 求解后的关节世界位置列表，按关节链从根到末端排列。 */
    positions: Vector3[];
    /** 末端位置与目标的距离是否不超过求解容差。 */
    reached: boolean;
    /** 末端到目标的欧氏距离，单位为世界空间长度。 */
    error: number;
    /** 实际执行的迭代轮数；解析或早停情形可能为 0 或 1。 */
    iterations: number;
}
/** 双骨骼（Two Bone）、FABRIK 与 CCD 反向运动学求解器。 */
export declare class IK {
    /**
     * 解析两骨骼 IK，保持两段长度不变。目标过远或过近时取最近可达点；`pole` 为引导肘部的世界坐标点。
     * @param root 根关节位置。
     * @param joint 中间关节初始位置，并提供默认弯曲方向。
     * @param end 末端关节初始位置。
     * @param target 末端目标位置。
     * @param pole 可选的世界空间引导点，用于确定肘部弯曲方向；默认使用 `joint` 的初始位置。
     * @returns 含根、解析中间关节与末端位置的新 IK 结果；迭代轮数记为 1，使用 `1e-5` 的到达容差。
     * @throws {RangeError} 当任一点分量不是有限数时抛出。
     */
    static twoBone(root: Point, joint: Point, end: Point, target: Point, pole?: Point): IKResult;
    /**
     * FABRIK 链式求解；固定首节点，保留每段初始长度，在每轮中执行后向定位与正向定位。
     * @param chain 关节链，支持点列表或连续 xyz 数值数组。
     * @param target 末端目标位置。
     * @param options IK 选项，不含 CCD 铰链约束；`maxIterations` 默认 32，`tolerance` 默认 `1e-5`。
     * @returns IK 结果；`positions` 为新的关节位置数组，并包含末端误差与是否在容差内到达。
     * @throws {RangeError} 当链无效、迭代上限或容差无效、或任一点分量非有限时抛出。
     */
    static fabrik(chain: Chain, target: Point, options?: Omit<IKOptions, 'constraints'>): IKResult;
    /**
     * CCD 迭代求解；每轮从末端向根依次旋转关节，约束按关节索引应用。
     * @param chain 关节链，支持点列表或连续 xyz 数值数组。
     * @param target 末端目标位置。
     * @param options IK 选项，可含 `maxIterations`、`tolerance` 与按关节索引指定的 `constraints`；默认最大 32 轮、容差 `1e-5`。
     * @returns IK 结果，含最终关节位置、末端误差、是否到达及实际迭代轮数。
     * @throws {RangeError} 当链无效、迭代上限或容差无效、铰链轴或角度区间无效、或任一点分量非有限时抛出。
     */
    static ccd(chain: Chain, target: Point, options?: IKOptions): IKResult;
    /**
     * 提取四元数绕给定铰链轴的扭转分量，丢弃摆动并限定在约束的带符号角度区间内。
     * @param rotation 待约束的旋转；内部会先安全归一化。
     * @param constraint 铰链约束；仅保留绕轴分量，轴必须非零，角度区间默认 `[-π, π]`。
     * @returns 绕归一化约束轴旋转限幅角度后的新四元数。
     * @throws {RangeError} 当约束的轴为零或角度区间无效时抛出。
     */
    static constrainRotation(rotation: Quaternion, constraint: RotationConstraint): Quaternion;
}
