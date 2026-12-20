import BoundingFrustum from '../src/bounding-frustum';
import Matrix from '../src/matrix';
import Vector3 from '../src/vector3';
import BoundingBox from '../src/bounding-box';
import BoundingSphere from '../src/bounding-sphere';
import Plane from '../src/plane';
import Ray from '../src/ray';
import ContainmentType from '../src/containment-type';
import PlaneIntersectionType from '../src/plane-intersection-type';
import List from '@jyostudio/list';

describe('BoundingFrustum', () => {
    describe('Static Properties', () => {
        it('cornerCount should be 8', () => {
            expect(BoundingFrustum.cornerCount).to.equal(8);
        });
    });

    describe('Constructor', () => {
        it('should accept Matrix', () => {
            const matrix = Matrix.identity;
            const frustum = new BoundingFrustum(matrix);
            expect(frustum.matrix.equals(matrix)).to.be.true;
        });
    });

    describe('Properties', () => {
        it('planes (near, far, left, right, top, bottom)', () => {
            // 单位矩阵视锥：
            // 近面：z=0？远面：z=1？（取决于投影约定）
            // 改用已知的投影矩阵。
            // 透视投影：PerspectiveFieldOfView(fieldOfView, aspectRatio, nearPlaneDistance, farPlaneDistance)
            const projection = Matrix.createPerspectiveFieldOfView(Math.PI / 4, 1, 1, 100);
            const frustum = new BoundingFrustum(projection);
            
            expect(frustum.near).to.not.be.undefined;
            expect(frustum.far).to.not.be.undefined;
            expect(frustum.left).to.not.be.undefined;
            expect(frustum.right).to.not.be.undefined;
            expect(frustum.top).to.not.be.undefined;
            expect(frustum.bottom).to.not.be.undefined;
        });
    });

    describe('Instance Methods', () => {
        it('contains (Point)', () => {
            // 单位矩阵通常把 -1..1 映射到 -1..1？
            // 或者使用 ViewProjection（视图投影矩阵）。
            // 改用正交投影，便于推理。
            // 正交投影：CreateOrthographic(width, height, zNear, zFar)
            // 参数：width=10，height=10，zNear=0，zFar=10。
            // 盒范围应为 -5..5、-5..5、0..-10（或 0..10，取决于手性）。
            // XNA 使用右手坐标系？
            // 先用单位矩阵做一次简单的点检查。
            // 单位矩阵视锥通常是中心在原点的单位立方体，还是 0..1？
            // 实际上，BoundingFrustum 会从矩阵中提取平面。
            // 单位矩阵：
            // m11=1，m22=1，m33=1，m44=1。
            // 平面 0（近面）：-m13, -m23, -m33, -m43 => 0, 0, -1, -1。法线 (0,0,-1)，D=-1。条件 z <= -1？
            // 手工计算越来越复杂。
            // 还是依赖一致性检查。
            
            const projection = Matrix.createPerspectiveFieldOfView(Math.PI / 4, 1, 1, 100);
            const frustum = new BoundingFrustum(projection);
            
            // 视锥内的点（例如位于 Z 轴前方）
            // 在 XNA/MonoGame 中，前方是 -Z。
            // Near=1，Far=100，因此 z 应位于 -1 到 -100 之间。
            const insidePoint = new Vector3(0, 0, -10);
            expect(frustum.contains(insidePoint)).to.equal(ContainmentType.contains);
            
            const outsidePoint = new Vector3(0, 0, 10); // 相机后方的点
            expect(frustum.contains(outsidePoint)).to.equal(ContainmentType.disjoint);
        });

        it('contains (BoundingBox)', () => {
            const projection = Matrix.createPerspectiveFieldOfView(Math.PI / 4, 1, 1, 100);
            const frustum = new BoundingFrustum(projection);
            
            const insideBox = new BoundingBox(new Vector3(-1, -1, -20), new Vector3(1, 1, -10));
            expect(frustum.contains(insideBox)).to.equal(ContainmentType.contains);
        });

        it('contains (BoundingSphere)', () => {
            const projection = Matrix.createPerspectiveFieldOfView(Math.PI / 4, 1, 1, 100);
            const frustum = new BoundingFrustum(projection);
            
            const insideSphere = new BoundingSphere(new Vector3(0, 0, -10), 1);
            expect(frustum.contains(insideSphere)).to.equal(ContainmentType.contains);
        });

        it('equals', () => {
            const m1 = Matrix.identity;
            const m2 = Matrix.identity;
            const f1 = new BoundingFrustum(m1);
            const f2 = new BoundingFrustum(m2);
            expect(f1.equals(f2)).to.be.true;
        });

        it('getCorners', () => {
            const frustum = new BoundingFrustum(Matrix.identity);
            const corners = frustum.getCorners();
            expect(corners.length).to.equal(8);
        });

        it('intersects (BoundingBox)', () => {
            const projection = Matrix.createPerspectiveFieldOfView(Math.PI / 4, 1, 1, 100);
            const frustum = new BoundingFrustum(projection);
            
            const box = new BoundingBox(new Vector3(-1, -1, -20), new Vector3(1, 1, -10));
            expect(frustum.intersects(box)).to.be.true;
        });

        it('intersects (Plane)', () => {
            const projection = Matrix.createPerspectiveFieldOfView(Math.PI / 4, 1, 1, 100);
            const frustum = new BoundingFrustum(projection);
            
            // 在 z=-10 处横切视锥的平面
            const plane = new Plane(new Vector3(0, 0, 1), 10); // z + 10 = 0 => z = -10
            expect(frustum.intersects(plane)).to.equal(PlaneIntersectionType.intersecting);
        });

        it('intersects (Ray)', () => {
            const projection = Matrix.createPerspectiveFieldOfView(Math.PI / 4, 1, 1, 100);
            const frustum = new BoundingFrustum(projection);
            
            // 原点位于视锥外，但射线从近平面进入。
            const ray = new Ray(new Vector3(0, 0, 0), new Vector3(0, 0, -1));
            expect(frustum.intersects(ray)).to.be.closeTo(1, 1e-6);
            expect(ray.intersects(frustum)).to.be.closeTo(1, 1e-6);

            const insideRay = new Ray(new Vector3(0, 0, -10), new Vector3(0, 0, -1));
            expect(frustum.intersects(insideRay)).to.equal(0.0);
            
            const outsideRay = new Ray(new Vector3(0, 0, 10), new Vector3(0, 0, 1));
            expect(frustum.intersects(outsideRay)).to.be.null;
        });
    });
});
