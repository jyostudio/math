import{b as c,c as p,d as b,e as y}from"./chunk-55MBKACV.js";import{a as d}from"./chunk-TBK5RXK5.js";var s="@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) dim: vec3u",t="let i = id.x + id.y * dim.x * 128u;";function o(r,i){let e=Math.ceil(i/128),a=r.device.limits.maxComputeWorkgroupsPerDimension;return[Math.min(e,a),Math.max(1,Math.ceil(e/a))]}function m(r,i,e,a){if(p(e),d(r,e*a*4),d(i,e*4),r===i)throw new TypeError("\u8BFB\u5199\u7F13\u51B2\u533A\u4E0D\u80FD\u76F8\u540C\u3002")}function w(r){return`struct Config { info: vec4u, planes: array<vec4f, 192> }
    @group(0) @binding(0) var<storage, read> bounds: array<f32>;
    @group(0) @binding(1) var<storage, read_write> visibility: array<u32>;
    @group(0) @binding(2) var<uniform> cfg: Config;
    @compute @workgroup_size(128) fn main(${s}) {
        ${t}
        if (i >= cfg.info.x) { return; }
        let b = i * ${r?6:4}u;
        let low = vec3f(bounds[b], bounds[b+1u], bounds[b+2u]);
        ${r?"let high = vec3f(bounds[b+3u], bounds[b+4u], bounds[b+5u]);":""}
        let radius = ${r?"0.0":"bounds[b+3u]"};
        var mask = 0u;
        for (var v = 0u; v < cfg.info.y; v++) {
            var bit = 1u << v;
            for (var j = 0u; j < 6u; j++) {
                let p = cfg.planes[v * 6u + j];
                let q = ${r?"select(low, high, p.xyz < vec3f(0.0))":"low"};
                if (p.x*q.x + p.y*q.y + p.z*q.z + p.w > radius) { bit = 0u; break; }
            }
            mask |= bit;
        }
        visibility[i] = mask;
    }`}var x={testBoxes:w(!0),testSpheres:w(!1)};function k(r,i,e,a,u,n){if(m(a,u,n,i==="testBoxes"?6:4),!n)return;let f=new Uint32Array(772);f[0]=n,f[1]=e.length/24,new Float32Array(f.buffer,16).set(e),r.dispatch({key:`culling.${i}`,code:x[i],bindings:[a,u],params:f,groups:o(r,n)})}var B=`
@group(0) @binding(0) var<storage, read> input: array<u32>;
@group(0) @binding(1) var<storage, read_write> offsets: array<u32>;
@group(0) @binding(2) var<storage, read_write> sums: array<u32>;
@group(0) @binding(3) var<uniform> cfg: vec4u;
var<workgroup> s: array<u32, 128>;
@compute @workgroup_size(128) fn main(${s}, @builtin(local_invocation_index) lane: u32) {
    ${t}
    var value = 0u;
    if (i < cfg.x) {
        value = input[i];
        if (cfg.z != 0u) { value = select(0u, 1u, (value & cfg.y) != 0u); }
    }
    s[lane] = value;
    workgroupBarrier();
    for (var step = 1u; step < 128u; step *= 2u) {
        var addend = 0u;
        if (lane >= step) { addend = s[lane - step]; }
        workgroupBarrier();
        s[lane] += addend;
        workgroupBarrier();
    }
    if (i < cfg.x) { offsets[i] = s[lane]; }
    if (lane == 0u && i < cfg.x) { sums[i/128u] = s[127]; }
}`,G=`
@group(0) @binding(0) var<storage, read> sums: array<u32>;
@group(0) @binding(1) var<storage, read_write> offsets: array<u32>;
@group(0) @binding(2) var<uniform> cfg: vec4u;
@compute @workgroup_size(128) fn main(${s}) {
    ${t}
    if (i >= 128u && i < cfg.x) { offsets[i] += sums[i/128u - 1u]; }
}`;function U(r,i,e,a){let u=Math.ceil(e/128),n=r.temporary(e*4),f=r.temporary(u*4),g=new Uint32Array([e,a??0,a===void 0?0:1,0]);if(r.dispatch({key:"culling.scan",code:B,bindings:[i,n,f],params:g,groups:o(r,e)}),u>1){let l=U(r,f,u);r.dispatch({key:"culling.add",code:G,bindings:[l,n],params:g,groups:o(r,e)})}return n}var _=`
struct Config { a: vec4u, b: vec4u }
@group(0) @binding(0) var<storage, read> offsets: array<u32>;
@group(0) @binding(1) var<storage, read_write> indices: array<u32>;
@group(0) @binding(2) var<storage, read_write> draw: array<u32>;
@group(0) @binding(3) var<uniform> cfg: Config;
@compute @workgroup_size(128) fn main(${s}) {
    ${t}
    if (i == 0u) {
        draw[0] = cfg.a.x; draw[1] = 0u; draw[2] = cfg.a.z; draw[3] = cfg.a.w; draw[4] = cfg.b.x;
        if (cfg.a.y != 0u) { draw[1] = offsets[cfg.a.y - 1u]; }
    }
    if (i >= cfg.a.y) { return; }
    let offset = offsets[i];
    if (offset > 0u && (i == 0u || offset != offsets[i - 1u])) { indices[offset - 1u] = i; }
}`,$=`
struct Config { info: vec4u, levels: array<vec4f, 64> }
@group(0) @binding(0) var<storage, read> distances: array<f32>;
@group(0) @binding(1) var<storage, read_write> lods: array<u32>;
@group(0) @binding(2) var<uniform> cfg: Config;
@compute @workgroup_size(128) fn main(${s}) {
    ${t}
    if (i >= cfg.info.x) { return; }
    var level = 0u;
    while (level < cfg.info.y && distances[i] >= cfg.levels[level/4u][level%4u]) { level++; }
    lods[i] = level;
}`;function A(r){return{testBoxes(i,e,a,u){k(r,"testBoxes",c(i,!0),e,a,u)},testSpheres(i,e,a,u){k(r,"testSpheres",c(i,!0),e,a,u)},visibleIndices(i,e,a,u,n=4294967295,f=0,g=0,l=0,h=0){if(m(i,e,u,1),p(n),d(a,20),!(a.usage&256)||a===i||a===e)throw new TypeError("\u9700\u8981\u72EC\u7ACB\u7684 INDIRECT | STORAGE \u7ED8\u5236\u7F13\u51B2\u533A\u3002");let v=new Uint32Array(8);v.set(y.indirectDraw(u,f,g,l,h));let P=u?U(r,i,u,n):i;r.dispatch({key:"culling.scatter",code:_,bindings:[P,e,a],params:v,groups:o(r,Math.max(1,u))})},selectLOD(i,e,a,u){m(i,e,a,1),b(u);let n=new Uint32Array(260);n[0]=a,n[1]=u.length;let f=new Float32Array(n.buffer,16,u.length);f.set(u),b(f),a&&r.dispatch({key:"culling.lod",code:$,bindings:[i,e],params:n,groups:o(r,a)})}}}export{k as a,A as b};
//# sourceMappingURL=chunk-VIKKAV35.js.map
