import { assert, expect } from 'chai';

// 与浏览器测试页面提供的全局对象保持一致。
Object.assign(globalThis, { assert, expect });

// 请求测试用 WebGPU 适配器：没有 navigator.gpu、请求抛错或没有适配器时统一得到 null，
// 供测试通过 this.skip() 记为 pending，而不是在无 GPU 环境里报错。
globalThis.requestTestGPU = async () => {
    try {
        return (await globalThis.navigator?.gpu?.requestAdapter()) ?? null;
    } catch {
        return null;
    }
};

/** Mocha 根钩子集合，用于在整套测试结束时校验重载守卫的命中情况。 */
export const mochaHooks = {
    /** 全部测试结束后断言重载 AOT 守卫至少命中一次。 */
    afterAll() {
        const stats = globalThis[Symbol.for('@jyostudio/overload:stats')];
        expect(stats?.hits, 'AOT guard hits').to.be.greaterThan(0);
    },
};
