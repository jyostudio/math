import{a as o}from"./chunk-TBK5RXK5.js";var P=`
    var sum = 0.0;
    var value = vec3f(0.0);
    for (var j = 0u; j < params.stride; j++) {
        let i = v * params.stride + j;
        let w = weights[i];
        if (w == 0.0) { continue; }
        let k = indices[i];
        if (!(w > 0.0) || k >= params.bones) { return p; }
        let b = 4u*k;
        value += w * (p.x*palette[b].xyz + p.y*palette[b+1u].xyz + p.z*palette[b+2u].xyz + palette[b+3u].xyz);
        sum += w;
    }
    if (sum == 0.0) { return p; }
    return value / sum;`,h=`
    var real = vec4f(0.0);
    var dual = vec4f(0.0);
    var anchor = vec4f(0.0);
    var seen = false;
    for (var j = 0u; j < params.stride; j++) {
        let i = v * params.stride + j;
        var w = weights[i];
        if (w == 0.0) { continue; }
        let k = indices[i];
        if (!(w > 0.0) || k >= params.bones) { return p; }
        var r = palette[2u*k];
        var d = palette[2u*k+1u];
        let m = abs(r);
        let scale = max(max(m.x,m.y), max(m.z,m.w));
        if (scale > 0.0 && all((bitcast<vec4u>(r) & vec4u(0x7f800000u)) != vec4u(0x7f800000u))) {
            r /= scale;
            let norm = length(r);
            r /= norm;
            d = (d / scale) / norm;
            d -= dot(d,r)*r;
        } else {
            r = vec4f(0,0,0,1);
            d = vec4f(0);
        }
        if (!seen) { anchor = r; seen = true; }
        if (dot(anchor,r) < 0.0) { w = -w; }
        real += w*r;
        dual += w*d;
    }
    let n = length(real);
    if (!(n > 0.0)) { return p; }
    real /= n;
    dual /= n;
    dual -= dot(dual,real)*real;
    let t = cross(real.xyz,p) + dual.xyz;
    return p + 2.0*(real.w*t + cross(real.xyz,t) - dual.w*real.xyz);`;function w(t){return`@group(0) @binding(0) var<storage,read> positions: array<f32>;
@group(0) @binding(1) var<storage,read> indices: array<u32>;
@group(0) @binding(2) var<storage,read> weights: array<f32>;
@group(0) @binding(3) var<storage,read> palette: array<vec4f>;
@group(0) @binding(4) var<storage,read_write> output: array<f32>;
struct Params { count:u32, stride:u32, bones:u32, pitch:u32 }
@group(0) @binding(5) var<uniform> params: Params;
fn transform(v:u32, p:vec3f) -> vec3f {${t}
}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u) {
    let v = id.x + id.y * params.pitch;
    if (v >= params.count) { return; }
    let i = 3u*v;
    let result = transform(v,vec3f(positions[i],positions[i+1u],positions[i+2u]));
    output[i] = result.x;
    output[i+1u] = result.y;
    output[i+2u] = result.z;
}`}var U=w(P),k=w(h),G=`@group(0) @binding(0) var<storage,read> matrices:array<mat4x4f>;
@group(0) @binding(1) var<storage,read> parents:array<i32>;
@group(0) @binding(2) var<storage,read_write> result:array<mat4x4f>;
@group(0) @binding(3) var<storage,read_write> nextParent:array<i32>;
@group(0) @binding(4) var<uniform> params:vec4u;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u) {
    let b = id.x + id.y*params.y;
    if (b >= params.x) { return; }
    let p = parents[b];
    if (p < 0 || u32(p) >= params.x) {
        result[b] = matrices[b];
        nextParent[b] = -1;
    } else {
        result[b] = matrices[p] * matrices[b];
        nextParent[b] = parents[p];
    }
}`,B=`@group(0) @binding(0) var<storage,read> source:array<f32>;
@group(0) @binding(1) var<storage,read_write> result:array<f32>;
@group(0) @binding(2) var<uniform> params:vec4u;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u) {
    let v = id.x + id.y*params.y;
    if (v >= params.x) { return; }
    for (var j = 3u*v; j < 3u*v+3u; j++) { result[j] = source[j]; }
}`;function l(t){if(!Number.isSafeInteger(t)||t<0||t>4294967295)throw new RangeError("\u8499\u76AE\u7EF4\u5EA6\u53C2\u6570\u65E0\u6548\u3002")}function z(t){function g(i){let n=t.device.limits.maxComputeWorkgroupsPerDimension,a=Math.min(n,Math.ceil(i/64)),r=Math.ceil(i/(64*a));if(r>n)throw new RangeError("\u8499\u76AE\u8C03\u5EA6\u8D85\u51FA\u8BBE\u5907\u9650\u5236\u3002");return[a,r]}function v(i,n,a,r,s,e,f,u,m){if(l(e),l(f),l(u),l(e*f),l(e*3),!e)return;if([i,n,a,r].includes(s))throw new RangeError("\u8F93\u51FA\u4E0D\u5F97\u4E0E\u8499\u76AE\u8F93\u5165\u5171\u7528\u7F13\u51B2\u533A\u3002");o(i,e*12),o(s,e*12);let d=g(e),p=d[0]*64;if(!f||!u){t.dispatch({key:"skinning.copyXYZ",code:B,bindings:[i,s],groups:d,params:new Uint32Array([e,p,0,0])});return}o(n,e*f*4),o(a,e*f*4),o(r,u*(m?32:64)),t.dispatch({key:m?"skinning.dualQuaternion":"skinning.linearBlend",code:m?k:U,bindings:[i,n,a,r,s],groups:d,params:new Uint32Array([e,f,u,p])})}return{linearBlend(i,n,a,r,s,e,f,u){v(i,n,a,r,s,e,f,u,!1)},dualQuaternion(i,n,a,r,s,e,f,u){v(i,n,a,r,s,e,f,u,!0)},composeHierarchy(i,n,a,r){if(l(r),!r)return;if(a===i||a===n)throw new RangeError("\u8F93\u51FA\u4E0D\u5F97\u4E0E\u5C42\u7EA7\u8F93\u5165\u5171\u7528\u7F13\u51B2\u533A\u3002");let s=r*64;o(i,s),o(n,r*4),o(a,s);let e=g(r),f=new Uint32Array([r,e[0]*64,0,0]),u=Math.max(1,Math.ceil(Math.log2(r))),m=u>1?t.temporary(s):a,d=[t.temporary(r*4),u>1?t.temporary(r*4):n],p=i,b=n;for(let c=0;c<u;c++){let y=(u-c)%2?a:m,x=d[c%2];t.dispatch({key:"skinning.composeHierarchy",code:G,bindings:[p,b,y,x],params:f,groups:e}),p=y,b=x}}}}export{z as a};
//# sourceMappingURL=chunk-7S33EE7K.js.map
