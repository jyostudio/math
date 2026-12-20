import { expect } from 'chai';
import { CameraIntrinsics, CameraBatch, BrownConradyDistortion, ComputeContext, FisheyeDistortion,
    EyeView, projectionFromXRFov, XRReprojection, timewarpUV, Vector2 } from '../dist/index.js';

const lens = new BrownConradyDistortion({ k1: .16, k2: -.02, k3: .001, p1: .003, p2: -.004 });
const fish = new FisheyeDistortion(.03, -.01, .002, .001);
/**
 * 创建测试用相机内参，可替换镜头畸变模型。
 * @param distortion 镜头畸变模型，默认使用布朗-康拉迪畸变 `lens`。
 * @returns 固定焦距、主点与图像尺寸的 CameraIntrinsics 实例。
 */
const camera = (distortion = lens) => new CameraIntrinsics(4.7, 3.7, 2.2, 1.6, 5, 3, distortion);
/**
 * 断言实际数值序列与期望序列长度相同，并逐分量按绝对容差比较。
 * @param values 实际得到的数值序列。
 * @param expected 期望的数值序列。
 * @param tolerance 每个分量的最大允许绝对误差，默认 1e-10。
 */
function near(values, expected, tolerance = 1e-10) {
    expect(values.length).to.equal(expected.length);
    expected.forEach((value, i) => expect(values[i], `component ${i}`).to.be.closeTo(value, tolerance));
}
/**
 * 构造以绕 Y 轴旋转角度定位的眼视图，使用偏心透视投影与逆 Z 深度设置。
 * @param angle 绕 Y 轴的旋转角，单位为弧度。
 * @param depthRange 深度范围约定，可取 `'zero-to-one'` 或 `'negative-one-to-one'`，默认 `'zero-to-one'`。
 * @returns 由 WebXR 形式数据建立的眼视图 EyeView。
 */
function view(angle, depthRange = 'zero-to-one') {
    const projection = projectionFromXRFov({ angleLeft: -.8, angleRight: .6, angleDown: -.55, angleUp: .51 },
        .1, 100, { depthRange, reverseZ: true });
    const transform = { position: { x: angle, y: 1.6, z: -.05 },
        orientation: { x: 0, y: Math.sin(angle / 2), z: 0, w: Math.cos(angle / 2) } };
    return EyeView.fromWebXR({ eye: 'left', transform, projectionMatrix: projection.values }, undefined,
        { depthRange, reverseZ: true });
}

describe('相机光学与 XR 时间扭曲', () => {
    it('像素中心、可复用查找表、色差、遮罩和网格', () => {
        const cam = camera(), out = new Float64Array(30), map = cam.createUndistortionMap(5, 3, out);
        expect(map).to.equal(out);
        const batch = new CameraBatch(cam), centers = batch.undistortUV(map);
        const rays = cam.createRayMap(5,3,new Float64Array(45));
        const inv = cam.createDistortionMap(5,3,new Float64Array(30));
        near(batch.distortUV(inv), centers);
        for (let i = 0; i < 15; i++) {
            const x = i % 5 + .5, y = Math.floor(i/5) + .5;
            near(centers.subarray(i*2, i*2+2), [x/5,y/3]);
            const p = cam.unproject({ x,y }, 1), len = Math.hypot(p.x,p.y,p.z);
            near(rays.subarray(i*3,i*3+3), [p.x/len,p.y/len,p.z/len]);
        }
        const rgb = cam.createChromaticAberrationMap({ red: fish });
        near(rgb.subarray(0,2), camera(fish).createUndistortionMap().subarray(0,2));
        near(rgb.subarray(2,4), map.subarray(0,2), 1e-7);
        expect(cam.createValidityMask(rgb,3)).to.have.length(15);
        const mesh = cam.createDistortionMesh(2,1);
        expect(mesh.indices).to.have.length(12);
        near(mesh.uvs, batch.distortUV(mesh.positions), 1e-6);
        expect(mesh.mask[0]).to.equal(0);
    });
    it('离线 LUT 按米制轴向深度反投影', () => {
        const b = new CameraBatch(camera(fish)), lut = b.createLUT(2,1,new Float64Array(4));
        const depths = new Float64Array([.4,2.8]);
        const expected = b.unproject(new Float64Array([1.25,1.5,3.75,1.5]),depths);
        near(b.unprojectLUT(lut,depths),expected);
        expect(() => b.unprojectLUT(lut,new Float32Array(1))).to.throw(RangeError);
        expect(b.unprojectLUT(lut,new Float32Array([0,NaN])).every(Number.isNaN)).to.equal(true);
    });
    it('非法尺寸、无解鱼眼及无效坐标', () => {
        const cam = new CameraIntrinsics(.1,.1,1.5,1.5,3,3,fish), b = new CameraBatch(cam);
        expect([...cam.createValidityMask(cam.createDistortionMap())]).to.deep.equal([0,0,0,0,1,0,0,0,0]);
        expect(() => cam.createUndistortionMap(-1,1)).to.throw(RangeError);
        expect(() => cam.createRayMap(1,1,new Float32Array(2))).to.throw(RangeError);
        expect(() => b.project(new Float32Array(4))).to.throw(RangeError);
        expect(b.project(new Float32Array([1,0,1])).every(Number.isNaN)).to.equal(true);
        expect(b.unproject(new Float32Array([1,0]),-1).every(Number.isNaN)).to.equal(true);
    });
    it('预编译结果与逐点时间扭曲一致，背向为 null/NaN', async () => {
        for (const range of ['zero-to-one','negative-one-to-one']) {
            const previous = view(-.2), current = view(.08, range), warp = XRReprojection.create(previous,current);
            const input = new Float64Array([.15,.3,.7,.85,.55,.61]);
            const expected = [];
            for (let i=0; i<input.length; i+=2) {
                const p = new Vector2(input[i],input[i+1]);
                const uv = timewarpUV(previous,current,p), q = warp.transformUV(p);
                near([q.x,q.y], [uv.x,uv.y]); expected.push(uv.x,uv.y);
            }
            near(await warp.transformUVBatchAsync(input), expected);
            near(warp.transformUVBatch(input,input), expected);
        }
        const back = XRReprojection.create(view(0),view(Math.PI));
        expect(back.transformUV({ x:.5,y:.5 })).to.equal(null);
        expect(back.transformUVBatch(new Float32Array([.5,.5])).every(Number.isNaN)).to.equal(true);
    });
    it('WebGPU 纹理与 UV 内核：直接计算、时间扭曲、RGB LUT 和透明越界', async function () {
        if (!globalThis.navigator?.gpu) this.skip();
        const adapter = await globalThis.navigator.gpu.requestAdapter();
        if (!adapter) this.skip();
        const device = await adapter.requestDevice();
        try {
            await ComputeContext.initialize({ backend: 'webgpu', simd: false, device, gpuThreshold: 1 });
            const gpu = ComputeContext.gpu;
            const usage = { COPY_SRC:1, COPY_DST:2, TEXTURE_BINDING:4, STORAGE_BINDING:8 };
            const GPUBufferUsage = { MAP_READ:1, COPY_SRC:4, COPY_DST:8, STORAGE:128 }, GPUMapMode = { READ:1 };
            const input = device.createTexture({ size:[2,1],format:'rgba8unorm',usage:usage.TEXTURE_BINDING|usage.COPY_DST });
            const result = device.createTexture({ size:[2,1],format:'rgba8unorm',usage:usage.STORAGE_BINDING|usage.COPY_SRC });
            const original = new Uint8Array([255,0,0,255, 0,0,255,255]);
            device.queue.writeTexture({ texture:input }, original, { bytesPerRow:8 }, [2,1]);
            const stage = device.createBuffer({ size:256,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST });
            /**
             * 把输出纹理复制到暂存缓冲区并异步映射读回前 8 个 RGBA 字节。
             * @returns 包含读回像素字节副本的 Promise<Uint8Array>。
             */
            const read = async () => {
                const enc = device.createCommandEncoder();
                enc.copyTextureToBuffer({texture:result},{buffer:stage,bytesPerRow:256},[2,1]);
                device.queue.submit([enc.finish()]);
                await stage.mapAsync(GPUMapMode.READ);
                const bytes = new Uint8Array(stage.getMappedRange()).slice(0,8); stage.unmap();
                return bytes;
            };
            const eye = view(0), warp = XRReprojection.create(eye,eye);
            device.pushErrorScope('validation');
            gpu.xr.undistortTexture(input,result,camera({}));
            const output = await read();
            expect((await device.popErrorScope())?.message).to.equal(undefined);
            near(output,original);
            device.pushErrorScope('validation');
            gpu.xr.timewarpTexture(input,result,warp);
            near(await read(),original);
            const back = XRReprojection.create(eye,view(Math.PI));
            gpu.xr.timewarpTexture(input,result,back);
            near(await read(),new Uint8Array(8));
            expect((await device.popErrorScope())?.message).to.equal(undefined);
            expect((await back.transformUVBatchAsync(new Float32Array([.5,.5]))).every(Number.isNaN)).to.equal(true);
            expect(() => gpu.xr.timewarpTexture(input,input,warp)).to.throw(RangeError);
            const lut = device.createBuffer({size:48,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});
            device.queue.writeBuffer(lut,0,new Float32Array([.25,.5,.5,.5,.75,.5,-1,-1,-1,-1,-1,-1]));
            gpu.xr.remapTexture(input,result,lut,3);
            near(await read(),[255,0,255,255, 0,0,0,0]);
            const uv = new Float32Array([.33,.25,.55,.6,.9,1]), turn = XRReprojection.create(eye,view(.18));
            near(await turn.transformUVBatchAsync(uv),turn.transformUVBatch(uv),1e-6);
            const out = new Float32Array(8).fill(-1), batch = new CameraBatch(camera());
            expect(await batch.distortUVAsync(uv,out)).to.equal(out);
            near(out.subarray(0,6), batch.distortUV(uv), 1e-6);
            expect(out[6]).to.equal(-1);
            const gpuOut = device.createBuffer({size:48,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC});
            device.queue.writeBuffer(lut,0,uv);
            const cmds = gpu.createCommandBatch();
            cmds.xr.distortUVBatch(lut,gpuOut,3,camera());
            cmds.copyBuffer(gpuOut,stage,24);
            cmds.xr.distortUVBatch(lut,gpuOut,3,camera(fish));
            cmds.submit();
            await stage.mapAsync(GPUMapMode.READ);
            near(new Float32Array(stage.getMappedRange(),0,6),new CameraBatch(camera()).distortUV(uv),1e-6);
            stage.unmap();
            const encoder = device.createCommandEncoder(); encoder.copyBufferToBuffer(gpuOut,0,stage,0,24);
            device.queue.submit([encoder.finish()]);
            await stage.mapAsync(GPUMapMode.READ);
            near(new Float32Array(stage.getMappedRange(),0,6),new CameraBatch(camera(fish)).distortUV(uv),2e-5);
            stage.unmap();
            stage.destroy(); input.destroy(); result.destroy(); lut.destroy(); gpuOut.destroy();
        } finally { ComputeContext.dispose(); device.destroy(); }
    });
    for (const model of [lens, fish]) {
        it(`${model.constructor.name} 批量投影和反解保留双精度及重叠视图`, () => {
            const cam = camera(model), batch = new CameraBatch(cam);
            const pts = new Float64Array([.32,-.18,-1, -.28,.15,-2]);
            const pixels = batch.project(pts);
            const a = cam.project({ x: .32, y: -.18, z: -1 }), b = cam.project({ x: -.28, y: .15, z: -2 });
            near(pixels, [a.x,a.y,b.x,b.y]);
            near(batch.unproject(pixels, new Float64Array([1,2])), pts);
            const shared = new Float64Array([.1,.3,-.2,-.1,0]);
            const src = shared.subarray(0,4), dst = shared.subarray(1), original = src.slice();
            expect(batch.distort(src, dst)).to.equal(dst);
            near(batch.undistort(dst, dst), original);
            near(batch.undistortUV(batch.distortUV(original)), original);
        });
    }
});
