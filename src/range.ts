/** 闭区间。相切区间的交集是零长度区间，分离时返回 null。 */
export class Range {
    /**
     * 构造闭区间 `[min, max]`。
     * @param min 区间下界（包含）。
     * @param max 区间上界（包含），必须满足 `min ≤ max`。
     */
    constructor(
        /** 区间下界（包含）。 */
        readonly min: number,
        /** 区间上界（包含）。 */
        readonly max: number
    ) {
        if (!(min <= max)) throw new RangeError('需要 min ≤ max。');
        Object.freeze(this);
    }
    /**
     * 读取区间长度。
     * @returns 上界减下界得到的非负宽度。
     */
    get length() { return this.max - this.min; }
    /**
     * 判断数值是否落在闭区间内。
     * @param value 待判断的数值。
     * @returns 位于 `[min, max]` 内（含端点）时为 `true`，否则为 `false`。
     */
    contains(value: number) { return value >= this.min && value <= this.max; }
    /**
     * 将数值限制到区间范围内。
     * @param value 待限制的数值。
     * @returns 不小于 `min` 且不大于 `max` 的结果。
     */
    clamp(value: number) { return Math.min(this.max, Math.max(this.min, value)); }
    /**
     * 判断两个闭区间是否相交（含端点相切）。
     * @param other 另一个区间。
     * @returns 有公共部分或端点相切时为 `true`，否则为 `false`。
     */
    intersects(other: Range) { return this.max >= other.min && this.min <= other.max; }
    /**
     * 求两个闭区间的交集。
     * @param other 另一个区间。
     * @returns 相交时返回新的交集区间（相切时为零长度区间），分离时返回 `null`。
     */
    intersection(other: Range): Range | null {
        return this.intersects(other) ? new Range(Math.max(this.min, other.min), Math.min(this.max, other.max)) : null;
    }
    /**
     * 返回包含两个区间的最小连续区间。
     * @param other 另一个区间。
     * @returns 包含当前区间与 `other` 的新区间。
     */
    union(other: Range) { return new Range(Math.min(this.min, other.min), Math.max(this.max, other.max)); }
    /**
     * 按参数在区间内线性插值。
     * @param t 插值系数，`0` 对应 `min`，`1` 对应 `max`。
     * @returns 插值结果 `min + t * length`。
     */
    lerp(t: number) { return this.min + t * this.length; }
    /**
     * 求数值在区间内的归一化位置，区间退化为点时返回 0。
     * @param value 待归一化的数值。
     * @returns `(value - min) / length`；当 `min === max` 时返回 `0`。
     */
    inverseLerp(value: number) { return this.min === this.max ? 0 : (value - this.min) / this.length; }
}
