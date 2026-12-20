import { expect } from 'chai';
import * as math from '@jyostudio/math';
import Vector3Legacy from '@jyostudio/math/dist/vector3.js';
import { Curve, CurveContinuity, CurveKey, CurveLoopType } from '@jyostudio/math/animation';

describe('Public math entry points', () => {
    it('shares runtime exports across the root and public subpaths', async () => {
        expect(Vector3Legacy).to.equal(math.Vector3);
        expect(math.Matrix4x4).to.equal(math.Matrix);
        for (const path of ['core', 'algebra', 'primitives', 'primitives/2d', 'primitives/3d', 'collision',
            'spatial', 'graphics', 'animation', 'procedural', 'memory', 'backends',
            'xr', 'xr/view', 'xr/tracking', 'xr/depth', 'xr/interaction', 'xr/camera', 'compute',
            'compute/pose', 'compute/culling', 'compute/collision', 'compute/optics', 'compute/spatial',
            'compute/skinning', 'compute/splines', 'compute/color', 'compute/packing', 'compute/noise', 'compute/xr-async']) {
            const exported = await import(`@jyostudio/math/${path}`);
            expect(Object.keys(exported).length, path).to.be.above(0);
            for (const [key, value] of Object.entries(exported)) {
                if (path === 'compute/culling' && ['checkCullingUint','checkLOD','cullingPlanes'].includes(key)) continue;
                if (path === 'compute/noise' && ['noiseSize','noiseOptions'].includes(key)) continue;
                expect(value, `${path}:${key}`).not.to.equal(undefined);
                expect(value, `${path}:${key}`).to.equal(math[key]);
            }
        }
    });

    it('exposes the math classes and buffers from the root', () => {
        for (const name of ['ComputeContext', 'NumericBuffer', 'Batch', 'List', 'BoundingBox', 'BoundingSphere', 'BoundingFrustum',
            'ContainmentType', 'CubicBezier', 'Curve', 'CurveContinuity', 'CurveKey', 'CurveKeyCollection',
            'CurveLoopType', 'CurveTangent', 'MathHelper', 'Matrix', 'Plane', 'PlaneIntersectionType', 'Point',
            'Quaternion', 'Ray', 'Rectangle', 'Vector2', 'Vector3', 'Vector4', 'Vector2Buffer', 'Vector3Buffer',
            'Vector4Buffer', 'QuaternionBuffer', 'MatrixBuffer']) expect(math[name], name).to.be.a('function');
        expect(new math.Vector3Buffer(1)).to.be.instanceOf(math.NumericBuffer);
        expect(math).not.to.have.any.keys('Geometry', 'GeometryBuffer');
    });

    it('matches the mutable curve at arbitrary times and snapshots keys, tangents and loops', () => {
        const curve = new Curve();
        curve.keys.addRange([new CurveKey(3, 5, 1, 2, CurveContinuity.step), new CurveKey(5, 7),
            new CurveKey(7, 11, 3, -2), new CurveKey(10, -1)]);
        expect(curve.evaluate(4)).to.equal(5);
        expect(curve.evaluate(5)).to.equal(7);
        for (const loop of CurveLoopType.getAll()) {
            curve.preLoop = curve.postLoop = loop;
            const sample = curve.createSampler();
            for (const t of [3, 5.1, 4, 4.1, -11, 6.5, 9, 7, 7, 8, 10, 11, 30, -1, 1e12]) {
                expect(sample(t), `${loop.description}:${t}`).to.be.closeTo(curve.evaluate(t), 1e-9);
            }
        }
        const sample = curve.createSampler();
        curve.keys[0].value = -99;
        expect(sample(3)).to.equal(5);
        expect(curve.evaluate(3)).to.equal(-99);
        curve.keys.add(new CurveKey(5, 42));
        expect(() => curve.createSampler()).to.throw(RangeError);
    });
});
