import CurveContinuity from "./curve-continuity.js";
declare const CONSTRUCTOR_SYMBOL: unique symbol;
/**
 * 表示多点曲线中的一个关键点，保存位置、值、入/出切线及连续性。
 * @class
 */
export default class CurveKey {
    #private;
    /**
     * 获取当前关键点的连续性类型。
     * @returns 当前关键点的 CurveContinuity 值。
     */
    get continuity(): CurveContinuity;
    /**
     * 设置当前关键点的连续性类型。
     * @param value 新的连续性类型。
     */
    set continuity(value: CurveContinuity);
    /**
     * 获取当前关键点的入切线值。
     * @returns 从前一个关键点接近当前点时的切线值。
     */
    get tangentIn(): number;
    /**
     * 设置当前关键点的入切线值。
     * @param value 新的入切线值。
     */
    set tangentIn(value: number);
    /**
     * 获取当前关键点的出切线值。
     * @returns 从当前点离开并接近下一个点时的切线值。
     */
    get tangentOut(): number;
    /**
     * 设置当前关键点的出切线值。
     * @param value 新的出切线值。
     */
    set tangentOut(value: number);
    /**
     * 获取当前关键点的曲线值。
     * @returns 当前关键点的值。
     */
    get value(): number;
    /**
     * 设置当前关键点的曲线值。
     * @param value 新的曲线值。
     */
    set value(value: number);
    /**
     * 获取当前关键点在曲线上的位置。
     * @returns 当前关键点的位置。
     */
    get position(): number;
    /**
     * 初始化新的 CurveKey 实例，使用平滑连续性，并将入切线和出切线设为 0。
     * @param position 关键点在曲线上的位置。
     * @param value 关键点的曲线值。
     */
    constructor(position: number, value: number);
    /**
     * 初始化新的 CurveKey 实例，使用平滑连续性和指定的入/出切线。
     * @param position 关键点在曲线上的位置。
     * @param value 关键点的曲线值。
     * @param tangentIn 从前一个关键点接近当前点时的入切线值。
     * @param tangentOut 从当前点离开并接近下一个点时的出切线值。
     */
    constructor(position: number, value: number, tangentIn: number, tangentOut: number);
    /**
     * 初始化新的 CurveKey 实例，使用指定的入切线、出切线和连续性。
     * @param position 关键点在曲线上的位置。
     * @param value 关键点的曲线值。
     * @param tangentIn 从前一个关键点接近当前点时的入切线值。
     * @param tangentOut 从当前点离开并接近下一个点时的出切线值。
     * @param continuity 关键点的连续性类型。
     */
    constructor(position: number, value: number, tangentIn: number, tangentOut: number, continuity: CurveContinuity);
    /**
     * 配置按参数数量和类型分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL];
    /**
     * 按连续性、位置、入切线、出切线和值的顺序遍历当前关键点的状态。
     * @returns 依次产出当前关键点属性的迭代器。
     */
    [Symbol.iterator](): IterableIterator<CurveContinuity | number | null>;
    /**
     * 确定指定的 CurveKey 是否等于当前 CurveKey。
     * @param other 用于与当前 CurveKey 比较的 CurveKey。
     * @returns 两个关键点相等时返回 `true`，否则返回 `false`。
     */
    ["=="](other: CurveKey): boolean;
    /**
     * 确定指定的 CurveKey 是否不等于当前 CurveKey。
     * @param other 用于与当前 CurveKey 比较的 CurveKey。
     * @returns 两个关键点不相等时返回 `true`，否则返回 `false`。
     */
    ["!="](other: CurveKey): boolean;
    /**
     * 创建当前 CurveKey 的独立副本，保留位置、值、切线和连续性。
     * @returns 新的 CurveKey 实例。
     */
    clone(): CurveKey;
    /**
     * 按位置将当前关键点与其他关键点比较。
     * @param other 要比较的 CurveKey。
     * @returns 当前位置大于 `other` 时返回 `1`，小于时返回 `-1`，相等时返回 `0`。
     */
    compareTo(other: CurveKey): number;
    /**
     * 确定指定的 CurveKey 是否等于当前 CurveKey。
     * @param other 用于与当前 CurveKey 比较的 CurveKey。
     * @returns 位置、值、入切线、出切线和连续性全部相等时返回 `true`，否则返回 `false`。
     */
    equals(other: CurveKey): boolean;
    /**
     * 返回当前 CurveKey 的 JSON 字符串表示。
     * @returns 包含当前关键点各属性的 JSON 字符串。
     */
    toString(): string;
    /**
     * 返回当前 CurveKey 的 JSON 表示形式。
     * @returns 包含位置、值、入/出切线和连续性字段的普通对象。
     */
    toJSON(): object;
}
export {};
