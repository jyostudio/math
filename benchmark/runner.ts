
/** 单个基准测试项的测量结果。 */
export interface BenchmarkResult {
    /** 所属测试套件的名称。 */
    suite: string;
    /** 测试项的名称。 */
    name: string;
    /** 每秒可执行的测试操作次数。 */
    opsPerSecond: number;
}

/** 基准测试套件，按顺序注册并运行一组同步测试用例。 */
export class BenchmarkSuite {
    /** 套件名称。 */
    name: string;
    /** 该套件包含的测试用例列表。 */
    tests: {
        /** 测试用例名称。 */
        name: string;
        /** 执行一次该测试用例的同步函数。 */
        fn: () => void;
    }[] = [];

    /**
     * 创建指定名称的基准测试套件。
     * @param name 套件名称。
     */
    constructor(name: string) {
        this.name = name;
    }

    /**
     * 向当前套件追加一个测试用例。
     * @param name 测试用例名称。
     * @param fn 执行一次测试用例的同步函数。
     * @returns 当前套件实例，便于链式调用。
     */
    add(name: string, fn: () => void) {
        this.tests.push({ name, fn });
        return this;
    }

    /**
     * 依次测量套件内所有测试用例的每秒操作数。
     * @param onProgress 可选回调，每完成一个测试项时收到其结果。
     * @returns 解析为按测试顺序排列的基准结果列表的 Promise。
     */
    async run(onProgress?: (result: BenchmarkResult) => void): Promise<BenchmarkResult[]> {
        const results: BenchmarkResult[] = [];
        
        for (const test of this.tests) {
            // 预热
            let count = 100;
            let start = performance.now();
            for(let i=0; i<count; i++) test.fn();
            let end = performance.now();
            
            // 估算约 50 毫秒对应的执行次数
            let duration = end - start;
            if (duration === 0) duration = 0.001; // 避免除以零
            
            // 让每批操作耗时约 50 毫秒
            const batchSize = Math.max(100, Math.ceil((50 / duration) * count));
            
            // 运行约 500 毫秒
            const targetTime = 500;
            let totalOps = 0;
            const runStart = performance.now();
            
            while (performance.now() - runStart < targetTime) {
                for(let i=0; i<batchSize; i++) test.fn();
                totalOps += batchSize;
            }
            
            const runEnd = performance.now();
            const opsPerSecond = (totalOps / (runEnd - runStart)) * 1000;
            
            const result = {
                suite: this.name,
                name: test.name,
                opsPerSecond
            };
            
            results.push(result);
            if (onProgress) onProgress(result);
            
            // 让出执行权给界面
            await new Promise(resolve => setTimeout(resolve, 0));
        }
        return results;
    }
}

/** 全局注册的基准测试套件列表。 */
export const suites: BenchmarkSuite[] = [];

/**
 * 创建测试套件，执行注册回调并加入全局套件列表。
 * @param name 套件名称。
 * @param setup 向新套件注册测试用例的初始化回调。
 */
export function suite(name: string, setup: (s: BenchmarkSuite) => void) {
    const s = new BenchmarkSuite(name);
    setup(s);
    suites.push(s);
}
