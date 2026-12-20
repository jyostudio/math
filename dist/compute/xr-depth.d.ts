import type { EyeView } from '../xr/view.js';
import type { XRDepthKind, XRDepthMap } from '../xr/depth.js';
import { type XRNativeTransformLike } from '../xr/tracking.js';
/** 可写的浮点点云存储类型。 */
type Points = Float32Array | Float64Array;
/** 点云计算可写入的目标：浮点数组或带显式尺寸的点云缓冲区。 */
type Output = Points | XRPointCloudBuffer;
/** 可由射线表处理的传感器深度类型，不含归一化设备 Z。 */
type SensorKind = Exclude<XRDepthKind, 'device'>;
/** `XRDepthBuffer` 按宽高构造时允许覆盖的深度图字段。 */
type DepthOptions = Omit<XRDepthMap, 'width' | 'height' | 'data' | 'kind'>;
/** 紧密 XYZ 世界点云。允许包装较长的现有视图，仅写入前 width × height 个点。 */
export declare class XRPointCloudBuffer {
    /** 图像宽度（像素），用于计算点云容量与 `count`。 */
    readonly width: number;
    /** 图像高度（像素），用于计算点云容量与 `count`。 */
    readonly height: number;
    /** 可写的紧密世界坐标点云，至少包含 `width * height * 3` 个元素。 */
    readonly data: Points;
    /**
     * 获取点云中的顶点总数。
     * @returns 像素总数 `width * height`，也是有效顶点数。
     */
    get count(): number;
    /**
     * 创建点云缓冲区，可包装已有数组或分配新的 `Float32Array`。
     * @param width 点云对应图像的宽度（像素），同时作为只读尺寸字段。
     * @param height 点云对应图像的高度（像素），同时作为只读尺寸字段。
     * @param data 可选的点云存储数组，长度至少为 `width * height * 3`；传入时零复制复用，缺省分配 `Float32Array`。
     */
    constructor(
    /** 图像宽度（像素），用于计算点云容量与 `count`。 */
    width: number, 
    /** 图像高度（像素），用于计算点云容量与 `count`。 */
    height: number, data?: Points);
}
/** 可复用的深度图。默认分配 f32；传入受支持的 TypedArray 时零复制，调用方负责其生命周期。 */
export declare class XRDepthBuffer implements XRDepthMap {
    /** 深度图宽度（像素）。 */
    readonly width: number;
    /** 深度图高度（像素）。 */
    readonly height: number;
    /** 深度原始值存储；保留传入的 `Uint16Array`、`Float32Array` 或 `Float64Array`，其它数组转为 `Float64Array`。 */
    readonly data: Uint16Array | Points;
    /** 深度值语义：设备 Z、轴向米或径向米。 */
    readonly kind: XRDepthKind;
    /** 每行元素数，缺省等于 `width`。 */
    readonly stride: number;
    /** 原始深度值到米的换算比例，缺省为 `1`。 */
    readonly rawValueToMeters: number;
    /** 可选的无效像素原始标记值。 */
    readonly invalidValue?: number;
    /** 可选的视图 UV 到深度纹理 UV 的变换。 */
    readonly normDepthBufferFromNormView?: XRNativeTransformLike;
    /**
     * 从现有深度图对象创建缓冲区，并复用其数据数组。
     * @param map 提供尺寸、深度类型、数据及可选配置的深度图。
     */
    constructor(map: XRDepthMap);
    /**
     * 按宽高、深度类型和可选配置创建可复用的深度缓冲区。
     * @param width 深度图宽度（像素），须为正安全整数。
     * @param height 深度图高度（像素），须为正安全整数。
     * @param data 可选的原始深度数组；缺省按行步长布局分配 `Float32Array`，传入时零复制复用。
     * @param kind 深度类型，缺省为 `axial`。
     * @param options 可选的行步长、原始值比例、无效标记和 UV 变换。
     */
    constructor(width: number, height: number, data?: Uint16Array | Points, kind?: XRDepthKind, options?: DepthOptions);
}
/**
 * 像素中心对应的相机空间射线，支持轴向（z = -1）和径向（长度 = 1）传感器。
 * 普通离轴透视的轴向表只存 width + height 个系数。位姿、比例和无效标记按帧读取。
 * 设备 Z 需要逐点齐次除法，由 XRDepthProcessor 直接处理，不使用射线表。
 */
export declare class XRDepthLUT {
    #private;
    /** 深度图宽度（像素），同时作为只读字段和射线表的列数。 */
    readonly width: number;
    /** 深度图高度（像素），同时作为只读字段和射线表的行数。 */
    readonly height: number;
    /** 传感器深度语义，仅支持 `axial` 或 `range`，缺省为 `axial`。 */
    readonly kind: SensorKind;
    /**
     * 判断是否使用按列和按行分离的紧凑布局。
     * @returns 使用可分离布局时为 `true`，否则为 `false`。
     */
    get separable(): boolean;
    /**
     * 为指定眼的投影与深度类型预计算相机空间射线表；离轴透视的轴向表会分离行、列系数。
     * @param eye 提供投影与逆投影的相机眼视图；位姿不参与射线表缓存。
     * @param width 深度图宽度（像素），同时作为只读尺寸字段和表的列数。
     * @param height 深度图高度（像素），同时作为只读尺寸字段和表的行数。
     * @param kind 传感器深度语义，仅支持 `axial` 或 `range`，缺省为 `axial`。
     * @param transform 可选的视图 UV 到深度纹理 UV 的变换；须可逆，缺省为恒等映射。
     */
    constructor(eye: EyeView, 
    /** 深度图宽度（像素），同时作为只读字段和射线表的列数。 */
    width: number, 
    /** 深度图高度（像素），同时作为只读字段和射线表的行数。 */
    height: number, 
    /** 传感器深度语义，仅支持 `axial` 或 `range`，缺省为 `axial`。 */
    kind?: SensorKind, transform?: XRNativeTransformLike);
    /**
     * 检查此射线表是否仍匹配给定眼的投影、尺寸、深度类型和 UV 变换；比较矩阵值而非对象身份，旋转和平移不影响相机空间射线。
     * @param eye 提供当前视口深度约定、投影与逆投影矩阵的眼视图。
     * @param width 待比较的深度图宽度（像素）。
     * @param height 待比较的深度图高度（像素）。
     * @param kind 待比较的深度类型。
     * @param transform 可选的新帧 UV 变换；缺失表示采用恒等变换。
     * @returns 所有标定项均匹配时为 `true`，否则为 `false`。
     */
    matches(eye: EyeView, width: number, height: number, kind: XRDepthKind, transform?: XRNativeTransformLike): boolean;
    /**
     * 按行优先的像素索引复制相机空间射线，不暴露可变内部存储。
     * @param index 行优先像素索引，范围为 `0` 到 `width * height - 1`。
     * @param result 可选的输出数组，长度至少为 3，缺省新建 `Float64Array(3)`；前三项会被覆盖。
     * @returns 写入相机空间射线分量的 `result`。
     */
    ray(index: number, result?: Points): Points;
    /**
     * 使用缓存的射线表和本帧位姿将深度图转换为世界坐标点云；尺寸、投影、单位或 UV 变换不匹配时会抛出 `RangeError`。
     * @param eye 提供当前帧投影、深度约定和世界变换的眼视图。
     * @param map 待反投影的深度图，其尺寸、类型和 UV 变换须与射线表匹配。
     * @param output 可选输出点云数组或同尺寸的点云缓冲区；缺省新建 `Float32Array`。
     * @returns 写入世界坐标 XYZ 的点云；提供 `output` 时复用其底层数组并返回。
     */
    toPointCloud(eye: EyeView, map: XRDepthMap, output?: Output): Points;
}
/** 射线表 `XRDepthLUT` 的兼容别名。 */
export { XRDepthLUT as XRRayTable };
/** 复用最后一次标定。相机位姿可逐帧替换；投影、尺寸、深度类型或 UV 变化时自动重建。 */
export declare class XRDepthProcessor {
    #private;
    /** 默认目标眼视图，同时作为只读字段供 `lut` 和 `process` 缺省使用。 */
    readonly eye: EyeView;
    /**
     * 创建深度处理器。
     * @param eye 默认目标眼视图，同时作为只读字段保存，供 `lut` 和 `process` 缺省使用。
     */
    constructor(
    /** 默认目标眼视图，同时作为只读字段供 `lut` 和 `process` 缺省使用。 */
    eye: EyeView);
    /**
     * 在帧循环前预热或获取匹配当前标定的射线表，不匹配时自动重建并缓存。
     * @param width 深度图宽度（像素）。
     * @param height 深度图高度（像素）。
     * @param kind 传感器深度类型，缺省为 `axial`。
     * @param transform 可选的视图 UV 到深度纹理 UV 变换。
     * @param eye 可选的目标眼覆盖，缺省为构造时的 `eye`。
     * @returns 与当前眼、尺寸、深度类型及 UV 变换匹配的射线表。
     */
    lut(width: number, height: number, kind?: SensorKind, transform?: XRNativeTransformLike, eye?: EyeView): XRDepthLUT;
    /**
     * 将深度图反投影为世界坐标点云并写入指定缓冲区；不传输出时分配紧密 `Float32Array`。
     * @param map 待处理的深度图，支持 `device`、`axial` 和 `range`。
     * @param output 可选的浮点输出数组或同尺寸点云缓冲区。
     * @param eye 可选的目标眼覆盖，缺省为构造时的 `eye`。
     * @returns 写入世界坐标 XYZ 的点云；提供 `output` 时复用其底层数组并返回。
     */
    process(map: XRDepthMap, output?: Output, eye?: EyeView): Points;
    /** 释放对预计算表的引用，不修改调用方提供的深度或点云。 */
    clear(): void;
}
