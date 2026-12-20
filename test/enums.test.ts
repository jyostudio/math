import ContainmentType from '../src/containment-type';
import PlaneIntersectionType from '../src/plane-intersection-type';
import CurveLoopType from '../src/curve-loop-type';
import CurveContinuity from '../src/curve-continuity';
import CurveTangent from '../src/curve-tangent';

describe('Enums', () => {
    it('keeps members distinct by enum and supports reverse lookup', () => {
        expect(ContainmentType.disjoint).to.be.instanceOf(ContainmentType);
        expect(ContainmentType.disjoint).not.to.be.instanceOf(PlaneIntersectionType);
        expect(ContainmentType.getByValue(0)).to.equal(ContainmentType.disjoint);
        expect(CurveLoopType.getByDescription('cycleOffset')).to.equal(CurveLoopType.cycleOffset);
    });

    describe('ContainmentType', () => {
        it('should have correct values', () => {
            expect(ContainmentType.disjoint.valueOf()).to.equal(0);
            expect(ContainmentType.contains.valueOf()).to.equal(1);
            expect(ContainmentType.intersects.valueOf()).to.equal(2);
        });
    });

    describe('PlaneIntersectionType', () => {
        it('should have correct values', () => {
            expect(PlaneIntersectionType.front.valueOf()).to.equal(0);
            expect(PlaneIntersectionType.back.valueOf()).to.equal(1);
            expect(PlaneIntersectionType.intersecting.valueOf()).to.equal(2);
        });
    });

    describe('CurveLoopType', () => {
        it('should have correct values', () => {
            expect(CurveLoopType.constant.valueOf()).to.equal(0);
            expect(CurveLoopType.cycle.valueOf()).to.equal(1);
            expect(CurveLoopType.cycleOffset.valueOf()).to.equal(2);
            expect(CurveLoopType.oscillate.valueOf()).to.equal(3);
            expect(CurveLoopType.linear.valueOf()).to.equal(4);
        });
    });

    describe('CurveContinuity', () => {
        it('should have correct values', () => {
            expect(CurveContinuity.smooth.valueOf()).to.equal(0);
            expect(CurveContinuity.step.valueOf()).to.equal(1);
        });
    });

    describe('CurveTangent', () => {
        it('should have correct values', () => {
            expect(CurveTangent.flat.valueOf()).to.equal(0);
            expect(CurveTangent.linear.valueOf()).to.equal(1);
            expect(CurveTangent.smooth.valueOf()).to.equal(2);
        });
    });
});
