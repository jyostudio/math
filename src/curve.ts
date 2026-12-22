import overload from "@jyostudio/overload";
import { lazyCheckSetterType } from "@jyostudio/overload/decorator";
import CurveContinuity from "./curve-continuity.js";
import CurveKeyCollection from "./curve-key-collection.js";
import type CurveKey from "./curve-key.js";
import CurveLoopType from "./curve-loop-type.js";
import CurveTangent from "./curve-tangent.js";
import { requireElement } from "./internal/list.js";

const CONSTRUCTOR_SYMBOL = Symbol("constructor");

/**
 * 在相邻关键点之间进行三次 Hermite 插值，计算给定位置对应的曲线值。
 * 当起始关键点使用阶跃连续性或两个关键点位置相等时，直接返回相应端点值。
 * @param prev 当前区间的起始关键点。
 * @param next 当前区间的结束关键点。
 * @param position 要计算的曲线位置。
 * @returns 插值得到的曲线值。
 */
function interpolate(prev: CurveKey, next: CurveKey, position: number): number {
    if (prev.continuity === CurveContinuity.step || next.position === prev.position) {
        return position >= next.position ? next.value : prev.value;
    }
    const t = (position - prev.position) / (next.position - prev.position);
    const ts = t * t, tss = ts * t;
    return (2 * tss - 3 * ts + 1) * prev.value + (tss - 2 * ts + t) * prev.tangentOut
        + (3 * ts - 2 * tss) * next.value + (tss - ts) * next.tangentIn;
}

/**
 * 计算曲线在指定位置的值；当位置超出首尾关键点范围时，按对应的前、后循环类型处理。
 * @param position 要计算的曲线位置。
 * @param first 第一个关键点。
 * @param last 最后一个关键点。
 * @param pre 起点之前的循环类型。
 * @param post 终点之后的循环类型。
 * @param sample 在首尾关键点范围内接收位置并返回采样值的回调函数。
 * @returns 经过循环延伸与采样后得到的曲线值。
 */
function evaluateKeys(position: number, first: CurveKey, last: CurveKey, pre: CurveLoopType, post: CurveLoopType,
                      sample: (position: number) => number): number {
    const before = position < first.position;
    if (!before && position <= last.position) return sample(position);
    const loop = before ? pre : post;
    if (loop === CurveLoopType.constant) return before ? first.value : last.value;
    if (loop === CurveLoopType.linear) {
        // 前延伸使用首关键点的入切线，后延伸使用末关键点的出切线，沿端点斜率线性外推。
        return before ? first.value - first.tangentIn * (first.position - position)
            : last.value + last.tangentOut * (position - last.position);
    }
    const period = last.position - first.position;
    if (period <= 0) return before ? first.value : last.value;
    const turns = (position - first.position) / period;
    const cycle = turns < 0 ? Math.ceil(turns) - 1 : Math.floor(turns);
    const t = loop === CurveLoopType.oscillate && cycle % 2 !== 0
        ? last.position - position + first.position + cycle * period
        : position - cycle * period;
    return loop === CurveLoopType.cycleOffset ? sample(t) + cycle * (last.value - first.value) : sample(t);
}

/**
 * 存储一组 CurveKey 关键点，并按前、后延伸循环策略计算曲线上任意位置的值。
 * @class
 */
export default class Curve {
    /**
     * 指定如何处理大于曲线最后一个关键点位置的位置。
     */
    #postLoop: CurveLoopType = null!;

    /**
     * 获取大于曲线最后一个关键点位置时的循环策略。
     * @returns 当前的后延伸循环类型。
     */
    public get postLoop(): CurveLoopType {
        return this.#postLoop;
    }

    /**
     * 设置大于曲线最后一个关键点位置时的循环策略。
     * @param value 新的后延伸循环类型。
     */
    @lazyCheckSetterType(() => CurveLoopType)
    public set postLoop(value: CurveLoopType) {
        this.#postLoop = value;
    }

    /**
     * 指定如何处理小于曲线第一个关键点位置的位置。
     */
    #preLoop: CurveLoopType = null!;

    /**
     * 获取小于曲线第一个关键点位置时的循环策略。
     * @returns 当前的前延伸循环类型。
     */
    public get preLoop(): CurveLoopType {
        return this.#preLoop;
    }

    /**
     * 设置小于曲线第一个关键点位置时的循环策略。
     * @param value 新的前延伸循环类型。
     */
    @lazyCheckSetterType(() => CurveLoopType)
    public set preLoop(value: CurveLoopType) {
        this.#preLoop = value;
    }

    /**
     * 构成曲线的关键点集合。
     */
    #keys: CurveKeyCollection = null!;

    /**
     * 获取构成曲线的关键点集合。
     * @returns 当前 Curve 的关键点集合。
     */
    public get keys(): CurveKeyCollection {
        return this.#keys;
    }

    /**
     * 获取指示曲线是否为常量的布尔值。
     * @returns 关键点数量不超过 1 时返回 `true`，否则返回 `false`。
     */
    public get isConstant(): boolean {
        return this.#keys.length <= 1;
    }

    /**
     * 创建默认的 Curve 实例：前、后循环类型均为 constant，并初始化空关键点集合。
     */
    constructor();
    /**
     * 按重载签名分发构造参数，并初始化曲线的延伸策略与关键点集合。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params: any) {
        Curve[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 配置按参数数量分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    private static [CONSTRUCTOR_SYMBOL](...params: any): void {
        Curve[CONSTRUCTOR_SYMBOL] = overload([], function (this: Curve) {
            this.#postLoop = CurveLoopType.constant;
            this.#preLoop = CurveLoopType.constant;
            this.#keys = new CurveKeyCollection();
        }).compile();

        return Curve[CONSTRUCTOR_SYMBOL].apply(this, params);
    }

    /**
     * 依次遍历曲线的后延伸循环类型和前延伸循环类型。
     * @returns 依次产出 `postLoop` 与 `preLoop` 的迭代器。
     */
    public *[Symbol.iterator](): IterableIterator<CurveLoopType | CurveKeyCollection> {
        yield this.#postLoop;
        yield this.#preLoop;
    }

    /**
     * 确定指定的 Curve 是否等于当前 Curve。
     * @param other 用于与当前 Curve 比较的 Curve。
     * @returns 两条曲线相等时返回 `true`，否则返回 `false`。
     */
    public ["=="](other: Curve): boolean;
    /**
     * 通过 `equals` 判断当前曲线与指定曲线是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线相等时返回 `true`；实参不是 `Curve` 时返回 `false`。
     */
    public ["=="](...params: any): any {
        return this.equals.apply(this, params);
    }

    /**
     * 确定指定的 Curve 是否不等于当前 Curve。
     * @param other 用于与当前 Curve 比较的 Curve。
     * @returns 两条曲线不相等时返回 `true`，否则返回 `false`。
     */
    public ["!="](other: Curve): boolean;
    /**
     * 通过取反 `equals` 的结果判断当前曲线与指定曲线是否不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线不相等时返回 `true`；实参不是 `Curve` 时返回 `true`。
     */
    public ["!="](...params: any): any {
        return !this.equals.apply(this, params);
    }

    /**
     * 创建当前 Curve 的副本，并复制前、后循环类型和全部关键点。
     * @returns 新的 Curve 实例。
     */
    public clone(): Curve;
    /**
     * 复制当前曲线的关键点集合与前、后循环类型。
     * @param params 按重载签名接收的实参列表。
     * @returns 新的 Curve 实例。
     */
    public clone(...params: any): any {
        Curve.prototype.clone = overload([], function (this: Curve) {
            const curve = new Curve();
            curve.#keys = this.#keys.clone();
            curve.#preLoop = this.#preLoop;
            curve.#postLoop = this.#postLoop;
            return curve;
        }).compile();

        return Curve.prototype.clone.apply(this, params);
    }

    /**
     * 为指定索引的关键点计算入切线和出切线，两者使用同一种切线类型。
     * @param keyIndex 关键点在 `keys` 集合中的索引（从 0 开始）。
     * @param tangentType 入切线和出切线共用的切线类型。
     */
    public computeTangent(keyIndex: number, tangentType: CurveTangent): void;
    /**
     * 为指定索引的关键点分别按指定类型计算入切线和出切线。
     * @param keyIndex 关键点在 `keys` 集合中的索引（从 0 开始）。
     * @param tangentInType 入切线的切线类型。
     * @param tangentOutType 出切线的切线类型。
     */
    public computeTangent(
        keyIndex: number,
        tangentInType: CurveTangent,
        tangentOutType: CurveTangent
    ): void;
    /**
     * 按重载签名分发切线计算参数；单类型重载会让入切线和出切线共用该切线类型。
     * @param params 按重载签名接收的实参列表。
     * @returns 分发调用后的返回值；重载处理函数本身不返回结果。
     */
    public computeTangent(...params: any): any {
        Curve.prototype.computeTangent = overload()
            .add([Number, CurveTangent], function (this: Curve, keyIndex, tangentType) {
                this.computeTangent(keyIndex, tangentType, tangentType);
            })
            .add([Number, CurveTangent, CurveTangent], function (this: Curve, keyIndex, tangentInType, tangentOutType) {
                const keys = this.#keys;
                const key = requireElement(keys.get(keyIndex));

                let p0, p, p1;
                p0 = p = p1 = key.position;

                let v0, v, v1;
                v0 = v = v1 = key.value;

                if (keyIndex > 0) {
                    const prev = requireElement(keys.get(keyIndex - 1));
                    p0 = prev.position;
                    v0 = prev.value;
                }

                const keyLength = keys.length;
                if (keyIndex < keyLength - 1) {
                    const next = requireElement(keys.get(keyIndex + 1));
                    p1 = next.position;
                    v1 = next.value;
                }

                switch (tangentInType) {
                    case CurveTangent.flat:
                        key.tangentIn = 0;
                        break;
                    case CurveTangent.linear:
                        key.tangentIn = v - v0;
                        break;
                    case CurveTangent.smooth:
                        const pn = p1 - p0;
                        if (Math.abs(pn) < Number.EPSILON) {
                            key.tangentIn = 0;
                        } else {
                            key.tangentIn = (v1 - v0) * ((p - p0) / pn);
                        }
                        break;
                }

                switch (tangentOutType) {
                    case CurveTangent.flat:
                        key.tangentOut = 0;
                        break;
                    case CurveTangent.linear:
                        key.tangentOut = v1 - v;
                        break;
                    case CurveTangent.smooth:
                        const pn = p1 - p0;
                        if (Math.abs(pn) < Number.EPSILON) {
                            key.tangentOut = 0;
                        } else {
                            key.tangentOut = (v1 - v0) * ((p1 - p) / pn);
                        }
                        break;
                }
            }).compile();

        return Curve.prototype.computeTangent.apply(this, params);
    }

    /**
     * 为当前曲线中所有关键点计算切线，入切线和出切线使用同一种切线类型。
     * @param tangentType 入切线和出切线共用的切线类型。
     */
    public computeTangents(tangentType: CurveTangent): void;
    /**
     * 为当前曲线中所有关键点分别按指定类型计算入切线和出切线。
     * @param tangentInType 入切线的切线类型。
     * @param tangentOutType 出切线的切线类型。
     */
    public computeTangents(
        tangentInType: CurveTangent,
        tangentOutType: CurveTangent
    ): void;
    /**
     * 按重载签名分发全曲线切线计算参数；单类型重载会让入切线和出切线共用该切线类型。
     * @param params 按重载签名接收的实参列表。
     * @returns 分发调用后的返回值；重载处理函数本身不返回结果。
     */
    public computeTangents(...params: any): any {
        Curve.prototype.computeTangents = overload()
            .add([CurveTangent], function (this: Curve, tangentType) {
                this.computeTangents(tangentType, tangentType);
            })
            .add([CurveTangent, CurveTangent], function (this: Curve, tangentInType, tangentOutType) {
                for (let i = 0; i < this.#keys.length; ++i) {
                    this.computeTangent(i, tangentInType, tangentOutType);
                }
            }).compile();

        return Curve.prototype.computeTangents.apply(this, params);
    }

    /**
     * 对位置严格递增的关键帧创建独立采样快照。重复命中同一区间为 O(1)，随机查找为 O(log n)。
     * 原曲线后续编辑不会影响快照，编辑完成后需重新创建采样器。
     * @returns 接收曲线位置并返回对应曲线值的采样函数；传入非有限位置时会抛出 `RangeError`。
     */
    createSampler(): (position: number) => number {
        const keys = Array.from(this.#keys, key => requireElement(key).clone());
        for (let i = 0; i < keys.length; i++) {
            if (!Number.isFinite(keys[i].position) || (i > 0 && keys[i - 1].position >= keys[i].position)) {
                throw new RangeError('采样快照需要按位置严格递增的有限关键帧。');
            }
        }
        const pre = this.preLoop, post = this.postLoop;
        let index = 1;
        /**
         * 在关键帧快照中定位包含指定位置的相邻关键点区间，并进行插值取样。
         * 仅由外层采样函数在位置有限且关键点数量不少于 2 时调用。
         * @param position 要采样的曲线位置，应位于首尾关键点范围内。
         * @returns 通过相邻关键帧插值得到的曲线值。
         */
        const sample = (position: number) => {
            if (position > keys[index].position || position < keys[index - 1].position) {
                let lo = 1, hi = keys.length - 1;
                while (lo < hi) {
                    const mid = lo + Math.floor((hi - lo) / 2);
                    if (keys[mid].position < position) lo = mid + 1;
                    else hi = mid;
                }
                index = lo;
            }
            return interpolate(keys[index - 1], keys[index], position);
        };
        return (position: number) => {
            if (!Number.isFinite(position)) throw new RangeError('采样位置必须有限。');
            if (keys.length < 2) return keys[0]?.value ?? 0;
            return evaluateKeys(position, keys[0], keys[keys.length - 1], pre, post, sample);
        };
    }

    /**
     * 查找 Curve 上某个位置的值。
     * @param position Curve 上的位置。
     * @returns 查找到的值。
     */
    public evaluate(position: number): number;
    /**
     * 按重载签名分发位置求值：空曲线返回 0，单关键点曲线返回该点值，多关键点曲线按当前顺序采样。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定位置处的曲线值。
     */
    public evaluate(...params: any): any {
        Curve.prototype.evaluate = overload([Number], function (this: Curve, position) {
            const keys = this.#keys;
            const length = keys.length;
            if (length === 0) return 0;

            const get = keys.get;
            const first = requireElement(get(0));
            if (length === 1) return first.value;
            const last = requireElement(get(length - 1));
            return evaluateKeys(position, first, last, this.preLoop, this.postLoop, t => {
                // 可变列表允许乱序插入，按当前顺序选择第一个匹配区间。
                let prev = first;
                for (let i = 1; i < length; ++i) {
                    const next = i === length - 1 ? last : requireElement(get(i));
                    if (next.position >= t) return interpolate(prev, next, t);
                    prev = next;
                }
                return 0;
            });
        }).compile();

        return Curve.prototype.evaluate.apply(this, params);
    }

    /**
     * 确定指定的 Curve 是否等于当前 Curve。
     * @param value 用于与当前 Curve 比较的 Curve。
     * @returns 两条曲线的前、后循环类型相同且关键点集合相等时返回 `true`，否则返回 `false`。
     */
    public equals(value: Curve): boolean;
    /**
     * 比较当前曲线与指定曲线的前、后循环类型及关键点集合。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线相等时返回 `true`；实参不是 `Curve` 时返回 `false`。
     */
    public equals(...params: any): any {
        Curve.prototype.equals = overload([Curve], function (this: Curve, other) {
            return this.#postLoop === other.#postLoop && this.#preLoop === other.#preLoop && this.#keys.equals(other.#keys);
        }).any(() => false).compile();

        return Curve.prototype.equals.apply(this, params);
    }

    /**
     * 返回当前 Curve 的 JSON 字符串表示。
     * @returns 包含当前曲线各属性的 JSON 字符串。
     */
    public toString(): string;
    /**
     * 通过 JSON 序列化生成当前曲线的字符串表示。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前曲线的 JSON 字符串。
     */
    public toString(...params: any): any {
        Curve.prototype.toString = overload([], function (this: Curve) {
            return JSON.stringify(this);
        }).compile();

        return Curve.prototype.toString.apply(this, params);
    }

    /**
     * 返回当前 Curve 的 JSON 表示形式。
     * @returns 包含前延伸循环类型、后延伸循环类型和关键点集合的普通对象。
     */
    public toJSON(): object {
        return {
            /** 后延伸循环类型。 */
            postLoop: this.#postLoop,
            /** 前延伸循环类型。 */
            preLoop: this.#preLoop,
            /** 当前曲线的关键点集合。 */
            keys: this.#keys
        };
    }
}
