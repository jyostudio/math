import CurveKeyCollection from "./curve-key-collection.js";
import CurveLoopType from "./curve-loop-type.js";
import CurveTangent from "./curve-tangent.js";
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 存储一组 CurveKey 关键点，并按前、后延伸循环策略计算曲线上任意位置的值。
 * @class
 */
export default class Curve {
    #private;
    /**
     * 获取大于曲线最后一个关键点位置时的循环策略。
     * @returns 当前的后延伸循环类型。
     */
    get postLoop(): CurveLoopType;
    /**
     * 设置大于曲线最后一个关键点位置时的循环策略。
     * @param value 新的后延伸循环类型。
     */
    set postLoop(value: CurveLoopType);
    /**
     * 获取小于曲线第一个关键点位置时的循环策略。
     * @returns 当前的前延伸循环类型。
     */
    get preLoop(): CurveLoopType;
    /**
     * 设置小于曲线第一个关键点位置时的循环策略。
     * @param value 新的前延伸循环类型。
     */
    set preLoop(value: CurveLoopType);
    /**
     * 获取构成曲线的关键点集合。
     * @returns 当前 Curve 的关键点集合。
     */
    get keys(): CurveKeyCollection;
    /**
     * 获取指示曲线是否为常量的布尔值。
     * @returns 关键点数量不超过 1 时返回 `true`，否则返回 `false`。
     */
    get isConstant(): boolean;
    /**
     * 创建默认的 Curve 实例：前、后循环类型均为 constant，并初始化空关键点集合。
     */
    constructor();
    /**
     * 配置按参数数量分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 依次遍历曲线的后延伸循环类型和前延伸循环类型。
     * @returns 依次产出 `postLoop` 与 `preLoop` 的迭代器。
     */
    [Symbol.iterator](): IterableIterator<CurveLoopType | CurveKeyCollection>;
    /**
     * 确定指定的 Curve 是否等于当前 Curve。
     * @param other 用于与当前 Curve 比较的 Curve。
     * @returns 两条曲线相等时返回 `true`，否则返回 `false`。
     */
    ["=="](other: Curve): boolean;
    /**
     * 确定指定的 Curve 是否不等于当前 Curve。
     * @param other 用于与当前 Curve 比较的 Curve。
     * @returns 两条曲线不相等时返回 `true`，否则返回 `false`。
     */
    ["!="](other: Curve): boolean;
    /**
     * 创建当前 Curve 的副本，并复制前、后循环类型和全部关键点。
     * @returns 新的 Curve 实例。
     */
    clone(): Curve;
    /**
     * 为指定索引的关键点计算入切线和出切线，两者使用同一种切线类型。
     * @param keyIndex 关键点在 `keys` 集合中的索引（从 0 开始）。
     * @param tangentType 入切线和出切线共用的切线类型。
     */
    computeTangent(keyIndex: number, tangentType: CurveTangent): void;
    /**
     * 为指定索引的关键点分别按指定类型计算入切线和出切线。
     * @param keyIndex 关键点在 `keys` 集合中的索引（从 0 开始）。
     * @param tangentInType 入切线的切线类型。
     * @param tangentOutType 出切线的切线类型。
     */
    computeTangent(keyIndex: number, tangentInType: CurveTangent, tangentOutType: CurveTangent): void;
    /**
     * 为当前曲线中所有关键点计算切线，入切线和出切线使用同一种切线类型。
     * @param tangentType 入切线和出切线共用的切线类型。
     */
    computeTangents(tangentType: CurveTangent): void;
    /**
     * 为当前曲线中所有关键点分别按指定类型计算入切线和出切线。
     * @param tangentInType 入切线的切线类型。
     * @param tangentOutType 出切线的切线类型。
     */
    computeTangents(tangentInType: CurveTangent, tangentOutType: CurveTangent): void;
    /**
     * 对位置严格递增的关键帧创建独立采样快照。重复命中同一区间为 O(1)，随机查找为 O(log n)。
     * 原曲线后续编辑不会影响快照，编辑完成后需重新创建采样器。
     * @returns 接收曲线位置并返回对应曲线值的采样函数；传入非有限位置时会抛出 `RangeError`。
     */
    createSampler(): (position: number) => number;
    /**
     * 查找 Curve 上某个位置的值。
     * @param position Curve 上的位置。
     * @returns 查找到的值。
     */
    evaluate(position: number): number;
    /**
     * 确定指定的 Curve 是否等于当前 Curve。
     * @param value 用于与当前 Curve 比较的 Curve。
     * @returns 两条曲线的前、后循环类型相同且关键点集合相等时返回 `true`，否则返回 `false`。
     */
    equals(value: Curve): boolean;
    /**
     * 返回当前 Curve 的 JSON 字符串表示。
     * @returns 包含当前曲线各属性的 JSON 字符串。
     */
    toString(): string;
    /**
     * 返回当前 Curve 的 JSON 表示形式。
     * @returns 包含前延伸循环类型、后延伸循环类型和关键点集合的普通对象。
     */
    toJSON(): object;
}
export {};
