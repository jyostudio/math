import{a as n}from"./chunk-TBK5RXK5.js";var w=`
fn decode(v: vec3f) -> vec3f {
    let a = abs(v);
    let hi = sign(v) * pow((a + 0.055) / 1.055, vec3f(2.4));
    return select(hi, v / 12.92, a <= vec3f(0.04045));
}
fn encode(v: vec3f) -> vec3f {
    let a = abs(v);
    let hi = sign(v) * (1.055 * pow(a, vec3f(1.0 / 2.4)) - 0.055);
    return select(hi, v * 12.92, a <= vec3f(0.0031308));
}`,p=`
fn toHalf(bits: u32) -> u32 {
    let mag = bits & 0x7fffffffu;
    let s = (bits >> 16u) & 0x8000u;
    if (mag > 0x7f800000u) { return 0x7e00u; }
    if (mag >= 0x477ff000u) { return s | 0x7c00u; }
    if (mag <= 0x33000000u) { return s; }
    if (mag < 0x38800000u) {
        let shift = 126u - (mag >> 23u);
        let m = (mag & 0x7fffffu) | 0x800000u;
        let bias = (1u << (shift - 1u)) - 1u + ((m >> shift) & 1u);
        return s | ((m + bias) >> shift);
    }
    return s | ((mag - 0x38000000u + 4095u + ((mag >> 13u) & 1u)) >> 13u);
}
fn fromHalf(h: u32) -> u32 {
    let s = (h & 0x8000u) << 16u;
    let m = h & 1023u;
    let e = (h >> 10u) & 31u;
    if (e == 0u) { return s | bitcast<u32>(f32(m) * 0x1p-24); }
    if (e == 31u) { return s | 0x7f800000u | (m << 13u); }
    return s | ((e + 112u) << 23u) | (m << 13u);
}`,B=`
fn unorm8(x: u32) -> u32 {
    if (x > 0x7f800000u || x < 0x3b000000u) { return 0u; }
    if (x >= 0x3f800000u) { return 255u; }
    let m = (x & 0x7fffffu) | 0x800000u;
    return (((m * 255u) >> (149u - (x >> 23u))) + 1u) >> 1u;
}`,R={sRGBToLinear:"let result = decode(c);",linearToSRGB:"let result = encode(c);",rgbToOKLab:`
        let r = decode(c);
        let lms = vec3f(dot(r, vec3f(0.4122214708, 0.5363325363, 0.0514459929)),
                        dot(r, vec3f(0.2119034982, 0.6806995451, 0.1073969566)),
                        dot(r, vec3f(0.0883024619, 0.2817188376, 0.6299787005)));
        let v = sign(lms) * pow(abs(lms), vec3f(1.0 / 3.0));
        let result = vec3f(dot(v, vec3f(0.2104542553, 0.793617785, -0.0040720468)),
                           dot(v, vec3f(1.9779984951, -2.428592205, 0.4505937099)),
                           dot(v, vec3f(0.0259040371, 0.7827717662, -0.808675766)));`,okLabToRGB:`
        let a = vec3f(dot(c, vec3f(1, 0.3963377774, 0.2158037573)),
                      dot(c, vec3f(1, -0.1055613458, -0.0638541728)),
                      dot(c, vec3f(1, -0.0894841775, -1.291485548)));
        let v = a * a * a;
        let result = encode(vec3f(dot(v, vec3f(4.0767416621, -3.3077115913, 0.2309699292)),
                                  dot(v, vec3f(-1.2684380046, 2.6097574011, -0.3413193965)),
                                  dot(v, vec3f(-0.0041960863, -0.7034186147, 1.707614701))));`,premultiply:"let result = c * v4.w;",unpremultiply:`
        let bits = bitcast<u32>(v4.w) & 0x7fffffffu;
        if (bits == 0u || bits > 0x7f800000u) { dst[i] = vec4f(0); return; }
        let result = c / v4.w;`,reinhard:`
        let x = clamp(c, vec3f(0), vec3f(1e20));
        let result = x / (1.0 + x);`,aces:`
        let x = clamp(c, vec3f(0), vec3f(8));
        let result = min(vec3f(1), x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14));`},b={u32:4,f32:4,vec4f:16,vec4u:16,xyz:12,half:2},g=a=>a==="xyz"?"f32":a==="half"?"u32":a;function T(a){function e(f,s,u,i,y=""){let G=`
@group(0) @binding(0) var<storage, read> src: array<${g(s)}>;
@group(0) @binding(1) var<storage, read_write> dst: array<${g(u)}>;
@group(0) @binding(2) var<uniform> params: vec4u;
${y}
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let i = id.x + id.y * params.z;
    if (i >= params.y) { return; }
    ${i}
}`;return(c,o,r)=>{if(!Number.isSafeInteger(r)||r<0||r>1073741823)throw new RangeError("\u8BB0\u5F55\u6570\u65E0\u6548");if(c===o)throw new RangeError("\u8F93\u5165\u4E0E\u8F93\u51FA GPUBuffer \u4E0D\u80FD\u76F8\u540C");if(n(c,4*Math.ceil(r*b[s]/4)),n(o,4*Math.ceil(r*b[u]/4)),!r)return;let v=u==="half"?Math.ceil(r/2):r,m=Math.ceil(v/64),d=a.device.limits.maxComputeWorkgroupsPerDimension,l=Math.min(m,d),x=Math.ceil(m/l);if(x>d)throw new RangeError("\u8D85\u51FA\u5DE5\u4F5C\u7EC4\u6570\u91CF\u9650\u5236");a.dispatch({key:f,code:G,bindings:[c,o],groups:[l,x],params:new Uint32Array([r,v,l*64,0])})}}function t(f){return e(`color.${f}`,"vec4f","vec4f",`
            let v4 = src[i]; let c = v4.xyz;
            ${R[f]}
            dst[i] = vec4f(result, v4.w);`,w)}let h=t("reinhard"),k=t("aces");return{sRGBToLinear:t("sRGBToLinear"),linearToSRGB:t("linearToSRGB"),rgbToOKLab:t("rgbToOKLab"),okLabToRGB:t("okLabToRGB"),premultiply:t("premultiply"),unpremultiply:t("unpremultiply"),toneMap(f,s,u,i="reinhard"){if(i!=="reinhard"&&i!=="aces")throw new RangeError("\u672A\u77E5\u8272\u8C03\u6620\u5C04\u65B9\u5F0F");(i==="aces"?k:h)(f,s,u)},float32ToFloat16:e("packing.float32ToFloat16","u32","half",`
            let j = i * 2u;
            var bits = toHalf(src[j]);
            if (j + 1u < params.x) { bits |= toHalf(src[j + 1u]) << 16u; }
            dst[i] = bits;`,p),float16ToFloat32:e("packing.float16ToFloat32","half","u32",`
            dst[i] = fromHalf((src[i >> 1u] >> ((i & 1u) * 16u)) & 65535u);`,p),packRGBA8:e("packing.packRGBA8","vec4u","u32",`
            let v = src[i];
            dst[i] = unorm8(v.x) | (unorm8(v.y) << 8u) | (unorm8(v.z) << 16u) | (unorm8(v.w) << 24u);`,B),unpackRGBA8:e("packing.unpackRGBA8","u32","vec4f","dst[i] = unpack4x8unorm(src[i]);"),encodeNormals:e("packing.encodeNormals","xyz","u32",`
            let j = 3u * i;
            let a = vec3f(src[j], src[j+1u], src[j+2u]);
            let v = a / max(max(abs(a.x), abs(a.y)), abs(a.z));
            let p = v.xy / dot(abs(v), vec3f(1));
            let folded = (1.0 - abs(p.yx)) * select(vec2f(1), vec2f(-1), a.xy < vec2f(0));
            let q = vec2u(vec2i(floor(select(p, folded, a.z < 0.0) * 32767.0 + 0.5)));
            dst[i] = (q.x & 65535u) | (q.y << 16u);`),decodeNormals:e("packing.decodeNormals","u32","xyz",`
            let p = unpack2x16snorm(src[i]);
            let z = 1.0 - abs(p.x) - abs(p.y);
            let t = vec2f(max(-z, 0.0));
            let n = normalize(vec3f(p + select(-t, t, p < vec2f(0)), z));
            let j = 3u * i;
            dst[j] = n.x; dst[j+1u] = n.y; dst[j+2u] = n.z;`),compressQuaternions:e("packing.compressQuaternions","vec4f","u32",`
            let a = src[i];
            var m = 0u;
            for (var k = 1u; k < 4u; k++) { if (abs(a[k]) > abs(a[m])) { m = k; } }
            let q = normalize(a / a[m]) * (511.0 * sqrt(2.0));
            var bits = m; var shift = 2u;
            for (var k = 0u; k < 4u; k++) {
                if (k != m) {
                    bits |= (u32(i32(floor(q[k] + 0.5))) & 1023u) << shift;
                    shift += 10u;
                }
            }
            dst[i] = bits;`),decompressQuaternions:e("packing.decompressQuaternions","u32","vec4f",`
            let bits = src[i]; let m = bits & 3u;
            var q = vec4f(0); var shift = 2u;
            for (var k = 0u; k < 4u; k++) {
                if (k != m) {
                    q[k] = f32(extractBits(i32(bits), shift, 10u)) / (511.0 * sqrt(2.0));
                    shift += 10u;
                }
            }
            q[m] = sqrt(max(0.0, 1.0 - dot(q, q)));
            dst[i] = q;`)}}export{T as a};
//# sourceMappingURL=chunk-TCQVZPFI.js.map
