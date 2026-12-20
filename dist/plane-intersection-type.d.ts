import Enum from "@jyostudio/enum";
/**
 * 描述平面与边界体之间的相对位置或相交关系。
 * @enum
 */
declare const PlaneIntersectionType: typeof Enum & {
    readonly front: {
        readonly description: "front";
        valueOf(): 0;
    } & Enum;
    readonly back: {
        readonly description: "back";
        valueOf(): 1;
    } & Enum;
    readonly intersecting: {
        readonly description: "intersecting";
        valueOf(): 2;
    } & Enum;
};
/** `PlaneIntersectionType` 枚举实例类型，表示平面与边界体的相交关系。 */
type PlaneIntersectionType = InstanceType<typeof PlaneIntersectionType>;
export default PlaneIntersectionType;
