import Enum from "@jyostudio/enum";
/**
 * 描述一个边界体与另一个边界体的包含或相交关系。
 * @enum
 */
declare const ContainmentType: typeof Enum & {
    readonly disjoint: {
        readonly description: "disjoint";
        valueOf(): 0;
    } & Enum;
    readonly contains: {
        readonly description: "contains";
        valueOf(): 1;
    } & Enum;
    readonly intersects: {
        readonly description: "intersects";
        valueOf(): 2;
    } & Enum;
};
/** `ContainmentType` 枚举实例类型，表示边界体的包含或相交关系。 */
type ContainmentType = InstanceType<typeof ContainmentType>;
export default ContainmentType;
