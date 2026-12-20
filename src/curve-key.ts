import overload from "@jyostudio/overload";
import { checkSetterType, lazyCheckSetterType } from "@jyostudio/overload/decorator";
import CurveContinuity from "./curve-continuity.js";

const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 表示多点曲线中的一个关键点，保存位置、值、入/出切线及连续性。
 * @class
 */
export default class CurveKey {
    /**
     * 描述当前关键点到下一个关键点的线段采用平滑插值还是阶跃形式。
     */
    #continuity: CurveContinuity = null!;

    /**
     * 获取当前关键点的连续性类型。
     * @returns 当前关键点的 CurveContinuity 值。
     */
    public get continuity(): CurveContinuity {
        return this.#continuity;
    }

    /**
     * 设置当前关键点的连续性类型。
     * @param value 新的连续性类型。
     */
    @lazyCheckSetterType(() => CurveContinuity)
    public set continuity(value: CurveContinuity) {
        this.#continuity = value;
    }

    /**
     * 表示曲线从前一个关键点接近当前关键点时使用的入切线值。
     */
    #tangentIn = 0;

    /**
     * 获取当前关键点的入切线值。
     * @returns 从前一个关键点接近当前点时的切线值。
     */
    public get tangentIn(): number {
        return this.#tangentIn;
    }

    /**
     * 设置当前关键点的入切线值。
     * @param value 新的入切线值。
     */
    @checkSetterType(Number)
    public set tangentIn(value: number) {
        this.#tangentIn = value;
    }

    /**
     * 表示曲线从当前关键点离开并接近下一个关键点时的出切线值。
     */
    #tangentOut = 0;

    /**
     * 获取当前关键点的出切线值。
     * @returns 从当前点离开并接近下一个点时的切线值。
     */
    public get tangentOut(): number {
        return this.#tangentOut;
    }

    /**
     * 设置当前关键点的出切线值。
     * @param value 新的出切线值。
     */
    @checkSetterType(Number)
    public set tangentOut(value: number) {
        this.#tangentOut = value;
    }

    /**
     * 当前关键点的曲线值。
     */
    #value = 0;

    /**
     * 获取当前关键点的曲线值。
     * @returns 当前关键点的值。
     */
    public get value(): number {
        return this.#value;
    }

    /**
     * 设置当前关键点的曲线值。
     * @param value 新的曲线值。
     */
    @checkSetterType(Number)
    public set value(value: number) {
        this.#value = value;
    }

    /**
     * 当前关键点在曲线上的位置。
     */
    #position = 0;

    /**
     * 获取当前关键点在曲线上的位置。
     * @returns 当前关键点的位置。
     */
    public get position(): number {
        return this.#position;
    }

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
    constructor(
        position: number,
        value: number,
        tangentIn: number,
        tangentOut: number
    );
    /**
     * 初始化新的 CurveKey 实例，使用指定的入切线、出切线和连续性。
     * @param position 关键点在曲线上的位置。
     * @param value 关键点的曲线值。
     * @param tangentIn 从前一个关键点接近当前点时的入切线值。
     * @param tangentOut 从当前点离开并接近下一个点时的出切线值。
     * @param continuity 关键点的连续性类型。
     */
    constructor(
        position: number,
        value: number,
        tangentIn: number,
        tangentOut: number,
        continuity: CurveContinuity
    );
    /**
     * 按重载签名分发构造参数，并初始化关键点的位置、值、切线和连续性。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        CurveKey[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 配置按参数数量和类型分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        CurveKey[CONSTRUCTOR_SYMBOL] = overload()
            .add([Number, Number], function (this: CurveKey, position, value) {
                this.#continuity = CurveContinuity.smooth;
                this.#tangentIn = 0;
                this.#tangentOut = 0;
                this.#value = value;
                this.#position = position;
            })
            .add([Number, Number, Number, Number], function (this: CurveKey, position, value, tangentIn, tangentOut) {
                this.#continuity = CurveContinuity.smooth;
                this.#tangentIn = tangentIn;
                this.#tangentOut = tangentOut;
                this.#value = value;
                this.#position = position;
            })
            .add([Number, Number, Number, Number, CurveContinuity], function (this: CurveKey, position, value, tangentIn, tangentOut, continuity) {
                this.#continuity = continuity;
                this.#tangentIn = tangentIn;
                this.#tangentOut = tangentOut;
                this.#value = value;
                this.#position = position;
            }).compile();

        return CurveKey[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 按连续性、位置、入切线、出切线和值的顺序遍历当前关键点的状态。
     * @returns 依次产出当前关键点属性的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<CurveContinuity | number | null> {
        yield this.#continuity;
        yield this.#position;
        yield this.#tangentIn;
        yield this.#tangentOut;
        yield this.#value;
    }

    /**
     * 确定指定的 CurveKey 是否等于当前 CurveKey。
     * @param other 用于与当前 CurveKey 比较的 CurveKey。
     * @returns 两个关键点相等时返回 `true`，否则返回 `false`。
     */
    public ["=="](other: CurveKey): boolean;
    /**
     * 通过 `equals` 判断当前关键点与指定关键点是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个关键点相等时返回 `true`，否则返回 `false`。
     */
    public ["=="](...params: any): any {
        return this.equals.apply(this, params);
    }

    /**
     * 确定指定的 CurveKey 是否不等于当前 CurveKey。
     * @param other 用于与当前 CurveKey 比较的 CurveKey。
     * @returns 两个关键点不相等时返回 `true`，否则返回 `false`。
     */
    public ["!="](other: CurveKey): boolean;
    /**
     * 通过取反 `equals` 的结果判断当前关键点与指定关键点是否不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个关键点不相等时返回 `true`，否则返回 `false`。
     */
    public ["!="](...params: any): any {
        return !this.equals.apply(this, params);
    }

    /**
     * 创建当前 CurveKey 的独立副本，保留位置、值、切线和连续性。
     * @returns 新的 CurveKey 实例。
     */
    public clone(): CurveKey;
    /**
     * 使用当前关键点的全部属性创建新实例。
     * @param params 按重载签名接收的实参列表。
     * @returns 新的 CurveKey 实例。
     */
    public clone(...params: any): any {
        CurveKey.prototype.clone = overload([], function (this: CurveKey) {
            return new CurveKey(this.#position, this.#value, this.#tangentIn, this.#tangentOut, this.#continuity);
        }).compile();

        return CurveKey.prototype.clone.apply(this, params);
    }

    /**
     * 按位置将当前关键点与其他关键点比较。
     * @param other 要比较的 CurveKey。
     * @returns 当前位置大于 `other` 时返回 `1`，小于时返回 `-1`，相等时返回 `0`。
     */
    public compareTo(other: CurveKey): number;
    /**
     * 比较当前关键点与指定关键点的位置。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前位置大于、等于或小于指定位置时分别返回 `1`、`0` 或 `-1`。
     */
    public compareTo(...params: any): any {
        CurveKey.prototype.compareTo = overload([CurveKey], function (this: CurveKey, other) {
            if (this.#position > other.#position) return 1;
            else if (this.#position < other.#position) return -1;
            else return 0;
        }).compile();

        return CurveKey.prototype.compareTo.apply(this, params);
    }

    /**
     * 确定指定的 CurveKey 是否等于当前 CurveKey。
     * @param other 用于与当前 CurveKey 比较的 CurveKey。
     * @returns 位置、值、入切线、出切线和连续性全部相等时返回 `true`，否则返回 `false`。
     */
    public equals(other: CurveKey): boolean;
    /**
     * 比较当前关键点与指定关键点的全部属性是否严格相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 全部属性相等时返回 `true`；实参不是 CurveKey 时返回 `false`。
     */
    public equals(...params: any): any {
        CurveKey.prototype.equals = overload([CurveKey], function (this: CurveKey, other) {
            return (this.#position === other.#position) &&
                (this.#value === other.#value) &&
                (this.#tangentIn === other.#tangentIn) &&
                (this.#tangentOut === other.#tangentOut) &&
                (this.#continuity === other.#continuity);
        }).any(() => false).compile();

        return CurveKey.prototype.equals.apply(this, params);
    }

    /**
     * 返回当前 CurveKey 的 JSON 字符串表示。
     * @returns 包含当前关键点各属性的 JSON 字符串。
     */
    public toString(): string;
    /**
     * 通过 JSON 序列化生成当前关键点的字符串表示。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前关键点的 JSON 字符串。
     */
    public toString(...params: any): any {
        CurveKey.prototype.toString = overload([], function (this: CurveKey) {
            return JSON.stringify(this);
        }).compile();

        return CurveKey.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 CurveKey 的 JSON 表示形式。
     * @returns 包含位置、值、入/出切线和连续性字段的普通对象。
     */
    public toJSON(): object {
        return {
            /** 关键点在曲线上的位置。 */
            position: this.#position,
            /** 关键点的曲线值。 */
            value: this.#value,
            /** 从前一个关键点接近当前点时的入切线值。 */
            tangentIn: this.#tangentIn,
            /** 从当前点离开并接近下一个点时的出切线值。 */
            tangentOut: this.#tangentOut,
            /** 当前关键点的连续性类型。 */
            continuity: this.#continuity
        };
    }
}
