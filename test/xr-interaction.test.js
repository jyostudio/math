import { expect } from 'chai';
import {
    XRInteraction, XR_JOINTS, XR_HAND_CONNECTIONS, sampleXRHand, readXRHand, trackedXRJoints, untrackedXRJoints,
    xrHandSegments, boneLengths, palmRay, pinch, fingerCurl, grab, extendedFingers, pointingRay, eyeRay,
    interpupillaryDistance, angularSeparation, localPointingDirection, gazeAngles, gazeConvergence, gazeIntersection,
    Ray, Plane, BoundingSphere, BoundingBox, ConvexHull, Vector3
} from '../dist/index.js';

/**
 * 构造仅含坐标字段的轻量三维点对象。
 * @param x X 坐标。
 * @param y Y 坐标。
 * @param z Z 坐标。
 * @returns 形如 `{ x, y, z }` 的点对象。
 */
const xyz = (x, y, z) => ({ x, y, z });
const identity = { x: 0, y: 0, z: 0, w: 1 };
/**
 * 构造位置在指定坐标、朝向为单位四元数的姿态对象。
 * @param x 位置 X 坐标。
 * @param y 位置 Y 坐标。
 * @param z 位置 Z 坐标。
 * @returns 含 `position` 与 `orientation` 的姿态描述对象。
 */
const pose = (x, y, z) => ({ position: xyz(x, y, z), orientation: identity });
/**
 * 构造起点位于 (x, 0, 0)、默认沿 -Z 方向的射线描述。
 * @param x 射线起点的 X 坐标。
 * @param dx 方向向量的 X 分量，默认 0。
 * @param dy 方向向量的 Y 分量，默认 0。
 * @param dz 方向向量的 Z 分量，默认 -1。
 * @returns 含 `position` 与 `direction` 的射线对象。
 */
const ray = (x, dx = 0, dy = 0, dz = -1) => ({ position: xyz(x, 0, 0), direction: xyz(dx, dy, dz) });
const fingers = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
/**
 * 断言三维点或向量的 x、y、z 分量分别接近期望值。
 * @param actual 实际对象。
 * @param expected 期望对象。
 * @param delta 每个分量的最大允许绝对误差，默认 1e-8。
 */
function near(actual, expected, delta = 1e-8) {
    for (const axis of ['x', 'y', 'z']) expect(actual[axis]).to.be.closeTo(expected[axis], delta);
}
/**
 * 生成五指共 25 个关节的合成手部姿态映射表。
 * @param closed 为 true 时把指尖与末节指骨折向掌心形成握拳姿态，默认 false 为张开手。
 * @returns 以 WebXR 关节名为键、姿态对象为值的普通对象。
 */
function handPoses(closed = false) {
    const hand = { wrist: pose(0, 0, 0) };
    for (const [i, f] of fingers.entries()) {
        const x = (i - 2.5) * 0.02;
        hand[`${f}-metacarpal`] = pose(x, 0, -0.01);
        hand[`${f}-phalanx-proximal`] = pose(x, 0, -0.07);
        if (f !== 'thumb') hand[`${f}-phalanx-intermediate`] = pose(x, 0, -0.105);
        hand[`${f}-phalanx-distal`] = closed ? pose(x, -0.02, -0.105) : pose(x, 0, -0.125);
        hand[`${f}-tip`] = closed ? pose(x, -0.02, -0.09) : pose(x, 0, -0.14);
    }
    return hand;
}

describe('XR 手部交互', () => {
    it('按 WebXR 顺序建立五条腕至指尖链，每个非腕关节恰有一个父节点', () => {
        expect(XR_JOINTS).to.deep.equal(Object.keys(handPoses()));
        expect(new Set(XR_JOINTS).size).to.equal(25);
        expect(XR_HAND_CONNECTIONS.map(([, b]) => b)).to.deep.equal(XR_JOINTS.slice(1));
        expect(XR_HAND_CONNECTIONS.filter(([a]) => a === 'wrist')).to.have.lengthOf(5);
        expect(XR_HAND_CONNECTIONS).to.deep.include(['thumb-phalanx-proximal', 'thumb-phalanx-distal']);
        expect(XRInteraction.connections).to.equal(XR_HAND_CONNECTIONS);
    });

    it('从当前帧而非关节空间读取半径，复制姿态，忽略缺失关节并保留零骨长', () => {
        const space = { radius: 9 }, base = {}, value = { transform: pose(1, 2, 3), radius: 0.008 };
        const hand = readXRHand(new Map([['thumb-tip', space], ['wrist', {}]]), {
            /**
             * 模拟当前 XR 帧的关节姿态查询，校验参考空间并保持半径来自关节空间。
             * @param joint 待查询的关节空间对象。
             * @param reference 本次查询使用的参考空间对象，应等于 base。
             * @returns 当 joint 为已跟踪的 thumb-tip 空间时返回当前帧姿态 value，否则返回 null 表示未跟踪。
             */
            getJointPose(joint, reference) {
                expect(reference).to.equal(base);
                return joint === space ? value : null;
            }
        }, base, 'left');
        value.transform.position.x = 9;
        near(hand.joints.get('thumb-tip'), xyz(1, 2, 3));
        expect(hand.handedness).to.equal('left');
        expect(hand.radii.get('thumb-tip')).to.equal(0.008);
        expect(trackedXRJoints(hand)).to.deep.equal(['thumb-tip']);
        expect(untrackedXRJoints(hand)).to.have.lengthOf(24);
        expect(xrHandSegments(hand)).to.deep.equal([]);
        const other = sampleXRHand({ wrist: pose(0, 0, 0), 'thumb-metacarpal': { ...pose(0, 0, 0), radius: -1 } });
        expect(other.radii.size).to.equal(0);
        expect(boneLengths(other)).to.deep.equal([{ a: 'wrist', b: 'thumb-metacarpal', distance: 0 }]);
    });

    it('测量骨长、掌心与拇指和食指指向，不跨越缺失或重合的骨段', () => {
        const poses = handPoses(), hand = sampleXRHand(poses);
        expect(boneLengths(hand)).to.have.lengthOf(24);
        expect(boneLengths(hand).at(-1).distance).to.be.closeTo(0.015, 1e-9);
        near(palmRay(hand).position, xyz(0, 0, -0.035));
        near(palmRay(hand).direction, Vector3.forward);
        near(pointingRay(hand, 'thumb').position, xyz(-0.05, 0, -0.14));
        near(pointingRay(hand).direction, Vector3.forward);
        poses['thumb-phalanx-distal'] = null;
        poses['index-finger-tip'] = poses['index-finger-phalanx-distal'];
        const partial = sampleXRHand(poses);
        expect(pointingRay(partial)).to.equal(null);
        expect(pointingRay(partial, 'thumb')).to.equal(null);
        expect(boneLengths(partial)).to.have.lengthOf(22);
        expect(fingerCurl(partial, 'index-finger')).to.equal(null);
        expect(palmRay(sampleXRHand({}))).to.equal(null);
    });

    it('两指尖即可估计夹捏中点、状态与迟滞', () => {
        const hand = sampleXRHand({ 'thumb-tip': pose(0, 0, 0), 'index-finger-tip': pose(0.028, 0, 0), 'middle-finger-tip': pose(0, 0, 0) });
        const result = pinch(hand);
        expect(result.active).to.equal(false);
        near(result.point, xyz(0.014, 0, 0));
        expect(result.distance).to.equal(0.028);
        expect(pinch(hand, 'index-finger', true).active).to.equal(true);
        expect(pinch(hand, 'middle-finger').active).to.equal(true);
        expect(pinch(hand, 'pinky-finger')).to.equal(null);
        expect(() => pinch(hand, 'thumb')).to.throw(RangeError);
        expect(() => pinch(hand, 'index-finger', false, { threshold: 0 })).to.throw(RangeError);
    });

    it('区分张手、握拳与追踪不足，按可测手指标注置信度', () => {
        const open = sampleXRHand(handPoses()), poses = handPoses(true), closed = sampleXRHand(poses);
        expect(extendedFingers(open)).to.deep.equal(fingers);
        expect(grab(open)).to.deep.equal({ active: false, strength: 0, confidence: 1 });
        expect(grab(closed)).to.deep.equal({ active: true, strength: 1, confidence: 1 });
        expect(extendedFingers(closed)).to.deep.equal([]);
        delete poses['index-finger-tip'];
        expect(grab(sampleXRHand(poses)).confidence).to.equal(0.75);
        expect(grab(sampleXRHand({}))).to.equal(null);
        expect(() => extendedFingers(open, NaN)).to.throw(RangeError);
        expect(() => grab(open, 2)).to.throw(RangeError);
        expect(() => sampleXRHand({ wrist: pose(NaN, 0, 0) })).to.throw(RangeError);
    });
});

describe('XR 双目注视', () => {
    it('解析姿态和非单位四元数，以 -Z 为前方，测量 IPD、水平角和仰角', () => {
        const left = eyeRay({ transform: pose(-0.032, 0, 0) }), right = eyeRay(pose(0.032, 0, 0));
        expect(left).to.be.instanceOf(Ray);
        near(left.direction, Vector3.forward);
        expect(interpupillaryDistance(left, right)).to.equal(0.064);
        const q = { x: 0, y: 2, z: 0, w: 2 };
        near(eyeRay({ position: xyz(0, 0, 0), orientation: q }).direction, xyz(-1, 0, 0));
        near(localPointingDirection(q), xyz(-1, 0, 0));
        const angles = gazeAngles(ray(0, 1), ray(0, -1));
        expect(angles.left.yaw).to.be.closeTo(Math.PI / 4, 1e-10);
        expect(angles.right.yaw).to.be.closeTo(-Math.PI / 4, 1e-10);
        expect(angles.separation).to.be.closeTo(Math.PI / 2, 1e-10);
        expect(gazeAngles(ray(0, 0, 1, 0), right).left.pitch).to.equal(Math.PI / 2);
        expect(angularSeparation(xyz(0, 2, 0), xyz(0, -3, 0))).to.equal(Math.PI);
    });

    it('会聚点和两眼距离与方向缩放无关，能报告异面误差', () => {
        const left = ray(-0.032, 0.064, 0, -4), right = ray(0.032, -0.016);
        const hit = gazeConvergence(left, right);
        near(hit.point, xyz(0, 0, -2));
        expect(hit.distance).to.be.closeTo(0, 1e-9);
        expect(hit.leftDistance).to.be.closeTo(Math.hypot(0.032, 2), 1e-9);
        expect(hit.rightDistance).to.be.closeTo(hit.leftDistance, 1e-9);
        expect(hit.fixationDistance).to.be.closeTo(2, 1e-9);
        right.position.y = 0.002;
        const skew = gazeConvergence(left, right);
        expect(skew.distance).to.be.closeTo(0.002, 1e-9);
        near(skew.point, xyz(0, 0.001, -2));
    });

    it('不会把平行、近似平行、发散或一眼后方的交点投到眼前', () => {
        expect(gazeConvergence(ray(-0.03), ray(0.03))).to.equal(null);
        expect(gazeConvergence(ray(-0.03), ray(0.03, -1e-10))).to.equal(null);
        expect(gazeConvergence(ray(-0.03, -0.03), ray(0.03, 0.03))).to.equal(null);
        expect(gazeConvergence(ray(-0.03, 0.03), ray(0.03, 0.03, 0, 1))).to.equal(null);
        expect(() => gazeAngles(ray(0), ray(0, 0, 0, 0))).to.throw(RangeError);
        expect(() => angularSeparation(xyz(NaN, 0, 0), Vector3.up)).to.throw(RangeError);
    });

    it('限制平面、包围体与通用凸包拾取范围，返回米制距离', () => {
        const gaze = ray(0, 0, 0, -9), plane = new Plane(0, 0, 1, 2);
        near(gazeIntersection(gaze, plane).point, xyz(0, 0, -2));
        expect(gazeIntersection(gaze, plane, 1.99)).to.equal(null);
        expect(gazeIntersection(ray(0, 0, 0, 1), plane)).to.equal(null);
        expect(gazeIntersection(gaze, new BoundingSphere(new Vector3(0, 0, -4), 1)).distance).to.equal(3);
        const box = new BoundingBox(new Vector3(-1, -1, -3), new Vector3(1, 1, -2));
        expect(gazeIntersection(gaze, box).distance).to.equal(2);
        const hull = new ConvexHull(box.getCorners());
        expect(gazeIntersection(gaze, hull).distance).to.be.closeTo(2, 1e-6);
        expect(gazeIntersection(ray(5), hull)).to.equal(null);
        expect(() => gazeIntersection(gaze, hull, -1)).to.throw(RangeError);
    });
});
