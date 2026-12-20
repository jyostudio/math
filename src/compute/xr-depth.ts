import type { EyeView } from '../xr/view.js';
import type { XRDepthKind, XRDepthMap } from '../xr/depth.js';
import { Matrix } from '../matrix.js';
import { matrixFromXR, type XRNativeTransformLike } from '../xr/tracking.js';
import { measureJS, trySIMD } from './runtime.js';

/** 可写的浮点点云存储类型。 */
type Points = Float32Array | Float64Array;
/** 点云计算可写入的目标：浮点数组或带显式尺寸的点云缓冲区。 */
type Output = Points | XRPointCloudBuffer;
/** 可由射线表处理的传感器深度类型，不含归一化设备 Z。 */
type SensorKind = Exclude<XRDepthKind, 'device'>;
/** `XRDepthBuffer` 按宽高构造时允许覆盖的深度图字段。 */
type DepthOptions = Omit<XRDepthMap, 'width' | 'height' | 'data' | 'kind'>;
/** CPU 路径用于运行时计量的操作名。 */
const operation = 'depthToPointCloud';

/**
 * 校验深度图尺寸与行步长，并计算有效元素长度。
 * @param width 深度图宽度（像素），须为正安全整数。
 * @param height 深度图高度（像素），须为正安全整数。
 * @param stride 每行元素步长，缺省等于 `width`，且不得小于 `width`。
 * @returns 从首元素到最后一行末元素的元素数（包含行间步长补齐），已确认可安全表示。
 */
function dimensions(width: number, height: number, stride = width): number {
    const length = (height - 1) * stride + width;
    if (!Number.isSafeInteger(width) || width < 1 || !Number.isSafeInteger(height) || height < 1 ||
        !Number.isSafeInteger(stride) || stride < width || !Number.isSafeInteger(length) ||
        !Number.isSafeInteger(width * height * 3)) throw new RangeError('无效的深度图尺寸或行步长。');
    return length;
}

/**
 * 校验深度图的尺寸、数据长度、深度类型与缩放参数。
 * @param map 待校验的 CPU 深度图。
 * @returns 经校验的有效深度元素长度。
 */
function validate(map: XRDepthMap): number {
    const length = dimensions(map.width, map.height, map.stride);
    if (!Number.isSafeInteger(map.data?.length) || map.data.length < length) throw new RangeError('深度数据长度不足。');
    if (map.kind !== 'device' && map.kind !== 'axial' && map.kind !== 'range') throw new RangeError('未知深度单位。');
    const scale = map.rawValueToMeters ?? 1;
    if (!(scale > 0) || !Number.isFinite(scale) || (map.kind === 'device' && scale !== 1)) throw new RangeError('无效深度缩放。');
    if (map.invalidValue !== undefined && typeof map.invalidValue !== 'number') throw new TypeError('无效深度标记必须为数值。');
    return length;
}

/** 紧密 XYZ 世界点云。允许包装较长的现有视图，仅写入前 width × height 个点。 */
export class XRPointCloudBuffer {
    /** 可写的紧密世界坐标点云，至少包含 `width * height * 3` 个元素。 */
    readonly data: Points;
    /**
     * 获取点云中的顶点总数。
     * @returns 像素总数 `width * height`，也是有效顶点数。
     */
    get count(): number { return this.width * this.height; }
    /**
     * 创建点云缓冲区，可包装已有数组或分配新的 `Float32Array`。
     * @param width 点云对应图像的宽度（像素），同时作为只读尺寸字段。
     * @param height 点云对应图像的高度（像素），同时作为只读尺寸字段。
     * @param data 可选的点云存储数组，长度至少为 `width * height * 3`；传入时零复制复用，缺省分配 `Float32Array`。
     */
    constructor(
        /** 图像宽度（像素），用于计算点云容量与 `count`。 */
        readonly width: number,
        /** 图像高度（像素），用于计算点云容量与 `count`。 */
        readonly height: number,
        data?: Points) {
        const count = dimensions(width, height);
        this.data = checkedOutput(count, data);
    }
}

/**
 * 校验或分配可容纳 `count` 个 XYZ 点的点云缓冲区。
 * @param count 点数，所需元素数为 `count * 3`。
 * @param data 可选调用方点云数组；缺省分配 `Float32Array`。
 * @returns 长度满足 `count * 3` 的点云数组；传入时原样复用，否则新建。
 */
function checkedOutput(count: number, data?: Points): Points {
    if (data === undefined) return new Float32Array(count * 3);
    if (!(data instanceof Float32Array || data instanceof Float64Array) || data.length < count * 3) {
        throw new RangeError('点云缓冲区类型或长度无效。');
    }
    return data;
}

/** 可复用的深度图。默认分配 f32；传入受支持的 TypedArray 时零复制，调用方负责其生命周期。 */
export class XRDepthBuffer implements XRDepthMap {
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
    /**
     * 实现构造：区分已有深度图与按尺寸构造，校验后复制元数据并保留或转换数据数组。
     * @param source 已有深度图，或新缓冲区的像素宽度。
     * @param height 按宽度构造时的像素高度；传入已有深度图时忽略。
     * @param data 可选的原始深度数据；传入已有深度图时忽略。
     * @param kind 按宽度构造时采用的深度类型，缺省为 `axial`。
     * @param options 按宽度构造时使用的可选配置。
     */
    constructor(source: number | XRDepthMap, height?: number, data?: Uint16Array | Points, kind: XRDepthKind = 'axial', options: DepthOptions = {}) {
        const map = typeof source === 'number' ? { ...options, width: source, height: height!, kind,
            data: data ?? new Float32Array(dimensions(source, height!, options.stride)) } : source;
        validate(map);
        this.width = map.width;
        this.height = map.height;
        this.stride = map.stride ?? map.width;
        this.kind = map.kind;
        this.rawValueToMeters = map.rawValueToMeters ?? 1;
        this.invalidValue = map.invalidValue;
        this.normDepthBufferFromNormView = map.normDepthBufferFromNormView;
        this.data = map.data instanceof Uint16Array || map.data instanceof Float32Array || map.data instanceof Float64Array
            ? map.data : Float64Array.from(map.data);
    }
}

/**
 * 计算深度纹理 UV 变换的逆矩阵。
 * @param transform 可选的视图 UV 到深度纹理 UV 的变换；缺失表示恒等变换。
 * @returns 逆变换的行主序 16 元素矩阵；未提供变换时返回 `undefined`，不可逆时抛出 `RangeError`。
 */
function inverseUV(transform?: XRNativeTransformLike) {
    if (!transform) return undefined;
    const inv = new Matrix();
    if (!Matrix.tryInvert(matrixFromXR(transform.matrix), inv, 0)) throw new RangeError('深度纹理变换不可逆。');
    return inv.values;
}

/**
 * 判断两组可选的矩阵元素是否长度相同且逐项严格相等。
 * @param a 第一组值；`undefined` 表示该矩阵缺失。
 * @param b 第二组值；`undefined` 表示该矩阵缺失。
 * @returns 两者同时缺失或元素逐项严格相等时为 `true`，否则为 `false`。
 */
function same(a: ArrayLike<number> | undefined, b: ArrayLike<number> | undefined) {
    if (!a || !b) return a === b;
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
}

/**
 * 像素中心对应的相机空间射线，支持轴向（z = -1）和径向（长度 = 1）传感器。
 * 普通离轴透视的轴向表只存 width + height 个系数。位姿、比例和无效标记按帧读取。
 * 设备 Z 需要逐点齐次除法，由 XRDepthProcessor 直接处理，不使用射线表。
 */
export class XRDepthLUT {
    /** 创建时复制的相机投影矩阵元素，用于判断标定是否变化。 */
    readonly #projection: Float32Array;
    /** 创建时复制的相机逆投影矩阵元素，用于计算相机空间射线。 */
    readonly #inverse: Float32Array;
    /** 可选的视图 UV 到深度纹理 UV 的原始变换元素，用于匹配帧标定。 */
    readonly #uv?: Float64Array;
    /** 深度范围是否为对称的 `negative-one-to-one`。 */
    readonly #symmetric: boolean;
    /** 射线 X 分量系数；紧凑轴向布局按列存放，否则按像素存放。 */
    readonly #x: Float64Array;
    /** 射线 Y 分量系数；紧凑轴向布局按行存放，否则按像素存放。 */
    readonly #y: Float64Array;
    /** 径向或通用逐像素布局下的射线 Z 分量；紧凑轴向布局中为空。 */
    readonly #z?: Float64Array;
    /** 用于 SIMD 路径的列系数 f32 副本，仅在可分离紧凑布局中存在。 */
    readonly #columns?: Float32Array;
    /** 用于 SIMD 路径的行系数 f32 副本，仅在可分离紧凑布局中存在。 */
    readonly #rows?: Float32Array;
    /**
     * 判断是否使用按列和按行分离的紧凑布局。
     * @returns 使用可分离布局时为 `true`，否则为 `false`。
     */
    get separable(): boolean { return !!this.#columns; }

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
        readonly width: number,
        /** 深度图高度（像素），同时作为只读字段和射线表的行数。 */
        readonly height: number,
        /** 传感器深度语义，仅支持 `axial` 或 `range`，缺省为 `axial`。 */
        readonly kind: SensorKind = 'axial',
        transform?: XRNativeTransformLike) {
        const count = dimensions(width, height);
        if (kind !== 'axial' && kind !== 'range') throw new RangeError('射线表需要轴向或径向深度。');
        if (eye.projection.m44 !== 0) throw new RangeError('传感器深度需要透视投影。');
        this.#projection = eye.projection.values.slice();
        const p = this.#inverse = eye.inverseProjection.values.slice();
        const uv = inverseUV(transform);
        if (transform) this.#uv = Float64Array.from(transform.matrix);
        this.#symmetric = eye.viewport.depthRange === 'negative-one-to-one';
        const c = this.#symmetric ? 0 : .5;
        const w = c * p[11] + p[15], vz = c * p[10] + p[14];
        if (kind === 'axial' && p[1] === 0 && p[4] === 0 && p[2] === 0 && p[6] === 0 && p[3] === 0 && p[7] === 0 &&
            w > 0 && Number.isFinite(w) && vz < 0 && (!uv || (uv[1] === 0 && uv[4] === 0 && uv[3] === 0 && uv[7] === 0 && uv[15] !== 0))) {
            this.#x = new Float64Array(width);
            this.#y = new Float64Array(height);
            for (let x = 0; x < width; x++) {
                const u = (x + .5) / width, a = 2 * (uv ? (u * uv[0] + uv[12]) / uv[15] : u) - 1;
                this.#x[x] = (a * p[0] + c * p[8] + p[12]) / -vz;
            }
            for (let y = 0; y < height; y++) {
                const v = (y + .5) / height, b = 1 - 2 * (uv ? (v * uv[5] + uv[13]) / uv[15] : v);
                this.#y[y] = (b * p[5] + c * p[9] + p[13]) / -vz;
            }
            this.#columns = Float32Array.from(this.#x);
            this.#rows = Float32Array.from(this.#y);
            return;
        }
        this.#x = new Float64Array(count);
        this.#y = new Float64Array(count);
        this.#z = new Float64Array(count);
        for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i++) {
            let u = (x + .5) / width, v = (y + .5) / height;
            if (uv) {
                const t = u * uv[3] + v * uv[7] + uv[15];
                const a = (u * uv[0] + v * uv[4] + uv[12]) / t;
                v = (u * uv[1] + v * uv[5] + uv[13]) / t;
                u = a;
            }
            const a = 2 * u - 1, b = 1 - 2 * v;
            const hw = a * p[3] + b * p[7] + c * p[11] + p[15];
            const hx = a * p[0] + b * p[4] + c * p[8] + p[12];
            const hy = a * p[1] + b * p[5] + c * p[9] + p[13];
            const hz = a * p[2] + b * p[6] + c * p[10] + p[14];
            const divisor = hw > 0 && Number.isFinite(hw) && hz < 0 ? (kind === 'range' ? Math.hypot(hx, hy, hz) : -hz) : NaN;
            this.#x[i] = hx / divisor;
            this.#y[i] = hy / divisor;
            this.#z[i] = hz / divisor;
        }
    }

    /**
     * 检查此射线表是否仍匹配给定眼的投影、尺寸、深度类型和 UV 变换；比较矩阵值而非对象身份，旋转和平移不影响相机空间射线。
     * @param eye 提供当前视口深度约定、投影与逆投影矩阵的眼视图。
     * @param width 待比较的深度图宽度（像素）。
     * @param height 待比较的深度图高度（像素）。
     * @param kind 待比较的深度类型。
     * @param transform 可选的新帧 UV 变换；缺失表示采用恒等变换。
     * @returns 所有标定项均匹配时为 `true`，否则为 `false`。
     */
    matches(eye: EyeView, width: number, height: number, kind: XRDepthKind, transform?: XRNativeTransformLike): boolean {
        return this.width === width && this.height === height && this.kind === kind &&
            this.#symmetric === (eye.viewport.depthRange === 'negative-one-to-one') &&
            same(this.#projection, eye.projection.values) && same(this.#inverse, eye.inverseProjection.values) &&
            same(this.#uv, transform?.matrix);
    }

    /**
     * 按行优先的像素索引复制相机空间射线，不暴露可变内部存储。
     * @param index 行优先像素索引，范围为 `0` 到 `width * height - 1`。
     * @param result 可选的输出数组，长度至少为 3，缺省新建 `Float64Array(3)`；前三项会被覆盖。
     * @returns 写入相机空间射线分量的 `result`。
     */
    ray(index: number, result: Points = new Float64Array(3)): Points {
        if (!Number.isSafeInteger(index) || index < 0 || index >= this.width * this.height || result.length < 3) {
            throw new RangeError('射线索引或输出长度无效。');
        }
        result[0] = this.#x[this.#z ? index : index % this.width];
        result[1] = this.#y[this.#z ? index : Math.floor(index / this.width)];
        result[2] = this.#z ? this.#z[index] : -1;
        return result;
    }

    /**
     * 使用缓存的射线表和本帧位姿将深度图转换为世界坐标点云；尺寸、投影、单位或 UV 变换不匹配时会抛出 `RangeError`。
     * @param eye 提供当前帧投影、深度约定和世界变换的眼视图。
     * @param map 待反投影的深度图，其尺寸、类型和 UV 变换须与射线表匹配。
     * @param output 可选输出点云数组或同尺寸的点云缓冲区；缺省新建 `Float32Array`。
     * @returns 写入世界坐标 XYZ 的点云；提供 `output` 时复用其底层数组并返回。
     */
    toPointCloud(eye: EyeView, map: XRDepthMap, output?: Output): Points {
        const length = validate(map);
        if (!this.matches(eye, map.width, map.height, map.kind, map.normDepthBufferFromNormView)) throw new RangeError('射线表与帧标定不匹配。');
        const { width, height, data, stride = width, rawValueToMeters: scale = 1, invalidValue } = map;
        const count = width * height, out = destination(map, output);
        const m = eye.transform.values;
        if (this.#columns && this.#rows && data instanceof Uint16Array && out instanceof Float32Array &&
            scale >= 2 ** -126 && scale <= 2 ** 110) {
            // i32 参数不能截断非整数或超范围的 invalidValue，以免误杀本来有效的 u16。
            const invalid = invalidValue !== undefined && Number.isInteger(invalidValue) && invalidValue >= 0 && invalidValue <= 65535 ? invalidValue : -1;
            if (trySIMD(operation, count, 'xr_depth_u16_axial',
                [data.length === length ? data : data.subarray(0, length), this.#columns, this.#rows, m],
                [out.length === count * 3 ? out : out.subarray(0, count * 3)], [width, height, (stride - width) * 2, scale, invalid])) return out;
        }
        return measureJS(operation, count, () => {
            const input = safeInput(data, out, length);
            const rx = this.#x, ry = this.#y, rz = this.#z;
            if (!rz) {
                // 每行只计算一次 y、z 对世界方向的贡献，热循环没有除法和对象分配。
                for (let y = 0, j = 0; y < height; y++) {
                    const a = ry[y] * m[4] - m[8], b = ry[y] * m[5] - m[9], c = ry[y] * m[6] - m[10];
                    for (let x = 0, i = y * stride; x < width; x++, i++, j += 3) {
                        const raw = input[i], d = raw * scale;
                        if (raw === invalidValue || !(d > 0) || !Number.isFinite(d)) {
                            out[j] = out[j + 1] = out[j + 2] = NaN;
                            continue;
                        }
                        const r = rx[x];
                        out[j] = d * (r * m[0] + a) + m[12];
                        out[j + 1] = d * (r * m[1] + b) + m[13];
                        out[j + 2] = d * (r * m[2] + c) + m[14];
                    }
                }
            } else {
                for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i++) {
                    const raw = input[y * stride + x], d = raw * scale;
                    if (raw === invalidValue || !(d > 0) || !Number.isFinite(d)) {
                        out[i * 3] = out[i * 3 + 1] = out[i * 3 + 2] = NaN;
                        continue;
                    }
                    writeWorld(out, i * 3, m, d * rx[i], d * ry[i], d * rz[i]);
                }
            }
            return out;
        });
    }
}

/** 射线表 `XRDepthLUT` 的兼容别名。 */
export { XRDepthLUT as XRRayTable };

/**
 * 校验输出点云尺寸并提取实际可写的点云数组。
 * @param map 决定目标点数的深度图。
 * @param output 可选的浮点数组或点云缓冲区；缓冲区必须与 `map` 同尺寸。
 * @returns 长度满足 `map.width * map.height * 3` 的可写点云数组。
 */
function destination(map: XRDepthMap, output?: Output) {
    if (output instanceof XRPointCloudBuffer) {
        if (output.width !== map.width || output.height !== map.height) throw new RangeError('点云和深度图的尺寸不匹配。');
        output = output.data;
    }
    return checkedOutput(map.width * map.height, output);
}

/**
 * 确保深度输入与输出缓冲区不重叠；若共享底层缓冲区且范围重叠则先复制输入。
 * @param input 待读取的深度输入。
 * @param out 待写入的点云输出数组。
 * @param length 需要安全读取的元素数。
 * @returns 可安全读取前 `length` 项的输入；必要时为独立拷贝的 `Float64Array`。
 */
function safeInput(input: ArrayLike<number>, out: Points, length: number): ArrayLike<number> {
    if (!ArrayBuffer.isView(input) || input.buffer !== out.buffer || input.byteOffset >= out.byteOffset + out.byteLength ||
        out.byteOffset >= input.byteOffset + input.byteLength) return input;
    const copy = new Float64Array(length);
    for (let i = 0; i < length; i++) copy[i] = input[i];
    return copy;
}

/**
 * 将相机空间点按行主序矩阵变换后写入世界坐标点云。
 * @param out 接收 XYZ 的世界坐标点云数组。
 * @param j 写入起点在 `out` 中的元素偏移，通常为 `3 * 顶点索引`。
 * @param m 行主序 4×4 世界变换矩阵元素。
 * @param x 相机空间点的 X 分量。
 * @param y 相机空间点的 Y 分量。
 * @param z 相机空间点的 Z 分量。
 */
function writeWorld(out: Points, j: number, m: Float32Array, x: number, y: number, z: number) {
    out[j] = x * m[0] + y * m[4] + z * m[8] + m[12];
    out[j + 1] = x * m[1] + y * m[5] + z * m[9] + m[13];
    out[j + 2] = x * m[2] + y * m[6] + z * m[10] + m[14];
}

/**
 * 在 CPU 上将设备 Z 深度图逐像素反投影为世界坐标点云，无效点写入三个 `NaN`。
 * @param eye 提供逆投影与世界变换的眼视图。
 * @param map 设备 Z 深度图，原始深度须在 `[0,1]` 内，并应用 UV 变换与无效标记规则。
 * @param out 接收 XYZ 世界坐标的点云数组。
 * @param length 经校验的有效输入元素长度。
 * @returns 写入世界坐标 XYZ 的 `out`。
 */
function devicePoints(eye: EyeView, map: XRDepthMap, out: Points, length: number) {
    const { width, height, stride = width, invalidValue } = map;
    const input = safeInput(map.data, out, length);
    const uv = inverseUV(map.normDepthBufferFromNormView);
    const p = eye.inverseProjection.values, m = eye.transform.values;
    const symmetric = eye.viewport.depthRange === 'negative-one-to-one';
    for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i += 3) {
        const depth = input[y * stride + x];
        if (depth === invalidValue || !(depth >= 0 && depth <= 1)) {
            out[i] = out[i + 1] = out[i + 2] = NaN;
            continue;
        }
        let u = (x + .5) / width, v = (y + .5) / height;
        if (uv) {
            const t = u * uv[3] + v * uv[7] + uv[15];
            const a = (u * uv[0] + v * uv[4] + uv[12]) / t;
            v = (u * uv[1] + v * uv[5] + uv[13]) / t;
            u = a;
        }
        const a = 2 * u - 1, b = 1 - 2 * v, c = symmetric ? depth * 2 - 1 : depth;
        const w = a * p[3] + b * p[7] + c * p[11] + p[15];
        if (!(w > 0) || !Number.isFinite(w)) {
            out[i] = out[i + 1] = out[i + 2] = NaN;
            continue;
        }
        writeWorld(out, i, m, (a * p[0] + b * p[4] + c * p[8] + p[12]) / w,
            (a * p[1] + b * p[5] + c * p[9] + p[13]) / w, (a * p[2] + b * p[6] + c * p[10] + p[14]) / w);
    }
    return out;
}

/** 复用最后一次标定。相机位姿可逐帧替换；投影、尺寸、深度类型或 UV 变化时自动重建。 */
export class XRDepthProcessor {
    /** 缓存的最后一份射线表；眼、尺寸、深度类型或 UV 变换不匹配时重建。 */
    #table?: XRDepthLUT;
    /**
     * 创建深度处理器。
     * @param eye 默认目标眼视图，同时作为只读字段保存，供 `lut` 和 `process` 缺省使用。
     */
    constructor(
        /** 默认目标眼视图，同时作为只读字段供 `lut` 和 `process` 缺省使用。 */
        readonly eye: EyeView) {}

    /**
     * 在帧循环前预热或获取匹配当前标定的射线表，不匹配时自动重建并缓存。
     * @param width 深度图宽度（像素）。
     * @param height 深度图高度（像素）。
     * @param kind 传感器深度类型，缺省为 `axial`。
     * @param transform 可选的视图 UV 到深度纹理 UV 变换。
     * @param eye 可选的目标眼覆盖，缺省为构造时的 `eye`。
     * @returns 与当前眼、尺寸、深度类型及 UV 变换匹配的射线表。
     */
    lut(width: number, height: number, kind: SensorKind = 'axial', transform?: XRNativeTransformLike, eye = this.eye): XRDepthLUT {
        if (!this.#table?.matches(eye, width, height, kind, transform)) {
            this.#table = new XRDepthLUT(eye, width, height, kind, transform);
        }
        return this.#table;
    }

    /**
     * 将深度图反投影为世界坐标点云并写入指定缓冲区；不传输出时分配紧密 `Float32Array`。
     * @param map 待处理的深度图，支持 `device`、`axial` 和 `range`。
     * @param output 可选的浮点输出数组或同尺寸点云缓冲区。
     * @param eye 可选的目标眼覆盖，缺省为构造时的 `eye`。
     * @returns 写入世界坐标 XYZ 的点云；提供 `output` 时复用其底层数组并返回。
     */
    process(map: XRDepthMap, output?: Output, eye = this.eye): Points {
        const length = validate(map);
        const out = destination(map, output);
        if (map.kind === 'device') return measureJS(operation, map.width * map.height, () => devicePoints(eye, map, out, length));
        return this.lut(map.width, map.height, map.kind, map.normDepthBufferFromNormView, eye).toPointCloud(eye, map, out);
    }

    /** 释放对预计算表的引用，不修改调用方提供的深度或点云。 */
    clear(): void { this.#table = undefined; }
}
