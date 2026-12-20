import * as esbuild from 'esbuild';
import overloadPlugin from '@jyostudio/overload/esbuild';

try {
    await esbuild.build({
        entryPoints: ['test/all.ts'],
        plugins: [overloadPlugin({
            profile: true,
            /**
             * 输出测试 AOT 报告，并校验重载声明与跨模块 AOT 保护是否存在。
             * @param report 重载插件生成的 AOT 编译报告。
             */
            onReport(report) {
                console.log('测试 AOT：', report);
                if (!report.declarations || !report.crossFile) {
                    throw new Error('缺少已编译的重载或跨模块 AOT 保护。');
                }
            },
        })],
        bundle: true,
        ignoreAnnotations: true,
        outfile: 'test/bundle.js',
        sourcemap: true,
        format: 'iife',
        target: ['es2020'],
        platform: 'browser',
    });
    console.log('测试包构建成功。');
} catch (e) {
    console.error('构建失败：', e);
    process.exit(1);
}
