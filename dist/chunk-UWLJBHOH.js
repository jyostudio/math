import{d as y,e as p}from"./chunk-UMA6RBLY.js";import{a as l}from"./chunk-TBK5RXK5.js";var k=`
struct Params {
    count: u32, width: u32, height: u32, seed: u32,
    octaves: u32, mode: u32, gain: f32, lacunarity: f32,
    offset: vec3f, scale: f32
}
fn hash(cell: vec3i) -> u32 {
    let c = bitcast<vec3u>(cell);
    var h = p.seed * 0x9e3779b1u + 0x165667b1u;
    h = (h ^ c.x) * 0x85ebca77u;
    h = (h ^ c.y) * 0xc2b2ae3du;
    h = (h ^ c.z) * 0x27d4eb2fu;
    h *= 0x165667b1u;
    h = (h ^ (h >> 16u)) * 0x7feb352du;
    h = (h ^ (h >> 15u)) * 0x846ca68bu;
    return h ^ (h >> 16u);
}
fn fade(t: f32) -> f32 { return t*t*t * (t*(t*6.0-15.0)+10.0); }
fn lerp(a: f32, b: f32, t: f32) -> f32 { return a + (b-a)*t; }
fn gradient2(c: vec2i, f: vec2f) -> f32 {
    let h = hash(vec3i(c, 0));
    let a = select(f.x, -f.x, (h & 1u) != 0u);
    let b = select(f.y, -f.y, (h & 2u) != 0u);
    return select(select(b, a, (h & 8u) != 0u), (a+b)*0.7071067811865476, (h & 4u) != 0u);
}
fn gradient3(c: vec3i, f: vec3f) -> f32 {
    let h = hash(c);
    let axis = (h >> 2u) % 3u;
    let a = select(f.x, f.y, axis == 0u);
    let b = select(f.z, f.y, axis == 2u);
    return select(a, -a, (h & 1u) != 0u) + select(b, -b, (h & 2u) != 0u);
}
fn perlin2(v: vec2f) -> f32 {
    let cell = floor(v);
    let c = vec2i(cell);
    let f = v - cell;
    let u = fade(f.x);
    let a = lerp(gradient2(c, f), gradient2(c+vec2i(1,0), f-vec2f(1,0)), u);
    let b = lerp(gradient2(c+vec2i(0,1), f-vec2f(0,1)), gradient2(c+vec2i(1,1), f-vec2f(1,1)), u);
    return lerp(a,b,fade(f.y)) * 0.70710678;
}
fn plane(c: vec3i, f: vec3f, u: f32, v: f32) -> f32 {
    let a = lerp(gradient3(c, f), gradient3(c+vec3i(1,0,0), f-vec3f(1,0,0)), u);
    let b = lerp(gradient3(c+vec3i(0,1,0), f-vec3f(0,1,0)), gradient3(c+vec3i(1,1,0), f-vec3f(1,1,0)), u);
    return lerp(a,b,v);
}
fn perlin3(v: vec3f) -> f32 {
    let cell = floor(v);
    let c = vec3i(cell);
    let f = v - cell;
    let u = fade(f.x);
    let t = fade(f.y);
    return lerp(plane(c,f,u,t), plane(c+vec3i(0,0,1),f-vec3f(0,0,1),u,t), fade(f.z)) * 0.57735027;
}`;function E(f,a){let n=a==="points",c=a==="texture",r=f===2?"xy":"xyz";return`${k}
${n?"@group(0) @binding(0) var<storage,read> src: array<f32>;":""}
@group(0) @binding(${n?1:0}) ${c?`var dst: texture_storage_${f}d<r32float,write>;`:"var<storage,read_write> dst: array<f32>;"}
@group(0) @binding(${n?2:1}) var<uniform> p: Params;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
    let i = id.y * groups.x * 64u + id.x;
    if (i >= p.count) { return; }
    ${n?`let k = i * ${f}u;
    let pos = vec${f}f(src[k],src[k+1u]${f===3?",src[k+2u]":""});`:`let q = vec3u(i % p.width, (i / p.width) % p.height, i / (p.width * p.height));
    let pos = (vec${f}f(q.${r}) + p.offset.${r}) * p.scale;`}
    var total = 0.0;
    var weight = 0.0;
    var amplitude = 1.0;
    var frequency = 1.0;
    for (var octave = 0u; octave < p.octaves; octave++) {
        let v = perlin${f}(pos * frequency);
        var signal = v;
        if (p.mode == 1u) { let ridge = 1.0 - abs(v); signal = ridge * ridge; }
        if (p.mode == 2u) { signal = abs(v); }
        total += signal * amplitude;
        weight += amplitude;
        amplitude *= p.gain;
        frequency *= p.lacunarity;
    }
    let result = total / weight;
    ${c?`textureStore(dst, vec${f}i(q.${r}), vec4f(result,0,0,1));`:"dst[i] = result;"}
}`}function z(f){function a(r,e,t,i,u,P,w,G){let{mode:s,seed:B,octaves:U,gain:$,lacunarity:N,offsetX:O,offsetY:D,offsetZ:T,scale:_}=y(w,G);if(s==="simplex"||s==="worley")throw new RangeError("GPU \u566A\u58F0\u4EC5\u652F\u6301\u57FA\u4E8E Perlin \u7684\u6A21\u5F0F\u3002");let b=p(i,u,P),v=s==="perlin"?1:U,h=new Uint32Array(12);h.set([b,i,u,B,v,s==="ridged"?1:s==="turbulence"?2:0]);let o=new Float32Array(h.buffer,24);if(o.set([$,N,O,D,T,_]),!o.every(Number.isFinite)||!o[1]||!Number.isFinite(Math.fround(Math.max(1,o[0],o[1])**(v-1)*v)))throw new RangeError("\u566A\u58F0\u53C2\u6570\u8D85\u51FA f32 \u8303\u56F4\u3002");let m=Math.ceil(b/64),x=f.device.limits.maxComputeWorkgroupsPerDimension,d=Math.min(m,x),g=Math.ceil(m/d);if(g>x||d*g*64>2**32)throw new RangeError("\u566A\u58F0\u8C03\u5EA6\u89C4\u6A21\u8FC7\u5927\u3002");f.dispatch({key:`noise.${e}${r}`,code:E(r,e),bindings:t,params:h,groups:[d,g]})}function n(r,e,t,i,u={}){if(i!==2&&i!==3||!Number.isSafeInteger(t)||t<0||t*i>4294967295)throw new RangeError("\u65E0\u6548\u7684\u566A\u58F0\u70B9\u5E03\u5C40\u3002");if(r===e)throw new TypeError("\u566A\u58F0\u8F93\u5165\u4E0E\u8F93\u51FA\u5FC5\u987B\u4F7F\u7528\u4E0D\u540C\u7684\u7F13\u51B2\u533A\u3002");l(r,t*i*4),l(e,t*4),t&&a(i,"points",[r,e],t,1,1,u,"perlin")}function c(r,e,t){if(e.format!=="r32float"||e.dimension!==`${r}d`||!(e.usage&8)||e.sampleCount!==1||r===2&&e.depthOrArrayLayers!==1)throw new TypeError(`\u671F\u671B ${r}D r32float STORAGE_BINDING \u7EB9\u7406\u3002`);a(r,"texture",[e.createView({mipLevelCount:1})],e.width,e.height,e.depthOrArrayLayers,t,"perlin")}return{sample:n,perlin2(r,e,t,i=0){n(r,e,t,2,{seed:i})},perlin3(r,e,t,i=0){n(r,e,t,3,{seed:i})},fbm(r,e,t,i={}){n(r,e,t,i.dimension??2,{...i,mode:"fbm"})},ridged(r,e,t,i={}){n(r,e,t,i.dimension??2,{...i,mode:"ridged"})},turbulence(r,e,t,i={}){n(r,e,t,i.dimension??2,{...i,mode:"turbulence"})},generateTexture2D(r,e={}){c(2,r,e)},generateTexture3D(r,e={}){c(3,r,e)},generateHeightMap(r,e,t,i={}){l(r,p(e,t,1)*4),a(2,"grid",[r],e,t,1,i,"fbm")},generateDensityField(r,e,t,i,u={}){l(r,p(e,t,i)*4),a(3,"grid",[r],e,t,i,u,"fbm")}}}export{z as a};
//# sourceMappingURL=chunk-UWLJBHOH.js.map
