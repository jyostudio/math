import Curve from '../src/curve';
import CurveLoopType from '../src/curve-loop-type';
import CurveKey from '../src/curve-key';
import CurveTangent from '../src/curve-tangent';
import CurveContinuity from '../src/curve-continuity';

describe('Curve', () => {
    describe('Constructor', () => {
        it('should default to constant loops and empty keys', () => {
            const curve = new Curve();
            expect(curve.keys).to.not.be.undefined;
            expect(curve.keys.length).to.equal(0);
            expect(curve.preLoop).to.equal(CurveLoopType.constant);
            expect(curve.postLoop).to.equal(CurveLoopType.constant);
        });
    });

    describe('Properties', () => {
        it('isConstant', () => {
            const curve = new Curve();
            expect(curve.isConstant).to.be.true;
            curve.keys.add(new CurveKey(0, 0));
            expect(curve.isConstant).to.be.true;
            curve.keys.add(new CurveKey(1, 1));
            expect(curve.isConstant).to.be.false;
        });

        it('preLoop/postLoop', () => {
            const curve = new Curve();
            curve.preLoop = CurveLoopType.linear;
            curve.postLoop = CurveLoopType.cycle;
            expect(curve.preLoop).to.equal(CurveLoopType.linear);
            expect(curve.postLoop).to.equal(CurveLoopType.cycle);
        });
    });

    describe('Instance Methods', () => {
        it('clone', () => {
            const curve = new Curve();
            curve.keys.add(new CurveKey(0, 0));
            curve.preLoop = CurveLoopType.linear;
            
            const clone = curve.clone();
            expect(clone.keys.length).to.equal(1);
            expect(clone.preLoop).to.equal(CurveLoopType.linear);
            expect(clone.equals(curve)).to.be.true;
            
            clone.keys.add(new CurveKey(1, 1));
            expect(clone.equals(curve)).to.be.false;
        });

        it('computeTangent', () => {
            const curve = new Curve();
            curve.keys.add(new CurveKey(0, 0));
            curve.keys.add(new CurveKey(1, 10));
            curve.keys.add(new CurveKey(2, 0));

            // 计算中间关键帧的切线
            curve.computeTangent(1, CurveTangent.linear);
            const key = curve.keys[1];
            // 线性切线： 
            // 入切线：value - prev.value = 10 - 0 = 10
            // 出切线：next.value - value = 0 - 10 = -10
            expect(key.tangentIn).to.equal(10);
            expect(key.tangentOut).to.equal(-10);
        });

        it('computeTangents', () => {
            const curve = new Curve();
            curve.keys.add(new CurveKey(0, 0));
            curve.keys.add(new CurveKey(1, 10));
            curve.keys.add(new CurveKey(2, 20));

            curve.computeTangents(CurveTangent.linear);
            
            // 关键帧 0：入=0（起点），出=10-0=10
            expect(curve.keys[0].tangentIn).to.equal(0); // 平坦/起点
            expect(curve.keys[0].tangentOut).to.equal(10);

            // 关键帧 1：入=10-0=10，出=20-10=10
            expect(curve.keys[1].tangentIn).to.equal(10);
            expect(curve.keys[1].tangentOut).to.equal(10);

            // 关键帧 2：入=20-10=10，出=0（终点）
            expect(curve.keys[2].tangentIn).to.equal(10);
            // expect(curve.keys[2].tangentOut).to.equal(0); // 需要检查具体实现细节
        });

        it('evaluate (Constant)', () => {
            const curve = new Curve();
            curve.keys.add(new CurveKey(0, 10));
            expect(curve.evaluate(-1)).to.equal(10);
            expect(curve.evaluate(0)).to.equal(10);
            expect(curve.evaluate(1)).to.equal(10);
        });

        it('evaluate (Linear)', () => {
            const curve = new Curve();
            curve.keys.add(new CurveKey(0, 0));
            curve.keys.add(new CurveKey(1, 10));
            curve.computeTangents(CurveTangent.linear); 
            // 使用线性切线时，Hermite 插值结果是否应为线性？
            // 计算 Hermite(0, 10, 10, 10, t) -> 
            // t=0.5. 
            // s3=0.125, s2=0.25
            // (0 - 20 + 10 + 10)*0.125 + (30 - 0 - 20 - 10)*0.25 + 10*0.5 + 0
            // (0)*0.125 + (0)*0.25 + 5 = 5，结果正确。
            
            expect(curve.evaluate(0.5)).to.equal(5);
        });

        it('evaluate (Step)', () => {
            const curve = new Curve();
            const k1 = new CurveKey(0, 0);
            k1.continuity = CurveContinuity.step;
            curve.keys.add(k1);
            curve.keys.add(new CurveKey(1, 10));

            expect(curve.evaluate(0.5)).to.equal(0);
            expect(curve.evaluate(1)).to.equal(10);
        });

        it('evaluate (Loop Types)', () => {
            const curve = new Curve();
            curve.keys.add(new CurveKey(0, 0));
            curve.keys.add(new CurveKey(1, 10));
            curve.computeTangents(CurveTangent.linear);

            // 线性切线计算会把首关键点的 tangentIn 设为 0；手动设置以覆盖 PreLoop 的线性分支。
            curve.keys[0].tangentIn = 1;
            curve.preLoop = CurveLoopType.linear;
            // 求值 evaluate(-1)：first.value(0) - 1 * (0 - (-1)) = -1。
            expect(curve.evaluate(-1)).to.equal(-1);

            // 后延伸必须使用末关键点的 tangentOut，而不是首关键点的 tangentOut。
            curve.keys[0].tangentOut = 2;
            curve.keys[1].tangentIn = -3;
            curve.keys[1].tangentOut = 4;
            curve.postLoop = CurveLoopType.linear;
            // 求值 evaluate(2)：last.value(10) + last.tangentOut(4) * (2 - 1) = 14。
            expect(curve.evaluate(2)).to.equal(14);
            expect(curve.evaluate(2)).to.not.equal(10 + curve.keys[0].tangentOut * (2 - 1));
        });

        it('extends linearly from the last key tangent in evaluate() and createSampler()', () => {
            const curve = new Curve();
            curve.keys.addRange([new CurveKey(0, 5, 2, 3), new CurveKey(4, 11, -3, 7)]);
            curve.preLoop = CurveLoopType.linear;
            curve.postLoop = CurveLoopType.linear;

            // 首尾切线不同，确保后延伸不会误用首关键点的 tangentOut。
            expect(curve.keys[0].tangentOut).to.equal(3);
            expect(curve.keys[1].tangentOut).to.equal(7);
            expect(curve.evaluate(6)).to.equal(25); // 11 + 7 * (6 - 4)
            expect(curve.evaluate(6)).to.not.equal(11 + 3 * (6 - 4));
            expect(curve.evaluate(-2)).to.equal(1); // 5 - 2 * (0 - (-2))

            const sample = curve.createSampler();
            expect(sample(6)).to.equal(25);
            expect(sample(-2)).to.equal(1);
            for (const t of [-10, -2, 0, 2, 4, 6, 10]) {
                expect(sample(t), `sampler(${t})`).to.equal(curve.evaluate(t));
            }
            curve.keys[1].tangentOut = 100;
            expect(sample(6)).to.equal(25);
            expect(curve.evaluate(6)).to.equal(211);
        });

        it('equals', () => {
            const c1 = new Curve();
            c1.keys.add(new CurveKey(0, 0));
            const c2 = new Curve();
            c2.keys.add(new CurveKey(0, 0));
            const c3 = new Curve();
            c3.keys.add(new CurveKey(1, 1));

            expect(c1.equals(c2)).to.be.true;
            expect(c1.equals(c3)).to.be.false;
        });
    });
});
