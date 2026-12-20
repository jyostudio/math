import List from "@jyostudio/list";
import CurveKey from "./curve-key.js";
/**
 * 表示由关键点（CurveKey）组成的有序集合，供曲线存储并管理关键帧。
 * @class
 */
export default class CurveKeyCollection extends List<CurveKey> {
    /**
     * 创建空的 CurveKeyCollection 实例。
     */
    constructor();
    /**
     * 确定指定的 CurveKeyCollection 是否等于当前 CurveKeyCollection。
     * @param other 用于与当前集合比较的 CurveKeyCollection。
     * @returns 两个集合相等时返回 `true`，否则返回 `false`。
     */
    ["=="](other: CurveKeyCollection): boolean;
    /**
     * 确定指定的 CurveKeyCollection 是否不等于当前 CurveKeyCollection。
     * @param other 用于与当前集合比较的 CurveKeyCollection。
     * @returns 两个集合不相等时返回 `true`，否则返回 `false`。
     */
    ["!="](other: CurveKeyCollection): boolean;
    /**
     * 创建当前集合的浅拷贝，按原顺序复制关键点引用。
     * @returns 包含相同 CurveKey 引用的新 CurveKeyCollection。
     */
    clone(): CurveKeyCollection;
    /**
     * 确定当前集合与指定集合是否包含相同的关键点序列。
     * @param other 用于与当前集合比较的 CurveKeyCollection。
     * @returns 长度相同且对应位置的 CurveKey 引用相同或通过 `equals` 判断相等时返回 `true`，否则返回 `false`。
     */
    equals(other: CurveKeyCollection): boolean;
    /**
     * 返回表示当前 CurveKeyCollection 的字符串。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前集合序列化后的 JSON 字符串。
     */
    toString(...params: any): any;
    /**
     * 返回由各关键点 JSON 表示组成的数组；缺失的关键点以 `null` 占位。
     * @returns 当前集合的 JSON 兼容数组。
     */
    toJSON(): object;
}
