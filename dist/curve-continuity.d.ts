import Enum from "@jyostudio/enum";
/**
 * 定义曲线上相邻关键点之间的连续性类型。
 * @enum
 */
declare const CurveContinuity: typeof Enum & {
    readonly smooth: {
        readonly description: "smooth";
        valueOf(): 0;
    } & Enum;
    readonly step: {
        readonly description: "step";
        valueOf(): 1;
    } & Enum;
};
/** `CurveContinuity` 枚举实例类型，表示关键点线段的连续性。 */
type CurveContinuity = InstanceType<typeof CurveContinuity>;
export default CurveContinuity;
