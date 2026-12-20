import{a as d}from"./chunk-TBK5RXK5.js";var f=64;function g(i){let r=e=>`
        fn load${e}(k: u32, width: u32) -> vec4f {
            var v = vec4f(${e}[k], ${e}[k+1u], 0.0, 0.0);
            if (width >= 3u) { v.z = ${e}[k+2u]; }
            if (width == 4u) { v.w = ${e}[k+3u]; }
            return v;
        }`,t={add:"store(k, loadA(k, p.width) + loadB(k, p.width));",dot:"dst[i] = bitcast<u32>(dot(loadA(k, p.width), loadB(k, p.width)));",normalize:`
            let v = loadA(k, p.width);
            let a = abs(v);
            let scale = max(max(a.x, a.y), max(a.z, a.w));
            if (scale == 0.0) {
                // WGSL \u7981\u6B62\u4F7F\u7528 NaN \u5E38\u91CF\uFF0C\u76F4\u63A5\u5199\u5165\u9759\u9ED8 NaN \u7684\u4F4D\u6A21\u5F0F\u3002
                for (var j = 0u; j < p.width; j++) { dst[k+j] = 0x7fc00000u; }
            } else {
                // \u5148\u6309\u6700\u5927\u5206\u91CF\u5F52\u4E00\u5316\uFF0C\u907F\u514D\u5927/\u5C0F f32 \u5411\u91CF\u7684\u957F\u5EA6\u5E73\u65B9\u6EA2\u51FA\u6216\u4E0B\u6EA2\u3002
                store(k, normalize(v / scale));
            }`,cross:"store(k, vec4f(cross(loadA(k, 3u).xyz, loadB(k, 3u).xyz), 0.0));",rotate:`
            let v = loadA(k, 3u).xyz;
            let q = loadB(i * 4u, 4u);
            let t = 2.0 * cross(q.xyz, v);
            store(k, vec4f(v + q.w * t + cross(q.xyz, t), 0.0));`,quaternion:`
            let a = loadA(k, 4u);
            let b = loadB(k, 4u);
            store(k, vec4f(a.xyz * b.w + b.xyz * a.w + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)));`,matrix:`
            // \u884C\u4E3B\u5E8F A * B\uFF1A\u8F93\u51FA\u7684\u6BCF\u4E00\u884C\u90FD\u662F B \u7684\u8F6C\u7F6E\u4E58\u4EE5 A \u7684\u4E00\u884C\u3002
            let bt = mat4x4f(loadB(k, 4u), loadB(k+4u, 4u), loadB(k+8u, 4u), loadB(k+12u, 4u));
            for (var row = k; row < k+16u; row += 4u) {
                store(row, bt * loadA(row, 4u));
            }`};return`
        struct Params { matrix: mat4x4f, count: u32, width: u32 }
        @group(0) @binding(${i==="normalize"?2:3}) var<uniform> p: Params;
        @group(0) @binding(0) var<storage, read_write> dst: array<u32>;
        @group(0) @binding(1) var<storage, read> A: array<f32>;
        ${i==="normalize"?"":"@group(0) @binding(2) var<storage, read> B: array<f32>;"}
        ${r("A")}
        ${i==="normalize"?"":r("B")}
        fn store(k: u32, v: vec4f) {
            let bits = bitcast<vec4u>(v);
            dst[k] = bits.x;
            dst[k+1u] = bits.y;
            if (p.width >= 3u) { dst[k+2u] = bits.z; }
            if (p.width >= 4u) { dst[k+3u] = bits.w; }
        }
        @compute @workgroup_size(${f})
        fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
            let i = id.y * groups.x * ${f}u + id.x;
            if (i >= p.count) { return; }
            let k = i * p.width;
            ${t[i]}
        }
    `}function B(i){let r=i?"dst":"src";return`
        struct Params { matrix: mat4x4f, count: u32, width: u32 }
        @group(0) @binding(${i?1:2}) var<uniform> p: Params;
        @group(0) @binding(0) var<storage, read_write> dst: array<f32>;
        ${i?"":"@group(0) @binding(1) var<storage, read> src: array<f32>;"}

        @compute @workgroup_size(${f})
        fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
            let i = id.y * groups.x * ${f}u + id.x;
            if (i >= p.count) { return; }
            // \u4F7F\u7528\u6807\u91CF\u7D22\u5F15\u4EE5\u4FDD\u6301\u7D27\u5BC6 xyz \u8BB0\u5F55\u7684 12 \u5B57\u8282\u6B65\u957F\u3002
            let k = i * p.width;
            var v = vec4f(${r}[k], ${r}[k+1u], 0.0, 1.0);
            if (p.width >= 3u) { v.z = ${r}[k+2u]; }
            if (p.width == 4u) { v.w = ${r}[k+3u]; }
            // \u884C\u4E3B\u5E8F\u7684 Matrix \u6570\u636E\u5728 WGSL \u5217\u4E3B\u5E8F\u5E03\u5C40\u4E0B\u7B49\u4EF7\u4E8E\u8F6C\u7F6E\u540E\u7684\u77E9\u9635\u3002
            let q = p.matrix * v;
            dst[k] = q.x;
            dst[k+1u] = q.y;
            if (p.width >= 3u) { dst[k+2u] = q.z; }
            if (p.width == 4u) { dst[k+3u] = q.w; }
        }
    `}var v=new Map;function o(i,r,t,e,a,u,n,k){if(!Number.isSafeInteger(u)||u<0||![2,3,4,16].includes(n))throw new RangeError("\u65E0\u6548\u7684\u5411\u91CF\u6570\u91CF\u6216\u7EF4\u5EA6\u3002");if(!u)return;let m=u*n*4;if(d(t,m),d(a,r==="dot"?u*4:m),e&&d(e,r==="rotate"?u*16:m),r!=="transform"&&(a===t||a===e))throw new TypeError("\u8F93\u51FA\u7F13\u51B2\u533A\u5FC5\u987B\u72EC\u7ACB\u3002");let p=new Float32Array(20);k&&p.set(k),new Uint32Array(p.buffer,64,2).set([u,n]);let c="vector."+r+(a===t?".inPlace":""),s=v.get(c);s||(s=r==="transform"?B(a===t):g(r),v.set(c,s));let b=Math.ceil(u/f),w=Math.min(b,i.device.limits.maxComputeWorkgroupsPerDimension);i.dispatch({key:c,code:s,groups:[w,Math.ceil(b/w)],params:p,bindings:a===t?[a]:e?[a,t,e]:[a,t]})}function l(i){if(i!==2&&i!==3&&i!==4)throw new RangeError("\u9700\u8981 2\u30013 \u6216 4 \u4E2A\u5206\u91CF\u3002");return i}function y(i){return{transform(r,t,e,a,u=3){let n="length"in t?t:t.values;if(n.length!==16)throw new RangeError("\u9700\u8981 4\xD74 \u77E9\u9635\u3002");o(i,"transform",r,void 0,e,a,l(u),n)},add(r,t,e,a,u=3){o(i,"add",r,t,e,a,l(u))},dot(r,t,e,a,u=3){o(i,"dot",r,t,e,a,l(u))},normalize(r,t,e,a=3){o(i,"normalize",r,void 0,t,e,l(a))},cross(r,t,e,a){o(i,"cross",r,t,e,a,3)},rotate(r,t,e,a){o(i,"rotate",r,t,e,a,3)},multiplyMatrices(r,t,e,a){o(i,"matrix",r,t,e,a,16)},multiplyQuaternions(r,t,e,a){o(i,"quaternion",r,t,e,a,4)}}}export{o as a,y as b};
//# sourceMappingURL=chunk-CCSYVDSV.js.map
