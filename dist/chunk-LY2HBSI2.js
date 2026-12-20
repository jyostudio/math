import{a as y}from"./chunk-ONP7433U.js";import{a as c}from"./chunk-TBK5RXK5.js";import{v as w}from"./chunk-IEMYRODA.js";function p(r){let t=Math.ceil(r/128),n=Math.min(t,32768);return[n,Math.ceil(t/n)]}var m=`@compute @workgroup_size(128)
fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) grid: vec3u) {
    let i = id.x + id.y * grid.x * 128u;`,x=`
fn finite(x: f32) -> bool { return (bitcast<u32>(x) & 0x7f800000u) != 0x7f800000u; }
fn validPoint(v: vec3f) -> bool { return finite(v.x) && finite(v.y) && finite(v.z); }
`,z=`
struct Source {
    width: u32, height: u32, stride: u32, kind: u32,
    scale: f32, invalid: f32, packed: u32, symmetric: u32,
    inverseProjection: mat4x4f, toWorld: mat4x4f, inverseUV: mat4x4f,
}
@group(0) @binding(0) var<storage, read> raw: array<u32>;
fn worldPoint(i: u32) -> vec3f {
    let nanBits: u32 = 0x7fc00000u;
    let missing = vec3f(bitcast<f32>(nanBits));
    let xy = vec2u(i % p.src.width, i / p.src.width);
    let index = xy.y * p.src.stride + xy.x;
    var value: f32;
    if (p.src.packed != 0u) {
        value = f32((raw[index >> 1u] >> ((index & 1u) * 16u)) & 65535u);
    } else {
        value = bitcast<f32>(raw[index]);
    }
    let device = p.src.kind == 0u;
    if (!finite(value) || value == p.src.invalid) { return missing; }
    let d = value * p.src.scale;
    if (!finite(d) || select(d <= 0.0, d < 0.0 || d > 1.0, device)) { return missing; }
    let uv = (vec2f(xy) + 0.5) / vec2f(f32(p.src.width), f32(p.src.height));
    let h = p.src.inverseUV * vec4f(uv, 0.0, 1.0);
    if (h.w == 0.0 || !finite(h.w)) { return missing; }
    let ab = h.xy / h.w * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0);
    let z = select(0.5, d, device);
    let v = p.src.inverseProjection * vec4f(ab, select(z, 2.0 * z - 1.0, p.src.symmetric != 0u), 1.0);
    if (!finite(v.w) || v.w <= 0.0 || (!device && v.z >= 0.0)) { return missing; }
    var factor = 1.0 / v.w;
    if (!device) {
        var divisor = -v.z;
        if (p.src.kind == 2u) { divisor = length(v.xyz); }
        factor = d / divisor;
    }
    return (p.src.toWorld * vec4f(v.xyz * factor, 1.0)).xyz;
}
`,B=x+z+`
struct Params { src: Source }
@group(0) @binding(1) var<storage, read_write> xyz: array<f32>;
@group(0) @binding(2) var<uniform> p: Params;
${m}
    if (i >= p.src.width * p.src.height) { return; }
    let v = worldPoint(i);
    xyz[3u*i] = v.x;
    xyz[3u*i+1u] = v.y;
    xyz[3u*i+2u] = v.z;
}`,G=`
struct TargetEye {
    width: u32, height: u32, count: u32, reversed: u32,
    symmetric: u32, epsilon: f32, unused: vec2u,
    vp: mat4x4f,
}
struct Sample { index: u32, depth: f32 }
fn project(v: vec3f) -> Sample {
    let miss = Sample(0u, -1.0);
    if (!validPoint(v)) { return miss; }
    let h = p.dst.vp * vec4f(v, 1.0);
    if (h.w <= 0.0 || !finite(h.w)) { return miss; }
    let ndc = h.xyz / h.w;
    let uv = ndc.xy * vec2f(0.5, -0.5) + 0.5;
    let d = select(ndc.z, ndc.z * 0.5 + 0.5, p.dst.symmetric != 0u);
    if (!validPoint(ndc) || any(uv < vec2f(0.0)) || any(uv >= vec2f(1.0)) || d < 0.0 || d > 1.0) { return miss; }
    let pixel = vec2u(uv * vec2f(f32(p.dst.width), f32(p.dst.height)));
    return Sample(pixel.y * p.dst.width + pixel.x, d);
}
`,R=`
@group(0) @binding(0) var<storage, read> xyz: array<f32>;
fn worldPoint(i: u32) -> vec3f { return vec3f(xyz[i*3u], xyz[i*3u+1u], xyz[i*3u+2u]); }
`,M=`
struct Params { count: u32, empty: u32, unused: vec2u }
@group(0) @binding(0) var<storage, read_write> dst: array<u32>;
@group(0) @binding(1) var<uniform> p: Params;
${m}
    if (i < p.count) { dst[i] = p.empty; }
}`;function E(r){return x+(r?z:R)+G+`
struct Params { dst: TargetEye, ${r?"src: Source,":""} }
@group(0) @binding(1) var<storage, read_write> depth: array<atomic<i32>>;
@group(0) @binding(2) var<uniform> p: Params;
${m}
    if (i >= p.dst.count) { return; }
    let s = project(worldPoint(i));
    if (s.depth < 0.0) { return; }
    let bits = bitcast<i32>(s.depth) & 0x7fffffff;
    if (p.dst.reversed != 0u) { atomicMax(&depth[s.index], bits); }
    else { atomicMin(&depth[s.index], bits); }
}`}var j=E(!1),k=E(!0),V=x+R+G+`
struct Params { dst: TargetEye }
@group(0) @binding(1) var<storage, read> depth: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<u32>;
@group(0) @binding(3) var<uniform> p: Params;
${m}
    if (i >= p.dst.count) { return; }
    let s = project(worldPoint(i));
    var blocked = false;
    if (s.depth >= 0.0) {
        let d = depth[s.index];
        if (finite(d) && d >= 0.0 && d <= 1.0) {
            let delta = s.depth - d;
            blocked = select(delta, -delta, p.dst.reversed != 0u) > p.dst.epsilon;
        }
    }
    result[i] = select(0u, 1u, blocked);
}`;function h(r,t){if(!Number.isInteger(r)||r<1||!Number.isInteger(t)||t<1||r*t>1073741823)throw new RangeError("\u65E0\u6548\u7684 GPU \u6DF1\u5EA6\u56FE\u5C3A\u5BF8\u3002");return r*t}function l(r,t){if(r===t)throw new RangeError("XR \u8F93\u51FA\u4E0D\u80FD\u4E0E\u8F93\u5165\u4F7F\u7528\u540C\u4E00 GPUBuffer\u3002")}function g(r,t){if(!Number.isInteger(t)||t<0||t>357913941)throw new RangeError("\u65E0\u6548\u7684 GPU \u70B9\u4E91\u6570\u91CF\u3002");t&&c(r,t*12)}function P(r,t){let{width:n,height:o,stride:e=n,kind:i,rawValueToMeters:a=1,invalidValue:f,format:s}=t;h(n,o);let u=(o-1)*e+n;if(!Number.isInteger(e)||e<n||e>4294967295||u>2147483647||s!=="uint16"&&s!=="float32")throw new RangeError("\u65E0\u6548\u7684 GPU \u6DF1\u5EA6\u683C\u5F0F\u6216\u884C\u8DE8\u5EA6\u3002");if(i!=="device"&&i!=="axial"&&i!=="range")throw new RangeError("\u672A\u77E5\u6DF1\u5EA6\u5355\u4F4D\u3002");if(!(Math.fround(a)>0)||!Number.isFinite(Math.fround(a))||i==="device"&&a!==1)throw new RangeError("\u65E0\u6548\u6DF1\u5EA6\u7F29\u653E\u3002");if(i!=="device"&&r.projection.m44!==0)throw new RangeError("\u4F20\u611F\u5668\u6DF1\u5EA6\u9700\u8981\u900F\u89C6\u6295\u5F71\u3002");c(t.data,(s==="uint16"?Math.ceil(u/2):u)*4);let v=new Uint32Array(56),d=new Float32Array(v.buffer);if(v.set([n,o,e,i==="device"?0:i==="axial"?1:2]),d[4]=a,d[5]=f!==void 0&&Math.fround(f)===f?f:NaN,v[6]=+(s==="uint16"),v[7]=+(r.viewport.depthRange==="negative-one-to-one"),d.set(r.inverseProjection.values,8),d.set(r.transform.values,24),t.normDepthBufferFromNormView){let b=new w;if(!w.tryInvert(y(t.normDepthBufferFromNormView.matrix),b,0))throw new RangeError("\u6DF1\u5EA6\u7EB9\u7406\u53D8\u6362\u4E0D\u53EF\u9006\u3002");d.set(b.values,40)}else d[40]=d[45]=d[50]=d[55]=1;return v}function U(r,t,n,o,e=0,i){let a=new Uint32Array(i?80:24),f=new Float32Array(a.buffer);return a.set([t,n,o,Number(r.viewport.reverseZ),+(r.viewport.depthRange==="negative-one-to-one")]),f[5]=e,f.set(r.viewProjection.values,8),i&&a.set(i,24),a}function S(r){function t(n,o,e,i,a,f,s){let u=h(a,f);l(i,o),c(i,u*4),r.dispatch({key:"xr.clear",code:M,groups:p(u),bindings:[i],params:new Uint32Array([u,n.viewport.reverseZ?4290772992:2143289344,0,0])}),e&&r.dispatch({key:s?"xr.reproject":"xr.project",code:s?k:j,groups:p(e),bindings:[o,i],params:U(n,a,f,e,0,s)})}return{depthToPointCloud(n,o,e){let i=P(n,o),a=o.width*o.height;l(e,o.data),g(e,a),r.dispatch({key:"xr.depth",code:B,groups:p(a),bindings:[o.data,e],params:i})},projectPointCloud(n,o,e,i,a=n.viewport.width,f=n.viewport.height){g(o,e),t(n,o,e,i,a,f)},reprojectDepth(n,o,e,i,a=o.viewport.width,f=o.viewport.height){let s=P(n,e);t(o,e.data,e.width*e.height,i,a,f,s)},occlusionTest(n,o,e,i,a,f=n.viewport.width,s=n.viewport.height,u=1e-5){if(g(o,e),c(i,h(f,s)*4),l(a,o),l(a,i),!(u>=0)||!Number.isFinite(Math.fround(u)))throw new RangeError("\u65E0\u6548\u906E\u6321\u5BB9\u5DEE\u3002");e&&(c(a,4*e),r.dispatch({key:"xr.occlusion",code:V,groups:p(e),bindings:[o,i,a],params:U(n,f,s,e,u)}))}}}export{S as a};
//# sourceMappingURL=chunk-LY2HBSI2.js.map
