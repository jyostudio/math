import Enum from "@jyostudio/enum";

/**
 * 定义如何求取曲线起点之前或终点之后位置的值。
 * @enum
 */
const CurveLoopType = Enum.define({
    /**
     * 起点之前取第一个关键点的值，终点之后取最后一个关键点的值。
     */
    constant: 0,

    /**
     * 越过端点的位置绕回曲线的另一侧，按关键帧区间周期重复。
     */
    cycle: 1,

    /**
     * 越过端点的位置绕回曲线的另一侧并重复，同时按首尾关键点差值进行偏移：
     * 偏移量等于最后一个关键点与第一个关键点的值之差乘以环绕次数；
     * 位置在起点之前时减去偏移量，在终点之后时加上偏移量。
     */
    cycleOffset: 2,

    /**
     * 越过端点的位置在曲线两侧之间来回反射。
     */
    oscillate: 3,

    /**
     * 使用线性外推求取端点之外的值。
     */
    linear: 4
});

/** `CurveLoopType` 枚举实例类型，表示曲线端点之外的求值策略。 */
type CurveLoopType = InstanceType<typeof CurveLoopType>;
export default CurveLoopType;
