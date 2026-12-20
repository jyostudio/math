import { expect } from 'chai';
import { ComputeContext, Quaternion, Vector3, Vector3Buffer, XRPoseBuffer, XRHandBuffer, XRJointBuffer, XRGazeBuffer,
    PoseBatch, XRHandBatch, XR_JOINTS, XR_HAND_CONNECTIONS, sampleXRHand, boneLengths,
    composePoses, relativePose, inversePose, interpolatePose, predictPose } from '../dist/index.js';

/**
 * 断言三维点或四元数前三个分量 x、y、z 分别接近期望值。
 * @param actual 实际向量或四元数对象。
 * @param expected 期望的向量或四元数对象。
 * @param eps 每个分量的最大允许绝对误差，默认 2e-5。
 */
function near(actual, expected, eps = 2e-5) {
    for (const key of ['x','y','z']) expect(actual[key]).to.be.closeTo(expected[key], eps);
}
/**
 * 比较两个 XR 姿态对象的位置、朝向、时间戳、模拟位置标记及可选线速度/角速度。
 * @param actual 实际姿态对象。
 * @param expected 期望姿态对象。
 * @param eps 各数值分量的绝对误差阈值，未提供时默认 2e-5。
 */
function poseNear(actual, expected, eps) {
    near(actual.position, expected.position, eps);
    near(actual.orientation, expected.orientation, eps);
    expect(actual.orientation.w).to.be.closeTo(expected.orientation.w, eps ?? 2e-5);
    expect(actual.timestamp).to.equal(expected.timestamp);
    expect(actual.emulatedPosition).to.equal(expected.emulatedPosition);
    for (const k of ['linearVelocity','angularVelocity']) {
        if (expected[k]) near(actual[k], expected[k], eps);
        else expect(actual[k]).to.equal(undefined);
    }
}
/**
 * 生成第 i 条确定性的测试姿态记录，包含位置、单位四元数、时间戳与速度。
 * @param i 记录索引，用于区分位置、朝向、时间与模拟位置标记。
 * @returns 包含 XR 姿态字段的普通对象，可直接交给 XRPoseBuffer.from 使用。
 */
const sample = i => ({ position: new Vector3(i/7, -0.2*i, i%5), orientation: new Quaternion(i+1, -i, 3, i%3-1),
    timestamp: 1700000000000.25 + i, linearVelocity: new Vector3(1,2,3),
    angularVelocity: new Vector3(0, Math.PI, 0), emulatedPosition: i%2 === 1 });

describe('XR typed pose, gaze and hand batches', () => {
    for (const backend of ['js','simd']) it(`matches scalar transforms on odd counts, broadcast and aliases: ${backend}`, async function () {
        await ComputeContext.initialize({ backend });
        try {
            if (backend === 'simd' && !ComputeContext.simdEnabled) this.skip();
            ComputeContext.profiler.reset(); ComputeContext.profiler.enable();
            const n = 67, a = XRPoseBuffer.from(Array.from({ length: n }, (_,i) => sample(i)));
            const b = XRPoseBuffer.from(Array.from({ length: n }, (_,i) => sample(i+4)));
            const ab = PoseBatch.compose(a, b), inv = PoseBatch.inverse(a), rel = PoseBatch.relative(a, b);
            const pts = new Float32Array(n*3+1).fill(22);
            const input = pts.subarray(0,-1), output = pts.subarray(1);
            input.set(a.positions);
            expect(PoseBatch.transformPoints(b, input, output)).to.equal(output);
            const broadcast = PoseBatch.transformPoints(XRPoseBuffer.from([b.get(0)]), a.positions);
            for (let i = 0; i < n; ++i) {
                const x = a.get(i), y = b.get(i);
                poseNear(ab.get(i), composePoses(x,y));
                poseNear(inv.get(i), inversePose(x));
                poseNear(rel.get(i), relativePose(x,y));
                near(new Vector3(...output.subarray(3*i,3*i+3)), composePoses(y,x).position);
                near(new Vector3(...broadcast.subarray(3*i,3*i+3)), composePoses(b.get(0),x).position);
            }
            expect(PoseBatch.compose(a, b, b)).to.equal(b);
            poseNear(b.get(n-1), ab.get(n-1));
            const used = ComputeContext.profiler.getStats().filter(s => s.backend === backend).map(s => s.operation);
            expect(used).to.include.members(['pose.compose','pose.inverse','pose.relative','pose.transformPoints']);
        } finally {
            ComputeContext.profiler.disable(); ComputeContext.profiler.reset(); ComputeContext.dispose();
        }
    });

    it('respects padded SoA views, float64 and in-place inverse', () => {
        const options = { precision: 'float64' }, poses = XRPoseBuffer.from([sample(2)], options);
        const data = new Float64Array(14).fill(-100), view = new Vector3Buffer(data, { count: 3, offset: 1, layout: 'soa', stride: 5 });
        for (let i = 0; i < 3; ++i) for (let c = 0; c < 3; ++c) view.set(i,c,i+c);
        const a = poses.get(0);
        PoseBatch.transformPoints(poses, view, view);
        for (let i = 0; i < 3; ++i) {
            const expected = Vector3.add(Vector3.transform(new Vector3(i,i+1,i+2), a.orientation), a.position);
            near(new Vector3(view.get(i,0), view.get(i,1), view.get(i,2)), expected, 1e-12);
        }
        expect([data[0],data[4],data[5],data[9],data[10]]).to.deep.equal(Array(5).fill(-100));
        poseNear(PoseBatch.inverse(poses, poses).get(0), inversePose(a), 1e-12);
    });

    it('predicts in milliseconds, left multiplies world angular velocity, and checks the entire window', () => {
        const a = XRPoseBuffer.from([sample(1), sample(2)], { precision: 'float64' });
        const start = a.get(0), target = start.timestamp - 125.5;
        expect(() => PoseBatch.predict(a, target, 126, a)).to.throw(RangeError);
        poseNear(a.get(0), start, 1e-12);
        const expected = predictPose(start, target, 126.5);
        poseNear(PoseBatch.predict(a, target, 126.5, a).get(0), expected, 1e-12);
        const stationary = XRPoseBuffer.from([{ ...sample(0), linearVelocity: undefined, angularVelocity: undefined }]);
        poseNear(PoseBatch.predict(stationary, target).get(0), predictPose(stationary.get(0), target));
        expect(() => PoseBatch.predict(new XRPoseBuffer(1), 0)).to.throw(RangeError);
        expect(() => PoseBatch.predict(a, Infinity)).to.throw(RangeError);
    });

    it('interpolates antipodes, clamps t, preserves absent fields and accepts an aliased output', () => {
        const x = sample(2), y = { ...sample(3), orientation: Quaternion.negate(x.orientation), linearVelocity: undefined };
        const a = XRPoseBuffer.from([x]), b = XRPoseBuffer.from([y]);
        for (const t of [-5,0.5,1.5]) poseNear(PoseBatch.interpolate(a,b,t).get(0), interpolatePose(a.get(0),b.get(0),t));
        const expected = interpolatePose(a.get(0),b.get(0),0.25);
        poseNear(PoseBatch.interpolate(a,b,0.25,a).get(0), expected);
        b.set(0, { ...y, timestamp: undefined });
        expect(PoseBatch.interpolate(a,b,0.25).get(0).timestamp).to.equal(undefined);
        expect(() => PoseBatch.interpolate(a,b,NaN)).to.throw(RangeError);
    });

    it('distinguishes missing joints, zero-length bones, valid zero radius and stale data', () => {
        const full = sampleXRHand(new Map(XR_JOINTS.map((name,i) => [name, { ...sample(i), radius: i/100 }])), 'left');
        const sparse = sampleXRHand({ wrist: { ...sample(0), radius: 0 }, 'thumb-metacarpal': sample(0),
            'thumb-phalanx-proximal': null, 'thumb-phalanx-distal': sample(2), 'thumb-tip': sample(3) }, 'right');
        const hands = XRHandBuffer.from([full,full]); hands.set(1,sparse);
        expect(hands.get(1).handedness).to.equal('right');
        expect(hands.get(1).radii.get('wrist')).to.equal(0);
        expect(hands.get(1).joints.size).to.equal(4);
        const lengths = XRHandBatch.computeBoneLengths(hands);
        expect(lengths).to.have.lengthOf(48);
        [full,sparse].forEach((hand,i) => {
            const expected = boneLengths(hand);
            XR_HAND_CONNECTIONS.forEach(([a,b],j) => {
                const segment = expected.find(x => x.a === a && x.b === b);
                if (segment) expect(lengths[i*24+j]).to.be.closeTo(segment.distance, 1e-5);
                else expect(lengths[i*24+j]).to.be.NaN;
            });
        });
        expect(lengths[24]).to.equal(0);
        hands.set(1, { ...sparse, orientations: new Map() });
        expect(hands.get(1).orientations.size).to.equal(0);
        expect(hands.joints.get(25).orientation).to.equal(undefined);
        expect(XRHandBatch.computeBoneLengths(hands)[24]).to.equal(0);
        expect(() => XRHandBatch.computeBoneLengths(hands, new Float32Array(47))).to.throw(RangeError);
    });

    it('round-trips individual joints and non-unit eye rays and clears tracking', () => {
        const joints = XRJointBuffer.from([{ ...sample(0), radius: -1 }, null]);
        expect(joints.get(0).radius).to.equal(undefined);
        expect(joints.get(1)).to.equal(null);
        expect(joints.set(0, null).get(0)).to.equal(null);
        const ray = { position: Vector3.zero, direction: new Vector3(0,0,-2) };
        const gaze = XRGazeBuffer.from([null,ray]);
        expect(gaze.get(0)).to.equal(null); near(gaze.get(1).direction, ray.direction);
        expect(() => gaze.set(1, { ...ray, direction: Vector3.zero })).to.throw(RangeError);
        expect(gaze.set(1, null).get(1)).to.equal(null);
    });

    it('handles empty and mismatched inputs; rejects invalid rotations and indices', () => {
        const a = new XRPoseBuffer(0), b = new XRPoseBuffer(2);
        expect(PoseBatch.compose(a,a).count).to.equal(0);
        expect(PoseBatch.transformPoints(a, new Float32Array())).to.have.lengthOf(0);
        expect(XRHandBatch.computeBoneLengths(new XRHandBuffer(0))).to.have.lengthOf(0);
        expect(() => PoseBatch.relative(a,b)).to.throw(RangeError);
        expect(() => PoseBatch.transformPoints(b, new Float32Array(3))).to.throw(RangeError);
        expect(() => b.set(2, sample(0))).to.throw(RangeError);
        expect(() => b.get(-1)).to.throw(RangeError);
        expect(() => new XRGazeBuffer(-1)).to.throw(RangeError);
        expect(() => b.set(0, { ...sample(0), orientation: new Quaternion(0,0,0,0) })).to.throw(RangeError);
        b.orientations.fill(0);
        expect(() => PoseBatch.inverse(b)).to.throw(RangeError);
    });
});
