import Enum from "@jyostudio/enum";

/**
 * 定义曲线上相邻关键点之间的连续性类型。
 * @enum
 */
const CurveContinuity = Enum.define({
    /**
     * 在相邻关键点之间采用平滑插值。
     */
    smooth: 0,

    /**
     * 不在相邻关键点之间插值；位置达到下一个关键点之前保持前一个关键点的值。
     */
    step: 1
});

/** `CurveContinuity` 枚举实例类型，表示关键点线段的连续性。 */
type CurveContinuity = InstanceType<typeof CurveContinuity>;
export default CurveContinuity;
