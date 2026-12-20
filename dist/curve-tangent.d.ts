import Enum from "@jyostudio/enum";
/**
 * 指定 Curve 中关键点切线的计算类型。
 * @enum
 */
declare const CurveTangent: typeof Enum & {
    readonly flat: {
        readonly description: "flat";
        valueOf(): 0;
    } & Enum;
    readonly linear: {
        readonly description: "linear";
        valueOf(): 1;
    } & Enum;
    readonly smooth: {
        readonly description: "smooth";
        valueOf(): 2;
    } & Enum;
};
/** `CurveTangent` 枚举实例类型，表示关键点切线的计算方式。 */
type CurveTangent = InstanceType<typeof CurveTangent>;
export default CurveTangent;
