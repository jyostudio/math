import { expect } from 'chai';
import { Matrix, Vector2, Vector3, Vector4, Viewport, Quaternion } from '@jyostudio/math';
import { CameraIntrinsics, CalibratedCamera, EyeView, depthMapFromXR, depthToPointCloud, projectXRPointCloud, unprojectXRDepth,
    reprojectXRDepth, xrReprojectionMatrix, timewarpUV, projectionFromIntrinsics } from '@jyostudio/math/xr';

const identity = { position: Vector3.zero, orientation: Quaternion.identity };
const camera = new CameraIntrinsics(400, 300, 350, 270, 800, 600);
const square = new CameraIntrinsics(1, 1, 1, 1, 2, 2);
/**
 * 按给定姿态、镜头内参、深度范围与远平面构造测试用眼视图。
 * @param pose 眼睛在世界空间中的姿态，默认单位姿态 identity。
 * @param lens 相机内参，默认 2×2 像素的 square。
 * @param depthRange 深度范围约定，默认 `'zero-to-one'`。
 * @param reverseZ 是否启用逆 Z 深度，默认 false。
 * @param far 远裁剪面距离，默认 100。
 * @returns 配置好投影与视口的 EyeView 实例。
 */
function makeEye(pose = identity, lens = square, depthRange = 'zero-to-one', reverseZ = false, far = 100) {
    const options = { depthRange, reverseZ };
    return new EyeView('none', pose, projectionFromIntrinsics(lens, .1, far, options),
        new Viewport(0, 0, lens.width, lens.height, options));
}
/**
 * 断言实际结果非 null，展开为数组后与期望序列逐分量按绝对容差比较。
 * @param actual 实际结果（可迭代对象），不可为 null。
 * @param expected 期望数值序列。
 * @param epsilon 每个分量的最大允许绝对误差，默认 2e-5。
 */
function close(actual, expected, epsilon = 2e-5) {
    expect(actual).not.to.be.null;
    const a = [...actual];
    expect(a.length).to.equal(expected.length);
    a.forEach((value, i) => expect(value, `component ${i}`).to.be.closeTo(expected[i], epsilon));
}

describe('XR depth and reprojection', () => {
    it('matches off-axis pinhole and OpenCV world-to-camera extrinsics', () => {
        const eye = makeEye(identity, camera);
        const world = new Vector3(.5, .2, -2);
        const uv = eye.project(world);
        close(camera.project(world), [uv.x * 800, uv.y * 600]);
        // 绕 CV 坐标系的 Z 轴旋转 90 度，再平移 t = (1, 2, 3)。CV 坐标为 (-.5, 2.5, 5)。
        const extrinsic = CalibratedCamera.fromOpenCV(camera, [0,-1,0,1,0,0,0,0,1], [1,2,3]);
        const point = new Vector3(.5, 1.5, 2);
        close(extrinsic.project(point), [310,420], 1e-4);
        close(extrinsic.unproject(new Vector2(310,420), 5), [.5, 1.5, 2]);
        expect(extrinsic.project(new Vector3(0, 0, -10))).to.be.null;
        expect(() => CalibratedCamera.fromOpenCV(camera, [1,2], [1,2,3])).to.throw(RangeError);
        expect(() => CalibratedCamera.fromOpenCV(camera, [1,0,0,0,1,0,0,0,-1], [1,2,3])).to.throw(RangeError);
    });

    for (const depth of ['zero-to-one', 'negative-one-to-one']) for (const reverse of [false, true]) {
        it(`round-trips ${depth} reverse=${reverse} and rejects the infinite endpoint`, () => {
            const eye = makeEye({ position: new Vector3(1,2,3), orientation: Quaternion.fromEuler(.17,.4,-.3) }, camera, depth, reverse, Infinity);
            const input = Vector3.transform(new Vector3(.4, -.2, -3), eye.transform);
            const p = eye.project(input);
            close(unprojectXRDepth(eye, new Vector2(p.x, p.y), p.z), [...input], 1e-4);
            expect(eye.unproject(.5, .5, reverse ? 0 : 1)).to.be.null;
        });
    }

    it('separates range, axial and normalized depth at off-center pixels', () => {
        const eye = makeEye(), uv = new Vector2(1, .5);
        close(unprojectXRDepth(eye, uv, 2, 'axial'), [2,0,-2]);
        close(unprojectXRDepth(eye, uv, 2, 'range'), [Math.SQRT2,0,-Math.SQRT2]);
        expect(unprojectXRDepth(eye, uv, 2, 'device')).to.be.null;
        expect(unprojectXRDepth(eye, uv, 0, 'range')).to.be.null;
        expect(unprojectXRDepth(eye, uv, NaN, 'axial')).to.be.null;
    });

    it('reconstructs a padded depth map, flips its UV transform and preserves invalid slots', () => {
        const eye = makeEye();
        const flip = Matrix.createScale(-1,1,1);
        flip.m41 = 1;
        const data = new Uint16Array([2000, 0, 999, 1000, 65535]);
        const map = { data, width: 2, height: 2, stride: 3, kind: 'axial', rawValueToMeters: .001,
            invalidValue: 65535, normDepthBufferFromNormView: { matrix: flip.values } };
        const out = new Float64Array(13).fill(42);
        expect(depthToPointCloud(eye, map, out)).to.equal(out);
        close(out.slice(0,3), [1,1,-2]);
        close(out.slice(6,9), [.5,-.5,-1]);
        expect(out.slice(3,6).every(Number.isNaN)).to.be.true;
        expect(out.slice(9,12).every(Number.isNaN)).to.be.true;
        expect(out[12]).to.equal(42);
        expect(() => depthToPointCloud(eye, { ...map, stride: 1 })).to.throw(RangeError);
        expect(() => depthToPointCloud(eye, { ...map, kind: 'device' })).to.throw(RangeError);
        expect(() => depthToPointCloud(eye, map, new Float32Array(1))).to.throw(RangeError);
    });

    it('decodes XRCPUDepthInformation as a snapshot and protects overlapping buffers', () => {
        for (const format of ['float32', 'unsigned-short', 'luminance-alpha']) {
            const raw = format === 'float32' ? new Float32Array([1000,2000]) : format === 'unsigned-short' ?
                new Uint16Array([1000,2000]) : new Uint8Array([232,3,208,7]);
            const matrix = Matrix.identity.values;
            const map = depthMapFromXR({ data: raw.buffer, width: 2, height: 1, rawValueToMeters: .001,
                normDepthBufferFromNormView: { matrix } }, format, 'axial');
            raw.fill(0);
            matrix.fill(0);
            close(depthToPointCloud(makeEye(), map), [-.5,0,-1,1,0,-2]);
        }
        const out = new Float32Array([1,2,0,0,0,0]);
        depthToPointCloud(makeEye(), { data: out.subarray(0,2), width: 2, height: 1, kind: 'axial' }, out);
        close(out, [-.5,0,-1,1,0,-2]);
    });

    it('includes translation in depth reprojection but excludes it from rotation-only timewarp', () => {
        const from = makeEye(), to = makeEye({ ...identity, position: Vector3.unitX });
        const uv = new Vector2(.5);
        const point = from.project(new Vector3(0, 0, -2));
        close(reprojectXRDepth(from, to, uv, point.z), [.25,.5,point.z]);
        const clip = Vector4.transform(new Vector4(0, 0, point.z, 1), xrReprojectionMatrix(from, to));
        expect(clip.x / clip.w).to.be.closeTo(-.5, 1e-5);
        close(timewarpUV(from, to, uv), [.5, .5]);
        const rotated = makeEye({ ...identity, orientation: Quaternion.fromEuler(0, Math.PI / 6, 0) });
        close(timewarpUV(from, rotated, uv), [.5 - .5 / Math.sqrt(3), .5]);
        const back = makeEye({ ...identity, orientation: Quaternion.fromEuler(0, Math.PI, 0) });
        expect(timewarpUV(from, back, uv)).to.be.null;
        expect(reprojectXRDepth(from, back, uv, .5)).to.be.null;
    });

    it('matches scalar reconstruction for each pixel across formats, clip ranges and eye rotations', () => {
        for (const depthRange of ['negative-one-to-one', 'zero-to-one']) for (const reverse of [true, false]) {
            const eye = makeEye({ position: new Vector3(2, .7, 1), orientation: Quaternion.fromEuler(.2, .7, -.5) },
                camera, depthRange, reverse);
            for (const kind of ['axial', 'range', 'device']) {
                const width = 9, height = 5;
                const data = Float32Array.from({ length: width * height }, (_, i) => .2 + i / 100);
                const cloud = depthToPointCloud(eye, { data, width, height, kind }, new Float64Array(data.length * 3));
                const projected = projectXRPointCloud(eye, cloud, width, height);
                for (let i = 0; i < data.length; i++) {
                    const uv = new Vector2((i % width + .5) / width, (Math.floor(i / width) + .5) / height);
                    const expected = unprojectXRDepth(eye, uv, data[i], kind);
                    close(cloud.subarray(i * 3, i * 3 + 3), [...expected], 1e-10);
                    expect(projected[i]).to.be.closeTo(eye.project(expected).z, 1e-5);
                }
            }
        }
    });

    it('preserves the nearest point for either Z direction, leaving holes invalid', () => {
        for (const reverse of [true, false]) {
            const eye = makeEye(identity, square, 'zero-to-one', reverse);
            const data = new Float32Array([0,0,-3, 0,0,-1, 0,0,-7, 0,0,2, NaN,0,-1]);
            const out = projectXRPointCloud(eye, data);
            expect(out[3]).to.be.closeTo(eye.project(Vector3.forward).z, 1e-6);
            expect(out.subarray(0,3).every(Number.isNaN)).to.be.true;
        }
    });
});
