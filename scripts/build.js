import * as esbuild from 'esbuild';
import overloadPlugin from '@jyostudio/overload/esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, '../src');
const distDir = path.resolve(__dirname, '../dist');

// 保持公开子路径与类型声明一致；内部着色器源码继续按需加载。
const entryPoints = [srcDir, path.join(srcDir, 'xr'), path.join(srcDir, 'compute')].flatMap(dir => fs.readdirSync(dir)
    .filter(file => file.endsWith('.ts') && !file.endsWith('-gpu.ts') && file !== 'runtime.ts' && file !== 'device.ts')
    .map(file => path.join(dir, file)));

/**
 * 使用 esbuild 执行一次构建。
 * @param label 构建标签，用于区分重载插件日志的来源。
 * @param options 传给 esbuild 的构建选项。
 * @returns 构建完成时解析的 Promise。
 */
async function build(label, options) {
    await esbuild.build({
        bundle: true,
        format: 'esm',
        minify: true,
        sourcemap: true,
        target: 'es2020',
        platform: 'browser',
        plugins: [overloadPlugin({
            /**
             * 输出重载插件生成的 AOT 编译报告。
             * @param report 重载插件报告的编译信息。
             */
            onReport: report => console.log(`${label} 的 AOT 编译报告：`, report),
        })],
        ...options,
    });
}

// 与 npm 消费者共享构造器：List.T 同时检查 instanceof 和元素标识。
await build('ESM', {
    entryPoints,
    external: ['@jyostudio/list', '@jyostudio/enum', '@jyostudio/overload'],
    outdir: distDir,
    splitting: true,
});

// CDN 入口必须无需包解析器或额外导入映射也能运行。
await build('Browser', {
    // 此独立包必须保留惰性 GPU 工厂引用的静态初始化器。
    ignoreAnnotations: true,
    entryPoints: [path.join(srcDir, 'index.ts')],
    outfile: path.join(distDir, 'browser.js'),
});
