import { expect } from 'chai';
import { Matrix, Quaternion, Vector2, Vector3, Viewport } from '@jyostudio/math';
import { matrixFromXR, matrixToXR, poseFromMatrix, poseFromXR, composePoses, inversePose, relativePose,
    XRSpaceAlignment, estimatePoseVelocity, predictPose, samplePoseAt, interpolatePose, readXRPose,
    rigidMatrixFromXR, viewFromXRTransform, EyeView, XRStereoView, projectionFromXRFov, readXRFrame, readXRViews
} from '@jyostudio/math/xr';

/**
 * 断言向量或点的 x、y、z 分量分别接近期望值。
 * @param v 待检查的向量对象。
 * @param x 期望的 x 分量。
 * @param y 期望的 y 分量。
 * @param z 期望的 z 分量。
 * @param eps 每个分量的最大允许绝对误差，默认 1e-6。
 */
function xyz(v, x, y, z, eps = 1e-6) {
    expect(v.x).to.be.closeTo(x, eps);
    expect(v.y).to.be.closeTo(y, eps);
    expect(v.z).to.be.closeTo(z, eps);
}
const identity = { position: Vector3.zero, orientation: Quaternion.identity };
const turn = Quaternion.createFromAxisAngle(Vector3.unitY, Math.PI / 2);
const pose = { position: new Vector3(3, 1, 2), orientation: turn };
const gl = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,-1,-1, 0,0,-.2,0]);
/**
 * 构造具有 WebXR 形状的单眼视图描述，包含眼别、平移变换矩阵与投影矩阵副本。
 * @param eye 眼别标签，如 `'left'`、`'right'` 或 `'none'`。
 * @param x 沿 X 轴平移的距离。
 * @returns 含 `eye`、`transform.matrix` 与 `projectionMatrix` 的视图描述对象。
 */
const view = (eye, x) => ({ eye, transform: { matrix: Matrix.createTranslation(x, 0, 0).values }, projectionMatrix: gl.slice() });

describe('XR tracking / rigid spaces', () => {
    it('does not transpose column-vector WebXR scalars a second time', () => {
        const arr = new Float32Array([0,0,-1,0, 0,1,0,0, 1,0,0,0, 3,1,2,1]);
        const m = matrixFromXR(arr);
        expect([...matrixToXR(m)]).to.deep.equal([...arr]);
        xyz(Vector3.transform(Vector3.forward, m), 2, 1, 2);
        xyz(Vector3.transform(new Vector3(2, 1, 2), viewFromXRTransform({ matrix: arr })), 0, 0, -1);
        const p = poseFromMatrix(m);
        expect(Quaternion.angle(p.orientation, turn)).to.be.lessThan(1e-6);
        arr[12] = 100;
        expect(m.m41).to.equal(3);
        expect(() => poseFromMatrix(Matrix.createScale(-1, 1, 1))).to.throw(RangeError);
        expect(() => poseFromXR({ ...identity, orientation: new Quaternion(0,0,0,0) })).to.throw(RangeError);
        expect(() => matrixFromXR([1, 2])).to.throw(RangeError);
        expect(() => matrixFromXR(Array(16).fill(NaN))).to.throw(RangeError);
    });

    it('composes local then parent, including noncommuting rotations', () => {
        const child = { position: Vector3.forward, orientation: Quaternion.fromEuler(.3, 0, .2) };
        const world = composePoses(pose, child);
        xyz(world.position, 2, 1, 2);
        const matrix = Matrix.multiply(rigidMatrixFromXR(child), rigidMatrixFromXR(pose));
        const recomposed = rigidMatrixFromXR(world);
        matrix.values.forEach((v, i) => expect(recomposed.values[i]).to.be.closeTo(v, 1e-6));
        expect(Quaternion.angle(relativePose(world, pose).orientation, child.orientation)).to.be.below(1e-6);
        xyz(composePoses(inversePose(pose), pose).position, 0, 0, 0);
    });

    it('keeps the same anchor stationary when reference space is reset', () => {
        const old = { ...identity, position: Vector3.unitY };
        const align = XRSpaceAlignment.fromAnchor(old, pose);
        const next = { position: Vector3.unitX, orientation: Quaternion.fromEuler(0, .4, 0) };
        const reset = align.rebase(old, next);
        xyz(reset.toWorld(next).position, 3, 1, 2);
        xyz(reset.toReference(pose).position, 1, 0, 0);
        expect(Quaternion.angle(reset.toWorld(next).orientation, pose.orientation)).to.be.below(1e-6);
        xyz(align.transformTracking({ ...old, linearVelocity: Vector3.forward }).linearVelocity, -1, 0, 0);
    });

    it('keeps frame snapshots independent and preserves tracking loss', () => {
        const space = {}, base = {}, velocity = { x: 1, y: 2, z: 3 };
        const frame = {
            /**
             * 模拟仅对特定空间与基准空间组合返回姿态的 XR 帧。
             * @param s 查询的空间对象，应等于 space。
             * @param b 基准空间对象，应等于 base。
             * @returns 空间匹配时返回当前帧姿态、线速度和模拟位置标记，否则返回 null。
             */
            getPose: (s,b) => s === space && b === base ? { transform: pose, linearVelocity: velocity, emulatedPosition: true } : null
        };
        const p = readXRPose(frame, space, base, 500);
        velocity.x = 99;
        expect(p.timestamp).to.equal(500);
        expect(p.emulatedPosition).to.be.true;
        xyz(p.linearVelocity, 1, 2, 3);
        expect(readXRPose(frame, base, space)).to.be.null;
    });

    it('uses milliseconds, shortest arc and world-space angular velocity', () => {
        const a = { ...identity, orientation: Quaternion.fromEuler(.6, 0, 0), timestamp: 1000 };
        const b = { position: new Vector3(1, 0, 0), orientation: Quaternion.negate(Quaternion.multiply(turn, a.orientation)), timestamp: 1500 };
        const motion = estimatePoseVelocity(a, b);
        xyz(motion.linearVelocity, 2, 0, 0);
        xyz(motion.angularVelocity, 0, Math.PI, 0);
        const predicted = predictPose(motion, 2000);
        xyz(predicted.position, 2, 0, 0);
        expect(Quaternion.angle(predicted.orientation, Quaternion.multiply(turn, b.orientation))).to.be.below(1e-6);
        const halfway = samplePoseAt(a, b, 1250);
        xyz(halfway.position, .5, 0, 0);
        expect(Quaternion.angle(a.orientation, halfway.orientation)).to.be.closeTo(Math.PI / 4, 1e-6);
        expect(interpolatePose(a, b, -1).timestamp).to.equal(1000);
        expect(() => predictPose(motion, 1800, 50)).to.throw(RangeError);
        expect(() => estimatePoseVelocity(a, a)).to.throw(RangeError);
        expect(() => predictPose(identity, 1500)).to.throw(RangeError);
    });
});

describe('XR eye views', () => {
    it('reads real-shaped asymmetric views by eye label and flips the WebGL viewport once', () => {
        const left = view('left', -.032), right = view('right', .032);
        left.projectionMatrix[8] = .1;
        right.projectionMatrix[8] = -.2;
        const layer = {
            framebufferHeight: 800,
            /**
             * 模拟按眼别分配左右半屏视口的 WebXR 图层，y 轴按 WebGL 原点约定给出。
             * @param v 请求视口的视图对象，用于区分左右眼。
             * @returns 视口矩形 `{ x, y, width, height }`。
             */
            getViewport: v => ({ x: v === left ? 0 : 600, y: 40, width: 600, height: 700 })
        };
        const pair = XRStereoView.fromWebXR({ views: [right, left] }, layer);
        expect(pair.left.viewport.y).to.equal(60);
        expect(pair.right.viewport.x).to.equal(600);
        expect(pair.ipd).to.be.closeTo(.064, 1e-7);
        expect(pair.left.viewport.depthRange).to.equal('negative-one-to-one');
        const l = pair.left.project(new Vector3(-.032, 0, -1));
        xyz(l, .45, .5, .9);
        xyz(pair.right.project(new Vector3(.032, 0, -1)), .6, .5, .9);
        xyz(pair.ray('left', new Vector2(.45, .5)).direction, 0, 0, -1);
        expect(pair.left.frustum.infiniteFar).to.be.true;
        expect(() => XRStereoView.fromWebXR({ views: [left, left] })).to.throw(RangeError);
        expect(() => readXRViews([left], {
            /**
             * 模拟图层缺失视口信息，使视图读取进入错误分支。
             * @returns null，表示无法提供视口矩形。
             */
            getViewport: () => null
        })).to.throw(RangeError);
    });

    it('supports mono AR without inventing a second eye or a missing pose', () => {
        const ar = view('none', 1);
        const frame = {
            /**
             * 模拟仅在提供参考空间时返回单眼 AR 视图的 XR 帧。
             * @param space 参考空间对象；为空值时表示跟踪不可用。
             * @returns 包含单个视图 `views: [ar]` 的帧对象，空间缺失时返回 undefined。
             */
            getViewerPose: space => space ? { views: [ar] } : undefined
        };
        expect(readXRFrame(frame, null)).to.be.null;
        const [eye] = readXRFrame(frame, {});
        expect(eye.eye).to.equal('none');
        xyz(eye.ray(new Vector2(.5)).position, 1, 0, 0);
        expect(eye.project(new Vector3(1, 0, 2))).to.be.null;
        expect(() => new EyeView('none', identity, new Matrix(), eye.viewport)).to.throw(RangeError);
    });

    it('maps signed OpenXR FOV edges and offsets IPD along the head local X axis', () => {
        const fov = { angleLeft: -.7, angleRight: .8, angleDown: -.4, angleUp: .6 };
        const projection = projectionFromXRFov(fov, .1, 20);
        const viewport = new Viewport(0, 0, 900, 800);
        const pair = XRStereoView.fromHead(pose, .064, projection, projection, viewport, viewport);
        xyz(pair.left.pose.position, 3, 1, 2.032);
        xyz(pair.right.pose.position, 3, 1, 1.968);
        const eye = pair.left.withPose(identity);
        const uv = eye.project(new Vector3(Math.tan(-.7), Math.tan(.6), -1));
        expect(uv.x).to.be.closeTo(0, 1e-6);
        expect(uv.y).to.be.closeTo(0, 1e-6);
        expect(() => projectionFromXRFov({ ...fov, angleRight: -1 }, .1, 10)).to.throw(RangeError);
    });
});
