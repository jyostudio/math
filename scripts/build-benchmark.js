import * as esbuild from 'esbuild';
import overloadPlugin from '@jyostudio/overload/esbuild';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entryPoint = path.resolve(__dirname, '../benchmark/index.ts');
const outfile = path.resolve(__dirname, '../benchmark/bundle.js');

/**
 * 将基准测试入口打包为可在浏览器中直接运行的 IIFE 脚本。
 * @returns 构建完成时解析的 Promise。
 */
async function build() {
    try {
        await esbuild.build({
            entryPoints: [entryPoint],
            plugins: [overloadPlugin({
                /**
                 * 输出基准测试的重载 AOT 编译报告。
                 * @param report 重载插件报告的编译信息。
                 */
                onReport: report => console.log('基准测试 AOT：', report),
            })],
            outfile: outfile,
            bundle: true,
            ignoreAnnotations: true,
            format: 'iife', // 浏览器使用的立即调用函数表达式
            minify: false,
            sourcemap: true,
            target: ['es2020'],
            platform: 'browser',
        });
        console.log('基准测试构建成功！');
    } catch (error) {
        console.error('基准测试构建失败：', error);
        process.exit(1);
    }
}

build();
