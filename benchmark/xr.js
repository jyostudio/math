import { Matrix, Quaternion, Vector3, Viewport } from '@jyostudio/math';
import { EyeView, depthToPointCloud, projectXRPointCloud } from '@jyostudio/math/xr';

// 以复用数据的 CPU 路径评估单帧耗时，不含传感器采集和 GPU 传输。
const results = [];
for (const [width, height] of [[320, 240], [640, 480]]) {
    const count = width * height;
    const eye = new EyeView('none', { position: Vector3.zero, orientation: Quaternion.identity },
        Matrix.createPerspectiveFieldOfView(1, width / height, .1, 20), new Viewport(0, 0, width, height));
    const xyz = new Float32Array(count * 3), depth = new Float32Array(count);
    const map = { width, height, kind: 'axial', data: new Uint16Array(count).fill(1000), rawValueToMeters: .001 };
    for (const [operation, run] of [
        ['depth → xyz', () => depthToPointCloud(eye, map, xyz)],
        ['xyz → z-buffer', () => projectXRPointCloud(eye, xyz, width, height, depth)]
    ]) {
        const times = [];
        for (let i = 0; i < 14; i++) {
            const start = performance.now();
            run();
            if (i >= 5) times.push(performance.now() - start);
        }
        results.push({ width, height, operation, 'median ms': +times.sort((a,b) => a - b)[4].toFixed(3) });
    }
    if (xyz[2] !== -1 || !depth.every(Number.isFinite)) throw new Error('XR 点云往返校验失败。');
}
console.table(results);
