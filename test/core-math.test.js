import { expect } from 'chai';
import { MathHelper as M, Range, Vector2Int, Vector3Int, Vector2, Vector3, Matrix, Plane, Ray,
    BoundingBox, BoundingFrustum, BoundingSphere, Viewport } from '@jyostudio/math';

describe('Game math and picking', () => {
    it('uses absolute and relative tolerances without accepting NaN or unlike infinities', () => {
        expect(M.approximately(1e10 + 1, 1e10)).to.equal(true);
        expect(M.approximately(0, 1e-8)).to.equal(true);
        expect(M.approximately(Infinity, Infinity)).to.equal(true);
        expect(M.nearlyEqual(Infinity, -Infinity)).to.equal(false);
        expect(M.nearlyEqual(NaN, NaN)).to.equal(false);
        expect(Object.is(M.copySign(0, -1), -0)).to.equal(true);
        expect(M.copySign(1, -0)).to.equal(-1);
        expect(M.frac(-1.25)).to.equal(.75);
        expect(M.remap(1, 2, 0, -10, 10)).to.equal(0);
        expect(M.smootherStep(1, 3, .5)).to.equal(2);
        expect(M.snap(14.125, .5, .25)).to.equal(14.25);
        expect(M.repeat(-.5, 3)).to.equal(2.5);
        expect(M.pingPong(-.5, 3)).to.equal(.5);
        expect(() => M.repeat(0, 0)).to.throw(RangeError);
    });

    it('handles large integers and arbitrary alignments without converting through int32', () => {
        for (let k = 1; k <= 52; k++) {
            const n = 2 ** k;
            expect(M.isPowerOfTwo(n)).to.equal(true);
            expect(M.isPowerOfTwo(n + 1)).to.equal(false);
            expect(M.log2Floor(n - 1)).to.equal(k - 1);
            expect(M.log2Ceil(n + 1)).to.equal(k + 1);
            expect(M.previousPowerOfTwo(n + 1)).to.equal(n);
            expect(M.nextPowerOfTwo(n)).to.equal(n);
        }
        expect(M.alignUp(-7, 3)).to.equal(-6);
        expect(M.alignDown(-7, 3)).to.equal(-9);
        expect(M.isAligned(2 ** 41, 256)).to.be.true;
        expect(() => M.alignUp(Number.MAX_SAFE_INTEGER, 16)).to.throw(RangeError);
        expect(() => M.alignDown(1, 0)).to.throw(RangeError);
        expect(() => new Vector3Int(.01)).to.throw(RangeError);
        expect([...Vector2Int.floor(new Vector2(-.5, 2 ** 40))]).to.deep.equal([-1, 2 ** 40]);
        expect(Vector3Int.manhattanDistance(Vector3Int.zero, new Vector3Int(-3, 5, 2))).to.equal(10);
        expect(new Range(-1, 2).intersection(new Range(2, 3)).length).to.equal(0);
        expect(new Range(-1, 2).intersection(new Range(3, 4))).to.equal(null);
    });

    it('damps independently of step subdivision and follows the shorter arc', () => {
        const a = { velocity: 0 }, b = { velocity: 0 };
        const half = M.smoothDamp(0, 1, a, .25, .1);
        expect(M.smoothDamp(half, 1, a, .25, .1)).to.be.closeTo(M.smoothDamp(0, 1, b, .25, .2), 1e-14);
        expect(a.velocity).to.be.closeTo(b.velocity, 1e-14);
        expect(M.damp(10, 20, Math.LN2, 1)).to.equal(15);
        const left = Math.PI - .1, right = -Math.PI + .1;
        expect(M.deltaAngle(left, right)).to.be.closeTo(.2, 1e-12);
        expect(M.lerpAngle(left, right, .5)).to.be.closeTo(Math.PI, 1e-12);
        expect(M.clampAngle(2.9, left, right)).to.equal(left);
        expect(M.moveTowardsAngle(left, right, .05)).to.be.closeTo(left + .05, 1e-12);
    });

    it('normalizes planes in place and rejects degenerate coefficients atomically', () => {
        const p = new Plane(0, 3, 4, 10);
        Plane.normalize(p, p);
        expect(p.d).to.equal(2);
        expect(Plane.tryNormalize(new Plane(), p)).to.be.false;
        expect(p.d).to.equal(2);
        expect(p.tryNormalize()).to.be.true;
    });

    it('distinguishes ray parameters and distances for scaled directions', () => {
        const hit = { point: new Vector3(), distance: -1, t: -1 };
        const sphere = new BoundingSphere(Vector3.zero, 1);
        const targets = [sphere, new BoundingBox(new Vector3(-1), Vector3.one), new Plane(0, 0, -1, -1)];
        for (const target of targets) for (const speed of [1e-15, 1, 2, 1e12]) {
            const r = new Ray(new Vector3(0, 0, -3), new Vector3(0, 0, speed));
            expect(r.tryIntersect(target, hit)).to.be.true;
            expect(hit.distance).to.be.closeTo(2, 1e-12);
            expect(hit.t * speed).to.be.closeTo(2, 1e-12);
            expect(hit.point.z).to.be.closeTo(-1, 1e-12);
        }
        expect(new Ray(new Vector3(2), Vector3.zero).tryIntersect(sphere, hit)).to.be.false;
        expect(hit.distance).to.equal(2);
        const frustum = new BoundingFrustum(Matrix.identity);
        expect(new Ray(new Vector3(0, 0, -2), new Vector3(0, 0, 2)).intersects(frustum)).to.equal(2);
        expect(frustum.intersects(new Ray(new Vector3(2, 0, 0), Vector3.unitZ))).to.be.null;
        expect(frustum.intersects(new Ray(Vector3.zero, Vector3.forward))).to.equal(0);
    });

    for (const depthRange of ['zero-to-one', 'negative-one-to-one']) for (const reverseZ of [false, true]) {
        it(`round-trips projected positions and picks through the near plane (${depthRange}, reverse=${reverseZ})`, () => {
            const viewport = new Viewport(8, 16, 800, 400, { depthRange, reverseZ, minDepth: .2, maxDepth: .9 });
            const view = Matrix.identity;
            const projection = Matrix.createPerspective({ fieldOfView: Math.PI / 2, aspectRatio: 2, near: 1, far: Infinity, depthRange, reverseZ });
            const frustum = BoundingFrustum.fromMatrix(projection, { depthRange, reverseZ });
            expect(frustum.infiniteFar).to.be.true;
            expect(frustum.intersects(new Ray(Vector3.zero, Vector3.forward))).to.be.closeTo(1, 1e-6);
            expect(frustum.intersects(new BoundingSphere(new Vector3(0, 0, -1e6), 10))).to.be.true;
            expect(() => frustum.getCorners()).to.throw(RangeError);
            const point = new Vector3(1, 1, -4);
            const screen = Vector3.worldToScreen(point, viewport, view, projection);
            expect(screen.x).to.be.closeTo(458, 1e-4);
            expect(screen.y).to.be.closeTo(166, 1e-4);
            const back = Vector3.screenToWorld(screen, viewport, view, projection);
            expect(Vector3.distance(point, back)).to.be.lessThan(1e-5);
            const uv = Vector3.worldToViewport(point, viewport, view, projection);
            expect(Vector3.distance(Vector3.viewportToWorld(uv, viewport, view, projection), point)).to.be.lessThan(1e-5);
            const ray = Ray.fromScreenPoint(new Vector2(408, 216), viewport, view, projection);
            expect(ray.position.z).to.be.closeTo(-1, 1e-5);
            expect(ray.direction.z).to.be.closeTo(-1, 1e-5);
            expect(Ray.fromViewportPoint(new Vector2(.5), viewport, view, projection).equals(ray)).to.be.true;
            expect(() => viewport.screenToWorld(screen, view, Matrix.createScale(0))).to.throw(RangeError);
        });
    }
});
