import { Matrix } from '../matrix.js';
import { Projection, type DepthRange } from '../projection.js';
import { Vector2 } from '../vector2.js';
import { Vector3 } from '../vector3.js';
import { Quaternion } from '../quaternion.js';
import { Viewport } from '../viewport.js';
import BoundingFrustum from '../bounding-frustum.js';
import Ray from '../ray.js';
import { composePoses, matrixFromXR, poseFromXR, rigidMatrixFromXR, type XRNativeTransformLike,
    type XRPose, type XRRigidPoseLike, type XRSpaceAlignment } from './tracking.js';

/** WebXR 视图的眼别；`'none'` 表示单视图或非立体 AR 视图。 */
export type XREye = 'left' | 'right' | 'none';
/** 浏览器或兼容运行时提供的单个 XR 视图描述。 */
export interface XRViewLike {
    /** 视图眼别。 */
    readonly eye: XREye;
    /** 按 WebXR 矩阵约定排列的 16 个投影矩阵元素。 */
    readonly projectionMatrix: ArrayLike<number>;
    /** 视点在参考空间中的姿态，支持原生 WebXR 变换或刚体姿态。 */
    readonly transform: XRNativeTransformLike | XRRigidPoseLike;
}
/** 视图在帧缓冲中的视口矩形，坐标与宽高均以像素计。 */
export interface XRViewportLike {
    /** 视口左边缘的像素坐标。 */
    readonly x: number;
    /** 视口另一条水平边缘的像素坐标，端点定义取决于视口原点约定。 */
    readonly y: number;
    /** 视口宽度（像素）。 */
    readonly width: number;
    /** 视口高度（像素）。 */
    readonly height: number;
}
/** XR 渲染层的最小接口，用于获取视图视口及可选的帧缓冲区高度。 */
export interface XRLayerLike<V extends XRViewLike = XRViewLike> {
    /** WebGL 层的高度，用于将左下原点的视口转换至左上原点。 */
    readonly framebufferHeight?: number;
    /**
     * 获取指定视图在帧缓冲中的视口。
     * @param view 要查询视口的视图。
     * @returns 视口矩形，坐标沿用运行时的视口原点约定；运行时未提供时返回 `null` 或 `undefined`。
     */
    getViewport(view: V): XRViewportLike | null | undefined;
}
/** 构造 `EyeView` 时的深度范围、空间对齐和视口约定选项。 */
export interface XRViewOptions {
    /** WebXR + WebGL 默认 [-1,1]，WebGPU 或其他投影请明确指定。 */
    depthRange?: DepthRange;
    /** 是否使用反向 Z 深度映射；省略时采用 `Viewport` 的默认行为。 */
    reverseZ?: boolean;
    /** 将 XR 姿态映射到目标世界或参考空间的空间对齐器；省略时直接使用原始姿态。 */
    alignment?: XRSpaceAlignment;
    /** 不传时：有 framebufferHeight 的 WebGL 层为左下，其余为左上。 */
    viewportOrigin?: 'top-left' | 'bottom-left';
    /** 帧缓冲区高度（像素），用于把左下原点的视口 Y 坐标转换为左上原点。 */
    framebufferHeight?: number;
}

/** 结构化帧输入。保留调用方的空间和视图类型，不要求存在全局 XRFrame 构造器。 */
export interface XRViewerFrameLike<Space, V extends XRViewLike> {
    /**
     * 获取指定参考空间下的观察者姿态。
     * @param space 参考空间，原样传给运行时帧实现。
     * @returns 包含视图列表的观察者姿态；追踪暂不可用时返回 `null` 或 `undefined`。
     */
    getViewerPose(space: Space): {
        /** 该观察者姿态包含的视图列表，立体设备通常每眼一个视图。 */
        readonly views: readonly V[];
    } | null | undefined;
}

/**
 * 读取一帧的视图并转换为 `EyeView` 快照；追踪暂时不可用时返回 `null`，不用单位矩阵伪造头部位姿。
 * @param frame 提供 `getViewerPose` 的运行时帧对象。
 * @param reference 要读取观察者姿态的参考空间。
 * @param layer 可选的 XR 渲染层，用于查询每个视图的视口。
 * @param options 可选的深度范围、空间对齐及视口原点设置。
 * @returns 与运行时视图顺序一致的 `EyeView` 数组；`getViewerPose` 返回空值时返回 `null`。
 */
export function readXRFrame<Space, V extends XRViewLike>(frame: XRViewerFrameLike<Space, V>, reference: Space,
    layer?: XRLayerLike<V>, options?: XRViewOptions): EyeView[] | null {
    const viewer = frame.getViewerPose(reference);
    return viewer ? readXRViews(viewer.views, layer, options) : null;
}

/** OpenXR XrFovf 风格的有符号弧度，而不是近裁剪面上的长度。 */
export interface XRFov {
    /** 左边界相对前向（-Z）的有符号水平视场角（弧度）。 */
    angleLeft: number;
    /** 右边界相对前向（-Z）的有符号水平视场角（弧度）。 */
    angleRight: number;
    /** 下边界相对前向（-Z）的有符号垂直视场角（弧度）。 */
    angleDown: number;
    /** 上边界相对前向（-Z）的有符号垂直视场角（弧度）。 */
    angleUp: number;
}

/**
 * 从 OpenXR 每眼视角生成非对称投影。右手系，视线沿 -Z。
 * @param fov 每眼视场的四条边界角，单位弧度；要求 `angleLeft < angleRight`、`angleDown < angleUp` 且各角位于 `(-π/2, π/2)`。
 * @param near 近裁剪面距离，用于计算四边投影范围。
 * @param far 远裁剪面距离。
 * @param options 可选深度范围与反向 Z 设置，缺省时由 `Projection.createPerspectiveOffCenter` 采用默认值。
 * @returns 该眼的透视投影矩阵；视场角无序或越界时抛出 `RangeError`。
 */
export function projectionFromXRFov(fov: XRFov, near: number, far: number,
    options: Pick<XRViewOptions, 'depthRange' | 'reverseZ'> = {}): Matrix {
    const { angleLeft: l, angleRight: r, angleDown: d, angleUp: u } = fov;
    if (![l, r, d, u].every(a => Math.abs(a) < Math.PI / 2) || !(l < r && d < u)) {
        throw new RangeError('每眼视角必须有序，且位于 (-π/2, π/2)。');
    }
    return Projection.createPerspectiveOffCenter({ near, far, left: near * Math.tan(l), right: near * Math.tan(r),
        bottom: near * Math.tan(d), top: near * Math.tan(u), depthRange: options.depthRange, reverseZ: options.reverseZ });
}

/** 单眼或 AR 单视图的帧快照。像素和 UV 均从左上角计，单位为米。 */
export class EyeView {
    /** 该眼在参考空间中的姿态，含位置与朝向四元数。 */
    readonly pose: XRPose;
    /** 从眼部局部空间到参考空间的刚体变换矩阵。 */
    readonly transform: Matrix;
    /** 从参考空间到眼部视图空间的刚体逆变换矩阵。 */
    readonly view: Matrix;
    /** 由运行时投影矩阵转换得到的投影矩阵。 */
    readonly projection: Matrix;
    /** 视图投影矩阵，等于 `view * projection`。 */
    readonly viewProjection: Matrix;
    /** 投影矩阵的逆矩阵。 */
    readonly inverseProjection: Matrix;

    /**
     * 构造单眼帧快照。眼别无效或投影矩阵不可逆时抛出 `RangeError`。
     * @param eye 眼别，须为 `'left'`、`'right'` 或 `'none'`。
     * @param pose 眼部刚体姿态，含位置与朝向四元数。
     * @param projection 投影矩阵。
     * @param viewport 该眼在输出帧缓冲中的视口。
     */
    constructor(
        /** 眼别。 */
        readonly eye: XREye,
        pose: XRRigidPoseLike,
        projection: Matrix,
        /** 该眼在输出帧缓冲中的视口。 */
        readonly viewport: Viewport) {
        if (eye !== 'left' && eye !== 'right' && eye !== 'none') throw new RangeError('无效的眼别。');
        this.pose = poseFromXR(pose);
        this.transform = rigidMatrixFromXR(this.pose);
        this.view = Matrix.invertRigid(this.transform);
        this.projection = matrixFromXR(projection.values);
        this.inverseProjection = new Matrix();
        if (!Matrix.tryInvert(this.projection, this.inverseProjection, 0)) throw new RangeError('投影矩阵不可逆。');
        this.viewProjection = Matrix.multiply(this.view, this.projection);
    }

    /**
     * 从 WebXR 获取原始每眼投影。无视口时使用单位视口，仅提供归一化坐标。
     * @param view 原始 XR 视图，含眼别、投影矩阵与姿态。
     * @param rect 视图在帧缓冲中的视口；省略时使用单位视口 `{ x: 0, y: 0, width: 1, height: 1 }`。
     * @param options 深度范围、反向 Z、视口原点与帧缓冲高度等设置；省略时使用默认值。
     * @returns 转换后的 `EyeView` 快照；左下原点视口缺少有效 `framebufferHeight` 时抛出 `RangeError`。
     */
    static fromWebXR(view: XRViewLike, rect: XRViewportLike = { x: 0, y: 0, width: 1, height: 1 },
        options: XRViewOptions = {}): EyeView {
        const { x, width, height } = rect;
        let y = rect.y;
        if (options.viewportOrigin === 'bottom-left') {
            const h = options.framebufferHeight;
            if (!h || !Number.isFinite(h) || h < y + height) throw new RangeError('需要有效的帧缓冲区高度。');
            y = h - y - height;
        }
        const viewport = new Viewport(x, y, width, height, {
            depthRange: options.depthRange ?? 'negative-one-to-one', reverseZ: options.reverseZ
        });
        const pose = poseFromXR(view.transform);
        return new EyeView(view.eye, options.alignment?.toWorld(pose) ?? pose, matrixFromXR(view.projectionMatrix), viewport);
    }

    /**
     * 只替换本帧相机刚体变换；保留原来的眼别、标定投影和视口。
     * @param pose 新的眼部刚体姿态。
     * @returns 使用新姿态的 `EyeView`，不修改当前实例。
     */
    withPose(pose: XRRigidPoseLike): EyeView { return new EyeView(this.eye, pose, this.projection, this.viewport); }

    /**
     * 当前眼的视锥体。
     * @returns 由视图投影矩阵和视口构造的 `BoundingFrustum`。
     */
    get frustum(): BoundingFrustum { return BoundingFrustum.fromMatrix(this.viewProjection, this.viewport); }

    /**
     * 投影为当前眼的局部 UV 和 `[0,1]` 深度。相机后方返回 null，视口外不截断。
     * @param point 参考空间中的待投影点。
     * @param result 可选的输出向量；提供时原地写入并返回该实例。
     * @returns 局部 UV 与深度：`x` 为从左侧起的 U，`y` 为从顶部起的 V，`z` 为按视口约定映射到 `[0,1]` 的深度；点在相机后方或结果非有限时返回 `null`。
     */
    project(point: Vector3, result = new Vector3()): Vector3 | null {
        const m = this.viewProjection.values, { x, y, z } = point;
        const w = x * m[3] + y * m[7] + z * m[11] + m[15];
        if (!(w > 0) || !Number.isFinite(w)) return null;
        const u = (x * m[0] + y * m[4] + z * m[8] + m[12]) / w;
        const v = (x * m[1] + y * m[5] + z * m[9] + m[13]) / w;
        const depth = (x * m[2] + y * m[6] + z * m[10] + m[14]) / w;
        if (!Number.isFinite(u) || !Number.isFinite(v) || !Number.isFinite(depth)) return null;
        result.x = (1 + u) * 0.5;
        result.y = (1 - v) * 0.5;
        result.z = this.viewport.depthRange === 'zero-to-one' ? depth : (depth + 1) * 0.5;
        return result;
    }

    /**
     * 由当前眼的局部 UV 和设备深度还原相机点。无穷远端点返回 null。
     * @param u 从左侧起的局部 U 坐标，可超出 `[0,1]`。
     * @param v 从顶部起的局部 V 坐标，可超出 `[0,1]`。
     * @param deviceDepth 设备深度缓冲值，须位于闭区间 `[0,1]`，并采用当前视口的深度范围约定。
     * @param result 可选的输出向量；提供时原地写入并返回该实例。
     * @returns 眼部（相机）空间中的点；逆投影齐次分量不为正或非有限时返回 `null`，`u`、`v` 非有限或设备深度越界时抛出 `RangeError`。
     */
    viewPoint(u: number, v: number, deviceDepth: number, result = new Vector3()): Vector3 | null {
        if (!Number.isFinite(u) || !Number.isFinite(v) || !(deviceDepth >= 0 && deviceDepth <= 1)) {
            throw new RangeError('UV 必须有限，设备深度必须在 [0,1] 内。');
        }
        const x = 2 * u - 1, y = 1 - 2 * v;
        const z = this.viewport.depthRange === 'zero-to-one' ? deviceDepth : deviceDepth * 2 - 1;
        const m = this.inverseProjection.values;
        const w = x * m[3] + y * m[7] + z * m[11] + m[15];
        if (!(w > 0) || !Number.isFinite(w)) return null;
        result.x = (x * m[0] + y * m[4] + z * m[8] + m[12]) / w;
        result.y = (x * m[1] + y * m[5] + z * m[9] + m[13]) / w;
        result.z = (x * m[2] + y * m[6] + z * m[10] + m[14]) / w;
        return result;
    }

    /**
     * 由 UV 和设备深度还原世界点。
     * @param u 从左侧起的局部 U 坐标，可超出 `[0,1]`。
     * @param v 从顶部起的局部 V 坐标，可超出 `[0,1]`。
     * @param deviceDepth 设备深度缓冲值，须位于闭区间 `[0,1]`，并采用当前视口的深度范围约定。
     * @param result 可选的输出向量；提供时原地写入并返回该实例。
     * @returns 参考空间中的点；无穷远端点返回 `null`，参数无效时抛出 `RangeError`。
     */
    unproject(u: number, v: number, deviceDepth: number, result = new Vector3()): Vector3 | null {
        if (!this.viewPoint(u, v, deviceDepth, result)) return null;
        Vector3.transform(result, this.transform, result);
        return result;
    }

    /**
     * 眼中心发出的透视射线，不从近裁剪面起算。
     * @param uv 当前眼局部 UV 坐标，`uv.x` 从左向右、`uv.y` 从上向下，可位于视口外。
     * @returns 从眼中心出发、穿过 `uv` 所指方向的参考空间射线；投影不是透视投影或方向退化时抛出 `RangeError`。
     */
    ray(uv: Vector2): Ray {
        const d = this.viewPoint(uv.x, uv.y, .5);
        if (!d || this.projection.m44 !== 0 || !Vector3.tryNormalize(d, d)) throw new RangeError('需要有效的透视投影。');
        return new Ray(this.transform.translation, Vector3.transform(d, this.pose.orientation));
    }
}

/**
 * 从原始 XRView 列表读取所有视图，包含 AR 的 none 以及多视图设备。
 * @param views 原始 XR 视图列表，输出顺序与之相同。
 * @param layer 可选的 XR 渲染层，用于按视图查询视口。
 * @param options 可选的视口原点、帧缓冲高度、深度范围与对齐设置；`framebufferHeight` 未指定时回退到层上的值，`viewportOrigin` 默认取有 `framebufferHeight` 的层为左下，其余为左上。
 * @returns 转换后的 `EyeView` 数组；提供 `layer` 但未返回视口时抛出 `RangeError`。
 */
export function readXRViews<V extends XRViewLike>(views: readonly V[], layer?: XRLayerLike<V>, options: XRViewOptions = {}): EyeView[] {
    const framebufferHeight = options.framebufferHeight ?? layer?.framebufferHeight;
    const viewportOrigin = options.viewportOrigin ?? (layer?.framebufferHeight !== undefined ? 'bottom-left' : 'top-left');
    return views.map(view => {
        const rect = layer?.getViewport(view);
        if (layer && !rect) throw new RangeError('运行时没有提供视图对应的视口。');
        return EyeView.fromWebXR(view, rect ?? undefined, { ...options, framebufferHeight, viewportOrigin });
    });
}

/** 严格双眼配对。无需假设运行时左右顺序、相同 FOV、平行光轴或相同分辨率。 */
export class XRStereoView {
    /** 左眼视图。 */
    readonly left: EyeView;
    /** 右眼视图。 */
    readonly right: EyeView;
    /**
     * 由恰好包含左眼和右眼各一个的视图列表构建立体视图。
     * @param views 两个眼视图的列表，必须包含一个 `'left'` 和一个 `'right'`，不得有额外视图。
     */
    constructor(views: readonly EyeView[]) {
        const left = views.find(v => v.eye === 'left'), right = views.find(v => v.eye === 'right');
        if (!left || !right || views.length !== 2) throw new RangeError('需要左右眼各一个视图。');
        this.left = left;
        this.right = right;
    }

    /**
     * 从运行时观察者姿态读取并配对左右眼视图。
     * @param pose 含 `views` 数组的观察者姿态对象。
     * @param layer 可选的 XR 渲染层，用于查询每个视图的视口。
     * @param options 可选的深度范围、空间对齐和视口设置。
     * @returns 由读取结果构造的左右眼立体视图；视图无法严格配对或缺少视口时按读取逻辑抛出 `RangeError`。
     */
    static fromWebXR<V extends XRViewLike>(
        pose: {
            /** 运行时提供的视图列表，通常包含左右眼两个视图。 */
            readonly views: readonly V[];
        },
        layer?: XRLayerLike<V>,
        options?: XRViewOptions) {
        return new XRStereoView(readXRViews(pose.views, layer, options));
    }

    /**
     * 离线预览：沿头部局部 X 轴对称偏移，光轴平行。真实设备优先使用 `fromWebXR`。
     * @param head 头部刚体姿态，作为两眼姿态的基准。
     * @param ipd 瞳间距（米），须为正有限数。
     * @param left 左眼投影矩阵。
     * @param right 右眼投影矩阵。
     * @param leftViewport 左眼视口。
     * @param rightViewport 右眼视口。
     * @returns 以头部姿态为基准、两眼沿局部 X 轴偏移 `±ipd/2` 的立体视图；`ipd` 无效时抛出 `RangeError`。
     */
    static fromHead(head: XRRigidPoseLike, ipd: number, left: Matrix, right: Matrix, leftViewport: Viewport, rightViewport: Viewport) {
        if (!(ipd > 0) || !Number.isFinite(ipd)) throw new RangeError('瞳距应是以米计的正数。');
        /**
         * 在头部局部 X 轴上产生指定偏移的平行眼姿态。
         * @param x 沿头部局部 X 轴的偏移量（米），负值为左侧、正值为右侧。
         * @returns 叠加偏移后的刚体姿态，朝向与头部一致。
         */
        const offset = (x: number) => composePoses(head, { position: new Vector3(x, 0, 0), orientation: Quaternion.identity });
        return new XRStereoView([new EyeView('left', offset(-ipd / 2), left, leftViewport),
            new EyeView('right', offset(ipd / 2), right, rightViewport)]);
    }

    /**
     * 两眼姿态位置之间的实际瞳间距。
     * @returns 左右眼位置间的距离（米）。
     */
    get ipd(): number { return Vector3.distance(this.left.pose.position, this.right.pose.position); }
    /**
     * 按眼别选择对应的视图。
     * @param eye 眼别，仅支持 `'left'` 或 `'right'`。
     * @returns 对应的左眼或右眼 `EyeView`；传入其他值时抛出 `RangeError`。
     */
    eye(eye: 'left' | 'right'): EyeView {
        if (eye !== 'left' && eye !== 'right') throw new RangeError('需要 left 或 right。');
        return eye === 'left' ? this.left : this.right;
    }
    /**
     * 获取指定眼的透视射线。
     * @param eye 眼别，仅支持 `'left'` 或 `'right'`。
     * @param uv 该眼局部 UV 坐标，`uv.x` 从左向右、`uv.y` 从上向下。
     * @returns 从所选眼中心发出的参考空间透视射线；眼别或投影无效时抛出 `RangeError`。
     */
    ray(eye: 'left' | 'right', uv: Vector2): Ray { return this.eye(eye).ray(uv); }
}
