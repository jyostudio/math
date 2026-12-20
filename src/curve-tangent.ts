import Enum from "@jyostudio/enum";

/**
 * 指定 Curve 中关键点切线的计算类型。
 * @enum
 */
const CurveTangent = Enum.define({
    /**
     * 切线始终为零。
     */
    flat: 0,

    /**
     * 线性切线取当前关键点值与相邻关键点值之差。
     * 对于内部关键点 `i`，`tangentIn = keys[i].value - keys[i - 1].value`，
     * `tangentOut = keys[i + 1].value - keys[i].value`；缺少相邻点时对应切线为零。
     */
    linear: 1,

    /**
     * 平滑切线利用相邻关键点的值和位置，使入切线与出切线平滑过渡。
     * 对于存在前后相邻点的内部关键点 `i`：
     * `tangentIn = (keys[i + 1].value - keys[i - 1].value) * ((keys[i].position - keys[i - 1].position) / (keys[i + 1].position - keys[i - 1].position))`，
     * `tangentOut = (keys[i + 1].value - keys[i - 1].value) * ((keys[i + 1].position - keys[i].position) / (keys[i + 1].position - keys[i - 1].position))`；
     * 边界关键点的缺失邻居按当前点处理，位置跨度过小时对应切线为零。
     */
    smooth: 2
});

/** `CurveTangent` 枚举实例类型，表示关键点切线的计算方式。 */
type CurveTangent = InstanceType<typeof CurveTangent>;
export default CurveTangent;
