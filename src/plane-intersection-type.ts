import Enum from "@jyostudio/enum";

/**
 * 描述平面与边界体之间的相对位置或相交关系。
 * @enum
 */
const PlaneIntersectionType = Enum.define({
    /**
     * 无交集，边界体位于平面的正半空间。
     */
    front: 0,

    /**
     * 无交集，边界体位于平面的负半空间。
     */
    back: 1,

    /**
     * 边界体与平面相交。
     */
    intersecting: 2
});

/** `PlaneIntersectionType` 枚举实例类型，表示平面与边界体的相交关系。 */
type PlaneIntersectionType = InstanceType<typeof PlaneIntersectionType>;
export default PlaneIntersectionType;
