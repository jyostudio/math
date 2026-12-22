import { expect } from 'chai';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as math from '@jyostudio/math';
import Vector3Legacy from '../dist/vector3.js';
import { Curve, CurveContinuity, CurveKey, CurveLoopType } from '@jyostudio/math/animation';

const packageDir = fileURLToPath(new URL('..', import.meta.url));
const distDir = path.join(packageDir, 'dist');

/** 通过 package.json exports 可达的公开模块子路径。 */
const PUBLIC_PATHS = [
    'core', 'algebra', 'primitives', 'primitives/2d', 'primitives/3d', 'collision',
    'spatial', 'graphics', 'animation', 'procedural', 'memory', 'backends',
    'xr', 'xr/view', 'xr/tracking', 'xr/depth', 'xr/interaction', 'xr/camera',
    'compute', 'compute/gpu', 'compute/xr-depth', 'compute/xr-async', 'compute/optics',
    'compute/culling', 'compute/skinning', 'compute/pose', 'compute/collision', 'compute/color',
    'compute/packing', 'compute/splines', 'compute/spatial', 'compute/noise'
];

/** 子路径模块内保留、但不从根入口重导出的值导出。 */
const MODULE_LOCAL_EXPORTS = {
    'compute/culling': ['checkCullingUint', 'checkLOD', 'cullingPlanes'],
    'compute/noise': ['noiseSize', 'noiseOptions'],
    'compute/gpu': ['checkStorage']
};

/**
 * 递归列出目录下所有普通文件。
 * @param dir 目录绝对路径。
 * @returns 目录内文件的绝对路径列表。
 */
function walk(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
    });
}

/**
 * 将绝对路径转换为相对 dist 的 POSIX 风格路径。
 * @param file 文件绝对路径。
 * @returns 以 `/` 分隔的相对路径。
 */
function relative(file) {
    return path.relative(distDir, file).split(path.sep).join('/');
}

describe('Public math entry points', () => {
    it('shares runtime exports across the root and public subpaths', async () => {
        expect(Vector3Legacy).to.equal(math.Vector3);
        expect(math.Matrix4x4).to.equal(math.Matrix);
        for (const id of PUBLIC_PATHS) {
            const exported = await import(`@jyostudio/math/${id}`);
            expect(Object.keys(exported).length, id).to.be.above(0);
            for (const [key, value] of Object.entries(exported)) {
                if (MODULE_LOCAL_EXPORTS[id]?.includes(key)) {
                    expect(math[key], `${id}:${key} 不应从根入口导出`).to.equal(undefined);
                    continue;
                }
                expect(value, `${id}:${key}`).not.to.equal(undefined);
                expect(value, `${id}:${key}`).to.equal(math[key]);
            }
            const target = fileURLToPath(import.meta.resolve(`@jyostudio/math/${id}`));
            expect(target.startsWith(distDir + path.sep), `${id} 应解析到 dist`).to.be.true;
            expect(existsSync(target), `${id} 的 JS 目标`).to.be.true;
            expect(existsSync(target.replace(/\.js$/, '.d.ts')), `${id} 的声明目标`).to.be.true;
        }
    });

    it('matches the actual built module inventory and keeps declarations resolvable', async () => {
        const files = walk(distDir);
        const declarations = files.filter(file => file.endsWith('.d.ts')).map(relative).sort();
        // 真实入口清单：同时拥有 .d.ts 的 .js 文件（排除无独立声明的 CDN 单文件 browser.js）。
        const entries = files.filter(file => file.endsWith('.js')).map(relative)
            .filter(rel => rel !== 'browser.js' && existsSync(path.join(distDir, rel.replace(/\.js$/, '.d.ts'))))
            .map(rel => rel.replace(/\.js$/, '')).sort();
        for (const id of PUBLIC_PATHS) {
            const target = fileURLToPath(import.meta.resolve(`@jyostudio/math/${id}`));
            expect(entries, id).to.include(relative(target).replace(/\.js$/, ''));
        }
        expect(entries).to.include.members([
            'compute/gpu', 'compute/xr-depth', 'compute/xr-async', 'spatial',
            'spatial/bvh', 'internal/compute-context', 'internal/batch-types'
        ]);
        // 只有声明、没有 JS 的模块必须仅是 compute 内部模块（公开声明仅以类型引用它们）。
        const withoutJS = declarations.filter(file => !existsSync(path.join(distDir, file.replace(/\.d\.ts$/, '.js'))))
            .map(file => file.replace(/\.d\.ts$/, ''));
        const internalCompute = ['compute/runtime', 'compute/device', ...readdirSync(path.join(packageDir, 'src/compute'))
            .filter(file => file.endsWith('-gpu.ts')).map(file => `compute/${file.slice(0, -3)}`)].sort();
        expect(withoutJS.sort()).to.deep.equal(internalCompute);
        for (const id of PUBLIC_PATHS) expect(withoutJS, id).not.to.include(id);
        for (const id of internalCompute) {
            const error = await import(`@jyostudio/math/${id}`).then(() => undefined, reason => reason);
            expect(error?.code, id).to.equal('ERR_PACKAGE_PATH_NOT_EXPORTED');
        }
        // 所有 .d.ts 中的相对导入都必须能解析；无 JS 的内部模块只能被类型级语句引用。
        for (const file of files.filter(candidate => candidate.endsWith('.d.ts'))) {
            const lines = readFileSync(file, 'utf8').split(/\r?\n/);
            for (const line of lines) {
                for (const match of line.matchAll(/(?:from|import\()\s*['"](\.[^'"]+)['"]/g)) {
                    const spec = match[1];
                    const resolved = path.resolve(path.dirname(file), spec);
                    const declaration = resolved.endsWith('.js') ? resolved.replace(/\.js$/, '.d.ts') : resolved;
                    expect(existsSync(declaration), `${relative(file)} 的相对导入 ${spec} 应有声明`).to.be.true;
                    const declarationId = relative(declaration).replace(/\.d\.ts$/, '');
                    if (withoutJS.includes(declarationId)) {
                        const trimmed = line.trim();
                        const specifiers = trimmed.match(/^(?:import|export)\s*\{([^}]*)\}\s*from\b/);
                        const typeOnly = /^(?:import|export)\s+type\b/.test(trimmed) ||
                            (specifiers && specifiers[1].split(',').map(item => item.trim()).filter(Boolean)
                                .every(item => /^type\s/.test(item)));
                        expect(typeOnly, `${relative(file)} 对无 JS 模块 ${spec} 只能使用类型导入`)
                            .to.be.true;
                    } else if (resolved.endsWith('.js')) {
                        expect(existsSync(resolved), `${relative(file)} 的相对导入 ${spec} 应有 JS`).to.be.true;
                    }
                }
            }
        }
        // 所有非通配、非 null 的 package.json exports 目标都必须存在。
        const pkg = JSON.parse(readFileSync(path.join(packageDir, 'package.json'), 'utf8'));
        const targets = [];
        const collect = value => {
            if (typeof value === 'string') targets.push(value);
            else if (value && typeof value === 'object') Object.values(value).forEach(collect);
        };
        for (const [key, value] of Object.entries(pkg.exports)) {
            if (key.includes('*') || value === null) continue;
            collect(value);
        }
        for (const target of targets) expect(existsSync(path.join(packageDir, target)), target).to.be.true;
    });

    it('exposes the math classes and buffers from the root', () => {
        for (const name of ['ComputeContext', 'NumericBuffer', 'Batch', 'List', 'BoundingBox', 'BoundingSphere', 'BoundingFrustum',
            'ContainmentType', 'CubicBezier', 'Curve', 'CurveContinuity', 'CurveKey', 'CurveKeyCollection',
            'CurveLoopType', 'CurveTangent', 'MathHelper', 'Matrix', 'Plane', 'PlaneIntersectionType', 'Point',
            'Quaternion', 'Ray', 'Rectangle', 'Vector2', 'Vector3', 'Vector4', 'Vector2Buffer', 'Vector3Buffer',
            'Vector4Buffer', 'QuaternionBuffer', 'MatrixBuffer']) expect(math[name], name).to.be.a('function');
        expect(new math.Vector3Buffer(1)).to.be.instanceOf(math.NumericBuffer);
        expect(math).not.to.have.any.keys('Geometry', 'GeometryBuffer');
    });

    it('keeps AABB3, XR_FINGERS and worldFromXRTransform as behavior-identical aliases', () => {
        expect(math.AABB3).to.equal(math.BoundingBox);
        const box = new math.AABB3(new math.Vector3(1, 2, 3), new math.Vector3(4, 5, 6));
        expect(box).to.be.instanceOf(math.BoundingBox);
        expect(box.min.toArray()).to.deep.equal([1, 2, 3]);
        expect(box.max.toArray()).to.deep.equal([4, 5, 6]);

        expect(math.XR_FINGERS).to.deep.equal(['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger']);
        expect(math.worldFromXRTransform).to.equal(math.rigidMatrixFromXR);
        const pose = { position: new math.Vector3(1, 2, 3), orientation: math.Quaternion.identity };
        expect(math.worldFromXRTransform(pose).equals(math.rigidMatrixFromXR(pose))).to.be.true;
        expect(math.worldFromXRTransform(pose).translation.toArray()).to.deep.equal([1, 2, 3]);
    });

    it('matches the mutable curve at arbitrary times and snapshots keys, tangents and loops', () => {
        const curve = new Curve();
        curve.keys.addRange([new CurveKey(3, 5, 1, 2, CurveContinuity.step), new CurveKey(5, 7),
            new CurveKey(7, 11, 3, -2), new CurveKey(10, -1)]);
        expect(curve.evaluate(4)).to.equal(5);
        expect(curve.evaluate(5)).to.equal(7);
        for (const loop of CurveLoopType.getAll()) {
            curve.preLoop = curve.postLoop = loop;
            const sample = curve.createSampler();
            for (const t of [3, 5.1, 4, 4.1, -11, 6.5, 9, 7, 7, 8, 10, 11, 30, -1, 1e12]) {
                expect(sample(t), `${loop.description}:${t}`).to.be.closeTo(curve.evaluate(t), 1e-9);
            }
        }
        const sample = curve.createSampler();
        curve.keys[0].value = -99;
        expect(sample(3)).to.equal(5);
        expect(curve.evaluate(3)).to.equal(-99);
        curve.keys.add(new CurveKey(5, 42));
        expect(() => curve.createSampler()).to.throw(RangeError);
    });
});
