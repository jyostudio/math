import { assert, expect } from 'chai';

// 与浏览器测试页面提供的全局对象保持一致。
Object.assign(globalThis, { assert, expect });

/** Mocha 根钩子集合，用于在整套测试结束时校验重载守卫的命中情况。 */
export const mochaHooks = {
    /** 全部测试结束后断言重载 AOT 守卫至少命中一次。 */
    afterAll() {
        const stats = globalThis[Symbol.for('@jyostudio/overload:stats')];
        expect(stats?.hits, 'AOT guard hits').to.be.greaterThan(0);
    },
};
