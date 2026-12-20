import { expect } from 'chai';
import { readFile } from 'node:fs/promises';
import Enum from '@jyostudio/enum';
import List from '@jyostudio/list';
import { BoundingBox, BoundingFrustum, BoundingSphere, ContainmentType, Curve, CurveKey,
    CurveLoopType, CurveTangent, MathHelper, Matrix, Vector2, Vector3, Vector4 } from '../dist/index.js';

describe('Published ESM', () => {
    it('loads the CDN entry without any other module resolution', async () => {
        const source = await readFile(new URL('../dist/browser.js', import.meta.url));
        const browser = await import(`data:text/javascript;base64,${source.toString('base64')}`);
        const { List, Vector3, BoundingBox, ComputeContext, NumericBuffer, Vector3Buffer } = browser;
        const esm = await import('../dist/index.js');
        expect(Object.keys(browser)).to.deep.equal(Object.keys(esm));
        for (const key of Object.keys(esm)) expect(browser[key], key).not.to.equal(undefined);
        const points = new List(Vector3, [Vector3.zero, Vector3.one]);
        expect(BoundingBox.createFromPoints(points).max.equals(Vector3.one)).to.be.true;
        expect(new Vector3Buffer(ComputeContext.allocate(3))).to.be.instanceOf(NumericBuffer);
        expect(new browser.CameraIntrinsics(1, 1, 1, 1, 2, 2).fovX).to.be.closeTo(Math.PI / 2, 1e-8);
        expect(browser.EyeVisibility.both).to.equal(3);
    });

    it('shares enum identities and checks setters and overloaded arguments', () => {
        expect(ContainmentType.contains).to.be.instanceOf(Enum);
        const curve = new Curve();
        curve.preLoop = CurveLoopType.cycle;
        expect(() => { curve.preLoop = CurveTangent.linear; }).to.throw();
        expect(() => curve.computeTangents(CurveLoopType.cycle)).to.throw();
        expect(() => { Vector3.zero.x = '1'; }).to.throw();
    });

    it('accepts external List.T instances and rejects a different element type', () => {
        const Points = List.T(Vector3);
        const points = new Points([Vector3.zero, Vector3.one]);
        const box = BoundingBox.createFromPoints(points);
        expect(box.max.equals(Vector3.one)).to.be.true;
        expect(box.getCorners()).to.be.instanceOf(List);
        expect(() => BoundingBox.createFromPoints(new List(Vector2, [Vector2.zero]))).to.throw();
        expect(BoundingSphere.createFromPoints(points).radius).to.be.greaterThan(0);
        points.set(0, null);
        expect(() => BoundingBox.createFromPoints(points)).to.throw(TypeError);
        expect(() => BoundingSphere.createFromPoints(points)).to.throw(TypeError);
    });

    it('fills empty corner slots without replacing existing vectors', () => {
        for (const shape of [new BoundingBox(), new BoundingFrustum(Matrix.identity)]) {
            const existing = Vector3.one;
            const output = new List(Vector3, [existing, ...Array(7).fill(null)]);
            shape.getCorners(output);
            expect(output[0]).to.equal(existing);
            expect(output.toArray().every(v => v instanceof Vector3)).to.be.true;
        }
    });

    for (const [name, Vector] of Object.entries({ Vector2, Vector3, Vector4 })) {
        it(`transforms ${name} lists and rejects null elements`, () => {
            const source = new List(Vector, [Vector.one]);
            const target = new List(Vector, [null]);
            Vector.transform(source, Matrix.identity, target);
            expect(target[0].equals(Vector.one)).to.be.true;
            source.set(0, null);
            expect(() => Vector.transform(source, Matrix.identity, target)).to.throw(TypeError);
        });
    }

    it('preserves null keys in collections but rejects them during evaluation', () => {
        const curve = new Curve();
        curve.keys.addRange([new CurveKey(0, 1), null]);
        expect(curve.clone().keys.equals(curve.keys)).to.be.true;
        expect(curve.keys.toJSON()[1]).to.be.null;
        expect(() => curve.evaluate(0.5)).to.throw(TypeError);
    });

    it('uses the current method if an AOT target is replaced', () => {
        const clamp = MathHelper.clamp;
        try {
            MathHelper.clamp = () => 0;
            expect(MathHelper.smoothStep(1, 5, 1)).to.equal(1);
        } finally {
            MathHelper.clamp = clamp;
        }
        expect(MathHelper.smoothStep(1, 5, 1)).to.equal(5);
    });
});
