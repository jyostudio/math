import Enum from "@jyostudio/enum";

/**
 * 描述一个边界体与另一个边界体的包含或相交关系。
 * @enum
 */
const ContainmentType = Enum.define({
    /**
     * 边界体互不重叠。
     */
    disjoint: 0,

    /**
     * 一个边界体完全包含另一个边界体。
     */
    contains: 1,

    /**
     * 边界体部分重叠。
     */
    intersects: 2
});

/** `ContainmentType` 枚举实例类型，表示边界体的包含或相交关系。 */
type ContainmentType = InstanceType<typeof ContainmentType>;
export default ContainmentType;
