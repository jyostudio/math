import { expect } from 'chai';
import { BrownConradyDistortion, CameraIntrinsics, FisheyeDistortion, Vector2, Vector3 } from '../dist/index.js';

/**
 * 按期望坐标对象比较点的 x、y 分量；若期望对象含 z 也一并比较。
 * @param actual 实际点对象。
 * @param expected 含 x、y（可选 z）的期望坐标对象。
 * @param epsilon 每个分量的最大允许绝对误差，默认 1e-10。
 */
function closePoint(actual, expected, epsilon = 1e-10) {
    for (const axis of 'z' in expected ? 'xyz' : 'xy') {
        expect(actual[axis], axis).to.be.closeTo(expected[axis], epsilon);
    }
}

const brown = new BrownConradyDistortion(0.08, -0.012, 0.005, 0.002, -0.003);
const fisheye = new FisheyeDistortion(0.06, -0.01, 0.005, 0.0002);
const camera = new CameraIntrinsics(400, 500, 300, 200, 800, 600);

describe('XR 相机内参与投影', () => {
    it('像素和归一化图像点只经 K 转换，与行向量矩阵一致', () => {
        const cam = new CameraIntrinsics(400, 500, 300, 200, 800, 600, brown);
        const pixel = new Vector2(400, 100), n = cam.pixelToNormalized(pixel);
        closePoint(n, { x: 0.25, y: -0.2 });
        closePoint(cam.normalizedToPixel(n), pixel);
        closePoint(cam.intrinsicMatrix().transform(new Vector3(n.x, n.y, 1)), { x: 400, y: 100, z: 1 });
    });

    it('相机 -Z 向前，+Y 投到主点上方，反投影使用轴向深度', () => {
        const point = { x: 1, y: 2, z: -4 }, pixel = camera.project(point);
        closePoint(pixel, { x: 400, y: -50 });
        closePoint(camera.unproject(pixel, 4), point);
        const ray = camera.unprojectRay(pixel);
        closePoint(ray.position, Vector3.zero);
        expect(ray.direction.length()).to.be.closeTo(1, 1e-12);
        closePoint(ray.direction, Vector3.normalize(new Vector3(1, 2, -4)));
        closePoint(camera.unprojectRay({ x: 300, y: 200 }).direction, { x: 0, y: 0, z: -1 });
    });

    it('偏心视场按主点到两边的张角求和，归一化内参保留镜头和视场', () => {
        const cam = new CameraIntrinsics(400, 500, 300, 200, 800, 600, fisheye);
        expect(cam.fovX).to.be.closeTo(Math.atan(0.75) + Math.atan(1.25), 1e-12);
        expect(cam.fovY).to.be.closeTo(Math.atan(0.4) + Math.atan(0.8), 1e-12);
        const uv = cam.normalized(), p = new Vector3(-1, 2, -3), pixel = cam.project(p);
        expect(uv.distortion).to.equal(fisheye);
        expect(uv.fovY).to.be.closeTo(cam.fovY, 1e-12);
        closePoint(uv.project(p), { x: pixel.x / 800, y: pixel.y / 600 });
    });

    it('拒绝无效焦距、尺寸、非有限参数、相机后方点及非正深度', () => {
        for (const args of [[0, 500, 0, 0, 1, 1], [1, 1, NaN, 0, 1, 1], [1, 1, 0, 0, 1, -1]]) {
            expect(() => new CameraIntrinsics(...args)).to.throw(RangeError);
        }
        for (const z of [0, 1, -Infinity]) expect(() => camera.project({ x: 1, y: 2, z })).to.throw(RangeError);
        expect(() => camera.unproject({ x: 0, y: 0 }, 0)).to.throw(RangeError);
    });
});

describe('XR 镜头畸变', () => {
    it('Brown–Conrady 五参数顺序、切向符号和归一化 Y 向下一致', () => {
        const p = { x: 0.3, y: -0.4 }, radial = 1 + 0.08 / 4 - 0.012 / 16 + 0.005 / 64;
        const expected = { x: 0.3 * radial - 0.002 * 0.24 - 0.003 * 0.43,
            y: -0.4 * radial + 0.002 * 0.57 + 0.003 * 0.24 };
        closePoint(brown.forward(p), expected);
        const cam = new CameraIntrinsics(400, 500, 300, 200, 800, 600,
            { k1: 0.08, k2: -0.012, k3: 0.005, p1: 0.002, p2: -0.003 });
        closePoint(cam.project({ x: 3, y: 4, z: -10 }), cam.normalizedToPixel(expected));
    });

    it('鱼眼零系数仍为等距投影，四阶项按入射角而不是平面半径计算', () => {
        const p = { x: 1, y: 0 }, t = Math.PI / 4;
        closePoint(new FisheyeDistortion().forward(p), { x: t, y: 0 });
        closePoint(fisheye.forward(p), { x: t + 0.06*t**3 - 0.01*t**5 + 0.005*t**7 + 0.0002*t**9, y: 0 });
        closePoint(new FisheyeDistortion({ k1: 0.2 }).inverse({ x: 0, y: 0 }), Vector2.zero);
        const wide = { x: 20, y: 1 };
        closePoint(fisheye.inverse(fisheye.forward(wide)), wide, 1e-8);
    });

    it('两种模型在中心、四象限及边缘均可正逆往返', () => {
        for (const model of [brown, fisheye]) {
            const cam = new CameraIntrinsics(400, 500, 300, 200, 800, 600, model);
            for (const x of [-0.9, 0, 0.9]) for (const y of [-0.7, 0, 0.7]) {
                closePoint(cam.undistort(cam.distort({ x, y })), { x, y });
                const p = { x, y, z: -2 };
                closePoint(cam.unproject(cam.project(p), 2), p);
            }
        }
    });

    it('拒绝奇异、越界、未收敛的逆解与无效迭代参数', () => {
        expect(() => new BrownConradyDistortion(-1).inverse({ x: 1, y: 0 })).to.throw(RangeError);
        expect(() => new FisheyeDistortion().inverse({ x: Math.PI / 2, y: 0 })).to.throw(RangeError);
        expect(() => new FisheyeDistortion({ k4: NaN })).to.throw(RangeError);
        for (const model of [brown, fisheye]) {
            expect(() => model.inverse(Vector2.one, 1, 1e-14)).to.throw(RangeError);
            expect(() => model.inverse(Vector2.zero, 0)).to.throw(RangeError);
            expect(() => model.inverse(Vector2.one, 20, -1)).to.throw(RangeError);
            expect(() => model.forward({ x: Infinity, y: 0 })).to.throw(RangeError);
        }
    });
});

describe('XR 标定诊断', () => {
    it('报告预测减观测的向量和逐点 RMS，按两个焦距单独归一化', () => {
        const report = camera.reprojectionErrors([{ x: 0, y: 0, z: -1 }, { x: 1, y: -1, z: -2 }],
            [{ x: 297, y: 204 }, { x: 500, y: 450 }]);
        closePoint(report.errors[0], { x: 3, y: -4 });
        closePoint(report.errors[1], Vector2.zero);
        closePoint(report.normalizedErrors[0], { x: 3 / 400, y: -4 / 500 });
        expect(report.rms).to.be.closeTo(5 / Math.SQRT2, 1e-12);
        expect(report.normalizedRms).to.be.closeTo(Math.hypot(3 / 400, 4 / 500) / Math.SQRT2, 1e-12);
        expect(() => camera.reprojectionErrors([], [])).to.throw(RangeError);
        expect(() => camera.reprojectionErrors([Vector3.zero], [])).to.throw(RangeError);
    });

    it('网格去重且忽略画面外观测，包含左上边界但排除右下边界', () => {
        const samples = [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 400, y: 300 },
            { x: 800, y: 5 }, { x: 5, y: 600 }, { x: -1, y: 500 }];
        expect(camera.validateCoverage(samples, 2, 2)).to.equal(0.5);
        expect(camera.validateCoverage([])).to.equal(0);
        expect(() => camera.validateCoverage(samples, 1.5, 2)).to.throw(RangeError);
        expect(() => camera.validateCoverage([{ x: NaN, y: 0 }])).to.throw(RangeError);
    });
});
