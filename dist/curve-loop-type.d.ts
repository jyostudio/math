import Enum from "@jyostudio/enum";
/**
 * 定义如何求取曲线起点之前或终点之后位置的值。
 * @enum
 */
declare const CurveLoopType: typeof Enum & {
    readonly constant: {
        readonly description: "constant";
        valueOf(): 0;
    } & Enum;
    readonly cycle: {
        readonly description: "cycle";
        valueOf(): 1;
    } & Enum;
    readonly cycleOffset: {
        readonly description: "cycleOffset";
        valueOf(): 2;
    } & Enum;
    readonly oscillate: {
        readonly description: "oscillate";
        valueOf(): 3;
    } & Enum;
    readonly linear: {
        readonly description: "linear";
        valueOf(): 4;
    } & Enum;
};
/** `CurveLoopType` 枚举实例类型，表示曲线端点之外的求值策略。 */
type CurveLoopType = InstanceType<typeof CurveLoopType>;
export default CurveLoopType;
