import { Quaternion } from "./quaternion.js";

/** 右手系的六种内禀旋转顺序，字母表示依次绕随物体转动的局部轴旋转。 */
export const EulerOrder = Object.freeze({
    /** 依次绕局部 X、Y、Z 轴旋转。 */
    XYZ: "XYZ",
    /** 依次绕局部 X、Z、Y 轴旋转。 */
    XZY: "XZY",
    /** 依次绕局部 Y、X、Z 轴旋转。 */
    YXZ: "YXZ",
    /** 依次绕局部 Y、Z、X 轴旋转。 */
    YZX: "YZX",
    /** 依次绕局部 Z、X、Y 轴旋转。 */
    ZXY: "ZXY",
    /** 依次绕局部 Z、Y、X 轴旋转。 */
    ZYX: "ZYX"
} as const);

/** 可直接使用大写顺序字符串或 EulerOrder 的对应成员。 */
export type EulerOrder = keyof typeof EulerOrder;

/**
 * 欧拉角（弧度）。x、y、z 始终对应各自的轴，与书写顺序无关。
 * 例如 YXZ 对应 createFromYawPitchRoll(y, x, z)，对行向量依次应用 Z、X、Y 矩阵。
 */
export class Euler {
    /**
     * 构造欧拉角，默认三个角均为零，顺序为 XYZ。
     * @param x 绕 X 轴的旋转角，单位为弧度，默认为 0。
     * @param y 绕 Y 轴的旋转角，单位为弧度，默认为 0。
     * @param z 绕 Z 轴的旋转角，单位为弧度，默认为 0。
     * @param order 内禀旋转顺序，默认为 `EulerOrder.XYZ`；无效顺序会抛出 `RangeError`。
     */
    constructor(
        /** 绕 X 轴的旋转角（弧度）。 */
        public x = 0,
        /** 绕 Y 轴的旋转角（弧度）。 */
        public y = 0,
        /** 绕 Z 轴的旋转角（弧度）。 */
        public z = 0,
        /** 内禀旋转顺序，默认为 `EulerOrder.XYZ`。 */
        public order: EulerOrder = EulerOrder.XYZ
    ) {
        if (!Object.prototype.hasOwnProperty.call(EulerOrder, order)) throw new RangeError("无效的欧拉角顺序");
    }

    /**
     * 将当前欧拉角按其 `order` 指定的内禀顺序转换为单位四元数。
     * @param result 可选的输出四元数；传入时写入该对象并返回它，省略时返回新实例。
     * @returns 转换得到的单位四元数。
     */
    public toQuaternion(result?: Quaternion): Quaternion {
        return Quaternion.fromEuler(this, result);
    }

    /**
     * 从旋转四元数提取指定内禀顺序的欧拉角（弧度），万向锁时最后一个角为零。
     * @param value 用于提取欧拉角的旋转四元数。
     * @param order 内禀旋转顺序，默认为 `EulerOrder.XYZ`。
     * @param result 可选的输出欧拉角对象；传入时写入该对象并返回它，省略时返回新实例。
     * @returns 提取得到的欧拉角对象。
     */
    public static fromQuaternion(value: Quaternion, order: EulerOrder = EulerOrder.XYZ, result?: Euler): Euler {
        return Quaternion.toEuler(value, order, result);
    }
}

export default Euler;
