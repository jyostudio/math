import List from "@jyostudio/list";
import overload from "@jyostudio/overload";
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
     * 初始化空集合，并将列表的元素类型设为 CurveKey。
     */
    constructor() {
        super(CurveKey);
    }

    /**
     * 确定指定的 CurveKeyCollection 是否等于当前 CurveKeyCollection。
     * @param other 用于与当前集合比较的 CurveKeyCollection。
     * @returns 两个集合相等时返回 `true`，否则返回 `false`。
     */
    public ["=="](other: CurveKeyCollection): boolean;
    /**
     * 通过 `equals` 判断当前集合与指定集合是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个集合相等时返回 `true`，否则返回 `false`。
     */
    public ["=="](...params: any): any {
        return this.equals.apply(this, params);
    }

    /**
     * 确定指定的 CurveKeyCollection 是否不等于当前 CurveKeyCollection。
     * @param other 用于与当前集合比较的 CurveKeyCollection。
     * @returns 两个集合不相等时返回 `true`，否则返回 `false`。
     */
    public ["!="](other: CurveKeyCollection): boolean;
    /**
     * 通过取反 `equals` 的结果判断当前集合与指定集合是否不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个集合不相等时返回 `true`，否则返回 `false`。
     */
    public ["!="](...params: any): any {
        return !this.equals.apply(this, params);
    }

    /**
     * 创建当前集合的浅拷贝，按原顺序复制关键点引用。
     * @returns 包含相同 CurveKey 引用的新 CurveKeyCollection。
     */
    public clone(): CurveKeyCollection;
    /**
     * 创建当前集合的浅拷贝并按顺序加入全部关键点。
     * @param params 按重载签名接收的实参列表。
     * @returns 包含相同 CurveKey 引用的新 CurveKeyCollection。
     */
    public clone(...params: any): any {
        CurveKeyCollection.prototype.clone = overload([], function (this: CurveKeyCollection) {
            const newCurveKeyCollection = new CurveKeyCollection();
            newCurveKeyCollection.addRange(this);
            return newCurveKeyCollection;
        }).compile();

        return CurveKeyCollection.prototype.clone.apply(this, params);
    }

    /**
     * 确定当前集合与指定集合是否包含相同的关键点序列。
     * @param other 用于与当前集合比较的 CurveKeyCollection。
     * @returns 长度相同且对应位置的 CurveKey 引用相同或通过 `equals` 判断相等时返回 `true`，否则返回 `false`。
     */
    public equals(other: CurveKeyCollection): boolean;
    /**
     * 按顺序比较两个集合的长度和对应位置的关键点。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个集合相等时返回 `true`；实参不是 CurveKeyCollection 时返回 `false`。
     */
    public equals(...params: any): any {
        CurveKeyCollection.prototype.equals = overload([CurveKeyCollection], function (this: CurveKeyCollection, other) {
            const length = this.length;
            if (length !== other.length) return false;
            for (let i = 0; i < length; i++) {
                const a = this.get(i), b = other.get(i);
                if (a !== b && (!a || !b || !a.equals(b))) return false;
            }
            return true;
        }).any(() => false).compile();

        return CurveKeyCollection.prototype.equals.apply(this, params);
    }

    /**
     * 返回表示当前 CurveKeyCollection 的字符串。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前集合序列化后的 JSON 字符串。
     */
    public toString(...params: any): any {
        CurveKeyCollection.prototype.toString = overload([], function (this: CurveKeyCollection) {
            return JSON.stringify(this);
        }).compile();

        return CurveKeyCollection.prototype.toString.apply(this, params);
    }

    /**
     * 返回由各关键点 JSON 表示组成的数组；缺失的关键点以 `null` 占位。
     * @returns 当前集合的 JSON 兼容数组。
     */
    public toJSON(): object {
        return Array.from(this, key => key?.toJSON() ?? null);
    }
}
