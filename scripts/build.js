import * as esbuild from 'esbuild';
import overloadPlugin from '@jyostudio/overload/esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, '../src');
const distDir = path.resolve(__dirname, '../dist');

/**
 * 收集一个源码目录中的 JS 入口：排除仅保留声明供类型引用、或仅作为按需加载着色器块的内部模块。
 * @param dir 源码目录绝对路径。
 * @returns 需要输出 JS 入口的 .ts 文件绝对路径列表。
 */
const entries = dir => fs.readdirSync(dir)
    .filter(file => file.endsWith('.ts') && !file.endsWith('-gpu.ts') && file !== 'runtime.ts' && file !== 'device.ts')
    .map(file => path.join(dir, file));
// 公开模块全部输出入口；spatial/* 与 internal/* 也被公开声明以值级相对导入引用，因此同步输出 JS。
// compute 的 runtime、device 与 *-gpu 仅在公开声明中以类型引用出现，保持为纯声明内部模块（不再从包导出暴露）。
const entryPoints = [srcDir, path.join(srcDir, 'xr'), path.join(srcDir, 'compute'),
    path.join(srcDir, 'spatial'), path.join(srcDir, 'internal')].flatMap(entries);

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
