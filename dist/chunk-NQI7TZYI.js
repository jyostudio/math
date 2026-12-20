import{a as l,b as m}from"./chunk-FKHPVUVG.js";import{a as c}from"./chunk-TBK5RXK5.js";var g=`
struct Params { m: mat4x4f, z: f32, count: u32, invalid: u32, }
fn transform(uv: vec2f) -> vec2f {
    let p = params.m * vec4f(2.0*uv.x - 1.0, 1.0 - 2.0*uv.y, params.z, 1.0);
    if (!(p.w > 0.0)) {
        // \u7EB9\u7406\u8D70\u754C\u5916\u5750\u6807\uFF0C\u7F13\u51B2\u7ED3\u679C\u5199 NaN\uFF1B\u4F4D\u6A21\u5F0F\u4ECE uniform \u8BFB\u53D6\uFF0C\u907F\u514D WGSL \u5E38\u91CF\u6298\u53E0\u975E\u6709\u9650\u503C\u3002
        return vec2f(select(-1.0, bitcast<f32>(params.invalid), params.count != 0u));
    }
    return vec2f(0.5) + vec2f(0.5,-0.5)*p.xy/p.w;
}`,v=`
struct Params { intr: vec4f, k: vec4f, tangent: vec2f, fisheye: f32, pad: f32, z: f32, count: u32, }
fn transform(uv: vec2f) -> vec2f {
    let p = (uv - params.intr.zw) / params.intr.xy;
    let k = params.k;
    let r2 = dot(p, p);
    var q: vec2f;
    if (params.fisheye > 0.0) {
        if (r2 == 0.0) { return uv; }
        let r = sqrt(r2);
        let theta = atan(r);
        let t = theta*theta;
        q = p * (theta * (1.0 + t*(k.x + t*(k.y + t*(k.z + t*k.w)))) / r);
    } else {
        let radial = 1.0 + r2*(k.x + r2*(k.y + r2*k.z));
        q = p * radial + 2.0 * p.x * p.y * params.tangent + (vec2f(r2) + 2.0*p*p)*params.tangent.yx;
    }
    return q * params.intr.xy + params.intr.zw;
}`;function x(t){let r=t.distortion;if(!(r instanceof l||r instanceof m))throw new TypeError("\u81EA\u5B9A\u4E49\u955C\u5934\u8BF7\u5148\u751F\u6210\u67E5\u627E\u8868\uFF0C\u5E76\u7528 remapTexture \u91C7\u6837\u3002");let e=r instanceof m,i=new Float32Array([t.fx/t.width,t.fy/t.height,t.cx/t.width,t.cy/t.height,r.k1,r.k2,r.k3,e?r.k4:0,e?0:r.p1,e?0:r.p2,e?1:0,0,0,0,0,0]);if(!(i[0]>0&&i[1]>0)||!i.every(Number.isFinite))throw new RangeError("\u5185\u53C2\u8D85\u51FA f32 \u8303\u56F4\u3002");return i}function p(t){let r=new Float32Array([...t.matrix.values,t.clipZ,0,0,0]);if(r.length!==20||!r.every(Number.isFinite))throw new RangeError("\u91CD\u6295\u5F71\u77E9\u9635\u65E0\u6548\u3002");return new Uint32Array(r.buffer)[18]=2143289344,r}function w(t,r,e,i,a,u,n){if(!Number.isSafeInteger(i)||i<0||i>4294967295)throw new RangeError("UV \u6570\u91CF\u65E0\u6548\u3002");if(!i)return;if(r===e)throw new RangeError("GPU UV \u8F93\u5165\u4E0E\u8F93\u51FA\u7F13\u51B2\u4E0D\u80FD\u76F8\u540C\u3002");c(r,i*8),c(e,i*8),new Uint32Array(a.buffer)[a.length-3]=i;let o=t.device.limits.maxComputeWorkgroupsPerDimension,s=Math.min(Math.ceil(i/64),o),f=Math.ceil(i/(64*s));if(f>o)throw new RangeError("UV \u6570\u91CF\u8D85\u51FA\u8BBE\u5907\u5DE5\u4F5C\u7EC4\u4E0A\u9650\u3002");let b=`${u}
@group(0) @binding(0) var<storage, read> src: array<vec2f>;
@group(0) @binding(1) var<storage, read_write> dst: array<vec2f>;
@group(0) @binding(2) var<uniform> params: Params;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
    let i = id.x + id.y * groups.x * 64u;
    if (i < params.count) { dst[i] = transform(src[i]); }
}`;t.dispatch({key:n,code:b,bindings:[r,e],params:a,groups:[s,f]})}var h={TEXTURE_BINDING:4,STORAGE_BINDING:8},y=["rgba8unorm","rgba16float","rgba32float"];function d(t,r,e,i,a,u,n,o=1){U(r,e);let s=[r.createView({mipLevelCount:1}),e.createView({mipLevelCount:1})];n&&s.push(n);let f=`${i}
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var dst: texture_storage_2d<${e.format}, write>;
@group(0) @binding(2) ${n?"var<storage, read> lut: array<vec2f>;":"var<uniform> params: Params;"}

fn bilinear(uv: vec2f) -> vec4f {
    if (!(all(uv >= vec2f(0.0)) && all(uv <= vec2f(1.0)))) { return vec4f(0.0); }
    let size = vec2i(textureDimensions(src));
    let p = clamp(uv * vec2f(size) - 0.5, vec2f(0.0), vec2f(size - 1));
    let a = vec2i(p);
    let b = min(a + 1, size - 1);
    let t = fract(p);
    return mix(mix(textureLoad(src, a, 0), textureLoad(src, vec2i(b.x, a.y), 0), t.x),
               mix(textureLoad(src, vec2i(a.x, b.y), 0), textureLoad(src, b, 0), t.x), t.y);
}
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let size = textureDimensions(dst);
    if (any(id.xy >= size)) { return; }
    let i = (id.y * size.x + id.x) * ${o}u;
    ${o===3?`let red = bilinear(lut[i]);
    let green = bilinear(lut[i+1]);
    let blue = bilinear(lut[i+2]);
    let color = vec4f(red.r, green.g, blue.b, green.a);`:`let color = bilinear(${n?"lut[i]":"transform((vec2f(id.xy) + 0.5) / vec2f(size))"});`}
    textureStore(dst, id.xy, color);
}`;t.dispatch({key:`${a}.${e.format}.${o}`,code:f,bindings:s,params:u,groups:[Math.ceil(e.width/8),Math.ceil(e.height/8)]})}function U(t,r){if(t===r)throw new RangeError("\u7EB9\u7406\u4E0D\u53EF\u540C\u65F6\u4F5C\u4E3A\u6E90\u548C\u76EE\u6807\u3002");for(let e of[t,r])if(e.dimension!=="2d"||e.depthOrArrayLayers!==1||e.sampleCount!==1||!e.width||!e.height)throw new RangeError("\u4EC5\u652F\u6301\u975E\u591A\u91CD\u91C7\u6837\u7684\u5355\u5C42\u4E8C\u7EF4\u7EB9\u7406\u3002");if(!(t.usage&h.TEXTURE_BINDING)||!(r.usage&h.STORAGE_BINDING))throw new RangeError("\u6E90\u7EB9\u7406\u9700\u8981 TEXTURE_BINDING\uFF0C\u76EE\u6807\u7EB9\u7406\u9700\u8981 STORAGE_BINDING\u3002");if(!y.includes(r.format)||![...y,"bgra8unorm","rgba8unorm-srgb","bgra8unorm-srgb"].includes(t.format))throw new RangeError("\u4E0D\u652F\u6301\u7684\u5149\u5B66\u7EB9\u7406\u683C\u5F0F\u3002")}function T(t){return{transformUVBatch(r,e,i,a){w(t,r,e,i,p(a),g,"xr.transformUVBatch")},distortUVBatch(r,e,i,a){w(t,r,e,i,x(a),v,"xr.distortUVBatch")},undistortTexture(r,e,i){d(t,r,e,v,"xr.undistortTexture",x(i))},timewarpTexture(r,e,i){d(t,r,e,g,"xr.timewarpTexture",p(i))},remapTexture(r,e,i,a=1){if(a!==1&&a!==3)throw new RangeError("LUT \u901A\u9053\u6570\u5FC5\u987B\u4E3A 1 \u6216 3\u3002");c(i,e.width*e.height*a*8),d(t,r,e,"","xr.remapTexture",void 0,i,a)}}}export{T as a};
//# sourceMappingURL=chunk-NQI7TZYI.js.map
