"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __knownSymbol = (name, symbol) => (symbol = Symbol[name]) ? symbol : /* @__PURE__ */ Symbol.for("Symbol." + name);
  var __typeError = (msg) => {
    throw TypeError(msg);
  };
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)];
  var __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"];
  var __expectFn = (fn) => fn !== void 0 && typeof fn !== "function" ? __typeError("Function expected") : fn;
  var __decoratorContext = (kind, name, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) });
  var __decoratorMetadata = (array, target) => __defNormalProp(target, __knownSymbol("metadata"), array[3]);
  var __runInitializers = (array, flags, self, value) => {
    for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
    return value;
  };
  var __decorateElement = (array, flags, name, decorators, target, extra) => {
    var fn, it2, done, ctx, access, k = flags & 7, s2 = !!(flags & 8), p = !!(flags & 16);
    var j4 = k > 3 ? array.length + 1 : k ? s2 ? 1 : 2 : 0, key = __decoratorStrings[k + 5];
    var initializers = k > 3 && (array[j4 - 1] = []), extraInitializers = array[j4] || (array[j4] = []);
    var desc = k && (!p && !s2 && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name]() {
      return __privateGet(this, extra);
    }, set [name](x2) {
      return __privateSet(this, extra, x2);
    } }, name));
    k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name) : __name(target, name);
    for (var i = decorators.length - 1; i >= 0; i--) {
      ctx = __decoratorContext(k, name, done = {}, array[3], extraInitializers);
      if (k) {
        ctx.static = s2, ctx.private = p, access = ctx.access = { has: p ? (x2) => __privateIn(target, x2) : (x2) => name in x2 };
        if (k ^ 3) access.get = p ? (x2) => (k ^ 1 ? __privateGet : __privateMethod)(x2, target, k ^ 4 ? extra : desc.get) : (x2) => x2[name];
        if (k > 2) access.set = p ? (x2, y) => __privateSet(x2, target, y, k ^ 4 ? extra : desc.set) : (x2, y) => x2[name] = y;
      }
      it2 = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1;
      if (k ^ 4 || it2 === void 0) __expectFn(it2) && (k > 4 ? initializers.unshift(it2) : k ? p ? extra = it2 : desc[key] = it2 : target = it2);
      else if (typeof it2 !== "object" || it2 === null) __typeError("Object expected");
      else __expectFn(fn = it2.get) && (desc.get = fn), __expectFn(fn = it2.set) && (desc.set = fn), __expectFn(fn = it2.init) && initializers.unshift(fn);
    }
    return k || __decoratorMetadata(array, target), desc && __defProp(target, name, desc), p ? k ^ 4 ? extra : desc : target;
  };
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
  var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
  var __privateIn = (member, obj) => Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') : member.has(obj);
  var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
  var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
  var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

  // overload-link:jyostudio-overload:bindings
  var slots;
  var init_jyostudio_overload_bindings = __esm({
    "overload-link:jyostudio-overload:bindings"() {
      slots = /* @__PURE__ */ new WeakMap();
    }
  });

  // node_modules/@jyostudio/list/dist/list.js
  function Ee(e) {
    return false;
  }
  function Le(e) {
    return { [F]: e };
  }
  function B(e) {
    if (e === null) return "null";
    if (e === void 0) return "undefined";
    if (typeof e == "string") return e === "*" ? "any" : e === "..." ? "rest" : xe[e] ?? "unknown";
    if (Array.isArray(e)) return "union";
    if (typeof e == "function") {
      if (e[O]) return "matcher";
      switch (e) {
        case Number:
          return "number";
        case String:
          return "string";
        case Boolean:
          return "boolean";
        case Symbol:
          return "symbol";
        case BigInt:
          return "bigint";
        case Function:
          return "function";
        case Array:
          return "array";
        case Object:
          return "object";
        default:
          return "class";
      }
    }
    return typeof e == "object" ? F in e ? "arrayof" : typeof e[O] == "function" ? "matcher" : "unknown" : "unknown";
  }
  function fe(e) {
    return typeof e == "object" && e !== null && !Array.isArray(e) && !(F in e) && typeof e[O] != "function" && Object.prototype.hasOwnProperty.call(e, "params");
  }
  function he(e) {
    return typeof e == "object" && e !== null && !Array.isArray(e) && !(F in e) && typeof e[O] != "function" && e.optional === true && Object.prototype.hasOwnProperty.call(e, "type");
  }
  function K(e) {
    return e == null ? true : typeof e == "string" ? e === "..." ? false : e === "*" ? true : Object.prototype.hasOwnProperty.call(xe, e) : typeof e == "function" ? true : Array.isArray(e) ? e.every((t) => K(t)) : typeof e == "object" ? typeof e[O] == "function" : false;
  }
  function pe(e, t) {
    return typeof t != "function" || !(j in t) || e == null ? true : Ae in Object(e) && e[Ae] === t[j];
  }
  function D(e, t) {
    if (typeof t != "function") return false;
    try {
      return e instanceof t;
    } catch {
      return false;
    }
  }
  function Q(e, t) {
    switch (B(t)) {
      case "union":
        return t.some((r) => Q(e, r));
      case "number":
        return typeof e == "number";
      case "string":
        return typeof e == "string";
      case "boolean":
        return typeof e == "boolean";
      case "symbol":
        return typeof e == "symbol";
      case "bigint":
        return typeof e == "bigint";
      case "function":
        return typeof e == "function";
      case "array":
        return Array.isArray(e);
      case "null":
        return e === null;
      case "undefined":
        return e === void 0;
      case "arrayof": {
        if (!Array.isArray(e)) return false;
        let r = t[F];
        return e.every((n) => Q(n, r));
      }
      case "class": {
        if (e === null || typeof e != "object" && typeof e != "function") return false;
        let r = t.prototype;
        return r !== void 0 && Object.getPrototypeOf(e) === r && pe(e, t);
      }
      default:
        return false;
    }
  }
  function X(e, t) {
    switch (B(t)) {
      case "union":
        return t.some((r) => X(e, r));
      case "any":
        return e !== null;
      case "object":
        return e !== void 0;
      case "typeof-object":
        return typeof e == "object";
      case "string":
        return typeof e == "string" || e === null || D(e, String);
      case "number":
        return typeof e == "number" || D(e, Number);
      case "boolean":
        return typeof e == "boolean" || D(e, Boolean);
      case "symbol":
        return typeof e == "symbol" || D(e, Symbol);
      case "bigint":
        return typeof e == "bigint" || D(e, BigInt);
      case "function":
        return typeof e == "function" || e === null;
      case "array":
        return Array.isArray(e) || e === null;
      case "null":
        return e === null;
      case "undefined":
        return e === void 0;
      case "class":
        return e === null || D(e, t) && pe(e, t);
      case "matcher":
        return !!t[O](e);
      case "arrayof": {
        if (e === null) return true;
        if (!Array.isArray(e)) return false;
        let r = t[F];
        return e.every((n) => X(n, r));
      }
      default:
        return false;
    }
  }
  function R(e, t) {
    if (e === t) return true;
    let r = B(e), n = B(t);
    if (r === "unknown" || n === "unknown" || r === "rest" || n === "rest") return false;
    if (r === "union") return e.every((u2) => R(u2, t));
    if (n === "union") return t.some((u2) => R(e, u2));
    if (r === "arrayof") {
      let u2 = e[F];
      return n === "arrayof" ? R(u2, t[F]) : n === "array" || n === "typeof-object" || n === "object";
    }
    return n === "arrayof" ? r === "null" : n === "object" ? r !== "undefined" && r !== "any" : n === "any" ? ut.has(r) : n === "typeof-object" ? r === "typeof-object" || r === "array" || r === "class" || r === "null" : r === "null" ? nt.has(n) : r === "undefined" ? false : r === "class" ? n === "class" ? typeof e != "function" || typeof t != "function" || j in t && (!(j in e) || e[j] !== t[j]) ? false : e.prototype === t.prototype || ne(e, t) : n === "array" ? ne(e, Array) : false : r === "matcher" ? false : r === n;
  }
  function ne(e, t) {
    if (e === t) return true;
    let r = e.prototype, n = t.prototype;
    if (typeof r != "object" || r === null || typeof n != "object" || n === null) return false;
    try {
      return Object.prototype.isPrototypeOf.call(n, r);
    } catch {
      return false;
    }
  }
  function ke(e, t) {
    return R(e, t) && R(t, e);
  }
  function M(e, t) {
    return R(e, t) && !R(t, e);
  }
  function Z(e) {
    switch (B(e)) {
      case "number":
      case "string":
      case "boolean":
      case "symbol":
      case "bigint":
      case "function":
      case "array":
      case "object":
      case "typeof-object":
      case "any":
      case "null":
      case "undefined":
        return typeof e?.["\u21C4"] != "function";
      case "union":
        return e.every((t) => Z(t));
      case "arrayof":
        return Z(e[F]);
      default:
        return false;
    }
  }
  function I(e) {
    switch (B(e)) {
      case "union":
        return e.map(I).join("\u3001");
      case "number":
        return "Number";
      case "string":
        return "String";
      case "boolean":
        return "Boolean";
      case "symbol":
        return "Symbol";
      case "bigint":
        return "BigInt";
      case "function":
        return "Function";
      case "array":
        return "Array";
      case "object":
        return "Object";
      case "typeof-object":
        return "Object";
      case "any":
        return "(\u4EFB\u610F)";
      case "null":
        return "null";
      case "undefined":
        return "undefined";
      case "arrayof":
        return `${I(e[F])}[]`;
      case "matcher": {
        let t = e?.constructor?.name;
        return t && t !== "Object" ? t : "\u81EA\u5B9A\u4E49\u5339\u914D\u5668";
      }
      case "class":
        return e.name || "(\u533F\u540D\u7C7B)";
      case "rest":
        return "...";
      default:
        return "(\u672A\u77E5)";
    }
  }
  function ye(e) {
    if (e === null) return "null";
    let t = typeof e;
    if (t !== "object" && t !== "function") return t[0].toUpperCase() + t.slice(1);
    if (t === "function") return "Function";
    let r = e.constructor?.name || "Object";
    r = r.split(" ").pop() || r;
    for (let n of ["##INNER_TYPE##", "@@INNER_TYPE@@"]) {
      let u2 = e[n];
      u2 && (r += `<${ye(u2)}>`);
    }
    return r;
  }
  function Fe(e, t) {
    let r = [], n = c((u2) => {
      if (Array.isArray(u2)) {
        u2.forEach(n);
        return;
      }
      if (u2 == null) return;
      let o = u2[tt];
      if (typeof o == "function") try {
        let i = o.call(u2, t);
        i && r.push(String(i));
      } catch {
      }
    }, "visit");
    return n(e), r.join(`
`);
  }
  function ee(e) {
    switch (B(e)) {
      case "union":
        return e.every((t) => ee(t));
      case "arrayof":
        return ee(e[F]);
      case "class": {
        let t = e;
        return !(typeof t["\u21C4"] == "function" || j in t || t[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance]);
      }
      default:
        return Z(e);
    }
  }
  function U(e, t) {
    if (Array.isArray(t)) {
      let r, n;
      for (let u2 of t) {
        let o = U(e, u2);
        if (o?.kind === 0) return o;
        o && (!r || n === "*" || M(u2, n)) && (r = o, n = u2);
      }
      return r;
    }
    if (Q(e, t)) return { value: e, kind: 0 };
    if (X(e, t)) {
      if (typeof e == "object" && e !== null) try {
        switch (B(t)) {
          case "number":
            e = Number.prototype.valueOf.call(e);
            break;
          case "string":
            e = String.prototype.valueOf.call(e);
            break;
          case "boolean":
            e = Boolean.prototype.valueOf.call(e);
            break;
          case "bigint":
            e = BigInt.prototype.valueOf.call(e);
            break;
          case "symbol":
            e = Symbol.prototype.valueOf.call(e);
            break;
        }
      } catch {
        return;
      }
      return { value: e, kind: 1 };
    }
  }
  function je(e, t, r, n, u2 = false) {
    let o = U(e, t);
    if (o || u2) return o;
    let i = [];
    function s2(f) {
      Array.isArray(f) ? f.forEach(s2) : f != null && typeof f["\u21C4"] == "function" && i.push(f);
    }
    c(s2, "collect"), s2(t);
    let g = i.filter((f) => ue.get(f["\u21C4"])?.(e) !== false);
    if (g.length) return { value: e, kind: 2, execute() {
      let f = n.get(r);
      f || n.set(r, f = /* @__PURE__ */ new Map());
      for (let h of g) {
        if (!f.has(h)) {
          let a = h["\u21C4"](e), p = a === z ? void 0 : U(a, h);
          f.set(h, p ? p.value : z);
        }
        let l2 = f.get(h);
        if (l2 !== z) return l2;
      }
      return z;
    } };
  }
  function Re(e) {
    return e === "..." ? "..." : fe(e) ? `...${I(e.params)}` : he(e) ? `${I(e.type)}?` : I(e);
  }
  function Be(e) {
    let t = [], r = false;
    for (let n = 0; n < e.length; n++) {
      let u2 = e[n];
      if (u2 === "...") {
        if (n !== e.length - 1) throw new SyntaxError("... \u5FC5\u987B\u662F\u6700\u540E\u4E00\u4E2A\u53C2\u6570\u3002");
        t.push({ kind: "rest", type: null, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: true });
        continue;
      }
      if (fe(u2)) {
        if (n !== e.length - 1) throw new SyntaxError("\u5269\u4F59\u53C2\u6570 params \u5FC5\u987B\u662F\u6700\u540E\u4E00\u4E2A\u53C2\u6570\u3002");
        let o = u2.params;
        if (!K(o)) throw new TypeError("\u5269\u4F59\u53C2\u6570 params \u7684\u5143\u7D20\u7C7B\u578B\u65E0\u6548\u3002");
        t.push({ kind: "rest", type: o, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: false });
        continue;
      }
      if (he(u2)) {
        let o = u2.type;
        if (!K(o)) throw new TypeError("\u53EF\u9009\u53C2\u6570\u7684\u7C7B\u578B\u65E0\u6548\u3002");
        t.push({ kind: "normal", type: o, optional: true, hasDefault: Object.prototype.hasOwnProperty.call(u2, "default"), defaultValue: u2.default, legacyRest: false }), r = true;
        continue;
      }
      if (!K(u2)) throw new TypeError("\u65E0\u6548\u7684\u7C7B\u578B\u63CF\u8FF0\u7B26\u3002");
      if (r) throw new SyntaxError("\u5FC5\u9009\u53C2\u6570\u4E0D\u80FD\u4F4D\u4E8E\u53EF\u9009\u53C2\u6570\u4E4B\u540E\u3002");
      t.push({ kind: "normal", type: u2, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: false });
    }
    return t;
  }
  function oe(e) {
    let t = Be(e);
    function r(a) {
      return Array.isArray(a) ? a.map(r) : a;
    }
    c(r, "snapshot");
    for (let a of t) if (a.type = r(a.type), a.hasDefault) {
      let p = U(a.defaultValue, a.type);
      if (!p) throw new TypeError(`\u9ED8\u8BA4\u503C\u4E0D\u7B26\u5408 ${I(a.type)}\u3002`);
      a.defaultValue = p.value;
    }
    let n = 0;
    for (; n < t.length && t[n].kind === "normal"; ) n++;
    let u2 = n < t.length ? t[n] : null, o = u2 !== null, i = o && u2.kind === "rest" && !u2.legacyRest, s2 = o && u2.kind === "rest" && u2.legacyRest, g = i ? u2.type : null, f = 0;
    for (let a of t) a.kind === "normal" && !a.optional && f++;
    let h = true;
    for (let a of t) if (!(a.kind === "rest" && a.legacyRest) && !ee(a.type)) {
      h = false;
      break;
    }
    let l2 = e.map(Re).join(", ");
    return { params: t, fixedCount: n, requiredCount: f, hasRest: o, restTyped: i, restLegacy: s2, restElement: g, cacheable: h, display: l2 };
  }
  function ie(e, t) {
    if (e.length !== t.length) return false;
    for (let r = 0; r < e.length; r++) {
      let n = e[r], u2 = t[r];
      if (n.kind !== u2.kind || n.optional !== u2.optional || n.legacyRest !== u2.legacyRest || !n.legacyRest && !ke(n.type, u2.type)) return false;
    }
    return true;
  }
  function se(e, t, r, n, u2, o = false) {
    let i = r.length;
    if (i < e.requiredCount || !e.hasRest && i > e.fixedCount) return null;
    let s2 = { sigIndex: t, finalArgs: [], pending: [], effectiveTypes: [], conversionKinds: [], form: e.hasRest ? "expanded" : "normal", omittedOptional: Math.max(0, e.fixedCount - i), restElementCount: Math.max(0, i - e.fixedCount), restElementType: e.restLegacy ? "*" : e.restElement }, g = n.length, f = c((l2, a) => {
      let p = je(r[l2], a, l2, u2, o);
      if (!p) {
        n.push({ index: l2, expected: a });
        return;
      }
      s2.finalArgs[l2] = p.value, s2.effectiveTypes.push(a), s2.conversionKinds.push(p.kind), p.execute && s2.pending.push({ index: l2, expected: a, execute: p.execute });
    }, "accept");
    for (let l2 = 0; l2 < e.fixedCount; l2++) l2 < i ? f(l2, e.params[l2].type) : s2.finalArgs.push(e.params[l2].defaultValue);
    if (n.length !== g) return null;
    let h = r[e.fixedCount];
    if (e.restTyped && i === e.fixedCount + 1 && Array.isArray(h)) {
      let l2 = [], a = true;
      for (let p = 0; p < h.length; p++) {
        let d = U(h[p], e.restElement);
        if (!d) break;
        l2.push(d.value), d.kind !== 0 && (a = false);
      }
      if (l2.length === h.length) return s2.form = "normal", s2.finalArgs = s2.finalArgs.concat(l2), s2.effectiveTypes.push(Le(e.restElement)), s2.conversionKinds.push(a ? 0 : 1), s2.restElementCount = l2.length, s2;
    }
    for (let l2 = e.fixedCount; l2 < i; l2++) e.restLegacy ? (s2.finalArgs.push(r[l2]), s2.effectiveTypes.push("*"), s2.conversionKinds.push(1)) : f(l2, e.restElement);
    return n.length === g ? s2 : null;
  }
  function Se(e, t, r, n) {
    if (e === t) return 0;
    if (e === "*") return -1;
    if (t === "*") return 1;
    let u2 = r === 0, o = n === 0;
    if (u2 && !o) return 1;
    if (o && !u2) return -1;
    let i = R(e, t), s2 = R(t, e);
    return i && !s2 ? 1 : s2 && !i ? -1 : r !== n ? r < n ? 1 : -1 : 0;
  }
  function Oe(e, t) {
    let r = e.effectiveTypes.length, n = false, u2 = false, o = false, i = false;
    for (let f = 0; f < r; f++) {
      let h = e.effectiveTypes[f], l2 = t.effectiveTypes[f];
      M(h, l2) ? (o = true, u2 = true) : M(l2, h) && (i = true, n = true);
    }
    if (r === 0 && e.restElementType && t.restElementType) {
      if (M(e.restElementType, t.restElementType)) return 1;
      if (M(t.restElementType, e.restElementType)) return -1;
    }
    return !n && o ? 1 : !u2 && i ? -1 : 0;
  }
  function Ie(e, t, r) {
    let n = r.length, u2 = false, o = false;
    for (let s2 = 0; s2 < n; s2++) {
      let g = Se(e.effectiveTypes[s2], t.effectiveTypes[s2], e.conversionKinds[s2], t.conversionKinds[s2]);
      if (g > 0 ? u2 = true : g < 0 && (o = true), u2 && o) return 0;
    }
    if (u2 && !o) return 1;
    if (o && !u2) return -1;
    if (e.form !== t.form) return e.form === "normal" ? 1 : -1;
    if (e.form === "expanded" && t.form === "expanded" && e.restElementCount !== t.restElementCount) return e.restElementCount < t.restElementCount ? 1 : -1;
    let i = Oe(e, t);
    return i !== 0 ? i : e.omittedOptional === 0 && t.omittedOptional > 0 ? 1 : t.omittedOptional === 0 && e.omittedOptional > 0 ? -1 : 0;
  }
  function Ve(e, t) {
    if (e.length === 0) return null;
    if (e.length === 1) return e[0];
    for (let r = 0; r < e.length; r++) {
      let n = true;
      for (let u2 = 0; u2 < e.length; u2++) if (r !== u2 && Ie(e[r], e[u2], t) <= 0) {
        n = false;
        break;
      }
      if (n) return e[r];
    }
    return null;
  }
  function De(e, t, r) {
    if (!e.some((u2) => t.length >= u2.requiredCount && (u2.hasRest || t.length <= u2.fixedCount))) throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u4E0D\u5B58\u5728 ${t.length} \u4E2A\u53C2\u6570\u7684\u91CD\u8F7D\u3002`);
    let n = r.map(({ index: u2, expected: o }) => {
      let i = t[u2], s2 = Fe(o, i);
      return `\u53C2\u6570${u2 + 1}\uFF1A\u9884\u671F ${I(o)} \u4F46\u5F97\u5230 ${ye(i)}\u3002` + (s2 ? `
\u9644\u52A0\u4FE1\u606F\uFF1A
${s2}` : "");
    });
    throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u8C03\u7528\u9519\u8BEF
${n.join(`
`) || "\u6CA1\u6709\u4E0E\u53C2\u6570\u5339\u914D\u7684\u91CD\u8F7D\u3002"}`);
  }
  function Ne(e, t) {
    let r = t.map((n, u2) => `\u5019\u9009 ${u2 + 1}\uFF1A(${e[n.sigIndex].display})`).join(`
`);
    throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u7684\u8C03\u7528\u5B58\u5728\u6B67\u4E49\uFF0C\u65E0\u6CD5\u786E\u5B9A\u6700\u4F73\u91CD\u8F7D\uFF1A
${r}`);
  }
  function Pe(e) {
    if (e === null) return "null";
    let t = typeof e;
    return t === "function" ? null : t !== "object" ? t : Array.isArray(e) || e instanceof Number || e instanceof String || e instanceof Boolean || e instanceof BigInt || e instanceof Symbol ? null : Object.getPrototypeOf(e) ?? de;
  }
  function w(e, t) {
    return typeof t == "string" ? e === null ? t === "null" : typeof e === t : e !== null && typeof e == "object" && !Array.isArray(e) && (Object.getPrototypeOf(e) ?? de) === t;
  }
  function ae(e, t) {
    if (e.length !== t.length) return false;
    switch (t.length) {
      case 0:
        return true;
      case 1:
        return w(t[0], e[0]);
      case 2:
        return w(t[0], e[0]) && w(t[1], e[1]);
      case 3:
        return w(t[0], e[0]) && w(t[1], e[1]) && w(t[2], e[2]);
      case 4:
        return w(t[0], e[0]) && w(t[1], e[1]) && w(t[2], e[2]) && w(t[3], e[3]);
      default:
        return false;
    }
  }
  function le(e, t, r) {
    switch (r.length) {
      case 0:
        return e.call(t);
      case 1:
        return e.call(t, r[0]);
      case 2:
        return e.call(t, r[0], r[1]);
      case 3:
        return e.call(t, r[0], r[1], r[2]);
      case 4:
        return e.call(t, r[0], r[1], r[2], r[3]);
      default:
        return Reflect.apply(e, t, r);
    }
  }
  function ce(e) {
    if (e.length > 16) return null;
    let t = 1;
    for (let r = 0; r < e.length; r++) {
      let n = e[r];
      if (t *= 8, n !== null) switch (typeof n) {
        case "number":
          t += 1;
          break;
        case "string":
          t += 2;
          break;
        case "boolean":
          t += 3;
          break;
        case "undefined":
          t += 4;
          break;
        case "bigint":
          t += 5;
          break;
        case "symbol":
          t += 6;
          break;
        default:
          return null;
      }
    }
    return t;
  }
  function Me(e) {
    let t = B(e);
    switch (t) {
      case "number":
      case "string":
      case "boolean":
      case "symbol":
      case "bigint":
      case "null":
      case "undefined":
        return t;
      case "class":
        return e.prototype ?? null;
      default:
        return null;
    }
  }
  function Ue() {
    throw new TypeError("\u91CD\u8F7D\u5DF2\u9500\u6BC1\u3002");
  }
  function te(e = [], t = [], r) {
    let n, u2, o = new ot();
    for (let d of e) o.register(d);
    let i;
    function s2() {
      return o ?? Ue();
    }
    c(s2, "live");
    function g(d, y) {
      s2();
      let m = [], E = [], A3 = /* @__PURE__ */ new Map(), v2 = i?.get(y.length), C4 = i ? v2?.length ?? 0 : e.length;
      for (let x2 = 0; x2 < C4; x2++) {
        let k = v2 ? v2[x2] : x2, _2 = se(e[k], k, y, E, A3);
        _2 && m.push(_2);
      }
      let b = null;
      for (; m.length; ) {
        if (b = Ve(m, y), !b) {
          let x2 = m.find((k) => k.pending.length);
          x2 || Ne(e, m), L(x2) || m.splice(m.indexOf(x2), 1);
          continue;
        }
        if (L(b)) break;
        m.splice(m.indexOf(b), 1), b = null;
      }
      function L(x2) {
        for (let k of x2.pending) {
          let _2 = k.execute();
          if (_2 === z) return E.push(k), false;
          x2.finalArgs[k.index] = _2;
        }
        return x2.pending.length = 0, true;
      }
      if (c(L, "materialize"), !b) {
        if (r) return le(r, d, y);
        De(e, y, E);
      }
      let Ce4 = s2(), H3 = t[b.sigIndex], J4 = e[b.sigIndex];
      if (b.conversionKinds.includes(2)) return Reflect.apply(H3, d, b.finalArgs);
      if (!b.omittedOptional) (!J4.restTyped || b.form === "expanded") && Ce4.remember(y, H3);
      else if (J4.cacheable) {
        let x2 = J4.params.slice(y.length, J4.fixedCount).map((k) => k.defaultValue);
        Ce4.remember(y, function(...k) {
          return Reflect.apply(H3, this, k.concat(x2));
        });
      }
      return Reflect.apply(H3, d, b.finalArgs);
    }
    c(g, "resolve");
    function f() {
      let d = s2().lookup(arguments);
      return d ? le(d, this, arguments) : g(this, arguments);
    }
    c(f, "overloaded");
    function h() {
      if (s2(), n) throw new TypeError("\u91CD\u8F7D\u5DF2\u7F16\u8BD1\uFF0C\u4E0D\u80FD\u7EE7\u7EED\u6CE8\u518C\u7B7E\u540D\u6216\u515C\u5E95\u51FD\u6570\u3002");
    }
    c(h, "mutable");
    let l2 = f;
    function a(d) {
      return s2(), !!r || e.some((y, m) => !!se(y, m, [d], [], /* @__PURE__ */ new Map(), true));
    }
    c(a, "accepts"), ue.set(l2, a), l2.add = (d, y) => {
      if (h(), !Array.isArray(d)) throw new TypeError("\u53C2\u6570\u7C7B\u578B\u5217\u8868 types \u5FC5\u987B\u662F\u6570\u7EC4\u3002");
      if (typeof y != "function") throw new TypeError("\u5B9E\u73B0\u53C2\u6570 fn \u5FC5\u987B\u662F\u51FD\u6570\u3002");
      let m = oe(d);
      if (e.some((E) => ie(E.params, m.params))) throw new Error("\u5DF2\u5B58\u5728\u6B64\u7B7E\u540D\u7684\u91CD\u8F7D\u3002");
      return s2().register(m), e.push(m), t.push(y), l2;
    }, l2.any = (d) => {
      if (h(), r) throw new Error("\u515C\u5E95\u65B9\u6CD5 any \u51FD\u6570\u5DF2\u5B58\u5728\u3002");
      if (typeof d != "function") throw new TypeError("\u5B9E\u73B0\u53C2\u6570 fn \u5FC5\u987B\u662F\u51FD\u6570\u3002");
      return r = d, l2;
    }, l2.get = (...d) => {
      s2();
      let y = oe(d), m = e.findIndex((E) => ie(E.params, y.params));
      if (m === -1) throw new RangeError(`\u672A\u6CE8\u518C\u7B7E\u540D (${y.display})\u3002`);
      return t[m];
    }, l2.clone = () => (s2(), te(e.slice(), t.slice(), r)), l2.destroy = () => {
      o && (o.dispose(), o = void 0, n = void 0, i = void 0, r = void 0, e.length = 0, t.length = 0, u2 && (u2.length = 0), u2 = void 0);
    };
    function p() {
      let d = e.map((y) => {
        let m = i?.get(y.fixedCount);
        if (!m || !y.cacheable) return;
        let E = /* @__PURE__ */ new Set(), A3 = [];
        for (let v2 of m) {
          let C4 = e[v2];
          if (!C4.cacheable || C4.hasRest || C4.requiredCount !== y.fixedCount) return;
          for (let b = 0; b < C4.fixedCount; b++) {
            let L = C4.params[b].type;
            if (typeof L != "function") return;
            if (!E.has(L) && (E.add(L), L !== Number && L !== String && L !== Boolean && L !== BigInt && L !== Symbol)) {
              if (m.length > 1) return;
              A3.push([v2, b]);
            }
          }
        }
        return A3;
      });
      return (y, m) => {
        let E = e[y], A3 = d[y];
        if (!(!n || !E || !A3 || E.fixedCount !== m.length - 2)) {
          for (let v2 = 0; v2 < A3.length; v2++) {
            let [C4, b] = A3[v2], L = e[C4].params[b].type;
            if ("\u21C4" in L || O in L || j in L || L[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance]) return;
          }
          for (let v2 = 0; v2 < E.fixedCount; v2++) {
            let C4 = m[v2 + 2], b = E.params[v2].type;
            if (b === Number ? typeof C4 != "number" : b === String ? typeof C4 != "string" : b === Boolean ? typeof C4 != "boolean" : b === BigInt ? typeof C4 != "bigint" : b === Symbol ? typeof C4 != "symbol" : typeof b != "function" || C4 === null || typeof C4 != "object" || Object.getPrototypeOf(C4) !== b.prototype) return;
          }
          return t[y];
        }
      };
    }
    return c(p, "makeReader"), l2.compile = (d, y) => {
      let m = s2();
      if (n) return n;
      e.every((A3) => !A3.hasRest && A3.fixedCount === A3.requiredCount) && (i = /* @__PURE__ */ new Map(), e.forEach((A3, v2) => {
        let C4 = i.get(A3.fixedCount);
        C4 ? C4.push(v2) : i.set(A3.fixedCount, [v2]);
      }));
      let E = m.specialize(e, t, g);
      return n = E ? Object.assign(E, l2) : l2, ue.set(n, a), Object.freeze(l2), Object.freeze(n), d === rt && typeof y == "function" && (i && e.every((A3) => A3.cacheable && A3.params.every((v2) => v2.type === Number || v2.type === String || v2.type === Boolean || v2.type === BigInt || v2.type === Symbol)) && (u2 = t.slice()), y(n, p(), u2)), n;
    }, l2;
  }
  function $e(...e) {
    if (e.length === 0) return te();
    if (e.length === 2) {
      let t = te();
      return t.add(e[0], e[1]), t;
    }
    throw new TypeError("\u521B\u5EFA\u91CD\u8F7D\u65F6\u8BF7\u7559\u7A7A\uFF0C\u6216\u540C\u65F6\u4F20\u5165\u53C2\u6570\u7C7B\u578B\u5217\u8868\u548C\u5B9E\u73B0\u51FD\u6570\uFF08types, fn\uFF09\u3002");
  }
  function T(e, t, r = t) {
    if (e < t || e > r) throw new TypeError(`\u53C2\u6570\u6570\u91CF\u4E0D\u5339\u914D\uFF1A\u6536\u5230 ${e} \u4E2A\u53C2\u6570\u3002`);
  }
  function S(e) {
    if (typeof e != "function") throw new TypeError("\u5FC5\u987B\u6307\u5B9A\u56DE\u8C03\u51FD\u6570\u3002");
  }
  function N(e) {
    if (!Number.isInteger(e) || e < 0 || e > 4294967295) throw new RangeError("\u5143\u7D20\u6570\u91CF\u5FC5\u987B\u662F\u6709\u6548\u7684\u975E\u8D1F\u6574\u6570\u3002");
  }
  function V(e, t, r = 1) {
    if (N(r), !Number.isInteger(t) || t < 0 || t + r > e) throw new RangeError(`\u7D22\u5F15 ${t} \u6216\u6570\u91CF ${r} \u8D85\u51FA\u8303\u56F4\uFF0C\u5217\u8868\u957F\u5EA6\u4E3A ${e}\u3002`);
  }
  function ge(e, t) {
    if (!Number.isInteger(t) || t < 0 || t > e) throw new RangeError(`\u7D22\u5F15 ${t} \u8D85\u51FA\u8303\u56F4\uFF0C\u5217\u8868\u957F\u5EA6\u4E3A ${e}\u3002`);
  }
  function me(e) {
    let t = _e.get(e);
    if (t) return t;
    let r = e === Number ? "number" : e === String ? "string" : e === Boolean ? "boolean" : e === BigInt ? "bigint" : e === Symbol ? "symbol" : void 0, n = !r && typeof e == "function" && !Object.is(e, Object) && !Object.is(e, Array) && "prototype" in e && !("##INNER_TYPE##" in e) && !("##INNER_TYPE_FN##" in e) && !("\u21C4" in e) && e[Symbol.hasInstance] === Function.prototype[Symbol.hasInstance], u2, o = (i) => {
      if (i === null) return null;
      if (i === void 0) throw new TypeError("\u5217\u8868\u5143\u7D20\u4E0D\u80FD\u4E3A undefined\u3002");
      return r && typeof i === r || n && typeof i == "object" && i instanceof e ? i : (u2 ?? (u2 = q([e], (...s2) => s2[0]).compile()), u2(i));
    };
    return _e.set(e, o), o;
  }
  function ze(e, t, r) {
    N(t);
    let n = e === Number ? 0 : e === String ? "" : e === Boolean ? false : e === BigInt ? 0n : e === Symbol ? /* @__PURE__ */ Symbol() : null, u2 = "##STRUCT_CONSTRUCTOR##" in e ? e["##STRUCT_CONSTRUCTOR##"] : void 0, o = at(u2) ? u2.bind(e) : void 0;
    for (let i = 0; i < t; i++) r(o?.() ?? n);
  }
  function at(e) {
    return typeof e == "function";
  }
  function ft(e) {
    return typeof e == "function";
  }
  function be(e) {
    if (typeof e != "string") return;
    let t = e.charCodeAt(0) - 48;
    if (!(t >= 0 && t <= 9)) return;
    if (e.length === 1) return t;
    let r = t;
    for (let n = 1; n < e.length; n++) {
      let u2 = e.charCodeAt(n) - 48;
      if (u2 < 0 || u2 > 9) return;
      r = r * 10 + u2;
    }
    return Number.isSafeInteger(r) ? r : void 0;
  }
  function Te(e, t, r, n, u2 = false) {
    let o, i;
    function s2(f) {
      T(arguments.length, 1), S(f), t.forEach((h, l2) => f(h, l2, g));
    }
    let g = new Proxy(e, { get(f, h) {
      if (h === "length") return t.length;
      if (h === "add" && !u2) return i ?? (i = f.add.bind(f));
      let l2 = be(h);
      if (l2 !== void 0) return t[l2];
      if (h === "@@INNER_TYPE@@") return r;
      if (u2 && typeof h == "string" && lt.has(h)) throw new Error(`\u65E0\u6CD5\u8BBF\u95EE\u53EA\u8BFB\u5217\u8868\u4E0A\u7684\u65B9\u6CD5 ${h}\u3002`);
      if (u2 && h === "forEach") return s2;
      let a = qe(f, h, f);
      if (!ft(a) || h === "constructor") return a;
      o ?? (o = /* @__PURE__ */ new Map());
      let p = o.get(a);
      return p || (p = h === "valueOf" ? () => g : a.bind(f), o.set(a, p)), p;
    }, has(f, h) {
      if (h === "@@INNER_TYPE@@") return true;
      let l2 = be(h);
      return l2 === void 0 ? Reflect.has(f, h) : l2 < t.length;
    }, set(f, h, l2) {
      if (u2) throw new Error(`\u65E0\u6CD5\u5728\u53EA\u8BFB\u5217\u8868\u4E0A\u8BBE\u7F6E\u5C5E\u6027 ${String(h)}\u3002`);
      let a = be(h);
      if (a === void 0) throw new Error(`\u65E0\u6CD5\u5728\u6B64\u5217\u8868\u4E0A\u8BBE\u7F6E\u5C5E\u6027 ${String(h)}\u3002`);
      return V(t.length, a), t[a] = n(l2), true;
    }, defineProperty: () => false, deleteProperty: () => false, setPrototypeOf: () => false });
    return g;
  }
  function We(e, t) {
    let r = Ke.get(t);
    return r || (r = new Proxy(e, { get(n, u2, o) {
      return u2 === "##INNER_TYPE##" ? t : qe(n, u2, o);
    }, has: (n, u2) => u2 === "##INNER_TYPE##" || Reflect.has(n, u2), construct: (n, u2) => ct(n, [t, ...u2]) }), Ke.set(t, r)), r;
  }
  function ht(e, t) {
    return e.length === 1 && (Array.isArray(e[0]) || e[0] instanceof t);
  }
  function ve(e, t) {
    if (ht(e, t)) {
      let r = e[0];
      return r instanceof t ? r.toArray() : r;
    }
    return e;
  }
  function He(e, t, r, n) {
    let u2 = r.length;
    if (!u2) return;
    N(e.length + u2);
    let o = new Array(u2);
    for (let s2 = 0; s2 < u2; s2++) o[s2] = n(r[s2]);
    if (u2 <= 8192) {
      e.splice(t, 0, ...o);
      return;
    }
    let i = e.length;
    e.length = i + u2, e.copyWithin(t + u2, t, i);
    for (let s2 = 0; s2 < u2; s2++) e[t + s2] = o[s2];
  }
  function Je(e, t) {
    let r = e.length, n;
    for (let o = r - 1; o >= 0; o--) {
      let i = t(e[o], o);
      if (e.length !== r) throw new Error("removeAll \u7684\u56DE\u8C03\u4E0D\u80FD\u6539\u53D8\u5217\u8868\u957F\u5EA6\u3002");
      i && (n ?? (n = new Uint8Array(r)), n[o] = 1);
    }
    if (!n) return 0;
    let u2 = 0;
    for (let o = 0; o < r; o++) n[o] || (e[u2++] = e[o]);
    return e.length = u2, r - u2;
  }
  function Ge(e, ...t) {
    if (t.length === 0) {
      e.reverse();
      return;
    }
    T(t.length, 2);
    let [r, n] = W(t[0], t[1]);
    V(e.length, r, n);
    for (let u2 = r, o = r + n - 1; u2 < o; u2++, o--) [e[u2], e[o]] = [e[o], e[u2]];
  }
  function P(e, t) {
    return T(t, 1), S(e), (r, n) => e(r, n);
  }
  function Qe(e, t, r, n, u2) {
    if (!Array.isArray(t)) throw new TypeError("\u76EE\u6807\u5FC5\u987B\u662F\u6570\u7EC4\u3002");
    if (u2 >= 2 && r === void 0 || u2 === 3 && n === void 0) throw new TypeError("\u8D77\u59CB\u4F4D\u7F6E\u548C\u590D\u5236\u6570\u91CF\u5FC5\u987B\u662F\u6570\u5B57\u3002");
    let o = r === void 0 ? 0 : $(r), i = n === void 0 ? e.length : $(n);
    if (N(o), N(i), i > e.length || o + i > 4294967295) throw new RangeError("\u590D\u5236\u8303\u56F4\u8D85\u51FA\u9650\u5236\u3002");
    for (let s2 = 0; s2 < i; s2++) t[o + s2] = e[s2];
  }
  function Xe(e, t, r) {
    if (r === 0) return e.join();
    if (t === void 0) throw new TypeError("\u5206\u9694\u7B26\u5FC5\u987B\u662F\u5B57\u7B26\u4E32\u3002");
    return e.join(Ye(t));
  }
  function we(e) {
    if (typeof e != "function" && !Ee(e)) throw new TypeError("\u5FC5\u987B\u6307\u5B9A\u5217\u8868\u5143\u7D20\u7684\u7C7B\u578B\u3002");
  }
  var Y, G, et, c, j, Ae, tt, O, rt, F, xe, nt, ut, ue, z, de, _a, ot, it, st, q, $, W, Ye, _e, lt, qe, ct, Ke, Ze, _e2, _r, _u, _t, _e_static, _a2, n_fn, re;
  var init_list = __esm({
    "node_modules/@jyostudio/list/dist/list.js"() {
      Y = class {
        static T(t) {
          throw new Error("Method not implemented.");
        }
      };
      G = /* @__PURE__ */ new WeakMap();
      et = Object.defineProperty;
      c = (e, t) => et(e, "name", { value: t, configurable: true });
      j = "##INNER_TYPE##";
      Ae = "@@INNER_TYPE@@";
      tt = "##INNER_THROW_FN##";
      O = "##INNER_TYPE_FN##";
      rt = "@jyostudio/overload:aot:1";
      F = /* @__PURE__ */ Symbol("overload.arrayElement");
      c(Le, "arrayOf");
      xe = { number: "number", string: "string", boolean: "boolean", symbol: "symbol", bigint: "bigint", function: "function", object: "typeof-object", undefined: "undefined" };
      c(B, "kindOf");
      c(fe, "isRestDescriptor");
      c(he, "isOptionalDescriptor");
      c(K, "isValidTypeDescriptor");
      nt = /* @__PURE__ */ new Set(["string", "function", "array", "object", "typeof-object", "class", "arrayof"]);
      ut = /* @__PURE__ */ new Set(["number", "boolean", "symbol", "bigint", "undefined", "any"]);
      c(pe, "elementMatches");
      c(D, "safeInstanceof");
      c(Q, "isExactMatch");
      c(X, "canConvertBuiltin");
      c(R, "descriptorSubtype");
      c(ne, "isSubclass");
      c(ke, "descriptorEquivalent");
      c(M, "typeMoreSpecific");
      c(Z, "isPureDescriptor");
      c(I, "typeName");
      c(ye, "valueTypeName");
      c(Fe, "collectExtraInfo");
      c(ee, "isCacheableDescriptor");
      ue = /* @__PURE__ */ new WeakMap();
      z = /* @__PURE__ */ Symbol.for("@jyostudio/overload:no-conversion");
      c(U, "builtin");
      c(je, "plan");
      c(Re, "formatParamSpec");
      c(Be, "normalizeParamSpecs");
      c(oe, "buildSignature");
      c(ie, "paramsEquivalent");
      c(se, "applySignature");
      c(Se, "compareConversions");
      c(Oe, "compareSpecificity");
      c(Ie, "compareCandidates");
      c(Ve, "selectBestCandidate");
      c(De, "throwResolutionError");
      c(Ne, "throwAmbiguityError");
      de = /* @__PURE__ */ Symbol("null prototype");
      c(Pe, "shape");
      c(w, "matches");
      c(ae, "hit");
      c(le, "invoke");
      c(ce, "primitiveKey");
      c(Me, "exactShape");
      ot = (_a = class {
        constructor() {
          __publicField(this, "first");
          __publicField(this, "others", []);
          __publicField(this, "fallback", /* @__PURE__ */ new Map());
          __publicField(this, "watched", []);
          __publicField(this, "prototypes", []);
          __publicField(this, "enabled", true);
          __publicField(this, "release");
        }
        dispose() {
          this.enabled = false, this.first = void 0, this.others.length = this.watched.length = this.prototypes.length = 0, this.fallback.clear(), this.release?.(), this.release = void 0;
        }
        watch(e) {
          if (Array.isArray(e)) for (let t of e) this.watch(t);
          else typeof e == "function" && !this.watched.includes(e) && (this.watched.push(e), this.prototypes.push(e.prototype));
        }
        register(e) {
          if (this.first = void 0, this.others.length = 0, this.fallback.clear(), this.enabled && (this.enabled = e.cacheable), this.enabled) for (let t of e.params) this.watch(t.type);
        }
        stable() {
          if (!this.enabled) return false;
          for (let e = 0; e < this.watched.length; e++) {
            let t = this.watched[e];
            if (j in t || typeof t["\u21C4"] == "function" || t[O] || t[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance] || t.prototype !== this.prototypes[e]) return this.enabled = false, false;
          }
          return true;
        }
        lookup(e) {
          if (this.stable()) {
            if (this.first && ae(this.first.types, e)) return this.first.fn;
            for (let t = 0; t < this.others.length; t++) {
              let r = this.others[t];
              if (ae(r.types, e)) return this.others[t] = this.first, this.first = r, r.fn;
            }
            if (this.fallback.size) {
              let t = ce(e);
              if (t !== null) return this.fallback.get(t);
            }
          }
        }
        insert(e) {
          this.first && this.others.push(this.first), this.first = e;
        }
        remember(e, t) {
          if (!this.enabled) return;
          if (e.length <= 4 && this.others.length < 3) {
            let n = [];
            for (let u2 = 0; u2 < e.length; u2++) {
              let o = Pe(e[u2]);
              if (o === null) return;
              n.push(o);
            }
            this.insert({ types: n, fn: t });
            return;
          }
          let r = ce(e);
          r !== null && (this.fallback.size === 8 && this.fallback.delete(this.fallback.keys().next().value), this.fallback.set(r, t));
        }
        specialize(e, t, r) {
          if (!this.stable() || !e.length || e.length > 4) return;
          let n = [];
          for (let [u2, o] of e.entries()) {
            if (o.hasRest || o.requiredCount !== o.fixedCount || o.fixedCount > 4) return;
            let i = [];
            for (let s2 of o.params) {
              let g = Me(s2.type);
              if (g === null || typeof g != "string" && typeof g != "object") return;
              i.push(g);
            }
            if (n.some((s2) => s2.types.length === i.length && s2.types.every((g, f) => g === i[f]))) return;
            n.push({ types: i, fn: t[u2] });
          }
          this.first = void 0, this.others.length = 0, this.fallback.clear();
          for (let u2 of n) this.insert(u2);
          if (n.length > 1) {
            if (!n.every((o) => o.types.length === 1 || o.types.length === 2)) return;
            let u2 = this;
            return this.release = () => {
              n.length = 0;
            }, function(o, i) {
              let s2 = arguments.length;
              if (u2.stable()) for (let g = 0; g < n.length; g++) {
                let f = n[g];
                if (!(s2 !== f.types.length || !w(o, f.types[0]))) {
                  if (s2 === 1) return f.fn.call(this, o);
                  if (w(i, f.types[1])) return f.fn.call(this, o, i);
                }
              }
              return r(this, arguments);
            };
          }
          return this.template(n[0], e[0], r);
        }
        template(e, t, r) {
          let { types: n } = e, u2 = t.params;
          if (n.length === 2 && typeof n[0] == "object" && n[0] === n[1] && u2[0].type === u2[1].type) {
            if (typeof u2[0].type != "function") return;
            let a = { ctor: u2[0].type, fn: e.fn };
            return this.release = () => {
              a.ctor = a.fn = void 0;
            }, function(p, d) {
              let { ctor: y, fn: m } = a;
              return y && arguments.length === 2 && !(O in y) && !(j in y) && y[Symbol.hasInstance] === Function.prototype[Symbol.hasInstance] && p instanceof y && d instanceof y ? m.call(this, p, d) : r(this, arguments);
            };
          }
          let o = e.fn, [i, s2, g, f] = n;
          this.release = () => {
            o = void 0, i = s2 = g = f = de;
          };
          let h = n.some((a) => typeof a == "object"), l2 = this;
          switch (n.length) {
            case 0:
              return function() {
                return o && arguments.length === 0 ? o.call(this) : r(this, arguments);
              };
            case 1:
              return function(a) {
                return o && arguments.length === 1 && (!h || l2.stable()) && w(a, i) ? o.call(this, a) : r(this, arguments);
              };
            case 2:
              return i === "number" && s2 === "number" ? function(a, p) {
                return o && arguments.length === 2 && typeof a == "number" && typeof p == "number" ? o.call(this, a, p) : r(this, arguments);
              } : function(a, p) {
                return o && arguments.length === 2 && (!h || l2.stable()) && w(a, i) && w(p, s2) ? o.call(this, a, p) : r(this, arguments);
              };
            case 3:
              return function(a, p, d) {
                return o && arguments.length === 3 && (!h || l2.stable()) && w(a, i) && w(p, s2) && w(d, g) ? o.call(this, a, p, d) : r(this, arguments);
              };
            case 4:
              return function(a, p, d, y) {
                return o && arguments.length === 4 && (!h || l2.stable()) && w(a, i) && w(p, s2) && w(d, g) && w(y, f) ? o.call(this, a, p, d, y) : r(this, arguments);
              };
          }
        }
      }, c(_a, "DispatchCache"), _a);
      c(Ue, "destroyed");
      c(te, "createOverload");
      c($e, "overloadFactory");
      it = $e;
      st = it;
      q = st;
      $ = q([Number], (e) => e).compile("@jyostudio/overload:aot:1", (e, t, r) => G.set(e, ["5:indexArg", t, r]));
      W = q([Number, Number], (e, t) => [e, t]).compile("@jyostudio/overload:aot:1", (e, t, r) => G.set(e, ["5:rangeArgs", t, r]));
      Ye = q([String], (e) => e).compile("@jyostudio/overload:aot:1", (e, t, r) => G.set(e, ["5:separatorArg", t, r]));
      _e = /* @__PURE__ */ new WeakMap();
      lt = /* @__PURE__ */ new Set(["add", "addRange", "set", "insert", "insertRange", "remove", "removeAt", "removeAll", "removeRange", "clear", "reverse", "sort", "asReadOnly"]);
      qe = Reflect.get;
      ct = Reflect.construct;
      Ke = /* @__PURE__ */ new WeakMap();
      Ze = /* @__PURE__ */ new WeakSet();
      re = (_a2 = class extends Y {
        constructor(t, r) {
          super();
          __privateAdd(this, _e2);
          __privateAdd(this, _r);
          __privateAdd(this, _u);
          __privateAdd(this, _t);
          we(t), __privateSet(this, _r, t);
          let n = __privateSet(this, _t, me(t));
          if (arguments.length === 1) __privateSet(this, _e2, []);
          else if (arguments.length === 2 && typeof r == "number") {
            let u2 = [];
            ze(t, r, (o) => u2.push(n(o))), __privateSet(this, _e2, u2);
          } else if (arguments.length === 2 && Array.isArray(r)) if (Ze.delete(r)) __privateSet(this, _e2, r);
          else {
            let u2 = new Array(r.length);
            for (let o = 0; o < u2.length; o++) u2[o] = n(r[o]);
            __privateSet(this, _e2, u2);
          }
          else if (arguments.length === 2 && r instanceof _a2) {
            if (r.getInnerType() !== t) throw new TypeError("\u5217\u8868\u5143\u7D20\u7C7B\u578B\u4E0D\u5339\u914D\u3002");
            let u2 = [];
            for (let o of r) u2.push(n(o));
            __privateSet(this, _e2, u2);
          } else throw new TypeError("\u5217\u8868\u521D\u59CB\u503C\u5FC5\u987B\u4E3A\u6570\u7EC4\u3001List \u6216\u5143\u7D20\u6570\u91CF\u3002");
          return __privateSet(this, _u, Te(this, __privateGet(this, _e2), t, n)), __privateGet(this, _u);
        }
        get length() {
          return __privateGet(this, _e2).length;
        }
        get [Symbol.isConcatSpreadable]() {
          return true;
        }
        get [Symbol.toStringTag]() {
          return `List<${__privateGet(this, _r).name ?? "JSONSchema"}>`;
        }
        static T(t) {
          if (arguments.length !== 1) throw new TypeError("\u5FC5\u987B\u6307\u5B9A\u4E00\u4E2A\u5143\u7D20\u7C7B\u578B\u3002");
          return we(t), We(_a2, t);
        }
        [Symbol.iterator]() {
          return __privateGet(this, _e2).values();
        }
        get(t) {
          if (!(!Number.isInteger(t) || t < 0 || t >= __privateGet(this, _e2).length)) return __privateGet(this, _e2)[t];
        }
        set(t, r) {
          V(__privateGet(this, _e2).length, t), __privateGet(this, _e2)[t] = __privateGet(this, _t).call(this, r);
        }
        add(t) {
          __privateGet(this, _e2).push(__privateGet(this, _t).call(this, t));
        }
        addRange(...t) {
          let r = ve(t, _a2), n = __privateGet(this, _e2), u2 = __privateGet(this, _t);
          for (let o = 0; o < r.length; o++) n.push(u2(r[o]));
        }
        asReadOnly() {
          return T(arguments.length, 0), Te(this, __privateGet(this, _e2), __privateGet(this, _r), __privateGet(this, _t), true);
        }
        concat(t) {
          if (arguments.length !== 1 || !(Array.isArray(t) || t instanceof _a2)) throw new TypeError("\u9700\u8981\u6570\u7EC4\u6216 List\u3002");
          let r = this.clone();
          return r.addRange(t), r;
        }
        clear() {
          T(arguments.length, 0), __privateGet(this, _e2).length = 0;
        }
        clone() {
          var _a7;
          return T(arguments.length, 0), __privateMethod(_a7 = _a2, _e_static, n_fn).call(_a7, __privateGet(this, _r), __privateGet(this, _e2).slice());
        }
        contains(t) {
          return T(arguments.length, 1), __privateGet(this, _e2).includes(__privateGet(this, _t).call(this, t));
        }
        convertAll(t, r) {
          var _a7;
          if (arguments.length !== 2) throw new TypeError("\u9700\u8981\u76EE\u6807\u7C7B\u578B\u548C\u8F6C\u6362\u51FD\u6570\u3002");
          S(r), we(t);
          let n = me(t), u2 = __privateGet(this, _e2), o = [];
          for (let i = 0; i < u2.length; i++) o.push(n(r(u2[i])));
          return __privateMethod(_a7 = _a2, _e_static, n_fn).call(_a7, t, o);
        }
        copyTo(t, r, n) {
          T(arguments.length, 1, 3), Qe(__privateGet(this, _e2), t, r, n, arguments.length);
        }
        exists(t) {
          return __privateGet(this, _e2).some(P(t, arguments.length));
        }
        findAll(t) {
          var _a7;
          T(arguments.length, 1), S(t);
          let r = __privateGet(this, _e2), n = r.length, u2 = [];
          for (let o = 0; o < n && o < r.length; o++) {
            let i = r[o];
            t(i, o) && u2.push(i);
          }
          return __privateMethod(_a7 = _a2, _e_static, n_fn).call(_a7, __privateGet(this, _r), u2);
        }
        forEach(t) {
          T(arguments.length, 1), S(t), __privateGet(this, _e2).forEach((r, n) => t(r, n, __privateGet(this, _u)));
        }
        find(t) {
          return __privateGet(this, _e2).find(P(t, arguments.length));
        }
        findIndex(t) {
          return __privateGet(this, _e2).findIndex(P(t, arguments.length));
        }
        findLast(t) {
          return __privateGet(this, _e2).findLast(P(t, arguments.length));
        }
        findLastIndex(t) {
          return __privateGet(this, _e2).findLastIndex(P(t, arguments.length));
        }
        getInnerType() {
          return T(arguments.length, 0), __privateGet(this, _r);
        }
        insert(t, r) {
          T(arguments.length, 2);
          let n = $(t);
          ge(this.length, n), __privateGet(this, _e2).splice(n, 0, __privateGet(this, _t).call(this, r));
        }
        insertRange(t, ...r) {
          ge(this.length, t), He(__privateGet(this, _e2), t, ve(r, _a2), __privateGet(this, _t));
        }
        indexOf(t) {
          return T(arguments.length, 1), __privateGet(this, _e2).indexOf(__privateGet(this, _t).call(this, t));
        }
        lastIndexOf(t) {
          return T(arguments.length, 1), __privateGet(this, _e2).lastIndexOf(__privateGet(this, _t).call(this, t));
        }
        remove(t) {
          T(arguments.length, 1);
          let r = __privateGet(this, _e2).indexOf(__privateGet(this, _t).call(this, t));
          return r < 0 ? false : (__privateGet(this, _e2).splice(r, 1), true);
        }
        removeAt(t) {
          T(arguments.length, 1), t = $(t), V(this.length, t), __privateGet(this, _e2).splice(t, 1);
        }
        removeAll(t) {
          return T(arguments.length, 1), S(t), Je(__privateGet(this, _e2), t);
        }
        removeRange(t, r) {
          T(arguments.length, 2), [t, r] = W(t, r), V(this.length, t, r), __privateGet(this, _e2).splice(t, r);
        }
        reverse(...t) {
          Ge(__privateGet(this, _e2), ...t);
        }
        slice(t, r) {
          var _a7;
          return T(arguments.length, 2), [t, r] = W(t, r), __privateMethod(_a7 = _a2, _e_static, n_fn).call(_a7, __privateGet(this, _r), __privateGet(this, _e2).slice(t, r));
        }
        sort(t) {
          T(arguments.length, 0, 1), arguments.length === 1 && S(t), __privateGet(this, _e2).sort(t);
        }
        toArray() {
          return T(arguments.length, 0), __privateGet(this, _e2).slice();
        }
        trueForAll(t) {
          return __privateGet(this, _e2).every(P(t, arguments.length));
        }
        join(t) {
          return T(arguments.length, 0, 1), Xe(__privateGet(this, _e2), t, arguments.length);
        }
        toString() {
          return __privateGet(this, _e2).toString();
        }
      }, _e2 = new WeakMap(), _r = new WeakMap(), _u = new WeakMap(), _t = new WeakMap(), _e_static = new WeakSet(), n_fn = function(t, r) {
        return Ze.add(r), new _a2(t, r);
      }, __privateAdd(_a2, _e_static), _a2);
    }
  });

  // src/internal/batch-types.ts
  function arrayType(precision) {
    if (precision === "float32") return Float32Array;
    if (precision === "float64") return Float64Array;
    throw new TypeError("\u671F\u671B float32 \u6216 float64\u3002");
  }
  function span(v2) {
    return v2.count === 0 ? 0 : (v2.count - 1) * v2.stride + (v2.width - 1) * v2.componentStride + 1;
  }
  function safeSource(source2, destination) {
    const a = source2.data, b = destination.data;
    if (!source2.count || a.buffer !== b.buffer) return source2;
    const from = a.byteOffset + source2.offset * a.BYTES_PER_ELEMENT;
    const to = b.byteOffset + destination.offset * b.BYTES_PER_ELEMENT;
    if (from === to && a.BYTES_PER_ELEMENT === b.BYTES_PER_ELEMENT && source2.width === destination.width && source2.stride === destination.stride && source2.componentStride === destination.componentStride) return source2;
    const size = span(source2);
    if (from + size * a.BYTES_PER_ELEMENT <= to || to + span(destination) * b.BYTES_PER_ELEMENT <= from) return source2;
    return { ...source2, data: a.slice(source2.offset, source2.offset + size), offset: 0 };
  }
  var init_batch_types = __esm({
    "src/internal/batch-types.ts"() {
      "use strict";
    }
  });

  // src/buffers.ts
  function integer(value, label) {
    if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`\u65E0\u6548\u7684${label}\u3002`);
    return value;
  }
  var NumericBuffer, Vector2Buffer, Vector3Buffer, Vector4Buffer;
  var init_buffers = __esm({
    "src/buffers.ts"() {
      "use strict";
      init_batch_types();
      NumericBuffer = class {
        /**
         * 创建记录视图；传入元素个数时分配新数组，传入类型化数组时直接共享其存储。
         * @param width 每条记录的分量数。
         * @param storage 记录数量（用于分配新数组）或待包装的 Float32Array/Float64Array。
         * @param options 布局、精度、偏移、步长与记录数选项。
         */
        constructor(width, storage, options = {}) {
          this.width = width;
          /** 底层存储数组。 */
          __publicField(this, "data");
          /** 第一条记录在 `data` 中的元素偏移量。 */
          __publicField(this, "offset");
          /** 视图包含的记录数量。 */
          __publicField(this, "count");
          /** 相邻记录起始位置之间的元素步长（SoA 下恒为 1）。 */
          __publicField(this, "stride");
          /** 同一记录相邻分量（或 SoA 下相邻分量平面）之间的元素跨度。 */
          __publicField(this, "componentStride");
          /** 记录布局：`aos` 为交错排列，`soa` 为按分量分平面排列。 */
          __publicField(this, "layout");
          const layout = this.layout = options.layout ?? "aos";
          if (layout !== "aos" && layout !== "soa") throw new TypeError("\u65E0\u6548\u7684\u5E03\u5C40\u3002");
          const soa = layout === "soa";
          const offset = this.offset = integer(options.offset ?? 0, "\u504F\u79FB\u91CF");
          const allocating = typeof storage === "number";
          if (!allocating && !(storage instanceof Float32Array || storage instanceof Float64Array)) {
            throw new TypeError("\u671F\u671B\u8BB0\u5F55\u6570\u3001Float32Array \u6216 Float64Array\u3002");
          }
          const available = allocating ? 0 : storage.length - offset;
          const pitch = integer(options.stride ?? width, "\u6B65\u957F");
          if (!soa && pitch < width) throw new RangeError("\u6B65\u957F\u5C0F\u4E8E\u8BB0\u5F55\u5BBD\u5EA6\u3002");
          if (!allocating && options.count === void 0 && options.stride === void 0 && available % width !== 0) {
            throw new RangeError("\u4E0D\u5B8C\u6574\u7684\u8BB0\u5F55\u3002");
          }
          const inferred = soa ? options.stride ?? available / width : Math.max(0, Math.floor((available - width) / pitch) + 1);
          const count = this.count = integer(allocating ? storage : options.count ?? inferred, "\u8BB0\u5F55\u6570");
          if (allocating && options.count !== void 0 && options.count !== count) throw new RangeError("\u8BB0\u5F55\u6570\u51B2\u7A81\u3002");
          this.stride = soa ? 1 : pitch;
          this.componentStride = soa ? options.stride ?? count : 1;
          if (soa && this.componentStride < count) throw new RangeError("\u5206\u91CF\u5E73\u9762\u91CD\u53E0\u3002");
          const end = integer(offset + span(this), "\u7F13\u51B2\u533A\u957F\u5EA6");
          if (allocating) {
            this.data = new (arrayType(options.precision ?? "float32"))(end);
          } else {
            if (options.precision !== void 0 && !(storage instanceof arrayType(options.precision))) throw new TypeError("\u7CBE\u5EA6\u4E0D\u5339\u914D\u3002");
            if (end > storage.length) throw new RangeError("\u89C6\u56FE\u8D85\u51FA\u5B58\u50A8\u8303\u56F4\u3002");
            this.data = storage;
          }
          Object.freeze(this);
        }
        /**
         * 按记录下标与分量下标计算底层数组中的元素位置。
         * @param index 记录下标，必须在 `[0, count)` 范围内。
         * @param component 分量下标，必须在 `[0, width)` 范围内。
         * @returns 对应元素在 `data` 中的下标。
         */
        address(index, component) {
          if (integer(index, "\u7D22\u5F15") >= this.count || integer(component, "\u5206\u91CF") >= this.width) throw new RangeError("\u7D22\u5F15\u8D8A\u754C\u3002");
          return this.offset + index * this.stride + component * this.componentStride;
        }
        /**
         * 读取指定记录与分量的值。
         * @param index 记录下标，必须在 `[0, count)` 范围内。
         * @param component 分量下标，必须在 `[0, width)` 范围内。
         * @returns 该位置的数值。
         */
        get(index, component) {
          return this.data[this.address(index, component)];
        }
        /**
         * 写入指定记录与分量的值。
         * @param index 记录下标，必须在 `[0, count)` 范围内。
         * @param component 分量下标，必须在 `[0, width)` 范围内。
         * @param value 要写入的数值。
         */
        set(index, component, value) {
          this.data[this.address(index, component)] = value;
        }
      };
      Vector2Buffer = class extends NumericBuffer {
        /**
         * 创建二维向量缓冲区。
         * @param storage 记录数量（用于分配新数组）或待包装的浮点数组。
         * @param options 可选的布局与切片选项。
         */
        constructor(storage, options) {
          super(2, storage, options);
        }
      };
      Vector3Buffer = class extends NumericBuffer {
        /**
         * 创建三维向量缓冲区。
         * @param storage 记录数量（用于分配新数组）或待包装的浮点数组。
         * @param options 可选的布局与切片选项。
         */
        constructor(storage, options) {
          super(3, storage, options);
        }
      };
      Vector4Buffer = class extends NumericBuffer {
        /**
         * 创建四维向量缓冲区。
         * @param storage 记录数量（用于分配新数组）或待包装的浮点数组。
         * @param options 可选的布局与切片选项。
         */
        constructor(storage, options) {
          super(4, storage, options);
        }
      };
    }
  });

  // src/internal/transform.ts
  function transformJS(input, matrix, output) {
    const { data: src, count, width, componentStride: s2, stride: step } = input;
    const { data: dst, componentStride: d, stride: advance } = output;
    const m11 = matrix[0], m12 = matrix[1], m13 = matrix[2], m14 = matrix[3];
    const m21 = matrix[4], m22 = matrix[5], m23 = matrix[6], m24 = matrix[7];
    const m31 = matrix[8], m32 = matrix[9], m33 = matrix[10], m34 = matrix[11];
    const m41 = matrix[12], m42 = matrix[13], m43 = matrix[14], m44 = matrix[15];
    let a = input.offset, b = output.offset;
    if (width === 2) {
      for (let i = 0; i < count; i++, a += step, b += advance) {
        const x2 = src[a], y = src[a + s2];
        dst[b] = x2 * m11 + y * m21 + m41;
        dst[b + d] = x2 * m12 + y * m22 + m42;
      }
    } else if (width === 3) {
      for (let i = 0; i < count; i++, a += step, b += advance) {
        const x2 = src[a], y = src[a + s2], z5 = src[a + 2 * s2];
        dst[b] = x2 * m11 + y * m21 + z5 * m31 + m41;
        dst[b + d] = x2 * m12 + y * m22 + z5 * m32 + m42;
        dst[b + 2 * d] = x2 * m13 + y * m23 + z5 * m33 + m43;
      }
    } else {
      for (let i = 0; i < count; i++, a += step, b += advance) {
        const x2 = src[a], y = src[a + s2], z5 = src[a + 2 * s2], w4 = src[a + 3 * s2];
        dst[b] = x2 * m11 + y * m21 + z5 * m31 + w4 * m41;
        dst[b + d] = x2 * m12 + y * m22 + z5 * m32 + w4 * m42;
        dst[b + 2 * d] = x2 * m13 + y * m23 + z5 * m33 + w4 * m43;
        dst[b + 3 * d] = x2 * m14 + y * m24 + z5 * m34 + w4 * m44;
      }
    }
  }
  var init_transform = __esm({
    "src/internal/transform.ts"() {
      "use strict";
    }
  });

  // src/compute/runtime.ts
  function limit(operation, backend) {
    const group = operation.split(/[.-]/, 1)[0];
    const explicit = config.thresholds?.[operation]?.[backend] ?? config.thresholds?.[group]?.[backend];
    return explicit ?? (backend === "simd" ? config.simdThreshold : config.gpuThreshold) ?? defaults[operation]?.[backend] ?? defaults[group]?.[backend] ?? (backend === "simd" ? 64 : 524288);
  }
  function tuning() {
    return config.autoTune && (!config.backend || config.backend === "auto");
  }
  function bucket(operation, elements) {
    return `${operation}:${Math.floor(Math.log2(Math.max(1, elements)))}`;
  }
  function median(a) {
    const sorted = a.slice().sort((a2, b) => a2 - b);
    return sorted[sorted.length >> 1];
  }
  function prefer(operation, n, backend) {
    if (n < 1) return false;
    if (config.backend === backend) return true;
    const threshold = limit(operation, backend);
    if (!tuning()) return n >= threshold;
    if (n < threshold) return false;
    const times = timings.get(bucket(operation, n));
    if (!times?.js || times.js.length < 3) return false;
    const samples = times[backend];
    if (!samples || samples.length < 3) return true;
    const baseline = backend === "webgpu" && times.simd?.length ? Math.min(median(times.js), median(times.simd)) : median(times.js);
    return median(samples) <= baseline * 0.97;
  }
  function canGPU(operation, elements) {
    return !!gpu && prefer(operation, elements, "webgpu");
  }
  function canSIMD(operation, elements) {
    return !!simd && prefer(operation, elements, "simd");
  }
  function record(operation, backend, elements, ms, bytes = 0, transfer = 0, fallback = false) {
    if (tuning() && elements && !fallback) {
      const key2 = bucket(operation, elements), group = timings.get(key2) ?? {};
      const values = group[backend] ?? (group[backend] = []);
      if (values.length === 9) values.shift();
      values.push(ms / elements);
      timings.set(key2, group);
    }
    if (!profiling) return;
    const key = `${operation}:${backend}`;
    const entry = stats.get(key) ?? {
      operation,
      backend,
      calls: 0,
      elements: 0,
      executionTime: 0,
      transferBytes: 0,
      transferTime: backend === "webgpu" ? null : 0,
      fallbackCount: 0
    };
    if (fallback) entry.fallbackCount++;
    else {
      entry.calls++;
      entry.elements += elements;
      entry.executionTime += ms;
      entry.transferBytes += bytes;
      if (entry.transferTime !== null) entry.transferTime += transfer;
    }
    stats.set(key, entry);
  }
  function measureJS(operation, elements, fn) {
    return measureCPU(operation, "js", elements, fn);
  }
  function measureCPU(operation, backend, elements, fn) {
    if (!profiling && !tuning()) return fn();
    const time = performance.now();
    const value = fn();
    record(operation, backend, elements, performance.now() - time);
    return value;
  }
  function trySIMD(operation, elements, kernel, inputs, outputs, args) {
    if (!simd || !canSIMD(operation, elements)) return false;
    const time = profiling || tuning() ? performance.now() : 0;
    let copied = 0, transfer = 0;
    const ok = simd.invoke(kernel, inputs, outputs, args, profiling ? (n, t) => {
      copied = n;
      transfer = t;
    } : void 0);
    if (profiling || tuning()) record(operation, "simd", elements, performance.now() - time, copied, transfer, !ok);
    return ok;
  }
  async function runGPU(operation, elements, inputs, output, encode) {
    if (!gpu || !canGPU(operation, elements)) return false;
    const context = gpu, generation = epoch, timed = profiling || tuning();
    const time = timed ? performance.now() : 0;
    try {
      await context.run(inputs, output, encode);
      if (timed && generation === epoch) record(
        operation,
        "webgpu",
        elements,
        performance.now() - time,
        inputs.reduce((n, a) => n + a.byteLength, output.byteLength)
      );
      return true;
    } catch (error) {
      if (context === gpu && !(error instanceof RangeError)) throw error;
      if (profiling) record(operation, "webgpu", elements, 0, 0, 0, true);
      return false;
    }
  }
  var stats, profiling, defaults, config, simd, gpu, epoch, timings;
  var init_runtime = __esm({
    "src/compute/runtime.ts"() {
      "use strict";
      stats = /* @__PURE__ */ new Map();
      profiling = false;
      defaults = {
        depthToPointCloud: { simd: 256, webgpu: 131072 },
        projectXRPointCloud: { webgpu: 131072 },
        reprojectXRDepthMap: { webgpu: 131072 },
        "xr.occlusionTest": { webgpu: 65536 },
        "xr.transformUVBatch": { simd: 256, webgpu: 65536 },
        camera: { simd: 256, webgpu: 65536 },
        skinning: { simd: 256, webgpu: 32768 },
        noise: { webgpu: 16384 },
        collision: { simd: 128, webgpu: 65536 },
        culling: { simd: 128, webgpu: 65536 },
        spatial: { simd: 256, webgpu: 131072 },
        color: { simd: 256, webgpu: 131072 },
        packing: { simd: 256, webgpu: 131072 },
        spline: { simd: 128, webgpu: 65536 }
      };
      config = {};
      epoch = 0;
      timings = /* @__PURE__ */ new Map();
    }
  });

  // src/compute/gpu.ts
  function checkStorage(buffer, bytes) {
    if (!(buffer.usage & GPUBufferUsage.STORAGE) || buffer.mapState !== "unmapped") throw new TypeError("\u9700\u8981\u5177\u6709 STORAGE \u7528\u9014\u4E14\u672A\u6620\u5C04\u7684\u7F13\u51B2\u3002");
    if (!Number.isSafeInteger(bytes) || bytes < 0 || buffer.size < bytes) throw new RangeError("\u5B58\u50A8\u7F13\u51B2\u5B57\u8282\u6570\u65E0\u6548\u3002");
    if (buffer.size % 4) throw new RangeError("\u5B58\u50A8\u7ED1\u5B9A\u5927\u5C0F\u5FC5\u987B\u662F 4 \u7684\u500D\u6570\u3002");
  }
  var GPUBufferUsage;
  var init_gpu = __esm({
    "src/compute/gpu.ts"() {
      "use strict";
      GPUBufferUsage = { MAP_READ: 1, MAP_WRITE: 2, COPY_SRC: 4, COPY_DST: 8, UNIFORM: 64, STORAGE: 128 };
    }
  });

  // src/internal/webgpu.ts
  var webgpu_exports = {};
  __export(webgpu_exports, {
    createVectorGPU: () => createVectorGPU,
    recordVector: () => recordVector
  });
  function pairShader(op) {
    const load = (name) => `
        fn load${name}(k: u32, width: u32) -> vec4f {
            var v = vec4f(${name}[k], ${name}[k+1u], 0.0, 0.0);
            if (width >= 3u) { v.z = ${name}[k+2u]; }
            if (width == 4u) { v.w = ${name}[k+3u]; }
            return v;
        }`;
    const body = {
      add: "store(k, loadA(k, p.width) + loadB(k, p.width));",
      dot: "dst[i] = bitcast<u32>(dot(loadA(k, p.width), loadB(k, p.width)));",
      normalize: `
            let v = loadA(k, p.width);
            let a = abs(v);
            let scale = max(max(a.x, a.y), max(a.z, a.w));
            if (scale == 0.0) {
                // WGSL \u7981\u6B62\u4F7F\u7528 NaN \u5E38\u91CF\uFF0C\u76F4\u63A5\u5199\u5165\u9759\u9ED8 NaN \u7684\u4F4D\u6A21\u5F0F\u3002
                for (var j = 0u; j < p.width; j++) { dst[k+j] = 0x7fc00000u; }
            } else {
                // \u5148\u6309\u6700\u5927\u5206\u91CF\u5F52\u4E00\u5316\uFF0C\u907F\u514D\u5927/\u5C0F f32 \u5411\u91CF\u7684\u957F\u5EA6\u5E73\u65B9\u6EA2\u51FA\u6216\u4E0B\u6EA2\u3002
                store(k, normalize(v / scale));
            }`,
      cross: "store(k, vec4f(cross(loadA(k, 3u).xyz, loadB(k, 3u).xyz), 0.0));",
      rotate: `
            let v = loadA(k, 3u).xyz;
            let q = loadB(i * 4u, 4u);
            let t = 2.0 * cross(q.xyz, v);
            store(k, vec4f(v + q.w * t + cross(q.xyz, t), 0.0));`,
      quaternion: `
            let a = loadA(k, 4u);
            let b = loadB(k, 4u);
            store(k, vec4f(a.xyz * b.w + b.xyz * a.w + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)));`,
      matrix: `
            // \u884C\u4E3B\u5E8F A * B\uFF1A\u8F93\u51FA\u7684\u6BCF\u4E00\u884C\u90FD\u662F B \u7684\u8F6C\u7F6E\u4E58\u4EE5 A \u7684\u4E00\u884C\u3002
            let bt = mat4x4f(loadB(k, 4u), loadB(k+4u, 4u), loadB(k+8u, 4u), loadB(k+12u, 4u));
            for (var row = k; row < k+16u; row += 4u) {
                store(row, bt * loadA(row, 4u));
            }`
    };
    return `
        struct Params { matrix: mat4x4f, count: u32, width: u32 }
        @group(0) @binding(${op === "normalize" ? 2 : 3}) var<uniform> p: Params;
        @group(0) @binding(0) var<storage, read_write> dst: array<u32>;
        @group(0) @binding(1) var<storage, read> A: array<f32>;
        ${op === "normalize" ? "" : "@group(0) @binding(2) var<storage, read> B: array<f32>;"}
        ${load("A")}
        ${op === "normalize" ? "" : load("B")}
        fn store(k: u32, v: vec4f) {
            let bits = bitcast<vec4u>(v);
            dst[k] = bits.x;
            dst[k+1u] = bits.y;
            if (p.width >= 3u) { dst[k+2u] = bits.z; }
            if (p.width >= 4u) { dst[k+3u] = bits.w; }
        }
        @compute @workgroup_size(${GROUP_SIZE})
        fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
            let i = id.y * groups.x * ${GROUP_SIZE}u + id.x;
            if (i >= p.count) { return; }
            let k = i * p.width;
            ${body[op]}
        }
    `;
  }
  function transformShader(inPlace) {
    const src = inPlace ? "dst" : "src";
    return `
        struct Params { matrix: mat4x4f, count: u32, width: u32 }
        @group(0) @binding(${inPlace ? 1 : 2}) var<uniform> p: Params;
        @group(0) @binding(0) var<storage, read_write> dst: array<f32>;
        ${inPlace ? "" : "@group(0) @binding(1) var<storage, read> src: array<f32>;"}

        @compute @workgroup_size(${GROUP_SIZE})
        fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
            let i = id.y * groups.x * ${GROUP_SIZE}u + id.x;
            if (i >= p.count) { return; }
            // \u4F7F\u7528\u6807\u91CF\u7D22\u5F15\u4EE5\u4FDD\u6301\u7D27\u5BC6 xyz \u8BB0\u5F55\u7684 12 \u5B57\u8282\u6B65\u957F\u3002
            let k = i * p.width;
            var v = vec4f(${src}[k], ${src}[k+1u], 0.0, 1.0);
            if (p.width >= 3u) { v.z = ${src}[k+2u]; }
            if (p.width == 4u) { v.w = ${src}[k+3u]; }
            // \u884C\u4E3B\u5E8F\u7684 Matrix \u6570\u636E\u5728 WGSL \u5217\u4E3B\u5E8F\u5E03\u5C40\u4E0B\u7B49\u4EF7\u4E8E\u8F6C\u7F6E\u540E\u7684\u77E9\u9635\u3002
            let q = p.matrix * v;
            dst[k] = q.x;
            dst[k+1u] = q.y;
            if (p.width >= 3u) { dst[k+2u] = q.z; }
            if (p.width == 4u) { dst[k+3u] = q.w; }
        }
    `;
  }
  function recordVector(rec, operation, source2, right, out, count, width, matrix) {
    if (!Number.isSafeInteger(count) || count < 0 || ![2, 3, 4, 16].includes(width)) throw new RangeError("\u65E0\u6548\u7684\u5411\u91CF\u6570\u91CF\u6216\u7EF4\u5EA6\u3002");
    if (!count) return;
    const bytes = count * width * 4;
    checkStorage(source2, bytes);
    checkStorage(out, operation === "dot" ? count * 4 : bytes);
    if (right) checkStorage(right, operation === "rotate" ? count * 16 : bytes);
    if (operation !== "transform" && (out === source2 || out === right)) throw new TypeError("\u8F93\u51FA\u7F13\u51B2\u533A\u5FC5\u987B\u72EC\u7ACB\u3002");
    const params = new Float32Array(20);
    if (matrix) params.set(matrix);
    new Uint32Array(params.buffer, 64, 2).set([count, width]);
    const key = "vector." + operation + (out === source2 ? ".inPlace" : "");
    let code = sources.get(key);
    if (!code) {
      code = operation === "transform" ? transformShader(out === source2) : pairShader(operation);
      sources.set(key, code);
    }
    const groups = Math.ceil(count / GROUP_SIZE);
    const x2 = Math.min(groups, rec.device.limits.maxComputeWorkgroupsPerDimension);
    rec.dispatch({
      key,
      code,
      groups: [x2, Math.ceil(groups / x2)],
      params,
      bindings: out === source2 ? [out] : right ? [out, source2, right] : [out, source2]
    });
  }
  function dimension(width) {
    if (width !== 2 && width !== 3 && width !== 4) throw new RangeError("\u9700\u8981 2\u30013 \u6216 4 \u4E2A\u5206\u91CF\u3002");
    return width;
  }
  function createVectorGPU(rec) {
    return {
      /**
       * 记录批量 4×4 矩阵变换。
       * @param source 输入 GPUBuffer。
       * @param matrix 4×4 矩阵或含 16 个分量的数组（如带 `values` 的 Matrix）。
       * @param out 接收结果的输出 GPUBuffer；允许与 `source` 相同以原地写入。
       * @param count 记录数量。
       * @param width 每条记录的分量数，默认 3。
       */
      transform(source2, matrix, out, count, width = 3) {
        const values = "length" in matrix ? matrix : matrix.values;
        if (values.length !== 16) throw new RangeError("\u9700\u8981 4\xD74 \u77E9\u9635\u3002");
        recordVector(rec, "transform", source2, void 0, out, count, dimension(width), values);
      },
      /**
       * 记录批量向量加法 `a + b`。
       * @param a 第一个输入 GPUBuffer。
       * @param b 第二个输入 GPUBuffer。
       * @param out 接收结果的输出 GPUBuffer，须与输入独立。
       * @param count 记录数量。
       * @param width 每条记录的分量数，默认 3。
       */
      add(a, b, out, count, width = 3) {
        recordVector(rec, "add", a, b, out, count, dimension(width));
      },
      /**
       * 记录批量向量点积，每对记录向输出写入一个 f32 标量。
       * @param a 第一个输入 GPUBuffer。
       * @param b 第二个输入 GPUBuffer。
       * @param out 接收标量结果的输出 GPUBuffer，须与输入独立。
       * @param count 记录数量。
       * @param width 每条记录的分量数，默认 3。
       */
      dot(a, b, out, count, width = 3) {
        recordVector(rec, "dot", a, b, out, count, dimension(width));
      },
      /**
       * 记录批量向量归一化；零向量写入 NaN 位模式。
       * @param source 输入 GPUBuffer。
       * @param out 接收结果的输出 GPUBuffer，须与输入独立。
       * @param count 记录数量。
       * @param width 每条记录的分量数，默认 3。
       */
      normalize(source2, out, count, width = 3) {
        recordVector(rec, "normalize", source2, void 0, out, count, dimension(width));
      },
      /**
       * 记录批量三维叉积。
       * @param a 左侧三维向量输入 GPUBuffer。
       * @param b 右侧三维向量输入 GPUBuffer。
       * @param out 接收结果的输出 GPUBuffer，须与输入独立。
       * @param count 记录数量。
       */
      cross(a, b, out, count) {
        recordVector(rec, "cross", a, b, out, count, 3);
      },
      /**
       * 记录用四元数批量旋转三维点。
       * @param points 待旋转的三维点输入 GPUBuffer。
       * @param rotations xyzw 四元数输入 GPUBuffer。
       * @param out 接收结果的输出 GPUBuffer，须与输入独立。
       * @param count 记录数量。
       */
      rotate(points, rotations, out, count) {
        recordVector(rec, "rotate", points, rotations, out, count, 3);
      },
      /**
       * 记录批量行主序 4×4 矩阵乘法。
       * @param a 左侧矩阵输入 GPUBuffer。
       * @param b 右侧矩阵输入 GPUBuffer。
       * @param out 接收结果的输出 GPUBuffer，须与输入独立。
       * @param count 记录数量。
       */
      multiplyMatrices(a, b, out, count) {
        recordVector(rec, "matrix", a, b, out, count, 16);
      },
      /**
       * 记录批量 xyzw 四元数 Hamilton 乘法。
       * @param a 左侧四元数输入 GPUBuffer。
       * @param b 右侧四元数输入 GPUBuffer。
       * @param out 接收结果的输出 GPUBuffer，须与输入独立。
       * @param count 记录数量。
       */
      multiplyQuaternions(a, b, out, count) {
        recordVector(rec, "quaternion", a, b, out, count, 4);
      }
    };
  }
  var GROUP_SIZE, sources;
  var init_webgpu = __esm({
    "src/internal/webgpu.ts"() {
      "use strict";
      init_gpu();
      GROUP_SIZE = 64;
      sources = /* @__PURE__ */ new Map();
    }
  });

  // src/internal/compute-context.ts
  function view(width, value) {
    const BufferType = width === 2 ? Vector2Buffer : width === 3 ? Vector3Buffer : Vector4Buffer;
    if (value instanceof Float32Array || value instanceof Float64Array) return new BufferType(value);
    if (!(value instanceof BufferType)) throw new TypeError("\u5411\u91CF\u7F13\u51B2\u533A\u7EF4\u5EA6\u4E0D\u5339\u914D\u3002");
    if (value.offset + span(value) > value.data.length) throw new RangeError("\u7F13\u51B2\u533A\u5DF2\u5206\u79BB\u6216\u5927\u5C0F\u5DF2\u6539\u53D8\u3002");
    return value;
  }
  function onCPU(src, matrix, dst) {
    const active = simd2;
    if (active && canSIMD("transform", src.count) && (forced === "simd" || src.stride === 1 && dst.stride === 1 && active.owns(src.data) && active.owns(dst.data))) {
      measureCPU("transform", "simd", src.count, () => active.transform(src, matrix, dst));
    } else {
      measureCPU("transform", "js", src.count, () => transformJS(src, matrix, dst));
    }
  }
  function packed32(v2) {
    return v2.data instanceof Float32Array && v2.stride === v2.width && v2.componentStride === 1;
  }
  function packedData(view2) {
    return view2.data.subarray(view2.offset, view2.offset + view2.count * view2.width);
  }
  function transformBatch(width, input, matrix, output, async) {
    const src = view(width, input), dst = view(width, output);
    if (src.count !== dst.count) throw new RangeError("\u5411\u91CF\u6570\u91CF\u5FC5\u987B\u4E00\u81F4\u3002");
    if (src.data.BYTES_PER_ELEMENT !== dst.data.BYTES_PER_ELEMENT) throw new TypeError("\u5411\u91CF\u7CBE\u5EA6\u5FC5\u987B\u4E00\u81F4\u3002");
    const m = matrix.values;
    if (!(m instanceof Float32Array) || m.length !== 16) throw new TypeError("\u671F\u671B Matrix \u7C7B\u578B\u7684\u503C\u3002");
    if (!src.count) return;
    const source2 = safeSource(src, dst);
    if (async && canGPU("transform", src.count) && packed32(src) && packed32(dst)) {
      const snapshot2 = m.slice();
      return Promise.resolve().then(() => (init_webgpu(), webgpu_exports)).then(async ({ recordVector: recordVector2 }) => {
        const ok = await runGPU(
          "transform",
          src.count,
          [packedData(source2)],
          packedData(dst),
          (rec, [input2], out) => recordVector2(rec, "transform", input2, void 0, out, src.count, width, snapshot2)
        );
        if (!ok) onCPU(source2, snapshot2, dst);
      });
    }
    onCPU(source2, m, dst);
  }
  var simd2, forced;
  var init_compute_context = __esm({
    "src/internal/compute-context.ts"() {
      "use strict";
      init_buffers();
      init_batch_types();
      init_transform();
      init_runtime();
      forced = "auto";
    }
  });

  // src/internal/list.ts
  function requireElement(value) {
    if (value == null) throw new TypeError("\u53C2\u4E0E\u51E0\u4F55\u8BA1\u7B97\u7684\u5217\u8868\u5143\u7D20\u4E0D\u80FD\u4E3A\u7A7A\u3002");
    return value;
  }
  function transformRange(source2, sourceIndex, destination, destinationIndex, length, transform, reuse = false) {
    if (!Number.isSafeInteger(length) || length < 0 || !Number.isSafeInteger(sourceIndex) || sourceIndex < 0 || !Number.isSafeInteger(destinationIndex) || destinationIndex < 0 || sourceIndex + length > source2.length || destinationIndex + length > destination.length) {
      throw new RangeError("\u65E0\u6548\u7684\u8F6C\u6362\u8303\u56F4\u3002");
    }
    const read = source2.get, current = destination.get, write = destination.set;
    const reverse = source2 === destination && destinationIndex > sourceIndex && destinationIndex < sourceIndex + length;
    for (let j4 = 0; j4 < length; j4++) {
      const i = reverse ? length - 1 - j4 : j4;
      const slot = destinationIndex + i;
      const value = requireElement(read(sourceIndex + i));
      write(slot, transform(value, reuse ? current(slot) : void 0));
    }
  }
  var init_list2 = __esm({
    "src/internal/list.ts"() {
      "use strict";
    }
  });

  // node_modules/@jyostudio/overload/dist/index.js
  function ce2(e) {
    return { [C]: e };
  }
  function j2(e) {
    if (e === null) return "null";
    if (e === void 0) return "undefined";
    if (typeof e == "string") return e === "*" ? "any" : e === "..." ? "rest" : fe2[e] ?? "unknown";
    if (Array.isArray(e)) return "union";
    if (typeof e == "function") {
      if (e[N2]) return "matcher";
      switch (e) {
        case Number:
          return "number";
        case String:
          return "string";
        case Boolean:
          return "boolean";
        case Symbol:
          return "symbol";
        case BigInt:
          return "bigint";
        case Function:
          return "function";
        case Array:
          return "array";
        case Object:
          return "object";
        default:
          return "class";
      }
    }
    return typeof e == "object" ? C in e ? "arrayof" : typeof e[N2] == "function" ? "matcher" : "unknown" : "unknown";
  }
  function J(e) {
    return typeof e == "object" && e !== null && !Array.isArray(e) && !(C in e) && typeof e[N2] != "function" && Object.prototype.hasOwnProperty.call(e, "params");
  }
  function Q2(e) {
    return typeof e == "object" && e !== null && !Array.isArray(e) && !(C in e) && typeof e[N2] != "function" && e.optional === true && Object.prototype.hasOwnProperty.call(e, "type");
  }
  function B2(e) {
    return e == null ? true : typeof e == "string" ? e === "..." ? false : e === "*" ? true : Object.prototype.hasOwnProperty.call(fe2, e) : typeof e == "function" ? true : Array.isArray(e) ? e.every((t) => B2(t)) : typeof e == "object" ? typeof e[N2] == "function" : false;
  }
  function pe2(e, t) {
    return typeof t != "function" || !(O2 in t) || e == null ? true : G2 in Object(e) && e[G2] === t[O2];
  }
  function Y2(e, t) {
    if (typeof t != "function") return false;
    try {
      return e instanceof t;
    } catch {
      return false;
    }
  }
  function $2(e, t) {
    switch (j2(t)) {
      case "union":
        return t.some((r) => $2(e, r));
      case "number":
        return typeof e == "number";
      case "string":
        return typeof e == "string";
      case "boolean":
        return typeof e == "boolean";
      case "symbol":
        return typeof e == "symbol";
      case "bigint":
        return typeof e == "bigint";
      case "function":
        return typeof e == "function";
      case "array":
        return Array.isArray(e);
      case "null":
        return e === null;
      case "undefined":
        return e === void 0;
      case "arrayof": {
        if (!Array.isArray(e)) return false;
        let r = t[C];
        return e.every((o) => $2(o, r));
      }
      case "class": {
        if (e === null || typeof e != "object" && typeof e != "function") return false;
        let r = t.prototype;
        return r !== void 0 && Object.getPrototypeOf(e) === r && pe2(e, t);
      }
      default:
        return false;
    }
  }
  function q2(e, t) {
    switch (j2(t)) {
      case "union":
        return t.some((r) => q2(e, r));
      case "any":
        return e !== null;
      case "object":
        return e !== void 0;
      case "typeof-object":
        return typeof e == "object";
      case "string":
        return typeof e == "string" || e === null || Y2(e, String);
      case "number":
        return typeof e == "number" || Y2(e, Number);
      case "boolean":
        return typeof e == "boolean" || Y2(e, Boolean);
      case "symbol":
        return typeof e == "symbol" || Y2(e, Symbol);
      case "bigint":
        return typeof e == "bigint" || Y2(e, BigInt);
      case "function":
        return typeof e == "function" || e === null;
      case "array":
        return Array.isArray(e) || e === null;
      case "null":
        return e === null;
      case "undefined":
        return e === void 0;
      case "class":
        return e === null || Y2(e, t) && pe2(e, t);
      case "matcher":
        return !!t[N2](e);
      case "arrayof": {
        if (e === null) return true;
        if (!Array.isArray(e)) return false;
        let r = t[C];
        return e.every((o) => q2(o, r));
      }
      default:
        return false;
    }
  }
  function _(e, t) {
    if (e === t) return true;
    let n = j2(e), r = j2(t);
    if (n === "unknown" || r === "unknown" || n === "rest" || r === "rest") return false;
    if (n === "union") return e.every((o) => _(o, t));
    if (r === "union") return t.some((o) => _(e, o));
    if (n === "arrayof") {
      let o = e[C];
      return r === "arrayof" ? _(o, t[C]) : r === "array" || r === "typeof-object" || r === "object";
    }
    return r === "arrayof" ? n === "null" : r === "object" ? n !== "undefined" && n !== "any" : r === "any" ? Se2.has(n) : r === "typeof-object" ? n === "typeof-object" || n === "array" || n === "class" || n === "null" : n === "null" ? Re2.has(r) : n === "undefined" ? false : n === "class" ? r === "class" ? typeof e != "function" || typeof t != "function" || O2 in t && (!(O2 in e) || e[O2] !== t[O2]) ? false : e.prototype === t.prototype || le2(e, t) : r === "array" ? le2(e, Array) : false : n === "matcher" ? false : n === r;
  }
  function le2(e, t) {
    if (e === t) return true;
    let n = e.prototype, r = t.prototype;
    if (typeof n != "object" || n === null || typeof r != "object" || r === null) return false;
    try {
      return Object.prototype.isPrototypeOf.call(r, n);
    } catch {
      return false;
    }
  }
  function ye2(e, t) {
    return _(e, t) && _(t, e);
  }
  function F2(e, t) {
    return _(e, t) && !_(t, e);
  }
  function X2(e) {
    switch (j2(e)) {
      case "number":
      case "string":
      case "boolean":
      case "symbol":
      case "bigint":
      case "function":
      case "array":
      case "object":
      case "typeof-object":
      case "any":
      case "null":
      case "undefined":
        return typeof e?.["\u21C4"] != "function";
      case "union":
        return e.every((n) => X2(n));
      case "arrayof":
        return X2(e[C]);
      default:
        return false;
    }
  }
  function P2(e) {
    switch (j2(e)) {
      case "union":
        return e.map(P2).join("\u3001");
      case "number":
        return "Number";
      case "string":
        return "String";
      case "boolean":
        return "Boolean";
      case "symbol":
        return "Symbol";
      case "bigint":
        return "BigInt";
      case "function":
        return "Function";
      case "array":
        return "Array";
      case "object":
        return "Object";
      case "typeof-object":
        return "Object";
      case "any":
        return "(\u4EFB\u610F)";
      case "null":
        return "null";
      case "undefined":
        return "undefined";
      case "arrayof":
        return `${P2(e[C])}[]`;
      case "matcher": {
        let n = e?.constructor?.name;
        return n && n !== "Object" ? n : "\u81EA\u5B9A\u4E49\u5339\u914D\u5668";
      }
      case "class":
        return e.name || "(\u533F\u540D\u7C7B)";
      case "rest":
        return "...";
      default:
        return "(\u672A\u77E5)";
    }
  }
  function Z2(e) {
    if (e === null) return "null";
    let t = typeof e;
    if (t !== "object" && t !== "function") return t[0].toUpperCase() + t.slice(1);
    if (t === "function") return "Function";
    let r = e.constructor?.name || "Object";
    r = r.split(" ").pop() || r;
    for (let o of ["##INNER_TYPE##", "@@INNER_TYPE@@"]) {
      let a = e[o];
      a && (r += `<${Z2(a)}>`);
    }
    return r;
  }
  function me2(e, t) {
    let n = [], r = u((o) => {
      if (Array.isArray(o)) {
        o.forEach(r);
        return;
      }
      if (o == null) return;
      let a = o[ae2];
      if (typeof a == "function") try {
        let i = a.call(o, t);
        i && n.push(String(i));
      } catch {
      }
    }, "visit");
    return r(e), n.join(`
`);
  }
  function z2(e) {
    switch (j2(e)) {
      case "union":
        return e.every((n) => z2(n));
      case "arrayof":
        return z2(e[C]);
      case "class": {
        let n = e;
        return !(typeof n["\u21C4"] == "function" || O2 in n || n[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance]);
      }
      default:
        return X2(e);
    }
  }
  function M2(e, t) {
    if (Array.isArray(t)) {
      let n, r;
      for (let o of t) {
        let a = M2(e, o);
        if (a?.kind === 0) return a;
        a && (!n || r === "*" || F2(o, r)) && (n = a, r = o);
      }
      return n;
    }
    if ($2(e, t)) return { value: e, kind: 0 };
    if (q2(e, t)) {
      if (typeof e == "object" && e !== null) try {
        switch (j2(t)) {
          case "number":
            e = Number.prototype.valueOf.call(e);
            break;
          case "string":
            e = String.prototype.valueOf.call(e);
            break;
          case "boolean":
            e = Boolean.prototype.valueOf.call(e);
            break;
          case "bigint":
            e = BigInt.prototype.valueOf.call(e);
            break;
          case "symbol":
            e = Symbol.prototype.valueOf.call(e);
            break;
        }
      } catch {
        return;
      }
      return { value: e, kind: 1 };
    }
  }
  function de2(e, t, n, r, o = false) {
    let a = M2(e, t);
    if (a || o) return a;
    let i = [];
    function s2(f) {
      Array.isArray(f) ? f.forEach(s2) : f != null && typeof f["\u21C4"] == "function" && i.push(f);
    }
    u(s2, "collect"), s2(t);
    let b = i.filter((f) => W2.get(f["\u21C4"])?.(e) !== false);
    if (b.length) return { value: e, kind: 2, execute() {
      let f = r.get(n);
      f || r.set(n, f = /* @__PURE__ */ new Map());
      for (let h of b) {
        if (!f.has(h)) {
          let y = h["\u21C4"](e), p = y === H ? void 0 : M2(y, h);
          f.set(h, p ? p.value : H);
        }
        let c2 = f.get(h);
        if (c2 !== H) return c2;
      }
      return H;
    } };
  }
  function xe2(e) {
    return e === "..." ? "..." : J(e) ? `...${P2(e.params)}` : Q2(e) ? `${P2(e.type)}?` : P2(e);
  }
  function Oe2(e) {
    let t = [], n = false;
    for (let r = 0; r < e.length; r++) {
      let o = e[r];
      if (o === "...") {
        if (r !== e.length - 1) throw new SyntaxError(`${"..."} \u5FC5\u987B\u662F\u6700\u540E\u4E00\u4E2A\u53C2\u6570\u3002`);
        t.push({ kind: "rest", type: null, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: true });
        continue;
      }
      if (J(o)) {
        if (r !== e.length - 1) throw new SyntaxError("\u5269\u4F59\u53C2\u6570 params \u5FC5\u987B\u662F\u6700\u540E\u4E00\u4E2A\u53C2\u6570\u3002");
        let a = o.params;
        if (!B2(a)) throw new TypeError("\u5269\u4F59\u53C2\u6570 params \u7684\u5143\u7D20\u7C7B\u578B\u65E0\u6548\u3002");
        t.push({ kind: "rest", type: a, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: false });
        continue;
      }
      if (Q2(o)) {
        let a = o.type;
        if (!B2(a)) throw new TypeError("\u53EF\u9009\u53C2\u6570\u7684\u7C7B\u578B\u65E0\u6548\u3002");
        t.push({ kind: "normal", type: a, optional: true, hasDefault: Object.prototype.hasOwnProperty.call(o, "default"), defaultValue: o.default, legacyRest: false }), n = true;
        continue;
      }
      if (!B2(o)) throw new TypeError("\u65E0\u6548\u7684\u7C7B\u578B\u63CF\u8FF0\u7B26\u3002");
      if (n) throw new SyntaxError("\u5FC5\u9009\u53C2\u6570\u4E0D\u80FD\u4F4D\u4E8E\u53EF\u9009\u53C2\u6570\u4E4B\u540E\u3002");
      t.push({ kind: "normal", type: o, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: false });
    }
    return t;
  }
  function ee2(e) {
    let t = Oe2(e);
    function n(y) {
      return Array.isArray(y) ? y.map(n) : y;
    }
    u(n, "snapshot");
    for (let y of t) if (y.type = n(y.type), y.hasDefault) {
      let p = M2(y.defaultValue, y.type);
      if (!p) throw new TypeError(`\u9ED8\u8BA4\u503C\u4E0D\u7B26\u5408 ${P2(y.type)}\u3002`);
      y.defaultValue = p.value;
    }
    let r = 0;
    for (; r < t.length && t[r].kind === "normal"; ) r++;
    let o = r < t.length ? t[r] : null, a = o !== null, i = a && o.kind === "rest" && !o.legacyRest, s2 = a && o.kind === "rest" && o.legacyRest, b = i ? o.type : null, f = 0;
    for (let y of t) y.kind === "normal" && !y.optional && f++;
    let h = true;
    for (let y of t) if (!(y.kind === "rest" && y.legacyRest) && !z2(y.type)) {
      h = false;
      break;
    }
    let c2 = e.map(xe2).join(", ");
    return { params: t, fixedCount: r, requiredCount: f, hasRest: a, restTyped: i, restLegacy: s2, restElement: b, cacheable: h, display: c2 };
  }
  function te2(e, t) {
    if (e.length !== t.length) return false;
    for (let n = 0; n < e.length; n++) {
      let r = e[n], o = t[n];
      if (r.kind !== o.kind || r.optional !== o.optional || r.legacyRest !== o.legacyRest) return false;
      if (!r.legacyRest && !ye2(r.type, o.type)) return false;
    }
    return true;
  }
  function ne2(e, t, n, r, o, a = false) {
    let i = n.length;
    if (i < e.requiredCount || !e.hasRest && i > e.fixedCount) return null;
    let s2 = { sigIndex: t, finalArgs: [], pending: [], effectiveTypes: [], conversionKinds: [], form: e.hasRest ? "expanded" : "normal", omittedOptional: Math.max(0, e.fixedCount - i), restElementCount: Math.max(0, i - e.fixedCount), restElementType: e.restLegacy ? "*" : e.restElement }, b = r.length, f = u((c2, y) => {
      let p = de2(n[c2], y, c2, o, a);
      if (!p) {
        r.push({ index: c2, expected: y });
        return;
      }
      s2.finalArgs[c2] = p.value, s2.effectiveTypes.push(y), s2.conversionKinds.push(p.kind), p.execute && s2.pending.push({ index: c2, expected: y, execute: p.execute });
    }, "accept");
    for (let c2 = 0; c2 < e.fixedCount; c2++) c2 < i ? f(c2, e.params[c2].type) : s2.finalArgs.push(e.params[c2].defaultValue);
    if (r.length !== b) return null;
    let h = n[e.fixedCount];
    if (e.restTyped && i === e.fixedCount + 1 && Array.isArray(h)) {
      let c2 = [], y = true;
      for (let p = 0; p < h.length; p++) {
        let l2 = M2(h[p], e.restElement);
        if (!l2) break;
        c2.push(l2.value), l2.kind !== 0 && (y = false);
      }
      if (c2.length === h.length) return s2.form = "normal", s2.finalArgs = s2.finalArgs.concat(c2), s2.effectiveTypes.push(ce2(e.restElement)), s2.conversionKinds.push(y ? 0 : 1), s2.restElementCount = c2.length, s2;
    }
    for (let c2 = e.fixedCount; c2 < i; c2++) e.restLegacy ? (s2.finalArgs.push(n[c2]), s2.effectiveTypes.push("*"), s2.conversionKinds.push(1)) : f(c2, e.restElement);
    return r.length === b ? s2 : null;
  }
  function Ne2(e, t, n, r) {
    if (e === t) return 0;
    if (e === "*") return -1;
    if (t === "*") return 1;
    let o = n === 0, a = r === 0;
    if (o && !a) return 1;
    if (a && !o) return -1;
    let i = _(e, t), s2 = _(t, e);
    return i && !s2 ? 1 : s2 && !i ? -1 : n !== r ? n < r ? 1 : -1 : 0;
  }
  function De2(e, t) {
    let n = e.effectiveTypes.length, r = false, o = false, a = false, i = false;
    for (let f = 0; f < n; f++) {
      let h = e.effectiveTypes[f], c2 = t.effectiveTypes[f];
      F2(h, c2) ? (a = true, o = true) : F2(c2, h) && (i = true, r = true);
    }
    if (n === 0 && e.restElementType && t.restElementType) {
      if (F2(e.restElementType, t.restElementType)) return 1;
      if (F2(t.restElementType, e.restElementType)) return -1;
    }
    let s2 = !r && a, b = !o && i;
    return s2 ? 1 : b ? -1 : 0;
  }
  function Ae2(e, t, n) {
    let r = n.length, o = false, a = false;
    for (let s2 = 0; s2 < r; s2++) {
      let b = Ne2(e.effectiveTypes[s2], t.effectiveTypes[s2], e.conversionKinds[s2], t.conversionKinds[s2]);
      if (b > 0 ? o = true : b < 0 && (a = true), o && a) return 0;
    }
    if (o && !a) return 1;
    if (a && !o) return -1;
    if (e.form !== t.form) return e.form === "normal" ? 1 : -1;
    if (e.form === "expanded" && t.form === "expanded" && e.restElementCount !== t.restElementCount) return e.restElementCount < t.restElementCount ? 1 : -1;
    let i = De2(e, t);
    return i !== 0 ? i : e.omittedOptional === 0 && t.omittedOptional > 0 ? 1 : t.omittedOptional === 0 && e.omittedOptional > 0 ? -1 : 0;
  }
  function he2(e, t) {
    if (e.length === 0) return null;
    if (e.length === 1) return e[0];
    for (let n = 0; n < e.length; n++) {
      let r = true;
      for (let o = 0; o < e.length; o++) if (n !== o && Ae2(e[n], e[o], t) <= 0) {
        r = false;
        break;
      }
      if (r) return e[n];
    }
    return null;
  }
  function be2(e, t, n) {
    if (!e.some((o) => t.length >= o.requiredCount && (o.hasRest || t.length <= o.fixedCount))) throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u4E0D\u5B58\u5728 ${t.length} \u4E2A\u53C2\u6570\u7684\u91CD\u8F7D\u3002`);
    let r = n.map(({ index: o, expected: a }) => {
      let i = t[o], s2 = me2(a, i);
      return `\u53C2\u6570${o + 1}\uFF1A\u9884\u671F ${P2(a)} \u4F46\u5F97\u5230 ${Z2(i)}\u3002` + (s2 ? `
\u9644\u52A0\u4FE1\u606F\uFF1A
${s2}` : "");
    });
    throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u8C03\u7528\u9519\u8BEF
${r.join(`
`) || "\u6CA1\u6709\u4E0E\u53C2\u6570\u5339\u914D\u7684\u91CD\u8F7D\u3002"}`);
  }
  function ke2(e, t) {
    let n = t.map((r, o) => `\u5019\u9009 ${o + 1}\uFF1A(${e[r.sigIndex].display})`).join(`
`);
    throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u7684\u8C03\u7528\u5B58\u5728\u6B67\u4E49\uFF0C\u65E0\u6CD5\u786E\u5B9A\u6700\u4F73\u91CD\u8F7D\uFF1A
${n}`);
  }
  function Ce(e) {
    if (e === null) return "null";
    let t = typeof e;
    return t === "function" ? null : t !== "object" ? t : Array.isArray(e) || e instanceof Number || e instanceof String || e instanceof Boolean || e instanceof BigInt || e instanceof Symbol ? null : Object.getPrototypeOf(e) ?? re2;
  }
  function w2(e, t) {
    return typeof t == "string" ? e === null ? t === "null" : typeof e === t : e !== null && typeof e == "object" && !Array.isArray(e) && (Object.getPrototypeOf(e) ?? re2) === t;
  }
  function ge2(e, t) {
    if (e.length !== t.length) return false;
    switch (t.length) {
      case 0:
        return true;
      case 1:
        return w2(t[0], e[0]);
      case 2:
        return w2(t[0], e[0]) && w2(t[1], e[1]);
      case 3:
        return w2(t[0], e[0]) && w2(t[1], e[1]) && w2(t[2], e[2]);
      case 4:
        return w2(t[0], e[0]) && w2(t[1], e[1]) && w2(t[2], e[2]) && w2(t[3], e[3]);
      default:
        return false;
    }
  }
  function oe2(e, t, n) {
    switch (n.length) {
      case 0:
        return e.call(t);
      case 1:
        return e.call(t, n[0]);
      case 2:
        return e.call(t, n[0], n[1]);
      case 3:
        return e.call(t, n[0], n[1], n[2]);
      case 4:
        return e.call(t, n[0], n[1], n[2], n[3]);
      default:
        return Reflect.apply(e, t, n);
    }
  }
  function we2(e) {
    if (e.length > 16) return null;
    let t = 1;
    for (let n = 0; n < e.length; n++) {
      let r = e[n];
      if (t *= 8, r !== null) switch (typeof r) {
        case "number":
          t += 1;
          break;
        case "string":
          t += 2;
          break;
        case "boolean":
          t += 3;
          break;
        case "undefined":
          t += 4;
          break;
        case "bigint":
          t += 5;
          break;
        case "symbol":
          t += 6;
          break;
        default:
          return null;
      }
    }
    return t;
  }
  function je2(e) {
    let t = j2(e);
    switch (t) {
      case "number":
      case "string":
      case "boolean":
      case "symbol":
      case "bigint":
      case "null":
      case "undefined":
        return t;
      case "class":
        return e.prototype ?? null;
      default:
        return null;
    }
  }
  function _e3() {
    throw new TypeError("\u91CD\u8F7D\u5DF2\u9500\u6BC1\u3002");
  }
  function ie2(e = [], t = [], n) {
    let r, o, a = new U2();
    for (let l2 of e) a.register(l2);
    let i;
    function s2() {
      return a ?? _e3();
    }
    u(s2, "live");
    function b(l2, d) {
      s2();
      let m = [], E = [], R3 = /* @__PURE__ */ new Map(), T3 = i?.get(d.length), g = i ? T3?.length ?? 0 : e.length;
      for (let x2 = 0; x2 < g; x2++) {
        let D4 = T3 ? T3[x2] : x2, L = ne2(e[D4], D4, d, E, R3);
        L && m.push(L);
      }
      let k = null;
      for (; m.length; ) {
        if (k = he2(m, d), !k) {
          let x2 = m.find((D4) => D4.pending.length);
          x2 || ke2(e, m), S3(x2) || m.splice(m.indexOf(x2), 1);
          continue;
        }
        if (S3(k)) break;
        m.splice(m.indexOf(k), 1), k = null;
      }
      function S3(x2) {
        for (let D4 of x2.pending) {
          let L = D4.execute();
          if (L === H) return E.push(D4), false;
          x2.finalArgs[D4.index] = L;
        }
        return x2.pending.length = 0, true;
      }
      if (u(S3, "materialize"), !k) {
        if (n) return oe2(n, l2, d);
        be2(e, d, E);
      }
      let se3 = s2(), K3 = t[k.sigIndex], V3 = e[k.sigIndex];
      if (k.conversionKinds.includes(2)) return Reflect.apply(K3, l2, k.finalArgs);
      if (!k.omittedOptional) (!V3.restTyped || k.form === "expanded") && se3.remember(d, K3);
      else if (V3.cacheable) {
        let x2 = V3.params.slice(d.length, V3.fixedCount).map((D4) => D4.defaultValue);
        se3.remember(d, function(...D4) {
          return Reflect.apply(K3, this, D4.concat(x2));
        });
      }
      return Reflect.apply(K3, l2, k.finalArgs);
    }
    u(b, "resolve");
    function f() {
      let l2 = s2().lookup(arguments);
      return l2 ? oe2(l2, this, arguments) : b(this, arguments);
    }
    u(f, "overloaded");
    function h() {
      if (s2(), r) throw new TypeError("\u91CD\u8F7D\u5DF2\u7F16\u8BD1\uFF0C\u4E0D\u80FD\u7EE7\u7EED\u6CE8\u518C\u7B7E\u540D\u6216\u515C\u5E95\u51FD\u6570\u3002");
    }
    u(h, "mutable");
    let c2 = f;
    function y(l2) {
      return s2(), !!n || e.some((d, m) => !!ne2(d, m, [l2], [], /* @__PURE__ */ new Map(), true));
    }
    u(y, "accepts"), W2.set(c2, y), c2.add = (l2, d) => {
      if (h(), !Array.isArray(l2)) throw new TypeError("\u53C2\u6570\u7C7B\u578B\u5217\u8868 types \u5FC5\u987B\u662F\u6570\u7EC4\u3002");
      if (typeof d != "function") throw new TypeError("\u5B9E\u73B0\u53C2\u6570 fn \u5FC5\u987B\u662F\u51FD\u6570\u3002");
      let m = ee2(l2);
      if (e.some((E) => te2(E.params, m.params))) throw new Error("\u5DF2\u5B58\u5728\u6B64\u7B7E\u540D\u7684\u91CD\u8F7D\u3002");
      return s2().register(m), e.push(m), t.push(d), c2;
    }, c2.any = (l2) => {
      if (h(), n) throw new Error("\u515C\u5E95\u65B9\u6CD5 any \u51FD\u6570\u5DF2\u5B58\u5728\u3002");
      if (typeof l2 != "function") throw new TypeError("\u5B9E\u73B0\u53C2\u6570 fn \u5FC5\u987B\u662F\u51FD\u6570\u3002");
      return n = l2, c2;
    }, c2.get = (...l2) => {
      s2();
      let d = ee2(l2), m = e.findIndex((E) => te2(E.params, d.params));
      if (m === -1) throw new RangeError(`\u672A\u6CE8\u518C\u7B7E\u540D (${d.display})\u3002`);
      return t[m];
    }, c2.clone = () => (s2(), ie2(e.slice(), t.slice(), n)), c2.destroy = () => {
      a && (a.dispose(), a = void 0, r = void 0, i = void 0, n = void 0, e.length = 0, t.length = 0, o && (o.length = 0), o = void 0);
    };
    function p() {
      let l2 = e.map((d) => {
        let m = i?.get(d.fixedCount);
        if (!m || !d.cacheable) return;
        let E = /* @__PURE__ */ new Set(), R3 = [];
        for (let T3 of m) {
          let g = e[T3];
          if (!g.cacheable || g.hasRest || g.requiredCount !== d.fixedCount) return;
          for (let k = 0; k < g.fixedCount; k++) {
            let S3 = g.params[k].type;
            if (typeof S3 != "function") return;
            if (!E.has(S3) && (E.add(S3), S3 !== Number && S3 !== String && S3 !== Boolean && S3 !== BigInt && S3 !== Symbol)) {
              if (m.length > 1) return;
              R3.push([T3, k]);
            }
          }
        }
        return R3;
      });
      return (d, m) => {
        let E = e[d], R3 = l2[d];
        if (!(!r || !E || !R3 || E.fixedCount !== m.length - 2)) {
          for (let T3 = 0; T3 < R3.length; T3++) {
            let [g, k] = R3[T3], S3 = e[g].params[k].type;
            if ("\u21C4" in S3 || N2 in S3 || O2 in S3 || S3[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance]) return;
          }
          for (let T3 = 0; T3 < E.fixedCount; T3++) {
            let g = m[T3 + 2], k = E.params[T3].type;
            if (k === Number ? typeof g != "number" : k === String ? typeof g != "string" : k === Boolean ? typeof g != "boolean" : k === BigInt ? typeof g != "bigint" : k === Symbol ? typeof g != "symbol" : typeof k != "function" || g === null || typeof g != "object" || Object.getPrototypeOf(g) !== k.prototype) return;
          }
          return t[d];
        }
      };
    }
    return u(p, "makeReader"), c2.compile = (l2, d) => {
      let m = s2();
      if (r) return r;
      e.every((R3) => !R3.hasRest && R3.fixedCount === R3.requiredCount) && (i = /* @__PURE__ */ new Map(), e.forEach((R3, T3) => {
        let g = i.get(R3.fixedCount);
        g ? g.push(T3) : i.set(R3.fixedCount, [T3]);
      }));
      let E = m.specialize(e, t, b);
      return r = E ? Object.assign(E, c2) : c2, W2.set(r, y), Object.freeze(c2), Object.freeze(r), l2 === ue2 && typeof d == "function" && (i && e.every((T3) => T3.cacheable && T3.params.every((g) => g.type === Number || g.type === String || g.type === Boolean || g.type === BigInt || g.type === Symbol)) && (o = t.slice()), d(r, p(), o)), r;
    }, c2;
  }
  function Ie2(...e) {
    if (e.length === 0) return ie2();
    if (e.length === 2) {
      let t = ie2();
      return t.add(e[0], e[1]), t;
    }
    throw new TypeError("\u521B\u5EFA\u91CD\u8F7D\u65F6\u8BF7\u7559\u7A7A\uFF0C\u6216\u540C\u65F6\u4F20\u5165\u53C2\u6570\u7C7B\u578B\u5217\u8868\u548C\u5B9E\u73B0\u51FD\u6570\uFF08types, fn\uFF09\u3002");
  }
  var Ee2, u, O2, G2, ae2, N2, ue2, C, fe2, Re2, Se2, W2, H, re2, _a3, U2, Pe2, Te2, St;
  var init_dist = __esm({
    "node_modules/@jyostudio/overload/dist/index.js"() {
      Ee2 = Object.defineProperty;
      u = (e, t) => Ee2(e, "name", { value: t, configurable: true });
      O2 = "##INNER_TYPE##";
      G2 = "@@INNER_TYPE@@";
      ae2 = "##INNER_THROW_FN##";
      N2 = "##INNER_TYPE_FN##";
      ue2 = "@jyostudio/overload:aot:1";
      C = /* @__PURE__ */ Symbol("overload.arrayElement");
      u(ce2, "arrayOf");
      fe2 = { number: "number", string: "string", boolean: "boolean", symbol: "symbol", bigint: "bigint", function: "function", object: "typeof-object", undefined: "undefined" };
      u(j2, "kindOf");
      u(J, "isRestDescriptor");
      u(Q2, "isOptionalDescriptor");
      u(B2, "isValidTypeDescriptor");
      Re2 = /* @__PURE__ */ new Set(["string", "function", "array", "object", "typeof-object", "class", "arrayof"]);
      Se2 = /* @__PURE__ */ new Set(["number", "boolean", "symbol", "bigint", "undefined", "any"]);
      u(pe2, "elementMatches");
      u(Y2, "safeInstanceof");
      u($2, "isExactMatch");
      u(q2, "canConvertBuiltin");
      u(_, "descriptorSubtype");
      u(le2, "isSubclass");
      u(ye2, "descriptorEquivalent");
      u(F2, "typeMoreSpecific");
      u(X2, "isPureDescriptor");
      u(P2, "typeName");
      u(Z2, "valueTypeName");
      u(me2, "collectExtraInfo");
      u(z2, "isCacheableDescriptor");
      W2 = /* @__PURE__ */ new WeakMap();
      H = /* @__PURE__ */ Symbol.for("@jyostudio/overload:no-conversion");
      u(M2, "builtin");
      u(de2, "plan");
      u(xe2, "formatParamSpec");
      u(Oe2, "normalizeParamSpecs");
      u(ee2, "buildSignature");
      u(te2, "paramsEquivalent");
      u(ne2, "applySignature");
      u(Ne2, "compareConversions");
      u(De2, "compareSpecificity");
      u(Ae2, "compareCandidates");
      u(he2, "selectBestCandidate");
      u(be2, "throwResolutionError");
      u(ke2, "throwAmbiguityError");
      re2 = /* @__PURE__ */ Symbol("null prototype");
      u(Ce, "shape");
      u(w2, "matches");
      u(ge2, "hit");
      u(oe2, "invoke");
      u(we2, "primitiveKey");
      u(je2, "exactShape");
      U2 = (_a3 = class {
        constructor() {
          __publicField(this, "first");
          __publicField(this, "others", []);
          __publicField(this, "fallback", /* @__PURE__ */ new Map());
          __publicField(this, "watched", []);
          __publicField(this, "prototypes", []);
          __publicField(this, "enabled", true);
          __publicField(this, "release");
        }
        dispose() {
          this.enabled = false, this.first = void 0, this.others.length = this.watched.length = this.prototypes.length = 0, this.fallback.clear(), this.release?.(), this.release = void 0;
        }
        watch(t) {
          if (Array.isArray(t)) for (let n of t) this.watch(n);
          else typeof t == "function" && !this.watched.includes(t) && (this.watched.push(t), this.prototypes.push(t.prototype));
        }
        register(t) {
          if (this.first = void 0, this.others.length = 0, this.fallback.clear(), this.enabled && (this.enabled = t.cacheable), this.enabled) for (let n of t.params) this.watch(n.type);
        }
        stable() {
          if (!this.enabled) return false;
          for (let t = 0; t < this.watched.length; t++) {
            let n = this.watched[t];
            if (O2 in n || typeof n["\u21C4"] == "function" || n[N2] || n[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance] || n.prototype !== this.prototypes[t]) return this.enabled = false, false;
          }
          return true;
        }
        lookup(t) {
          if (this.stable()) {
            if (this.first && ge2(this.first.types, t)) return this.first.fn;
            for (let n = 0; n < this.others.length; n++) {
              let r = this.others[n];
              if (ge2(r.types, t)) return this.others[n] = this.first, this.first = r, r.fn;
            }
            if (this.fallback.size) {
              let n = we2(t);
              if (n !== null) return this.fallback.get(n);
            }
          }
        }
        insert(t) {
          this.first && this.others.push(this.first), this.first = t;
        }
        remember(t, n) {
          if (!this.enabled) return;
          if (t.length <= 4 && this.others.length < 3) {
            let o = [];
            for (let a = 0; a < t.length; a++) {
              let i = Ce(t[a]);
              if (i === null) return;
              o.push(i);
            }
            this.insert({ types: o, fn: n });
            return;
          }
          let r = we2(t);
          r !== null && (this.fallback.size === 8 && this.fallback.delete(this.fallback.keys().next().value), this.fallback.set(r, n));
        }
        specialize(t, n, r) {
          if (!this.stable() || !t.length || t.length > 4) return;
          let o = [];
          for (let [a, i] of t.entries()) {
            if (i.hasRest || i.requiredCount !== i.fixedCount || i.fixedCount > 4) return;
            let s2 = [];
            for (let b of i.params) {
              let f = je2(b.type);
              if (f === null || typeof f != "string" && typeof f != "object") return;
              s2.push(f);
            }
            if (o.some((b) => b.types.length === s2.length && b.types.every((f, h) => f === s2[h]))) return;
            o.push({ types: s2, fn: n[a] });
          }
          this.first = void 0, this.others.length = 0, this.fallback.clear();
          for (let a of o) this.insert(a);
          if (o.length > 1) {
            if (!o.every((i) => i.types.length === 1 || i.types.length === 2)) return;
            let a = this;
            return this.release = () => {
              o.length = 0;
            }, function(i, s2) {
              let b = arguments.length;
              if (a.stable()) for (let f = 0; f < o.length; f++) {
                let h = o[f];
                if (!(b !== h.types.length || !w2(i, h.types[0]))) {
                  if (b === 1) return h.fn.call(this, i);
                  if (w2(s2, h.types[1])) return h.fn.call(this, i, s2);
                }
              }
              return r(this, arguments);
            };
          }
          return this.template(o[0], t[0], r);
        }
        template(t, n, r) {
          let { types: o } = t, a = n.params;
          if (o.length === 2 && typeof o[0] == "object" && o[0] === o[1] && a[0].type === a[1].type) {
            if (typeof a[0].type != "function") return;
            let p = { ctor: a[0].type, fn: t.fn };
            return this.release = () => {
              p.ctor = p.fn = void 0;
            }, function(l2, d) {
              let { ctor: m, fn: E } = p;
              return m && arguments.length === 2 && !(N2 in m) && !(O2 in m) && m[Symbol.hasInstance] === Function.prototype[Symbol.hasInstance] && l2 instanceof m && d instanceof m ? E.call(this, l2, d) : r(this, arguments);
            };
          }
          let i = t.fn, [s2, b, f, h] = o;
          this.release = () => {
            i = void 0, s2 = b = f = h = re2;
          };
          let c2 = o.some((p) => typeof p == "object"), y = this;
          switch (o.length) {
            case 0:
              return function() {
                return i && arguments.length === 0 ? i.call(this) : r(this, arguments);
              };
            case 1:
              return function(p) {
                return i && arguments.length === 1 && (!c2 || y.stable()) && w2(p, s2) ? i.call(this, p) : r(this, arguments);
              };
            case 2:
              return s2 === "number" && b === "number" ? function(p, l2) {
                return i && arguments.length === 2 && typeof p == "number" && typeof l2 == "number" ? i.call(this, p, l2) : r(this, arguments);
              } : function(p, l2) {
                return i && arguments.length === 2 && (!c2 || y.stable()) && w2(p, s2) && w2(l2, b) ? i.call(this, p, l2) : r(this, arguments);
              };
            case 3:
              return function(p, l2, d) {
                return i && arguments.length === 3 && (!c2 || y.stable()) && w2(p, s2) && w2(l2, b) && w2(d, f) ? i.call(this, p, l2, d) : r(this, arguments);
              };
            case 4:
              return function(p, l2, d, m) {
                return i && arguments.length === 4 && (!c2 || y.stable()) && w2(p, s2) && w2(l2, b) && w2(d, f) && w2(m, h) ? i.call(this, p, l2, d, m) : r(this, arguments);
              };
          }
        }
      }, u(_a3, "DispatchCache"), _a3);
      u(_e3, "destroyed");
      u(ie2, "createOverload");
      u(Ie2, "overloadFactory");
      Pe2 = Ie2;
      Te2 = Pe2;
      St = Te2;
    }
  });

  // node_modules/@jyostudio/overload/dist/decorator.js
  function ce3(e) {
    return { [A]: e };
  }
  function C2(e) {
    if (e === null) return "null";
    if (e === void 0) return "undefined";
    if (typeof e == "string") return e === "*" ? "any" : e === "..." ? "rest" : fe3[e] ?? "unknown";
    if (Array.isArray(e)) return "union";
    if (typeof e == "function") {
      if (e[D2]) return "matcher";
      switch (e) {
        case Number:
          return "number";
        case String:
          return "string";
        case Boolean:
          return "boolean";
        case Symbol:
          return "symbol";
        case BigInt:
          return "bigint";
        case Function:
          return "function";
        case Array:
          return "array";
        case Object:
          return "object";
        default:
          return "class";
      }
    }
    return typeof e == "object" ? A in e ? "arrayof" : typeof e[D2] == "function" ? "matcher" : "unknown" : "unknown";
  }
  function J2(e) {
    return typeof e == "object" && e !== null && !Array.isArray(e) && !(A in e) && typeof e[D2] != "function" && Object.prototype.hasOwnProperty.call(e, "params");
  }
  function Q3(e) {
    return typeof e == "object" && e !== null && !Array.isArray(e) && !(A in e) && typeof e[D2] != "function" && e.optional === true && Object.prototype.hasOwnProperty.call(e, "type");
  }
  function B3(e) {
    return e == null ? true : typeof e == "string" ? e === "..." ? false : e === "*" ? true : Object.prototype.hasOwnProperty.call(fe3, e) : typeof e == "function" ? true : Array.isArray(e) ? e.every((n) => B3(n)) : typeof e == "object" ? typeof e[D2] == "function" : false;
  }
  function pe3(e, n) {
    return typeof n != "function" || !(O3 in n) || e == null ? true : G3 in Object(e) && e[G3] === n[O3];
  }
  function M3(e, n) {
    if (typeof n != "function") return false;
    try {
      return e instanceof n;
    } catch {
      return false;
    }
  }
  function $3(e, n) {
    switch (C2(n)) {
      case "union":
        return n.some((r) => $3(e, r));
      case "number":
        return typeof e == "number";
      case "string":
        return typeof e == "string";
      case "boolean":
        return typeof e == "boolean";
      case "symbol":
        return typeof e == "symbol";
      case "bigint":
        return typeof e == "bigint";
      case "function":
        return typeof e == "function";
      case "array":
        return Array.isArray(e);
      case "null":
        return e === null;
      case "undefined":
        return e === void 0;
      case "arrayof": {
        if (!Array.isArray(e)) return false;
        let r = n[A];
        return e.every((o) => $3(o, r));
      }
      case "class": {
        if (e === null || typeof e != "object" && typeof e != "function") return false;
        let r = n.prototype;
        return r !== void 0 && Object.getPrototypeOf(e) === r && pe3(e, n);
      }
      default:
        return false;
    }
  }
  function q3(e, n) {
    switch (C2(n)) {
      case "union":
        return n.some((r) => q3(e, r));
      case "any":
        return e !== null;
      case "object":
        return e !== void 0;
      case "typeof-object":
        return typeof e == "object";
      case "string":
        return typeof e == "string" || e === null || M3(e, String);
      case "number":
        return typeof e == "number" || M3(e, Number);
      case "boolean":
        return typeof e == "boolean" || M3(e, Boolean);
      case "symbol":
        return typeof e == "symbol" || M3(e, Symbol);
      case "bigint":
        return typeof e == "bigint" || M3(e, BigInt);
      case "function":
        return typeof e == "function" || e === null;
      case "array":
        return Array.isArray(e) || e === null;
      case "null":
        return e === null;
      case "undefined":
        return e === void 0;
      case "class":
        return e === null || M3(e, n) && pe3(e, n);
      case "matcher":
        return !!n[D2](e);
      case "arrayof": {
        if (e === null) return true;
        if (!Array.isArray(e)) return false;
        let r = n[A];
        return e.every((o) => q3(o, r));
      }
      default:
        return false;
    }
  }
  function j3(e, n) {
    if (e === n) return true;
    let t = C2(e), r = C2(n);
    if (t === "unknown" || r === "unknown" || t === "rest" || r === "rest") return false;
    if (t === "union") return e.every((o) => j3(o, n));
    if (r === "union") return n.some((o) => j3(e, o));
    if (t === "arrayof") {
      let o = e[A];
      return r === "arrayof" ? j3(o, n[A]) : r === "array" || r === "typeof-object" || r === "object";
    }
    return r === "arrayof" ? t === "null" : r === "object" ? t !== "undefined" && t !== "any" : r === "any" ? Oe3.has(t) : r === "typeof-object" ? t === "typeof-object" || t === "array" || t === "class" || t === "null" : t === "null" ? xe3.has(r) : t === "undefined" ? false : t === "class" ? r === "class" ? typeof e != "function" || typeof n != "function" || O3 in n && (!(O3 in e) || e[O3] !== n[O3]) ? false : e.prototype === n.prototype || le3(e, n) : r === "array" ? le3(e, Array) : false : t === "matcher" ? false : t === r;
  }
  function le3(e, n) {
    if (e === n) return true;
    let t = e.prototype, r = n.prototype;
    if (typeof t != "object" || t === null || typeof r != "object" || r === null) return false;
    try {
      return Object.prototype.isPrototypeOf.call(r, t);
    } catch {
      return false;
    }
  }
  function ye3(e, n) {
    return j3(e, n) && j3(n, e);
  }
  function v(e, n) {
    return j3(e, n) && !j3(n, e);
  }
  function X3(e) {
    switch (C2(e)) {
      case "number":
      case "string":
      case "boolean":
      case "symbol":
      case "bigint":
      case "function":
      case "array":
      case "object":
      case "typeof-object":
      case "any":
      case "null":
      case "undefined":
        return typeof e?.["\u21C4"] != "function";
      case "union":
        return e.every((t) => X3(t));
      case "arrayof":
        return X3(e[A]);
      default:
        return false;
    }
  }
  function I2(e) {
    switch (C2(e)) {
      case "union":
        return e.map(I2).join("\u3001");
      case "number":
        return "Number";
      case "string":
        return "String";
      case "boolean":
        return "Boolean";
      case "symbol":
        return "Symbol";
      case "bigint":
        return "BigInt";
      case "function":
        return "Function";
      case "array":
        return "Array";
      case "object":
        return "Object";
      case "typeof-object":
        return "Object";
      case "any":
        return "(\u4EFB\u610F)";
      case "null":
        return "null";
      case "undefined":
        return "undefined";
      case "arrayof":
        return `${I2(e[A])}[]`;
      case "matcher": {
        let t = e?.constructor?.name;
        return t && t !== "Object" ? t : "\u81EA\u5B9A\u4E49\u5339\u914D\u5668";
      }
      case "class":
        return e.name || "(\u533F\u540D\u7C7B)";
      case "rest":
        return "...";
      default:
        return "(\u672A\u77E5)";
    }
  }
  function Z3(e) {
    if (e === null) return "null";
    let n = typeof e;
    if (n !== "object" && n !== "function") return n[0].toUpperCase() + n.slice(1);
    if (n === "function") return "Function";
    let r = e.constructor?.name || "Object";
    r = r.split(" ").pop() || r;
    for (let o of ["##INNER_TYPE##", "@@INNER_TYPE@@"]) {
      let u2 = e[o];
      u2 && (r += `<${Z3(u2)}>`);
    }
    return r;
  }
  function me3(e, n) {
    let t = [], r = s((o) => {
      if (Array.isArray(o)) {
        o.forEach(r);
        return;
      }
      if (o == null) return;
      let u2 = o[ae3];
      if (typeof u2 == "function") try {
        let i = u2.call(o, n);
        i && t.push(String(i));
      } catch {
      }
    }, "visit");
    return r(e), t.join(`
`);
  }
  function z3(e) {
    switch (C2(e)) {
      case "union":
        return e.every((t) => z3(t));
      case "arrayof":
        return z3(e[A]);
      case "class": {
        let t = e;
        return !(typeof t["\u21C4"] == "function" || O3 in t || t[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance]);
      }
      default:
        return X3(e);
    }
  }
  function F3(e, n) {
    if (Array.isArray(n)) {
      let t, r;
      for (let o of n) {
        let u2 = F3(e, o);
        if (u2?.kind === 0) return u2;
        u2 && (!t || r === "*" || v(o, r)) && (t = u2, r = o);
      }
      return t;
    }
    if ($3(e, n)) return { value: e, kind: 0 };
    if (q3(e, n)) {
      if (typeof e == "object" && e !== null) try {
        switch (C2(n)) {
          case "number":
            e = Number.prototype.valueOf.call(e);
            break;
          case "string":
            e = String.prototype.valueOf.call(e);
            break;
          case "boolean":
            e = Boolean.prototype.valueOf.call(e);
            break;
          case "bigint":
            e = BigInt.prototype.valueOf.call(e);
            break;
          case "symbol":
            e = Symbol.prototype.valueOf.call(e);
            break;
        }
      } catch {
        return;
      }
      return { value: e, kind: 1 };
    }
  }
  function de3(e, n, t, r, o = false) {
    let u2 = F3(e, n);
    if (u2 || o) return u2;
    let i = [];
    function a(f) {
      Array.isArray(f) ? f.forEach(a) : f != null && typeof f["\u21C4"] == "function" && i.push(f);
    }
    s(a, "collect"), a(n);
    let b = i.filter((f) => W3.get(f["\u21C4"])?.(e) !== false);
    if (b.length) return { value: e, kind: 2, execute() {
      let f = r.get(t);
      f || r.set(t, f = /* @__PURE__ */ new Map());
      for (let h of b) {
        if (!f.has(h)) {
          let y = h["\u21C4"](e), p = y === Y3 ? void 0 : F3(y, h);
          f.set(h, p ? p.value : Y3);
        }
        let c2 = f.get(h);
        if (c2 !== Y3) return c2;
      }
      return Y3;
    } };
  }
  function De3(e) {
    return e === "..." ? "..." : J2(e) ? `...${I2(e.params)}` : Q3(e) ? `${I2(e.type)}?` : I2(e);
  }
  function Ne3(e) {
    let n = [], t = false;
    for (let r = 0; r < e.length; r++) {
      let o = e[r];
      if (o === "...") {
        if (r !== e.length - 1) throw new SyntaxError(`${"..."} \u5FC5\u987B\u662F\u6700\u540E\u4E00\u4E2A\u53C2\u6570\u3002`);
        n.push({ kind: "rest", type: null, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: true });
        continue;
      }
      if (J2(o)) {
        if (r !== e.length - 1) throw new SyntaxError("\u5269\u4F59\u53C2\u6570 params \u5FC5\u987B\u662F\u6700\u540E\u4E00\u4E2A\u53C2\u6570\u3002");
        let u2 = o.params;
        if (!B3(u2)) throw new TypeError("\u5269\u4F59\u53C2\u6570 params \u7684\u5143\u7D20\u7C7B\u578B\u65E0\u6548\u3002");
        n.push({ kind: "rest", type: u2, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: false });
        continue;
      }
      if (Q3(o)) {
        let u2 = o.type;
        if (!B3(u2)) throw new TypeError("\u53EF\u9009\u53C2\u6570\u7684\u7C7B\u578B\u65E0\u6548\u3002");
        n.push({ kind: "normal", type: u2, optional: true, hasDefault: Object.prototype.hasOwnProperty.call(o, "default"), defaultValue: o.default, legacyRest: false }), t = true;
        continue;
      }
      if (!B3(o)) throw new TypeError("\u65E0\u6548\u7684\u7C7B\u578B\u63CF\u8FF0\u7B26\u3002");
      if (t) throw new SyntaxError("\u5FC5\u9009\u53C2\u6570\u4E0D\u80FD\u4F4D\u4E8E\u53EF\u9009\u53C2\u6570\u4E4B\u540E\u3002");
      n.push({ kind: "normal", type: o, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: false });
    }
    return n;
  }
  function ee3(e) {
    let n = Ne3(e);
    function t(y) {
      return Array.isArray(y) ? y.map(t) : y;
    }
    s(t, "snapshot");
    for (let y of n) if (y.type = t(y.type), y.hasDefault) {
      let p = F3(y.defaultValue, y.type);
      if (!p) throw new TypeError(`\u9ED8\u8BA4\u503C\u4E0D\u7B26\u5408 ${I2(y.type)}\u3002`);
      y.defaultValue = p.value;
    }
    let r = 0;
    for (; r < n.length && n[r].kind === "normal"; ) r++;
    let o = r < n.length ? n[r] : null, u2 = o !== null, i = u2 && o.kind === "rest" && !o.legacyRest, a = u2 && o.kind === "rest" && o.legacyRest, b = i ? o.type : null, f = 0;
    for (let y of n) y.kind === "normal" && !y.optional && f++;
    let h = true;
    for (let y of n) if (!(y.kind === "rest" && y.legacyRest) && !z3(y.type)) {
      h = false;
      break;
    }
    let c2 = e.map(De3).join(", ");
    return { params: n, fixedCount: r, requiredCount: f, hasRest: u2, restTyped: i, restLegacy: a, restElement: b, cacheable: h, display: c2 };
  }
  function ne3(e, n) {
    if (e.length !== n.length) return false;
    for (let t = 0; t < e.length; t++) {
      let r = e[t], o = n[t];
      if (r.kind !== o.kind || r.optional !== o.optional || r.legacyRest !== o.legacyRest) return false;
      if (!r.legacyRest && !ye3(r.type, o.type)) return false;
    }
    return true;
  }
  function te3(e, n, t, r, o, u2 = false) {
    let i = t.length;
    if (i < e.requiredCount || !e.hasRest && i > e.fixedCount) return null;
    let a = { sigIndex: n, finalArgs: [], pending: [], effectiveTypes: [], conversionKinds: [], form: e.hasRest ? "expanded" : "normal", omittedOptional: Math.max(0, e.fixedCount - i), restElementCount: Math.max(0, i - e.fixedCount), restElementType: e.restLegacy ? "*" : e.restElement }, b = r.length, f = s((c2, y) => {
      let p = de3(t[c2], y, c2, o, u2);
      if (!p) {
        r.push({ index: c2, expected: y });
        return;
      }
      a.finalArgs[c2] = p.value, a.effectiveTypes.push(y), a.conversionKinds.push(p.kind), p.execute && a.pending.push({ index: c2, expected: y, execute: p.execute });
    }, "accept");
    for (let c2 = 0; c2 < e.fixedCount; c2++) c2 < i ? f(c2, e.params[c2].type) : a.finalArgs.push(e.params[c2].defaultValue);
    if (r.length !== b) return null;
    let h = t[e.fixedCount];
    if (e.restTyped && i === e.fixedCount + 1 && Array.isArray(h)) {
      let c2 = [], y = true;
      for (let p = 0; p < h.length; p++) {
        let l2 = F3(h[p], e.restElement);
        if (!l2) break;
        c2.push(l2.value), l2.kind !== 0 && (y = false);
      }
      if (c2.length === h.length) return a.form = "normal", a.finalArgs = a.finalArgs.concat(c2), a.effectiveTypes.push(ce3(e.restElement)), a.conversionKinds.push(y ? 0 : 1), a.restElementCount = c2.length, a;
    }
    for (let c2 = e.fixedCount; c2 < i; c2++) e.restLegacy ? (a.finalArgs.push(t[c2]), a.effectiveTypes.push("*"), a.conversionKinds.push(1)) : f(c2, e.restElement);
    return r.length === b ? a : null;
  }
  function Ae3(e, n, t, r) {
    if (e === n) return 0;
    if (e === "*") return -1;
    if (n === "*") return 1;
    let o = t === 0, u2 = r === 0;
    if (o && !u2) return 1;
    if (u2 && !o) return -1;
    let i = j3(e, n), a = j3(n, e);
    return i && !a ? 1 : a && !i ? -1 : t !== r ? t < r ? 1 : -1 : 0;
  }
  function Ce2(e, n) {
    let t = e.effectiveTypes.length, r = false, o = false, u2 = false, i = false;
    for (let f = 0; f < t; f++) {
      let h = e.effectiveTypes[f], c2 = n.effectiveTypes[f];
      v(h, c2) ? (u2 = true, o = true) : v(c2, h) && (i = true, r = true);
    }
    if (t === 0 && e.restElementType && n.restElementType) {
      if (v(e.restElementType, n.restElementType)) return 1;
      if (v(n.restElementType, e.restElementType)) return -1;
    }
    let a = !r && u2, b = !o && i;
    return a ? 1 : b ? -1 : 0;
  }
  function je3(e, n, t) {
    let r = t.length, o = false, u2 = false;
    for (let a = 0; a < r; a++) {
      let b = Ae3(e.effectiveTypes[a], n.effectiveTypes[a], e.conversionKinds[a], n.conversionKinds[a]);
      if (b > 0 ? o = true : b < 0 && (u2 = true), o && u2) return 0;
    }
    if (o && !u2) return 1;
    if (u2 && !o) return -1;
    if (e.form !== n.form) return e.form === "normal" ? 1 : -1;
    if (e.form === "expanded" && n.form === "expanded" && e.restElementCount !== n.restElementCount) return e.restElementCount < n.restElementCount ? 1 : -1;
    let i = Ce2(e, n);
    return i !== 0 ? i : e.omittedOptional === 0 && n.omittedOptional > 0 ? 1 : n.omittedOptional === 0 && e.omittedOptional > 0 ? -1 : 0;
  }
  function he3(e, n) {
    if (e.length === 0) return null;
    if (e.length === 1) return e[0];
    for (let t = 0; t < e.length; t++) {
      let r = true;
      for (let o = 0; o < e.length; o++) if (t !== o && je3(e[t], e[o], n) <= 0) {
        r = false;
        break;
      }
      if (r) return e[t];
    }
    return null;
  }
  function be3(e, n, t) {
    if (!e.some((o) => n.length >= o.requiredCount && (o.hasRest || n.length <= o.fixedCount))) throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u4E0D\u5B58\u5728 ${n.length} \u4E2A\u53C2\u6570\u7684\u91CD\u8F7D\u3002`);
    let r = t.map(({ index: o, expected: u2 }) => {
      let i = n[o], a = me3(u2, i);
      return `\u53C2\u6570${o + 1}\uFF1A\u9884\u671F ${I2(u2)} \u4F46\u5F97\u5230 ${Z3(i)}\u3002` + (a ? `
\u9644\u52A0\u4FE1\u606F\uFF1A
${a}` : "");
    });
    throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u8C03\u7528\u9519\u8BEF
${r.join(`
`) || "\u6CA1\u6709\u4E0E\u53C2\u6570\u5339\u914D\u7684\u91CD\u8F7D\u3002"}`);
  }
  function ke3(e, n) {
    let t = n.map((r, o) => `\u5019\u9009 ${o + 1}\uFF1A(${e[r.sigIndex].display})`).join(`
`);
    throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u7684\u8C03\u7528\u5B58\u5728\u6B67\u4E49\uFF0C\u65E0\u6CD5\u786E\u5B9A\u6700\u4F73\u91CD\u8F7D\uFF1A
${t}`);
  }
  function _e4(e) {
    if (e === null) return "null";
    let n = typeof e;
    return n === "function" ? null : n !== "object" ? n : Array.isArray(e) || e instanceof Number || e instanceof String || e instanceof Boolean || e instanceof BigInt || e instanceof Symbol ? null : Object.getPrototypeOf(e) ?? re3;
  }
  function w3(e, n) {
    return typeof n == "string" ? e === null ? n === "null" : typeof e === n : e !== null && typeof e == "object" && !Array.isArray(e) && (Object.getPrototypeOf(e) ?? re3) === n;
  }
  function ge3(e, n) {
    if (e.length !== n.length) return false;
    switch (n.length) {
      case 0:
        return true;
      case 1:
        return w3(n[0], e[0]);
      case 2:
        return w3(n[0], e[0]) && w3(n[1], e[1]);
      case 3:
        return w3(n[0], e[0]) && w3(n[1], e[1]) && w3(n[2], e[2]);
      case 4:
        return w3(n[0], e[0]) && w3(n[1], e[1]) && w3(n[2], e[2]) && w3(n[3], e[3]);
      default:
        return false;
    }
  }
  function oe3(e, n, t) {
    switch (t.length) {
      case 0:
        return e.call(n);
      case 1:
        return e.call(n, t[0]);
      case 2:
        return e.call(n, t[0], t[1]);
      case 3:
        return e.call(n, t[0], t[1], t[2]);
      case 4:
        return e.call(n, t[0], t[1], t[2], t[3]);
      default:
        return Reflect.apply(e, n, t);
    }
  }
  function we3(e) {
    if (e.length > 16) return null;
    let n = 1;
    for (let t = 0; t < e.length; t++) {
      let r = e[t];
      if (n *= 8, r !== null) switch (typeof r) {
        case "number":
          n += 1;
          break;
        case "string":
          n += 2;
          break;
        case "boolean":
          n += 3;
          break;
        case "undefined":
          n += 4;
          break;
        case "bigint":
          n += 5;
          break;
        case "symbol":
          n += 6;
          break;
        default:
          return null;
      }
    }
    return n;
  }
  function Ie3(e) {
    let n = C2(e);
    switch (n) {
      case "number":
      case "string":
      case "boolean":
      case "symbol":
      case "bigint":
      case "null":
      case "undefined":
        return n;
      case "class":
        return e.prototype ?? null;
      default:
        return null;
    }
  }
  function Pe3() {
    throw new TypeError("\u91CD\u8F7D\u5DF2\u9500\u6BC1\u3002");
  }
  function ie3(e = [], n = [], t) {
    let r, o, u2 = new U3();
    for (let l2 of e) u2.register(l2);
    let i;
    function a() {
      return u2 ?? Pe3();
    }
    s(a, "live");
    function b(l2, d) {
      a();
      let m = [], E = [], S3 = /* @__PURE__ */ new Map(), T3 = i?.get(d.length), g = i ? T3?.length ?? 0 : e.length;
      for (let x2 = 0; x2 < g; x2++) {
        let N4 = T3 ? T3[x2] : x2, L = te3(e[N4], N4, d, E, S3);
        L && m.push(L);
      }
      let k = null;
      for (; m.length; ) {
        if (k = he3(m, d), !k) {
          let x2 = m.find((N4) => N4.pending.length);
          x2 || ke3(e, m), R3(x2) || m.splice(m.indexOf(x2), 1);
          continue;
        }
        if (R3(k)) break;
        m.splice(m.indexOf(k), 1), k = null;
      }
      function R3(x2) {
        for (let N4 of x2.pending) {
          let L = N4.execute();
          if (L === Y3) return E.push(N4), false;
          x2.finalArgs[N4.index] = L;
        }
        return x2.pending.length = 0, true;
      }
      if (s(R3, "materialize"), !k) {
        if (t) return oe3(t, l2, d);
        be3(e, d, E);
      }
      let se3 = a(), K3 = n[k.sigIndex], V3 = e[k.sigIndex];
      if (k.conversionKinds.includes(2)) return Reflect.apply(K3, l2, k.finalArgs);
      if (!k.omittedOptional) (!V3.restTyped || k.form === "expanded") && se3.remember(d, K3);
      else if (V3.cacheable) {
        let x2 = V3.params.slice(d.length, V3.fixedCount).map((N4) => N4.defaultValue);
        se3.remember(d, function(...N4) {
          return Reflect.apply(K3, this, N4.concat(x2));
        });
      }
      return Reflect.apply(K3, l2, k.finalArgs);
    }
    s(b, "resolve");
    function f() {
      let l2 = a().lookup(arguments);
      return l2 ? oe3(l2, this, arguments) : b(this, arguments);
    }
    s(f, "overloaded");
    function h() {
      if (a(), r) throw new TypeError("\u91CD\u8F7D\u5DF2\u7F16\u8BD1\uFF0C\u4E0D\u80FD\u7EE7\u7EED\u6CE8\u518C\u7B7E\u540D\u6216\u515C\u5E95\u51FD\u6570\u3002");
    }
    s(h, "mutable");
    let c2 = f;
    function y(l2) {
      return a(), !!t || e.some((d, m) => !!te3(d, m, [l2], [], /* @__PURE__ */ new Map(), true));
    }
    s(y, "accepts"), W3.set(c2, y), c2.add = (l2, d) => {
      if (h(), !Array.isArray(l2)) throw new TypeError("\u53C2\u6570\u7C7B\u578B\u5217\u8868 types \u5FC5\u987B\u662F\u6570\u7EC4\u3002");
      if (typeof d != "function") throw new TypeError("\u5B9E\u73B0\u53C2\u6570 fn \u5FC5\u987B\u662F\u51FD\u6570\u3002");
      let m = ee3(l2);
      if (e.some((E) => ne3(E.params, m.params))) throw new Error("\u5DF2\u5B58\u5728\u6B64\u7B7E\u540D\u7684\u91CD\u8F7D\u3002");
      return a().register(m), e.push(m), n.push(d), c2;
    }, c2.any = (l2) => {
      if (h(), t) throw new Error("\u515C\u5E95\u65B9\u6CD5 any \u51FD\u6570\u5DF2\u5B58\u5728\u3002");
      if (typeof l2 != "function") throw new TypeError("\u5B9E\u73B0\u53C2\u6570 fn \u5FC5\u987B\u662F\u51FD\u6570\u3002");
      return t = l2, c2;
    }, c2.get = (...l2) => {
      a();
      let d = ee3(l2), m = e.findIndex((E) => ne3(E.params, d.params));
      if (m === -1) throw new RangeError(`\u672A\u6CE8\u518C\u7B7E\u540D (${d.display})\u3002`);
      return n[m];
    }, c2.clone = () => (a(), ie3(e.slice(), n.slice(), t)), c2.destroy = () => {
      u2 && (u2.dispose(), u2 = void 0, r = void 0, i = void 0, t = void 0, e.length = 0, n.length = 0, o && (o.length = 0), o = void 0);
    };
    function p() {
      let l2 = e.map((d) => {
        let m = i?.get(d.fixedCount);
        if (!m || !d.cacheable) return;
        let E = /* @__PURE__ */ new Set(), S3 = [];
        for (let T3 of m) {
          let g = e[T3];
          if (!g.cacheable || g.hasRest || g.requiredCount !== d.fixedCount) return;
          for (let k = 0; k < g.fixedCount; k++) {
            let R3 = g.params[k].type;
            if (typeof R3 != "function") return;
            if (!E.has(R3) && (E.add(R3), R3 !== Number && R3 !== String && R3 !== Boolean && R3 !== BigInt && R3 !== Symbol)) {
              if (m.length > 1) return;
              S3.push([T3, k]);
            }
          }
        }
        return S3;
      });
      return (d, m) => {
        let E = e[d], S3 = l2[d];
        if (!(!r || !E || !S3 || E.fixedCount !== m.length - 2)) {
          for (let T3 = 0; T3 < S3.length; T3++) {
            let [g, k] = S3[T3], R3 = e[g].params[k].type;
            if ("\u21C4" in R3 || D2 in R3 || O3 in R3 || R3[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance]) return;
          }
          for (let T3 = 0; T3 < E.fixedCount; T3++) {
            let g = m[T3 + 2], k = E.params[T3].type;
            if (k === Number ? typeof g != "number" : k === String ? typeof g != "string" : k === Boolean ? typeof g != "boolean" : k === BigInt ? typeof g != "bigint" : k === Symbol ? typeof g != "symbol" : typeof k != "function" || g === null || typeof g != "object" || Object.getPrototypeOf(g) !== k.prototype) return;
          }
          return n[d];
        }
      };
    }
    return s(p, "makeReader"), c2.compile = (l2, d) => {
      let m = a();
      if (r) return r;
      e.every((S3) => !S3.hasRest && S3.fixedCount === S3.requiredCount) && (i = /* @__PURE__ */ new Map(), e.forEach((S3, T3) => {
        let g = i.get(S3.fixedCount);
        g ? g.push(T3) : i.set(S3.fixedCount, [T3]);
      }));
      let E = m.specialize(e, n, b);
      return r = E ? Object.assign(E, c2) : c2, W3.set(r, y), Object.freeze(c2), Object.freeze(r), l2 === ue3 && typeof d == "function" && (i && e.every((T3) => T3.cacheable && T3.params.every((g) => g.type === Number || g.type === String || g.type === Boolean || g.type === BigInt || g.type === Symbol)) && (o = n.slice()), d(r, p(), o)), r;
    }, c2;
  }
  function ve2(...e) {
    if (e.length === 0) return ie3();
    if (e.length === 2) {
      let n = ie3();
      return n.add(e[0], e[1]), n;
    }
    throw new TypeError("\u521B\u5EFA\u91CD\u8F7D\u65F6\u8BF7\u7559\u7A7A\uFF0C\u6216\u540C\u65F6\u4F20\u5165\u53C2\u6570\u7C7B\u578B\u5217\u8868\u548C\u5B9E\u73B0\u51FD\u6570\uFF08types, fn\uFF09\u3002");
  }
  function Se3(e) {
    let n = Ee3.get(e);
    return n || (n = He2([e], function(t) {
    }), Ee3.set(e, n)), n;
  }
  function Nn(e) {
    return function(n, t) {
      return function(...r) {
        return Se3(e)(...r), n.apply(this, r);
      };
    };
  }
  function An(e) {
    return function(n, t) {
      let r;
      return function(...o) {
        return r || (r = Se3(e())), r(...o), n.apply(this, o);
      };
    };
  }
  var Re3, s, O3, G3, ae3, D2, ue3, A, fe3, xe3, Oe3, W3, Y3, re3, _a4, U3, Fe2, Te3, Ee3, He2;
  var init_decorator = __esm({
    "node_modules/@jyostudio/overload/dist/decorator.js"() {
      Re3 = Object.defineProperty;
      s = (e, n) => Re3(e, "name", { value: n, configurable: true });
      O3 = "##INNER_TYPE##";
      G3 = "@@INNER_TYPE@@";
      ae3 = "##INNER_THROW_FN##";
      D2 = "##INNER_TYPE_FN##";
      ue3 = "@jyostudio/overload:aot:1";
      A = /* @__PURE__ */ Symbol("overload.arrayElement");
      s(ce3, "arrayOf");
      fe3 = { number: "number", string: "string", boolean: "boolean", symbol: "symbol", bigint: "bigint", function: "function", object: "typeof-object", undefined: "undefined" };
      s(C2, "kindOf");
      s(J2, "isRestDescriptor");
      s(Q3, "isOptionalDescriptor");
      s(B3, "isValidTypeDescriptor");
      xe3 = /* @__PURE__ */ new Set(["string", "function", "array", "object", "typeof-object", "class", "arrayof"]);
      Oe3 = /* @__PURE__ */ new Set(["number", "boolean", "symbol", "bigint", "undefined", "any"]);
      s(pe3, "elementMatches");
      s(M3, "safeInstanceof");
      s($3, "isExactMatch");
      s(q3, "canConvertBuiltin");
      s(j3, "descriptorSubtype");
      s(le3, "isSubclass");
      s(ye3, "descriptorEquivalent");
      s(v, "typeMoreSpecific");
      s(X3, "isPureDescriptor");
      s(I2, "typeName");
      s(Z3, "valueTypeName");
      s(me3, "collectExtraInfo");
      s(z3, "isCacheableDescriptor");
      W3 = /* @__PURE__ */ new WeakMap();
      Y3 = /* @__PURE__ */ Symbol.for("@jyostudio/overload:no-conversion");
      s(F3, "builtin");
      s(de3, "plan");
      s(De3, "formatParamSpec");
      s(Ne3, "normalizeParamSpecs");
      s(ee3, "buildSignature");
      s(ne3, "paramsEquivalent");
      s(te3, "applySignature");
      s(Ae3, "compareConversions");
      s(Ce2, "compareSpecificity");
      s(je3, "compareCandidates");
      s(he3, "selectBestCandidate");
      s(be3, "throwResolutionError");
      s(ke3, "throwAmbiguityError");
      re3 = /* @__PURE__ */ Symbol("null prototype");
      s(_e4, "shape");
      s(w3, "matches");
      s(ge3, "hit");
      s(oe3, "invoke");
      s(we3, "primitiveKey");
      s(Ie3, "exactShape");
      U3 = (_a4 = class {
        constructor() {
          __publicField(this, "first");
          __publicField(this, "others", []);
          __publicField(this, "fallback", /* @__PURE__ */ new Map());
          __publicField(this, "watched", []);
          __publicField(this, "prototypes", []);
          __publicField(this, "enabled", true);
          __publicField(this, "release");
        }
        dispose() {
          this.enabled = false, this.first = void 0, this.others.length = this.watched.length = this.prototypes.length = 0, this.fallback.clear(), this.release?.(), this.release = void 0;
        }
        watch(n) {
          if (Array.isArray(n)) for (let t of n) this.watch(t);
          else typeof n == "function" && !this.watched.includes(n) && (this.watched.push(n), this.prototypes.push(n.prototype));
        }
        register(n) {
          if (this.first = void 0, this.others.length = 0, this.fallback.clear(), this.enabled && (this.enabled = n.cacheable), this.enabled) for (let t of n.params) this.watch(t.type);
        }
        stable() {
          if (!this.enabled) return false;
          for (let n = 0; n < this.watched.length; n++) {
            let t = this.watched[n];
            if (O3 in t || typeof t["\u21C4"] == "function" || t[D2] || t[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance] || t.prototype !== this.prototypes[n]) return this.enabled = false, false;
          }
          return true;
        }
        lookup(n) {
          if (this.stable()) {
            if (this.first && ge3(this.first.types, n)) return this.first.fn;
            for (let t = 0; t < this.others.length; t++) {
              let r = this.others[t];
              if (ge3(r.types, n)) return this.others[t] = this.first, this.first = r, r.fn;
            }
            if (this.fallback.size) {
              let t = we3(n);
              if (t !== null) return this.fallback.get(t);
            }
          }
        }
        insert(n) {
          this.first && this.others.push(this.first), this.first = n;
        }
        remember(n, t) {
          if (!this.enabled) return;
          if (n.length <= 4 && this.others.length < 3) {
            let o = [];
            for (let u2 = 0; u2 < n.length; u2++) {
              let i = _e4(n[u2]);
              if (i === null) return;
              o.push(i);
            }
            this.insert({ types: o, fn: t });
            return;
          }
          let r = we3(n);
          r !== null && (this.fallback.size === 8 && this.fallback.delete(this.fallback.keys().next().value), this.fallback.set(r, t));
        }
        specialize(n, t, r) {
          if (!this.stable() || !n.length || n.length > 4) return;
          let o = [];
          for (let [u2, i] of n.entries()) {
            if (i.hasRest || i.requiredCount !== i.fixedCount || i.fixedCount > 4) return;
            let a = [];
            for (let b of i.params) {
              let f = Ie3(b.type);
              if (f === null || typeof f != "string" && typeof f != "object") return;
              a.push(f);
            }
            if (o.some((b) => b.types.length === a.length && b.types.every((f, h) => f === a[h]))) return;
            o.push({ types: a, fn: t[u2] });
          }
          this.first = void 0, this.others.length = 0, this.fallback.clear();
          for (let u2 of o) this.insert(u2);
          if (o.length > 1) {
            if (!o.every((i) => i.types.length === 1 || i.types.length === 2)) return;
            let u2 = this;
            return this.release = () => {
              o.length = 0;
            }, function(i, a) {
              let b = arguments.length;
              if (u2.stable()) for (let f = 0; f < o.length; f++) {
                let h = o[f];
                if (!(b !== h.types.length || !w3(i, h.types[0]))) {
                  if (b === 1) return h.fn.call(this, i);
                  if (w3(a, h.types[1])) return h.fn.call(this, i, a);
                }
              }
              return r(this, arguments);
            };
          }
          return this.template(o[0], n[0], r);
        }
        template(n, t, r) {
          let { types: o } = n, u2 = t.params;
          if (o.length === 2 && typeof o[0] == "object" && o[0] === o[1] && u2[0].type === u2[1].type) {
            if (typeof u2[0].type != "function") return;
            let p = { ctor: u2[0].type, fn: n.fn };
            return this.release = () => {
              p.ctor = p.fn = void 0;
            }, function(l2, d) {
              let { ctor: m, fn: E } = p;
              return m && arguments.length === 2 && !(D2 in m) && !(O3 in m) && m[Symbol.hasInstance] === Function.prototype[Symbol.hasInstance] && l2 instanceof m && d instanceof m ? E.call(this, l2, d) : r(this, arguments);
            };
          }
          let i = n.fn, [a, b, f, h] = o;
          this.release = () => {
            i = void 0, a = b = f = h = re3;
          };
          let c2 = o.some((p) => typeof p == "object"), y = this;
          switch (o.length) {
            case 0:
              return function() {
                return i && arguments.length === 0 ? i.call(this) : r(this, arguments);
              };
            case 1:
              return function(p) {
                return i && arguments.length === 1 && (!c2 || y.stable()) && w3(p, a) ? i.call(this, p) : r(this, arguments);
              };
            case 2:
              return a === "number" && b === "number" ? function(p, l2) {
                return i && arguments.length === 2 && typeof p == "number" && typeof l2 == "number" ? i.call(this, p, l2) : r(this, arguments);
              } : function(p, l2) {
                return i && arguments.length === 2 && (!c2 || y.stable()) && w3(p, a) && w3(l2, b) ? i.call(this, p, l2) : r(this, arguments);
              };
            case 3:
              return function(p, l2, d) {
                return i && arguments.length === 3 && (!c2 || y.stable()) && w3(p, a) && w3(l2, b) && w3(d, f) ? i.call(this, p, l2, d) : r(this, arguments);
              };
            case 4:
              return function(p, l2, d, m) {
                return i && arguments.length === 4 && (!c2 || y.stable()) && w3(p, a) && w3(l2, b) && w3(d, f) && w3(m, h) ? i.call(this, p, l2, d, m) : r(this, arguments);
              };
          }
        }
      }, s(_a4, "DispatchCache"), _a4);
      s(Pe3, "destroyed");
      s(ie3, "createOverload");
      s(ve2, "overloadFactory");
      Fe2 = ve2;
      Te3 = Fe2;
      Ee3 = /* @__PURE__ */ new Map();
      He2 = Te3;
      s(Se3, "getChecker");
      s(Nn, "checkSetterType");
      s(An, "lazyCheckSetterType");
    }
  });

  // src/math-helper.ts
  function nonnegative(value, name) {
    if (!(value >= 0)) throw new RangeError(`${name} \u5FC5\u987B\u975E\u8D1F\u3002`);
    return value;
  }
  function alignment(value, multiple) {
    if (!Number.isSafeInteger(value) || !Number.isSafeInteger(multiple) || multiple <= 0) {
      throw new RangeError("\u5BF9\u9F50\u9700\u8981\u5B89\u5168\u6574\u6570\u548C\u6B63\u6574\u6570\u500D\u6570\u3002");
    }
    const remainder = value % multiple;
    return remainder < 0 ? remainder + multiple : remainder;
  }
  function __jyoGuard1(self, current, a0, a1, a2) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "20:MathHelper.clamp" && (slot[2] && typeof a0 === "number" && typeof a1 === "number" && typeof a2 === "number" ? slot[2][0] : slot[1](0, arguments));
    return Reflect.apply(kernel || current, self, [a0, a1, a2]);
  }
  var _MathHelper, MathHelper;
  var init_math_helper = __esm({
    "src/math-helper.ts"() {
      "use strict";
      init_jyostudio_overload_bindings();
      init_dist();
      _MathHelper = class _MathHelper {
        /**
         * 根据数值量级计算相对容差。
         * @param a 第一个参与比较的数值。
         * @param b 第二个参与比较的数值。
         * @param relative 相对容差系数，默认是 `MathHelper.epsilon`；必须非负。
         * @returns 相对容差绝对值，等于 `relative * max(|a|, |b|)`。
         */
        static relativeEpsilon(a, b, relative = _MathHelper.epsilon) {
          return nonnegative(relative, "relative") * Math.max(Math.abs(a), Math.abs(b));
        }
        /**
         * 使用绝对和相对容差比较两个数值。NaN 从不相等，同号无穷相等。
         * @param a 第一个数值。
         * @param b 第二个数值。
         * @param absolute 绝对容差，默认是 `MathHelper.epsilon`；必须非负。
         * @param relative 相对容差系数，默认与 `absolute` 相同；必须非负。
         * @returns 两数在容差内相等，或同为相同符号的无穷时返回 `true`。
         */
        static nearlyEqual(a, b, absolute = _MathHelper.epsilon, relative = absolute) {
          const tolerance = Math.max(nonnegative(absolute, "absolute"), _MathHelper.relativeEpsilon(a, b, relative));
          return a === b || Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance;
        }
        /**
         * 判断数值是否位于零附近，只使用绝对误差。
         * @param value 要检查的数值。
         * @param epsilon 绝对容差，默认是 `MathHelper.epsilon`；必须非负。
         * @returns 当 `|value| <= epsilon` 时返回 `true`。
         */
        static nearlyZero(value, epsilon = _MathHelper.epsilon) {
          return Math.abs(value) <= nonnegative(epsilon, "epsilon");
        }
        /**
         * 复制符号，保留负零。
         * @param value 提供绝对值的数值。
         * @param sign 提供符号的数值；为负（含 `-0`）时结果带负号。
         * @returns 具有 `sign` 的符号和 `value` 的绝对值的数值。
         */
        static copySign(value, sign) {
          return sign < 0 || Object.is(sign, -0) ? -Math.abs(value) : Math.abs(value);
        }
        /**
         * 计算数值的平方。
         * @param x 要平方的数值。
         * @returns `x * x`。
         */
        static square(x2) {
          return x2 * x2;
        }
        /**
         * 计算数值的立方。
         * @param x 要立方的数值。
         * @returns `x * x * x`。
         */
        static cube(x2) {
          return x2 * x2 * x2;
        }
        /**
         * 取 [0,1] 内的饱和值。
         * @param x 输入值。
         * @returns 钳制到 [0,1] 后的值。
         */
        static saturate(x2) {
          return Math.min(1, Math.max(0, x2));
        }
        /**
         * 计算小数部分，负数按向下取整计算。
         * @param x 输入值。
         * @returns 位于 [0,1) 的小数部分。
         */
        static frac(x2) {
          return x2 - Math.floor(x2);
        }
        /**
         * 计算非负欧几里得余数。
         * @param x 被除数。
         * @param modulus 模数，取绝对值参与计算；必须为非零有限数。
         * @returns 位于 `[0, |modulus|)` 的余数；模数非法时抛出 `RangeError`。
         */
        static mod(x2, modulus) {
          const m = Math.abs(modulus);
          if (!m || !Number.isFinite(m)) throw new RangeError("\u6A21\u6570\u5FC5\u987B\u4E3A\u975E\u96F6\u6709\u9650\u6570\u3002");
          const r = x2 % m;
          return r < 0 ? (r + m) % m : r === 0 ? 0 : r;
        }
        /**
         * 按指定周期循环。
         * @param value 输入值。
         * @param length 循环周期，默认是 1；必须非负。
         * @returns 位于 `[0, length)` 的循环结果。
         */
        static repeat(value, length = 1) {
          return _MathHelper.mod(value, nonnegative(length, "length"));
        }
        /**
         * 在 0 和 `length` 之间往返。
         * @param value 输入值。
         * @param length 往返区间的长度，默认是 1；必须非负。
         * @returns 位于 `[0, length]` 的往返值。
         */
        static pingPong(value, length = 1) {
          return length - Math.abs(_MathHelper.repeat(value, 2 * nonnegative(length, "length")) - length);
        }
        /**
         * 返回未截断的插值比例；退化区间返回 0。
         * @param start 区间起点。
         * @param end 区间终点。
         * @param value 区间内的取值。
         * @returns 未截断的插值比例；`start === end` 时返回 0。
         */
        static inverseLerp(start, end, value) {
          return start === end ? 0 : (value - start) / (end - start);
        }
        /**
         * 从一个区间线性映射到另一个区间，允许外推。
         * @param value 输入值。
         * @param fromMin 源区间下界。
         * @param fromMax 源区间上界。
         * @param toMin 目标区间下界。
         * @param toMax 目标区间上界。
         * @returns 映射后的值，允许超出目标区间。
         */
        static remap(value, fromMin, fromMax, toMin, toMax) {
          return toMin + (toMax - toMin) * _MathHelper.inverseLerp(fromMin, fromMax, value);
        }
        /**
         * 将值吸附到以 `origin` 为原点的等距网格。
         * @param value 要吸附的数值。
         * @param spacing 网格间距，必须为有限正数。
         * @param origin 网格原点，默认是 0。
         * @returns 最接近的网格点；`spacing` 非法时抛出 `RangeError`。
         */
        static snap(value, spacing, origin = 0) {
          if (!(spacing > 0) || !Number.isFinite(spacing)) throw new RangeError("\u7F51\u683C\u95F4\u8DDD\u5FC5\u987B\u4E3A\u6709\u9650\u6B63\u6570\u3002");
          return origin + Math.round((value - origin) / spacing) * spacing;
        }
        /**
         * 每次最多朝目标移动 `maxDelta`。
         * @param current 当前值。
         * @param target 目标值。
         * @param maxDelta 单次最大移动量，必须非负。
         * @returns 朝目标移动至多 `maxDelta` 后的值；到达或越过目标时返回 `target`。
         */
        static moveTowards(current, target, maxDelta) {
          const delta = target - current;
          return Math.abs(delta) <= nonnegative(maxDelta, "maxDelta") ? target : current + Math.sign(delta) * maxDelta;
        }
        /**
         * 按秒计算的指数衰减插值。
         * @param current 当前值。
         * @param target 目标值。
         * @param lambda 衰减速率，必须非负。
         * @param deltaTime 经过的时间（秒），必须非负。
         * @returns 插值后的值；`deltaTime` 为 0 时返回 `current`。
         */
        static damp(current, target, lambda, deltaTime) {
          const t = nonnegative(lambda, "lambda") * nonnegative(deltaTime, "deltaTime");
          return deltaTime === 0 ? current : current - (target - current) * Math.expm1(-t);
        }
        /**
         * 临界阻尼弹簧。原地更新速度，时间以秒计。
         * @param current 当前值。
         * @param target 目标值。
         * @param state 速度状态，会被原地更新。
         * @param smoothTime 期望到达目标的大致时间（秒），内部下限为 1e-6；必须非负。
         * @param deltaTime 经过的时间（秒），必须非负。
         * @param maxSpeed 最大移动速度，默认是 `Infinity`；必须非负。
         * @returns 更新后的值；到达目标或越过目标时返回 `target` 并将速度清零。
         */
        static smoothDamp(current, target, state, smoothTime, deltaTime, maxSpeed = Infinity) {
          nonnegative(deltaTime, "deltaTime");
          nonnegative(maxSpeed, "maxSpeed");
          if (!deltaTime) return current;
          const time = Math.max(1e-6, nonnegative(smoothTime, "smoothTime"));
          const omega = 2 / time, decay = Math.exp(-omega * deltaTime);
          const limit2 = maxSpeed * time;
          const change = Math.max(-limit2, Math.min(current - target, limit2));
          const temp = (state.velocity + omega * change) * deltaTime;
          const next = current - change + (change + temp) * decay;
          if (current === target || (target > current ? next >= target : next <= target)) {
            state.velocity = 0;
            return target;
          }
          state.velocity = (state.velocity - omega * temp) * decay;
          return next;
        }
        /**
         * 五次平滑插值，端点处速度、加速度均为零。
         * @param a 起点值。
         * @param b 终点值。
         * @param amount 插值权重，内部会饱和到 [0,1]。
         * @returns 五次平滑插值结果。
         */
        static smootherStep(a, b, amount) {
          const t = _MathHelper.saturate(amount);
          return a + (b - a) * (t * t * t * (t * (t * 6 - 15) + 10));
        }
        /**
         * 阶跃函数：`x < edge` 时返回 0，否则返回 1。
         * @param edge 阶跃阈值。
         * @param x 输入值。
         * @returns 0 或 1。
         */
        static step(edge, x2) {
          return x2 < edge ? 0 : 1;
        }
        /**
         * 归一化至 [-π,π)，角度函数均使用弧度。
         * @param angle 输入角度（弧度）。
         * @returns 归一化到 [-π,π) 的角度。
         */
        static normalizeAngle(angle) {
          if (angle >= -Math.PI && angle < Math.PI) return angle;
          const a = _MathHelper.wrapAnglePositive(angle);
          return a >= Math.PI ? a - 2 * Math.PI : a;
        }
        /**
         * 将角度归一化到 `[0, 2π)` 区间。
         * @param angle 输入角度（弧度）。
         * @returns 位于 `[0, 2π)` 的角度。
         */
        static wrapAnglePositive(angle) {
          return _MathHelper.mod(angle, 2 * Math.PI);
        }
        /**
         * 计算从 `from` 到 `to` 的最短有符号角度差。
         * @param from 起始角度（弧度）。
         * @param to 目标角度（弧度）。
         * @returns 位于 [-π,π) 的最短角度差。
         */
        static deltaAngle(from, to) {
          return _MathHelper.normalizeAngle(to - from);
        }
        /**
         * 沿最短弧插值，可返回超出主值范围的连续角度。
         * @param from 起始角度（弧度）。
         * @param to 目标角度（弧度）。
         * @param t 插值权重。
         * @returns 从 `from` 沿最短弧转动到 `to` 的插值角度。
         */
        static lerpAngle(from, to, t) {
          return from + _MathHelper.deltaAngle(from, to) * t;
        }
        /**
         * 沿最短弧朝目标角度移动至多 `maxDelta` 弧度。
         * @param from 当前角度（弧度）。
         * @param to 目标角度（弧度）。
         * @param maxDelta 单次最大转动角度（弧度），必须非负。
         * @returns 移动后的角度。
         */
        static moveTowardsAngle(from, to, maxDelta) {
          return _MathHelper.moveTowards(from, from + _MathHelper.deltaAngle(from, to), maxDelta);
        }
        /**
         * 沿最短弧对角度执行临界阻尼平滑。
         * @param from 当前角度（弧度）。
         * @param to 目标角度（弧度）。
         * @param state 速度状态，会被原地更新。
         * @param smoothTime 期望到达目标的大致时间（秒）。
         * @param deltaTime 经过的时间（秒），必须非负。
         * @param maxSpeed 最大角速度（弧度/秒），默认是 `Infinity`。
         * @returns 平滑后的角度。
         */
        static smoothDampAngle(from, to, state, smoothTime, deltaTime, maxSpeed = Infinity) {
          return _MathHelper.smoothDamp(from, from + _MathHelper.deltaAngle(from, to), state, smoothTime, deltaTime, maxSpeed);
        }
        /**
         * 限制在从 `min` 正向转到 `max` 的弧上，支持跨越 ±π。
         * @param angle 要限制的角度（弧度）。
         * @param min 允许弧的起始角度（弧度）。
         * @param max 允许弧的结束角度（弧度）。
         * @returns 限制在弧上的角度。
         */
        static clampAngle(angle, min, max) {
          if (Math.abs(max - min) >= 2 * Math.PI) return _MathHelper.normalizeAngle(angle);
          const length = _MathHelper.wrapAnglePositive(max - min);
          if (_MathHelper.wrapAnglePositive(angle - min) <= length) return _MathHelper.normalizeAngle(angle);
          return Math.abs(_MathHelper.deltaAngle(angle, min)) <= Math.abs(_MathHelper.deltaAngle(angle, max)) ? min : max;
        }
        /**
         * 同时计算角度的正弦与余弦。
         * @param angle 输入角度（弧度）。
         * @returns 二元组 `[sin(angle), cos(angle)]`。
         */
        static sinCos(angle) {
          return [Math.sin(angle), Math.cos(angle)];
        }
        /**
         * 计算正安全整数的二进制数量级，避免 32 位截断和大整数 log2 向上舍入。
         * @param n 正安全整数。
         * @returns `floor(log2(n))`，即不超过 `n` 的最大二次幂的指数；参数非法时抛出 `RangeError`。
         */
        static log2Floor(n) {
          if (!Number.isSafeInteger(n) || n <= 0) throw new RangeError("\u9700\u8981\u6B63\u5B89\u5168\u6574\u6570\u3002");
          return n < 2 ** 32 ? 31 - Math.clz32(n) : 63 - Math.clz32(Math.floor(n / 2 ** 32));
        }
        /**
         * 计算正安全整数的二进制数量级上取整。
         * @param n 正安全整数。
         * @returns `ceil(log2(n))`；参数非法时抛出 `RangeError`。
         */
        static log2Ceil(n) {
          const power = _MathHelper.log2Floor(n);
          return n === 2 ** power ? power : power + 1;
        }
        /**
         * 上取整到二次幂，输入已为二次幂则不变。
         * @param n 非负安全整数。
         * @returns 不小于 `n` 的最小二次幂；`n` 为 0 时返回 1。
         */
        static nextPowerOfTwo(n) {
          return n === 0 ? 1 : 2 ** _MathHelper.log2Ceil(n);
        }
        /**
         * 下取整到二次幂。与旧版 MSAA 接口不同，1 返回 1。
         * @param n 非负安全整数。
         * @returns 不大于 `n` 的最大二次幂；`n` 为 0 时返回 0。
         */
        static previousPowerOfTwo(n) {
          return n === 0 ? 0 : 2 ** _MathHelper.log2Floor(n);
        }
        /**
         * 返回离 `n` 最近的二次幂；距离相等时取较大值。
         * @param n 非负安全整数。
         * @returns 最接近 `n` 的二次幂。
         */
        static closestPowerOfTwo(n) {
          const lo = _MathHelper.previousPowerOfTwo(n), hi = _MathHelper.nextPowerOfTwo(n);
          return n - lo < hi - n ? lo : hi;
        }
        /**
         * 将数值向下对齐到整数倍。
         * @param value 要对齐的安全整数，可为负数。
         * @param multiple 正整数对齐倍数。
         * @returns 不大于 `value` 的最大对齐值；结果超出安全整数范围时抛出 `RangeError`。
         */
        static alignDown(value, multiple) {
          const result = value - alignment(value, multiple);
          if (!Number.isSafeInteger(result)) throw new RangeError("\u5BF9\u9F50\u7ED3\u679C\u8D8A\u754C\u3002");
          return result;
        }
        /**
         * 将数值向上对齐到整数倍。
         * @param value 要对齐的安全整数，可为负数。
         * @param multiple 正整数对齐倍数。
         * @returns 不小于 `value` 的最小对齐值；结果超出安全整数范围时抛出 `RangeError`。
         */
        static alignUp(value, multiple) {
          const r = alignment(value, multiple);
          const result = r ? value + (multiple - r) : value;
          if (!Number.isSafeInteger(result)) throw new RangeError("\u5BF9\u9F50\u7ED3\u679C\u8D8A\u754C\u3002");
          return result;
        }
        /**
         * 判断数值是否为整数倍的倍数。
         * @param value 要检查的安全整数，可为负数。
         * @param multiple 正整数倍数。
         * @returns 当 `value` 能被 `multiple` 整除时返回 `true`。
         */
        static isAligned(value, multiple) {
          return alignment(value, multiple) === 0;
        }
        /** 禁止实例化；调用时抛出 `Error`。 */
        constructor() {
          throw new Error("MathHelper \u7C7B\u4E0D\u80FD\u88AB\u5B9E\u4F8B\u5316\u3002");
        }
        /**
         * 呈现数学常量 e。
         * @returns 单精度近似的自然常数 e。
         */
        static get e() {
          return 2.71828175;
        }
        /**
         * 呈现以 10 为底 e 的对数。
         * @returns 单精度近似的 log10(e)。
         */
        static get log10e() {
          return 0.4342945;
        }
        /**
         * 呈现以 2 为底 e 的对数。
         * @returns 单精度近似的 log2(e)。
         */
        static get log2e() {
          return 1.442695;
        }
        /**
         * 呈现 pi 的值。
         * @returns 单精度近似的 π。
         */
        static get pi() {
          return 3.14159274;
        }
        /**
         * 呈现 pi 除以二的值。
         * @returns 单精度近似的 π/2。
         */
        static get piOver2() {
          return 1.57079637;
        }
        /**
         * 呈现 pi 除以四的值。
         * @returns 单精度近似的 π/4。
         */
        static get piOver4() {
          return 0.7853982;
        }
        /**
         * 呈现 2π 的值。
         * @returns 单精度近似的 2π。
         */
        static get twoPi() {
          return 6.28318548;
        }
      };
      /** 默认几何比较容差。机器精度另见 epsilon32、epsilon64。 */
      __publicField(_MathHelper, "epsilon", 1e-6);
      /** 单精度浮点数的机器精度，等于 2^-23。 */
      __publicField(_MathHelper, "epsilon32", 2 ** -23);
      /** 双精度浮点数的机器精度，等于 `Number.EPSILON`。 */
      __publicField(_MathHelper, "epsilon64", Number.EPSILON);
      /** π/2。 */
      __publicField(_MathHelper, "halfPi", Math.PI / 2);
      /** 1/π。 */
      __publicField(_MathHelper, "invPi", 1 / Math.PI);
      /** 1/(2π)。 */
      __publicField(_MathHelper, "invTwoPi", 1 / (2 * Math.PI));
      /** √2。 */
      __publicField(_MathHelper, "sqrt2", Math.SQRT2);
      /** √3。 */
      __publicField(_MathHelper, "sqrt3", Math.sqrt(3));
      /** 1/√2。 */
      __publicField(_MathHelper, "invSqrt2", Math.SQRT1_2);
      /** 黄金比例 (1+√5)/2。 */
      __publicField(_MathHelper, "goldenRatio", (1 + Math.sqrt(5)) / 2);
      /** 度转弧度的乘数，等于 π/180。 */
      __publicField(_MathHelper, "deg2Rad", Math.PI / 180);
      /** 弧度转度的乘数，等于 180/π。 */
      __publicField(_MathHelper, "rad2Deg", 180 / Math.PI);
      /** 与 `nearlyEqual` 等价的别名。 */
      __publicField(_MathHelper, "approximately", _MathHelper.nearlyEqual);
      /** 与 `Number.isFinite` 等价的别名，仅对有限数值返回 `true`。 */
      __publicField(_MathHelper, "isFinite", Number.isFinite);
      /** 与 `nearlyZero` 等价的别名。 */
      __publicField(_MathHelper, "isNearlyZero", _MathHelper.nearlyZero);
      /** 与 `Math.sign` 等价的别名，返回数值的符号（-1、0 或 1）。 */
      __publicField(_MathHelper, "sign", Math.sign);
      /**
       * 返回给定三角形定义的某个点在一个轴上的 Cartesian 坐标，以及两个法线化质心（重心）坐标。
       * @param value1 定义三角形的顶点 1 在一个轴上的坐标。
       * @param value2 定义三角形的顶点 2 在一个轴上的坐标。
       * @param value3 定义三角形的顶点 3 在一个轴上的坐标。
       * @param amount1 法线化质心（重心）坐标 b2，等于顶点 2 的权重因子，该顶点的坐标已在 value2 中指定。
       * @param amount2 法线化质心（重心）坐标 b3，等于顶点 3 的权重因子，该顶点的坐标已在 value3 中指定。
       * @returns 给定三角形定义的某个点在一个轴上的 Cartesian 坐标，以及两个法线化质心（重心）坐标。
       */
      __publicField(_MathHelper, "barycentric", St(
        [Number, Number, Number, Number, Number],
        (value1, value2, value3, amount1, amount2) => value1 + (value2 - value1) * amount1 + (value3 - value1) * amount2
      ).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.barycentric", read, fast])));
      /**
       * 用指定的位置执行 Catmull-Rom 插值。
       * @param value1 插值中的第一个位置。
       * @param value2 插值中的第二个位置。
       * @param value3 插值中的第三个位置。
       * @param value4 插值中的第四个位置。
       * @param amount 权重因子。
       * @returns 插值结果。
       */
      __publicField(_MathHelper, "catmullRom", St([Number, Number, Number, Number, Number], function(value1, value2, value3, value4, amount) {
        const amountSquared = amount * amount;
        const amountCubed = amountSquared * amount;
        return 0.5 * (2 * value2 + (value3 - value1) * amount + (2 * value1 - 5 * value2 + 4 * value3 - value4) * amountSquared + (3 * value2 - value1 - 3 * value3 + value4) * amountCubed);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.catmullRom", read, fast])));
      /**
       * 将值限制在指定范围内。
       * @param value 要限制的值。
       * @param min 最小值。如果 value 小于 min，将返回 min。
       * @param max 最大值。如果 value 大于 max，将返回 max。
       * @returns 限制后的值。
       */
      __publicField(_MathHelper, "clamp", St([Number, Number, Number], (value, min, max) => Math.min(Math.max(value, min), max)).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.clamp", read, fast])));
      /**
       * 计算两个值之差的绝对值。
       * @param value1 源值。
       * @param value2 源值。
       * @returns 两个值之差的绝对值。
       */
      __publicField(_MathHelper, "distance", St([Number, Number], (value1, value2) => Math.abs(value1 - value2)).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.distance", read, fast])));
      /**
       * 执行 Hermite 样条插值。
       * @param value1 源位置。
       * @param tangent1 源切线。
       * @param value2 源位置。
       * @param tangent2 源切线。
       * @param amount 权重因子。
       * @returns 插值结果。
       */
      __publicField(_MathHelper, "hermite", St([Number, Number, Number, Number, Number], function(value1, tangent1, value2, tangent2, amount) {
        const sCubed = amount * amount * amount;
        const sSquared = amount * amount;
        return amount === 0 ? value1 : amount === 1 ? value2 : (2 * value1 - 2 * value2 + tangent2 + tangent1) * sCubed + (3 * value2 - 3 * value1 - 2 * tangent1 - tangent2) * sSquared + tangent1 * amount + value1;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.hermite", read, fast])));
      /**
       * 在两个值之间执行线性插值。
       * @param value1 源值。
       * @param value2 源值。
       * @param amount 指示 value2 权重的 0 到 1 之间的值。
       * @returns 插值结果。
       */
      __publicField(_MathHelper, "lerp", St([Number, Number, Number], (value1, value2, amount) => value1 + (value2 - value1) * amount).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.lerp", read, fast])));
      /**
       * 返回两个值中的较大值。
       * @param value1 源值。
       * @param value2 源值。
       * @returns 两个值中的较大值。
       */
      __publicField(_MathHelper, "max", St([Number, Number], (value1, value2) => Math.max(value1, value2)).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.max", read, fast])));
      /**
       * 返回两个值中的较小值。
       * @param value1 源值。
       * @param value2 源值。
       * @returns 两个值中的较小值。
       */
      __publicField(_MathHelper, "min", St([Number, Number], (value1, value2) => Math.min(value1, value2)).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.min", read, fast])));
      /**
       * 使用三次方程计算两个值之间的插值。
       * @param value1 源值。
       * @param value2 源值。
       * @param amount 权重值。
       * @returns 插值结果。
       */
      __publicField(_MathHelper, "smoothStep", St([Number, Number, Number], (value1, value2, amount) => _MathHelper.hermite(value1, 0, value2, 0, __jyoGuard1(_MathHelper, _MathHelper.clamp, amount, 0, 1))).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.smoothStep", read, fast])));
      /**
       * 将弧度转换为角度。
       * @param radians 以弧度表示的角。
       * @returns 角度。
       */
      __publicField(_MathHelper, "toDegrees", St([Number], (radians) => radians * 57.29577793714917).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.toDegrees", read, fast])));
      /**
       * 将角度转换为弧度。
       * @param degrees 以角度表示的角。
       * @returns 弧度。
       */
      __publicField(_MathHelper, "toRadians", St([Number], (degrees) => degrees * 0.017453293).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.toRadians", read, fast])));
      /**
       * 将一个给定角度减小到介于 π 和 -π 的值。
       * @param angle 要减少的角度，以弧度计。
       * @returns 角度减小到介于 π 和 -π 的值。
       */
      __publicField(_MathHelper, "wrapAngle", St([Number], function(angle) {
        const { pi, twoPi } = _MathHelper;
        if (angle > -pi && angle <= pi) return angle;
        angle %= twoPi;
        if (angle <= -pi) return angle + twoPi;
        if (angle > pi) return angle - twoPi;
        return angle;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.wrapAngle", read, fast])));
      /**
       * 判断一个数值是否为 2 的次方。
       * @param value 要判断的数值。
       * @returns 是否为 2 的次方。
       */
      __publicField(_MathHelper, "isPowerOfTwo", St([Number], (value) => Number.isSafeInteger(value) && value > 0 && 2 ** _MathHelper.log2Floor(value) === value).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.isPowerOfTwo", read, fast])));
      /**
       * 计算给定数字的最接近的（为了安全向下取整）多重采样抗锯齿（MSAA）功率值。
       * @param value 指定的值。
       * @returns 最接近的 MSAA 功率值。
       */
      __publicField(_MathHelper, "floorPowerOfTwo", St([Number], function(value) {
        return value <= 1 ? 0 : _MathHelper.previousPowerOfTwo(Math.floor(value));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["20:MathHelper.floorPowerOfTwo", read, fast])));
      MathHelper = _MathHelper;
    }
  });

  // src/projection.ts
  function convention(options) {
    const { handedness = "right", depthRange = "zero-to-one", reverseZ = false } = options;
    if (handedness !== "right" && handedness !== "left") throw new RangeError("\u65E0\u6548\u7684\u6295\u5F71\u624B\u6027\u3002");
    if (depthRange !== "zero-to-one" && depthRange !== "negative-one-to-one") throw new RangeError("\u65E0\u6548\u7684\u6DF1\u5EA6\u8303\u56F4\u3002");
    const min = depthRange === "zero-to-one" ? 0 : -1;
    return {
      /** 手性符号：右手系为 -1，左手系为 1。 */
      sign: handedness === "right" ? -1 : 1,
      /** 映射到 NDC 近端深度值（逆 Z 时为 1）。 */
      zn: reverseZ ? 1 : min,
      /** 映射到 NDC 远端深度值（逆 Z 时为深度范围下限）。 */
      zf: reverseZ ? min : 1
    };
  }
  function checkBounds(left, right, bottom, top) {
    if (![left, right, bottom, top].every(Number.isFinite) || left === right || bottom === top) {
      throw new RangeError("\u6295\u5F71\u8FB9\u754C\u5FC5\u987B\u6709\u9650\uFF0C\u5BBD\u5EA6\u548C\u9AD8\u5EA6\u4E0D\u5F97\u4E3A\u96F6\u3002");
    }
  }
  function perspective(options, near, far, x2, y, cx, cy, out) {
    if (!Number.isFinite(near) || near <= 0 || !(far > near) || !Number.isFinite(far) && far !== Infinity) {
      throw new RangeError("\u900F\u89C6\u6295\u5F71\u9700\u8981 0 < near < far\uFF0Cfar \u53EF\u53D6 Infinity\u3002");
    }
    const { sign, zn, zf } = convention(options);
    const delta = (zf - zn) * near / (far - near);
    const a = zf + delta, b = (zn - zf - delta) * near;
    out.values.set([x2, 0, 0, 0, 0, y, 0, 0, -sign * cx, -sign * cy, sign * a, sign, 0, 0, b, 0]);
    return out;
  }
  var _Projection, Projection;
  var init_projection = __esm({
    "src/projection.ts"() {
      "use strict";
      init_matrix();
      _Projection = class _Projection {
        /**
         * 从垂直视场角构造透视矩阵，默认右手、深度 [0, 1]。
         * @param options 透视参数，包含垂直视场角、宽高比、近远面及投影约定。
         * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
         * @returns 生成的透视投影矩阵（即 `out`）。
         */
        static createPerspective(options, out = new Matrix()) {
          const { fieldOfView, aspectRatio, near, far } = options;
          if (!Number.isFinite(fieldOfView) || fieldOfView <= 0 || fieldOfView >= Math.PI || !Number.isFinite(aspectRatio) || aspectRatio <= 0) {
            throw new RangeError("\u5782\u76F4\u89C6\u573A\u89D2\u5FC5\u987B\u5728 (0, \u03C0)\uFF0C\u5BBD\u9AD8\u6BD4\u5FC5\u987B\u4E3A\u6B63\u6709\u9650\u6570\u3002");
          }
          const y = 1 / Math.tan(fieldOfView / 2);
          return perspective(options, near, far, y / aspectRatio, y, 0, 0, out);
        }
        /**
         * 从近面边界构造偏心透视投影，适用于非对称视锥。
         * @param options 偏心透视参数，包含近裁剪面上的四条边界、近远面及投影约定。
         * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
         * @returns 生成的偏心透视投影矩阵（即 `out`）。
         */
        static createPerspectiveOffCenter(options, out = new Matrix()) {
          const { left, right, bottom, top, near, far } = options;
          checkBounds(left, right, bottom, top);
          const w4 = right - left, h = top - bottom;
          return perspective(options, near, far, 2 * near / w4, 2 * near / h, (left + right) / w4, (bottom + top) / h, out);
        }
        /**
         * 从宽度和高度构造居中正交矩阵。
         * @param options 正交投影参数，包含视体宽度、高度、近远面及投影约定。
         * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
         * @returns 生成的居中正交投影矩阵（即 `out`）。
         */
        static createOrthographic(options, out = new Matrix()) {
          const { width, height } = options;
          return _Projection.createOrthographicOffCenter({ ...options, left: -width / 2, right: width / 2, bottom: -height / 2, top: height / 2 }, out);
        }
        /**
         * 从边界构造偏心正交投影；允许翻转坐标轴。
         * @param options 偏心正交参数，包含四条边界、有限的近远面及投影约定。
         * @param out 可选输出矩阵，默认新建 Matrix；提供时会被原地写入。
         * @returns 生成的偏心正交投影矩阵（即 `out`）。
         */
        static createOrthographicOffCenter(options, out = new Matrix()) {
          const { left, right, bottom, top, near, far } = options;
          checkBounds(left, right, bottom, top);
          if (![near, far].every(Number.isFinite) || near === far) throw new RangeError("\u6B63\u4EA4\u8FD1\u8FDC\u9762\u5FC5\u987B\u6709\u9650\u4E14\u4E0D\u540C\u3002");
          const { sign, zn, zf } = convention(options);
          const w4 = right - left, h = top - bottom, slope = (zf - zn) / (far - near);
          out.values.set([
            2 / w4,
            0,
            0,
            0,
            0,
            2 / h,
            0,
            0,
            0,
            0,
            sign * slope,
            0,
            (right + left) / -w4,
            (top + bottom) / -h,
            zn - near * slope,
            1
          ]);
          return out;
        }
        /**
         * 用视空间平面替换近裁剪面，保留法线指向的半空间。适用于透视或正交矩阵。
         * options 的深度范围、逆 Z 必须与原矩阵一致。返回副本，不改写 projection。
         * @param projection 原始投影矩阵，不会被修改。
         * @param plane 视空间裁剪平面，法线指向保留的半空间（满足 normal·point + d ≥ 0）。
         * @param options 投影约定，需与生成 `projection` 时一致，默认按右手系、深度 [0, 1]、非逆 Z 处理。
         * @returns 修改近裁剪面后的新投影矩阵副本。
         */
        static createObliqueProjection(projection, plane, options = {}) {
          const { zn, zf } = convention(options);
          const { x: x2, y, z: z5 } = plane.normal, d = plane.d;
          if (![x2, y, z5, d].every(Number.isFinite) || Math.hypot(x2, y, z5) === 0) throw new RangeError("\u88C1\u526A\u9762\u6CD5\u7EBF\u65E0\u6548\u3002");
          const inverse = new Matrix();
          if (!Matrix.tryInvert(projection, inverse, 0)) throw new RangeError("\u6295\u5F71\u77E9\u9635\u4E0D\u53EF\u9006\u3002");
          const m = inverse.values;
          const dot2 = (i) => m[i] * x2 + m[i + 1] * y + m[i + 2] * z5 + m[i + 3] * d;
          const distance = Math.abs(dot2(0)) + Math.abs(dot2(4)) + zf * dot2(8) + dot2(12);
          if (!(distance > 0)) throw new RangeError("\u88C1\u526A\u9762\u672A\u4FDD\u7559\u4EFB\u4F55\u8FDC\u9762\u89D2\u70B9\u3002");
          const k = (zf - zn) / distance;
          const result = new Matrix();
          result.values.set(projection.values);
          result.m13 = zn * projection.m14 + k * x2;
          result.m23 = zn * projection.m24 + k * y;
          result.m33 = zn * projection.m34 + k * z5;
          result.m43 = zn * projection.m44 + k * d;
          if (Matrix.isSingular(result, 0)) throw new RangeError("\u88C1\u526A\u9762\u4F7F\u6295\u5F71\u9000\u5316\u3002");
          return result;
        }
        /**
         * 给 NDC 增加 (dx, dy) 抖动，正方向为右、上。若给出视口宽高，偏移按像素计，Y 向下。
         * 只改变 X、Y 裁剪坐标，不改变深度及原矩阵。
         * @param projection 原始投影矩阵，不会被修改。
         * @param dx X 方向抖动量（NDC 单位）；提供视口尺寸时按像素计。
         * @param dy Y 方向抖动量（NDC 单位，向上为正）；提供视口尺寸时按像素计且 Y 向下。
         * @param width 可选视口宽度（像素）；只要 `width` 或 `height` 任一提供，两者都必须为正有限数。
         * @param height 可选视口高度（像素）；只要 `width` 或 `height` 任一提供，两者都必须为正有限数。
         * @returns 增加抖动后的新投影矩阵副本。
         */
        static createJitteredProjection(projection, dx, dy, width, height) {
          if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw new RangeError("\u6296\u52A8\u91CF\u5FC5\u987B\u6709\u9650\u3002");
          if (width !== void 0 || height !== void 0) {
            if (!width || !height || !Number.isFinite(width) || !Number.isFinite(height) || width < 0 || height < 0) {
              throw new RangeError("\u89C6\u53E3\u5BBD\u9AD8\u5FC5\u987B\u4E3A\u6B63\u6709\u9650\u6570\u3002");
            }
            dx *= 2 / width;
            dy *= -2 / height;
          }
          const result = new Matrix();
          const m = result.values;
          m.set(projection.values);
          for (let i = 0; i < 16; i += 4) {
            m[i] += dx * m[i + 3];
            m[i + 1] += dy * m[i + 3];
          }
          return result;
        }
      };
      /**
       * 透视投影简写，等价于 `Projection.createPerspective`。
       * @param options 透视参数。
       * @param out 可选输出矩阵，默认新建 Matrix。
       * @returns 生成的透视投影矩阵。
       */
      __publicField(_Projection, "perspective", _Projection.createPerspective);
      /**
       * 正交投影简写，等价于 `Projection.createOrthographic`。
       * @param options 正交投影参数。
       * @param out 可选输出矩阵，默认新建 Matrix。
       * @returns 生成的正交投影矩阵。
       */
      __publicField(_Projection, "orthographic", _Projection.createOrthographic);
      /**
       * 斜裁剪投影简写，等价于 `Projection.createObliqueProjection`。
       * @param projection 原始投影矩阵。
       * @param plane 视空间裁剪平面。
       * @param options 投影约定，默认按右手系、深度 [0, 1]、非逆 Z 处理。
       * @returns 修改近裁剪面后的新投影矩阵副本。
       */
      __publicField(_Projection, "oblique", _Projection.createObliqueProjection);
      /**
       * 抖动投影简写，等价于 `Projection.createJitteredProjection`。
       * @param projection 原始投影矩阵。
       * @param dx X 方向抖动量。
       * @param dy Y 方向抖动量。
       * @param width 可选视口宽度（像素）。
       * @param height 可选视口高度（像素）。
       * @returns 增加抖动后的新投影矩阵副本。
       */
      __publicField(_Projection, "jitter", _Projection.createJitteredProjection);
      Projection = _Projection;
    }
  });

  // node_modules/@jyostudio/enum/dist/index.js
  function pe4(e) {
    return { [B4]: e };
  }
  function D3(e) {
    if (e === null) return "null";
    if (e === void 0) return "undefined";
    if (typeof e == "string") return e === "*" ? "any" : e === "..." ? "rest" : ye4[e] ?? "unknown";
    if (Array.isArray(e)) return "union";
    if (typeof e == "function") {
      if (e[S2]) return "matcher";
      switch (e) {
        case Number:
          return "number";
        case String:
          return "string";
        case Boolean:
          return "boolean";
        case Symbol:
          return "symbol";
        case BigInt:
          return "bigint";
        case Function:
          return "function";
        case Array:
          return "array";
        case Object:
          return "object";
        default:
          return "class";
      }
    }
    return typeof e == "object" ? B4 in e ? "arrayof" : typeof e[S2] == "function" ? "matcher" : "unknown" : "unknown";
  }
  function ue4(e) {
    return typeof e == "object" && e !== null && !Array.isArray(e) && !(B4 in e) && typeof e[S2] != "function" && Object.prototype.hasOwnProperty.call(e, "params");
  }
  function oe4(e) {
    return typeof e == "object" && e !== null && !Array.isArray(e) && !(B4 in e) && typeof e[S2] != "function" && e.optional === true && Object.prototype.hasOwnProperty.call(e, "type");
  }
  function V2(e) {
    return e == null ? true : typeof e == "string" ? e === "..." ? false : e === "*" ? true : Object.prototype.hasOwnProperty.call(ye4, e) : typeof e == "function" ? true : Array.isArray(e) ? e.every((t) => V2(t)) : typeof e == "object" ? typeof e[S2] == "function" : false;
  }
  function ie4(e, t) {
    return typeof t != "function" || !(x in t) || e == null ? true : ce4 in Object(e) && e[ce4] === t[x];
  }
  function N3(e, t) {
    if (typeof t != "function") return false;
    try {
      return e instanceof t;
    } catch {
      return false;
    }
  }
  function z4(e, t) {
    switch (D3(t)) {
      case "union":
        return t.some((n) => z4(e, n));
      case "number":
        return typeof e == "number";
      case "string":
        return typeof e == "string";
      case "boolean":
        return typeof e == "boolean";
      case "symbol":
        return typeof e == "symbol";
      case "bigint":
        return typeof e == "bigint";
      case "function":
        return typeof e == "function";
      case "array":
        return Array.isArray(e);
      case "null":
        return e === null;
      case "undefined":
        return e === void 0;
      case "arrayof": {
        if (!Array.isArray(e)) return false;
        let n = t[B4];
        return e.every((r) => z4(r, n));
      }
      case "class": {
        if (e === null || typeof e != "object" && typeof e != "function") return false;
        let n = t.prototype;
        return n !== void 0 && Object.getPrototypeOf(e) === n && ie4(e, t);
      }
      default:
        return false;
    }
  }
  function q4(e, t) {
    switch (D3(t)) {
      case "union":
        return t.some((n) => q4(e, n));
      case "any":
        return e !== null;
      case "object":
        return e !== void 0;
      case "typeof-object":
        return typeof e == "object";
      case "string":
        return typeof e == "string" || e === null || N3(e, String);
      case "number":
        return typeof e == "number" || N3(e, Number);
      case "boolean":
        return typeof e == "boolean" || N3(e, Boolean);
      case "symbol":
        return typeof e == "symbol" || N3(e, Symbol);
      case "bigint":
        return typeof e == "bigint" || N3(e, BigInt);
      case "function":
        return typeof e == "function" || e === null;
      case "array":
        return Array.isArray(e) || e === null;
      case "null":
        return e === null;
      case "undefined":
        return e === void 0;
      case "class":
        return e === null || N3(e, t) && ie4(e, t);
      case "matcher":
        return !!t[S2](e);
      case "arrayof": {
        if (e === null) return true;
        if (!Array.isArray(e)) return false;
        let n = t[B4];
        return e.every((r) => q4(r, n));
      }
      default:
        return false;
    }
  }
  function A2(e, t) {
    if (e === t) return true;
    let n = D3(e), r = D3(t);
    if (n === "unknown" || r === "unknown" || n === "rest" || r === "rest") return false;
    if (n === "union") return e.every((u2) => A2(u2, t));
    if (r === "union") return t.some((u2) => A2(e, u2));
    if (n === "arrayof") {
      let u2 = e[B4];
      return r === "arrayof" ? A2(u2, t[B4]) : r === "array" || r === "typeof-object" || r === "object";
    }
    return r === "arrayof" ? n === "null" : r === "object" ? n !== "undefined" && n !== "any" : r === "any" ? Ie4.has(n) : r === "typeof-object" ? n === "typeof-object" || n === "array" || n === "class" || n === "null" : n === "null" ? Re4.has(r) : n === "undefined" ? false : n === "class" ? r === "class" ? typeof e != "function" || typeof t != "function" || x in t && (!(x in e) || e[x] !== t[x]) ? false : e.prototype === t.prototype || J3(e, t) : r === "array" ? J3(e, Array) : false : n === "matcher" ? false : n === r;
  }
  function J3(e, t) {
    if (e === t) return true;
    let n = e.prototype, r = t.prototype;
    if (typeof n != "object" || n === null || typeof r != "object" || r === null) return false;
    try {
      return Object.prototype.isPrototypeOf.call(r, n);
    } catch {
      return false;
    }
  }
  function he4(e, t) {
    return A2(e, t) && A2(t, e);
  }
  function I3(e, t) {
    return A2(e, t) && !A2(t, e);
  }
  function Y4(e) {
    switch (D3(e)) {
      case "number":
      case "string":
      case "boolean":
      case "symbol":
      case "bigint":
      case "function":
      case "array":
      case "object":
      case "typeof-object":
      case "any":
      case "null":
      case "undefined":
        return typeof e?.["\u21C4"] != "function";
      case "union":
        return e.every((t) => Y4(t));
      case "arrayof":
        return Y4(e[B4]);
      default:
        return false;
    }
  }
  function T2(e) {
    switch (D3(e)) {
      case "union":
        return e.map(T2).join("\u3001");
      case "number":
        return "Number";
      case "string":
        return "String";
      case "boolean":
        return "Boolean";
      case "symbol":
        return "Symbol";
      case "bigint":
        return "BigInt";
      case "function":
        return "Function";
      case "array":
        return "Array";
      case "object":
        return "Object";
      case "typeof-object":
        return "Object";
      case "any":
        return "(\u4EFB\u610F)";
      case "null":
        return "null";
      case "undefined":
        return "undefined";
      case "arrayof":
        return `${T2(e[B4])}[]`;
      case "matcher": {
        let t = e?.constructor?.name;
        return t && t !== "Object" ? t : "\u81EA\u5B9A\u4E49\u5339\u914D\u5668";
      }
      case "class":
        return e.name || "(\u533F\u540D\u7C7B)";
      case "rest":
        return "...";
      default:
        return "(\u672A\u77E5)";
    }
  }
  function se2(e) {
    if (e === null) return "null";
    let t = typeof e;
    if (t !== "object" && t !== "function") return t[0].toUpperCase() + t.slice(1);
    if (t === "function") return "Function";
    let n = e.constructor?.name || "Object";
    n = n.split(" ").pop() || n;
    for (let r of ["##INNER_TYPE##", "@@INNER_TYPE@@"]) {
      let u2 = e[r];
      u2 && (n += `<${se2(u2)}>`);
    }
    return n;
  }
  function me4(e, t) {
    let n = [], r = l((u2) => {
      if (Array.isArray(u2)) {
        u2.forEach(r);
        return;
      }
      if (u2 == null) return;
      let o = u2[Te4];
      if (typeof o == "function") try {
        let s2 = o.call(u2, t);
        s2 && n.push(String(s2));
      } catch {
      }
    }, "visit");
    return r(e), n.join(`
`);
  }
  function W4(e) {
    switch (D3(e)) {
      case "union":
        return e.every((t) => W4(t));
      case "arrayof":
        return W4(e[B4]);
      case "class": {
        let t = e;
        return !(typeof t["\u21C4"] == "function" || x in t || t[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance]);
      }
      default:
        return Y4(e);
    }
  }
  function M4(e, t) {
    if (Array.isArray(t)) {
      let n, r;
      for (let u2 of t) {
        let o = M4(e, u2);
        if (o?.kind === 0) return o;
        o && (!n || r === "*" || I3(u2, r)) && (n = o, r = u2);
      }
      return n;
    }
    if (z4(e, t)) return { value: e, kind: 0 };
    if (q4(e, t)) {
      if (typeof e == "object" && e !== null) try {
        switch (D3(t)) {
          case "number":
            e = Number.prototype.valueOf.call(e);
            break;
          case "string":
            e = String.prototype.valueOf.call(e);
            break;
          case "boolean":
            e = Boolean.prototype.valueOf.call(e);
            break;
          case "bigint":
            e = BigInt.prototype.valueOf.call(e);
            break;
          case "symbol":
            e = Symbol.prototype.valueOf.call(e);
            break;
        }
      } catch {
        return;
      }
      return { value: e, kind: 1 };
    }
  }
  function be4(e, t, n, r, u2 = false) {
    let o = M4(e, t);
    if (o || u2) return o;
    let s2 = [];
    function i(c2) {
      Array.isArray(c2) ? c2.forEach(i) : c2 != null && typeof c2["\u21C4"] == "function" && s2.push(c2);
    }
    l(i, "collect"), i(t);
    let y = s2.filter((c2) => Q4.get(c2["\u21C4"])?.(e) !== false);
    if (y.length) return { value: e, kind: 2, execute() {
      let c2 = r.get(n);
      c2 || r.set(n, c2 = /* @__PURE__ */ new Map());
      for (let g of y) {
        if (!c2.has(g)) {
          let a = g["\u21C4"](e), m = a === K2 ? void 0 : M4(a, g);
          c2.set(g, m ? m.value : K2);
        }
        let f = c2.get(g);
        if (f !== K2) return f;
      }
      return K2;
    } };
  }
  function de4(e) {
    return e === "..." ? "..." : ue4(e) ? `...${T2(e.params)}` : oe4(e) ? `${T2(e.type)}?` : T2(e);
  }
  function ge4(e) {
    let t = [], n = false;
    for (let r = 0; r < e.length; r++) {
      let u2 = e[r];
      if (u2 === "...") {
        if (r !== e.length - 1) throw new SyntaxError("... \u5FC5\u987B\u662F\u6700\u540E\u4E00\u4E2A\u53C2\u6570\u3002");
        t.push({ kind: "rest", type: null, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: true });
        continue;
      }
      if (ue4(u2)) {
        if (r !== e.length - 1) throw new SyntaxError("\u5269\u4F59\u53C2\u6570 params \u5FC5\u987B\u662F\u6700\u540E\u4E00\u4E2A\u53C2\u6570\u3002");
        let o = u2.params;
        if (!V2(o)) throw new TypeError("\u5269\u4F59\u53C2\u6570 params \u7684\u5143\u7D20\u7C7B\u578B\u65E0\u6548\u3002");
        t.push({ kind: "rest", type: o, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: false });
        continue;
      }
      if (oe4(u2)) {
        let o = u2.type;
        if (!V2(o)) throw new TypeError("\u53EF\u9009\u53C2\u6570\u7684\u7C7B\u578B\u65E0\u6548\u3002");
        t.push({ kind: "normal", type: o, optional: true, hasDefault: Object.prototype.hasOwnProperty.call(u2, "default"), defaultValue: u2.default, legacyRest: false }), n = true;
        continue;
      }
      if (!V2(u2)) throw new TypeError("\u65E0\u6548\u7684\u7C7B\u578B\u63CF\u8FF0\u7B26\u3002");
      if (n) throw new SyntaxError("\u5FC5\u9009\u53C2\u6570\u4E0D\u80FD\u4F4D\u4E8E\u53EF\u9009\u53C2\u6570\u4E4B\u540E\u3002");
      t.push({ kind: "normal", type: u2, optional: false, hasDefault: false, defaultValue: void 0, legacyRest: false });
    }
    return t;
  }
  function X4(e) {
    let t = ge4(e);
    function n(a) {
      return Array.isArray(a) ? a.map(n) : a;
    }
    l(n, "snapshot");
    for (let a of t) if (a.type = n(a.type), a.hasDefault) {
      let m = M4(a.defaultValue, a.type);
      if (!m) throw new TypeError(`\u9ED8\u8BA4\u503C\u4E0D\u7B26\u5408 ${T2(a.type)}\u3002`);
      a.defaultValue = m.value;
    }
    let r = 0;
    for (; r < t.length && t[r].kind === "normal"; ) r++;
    let u2 = r < t.length ? t[r] : null, o = u2 !== null, s2 = o && u2.kind === "rest" && !u2.legacyRest, i = o && u2.kind === "rest" && u2.legacyRest, y = s2 ? u2.type : null, c2 = 0;
    for (let a of t) a.kind === "normal" && !a.optional && c2++;
    let g = true;
    for (let a of t) if (!(a.kind === "rest" && a.legacyRest) && !W4(a.type)) {
      g = false;
      break;
    }
    let f = e.map(de4).join(", ");
    return { params: t, fixedCount: r, requiredCount: c2, hasRest: o, restTyped: s2, restLegacy: i, restElement: y, cacheable: g, display: f };
  }
  function Z4(e, t) {
    if (e.length !== t.length) return false;
    for (let n = 0; n < e.length; n++) {
      let r = e[n], u2 = t[n];
      if (r.kind !== u2.kind || r.optional !== u2.optional || r.legacyRest !== u2.legacyRest || !r.legacyRest && !he4(r.type, u2.type)) return false;
    }
    return true;
  }
  function ee4(e, t, n, r, u2, o = false) {
    let s2 = n.length;
    if (s2 < e.requiredCount || !e.hasRest && s2 > e.fixedCount) return null;
    let i = { sigIndex: t, finalArgs: [], pending: [], effectiveTypes: [], conversionKinds: [], form: e.hasRest ? "expanded" : "normal", omittedOptional: Math.max(0, e.fixedCount - s2), restElementCount: Math.max(0, s2 - e.fixedCount), restElementType: e.restLegacy ? "*" : e.restElement }, y = r.length, c2 = l((f, a) => {
      let m = be4(n[f], a, f, u2, o);
      if (!m) {
        r.push({ index: f, expected: a });
        return;
      }
      i.finalArgs[f] = m.value, i.effectiveTypes.push(a), i.conversionKinds.push(m.kind), m.execute && i.pending.push({ index: f, expected: a, execute: m.execute });
    }, "accept");
    for (let f = 0; f < e.fixedCount; f++) f < s2 ? c2(f, e.params[f].type) : i.finalArgs.push(e.params[f].defaultValue);
    if (r.length !== y) return null;
    let g = n[e.fixedCount];
    if (e.restTyped && s2 === e.fixedCount + 1 && Array.isArray(g)) {
      let f = [], a = true;
      for (let m = 0; m < g.length; m++) {
        let h = M4(g[m], e.restElement);
        if (!h) break;
        f.push(h.value), h.kind !== 0 && (a = false);
      }
      if (f.length === g.length) return i.form = "normal", i.finalArgs = i.finalArgs.concat(f), i.effectiveTypes.push(pe4(e.restElement)), i.conversionKinds.push(a ? 0 : 1), i.restElementCount = f.length, i;
    }
    for (let f = e.fixedCount; f < s2; f++) e.restLegacy ? (i.finalArgs.push(n[f]), i.effectiveTypes.push("*"), i.conversionKinds.push(1)) : c2(f, e.restElement);
    return r.length === y ? i : null;
  }
  function Ee4(e, t, n, r) {
    if (e === t) return 0;
    if (e === "*") return -1;
    if (t === "*") return 1;
    let u2 = n === 0, o = r === 0;
    if (u2 && !o) return 1;
    if (o && !u2) return -1;
    let s2 = A2(e, t), i = A2(t, e);
    return s2 && !i ? 1 : i && !s2 ? -1 : n !== r ? n < r ? 1 : -1 : 0;
  }
  function Ce3(e, t) {
    let n = e.effectiveTypes.length, r = false, u2 = false, o = false, s2 = false;
    for (let c2 = 0; c2 < n; c2++) {
      let g = e.effectiveTypes[c2], f = t.effectiveTypes[c2];
      I3(g, f) ? (o = true, u2 = true) : I3(f, g) && (s2 = true, r = true);
    }
    if (n === 0 && e.restElementType && t.restElementType) {
      if (I3(e.restElementType, t.restElementType)) return 1;
      if (I3(t.restElementType, e.restElementType)) return -1;
    }
    return !r && o ? 1 : !u2 && s2 ? -1 : 0;
  }
  function ve3(e, t, n) {
    let r = n.length, u2 = false, o = false;
    for (let i = 0; i < r; i++) {
      let y = Ee4(e.effectiveTypes[i], t.effectiveTypes[i], e.conversionKinds[i], t.conversionKinds[i]);
      if (y > 0 ? u2 = true : y < 0 && (o = true), u2 && o) return 0;
    }
    if (u2 && !o) return 1;
    if (o && !u2) return -1;
    if (e.form !== t.form) return e.form === "normal" ? 1 : -1;
    if (e.form === "expanded" && t.form === "expanded" && e.restElementCount !== t.restElementCount) return e.restElementCount < t.restElementCount ? 1 : -1;
    let s2 = Ce3(e, t);
    return s2 !== 0 ? s2 : e.omittedOptional === 0 && t.omittedOptional > 0 ? 1 : t.omittedOptional === 0 && e.omittedOptional > 0 ? -1 : 0;
  }
  function we4(e, t) {
    if (e.length === 0) return null;
    if (e.length === 1) return e[0];
    for (let n = 0; n < e.length; n++) {
      let r = true;
      for (let u2 = 0; u2 < e.length; u2++) if (n !== u2 && ve3(e[n], e[u2], t) <= 0) {
        r = false;
        break;
      }
      if (r) return e[n];
    }
    return null;
  }
  function ke4(e, t, n) {
    if (!e.some((u2) => t.length >= u2.requiredCount && (u2.hasRest || t.length <= u2.fixedCount))) throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u4E0D\u5B58\u5728 ${t.length} \u4E2A\u53C2\u6570\u7684\u91CD\u8F7D\u3002`);
    let r = n.map(({ index: u2, expected: o }) => {
      let s2 = t[u2], i = me4(o, s2);
      return `\u53C2\u6570${u2 + 1}\uFF1A\u9884\u671F ${T2(o)} \u4F46\u5F97\u5230 ${se2(s2)}\u3002` + (i ? `
\u9644\u52A0\u4FE1\u606F\uFF1A
${i}` : "");
    });
    throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u8C03\u7528\u9519\u8BEF
${r.join(`
`) || "\u6CA1\u6709\u4E0E\u53C2\u6570\u5339\u914D\u7684\u91CD\u8F7D\u3002"}`);
  }
  function Fe3(e, t) {
    let n = t.map((r, u2) => `\u5019\u9009 ${u2 + 1}\uFF1A(${e[r.sigIndex].display})`).join(`
`);
    throw new Error(`\u65B9\u6CD5 (\u533F\u540D) \u7684\u8C03\u7528\u5B58\u5728\u6B67\u4E49\uFF0C\u65E0\u6CD5\u786E\u5B9A\u6700\u4F73\u91CD\u8F7D\uFF1A
${n}`);
  }
  function je4(e) {
    if (e === null) return "null";
    let t = typeof e;
    return t === "function" ? null : t !== "object" ? t : Array.isArray(e) || e instanceof Number || e instanceof String || e instanceof Boolean || e instanceof BigInt || e instanceof Symbol ? null : Object.getPrototypeOf(e) ?? ae4;
  }
  function C3(e, t) {
    return typeof t == "string" ? e === null ? t === "null" : typeof e === t : e !== null && typeof e == "object" && !Array.isArray(e) && (Object.getPrototypeOf(e) ?? ae4) === t;
  }
  function te4(e, t) {
    if (e.length !== t.length) return false;
    switch (t.length) {
      case 0:
        return true;
      case 1:
        return C3(t[0], e[0]);
      case 2:
        return C3(t[0], e[0]) && C3(t[1], e[1]);
      case 3:
        return C3(t[0], e[0]) && C3(t[1], e[1]) && C3(t[2], e[2]);
      case 4:
        return C3(t[0], e[0]) && C3(t[1], e[1]) && C3(t[2], e[2]) && C3(t[3], e[3]);
      default:
        return false;
    }
  }
  function ne4(e, t, n) {
    switch (n.length) {
      case 0:
        return e.call(t);
      case 1:
        return e.call(t, n[0]);
      case 2:
        return e.call(t, n[0], n[1]);
      case 3:
        return e.call(t, n[0], n[1], n[2]);
      case 4:
        return e.call(t, n[0], n[1], n[2], n[3]);
      default:
        return Reflect.apply(e, t, n);
    }
  }
  function re4(e) {
    if (e.length > 16) return null;
    let t = 1;
    for (let n = 0; n < e.length; n++) {
      let r = e[n];
      if (t *= 8, r !== null) switch (typeof r) {
        case "number":
          t += 1;
          break;
        case "string":
          t += 2;
          break;
        case "boolean":
          t += 3;
          break;
        case "undefined":
          t += 4;
          break;
        case "bigint":
          t += 5;
          break;
        case "symbol":
          t += 6;
          break;
        default:
          return null;
      }
    }
    return t;
  }
  function Oe4(e) {
    let t = D3(e);
    switch (t) {
      case "number":
      case "string":
      case "boolean":
      case "symbol":
      case "bigint":
      case "null":
      case "undefined":
        return t;
      case "class":
        return e.prototype ?? null;
      default:
        return null;
    }
  }
  function Be2() {
    throw new TypeError("\u91CD\u8F7D\u5DF2\u9500\u6BC1\u3002");
  }
  function H2(e = [], t = [], n) {
    let r, u2, o = new Me2();
    for (let h of e) o.register(h);
    let s2;
    function i() {
      return o ?? Be2();
    }
    l(i, "live");
    function y(h, p) {
      i();
      let b = [], w4 = [], k = /* @__PURE__ */ new Map(), E = s2?.get(p.length), v2 = s2 ? E?.length ?? 0 : e.length;
      for (let j4 = 0; j4 < v2; j4++) {
        let O4 = E ? E[j4] : j4, P3 = ee4(e[O4], O4, p, w4, k);
        P3 && b.push(P3);
      }
      let d = null;
      for (; b.length; ) {
        if (d = we4(b, p), !d) {
          let j4 = b.find((O4) => O4.pending.length);
          j4 || Fe3(e, b), F4(j4) || b.splice(b.indexOf(j4), 1);
          continue;
        }
        if (F4(d)) break;
        b.splice(b.indexOf(d), 1), d = null;
      }
      function F4(j4) {
        for (let O4 of j4.pending) {
          let P3 = O4.execute();
          if (P3 === K2) return w4.push(O4), false;
          j4.finalArgs[O4.index] = P3;
        }
        return j4.pending.length = 0, true;
      }
      if (l(F4, "materialize"), !d) {
        if (n) return ne4(n, h, p);
        ke4(e, p, w4);
      }
      let fe4 = i(), _2 = t[d.sigIndex], L = e[d.sigIndex];
      if (d.conversionKinds.includes(2)) return Reflect.apply(_2, h, d.finalArgs);
      if (!d.omittedOptional) (!L.restTyped || d.form === "expanded") && fe4.remember(p, _2);
      else if (L.cacheable) {
        let j4 = L.params.slice(p.length, L.fixedCount).map((O4) => O4.defaultValue);
        fe4.remember(p, function(...O4) {
          return Reflect.apply(_2, this, O4.concat(j4));
        });
      }
      return Reflect.apply(_2, h, d.finalArgs);
    }
    l(y, "resolve");
    function c2() {
      let h = i().lookup(arguments);
      return h ? ne4(h, this, arguments) : y(this, arguments);
    }
    l(c2, "overloaded");
    function g() {
      if (i(), r) throw new TypeError("\u91CD\u8F7D\u5DF2\u7F16\u8BD1\uFF0C\u4E0D\u80FD\u7EE7\u7EED\u6CE8\u518C\u7B7E\u540D\u6216\u515C\u5E95\u51FD\u6570\u3002");
    }
    l(g, "mutable");
    let f = c2;
    function a(h) {
      return i(), !!n || e.some((p, b) => !!ee4(p, b, [h], [], /* @__PURE__ */ new Map(), true));
    }
    l(a, "accepts"), Q4.set(f, a), f.add = (h, p) => {
      if (g(), !Array.isArray(h)) throw new TypeError("\u53C2\u6570\u7C7B\u578B\u5217\u8868 types \u5FC5\u987B\u662F\u6570\u7EC4\u3002");
      if (typeof p != "function") throw new TypeError("\u5B9E\u73B0\u53C2\u6570 fn \u5FC5\u987B\u662F\u51FD\u6570\u3002");
      let b = X4(h);
      if (e.some((w4) => Z4(w4.params, b.params))) throw new Error("\u5DF2\u5B58\u5728\u6B64\u7B7E\u540D\u7684\u91CD\u8F7D\u3002");
      return i().register(b), e.push(b), t.push(p), f;
    }, f.any = (h) => {
      if (g(), n) throw new Error("\u515C\u5E95\u65B9\u6CD5 any \u51FD\u6570\u5DF2\u5B58\u5728\u3002");
      if (typeof h != "function") throw new TypeError("\u5B9E\u73B0\u53C2\u6570 fn \u5FC5\u987B\u662F\u51FD\u6570\u3002");
      return n = h, f;
    }, f.get = (...h) => {
      i();
      let p = X4(h), b = e.findIndex((w4) => Z4(w4.params, p.params));
      if (b === -1) throw new RangeError(`\u672A\u6CE8\u518C\u7B7E\u540D (${p.display})\u3002`);
      return t[b];
    }, f.clone = () => (i(), H2(e.slice(), t.slice(), n)), f.destroy = () => {
      o && (o.dispose(), o = void 0, r = void 0, s2 = void 0, n = void 0, e.length = 0, t.length = 0, u2 && (u2.length = 0), u2 = void 0);
    };
    function m() {
      let h = e.map((p) => {
        let b = s2?.get(p.fixedCount);
        if (!b || !p.cacheable) return;
        let w4 = /* @__PURE__ */ new Set(), k = [];
        for (let E of b) {
          let v2 = e[E];
          if (!v2.cacheable || v2.hasRest || v2.requiredCount !== p.fixedCount) return;
          for (let d = 0; d < v2.fixedCount; d++) {
            let F4 = v2.params[d].type;
            if (typeof F4 != "function") return;
            if (!w4.has(F4) && (w4.add(F4), F4 !== Number && F4 !== String && F4 !== Boolean && F4 !== BigInt && F4 !== Symbol)) {
              if (b.length > 1) return;
              k.push([E, d]);
            }
          }
        }
        return k;
      });
      return (p, b) => {
        let w4 = e[p], k = h[p];
        if (!(!r || !w4 || !k || w4.fixedCount !== b.length - 2)) {
          for (let E = 0; E < k.length; E++) {
            let [v2, d] = k[E], F4 = e[v2].params[d].type;
            if ("\u21C4" in F4 || S2 in F4 || x in F4 || F4[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance]) return;
          }
          for (let E = 0; E < w4.fixedCount; E++) {
            let v2 = b[E + 2], d = w4.params[E].type;
            if (d === Number ? typeof v2 != "number" : d === String ? typeof v2 != "string" : d === Boolean ? typeof v2 != "boolean" : d === BigInt ? typeof v2 != "bigint" : d === Symbol ? typeof v2 != "symbol" : typeof d != "function" || v2 === null || typeof v2 != "object" || Object.getPrototypeOf(v2) !== d.prototype) return;
          }
          return t[p];
        }
      };
    }
    return l(m, "makeReader"), f.compile = (h, p) => {
      let b = i();
      if (r) return r;
      e.every((k) => !k.hasRest && k.fixedCount === k.requiredCount) && (s2 = /* @__PURE__ */ new Map(), e.forEach((k, E) => {
        let v2 = s2.get(k.fixedCount);
        v2 ? v2.push(E) : s2.set(k.fixedCount, [E]);
      }));
      let w4 = b.specialize(e, t, y);
      return r = w4 ? Object.assign(w4, f) : f, Q4.set(r, a), Object.freeze(f), Object.freeze(r), h === Ne4 && typeof p == "function" && (s2 && e.every((k) => k.cacheable && k.params.every((E) => E.type === Number || E.type === String || E.type === Boolean || E.type === BigInt || E.type === Symbol)) && (u2 = t.slice()), p(r, m(), u2)), r;
    }, f;
  }
  function xe4(...e) {
    if (e.length === 0) return H2();
    if (e.length === 2) {
      let t = H2();
      return t.add(e[0], e[1]), t;
    }
    throw new TypeError("\u521B\u5EFA\u91CD\u8F7D\u65F6\u8BF7\u7559\u7A7A\uFF0C\u6216\u540C\u65F6\u4F20\u5165\u53C2\u6570\u7C7B\u578B\u5217\u8868\u548C\u5B9E\u73B0\u51FD\u6570\uFF08types, fn\uFF09\u3002");
  }
  function Ae4(e) {
    let t = [];
    for (let n of Object.getOwnPropertyNames(e)) {
      if (n === "prototype") continue;
      let r = Reflect.get(e, n);
      r instanceof $4 && t.push(r);
    }
    return t;
  }
  function R2(e, t, n) {
    let r = le4.get(e);
    if (r && (t === "description" || r.primitive) && !r.dynamic.has(t)) {
      let o = r.indexes.get(t);
      if (!o) {
        o = /* @__PURE__ */ new Map();
        for (let s2 of r.members) {
          let i = De4(s2, t);
          Number.isNaN(i) || o.set(i, s2);
        }
        r.indexes.set(t, o);
      }
      return o.get(n) ?? null;
    }
    let u2 = r?.members ?? e.getAll();
    for (let o = u2.length - 1; o >= 0; o--) if (De4(u2[o], t) === n) return u2[o];
    return null;
  }
  function De4(e, t) {
    return t === "valueOf" ? e.valueOf() : e[t];
  }
  function Ve2(e, t) {
    for (let n = e; n && n !== $4.prototype; n = Object.getPrototypeOf(n)) if (Object.hasOwn(n, t)) return true;
    return false;
  }
  var G4, Se4, l, x, ce4, Te4, S2, Ne4, B4, ye4, Re4, Ie4, Q4, K2, ae4, _a5, Me2, Pe4, Ke2, U4, le4, _e5, _t2, _a6, $4, Ye2;
  var init_dist2 = __esm({
    "node_modules/@jyostudio/enum/dist/index.js"() {
      G4 = /* @__PURE__ */ new WeakMap();
      Se4 = Object.defineProperty;
      l = (e, t) => Se4(e, "name", { value: t, configurable: true });
      x = "##INNER_TYPE##";
      ce4 = "@@INNER_TYPE@@";
      Te4 = "##INNER_THROW_FN##";
      S2 = "##INNER_TYPE_FN##";
      Ne4 = "@jyostudio/overload:aot:1";
      B4 = /* @__PURE__ */ Symbol("overload.arrayElement");
      l(pe4, "arrayOf");
      ye4 = { number: "number", string: "string", boolean: "boolean", symbol: "symbol", bigint: "bigint", function: "function", object: "typeof-object", undefined: "undefined" };
      l(D3, "kindOf");
      l(ue4, "isRestDescriptor");
      l(oe4, "isOptionalDescriptor");
      l(V2, "isValidTypeDescriptor");
      Re4 = /* @__PURE__ */ new Set(["string", "function", "array", "object", "typeof-object", "class", "arrayof"]);
      Ie4 = /* @__PURE__ */ new Set(["number", "boolean", "symbol", "bigint", "undefined", "any"]);
      l(ie4, "elementMatches");
      l(N3, "safeInstanceof");
      l(z4, "isExactMatch");
      l(q4, "canConvertBuiltin");
      l(A2, "descriptorSubtype");
      l(J3, "isSubclass");
      l(he4, "descriptorEquivalent");
      l(I3, "typeMoreSpecific");
      l(Y4, "isPureDescriptor");
      l(T2, "typeName");
      l(se2, "valueTypeName");
      l(me4, "collectExtraInfo");
      l(W4, "isCacheableDescriptor");
      Q4 = /* @__PURE__ */ new WeakMap();
      K2 = /* @__PURE__ */ Symbol.for("@jyostudio/overload:no-conversion");
      l(M4, "builtin");
      l(be4, "plan");
      l(de4, "formatParamSpec");
      l(ge4, "normalizeParamSpecs");
      l(X4, "buildSignature");
      l(Z4, "paramsEquivalent");
      l(ee4, "applySignature");
      l(Ee4, "compareConversions");
      l(Ce3, "compareSpecificity");
      l(ve3, "compareCandidates");
      l(we4, "selectBestCandidate");
      l(ke4, "throwResolutionError");
      l(Fe3, "throwAmbiguityError");
      ae4 = /* @__PURE__ */ Symbol("null prototype");
      l(je4, "shape");
      l(C3, "matches");
      l(te4, "hit");
      l(ne4, "invoke");
      l(re4, "primitiveKey");
      l(Oe4, "exactShape");
      Me2 = (_a5 = class {
        constructor() {
          __publicField(this, "first");
          __publicField(this, "others", []);
          __publicField(this, "fallback", /* @__PURE__ */ new Map());
          __publicField(this, "watched", []);
          __publicField(this, "prototypes", []);
          __publicField(this, "enabled", true);
          __publicField(this, "release");
        }
        dispose() {
          this.enabled = false, this.first = void 0, this.others.length = this.watched.length = this.prototypes.length = 0, this.fallback.clear(), this.release?.(), this.release = void 0;
        }
        watch(e) {
          if (Array.isArray(e)) for (let t of e) this.watch(t);
          else typeof e == "function" && !this.watched.includes(e) && (this.watched.push(e), this.prototypes.push(e.prototype));
        }
        register(e) {
          if (this.first = void 0, this.others.length = 0, this.fallback.clear(), this.enabled && (this.enabled = e.cacheable), this.enabled) for (let t of e.params) this.watch(t.type);
        }
        stable() {
          if (!this.enabled) return false;
          for (let e = 0; e < this.watched.length; e++) {
            let t = this.watched[e];
            if (x in t || typeof t["\u21C4"] == "function" || t[S2] || t[Symbol.hasInstance] !== Function.prototype[Symbol.hasInstance] || t.prototype !== this.prototypes[e]) return this.enabled = false, false;
          }
          return true;
        }
        lookup(e) {
          if (this.stable()) {
            if (this.first && te4(this.first.types, e)) return this.first.fn;
            for (let t = 0; t < this.others.length; t++) {
              let n = this.others[t];
              if (te4(n.types, e)) return this.others[t] = this.first, this.first = n, n.fn;
            }
            if (this.fallback.size) {
              let t = re4(e);
              if (t !== null) return this.fallback.get(t);
            }
          }
        }
        insert(e) {
          this.first && this.others.push(this.first), this.first = e;
        }
        remember(e, t) {
          if (!this.enabled) return;
          if (e.length <= 4 && this.others.length < 3) {
            let r = [];
            for (let u2 = 0; u2 < e.length; u2++) {
              let o = je4(e[u2]);
              if (o === null) return;
              r.push(o);
            }
            this.insert({ types: r, fn: t });
            return;
          }
          let n = re4(e);
          n !== null && (this.fallback.size === 8 && this.fallback.delete(this.fallback.keys().next().value), this.fallback.set(n, t));
        }
        specialize(e, t, n) {
          if (!this.stable() || !e.length || e.length > 4) return;
          let r = [];
          for (let [u2, o] of e.entries()) {
            if (o.hasRest || o.requiredCount !== o.fixedCount || o.fixedCount > 4) return;
            let s2 = [];
            for (let i of o.params) {
              let y = Oe4(i.type);
              if (y === null || typeof y != "string" && typeof y != "object") return;
              s2.push(y);
            }
            if (r.some((i) => i.types.length === s2.length && i.types.every((y, c2) => y === s2[c2]))) return;
            r.push({ types: s2, fn: t[u2] });
          }
          this.first = void 0, this.others.length = 0, this.fallback.clear();
          for (let u2 of r) this.insert(u2);
          if (r.length > 1) {
            if (!r.every((o) => o.types.length === 1 || o.types.length === 2)) return;
            let u2 = this;
            return this.release = () => {
              r.length = 0;
            }, function(o, s2) {
              let i = arguments.length;
              if (u2.stable()) for (let y = 0; y < r.length; y++) {
                let c2 = r[y];
                if (!(i !== c2.types.length || !C3(o, c2.types[0]))) {
                  if (i === 1) return c2.fn.call(this, o);
                  if (C3(s2, c2.types[1])) return c2.fn.call(this, o, s2);
                }
              }
              return n(this, arguments);
            };
          }
          return this.template(r[0], e[0], n);
        }
        template(e, t, n) {
          let { types: r } = e, u2 = t.params;
          if (r.length === 2 && typeof r[0] == "object" && r[0] === r[1] && u2[0].type === u2[1].type) {
            if (typeof u2[0].type != "function") return;
            let a = { ctor: u2[0].type, fn: e.fn };
            return this.release = () => {
              a.ctor = a.fn = void 0;
            }, function(m, h) {
              let { ctor: p, fn: b } = a;
              return p && arguments.length === 2 && !(S2 in p) && !(x in p) && p[Symbol.hasInstance] === Function.prototype[Symbol.hasInstance] && m instanceof p && h instanceof p ? b.call(this, m, h) : n(this, arguments);
            };
          }
          let o = e.fn, [s2, i, y, c2] = r;
          this.release = () => {
            o = void 0, s2 = i = y = c2 = ae4;
          };
          let g = r.some((a) => typeof a == "object"), f = this;
          switch (r.length) {
            case 0:
              return function() {
                return o && arguments.length === 0 ? o.call(this) : n(this, arguments);
              };
            case 1:
              return function(a) {
                return o && arguments.length === 1 && (!g || f.stable()) && C3(a, s2) ? o.call(this, a) : n(this, arguments);
              };
            case 2:
              return s2 === "number" && i === "number" ? function(a, m) {
                return o && arguments.length === 2 && typeof a == "number" && typeof m == "number" ? o.call(this, a, m) : n(this, arguments);
              } : function(a, m) {
                return o && arguments.length === 2 && (!g || f.stable()) && C3(a, s2) && C3(m, i) ? o.call(this, a, m) : n(this, arguments);
              };
            case 3:
              return function(a, m, h) {
                return o && arguments.length === 3 && (!g || f.stable()) && C3(a, s2) && C3(m, i) && C3(h, y) ? o.call(this, a, m, h) : n(this, arguments);
              };
            case 4:
              return function(a, m, h, p) {
                return o && arguments.length === 4 && (!g || f.stable()) && C3(a, s2) && C3(m, i) && C3(h, y) && C3(p, c2) ? o.call(this, a, m, h, p) : n(this, arguments);
              };
          }
        }
      }, l(_a5, "DispatchCache"), _a5);
      l(Be2, "destroyed");
      l(H2, "createOverload");
      l(xe4, "overloadFactory");
      Pe4 = xe4;
      Ke2 = Pe4;
      U4 = Ke2;
      le4 = /* @__PURE__ */ new WeakMap();
      $4 = (_a6 = class {
        constructor(t, n = "") {
          __privateAdd(this, _e5);
          __privateAdd(this, _t2);
          if (arguments.length > 2) throw new TypeError("\u6784\u9020\u679A\u4E3E\u6210\u5458\u65F6\u6700\u591A\u53EA\u80FD\u4F20\u5165\u503C\u548C\u63CF\u8FF0\u4E24\u4E2A\u53C2\u6570\u3002");
          if (typeof n != "string") throw new TypeError("\u679A\u4E3E\u6210\u5458\u7684\u63CF\u8FF0\u5FC5\u987B\u662F\u5B57\u7B26\u4E32\u3002");
          arguments.length === 0 && (t = /* @__PURE__ */ Symbol()), __privateSet(this, _e5, t instanceof _a6 ? __privateGet(t, _e5) : t), __privateSet(this, _t2, n);
        }
        get description() {
          return __privateGet(this, _t2);
        }
        get valNumber() {
          try {
            return Number(__privateGet(this, _e5));
          } catch (t) {
            throw t instanceof TypeError ? new TypeError("\u65E0\u6CD5\u5C06\u679A\u4E3E\u6210\u5458\u7684\u5E95\u5C42\u503C\u8F6C\u6362\u4E3A\u6570\u5B57\u3002", { cause: t }) : t;
          }
        }
        get valString() {
          try {
            return String(__privateGet(this, _e5));
          } catch (t) {
            throw t instanceof TypeError ? new TypeError("\u65E0\u6CD5\u5C06\u679A\u4E3E\u6210\u5458\u7684\u5E95\u5C42\u503C\u8F6C\u6362\u4E3A\u5B57\u7B26\u4E32\u3002", { cause: t }) : t;
          }
        }
        get valBoolean() {
          return !!__privateGet(this, _e5);
        }
        get valObject() {
          return Object(__privateGet(this, _e5));
        }
        valueOf() {
          return __privateGet(this, _e5);
        }
        *[Symbol.iterator]() {
          yield __privateGet(this, _e5);
        }
        static set(t) {
          if (arguments.length !== 1 || !t || typeof t != "object") throw new TypeError("\u6CE8\u518C\u6210\u5458\u65F6\u53EA\u80FD\u4F20\u5165\u4E00\u4E2A\u679A\u4E3E\u8868\uFF0C\u4E14\u679A\u4E3E\u8868\u5FC5\u987B\u662F\u5BF9\u8C61\uFF0C\u4E0D\u80FD\u4E3A null\u3002");
          if (!Object.isExtensible(this)) throw new TypeError("\u679A\u4E3E\u7C7B\u5DF2\u51BB\u7ED3\u6216\u4E0D\u53EF\u6269\u5C55\uFF0C\u4E0D\u80FD\u7EE7\u7EED\u6CE8\u518C\u6210\u5458\u3002");
          let n = /* @__PURE__ */ Object.create(null);
          for (let i of Object.keys(t)) {
            if (["set", "define", "getAll", "getByValue", "getByDescription"].includes(i) || Object.getOwnPropertyDescriptor(this, i)?.configurable === false) throw new TypeError(`\u65E0\u6CD5\u6CE8\u518C\u679A\u4E3E\u6210\u5458\u201C${i}\u201D\uFF1A\u540D\u79F0\u4E0E\u679A\u4E3E\u65B9\u6CD5\u6216\u4E0D\u53EF\u914D\u7F6E\u7684\u5C5E\u6027\u51B2\u7A81\u3002`);
            n[i] = { value: new this(Reflect.get(t, i), i), enumerable: true };
          }
          Object.defineProperties(this, n), Object.freeze(this);
          for (let i of Object.values(Object.getOwnPropertyDescriptors(this))) if (i.get) return;
          let r = Ae4(this), u2 = r.every((i) => {
            let y = __privateGet(i, _e5);
            return y == null || ["number", "string", "boolean", "bigint"].includes(typeof y);
          }), o = /* @__PURE__ */ new Set(), s2 = ["description", "valNumber", "valString", "valBoolean", "valueOf"];
          for (let i of s2) for (let y of r) if (Ve2(y, i)) {
            o.add(i);
            break;
          }
          le4.set(this, { members: r, primitive: u2, dynamic: o, indexes: /* @__PURE__ */ new Map() });
        }
        static define(t) {
          let n = this;
          class r extends n {
          }
          return r.set(t), r;
        }
      }, _e5 = new WeakMap(), _t2 = new WeakMap(), __publicField(_a6, "getAll", U4([], function() {
        return le4.get(this)?.members.slice() ?? Ae4(this);
      }).compile("@jyostudio/overload:aot:1", (t, n, r) => G4.set(t, ["0:Enum.getAll", n, r]))), __publicField(_a6, "getByDescription", U4([String], function(t) {
        return R2(this, "description", t);
      }).compile("@jyostudio/overload:aot:1", (t, n, r) => G4.set(t, ["0:Enum.getByDescription", n, r]))), __publicField(_a6, "getByValue", U4().add([Number], function(t) {
        return R2(this, "valNumber", t);
      }).add([String], function(t) {
        return R2(this, "valString", t);
      }).add([Boolean], function(t) {
        return R2(this, "valBoolean", t);
      }).add([_a6], function(t) {
        return this.getByValue(t.valNumber);
      }).add([null], function(t) {
        return R2(this, "valueOf", t);
      }).add([void 0], function(t) {
        return R2(this, "valueOf", t);
      }).add([Object], function(t) {
        return R2(this, "valueOf", t);
      }).compile()), _a6);
      Ye2 = $4;
    }
  });

  // src/containment-type.ts
  var ContainmentType, containment_type_default;
  var init_containment_type = __esm({
    "src/containment-type.ts"() {
      "use strict";
      init_dist2();
      ContainmentType = Ye2.define({
        /**
         * 边界体互不重叠。
         */
        disjoint: 0,
        /**
         * 一个边界体完全包含另一个边界体。
         */
        contains: 1,
        /**
         * 边界体部分重叠。
         */
        intersects: 2
      });
      containment_type_default = ContainmentType;
    }
  });

  // src/plane-intersection-type.ts
  var PlaneIntersectionType, plane_intersection_type_default;
  var init_plane_intersection_type = __esm({
    "src/plane-intersection-type.ts"() {
      "use strict";
      init_dist2();
      PlaneIntersectionType = Ye2.define({
        /**
         * 无交集，边界体位于平面的正半空间。
         */
        front: 0,
        /**
         * 无交集，边界体位于平面的负半空间。
         */
        back: 1,
        /**
         * 边界体与平面相交。
         */
        intersecting: 2
      });
      plane_intersection_type_default = PlaneIntersectionType;
    }
  });

  // src/euler.ts
  var EulerOrder, Euler;
  var init_euler = __esm({
    "src/euler.ts"() {
      "use strict";
      init_quaternion();
      EulerOrder = Object.freeze({
        /** 依次绕局部 X、Y、Z 轴旋转。 */
        XYZ: "XYZ",
        /** 依次绕局部 X、Z、Y 轴旋转。 */
        XZY: "XZY",
        /** 依次绕局部 Y、X、Z 轴旋转。 */
        YXZ: "YXZ",
        /** 依次绕局部 Y、Z、X 轴旋转。 */
        YZX: "YZX",
        /** 依次绕局部 Z、X、Y 轴旋转。 */
        ZXY: "ZXY",
        /** 依次绕局部 Z、Y、X 轴旋转。 */
        ZYX: "ZYX"
      });
      Euler = class {
        /**
         * 构造欧拉角，默认三个角均为零，顺序为 XYZ。
         * @param x 绕 X 轴的旋转角，单位为弧度，默认为 0。
         * @param y 绕 Y 轴的旋转角，单位为弧度，默认为 0。
         * @param z 绕 Z 轴的旋转角，单位为弧度，默认为 0。
         * @param order 内禀旋转顺序，默认为 `EulerOrder.XYZ`；无效顺序会抛出 `RangeError`。
         */
        constructor(x2 = 0, y = 0, z5 = 0, order = EulerOrder.XYZ) {
          this.x = x2;
          this.y = y;
          this.z = z5;
          this.order = order;
          if (!Object.prototype.hasOwnProperty.call(EulerOrder, order)) throw new RangeError("\u65E0\u6548\u7684\u6B27\u62C9\u89D2\u987A\u5E8F");
        }
        /**
         * 将当前欧拉角按其 `order` 指定的内禀顺序转换为单位四元数。
         * @param result 可选的输出四元数；传入时写入该对象并返回它，省略时返回新实例。
         * @returns 转换得到的单位四元数。
         */
        toQuaternion(result) {
          return Quaternion.fromEuler(this, result);
        }
        /**
         * 从旋转四元数提取指定内禀顺序的欧拉角（弧度），万向锁时最后一个角为零。
         * @param value 用于提取欧拉角的旋转四元数。
         * @param order 内禀旋转顺序，默认为 `EulerOrder.XYZ`。
         * @param result 可选的输出欧拉角对象；传入时写入该对象并返回它，省略时返回新实例。
         * @returns 提取得到的欧拉角对象。
         */
        static fromQuaternion(value, order = EulerOrder.XYZ, result) {
          return Quaternion.toEuler(value, order, result);
        }
      };
    }
  });

  // src/quaternion.ts
  function axesFor(order) {
    if (!Object.prototype.hasOwnProperty.call(eulerAxes, order)) throw new RangeError("\u65E0\u6548\u7684\u6B27\u62C9\u89D2\u987A\u5E8F");
    return eulerAxes[order];
  }
  function wrapAngle(angle) {
    if (angle > Math.PI) return angle - 2 * Math.PI;
    if (angle < -Math.PI) return angle + 2 * Math.PI;
    return angle;
  }
  function unitDirection(value) {
    const result = new Vector3();
    return Vector3.tryNormalize(value, result) ? result : void 0;
  }
  function __jyoGuard12(self, current, a0, a1) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "21:Quaternion.normalize" && slot[1](1, arguments);
    return Reflect.apply(kernel || current, self, [a0, a1]);
  }
  var CONSTRUCTOR_SYMBOL, eulerAxes, _w_dec, _z_dec, _y_dec, _x_dec, _x, _init, _y, _z, _w, _Quaternion_static, write_fn, angle_fn, squadControl_fn, _Quaternion, Quaternion, quaternion_default;
  var init_quaternion = __esm({
    "src/quaternion.ts"() {
      "use strict";
      init_jyostudio_overload_bindings();
      init_dist();
      init_decorator();
      init_euler();
      init_matrix();
      init_vector3();
      CONSTRUCTOR_SYMBOL = /* @__PURE__ */ Symbol("constructor");
      eulerAxes = {
        /** XYZ 顺序对应的轴下标与坐标置换符号。 */
        XYZ: [0, 1, 2, 1],
        /** XZY 顺序对应的轴下标与坐标置换符号。 */
        XZY: [0, 2, 1, -1],
        /** YXZ 顺序对应的轴下标与坐标置换符号。 */
        YXZ: [1, 0, 2, -1],
        /** YZX 顺序对应的轴下标与坐标置换符号。 */
        YZX: [1, 2, 0, 1],
        /** ZXY 顺序对应的轴下标与坐标置换符号。 */
        ZXY: [2, 0, 1, 1],
        /** ZYX 顺序对应的轴下标与坐标置换符号。 */
        ZYX: [2, 1, 0, -1]
      };
      _Quaternion = class _Quaternion {
        /**
         * 构造器重载实现，将实参委托给已编译的构造器重载函数。
         * @param params 按重载签名接收的实参列表。
         */
        constructor(...params) {
          __runInitializers(_init, 5, this);
          /**
           * 四元数矢量部分的 x 分量。
           */
          __privateAdd(this, _x, 0);
          /**
           * 四元数矢量部分的 y 分量。
           */
          __privateAdd(this, _y, 0);
          /**
           * 四元数矢量部分的 z 分量。
           */
          __privateAdd(this, _z, 0);
          /**
           * 四元数的旋转（标量）分量。
           */
          __privateAdd(this, _w, 0);
          _Quaternion[CONSTRUCTOR_SYMBOL].apply(this, params);
        }
        /**
         * 返回呈现无旋转的 Quaternion。
         * @returns 单位四元数 (0, 0, 0, 1)。
         */
        static get identity() {
          return new _Quaternion(0, 0, 0, 1);
        }
        /**
         * 获取四元数矢量部分的 x 分量。
         * @returns 四元数矢量部分的 x 分量。
         */
        get x() {
          return __privateGet(this, _x);
        }
        set x(value) {
          __privateSet(this, _x, value);
        }
        /**
         * 获取四元数矢量部分的 y 分量。
         * @returns 四元数矢量部分的 y 分量。
         */
        get y() {
          return __privateGet(this, _y);
        }
        set y(value) {
          __privateSet(this, _y, value);
        }
        /**
         * 获取四元数矢量部分的 z 分量。
         * @returns 四元数矢量部分的 z 分量。
         */
        get z() {
          return __privateGet(this, _z);
        }
        set z(value) {
          __privateSet(this, _z, value);
        }
        /**
         * 获取四元数的旋转（标量）分量。
         * @returns 四元数的旋转（标量）分量。
         */
        get w() {
          return __privateGet(this, _w);
        }
        set w(value) {
          __privateSet(this, _w, value);
        }
        /**
         * 结构化构造函数。
         * @returns 新的 Quaternion 实例。
         */
        static ["##STRUCT_CONSTRUCTOR##"]() {
          return new _Quaternion();
        }
        /**
         * 首次调用时编译并缓存构造器重载，随后按实参列表分发到对应重载。
         * @param params 按构造器重载签名接收的实参列表。
         */
        static [(_x_dec = [Nn(Number)], _y_dec = [Nn(Number)], _z_dec = [Nn(Number)], _w_dec = [Nn(Number)], CONSTRUCTOR_SYMBOL)](...params) {
          _Quaternion[CONSTRUCTOR_SYMBOL] = St().add([], function() {
          }).add([Number, Number, Number, Number], function(x2, y, z5, w4) {
            __privateSet(this, _x, x2);
            __privateSet(this, _y, y);
            __privateSet(this, _z, z5);
            __privateSet(this, _w, w4);
          }).add([Vector3, Number], function(vectorPart, scalarPart) {
            __privateSet(this, _x, vectorPart.x);
            __privateSet(this, _y, vectorPart.y);
            __privateSet(this, _z, vectorPart.z);
            __privateSet(this, _w, scalarPart);
          }).compile();
          return _Quaternion[CONSTRUCTOR_SYMBOL].apply(this, params);
        }
        /**
         * 按 x、y、z、w 的顺序迭代四元数的四个分量。
         * @returns 依次产生四个分量的生成器。
         */
        *[Symbol.iterator]() {
          yield __privateGet(this, _x);
          yield __privateGet(this, _y);
          yield __privateGet(this, _z);
          yield __privateGet(this, _w);
        }
        /**
         * 尝试将四元数归一化并写入 result。长度不大于 epsilon 或分量非有限时返回 false，且不更改 result。
         * @param value 待归一化的源四元数，不会被修改。
         * @param result 接收归一化结果的四元数，可能被原地写入。
         * @param epsilon 判定有效长度的最小阈值，默认值为 0；长度不大于该阈值时判定失败。
         * @returns 归一化成功时返回 true，否则返回 false。
         */
        static tryNormalize(value, result, epsilon = 0) {
          var _a7;
          const scale = Math.max(Math.abs(__privateGet(value, _x)), Math.abs(__privateGet(value, _y)), Math.abs(__privateGet(value, _z)), Math.abs(__privateGet(value, _w)));
          if (!Number.isFinite(scale) || scale === 0) return false;
          const x2 = __privateGet(value, _x) / scale, y = __privateGet(value, _y) / scale, z5 = __privateGet(value, _z) / scale, w4 = __privateGet(value, _w) / scale;
          const length = Math.hypot(x2, y, z5, w4);
          if (!(length > epsilon / scale)) return false;
          __privateMethod(_a7 = _Quaternion, _Quaternion_static, write_fn).call(_a7, result, x2 / length, y / length, z5 / length, w4 / length);
          return true;
        }
        /**
         * 安全归一化；失败时复制 fallback，默认使用单位旋转。result 可与任意输入相同。
         * @param value 待归一化的源四元数。
         * @param fallback 归一化失败时复制的备用四元数；省略时使用单位四元数 (0, 0, 0, 1)。
         * @param result 接收结果的四元数，默认新建实例；允许与任意输入为同一对象。
         * @param epsilon 判定有效长度的最小阈值，默认值为 0。
         * @returns 写入归一化结果或备用值的 result 实例。
         */
        static normalizeSafe(value, fallback, result = new _Quaternion(), epsilon = 0) {
          var _a7, _b;
          if (_Quaternion.tryNormalize(value, result, epsilon)) return result;
          if (fallback) return __privateMethod(_a7 = _Quaternion, _Quaternion_static, write_fn).call(_a7, result, __privateGet(fallback, _x), __privateGet(fallback, _y), __privateGet(fallback, _z), __privateGet(fallback, _w));
          return __privateMethod(_b = _Quaternion, _Quaternion_static, write_fn).call(_b, result, 0, 0, 0, 1);
        }
        /**
         * 求将 from 对准 to 的最短旋转。任一方向无效时返回单位旋转；
         * 反平行时构造确定的单位垂直旋转轴。
         * @param from 起始方向向量，无需预先归一化。
         * @param to 目标方向向量，无需预先归一化。
         * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
         * @returns 表示最短旋转的 result 四元数。
         */
        static fromToRotation(from, to, result = new _Quaternion()) {
          var _a7, _b, _c, _d2;
          const a = unitDirection(from), b = unitDirection(to);
          if (!a || !b) return __privateMethod(_a7 = _Quaternion, _Quaternion_static, write_fn).call(_a7, result, 0, 0, 0, 1);
          const cos = Vector3.dot(a, b);
          if (cos < -0.5) Vector3.add(a, b, b);
          const axis = Vector3.cross(a, b);
          const sin = Math.hypot(axis.x, axis.y, axis.z);
          if (sin <= 8 * Number.EPSILON) {
            if (cos >= 0) return __privateMethod(_b = _Quaternion, _Quaternion_static, write_fn).call(_b, result, 0, 0, 0, 1);
            const normal = Vector3.orthogonal(a);
            return __privateMethod(_c = _Quaternion, _Quaternion_static, write_fn).call(_c, result, normal.x, normal.y, normal.z, 0);
          }
          const half = Math.atan2(sin, cos) / 2, scale = Math.sin(half) / sin;
          return __privateMethod(_d2 = _Quaternion, _Quaternion_static, write_fn).call(_d2, result, axis.x * scale, axis.y * scale, axis.z * scale, Math.cos(half));
        }
        /**
         * 使局部前向 -Z 对准 forward，局部 +Y 对准 up 在垂直平面上的投影。
         * 无效前向返回单位旋转，up 无效或与前向共线时保留最短旋转，不追加侧滚。
         * @param forward 期望的局部 -Z 朝向向量。
         * @param up 期望的局部 +Y 参考方向，默认值为 Vector3.up。
         * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
         * @returns 表示目标朝向的 result 四元数。
         */
        static lookRotation(forward, up = Vector3.up, result = new _Quaternion()) {
          var _a7;
          const direction = unitDirection(forward);
          if (!direction) return __privateMethod(_a7 = _Quaternion, _Quaternion_static, write_fn).call(_a7, result, 0, 0, 0, 1);
          _Quaternion.fromToRotation(Vector3.forward, direction, result);
          const normal = unitDirection(up);
          if (!normal) return result;
          const local = Vector3.transform(normal, _Quaternion.conjugate(result));
          if (Math.hypot(local.x, local.y) <= 1e-12) return result;
          const roll = _Quaternion.createFromAxisAngle(Vector3.unitZ, Math.atan2(-local.x, local.y));
          _Quaternion.multiply(result, roll, result);
          return result;
        }
        /**
         * 欧拉角转四元数的重载实现，支持传入 Euler 对象或 x、y、z 数值参数。
         * @param value Euler 对象或绕 X 轴的旋转角（弧度）。
         * @param y 绕 Y 轴的旋转角（弧度）；当 value 为 Euler 对象时改作可选输出参数 result。
         * @param z 绕 Z 轴的旋转角，仅在数值参数重载中使用。
         * @param order 内禀旋转顺序，仅在数值参数重载中生效，默认值为 EulerOrder.XYZ；传入 Euler 对象时会被 euler.order 覆盖。
         * @param result 可选输出四元数；当 value 为 Euler 对象时由 y 位置传入。
         * @returns 表示对应旋转的 result 四元数；未提供 result 时返回新实例。
         */
        static fromEuler(value, y, z5, order = EulerOrder.XYZ, result) {
          var _a7;
          if (typeof value !== "number") {
            result = y;
            order = value.order;
          }
          const [i, j4, k, sign] = axesFor(order);
          const angles = typeof value === "number" ? [value, y, z5] : [value.x, value.y, value.z];
          const a = angles[i] / 2, b = angles[j4] / 2, c2 = angles[k] / 2;
          const sa = Math.sin(a), sb = Math.sin(b), sc = Math.sin(c2);
          const ca = Math.cos(a), cb = Math.cos(b), cc = Math.cos(c2);
          angles[i] = sa * cb * cc + sign * ca * sb * sc;
          angles[j4] = ca * sb * cc - sign * sa * cb * sc;
          angles[k] = ca * cb * sc + sign * sa * sb * cc;
          return __privateMethod(_a7 = _Quaternion, _Quaternion_static, write_fn).call(_a7, result ?? new _Quaternion(), angles[0], angles[1], angles[2], ca * cb * cc - sign * sa * sb * sc);
        }
        /**
         * 提取指定内禀顺序的欧拉角（弧度）。中间角位于 [-π/2, π/2]，
         * 万向锁时令最后一个角为零，合并旋转到第一个角。
         * @param value 待转换的四元数。
         * @param order 目标内禀旋转顺序，默认值为 EulerOrder.XYZ。
         * @param result 接收欧拉角的 Euler 对象，默认新建实例；会被原地写入。
         * @returns 写入欧拉角并更新 order 的 result 对象。
         */
        static toEuler(value, order = EulerOrder.XYZ, result = new Euler()) {
          const [i, j4, k, sign] = axesFor(order);
          const q5 = _Quaternion.normalizeSafe(value);
          const v2 = [__privateGet(q5, _x), __privateGet(q5, _y), __privateGet(q5, _z)];
          const x2 = sign * v2[i], y = sign * v2[j4], z5 = sign * v2[k];
          const plus = Math.hypot(x2 + z5, __privateGet(q5, _w) + y), minus = Math.hypot(x2 - z5, __privateGet(q5, _w) - y);
          const sum = Math.atan2(x2 + z5, __privateGet(q5, _w) + y), difference = Math.atan2(x2 - z5, __privateGet(q5, _w) - y);
          if (Math.min(plus, minus) <= 8 * Number.EPSILON) {
            v2[i] = wrapAngle(2 * sign * (plus > minus ? sum : difference));
            v2[k] = 0;
          } else {
            v2[i] = wrapAngle(sign * (sum + difference));
            v2[k] = wrapAngle(sign * (sum - difference));
          }
          v2[j4] = 2 * sign * Math.atan2(plus - minus, plus + minus);
          result.x = v2[0];
          result.y = v2[1];
          result.z = v2[2];
          result.order = order;
          return result;
        }
        /**
         * 提取最短旋转的单位轴与弧度角 [0, π]；零角度时取 +X 轴。
         * @param value 待转换的四元数，内部会先安全归一化。
         * @param axis 接收单位旋转轴的 Vector3 对象，默认新建实例；会被原地写入。
         * @returns 包含单位旋转轴与最短旋转角的对象。
         */
        static toAxisAngle(value, axis = new Vector3()) {
          const q5 = _Quaternion.normalizeSafe(value);
          const length = Math.hypot(__privateGet(q5, _x), __privateGet(q5, _y), __privateGet(q5, _z));
          const sign = __privateGet(q5, _w) < 0 ? -1 : 1;
          axis.x = length ? sign * __privateGet(q5, _x) / length : 1;
          axis.y = length ? sign * __privateGet(q5, _y) / length : 0;
          axis.z = length ? sign * __privateGet(q5, _z) / length : 0;
          return {
            /** 单位旋转轴。 */
            axis,
            /** 最短旋转角，单位为弧度，范围 [0, π]。 */
            angle: 2 * Math.atan2(length, Math.abs(__privateGet(q5, _w)))
          };
        }
        /**
         * 返回两个旋转间的最短弧度角 [0, π]；符号相反的四元数表示同一旋转。
         * @param from 起始旋转四元数，无需预先归一化。
         * @param to 目标旋转四元数，无需预先归一化。
         * @returns 两个旋转之间的最短角距离，单位为弧度，范围 [0, π]。
         */
        static angle(from, to) {
          var _a7;
          return __privateMethod(_a7 = _Quaternion, _Quaternion_static, angle_fn).call(_a7, _Quaternion.normalizeSafe(from), _Quaternion.normalizeSafe(to));
        }
        /**
         * 沿最短弧朝目标旋转至多 maxRadiansDelta 弧度，非正步长保持起始方向。
         * @param from 起始旋转四元数。
         * @param to 目标旋转四元数。
         * @param maxRadiansDelta 单次最多旋转的弧度角；不大于 0 时保持起始方向。
         * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
         * @returns 朝目标旋转后的四元数。
         */
        static rotateTowards(from, to, maxRadiansDelta, result = new _Quaternion()) {
          var _a7;
          if (!(maxRadiansDelta > 0)) return _Quaternion.normalizeSafe(from, void 0, result);
          const a = _Quaternion.normalizeSafe(from), b = _Quaternion.normalizeSafe(to);
          const angle = __privateMethod(_a7 = _Quaternion, _Quaternion_static, angle_fn).call(_a7, a, b);
          if (angle <= maxRadiansDelta) return _Quaternion.normalizeSafe(to, void 0, result);
          const start = Math.sin((angle - maxRadiansDelta) / 2);
          const end = Math.sin(maxRadiansDelta / 2) * (_Quaternion.dot(a, b) < 0 ? -1 : 1);
          _Quaternion.multiply(a, start, a);
          _Quaternion.multiply(b, end, b);
          _Quaternion.add(a, b, result);
          return _Quaternion.normalizeSafe(result, void 0, result);
        }
        /**
         * 计算四元数的主对数，实部为模长的自然对数；单位旋转的虚部长度为半角。
         * 负实轴处选 +X 为旋转轴，零或非有限输入返回全零四元数（等价于按单位旋转取对数）。
         * @param value 待求对数的四元数。
         * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
         * @returns 以 (x, y, z) 为虚部、w 为实部的对数四元数；零或非有限输入返回全零四元数。
         */
        static log(value, result = new _Quaternion()) {
          var _a7, _b, _c;
          const scale = Math.max(Math.abs(__privateGet(value, _x)), Math.abs(__privateGet(value, _y)), Math.abs(__privateGet(value, _z)), Math.abs(__privateGet(value, _w)));
          if (scale === 0 || !Number.isFinite(scale)) return __privateMethod(_a7 = _Quaternion, _Quaternion_static, write_fn).call(_a7, result, 0, 0, 0, 0);
          const x2 = __privateGet(value, _x) / scale, y = __privateGet(value, _y) / scale, z5 = __privateGet(value, _z) / scale, w4 = __privateGet(value, _w) / scale;
          const length = Math.hypot(x2, y, z5);
          const real = Math.log(scale) + Math.log(Math.hypot(length, w4));
          if (length === 0) return __privateMethod(_b = _Quaternion, _Quaternion_static, write_fn).call(_b, result, w4 < 0 ? Math.PI : 0, 0, 0, real);
          const angle = Math.atan2(length, w4);
          return __privateMethod(_c = _Quaternion, _Quaternion_static, write_fn).call(_c, result, x2 / length * angle, y / length * angle, z5 / length * angle, real);
        }
        /**
         * 计算四元数指数；纯虚四元数的指数为单位旋转，零的指数为单位四元数。
         * @param value 待求指数的四元数。
         * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
         * @returns 指数映射后的四元数。
         */
        static exp(value, result = new _Quaternion()) {
          var _a7;
          const length = Math.hypot(__privateGet(value, _x), __privateGet(value, _y), __privateGet(value, _z));
          const magnitude = Math.exp(__privateGet(value, _w));
          const scale = length === 0 ? magnitude : magnitude * (Math.sin(length) / length);
          return __privateMethod(_a7 = _Quaternion, _Quaternion_static, write_fn).call(_a7, result, __privateGet(value, _x) * scale, __privateGet(value, _y) * scale, __privateGet(value, _z) * scale, magnitude * Math.cos(length));
        }
        /**
         * 按主对数计算实数次幂 exp(exponent · log(value))，不自动翻转四元数符号。
         * @param value 底数四元数。
         * @param exponent 实数指数。
         * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
         * @returns 按主对数计算得到的幂四元数。
         */
        static pow(value, exponent, result = new _Quaternion()) {
          _Quaternion.log(value, result);
          _Quaternion.multiply(result, exponent, result);
          return _Quaternion.exp(result, result);
        }
        /**
         * 用四个连续、等时间间隔的关键帧构造 q1 到 q2 的球面三次插值段。
         * 返回两端的控制旋转 a、b 和与 q1 同半球的终点 c，供 squad(q1, a, b, c, t) 使用。
         * @param q0 插值段之前的关键帧四元数。
         * @param q1 插值段的起始关键帧四元数。
         * @param q2 插值段的结束关键帧四元数。
         * @param q3 插值段之后的关键帧四元数。
         * @returns 包含两个控制旋转 a、b 与终点 c 的对象。
         */
        static squadSetup(q0, q1, q22, q32) {
          var _a7, _b;
          const previous = _Quaternion.normalizeSafe(q0), start = _Quaternion.normalizeSafe(q1);
          const c2 = _Quaternion.normalizeSafe(q22), next = _Quaternion.normalizeSafe(q32);
          if (_Quaternion.dot(start, previous) < 0) _Quaternion.negate(previous, previous);
          if (_Quaternion.dot(start, c2) < 0) _Quaternion.negate(c2, c2);
          if (_Quaternion.dot(c2, next) < 0) _Quaternion.negate(next, next);
          return {
            /** 起始端控制旋转。 */
            a: __privateMethod(_a7 = _Quaternion, _Quaternion_static, squadControl_fn).call(_a7, previous, start, c2),
            /** 结束端控制旋转。 */
            b: __privateMethod(_b = _Quaternion, _Quaternion_static, squadControl_fn).call(_b, start, c2, next),
            /** 与 q1 对齐到同一半球后的终点旋转。 */
            c: c2
          };
        }
        /**
         * 球面三次插值；amount 从 0 到 1 时自 start 到 c，a、b 是两端的控制旋转。
         * @param start 起始旋转四元数。
         * @param a 起始端控制旋转四元数。
         * @param b 结束端控制旋转四元数。
         * @param c 结束旋转四元数。
         * @param amount 插值参数，0 对应 start，1 对应 c。
         * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
         * @returns 球面三次插值后的单位四元数。
         */
        static squad(start, a, b, c2, amount, result = new _Quaternion()) {
          const ends = _Quaternion.slerp(_Quaternion.normalizeSafe(start), _Quaternion.normalizeSafe(c2), amount);
          const controls = _Quaternion.slerp(_Quaternion.normalizeSafe(a), _Quaternion.normalizeSafe(b), amount);
          _Quaternion.normalizeSafe(ends, void 0, ends);
          _Quaternion.normalizeSafe(controls, void 0, controls);
          _Quaternion.slerp(ends, controls, 2 * amount * (1 - amount), result);
          return _Quaternion.normalizeSafe(result, void 0, result);
        }
        /**
         * 分解为摆动和绕局部 axis 的扭转，使得 value 的旋转等于 multiply(swing, twist)。
         * 轴无效或垂直轴半周旋转导致扭转不唯一时令 twist 为单位旋转。两个输出不能相同。
         * @param value 待分解的旋转四元数。
         * @param axis 扭转所围绕的局部轴向量，无需预先归一化。
         * @param swing 接收摆动分量的四元数，默认新建实例；会被原地写入。
         * @param twist 接收扭转分量的四元数，默认新建实例；会被原地写入，且必须与 swing 为不同对象。
         * @returns 包含摆动分量 swing 与扭转分量 twist 的对象。
         */
        static swingTwist(value, axis, swing = new _Quaternion(), twist = new _Quaternion()) {
          var _a7, _b;
          if (swing === twist) throw new RangeError("\u6446\u52A8\u548C\u626D\u8F6C\u9700\u8981\u4E0D\u540C\u7684\u8F93\u51FA\u5BF9\u8C61");
          const q5 = _Quaternion.normalizeSafe(value), n = unitDirection(axis);
          const projection = n ? n.x * __privateGet(q5, _x) + n.y * __privateGet(q5, _y) + n.z * __privateGet(q5, _z) : 0;
          const length = Math.hypot(__privateGet(q5, _w), projection);
          if (!n || length <= 8 * Number.EPSILON) {
            __privateMethod(_a7 = _Quaternion, _Quaternion_static, write_fn).call(_a7, twist, 0, 0, 0, 1);
          } else {
            const factor = projection / length;
            __privateMethod(_b = _Quaternion, _Quaternion_static, write_fn).call(_b, twist, n.x * factor, n.y * factor, n.z * factor, __privateGet(q5, _w) / length);
          }
          _Quaternion.conjugate(twist, swing);
          _Quaternion.multiply(q5, swing, swing);
          return {
            /** 摆动分量旋转。 */
            swing,
            /** 绕局部轴 axis 的扭转分量旋转。 */
            twist
          };
        }
        /**
         * 在 deltaTime 秒内对恒定的世界空间角速度（弧度/秒）做指数映射积分。
         * 增量左乘当前旋转；负时间反向积分，零或无效增量保持原方向。
         * @param value 起始旋转四元数。
         * @param angularVelocity 世界空间角速度向量，单位为弧度/秒。
         * @param deltaTime 积分时间间隔，单位为秒；为负时反向积分。
         * @param result 接收结果的四元数，默认新建实例；可能被原地写入。
         * @returns 积分后的单位四元数。
         */
        static integrateAngularVelocity(value, angularVelocity, deltaTime, result = new _Quaternion()) {
          _Quaternion.normalizeSafe(value, void 0, result);
          const speed = Math.hypot(angularVelocity.x, angularVelocity.y, angularVelocity.z);
          const angle = deltaTime * speed;
          if (!Number.isFinite(angle) || angle === 0) return result;
          const direction = unitDirection(angularVelocity);
          const delta = _Quaternion.createFromAxisAngle(direction, angle);
          _Quaternion.multiply(delta, result, result);
          return _Quaternion.normalizeSafe(result, void 0, result);
        }
        /**
         * 归一化加权线性混合。将各单位旋转与首个有效、非零权重旋转对齐到同一半球，
         * 跳过无效四元数和非有限权重；无贡献或恰好抵消时返回单位旋转。可原地写回任一输入。
         * @param values 待混合的四元数列表，无效元素会被跳过。
         * @param weights 与 values 一一对应的权重列表，长度必须与 values 相同。
         * @param result 接收结果的四元数，默认新建实例；可原地写回任一输入。
         * @returns 归一化加权混合后的单位四元数；无有效贡献或结果恰好抵消时返回单位旋转。
         */
        static weightedBlend(values, weights, result = new _Quaternion()) {
          var _a7;
          if (values.length !== weights.length) throw new RangeError("\u65CB\u8F6C\u548C\u6743\u91CD\u7684\u6570\u91CF\u5FC5\u987B\u76F8\u540C");
          const current = new _Quaternion();
          let reference;
          let x2 = 0, y = 0, z5 = 0, w4 = 0, scale = 0;
          for (let i = 0; i < values.length; i++) {
            const weight = weights[i];
            if (!Number.isFinite(weight) || weight === 0 || !_Quaternion.tryNormalize(values[i], current)) continue;
            reference ?? (reference = new _Quaternion(__privateGet(current, _x), __privateGet(current, _y), __privateGet(current, _z), __privateGet(current, _w)));
            if (Math.abs(weight) > scale) {
              const factor2 = scale / Math.abs(weight);
              x2 *= factor2;
              y *= factor2;
              z5 *= factor2;
              w4 *= factor2;
              scale = Math.abs(weight);
            }
            const factor = (_Quaternion.dot(reference, current) < 0 ? -weight : weight) / scale;
            x2 += __privateGet(current, _x) * factor;
            y += __privateGet(current, _y) * factor;
            z5 += __privateGet(current, _z) * factor;
            w4 += __privateGet(current, _w) * factor;
          }
          __privateMethod(_a7 = _Quaternion, _Quaternion_static, write_fn).call(_a7, result, x2, y, z5, w4);
          return _Quaternion.normalizeSafe(result, void 0, result);
        }
        /**
         * 轴角转四元数的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 result 时返回新的四元数；提供 result 时原地写入并返回 undefined。
         */
        static createFromAxisAngle(...params) {
          _Quaternion.createFromAxisAngle = St().add([Vector3, Number], function(axis, angle) {
            const x2 = axis.x, y = axis.y, z5 = axis.z;
            const half = angle * 0.5;
            const sin = Math.sin(half);
            const cos = Math.cos(half);
            return new _Quaternion(
              x2 * sin,
              y * sin,
              z5 * sin,
              cos
            );
          }).add([Vector3, Number, _Quaternion], function(axis, angle, result) {
            const x2 = axis.x, y = axis.y, z5 = axis.z;
            const half = angle * 0.5;
            const sin = Math.sin(half);
            const cos = Math.cos(half);
            __privateSet(result, _x, x2 * sin);
            __privateSet(result, _y, y * sin);
            __privateSet(result, _z, z5 * sin);
            __privateSet(result, _w, cos);
          }).compile();
          return _Quaternion.createFromAxisAngle.apply(this, params);
        }
        /**
         * 旋转矩阵转四元数的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 result 时返回新的四元数；提供 result 时原地写入并返回 undefined。
         */
        static createFromRotationMatrix(...params) {
          _Quaternion.createFromRotationMatrix = St().add([Matrix], function(matrix) {
            const scale = matrix.m11 + matrix.m22 + matrix.m33;
            let sqrt, half;
            const result = new _Quaternion();
            if (scale > 0) {
              sqrt = Math.sqrt(scale + 1);
              __privateSet(result, _w, sqrt * 0.5);
              sqrt = 0.5 / sqrt;
              __privateSet(result, _x, (matrix.m23 - matrix.m32) * sqrt);
              __privateSet(result, _y, (matrix.m31 - matrix.m13) * sqrt);
              __privateSet(result, _z, (matrix.m12 - matrix.m21) * sqrt);
            } else if (matrix.m11 >= matrix.m22 && matrix.m11 >= matrix.m33) {
              sqrt = Math.sqrt(1 + matrix.m11 - matrix.m22 - matrix.m33);
              half = 0.5 / sqrt;
              __privateSet(result, _x, 0.5 * sqrt);
              __privateSet(result, _y, (matrix.m12 + matrix.m21) * half);
              __privateSet(result, _z, (matrix.m13 + matrix.m31) * half);
              __privateSet(result, _w, (matrix.m23 - matrix.m32) * half);
            } else if (matrix.m22 > matrix.m33) {
              sqrt = Math.sqrt(1 + matrix.m22 - matrix.m11 - matrix.m33);
              half = 0.5 / sqrt;
              __privateSet(result, _x, (matrix.m21 + matrix.m12) * half);
              __privateSet(result, _y, 0.5 * sqrt);
              __privateSet(result, _z, (matrix.m32 + matrix.m23) * half);
              __privateSet(result, _w, (matrix.m31 - matrix.m13) * half);
            } else {
              sqrt = Math.sqrt(1 + matrix.m33 - matrix.m11 - matrix.m22);
              half = 0.5 / sqrt;
              __privateSet(result, _x, (matrix.m31 + matrix.m13) * half);
              __privateSet(result, _y, (matrix.m32 + matrix.m23) * half);
              __privateSet(result, _z, 0.5 * sqrt);
              __privateSet(result, _w, (matrix.m12 - matrix.m21) * half);
            }
            return result;
          }).add([Matrix, _Quaternion], function(matrix, result) {
            const scale = matrix.m11 + matrix.m22 + matrix.m33;
            let sqrt, half;
            if (scale > 0) {
              sqrt = Math.sqrt(scale + 1);
              __privateSet(result, _w, sqrt * 0.5);
              sqrt = 0.5 / sqrt;
              __privateSet(result, _x, (matrix.m23 - matrix.m32) * sqrt);
              __privateSet(result, _y, (matrix.m31 - matrix.m13) * sqrt);
              __privateSet(result, _z, (matrix.m12 - matrix.m21) * sqrt);
            } else if (matrix.m11 >= matrix.m22 && matrix.m11 >= matrix.m33) {
              sqrt = Math.sqrt(1 + matrix.m11 - matrix.m22 - matrix.m33);
              half = 0.5 / sqrt;
              __privateSet(result, _x, 0.5 * sqrt);
              __privateSet(result, _y, (matrix.m12 + matrix.m21) * half);
              __privateSet(result, _z, (matrix.m13 + matrix.m31) * half);
              __privateSet(result, _w, (matrix.m23 - matrix.m32) * half);
            } else if (matrix.m22 > matrix.m33) {
              sqrt = Math.sqrt(1 + matrix.m22 - matrix.m11 - matrix.m33);
              half = 0.5 / sqrt;
              __privateSet(result, _x, (matrix.m21 + matrix.m12) * half);
              __privateSet(result, _y, 0.5 * sqrt);
              __privateSet(result, _z, (matrix.m32 + matrix.m23) * half);
              __privateSet(result, _w, (matrix.m31 - matrix.m13) * half);
            } else {
              sqrt = Math.sqrt(1 + matrix.m33 - matrix.m11 - matrix.m22);
              half = 0.5 / sqrt;
              __privateSet(result, _x, (matrix.m31 + matrix.m13) * half);
              __privateSet(result, _y, (matrix.m32 + matrix.m23) * half);
              __privateSet(result, _z, 0.5 * sqrt);
              __privateSet(result, _w, (matrix.m12 - matrix.m21) * half);
            }
          }).compile();
          return _Quaternion.createFromRotationMatrix.apply(this, params);
        }
        /**
         * 静态取反运算符 `-` 的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 传入四元数逐分量取反后的新四元数。
         */
        static ["-"](...params) {
          _Quaternion["-"] = St([_Quaternion], function(other) {
            return _Quaternion.negate(other);
          }).compile();
          return _Quaternion["-"].apply(this, params);
        }
        /**
         * 实例加法运算符 `+` 的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前四元数与另一个四元数相加后的新四元数。
         */
        ["+"](...params) {
          _Quaternion.prototype["+"] = St([_Quaternion], function(other) {
            return _Quaternion.add(this, other);
          }).compile();
          return _Quaternion.prototype["+"].apply(this, params);
        }
        /**
         * 实例减法运算符 `-` 的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前四元数减去另一个四元数后的新四元数。
         */
        ["-"](...params) {
          _Quaternion.prototype["-"] = St([_Quaternion], function(other) {
            return _Quaternion.subtract(this, other);
          }).compile();
          return _Quaternion.prototype["-"].apply(this, params);
        }
        /**
         * 实例乘法运算符 `*` 的重载实现，支持与四元数或标量相乘，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 相乘后的新四元数。
         */
        ["*"](...params) {
          _Quaternion.prototype["*"] = St().add([_Quaternion], function(other) {
            return _Quaternion.multiply(this, other);
          }).add([Number], function(scaleFactor) {
            return _Quaternion.multiply(this, scaleFactor);
          }).compile();
          return _Quaternion.prototype["*"].apply(this, params);
        }
        /**
         * 实例除法运算符 `/` 的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前四元数除以另一个四元数后的新四元数。
         */
        ["/"](...params) {
          _Quaternion.prototype["/"] = St([_Quaternion], function(other) {
            return _Quaternion.divide(this, other);
          }).compile();
          return _Quaternion.prototype["/"].apply(this, params);
        }
        /**
         * 实例相等比较运算符 `==` 的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 当 other 为 Quaternion 且四个分量完全相等时返回 true，否则返回 false。
         */
        ["=="](...params) {
          _Quaternion.prototype["=="] = St([_Quaternion], function(other) {
            return this.equals(other);
          }).compile();
          return _Quaternion.prototype["=="].apply(this, params);
        }
        /**
         * 实例不等比较运算符 `!=` 的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 当当前四元数与 other 不相等时返回 true，否则返回 false。
         */
        ["!="](...params) {
          _Quaternion.prototype["!="] = St([_Quaternion], function(other) {
            return !this.equals(other);
          }).compile();
          return _Quaternion.prototype["!="].apply(this, params);
        }
        /**
         * 实例共轭操作的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 无返回值；直接原地将当前实例的 x、y、z 分量取反。
         */
        conjugate(...params) {
          _Quaternion.prototype.conjugate = St([], function() {
            __privateSet(this, _x, -__privateGet(this, _x));
            __privateSet(this, _y, -__privateGet(this, _y));
            __privateSet(this, _z, -__privateGet(this, _z));
          }).compile();
          return _Quaternion.prototype.conjugate.apply(this, params);
        }
        /**
         * 实例长度计算的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前四元数的欧几里得长度。
         */
        length(...params) {
          _Quaternion.prototype.length = St([], function() {
            return Math.sqrt(__privateGet(this, _x) ** 2 + __privateGet(this, _y) ** 2 + __privateGet(this, _z) ** 2 + __privateGet(this, _w) ** 2);
          }).compile();
          return _Quaternion.prototype.length.apply(this, params);
        }
        /**
         * 实例平方长度计算的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前四元数四个分量平方之和。
         */
        lengthSquared(...params) {
          _Quaternion.prototype.lengthSquared = St([], function() {
            return __privateGet(this, _x) ** 2 + __privateGet(this, _y) ** 2 + __privateGet(this, _z) ** 2 + __privateGet(this, _w) ** 2;
          }).compile();
          return _Quaternion.prototype.lengthSquared.apply(this, params);
        }
        /**
         * 实例归一化操作的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 无返回值；直接原地归一化当前实例。
         */
        normalize(...params) {
          _Quaternion.prototype.normalize = St([], function() {
            const num = 1 / Math.sqrt(__privateGet(this, _x) ** 2 + __privateGet(this, _y) ** 2 + __privateGet(this, _z) ** 2 + __privateGet(this, _w) ** 2);
            __privateSet(this, _x, __privateGet(this, _x) * num);
            __privateSet(this, _y, __privateGet(this, _y) * num);
            __privateSet(this, _z, __privateGet(this, _z) * num);
            __privateSet(this, _w, __privateGet(this, _w) * num);
          }).compile();
          return _Quaternion.prototype.normalize.apply(this, params);
        }
        /**
         * 实例相等比较的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 当 other 为 Quaternion 且四个分量完全相等时返回 true，否则返回 false。
         */
        equals(...params) {
          _Quaternion.prototype.equals = St([_Quaternion], function(other) {
            return __privateGet(this, _x) === __privateGet(other, _x) && __privateGet(this, _y) === __privateGet(other, _y) && __privateGet(this, _z) === __privateGet(other, _z) && __privateGet(this, _w) === __privateGet(other, _w);
          }).any(() => false).compile();
          return _Quaternion.prototype.equals.apply(this, params);
        }
        /**
         * 实例字符串化的重载实现，首次调用时编译并缓存重载函数。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前实例的 JSON 字符串表示。
         */
        toString(...params) {
          _Quaternion.prototype.toString = St([], function() {
            return JSON.stringify(this);
          }).compile();
          return _Quaternion.prototype.toString.apply(this, params);
        }
        /**
         * 返回当前 Quaternion 的 JSON 表示形式。
         * @returns 当前 Quaternion 的 JSON 表示形式。
         */
        toJSON() {
          return {
            /** 四元数的 x 分量。 */
            x: __privateGet(this, _x),
            /** 四元数的 y 分量。 */
            y: __privateGet(this, _y),
            /** 四元数的 z 分量。 */
            z: __privateGet(this, _z),
            /** 四元数的 w 分量。 */
            w: __privateGet(this, _w)
          };
        }
      };
      _init = __decoratorStart(null);
      _x = new WeakMap();
      _y = new WeakMap();
      _z = new WeakMap();
      _w = new WeakMap();
      _Quaternion_static = new WeakSet();
      write_fn = function(result, x2, y, z5, w4) {
        __privateSet(result, _x, x2);
        __privateSet(result, _y, y);
        __privateSet(result, _z, z5);
        __privateSet(result, _w, w4);
        return result;
      };
      angle_fn = function(a, b) {
        const diff = Math.hypot(__privateGet(a, _x) - __privateGet(b, _x), __privateGet(a, _y) - __privateGet(b, _y), __privateGet(a, _z) - __privateGet(b, _z), __privateGet(a, _w) - __privateGet(b, _w));
        const sum = Math.hypot(__privateGet(a, _x) + __privateGet(b, _x), __privateGet(a, _y) + __privateGet(b, _y), __privateGet(a, _z) + __privateGet(b, _z), __privateGet(a, _w) + __privateGet(b, _w));
        return 4 * Math.atan2(Math.min(sum, diff), Math.max(sum, diff));
      };
      squadControl_fn = function(previous, current, next) {
        const inverse = _Quaternion.conjugate(current);
        const before = _Quaternion.log(_Quaternion.multiply(inverse, previous));
        const after = _Quaternion.log(_Quaternion.multiply(inverse, next));
        _Quaternion.add(before, after, before);
        _Quaternion.multiply(before, -0.25, before);
        __privateSet(before, _w, 0);
        _Quaternion.exp(before, before);
        _Quaternion.multiply(current, before, before);
        return _Quaternion.normalizeSafe(before, void 0, before);
      };
      __decorateElement(_init, 3, "x", _x_dec, _Quaternion);
      __decorateElement(_init, 3, "y", _y_dec, _Quaternion);
      __decorateElement(_init, 3, "z", _z_dec, _Quaternion);
      __decorateElement(_init, 3, "w", _w_dec, _Quaternion);
      __privateAdd(_Quaternion, _Quaternion_static);
      __decoratorMetadata(_init, _Quaternion);
      /**
       * 将两个四元数逐分量相加。
       * 重载形式包括 (quaternion1, quaternion2) 与带输出参数 result 的三参数形式。
       * @param quaternion1 参与相加的第一个四元数。
       * @param quaternion2 参与相加的第二个四元数。
       * @param result 可选输出四元数；提供时原地写入相加结果。
       * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "add", St().add([_Quaternion, _Quaternion], function(quaternion1, quaternion2) {
        return new _Quaternion(
          __privateGet(quaternion1, _x) + __privateGet(quaternion2, _x),
          __privateGet(quaternion1, _y) + __privateGet(quaternion2, _y),
          __privateGet(quaternion1, _z) + __privateGet(quaternion2, _z),
          __privateGet(quaternion1, _w) + __privateGet(quaternion2, _w)
        );
      }).add([_Quaternion, _Quaternion, _Quaternion], function(quaternion1, quaternion2, result) {
        __privateSet(result, _x, __privateGet(quaternion1, _x) + __privateGet(quaternion2, _x));
        __privateSet(result, _y, __privateGet(quaternion1, _y) + __privateGet(quaternion2, _y));
        __privateSet(result, _z, __privateGet(quaternion1, _z) + __privateGet(quaternion2, _z));
        __privateSet(result, _w, __privateGet(quaternion1, _w) + __privateGet(quaternion2, _w));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.add", read, fast])));
      /**
       * 连接两个 Quaternion；结果中先后呈现了 value1 旋转和 value2 旋转。
       * 重载形式包括 (value1, value2) 与带输出参数 result 的三参数形式。
       * @param value1 序列中的第一个 Quaternion 旋转。
       * @param value2 序列中的第二个 Quaternion 旋转。
       * @param result 可选输出四元数；提供时原地写入连接结果。
       * @returns 未提供 result 时返回新的连接结果四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "concatenate", St().add([_Quaternion, _Quaternion], function(value1, value2) {
        const x1 = __privateGet(value1, _x), y1 = __privateGet(value1, _y), z1 = __privateGet(value1, _z), w1 = __privateGet(value1, _w);
        const x2 = __privateGet(value2, _x), y2 = __privateGet(value2, _y), z22 = __privateGet(value2, _z), w22 = __privateGet(value2, _w);
        return new _Quaternion(
          x2 * w1 + x1 * w22 + (y2 * z1 - z22 * y1),
          y2 * w1 + y1 * w22 + (z22 * x1 - x2 * z1),
          z22 * w1 + z1 * w22 + (x2 * y1 - y2 * x1),
          w22 * w1 - (x2 * x1 + y2 * y1 + z22 * z1)
        );
      }).add([_Quaternion, _Quaternion, _Quaternion], function(value1, value2, result) {
        const x1 = __privateGet(value1, _x), y1 = __privateGet(value1, _y), z1 = __privateGet(value1, _z), w1 = __privateGet(value1, _w);
        const x2 = __privateGet(value2, _x), y2 = __privateGet(value2, _y), z22 = __privateGet(value2, _z), w22 = __privateGet(value2, _w);
        __privateSet(result, _x, x2 * w1 + x1 * w22 + (y2 * z1 - z22 * y1));
        __privateSet(result, _y, y2 * w1 + y1 * w22 + (z22 * x1 - x2 * z1));
        __privateSet(result, _z, z22 * w1 + z1 * w22 + (x2 * y1 - y2 * x1));
        __privateSet(result, _w, w22 * w1 - (x2 * x1 + y2 * y1 + z22 * z1));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.concatenate", read, fast])));
      /**
       * 返回指定 Quaternion 的共轭。
       * 重载形式包括 (value) 与带输出参数 result 的双参数形式。
       * @param value 要求取其共轭的四元数。
       * @param result 可选输出四元数；提供时原地写入共轭结果。
       * @returns 未提供 result 时返回新的共轭四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "conjugate", St().add([_Quaternion], function(value) {
        return new _Quaternion(-__privateGet(value, _x), -__privateGet(value, _y), -__privateGet(value, _z), __privateGet(value, _w));
      }).add([_Quaternion, _Quaternion], function(value, result) {
        __privateSet(result, _x, -__privateGet(value, _x));
        __privateSet(result, _y, -__privateGet(value, _y));
        __privateSet(result, _z, -__privateGet(value, _z));
        __privateSet(result, _w, __privateGet(value, _w));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.conjugate", read, fast])));
      /**
       * 用指定的偏转、俯仰和侧滚角度新建 Quaternion。
       * 重载形式包括 (yaw, pitch, roll) 与带输出参数 result 的四参数形式。
       * @param yaw 绕 y 轴的偏转角度，以弧度计。
       * @param pitch 绕 x 轴的俯仰角度，以弧度计。
       * @param roll 绕 z 轴的侧滚角度，以弧度计。
       * @param result 可选输出四元数；提供时原地写入结果。
       * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "createFromYawPitchRoll", St().add([Number, Number, Number], function(yaw, pitch, roll) {
        const halfRoll = roll * 0.5;
        const halfPitch = pitch * 0.5;
        const halfYaw = yaw * 0.5;
        const sinRoll = Math.sin(halfRoll);
        const cosRoll = Math.cos(halfRoll);
        const sinPitch = Math.sin(halfPitch);
        const cosPitch = Math.cos(halfPitch);
        const sinYaw = Math.sin(halfYaw);
        const cosYaw = Math.cos(halfYaw);
        return new _Quaternion(
          cosYaw * sinPitch * cosRoll + sinYaw * cosPitch * sinRoll,
          sinYaw * cosPitch * cosRoll - cosYaw * sinPitch * sinRoll,
          cosYaw * cosPitch * sinRoll - sinYaw * sinPitch * cosRoll,
          cosYaw * cosPitch * cosRoll + sinYaw * sinPitch * sinRoll
        );
      }).add([Number, Number, Number, _Quaternion], function(yaw, pitch, roll, result) {
        const halfRoll = roll * 0.5;
        const halfPitch = pitch * 0.5;
        const halfYaw = yaw * 0.5;
        const sinRoll = Math.sin(halfRoll);
        const cosRoll = Math.cos(halfRoll);
        const sinPitch = Math.sin(halfPitch);
        const cosPitch = Math.cos(halfPitch);
        const sinYaw = Math.sin(halfYaw);
        const cosYaw = Math.cos(halfYaw);
        __privateSet(result, _x, cosYaw * sinPitch * cosRoll + sinYaw * cosPitch * sinRoll);
        __privateSet(result, _y, sinYaw * cosPitch * cosRoll - cosYaw * sinPitch * sinRoll);
        __privateSet(result, _z, cosYaw * cosPitch * sinRoll - sinYaw * sinPitch * cosRoll);
        __privateSet(result, _w, cosYaw * cosPitch * cosRoll + sinYaw * sinPitch * sinRoll);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.createFromYawPitchRoll", read, fast])));
      /**
       * 用一个 Quaternion 除以另一个 Quaternion。
       * 重载形式包括 (quaternion1, quaternion2) 与带输出参数 result 的三参数形式。
       * @param quaternion1 源 Quaternion。
       * @param quaternion2 除数。
       * @param result 可选输出四元数；提供时原地写入相除结果。
       * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "divide", St().add([_Quaternion, _Quaternion], function(quaternion1, quaternion2) {
        const q1x = __privateGet(quaternion1, _x), q1y = __privateGet(quaternion1, _y), q1z = __privateGet(quaternion1, _z), q1w = __privateGet(quaternion1, _w);
        const q2x = __privateGet(quaternion2, _x), q2y = __privateGet(quaternion2, _y), q2z = __privateGet(quaternion2, _z), q2w = __privateGet(quaternion2, _w);
        const q2MagnitudeSquared = q2x ** 2 + q2y ** 2 + q2z ** 2 + q2w ** 2;
        const inverseQ2Magnitude = 1 / q2MagnitudeSquared;
        const inverseQ2x = -q2x * inverseQ2Magnitude;
        const inverseQ2y = -q2y * inverseQ2Magnitude;
        const inverseQ2z = -q2z * inverseQ2Magnitude;
        const inverseQ2w = q2w * inverseQ2Magnitude;
        const crossProductYz = q1y * inverseQ2z - q1z * inverseQ2y;
        const crossProductZx = q1z * inverseQ2x - q1x * inverseQ2z;
        const crossProductXy = q1x * inverseQ2y - q1y * inverseQ2x;
        const dotProduct = q1x * inverseQ2x + q1y * inverseQ2y + q1z * inverseQ2z;
        return new _Quaternion(
          q1x * inverseQ2w + inverseQ2x * q1w + crossProductYz,
          q1y * inverseQ2w + inverseQ2y * q1w + crossProductZx,
          q1z * inverseQ2w + inverseQ2z * q1w + crossProductXy,
          q1w * inverseQ2w - dotProduct
        );
      }).add([_Quaternion, _Quaternion, _Quaternion], function(quaternion1, quaternion2, result) {
        const q1x = __privateGet(quaternion1, _x), q1y = __privateGet(quaternion1, _y), q1z = __privateGet(quaternion1, _z), q1w = __privateGet(quaternion1, _w);
        const q2x = __privateGet(quaternion2, _x), q2y = __privateGet(quaternion2, _y), q2z = __privateGet(quaternion2, _z), q2w = __privateGet(quaternion2, _w);
        const q2MagnitudeSquared = q2x ** 2 + q2y ** 2 + q2z ** 2 + q2w ** 2;
        const inverseQ2Magnitude = 1 / q2MagnitudeSquared;
        const inverseQ2x = -q2x * inverseQ2Magnitude;
        const inverseQ2y = -q2y * inverseQ2Magnitude;
        const inverseQ2z = -q2z * inverseQ2Magnitude;
        const inverseQ2w = q2w * inverseQ2Magnitude;
        const crossProductYz = q1y * inverseQ2z - q1z * inverseQ2y;
        const crossProductZx = q1z * inverseQ2x - q1x * inverseQ2z;
        const crossProductXy = q1x * inverseQ2y - q1y * inverseQ2x;
        const dotProduct = q1x * inverseQ2x + q1y * inverseQ2y + q1z * inverseQ2z;
        __privateSet(result, _x, q1x * inverseQ2w + inverseQ2x * q1w + crossProductYz);
        __privateSet(result, _y, q1y * inverseQ2w + inverseQ2y * q1w + crossProductZx);
        __privateSet(result, _z, q1z * inverseQ2w + inverseQ2z * q1w + crossProductXy);
        __privateSet(result, _w, q1w * inverseQ2w - dotProduct);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.divide", read, fast])));
      /**
       * 计算两个四元数的点积。
       * @param quaternion1 参与点积运算的第一个四元数。
       * @param quaternion2 参与点积运算的第二个四元数。
       * @returns 两个四元数四个对应分量乘积之和。
       */
      __publicField(_Quaternion, "dot", St().add([_Quaternion, _Quaternion], function(quaternion1, quaternion2) {
        const x1 = __privateGet(quaternion1, _x), y1 = __privateGet(quaternion1, _y), z1 = __privateGet(quaternion1, _z), w1 = __privateGet(quaternion1, _w);
        const x2 = __privateGet(quaternion2, _x), y2 = __privateGet(quaternion2, _y), z22 = __privateGet(quaternion2, _z), w22 = __privateGet(quaternion2, _w);
        return x1 * x2 + y1 * y2 + z1 * z22 + w1 * w22;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.dot", read, fast])));
      /**
       * 返回 Quaternion 的逆四元数。
       * 重载形式包括 (quaternion) 与带输出参数 result 的双参数形式。
       * @param quaternion 源 Quaternion。
       * @param result 可选输出四元数；提供时原地写入逆四元数。
       * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "inverse", St().add([_Quaternion], function(quaternion) {
        const x2 = __privateGet(quaternion, _x), y = __privateGet(quaternion, _y), z5 = __privateGet(quaternion, _z), w4 = __privateGet(quaternion, _w);
        const x22 = x2 * x2, y2 = y * y, z22 = z5 * z5, w22 = w4 * w4;
        const num = 1 / (x22 + y2 + z22 + w22);
        return new _Quaternion(
          -x2 * num,
          -y * num,
          -z5 * num,
          w4 * num
        );
      }).add([_Quaternion, _Quaternion], function(quaternion, result) {
        const x2 = __privateGet(quaternion, _x), y = __privateGet(quaternion, _y), z5 = __privateGet(quaternion, _z), w4 = __privateGet(quaternion, _w);
        const x22 = x2 * x2, y2 = y * y, z22 = z5 * z5, w22 = w4 * w4;
        const num = 1 / (x22 + y2 + z22 + w22);
        __privateSet(result, _x, -x2 * num);
        __privateSet(result, _y, -y * num);
        __privateSet(result, _z, -z5 * num);
        __privateSet(result, _w, w4 * num);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.inverse", read, fast])));
      /**
       * 在两个四元数之间执行线性插值。
       * 重载形式包括 (quaternion1, quaternion2, amount) 与带输出参数 result 的四参数形式。
       * @param quaternion1 源四元数。
       * @param quaternion2 源四元数。
       * @param amount 指示四元数之间的插值距离的值。
       * @param result 可选输出四元数；提供时原地写入插值结果。
       * @returns 未提供 result 时返回新的归一化插值结果；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "lerp", St().add([_Quaternion, _Quaternion, Number], function(quaternion1, quaternion2, amount) {
        const x1 = __privateGet(quaternion1, _x), y1 = __privateGet(quaternion1, _y), z1 = __privateGet(quaternion1, _z), w1 = __privateGet(quaternion1, _w);
        const x2 = __privateGet(quaternion2, _x), y2 = __privateGet(quaternion2, _y), z22 = __privateGet(quaternion2, _z), w22 = __privateGet(quaternion2, _w);
        const weight = 1 - amount;
        const signedAmount = _Quaternion.dot(quaternion1, quaternion2) >= 0 ? amount : -amount;
        const result = new _Quaternion(
          weight * x1 + signedAmount * x2,
          weight * y1 + signedAmount * y2,
          weight * z1 + signedAmount * z22,
          weight * w1 + signedAmount * w22
        );
        __jyoGuard12(_Quaternion, _Quaternion.normalize, result, result);
        return result;
      }).add([_Quaternion, _Quaternion, Number, _Quaternion], function(quaternion1, quaternion2, amount, result) {
        const x1 = __privateGet(quaternion1, _x), y1 = __privateGet(quaternion1, _y), z1 = __privateGet(quaternion1, _z), w1 = __privateGet(quaternion1, _w);
        const x2 = __privateGet(quaternion2, _x), y2 = __privateGet(quaternion2, _y), z22 = __privateGet(quaternion2, _z), w22 = __privateGet(quaternion2, _w);
        const weight = 1 - amount;
        const signedAmount = _Quaternion.dot(quaternion1, quaternion2) >= 0 ? amount : -amount;
        __privateSet(result, _x, weight * x1 + signedAmount * x2);
        __privateSet(result, _y, weight * y1 + signedAmount * y2);
        __privateSet(result, _z, weight * z1 + signedAmount * z22);
        __privateSet(result, _w, weight * w1 + signedAmount * w22);
        _Quaternion.normalize(result, result);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.lerp", read, fast])));
      /**
       * 将四元数与标量或另一个四元数相乘。
       * 重载形式包括 (quaternion1, scaleFactor)、(quaternion1, quaternion2) 及其带输出参数 result 的变体。
       * @param quaternion1 源四元数。
       * @param scaleFactor 标量乘数，用于标量乘法重载。
       * @param quaternion2 右乘的四元数，用于四元数乘法重载。
       * @param result 可选输出四元数；提供时原地写入相乘结果。
       * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "multiply", St().add([_Quaternion, Number], function(quaternion1, scaleFactor) {
        return new _Quaternion(
          __privateGet(quaternion1, _x) * scaleFactor,
          __privateGet(quaternion1, _y) * scaleFactor,
          __privateGet(quaternion1, _z) * scaleFactor,
          __privateGet(quaternion1, _w) * scaleFactor
        );
      }).add([_Quaternion, Number, _Quaternion], function(quaternion1, scaleFactor, result) {
        __privateSet(result, _x, __privateGet(quaternion1, _x) * scaleFactor);
        __privateSet(result, _y, __privateGet(quaternion1, _y) * scaleFactor);
        __privateSet(result, _z, __privateGet(quaternion1, _z) * scaleFactor);
        __privateSet(result, _w, __privateGet(quaternion1, _w) * scaleFactor);
      }).add([_Quaternion, _Quaternion], function(quaternion1, quaternion2) {
        const x1 = __privateGet(quaternion1, _x), y1 = __privateGet(quaternion1, _y), z1 = __privateGet(quaternion1, _z), w1 = __privateGet(quaternion1, _w);
        const x2 = __privateGet(quaternion2, _x), y2 = __privateGet(quaternion2, _y), z22 = __privateGet(quaternion2, _z), w22 = __privateGet(quaternion2, _w);
        const yz = y1 * z22 - z1 * y2;
        const zx = z1 * x2 - x1 * z22;
        const xy = x1 * y2 - y1 * x2;
        const xyz2 = x1 * x2 + y1 * y2 + z1 * z22;
        return new _Quaternion(
          x1 * w22 + x2 * w1 + yz,
          y1 * w22 + y2 * w1 + zx,
          z1 * w22 + z22 * w1 + xy,
          w1 * w22 - xyz2
        );
      }).add([_Quaternion, _Quaternion, _Quaternion], function(quaternion1, quaternion2, result) {
        const x1 = __privateGet(quaternion1, _x), y1 = __privateGet(quaternion1, _y), z1 = __privateGet(quaternion1, _z), w1 = __privateGet(quaternion1, _w);
        const x2 = __privateGet(quaternion2, _x), y2 = __privateGet(quaternion2, _y), z22 = __privateGet(quaternion2, _z), w22 = __privateGet(quaternion2, _w);
        const yz = y1 * z22 - z1 * y2;
        const zx = z1 * x2 - x1 * z22;
        const xy = x1 * y2 - y1 * x2;
        const xyz2 = x1 * x2 + y1 * y2 + z1 * z22;
        __privateSet(result, _x, x1 * w22 + x2 * w1 + yz);
        __privateSet(result, _y, y1 * w22 + y2 * w1 + zx);
        __privateSet(result, _z, z1 * w22 + z22 * w1 + xy);
        __privateSet(result, _w, w1 * w22 - xyz2);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.multiply", read, fast])));
      /**
       * 对四元数每个组件的符号取反。
       * 重载形式包括 (quaternion) 与带输出参数 result 的双参数形式。
       * @param quaternion 源四元数。
       * @param result 可选输出四元数；提供时原地写入取反结果。
       * @returns 未提供 result 时返回新的取反结果四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "negate", St().add([_Quaternion], function(quaternion) {
        return new _Quaternion(-__privateGet(quaternion, _x), -__privateGet(quaternion, _y), -__privateGet(quaternion, _z), -__privateGet(quaternion, _w));
      }).add([_Quaternion, _Quaternion], function(quaternion, result) {
        __privateSet(result, _x, -__privateGet(quaternion, _x));
        __privateSet(result, _y, -__privateGet(quaternion, _y));
        __privateSet(result, _z, -__privateGet(quaternion, _z));
        __privateSet(result, _w, -__privateGet(quaternion, _w));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.negate", read, fast])));
      /**
       * 以四元数的长度除四元数的每个组件。
       * 重载形式包括 (quaternion) 与带输出参数 result 的双参数形式。
       * @param quaternion 源四元数。
       * @param result 可选输出四元数；提供时原地写入归一化结果。
       * @returns 未提供 result 时返回新的归一化结果四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "normalize", St().add([_Quaternion], function(quaternion) {
        const factor = 1 / Math.sqrt(__privateGet(quaternion, _x) ** 2 + __privateGet(quaternion, _y) ** 2 + __privateGet(quaternion, _z) ** 2 + __privateGet(quaternion, _w) ** 2);
        return new _Quaternion(
          __privateGet(quaternion, _x) * factor,
          __privateGet(quaternion, _y) * factor,
          __privateGet(quaternion, _z) * factor,
          __privateGet(quaternion, _w) * factor
        );
      }).add([_Quaternion, _Quaternion], function(quaternion, result) {
        const factor = 1 / Math.sqrt(__privateGet(quaternion, _x) ** 2 + __privateGet(quaternion, _y) ** 2 + __privateGet(quaternion, _z) ** 2 + __privateGet(quaternion, _w) ** 2);
        __privateSet(result, _x, __privateGet(quaternion, _x) * factor);
        __privateSet(result, _y, __privateGet(quaternion, _y) * factor);
        __privateSet(result, _z, __privateGet(quaternion, _z) * factor);
        __privateSet(result, _w, __privateGet(quaternion, _w) * factor);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.normalize", read, fast])));
      /**
       * 使用球面线性插值计算两个四元数之间的插值。
       * 重载形式包括 (quaternion1, quaternion2, amount) 与带输出参数 result 的四参数形式。
       * @param quaternion1 源四元数。
       * @param quaternion2 源四元数。
       * @param amount 指示要在四元数之间插入多远距离的值。
       * @param result 可选输出四元数；提供时原地写入插值结果。
       * @returns 未提供 result 时返回新的插值结果四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "slerp", St().add([_Quaternion, _Quaternion, Number], function(quaternion1, quaternion2, amount) {
        const x1 = __privateGet(quaternion1, _x), y1 = __privateGet(quaternion1, _y), z1 = __privateGet(quaternion1, _z), w1 = __privateGet(quaternion1, _w);
        const x2 = __privateGet(quaternion2, _x), y2 = __privateGet(quaternion2, _y), z22 = __privateGet(quaternion2, _z), w22 = __privateGet(quaternion2, _w);
        let dotProduct = _Quaternion.dot(quaternion1, quaternion2);
        const isNegative = dotProduct < 0;
        dotProduct = isNegative ? -dotProduct : dotProduct;
        let scale0, scale1;
        if (dotProduct > 0.999999) {
          scale1 = 1 - amount;
          scale0 = isNegative ? -amount : amount;
        } else {
          const angle = Math.acos(dotProduct);
          const sinAngle = 1 / Math.sin(angle);
          scale1 = Math.sin((1 - amount) * angle) * sinAngle;
          scale0 = Math.sin(amount * angle) * sinAngle;
          isNegative && (scale0 = -scale0);
        }
        return new _Quaternion(
          scale1 * x1 + scale0 * x2,
          scale1 * y1 + scale0 * y2,
          scale1 * z1 + scale0 * z22,
          scale1 * w1 + scale0 * w22
        );
      }).add([_Quaternion, _Quaternion, Number, _Quaternion], function(quaternion1, quaternion2, amount, result) {
        const x1 = __privateGet(quaternion1, _x), y1 = __privateGet(quaternion1, _y), z1 = __privateGet(quaternion1, _z), w1 = __privateGet(quaternion1, _w);
        const x2 = __privateGet(quaternion2, _x), y2 = __privateGet(quaternion2, _y), z22 = __privateGet(quaternion2, _z), w22 = __privateGet(quaternion2, _w);
        let dotProduct = _Quaternion.dot(quaternion1, quaternion2);
        const isNegative = dotProduct < 0;
        dotProduct = isNegative ? -dotProduct : dotProduct;
        let scale0, scale1;
        if (dotProduct > 0.999999) {
          scale1 = 1 - amount;
          scale0 = isNegative ? -amount : amount;
        } else {
          const angle = Math.acos(dotProduct);
          const sinAngle = 1 / Math.sin(angle);
          scale1 = Math.sin((1 - amount) * angle) * sinAngle;
          scale0 = Math.sin(amount * angle) * sinAngle;
          isNegative && (scale0 = -scale0);
        }
        __privateSet(result, _x, scale1 * x1 + scale0 * x2);
        __privateSet(result, _y, scale1 * y1 + scale0 * y2);
        __privateSet(result, _z, scale1 * z1 + scale0 * z22);
        __privateSet(result, _w, scale1 * w1 + scale0 * w22);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.slerp", read, fast])));
      /**
       * 将一个四元数减去另一个四元数。
       * 重载形式包括 (quaternion1, quaternion2) 与带输出参数 result 的三参数形式。
       * @param quaternion1 源四元数。
       * @param quaternion2 源四元数。
       * @param result 可选输出四元数；提供时原地写入相减结果。
       * @returns 未提供 result 时返回新的结果四元数；提供 result 时原地写入并返回 void。
       */
      __publicField(_Quaternion, "subtract", St().add([_Quaternion, _Quaternion], function(quaternion1, quaternion2) {
        return new _Quaternion(
          __privateGet(quaternion1, _x) - __privateGet(quaternion2, _x),
          __privateGet(quaternion1, _y) - __privateGet(quaternion2, _y),
          __privateGet(quaternion1, _z) - __privateGet(quaternion2, _z),
          __privateGet(quaternion1, _w) - __privateGet(quaternion2, _w)
        );
      }).add([_Quaternion, _Quaternion, _Quaternion], function(quaternion1, quaternion2, result) {
        __privateSet(result, _x, __privateGet(quaternion1, _x) - __privateGet(quaternion2, _x));
        __privateSet(result, _y, __privateGet(quaternion1, _y) - __privateGet(quaternion2, _y));
        __privateSet(result, _z, __privateGet(quaternion1, _z) - __privateGet(quaternion2, _z));
        __privateSet(result, _w, __privateGet(quaternion1, _w) - __privateGet(quaternion2, _w));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["21:Quaternion.subtract", read, fast])));
      Quaternion = _Quaternion;
      quaternion_default = Quaternion;
    }
  });

  // src/vector3.ts
  var CONSTRUCTOR_SYMBOL2, _z_dec2, _y_dec2, _x_dec2, _x2, _init2, _y2, _z2, _Vector3_static, write_fn2, angle_fn2, resolve_fn, interpolate_fn, _Vector3, Vector3, vector3_default;
  var init_vector3 = __esm({
    "src/vector3.ts"() {
      "use strict";
      init_jyostudio_overload_bindings();
      init_list();
      init_compute_context();
      init_buffers();
      init_list2();
      init_dist();
      init_decorator();
      init_math_helper();
      init_matrix();
      init_quaternion();
      init_vector2();
      CONSTRUCTOR_SYMBOL2 = /* @__PURE__ */ Symbol("constructor");
      _Vector3 = class _Vector3 {
        /**
         * 构造器实现：对常见三数值签名直接赋值，其余情况分派到重载构造函数。
         * @param params 按重载签名接收的实参列表。
         */
        constructor(...params) {
          __runInitializers(_init2, 5, this);
          /**
           * 矢量 x 分量的内部存储值。
           */
          __privateAdd(this, _x2, 0);
          /**
           * 矢量 y 分量的内部存储值。
           */
          __privateAdd(this, _y2, 0);
          /**
           * 矢量 z 分量的内部存储值。
           */
          __privateAdd(this, _z2, 0);
          if (params.length === 3 && typeof params[0] === "number" && typeof params[1] === "number" && typeof params[2] === "number") {
            __privateSet(this, _x2, params[0]);
            __privateSet(this, _y2, params[1]);
            __privateSet(this, _z2, params[2]);
            return;
          }
          _Vector3[CONSTRUCTOR_SYMBOL2].apply(this, params);
        }
        /**
         * 同步变换连续数组或带步长的缓冲区，允许原地写入。
         * @param source 源向量缓冲区或连续数值数组。
         * @param matrix 要应用的变换矩阵。
         * @param destination 接收变换结果的目标缓冲区或数组。
         * @returns 写入结果后的目标缓冲区或数组，即 `destination`。
         */
        static transformBatch(source2, matrix, destination) {
          transformBatch(3, source2, matrix, destination, false);
          return destination;
        }
        /**
         * 可在 WebGPU 上执行的异步版本；完成前不要改写输入或输出。
         * @param source 源向量缓冲区或连续数值数组。
         * @param matrix 要应用的变换矩阵。
         * @param destination 接收变换结果的目标缓冲区或数组。
         * @returns 解析为写入结果后的目标缓冲区或数组，即 `destination`。
         */
        static async transformBatchAsync(source2, matrix, destination) {
          await transformBatch(3, source2, matrix, destination, true);
          return destination;
        }
        /**
         * 返回右手坐标系中指向后方 (0, 0, 1) 的单位矢量副本。
         * @returns 新建的 (0, 0, 1) 单位矢量。
         */
        static get backward() {
          return new _Vector3(0, 0, 1);
        }
        /**
         * 返回指向下方 (0, −1, 0) 的单位矢量副本。
         * @returns 新建的 (0, −1, 0) 单位矢量。
         */
        static get down() {
          return new _Vector3(0, -1, 0);
        }
        /**
         * 返回右手坐标系中指向前方 (0, 0, −1) 的单位矢量副本。
         * @returns 新建的 (0, 0, −1) 单位矢量。
         */
        static get forward() {
          return new _Vector3(0, 0, -1);
        }
        /**
         * 返回指向左方 (−1, 0, 0) 的单位矢量副本。
         * @returns 新建的 (−1, 0, 0) 单位矢量。
         */
        static get left() {
          return new _Vector3(-1, 0, 0);
        }
        /**
         * 返回三个分量均为 1 的矢量副本。
         * @returns 新建的 (1, 1, 1) 矢量。
         */
        static get one() {
          return new _Vector3(1, 1, 1);
        }
        /**
         * 返回指向右方 (1, 0, 0) 的单位矢量副本。
         * @returns 新建的 (1, 0, 0) 单位矢量。
         */
        static get right() {
          return new _Vector3(1, 0, 0);
        }
        /**
         * 返回 X 轴单位矢量 (1, 0, 0) 的副本。
         * @returns 新建的 (1, 0, 0) 单位矢量。
         */
        static get unitX() {
          return new _Vector3(1, 0, 0);
        }
        /**
         * 返回 Y 轴单位矢量 (0, 1, 0) 的副本。
         * @returns 新建的 (0, 1, 0) 单位矢量。
         */
        static get unitY() {
          return new _Vector3(0, 1, 0);
        }
        /**
         * 返回 Z 轴单位矢量 (0, 0, 1) 的副本。
         * @returns 新建的 (0, 0, 1) 单位矢量。
         */
        static get unitZ() {
          return new _Vector3(0, 0, 1);
        }
        /**
         * 返回指向上方 (0, 1, 0) 的单位矢量副本。
         * @returns 新建的 (0, 1, 0) 单位矢量。
         */
        static get up() {
          return new _Vector3(0, 1, 0);
        }
        /**
         * 返回所有分量均为零的零矢量副本。
         * @returns 新建的 (0, 0, 0) 矢量。
         */
        static get zero() {
          return new _Vector3(0, 0, 0);
        }
        /**
         * 获取矢量的 x 分量。
         * @returns x 分量。
         */
        get x() {
          return __privateGet(this, _x2);
        }
        set x(value) {
          __privateSet(this, _x2, value);
        }
        /**
         * 获取矢量的 y 分量。
         * @returns y 分量。
         */
        get y() {
          return __privateGet(this, _y2);
        }
        set y(value) {
          __privateSet(this, _y2, value);
        }
        /**
         * 获取矢量的 z 分量。
         * @returns z 分量。
         */
        get z() {
          return __privateGet(this, _z2);
        }
        set z(value) {
          __privateSet(this, _z2, value);
        }
        /**
         * 结构化构造函数，用于结构化克隆时创建默认实例。
         * @returns 三个分量均为零的 Vector3 实例。
         */
        static ["##STRUCT_CONSTRUCTOR##"]() {
          return _Vector3.zero;
        }
        /**
         * 构造器重载分派：编译并缓存参数签名到初始化逻辑的映射。
         * @param params 传给构造函数的实参列表。
         */
        static [(_x_dec2 = [Nn(Number)], _y_dec2 = [Nn(Number)], _z_dec2 = [Nn(Number)], CONSTRUCTOR_SYMBOL2)](...params) {
          _Vector3[CONSTRUCTOR_SYMBOL2] = St().add([], function() {
          }).add([Number], function(value) {
            __privateSet(this, _x2, value);
            __privateSet(this, _y2, value);
            __privateSet(this, _z2, value);
          }).add([Number, Number, Number], function(x2, y, z5) {
            __privateSet(this, _x2, x2);
            __privateSet(this, _y2, y);
            __privateSet(this, _z2, z5);
          }).add([Vector2, Number], function(value, z5) {
            __privateSet(this, _x2, value.x);
            __privateSet(this, _y2, value.y);
            __privateSet(this, _z2, z5);
          }).compile();
          return _Vector3[CONSTRUCTOR_SYMBOL2].apply(this, params);
        }
        /**
         * 依次迭代矢量的 x、y、z 分量。
         * @returns 依次产生 x、y、z 分量的迭代器。
         */
        *[Symbol.iterator]() {
          yield __privateGet(this, _x2);
          yield __privateGet(this, _y2);
          yield __privateGet(this, _z2);
        }
        /**
         * 读取 xy 分量的独立副本；修改副本不影响当前向量。
         * @returns 由当前 x、y 分量组成的新 Vector2。
         */
        get xy() {
          return new Vector2(__privateGet(this, _x2), __privateGet(this, _y2));
        }
        /**
         * 设置 x、y 分量，仅修改这两个分量并保持 z 不变。
         * @param value 提供新 x、y 分量的二维矢量。
         */
        set xy(value) {
          __privateSet(this, _x2, value.x);
          __privateSet(this, _y2, value.y);
        }
        /**
         * 读取 xz 分量的独立副本；修改副本不影响当前向量。
         * @returns 由当前 x、z 分量组成的新 Vector2。
         */
        get xz() {
          return new Vector2(__privateGet(this, _x2), __privateGet(this, _z2));
        }
        /**
         * 设置 x、z 分量，仅修改这两个分量并保持 y 不变。
         * @param value 提供新分量的二维矢量：`value.x` 写入 x，`value.y` 写入 z。
         */
        set xz(value) {
          __privateSet(this, _x2, value.x);
          __privateSet(this, _z2, value.y);
        }
        /**
         * 读取 yz 分量的独立副本；修改副本不影响当前向量。
         * @returns 由当前 y、z 分量组成的新 Vector2。
         */
        get yz() {
          return new Vector2(__privateGet(this, _y2), __privateGet(this, _z2));
        }
        /**
         * 设置 y、z 分量，仅修改这两个分量并保持 x 不变。
         * @param value 提供新分量的二维矢量：`value.x` 写入 y，`value.y` 写入 z。
         */
        set yz(value) {
          __privateSet(this, _y2, value.x);
          __privateSet(this, _z2, value.y);
        }
        /**
         * 读取 xyz 分量的独立副本；修改副本不影响当前向量。
         * @returns 由当前 x、y、z 分量组成的新 Vector3。
         */
        get xyz() {
          return new _Vector3(__privateGet(this, _x2), __privateGet(this, _y2), __privateGet(this, _z2));
        }
        /**
         * 设置 x、y、z 三个分量。
         * @param value 提供新分量的三维矢量。
         */
        set xyz(value) {
          __privateSet(this, _x2, value.x);
          __privateSet(this, _y2, value.y);
          __privateSet(this, _z2, value.z);
        }
        /**
         * 从数组的元素偏移处读取三个连续数值作为分量，支持复用结果向量。
         * @param array 源数值数组或类数组对象。
         * @param offset 起始元素偏移量，默认为 0；必须为非负安全整数且其后至少有 3 个元素。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 写入读取结果后的向量。
         */
        static fromArray(array, offset = 0, result) {
          var _a7;
          if (!Number.isSafeInteger(offset) || offset < 0 || offset + 3 > array.length) throw new RangeError("\u65E0\u6548\u7684\u6570\u7EC4\u504F\u79FB\u91CF\u3002");
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, array[offset], array[offset + 1], array[offset + 2]);
        }
        /**
         * 按记录索引读取向量缓冲区（含 SoA、带步长视图）或连续浮点数组。
         * @param buffer 向量缓冲区或连续数值数组。
         * @param index 记录索引，默认为 0；数组输入时按 `index * 3` 计算元素偏移。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 写入读取结果后的向量。
         */
        static fromBuffer(buffer, index = 0, result) {
          var _a7;
          if (buffer instanceof Vector3Buffer) {
            return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, buffer.get(index, 0), buffer.get(index, 1), buffer.get(index, 2));
          }
          if (!Number.isSafeInteger(index)) throw new RangeError("\u65E0\u6548\u7684\u7F13\u51B2\u533A\u7D22\u5F15\u3002");
          return _Vector3.fromArray(buffer, index * 3, result);
        }
        /**
         * 将分量按 x、y、z 顺序导出，可从指定元素偏移写入已有数组。
         * @param array 接收分量的目标数组，默认为新建的空数组。
         * @param offset 目标数组中的起始元素偏移量，默认为 0。
         * @returns 写入分量后的目标数组。
         */
        toArray(array = [], offset = 0) {
          if (!Number.isSafeInteger(offset) || offset < 0 || offset + 3 > (Array.isArray(array) ? 4294967295 : array.length)) {
            throw new RangeError("\u65E0\u6548\u7684\u6570\u7EC4\u504F\u79FB\u91CF\u3002");
          }
          array[offset] = __privateGet(this, _x2);
          array[offset + 1] = __privateGet(this, _y2);
          array[offset + 2] = __privateGet(this, _z2);
          return array;
        }
        /**
         * 将分量导出到单精度浮点数组。
         * @param array 目标 Float32Array，默认为新建的长度为 3 的数组。
         * @param offset 目标数组中的起始元素偏移量，默认为 0。
         * @returns 写入分量后的目标 Float32Array。
         */
        toFloat32Array(array = new Float32Array(3), offset = 0) {
          return this.toArray(array, offset);
        }
        /**
         * 将分量导出到双精度浮点数组。
         * @param array 目标 Float64Array，默认为新建的长度为 3 的数组。
         * @param offset 目标数组中的起始元素偏移量，默认为 0。
         * @returns 写入分量后的目标 Float64Array。
         */
        toFloat64Array(array = new Float64Array(3), offset = 0) {
          return this.toArray(array, offset);
        }
        /**
         * 逐分量取绝对值。
         * @param value 源向量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 各分量绝对值组成的结果向量。
         */
        static abs(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, Math.abs(__privateGet(value, _x2)), Math.abs(__privateGet(value, _y2)), Math.abs(__privateGet(value, _z2)));
        }
        /**
         * 逐分量向下取整。
         * @param value 源向量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 各分量向下取整后的结果向量。
         */
        static floor(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, Math.floor(__privateGet(value, _x2)), Math.floor(__privateGet(value, _y2)), Math.floor(__privateGet(value, _z2)));
        }
        /**
         * 逐分量向上取整。
         * @param value 源向量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 各分量向上取整后的结果向量。
         */
        static ceil(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, Math.ceil(__privateGet(value, _x2)), Math.ceil(__privateGet(value, _y2)), Math.ceil(__privateGet(value, _z2)));
        }
        /**
         * 逐分量四舍五入（半值向正无穷取整）。
         * @param value 源向量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 各分量四舍五入后的结果向量。
         */
        static round(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, Math.round(__privateGet(value, _x2)), Math.round(__privateGet(value, _y2)), Math.round(__privateGet(value, _z2)));
        }
        /**
         * 逐分量截去小数部分。
         * @param value 源向量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 各分量截断后的结果向量。
         */
        static trunc(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, Math.trunc(__privateGet(value, _x2)), Math.trunc(__privateGet(value, _y2)), Math.trunc(__privateGet(value, _z2)));
        }
        /**
         * 逐分量取符号。
         * @param value 源向量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 各分量取符号后的结果向量（-1、0 或 1）。
         */
        static sign(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, Math.sign(__privateGet(value, _x2)), Math.sign(__privateGet(value, _y2)), Math.sign(__privateGet(value, _z2)));
        }
        /**
         * 逐分量取平方根。
         * @param value 源向量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 各分量平方根组成的结果向量。
         */
        static sqrt(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, Math.sqrt(__privateGet(value, _x2)), Math.sqrt(__privateGet(value, _y2)), Math.sqrt(__privateGet(value, _z2)));
        }
        /**
         * 逐分量计算自然指数 e^x。
         * @param value 源向量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 各分量自然指数组成的结果向量。
         */
        static exp(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, Math.exp(__privateGet(value, _x2)), Math.exp(__privateGet(value, _y2)), Math.exp(__privateGet(value, _z2)));
        }
        /**
         * 逐分量求倒数，保留 IEEE 754 零除行为（如 1/0 得 Infinity）。
         * @param value 源向量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 各分量倒数组成的结果向量。
         */
        static reciprocal(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, 1 / __privateGet(value, _x2), 1 / __privateGet(value, _y2), 1 / __privateGet(value, _z2));
        }
        /**
         * 逐分量求幂，支持标量指数或每个分量各自的指数。
         * @param value 源向量（底数）。
         * @param exponent 标量指数，或提供各分量指数的向量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 各分量的幂组成的结果向量。
         */
        static pow(value, exponent, result) {
          var _a7, _b;
          return typeof exponent === "number" ? __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, __privateGet(value, _x2) ** exponent, __privateGet(value, _y2) ** exponent, __privateGet(value, _z2) ** exponent) : __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, __privateGet(value, _x2) ** __privateGet(exponent, _x2), __privateGet(value, _y2) ** __privateGet(exponent, _y2), __privateGet(value, _z2) ** __privateGet(exponent, _z2));
        }
        /**
         * 返回三个分量中的最小值。
         * @param value 源向量。
         * @returns 最小分量值。
         */
        static minComponent(value) {
          return Math.min(__privateGet(value, _x2), __privateGet(value, _y2), __privateGet(value, _z2));
        }
        /**
         * 返回三个分量中的最大值。
         * @param value 源向量。
         * @returns 最大分量值。
         */
        static maxComponent(value) {
          return Math.max(__privateGet(value, _x2), __privateGet(value, _y2), __privateGet(value, _z2));
        }
        /**
         * 返回三个分量之和。
         * @param value 源向量。
         * @returns x、y、z 三个分量的和。
         */
        static sum(value) {
          return __privateGet(value, _x2) + __privateGet(value, _y2) + __privateGet(value, _z2);
        }
        /**
         * 判断两个向量对应分量的绝对误差是否均在容差内。
         * @param a 第一个向量。
         * @param b 第二个向量。
         * @param epsilon 允许的最大绝对误差，默认为 1e-6。
         * @returns 三个分量的绝对误差均不超过 `epsilon` 时返回真。
         */
        static approximately(a, b, epsilon = 1e-6) {
          return Math.abs(__privateGet(a, _x2) - __privateGet(b, _x2)) <= epsilon && Math.abs(__privateGet(a, _y2) - __privateGet(b, _y2)) <= epsilon && Math.abs(__privateGet(a, _z2) - __privateGet(b, _z2)) <= epsilon;
        }
        /**
         * 判断三个分量是否均为有限数。
         * @param value 源向量。
         * @returns 所有分量均为有限数时返回真，否则返回假。
         */
        static isFinite(value) {
          return Number.isFinite(__privateGet(value, _x2)) && Number.isFinite(__privateGet(value, _y2)) && Number.isFinite(__privateGet(value, _z2));
        }
        /**
         * 判断是否存在 NaN 分量。
         * @param value 源向量。
         * @returns 任一分量为 NaN 时返回真，否则返回假。
         */
        static isNaN(value) {
          return Number.isNaN(__privateGet(value, _x2)) || Number.isNaN(__privateGet(value, _y2)) || Number.isNaN(__privateGet(value, _z2));
        }
        /**
         * 判断向量长度是否不超过容差，默认按精确零向量判断。
         * @param value 源向量。
         * @param epsilon 长度容差，默认为 0。
         * @returns 长度不超过 `epsilon` 时返回真。
         */
        static isZero(value, epsilon = 0) {
          return Math.hypot(__privateGet(value, _x2), __privateGet(value, _y2), __privateGet(value, _z2)) <= epsilon;
        }
        /**
         * 尝试单位化并写入 `result`；非有限或长度不超过容差时返回假并保持 `result` 不变。
         * @param value 待单位化的源向量。
         * @param result 接收单位化结果的目标向量；仅在成功时被写入。
         * @param epsilon 长度容差，默认为 0。
         * @returns 成功单位化并写入结果时返回真，否则返回假。
         */
        static tryNormalize(value, result, epsilon = 0) {
          var _a7;
          const scale = Math.max(Math.abs(__privateGet(value, _x2)), Math.abs(__privateGet(value, _y2)), Math.abs(__privateGet(value, _z2)));
          if (!Number.isFinite(scale) || scale === 0) return false;
          const x2 = __privateGet(value, _x2) / scale, y = __privateGet(value, _y2) / scale, z5 = __privateGet(value, _z2) / scale;
          const length = Math.hypot(x2, y, z5);
          if (!(length > epsilon / scale)) return false;
          __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, x2 / length, y / length, z5 / length);
          return true;
        }
        /**
         * 安全单位化；输入退化时复制 `fallback` 的分量，未提供时写入零向量。
         * @param value 待单位化的源向量。
         * @param fallback 输入退化时复制的备用向量；省略时写入零向量。
         * @param result 接收结果的目标向量，默认使用新建的零向量，会被写入。
         * @param epsilon 长度容差，默认为 0。
         * @returns 写入结果后的 `result`。
         */
        static normalizeSafe(value, fallback, result = _Vector3.zero, epsilon = 0) {
          var _a7, _b;
          if (_Vector3.tryNormalize(value, result, epsilon)) return result;
          return fallback ? __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, __privateGet(fallback, _x2), __privateGet(fallback, _y2), __privateGet(fallback, _z2)) : __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, 0, 0, 0);
        }
        /**
         * 计算两个方向之间的无符号夹角；零向量或退化输入按 0 处理。
         * @param from 起始方向向量。
         * @param to 目标方向向量。
         * @returns 夹角，单位为弧度，范围为 [0, π]。
         */
        static angle(from, to) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, angle_fn2).call(_a7, from, to);
        }
        /**
         * 计算从 `from` 到 `to` 绕 `axis` 的带符号夹角，正负由叉积与 `axis` 的点积决定，采用右手定则；零轴返回 0。
         * @param from 起始方向向量。
         * @param to 目标方向向量。
         * @param axis 参考旋转轴，不要求单位化；零向量时返回 0。
         * @returns 带符号的夹角，单位为弧度，范围为 [-π, π]。
         */
        static signedAngle(from, to, axis) {
          var _a7;
          if (_Vector3.isZero(axis)) return 0;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, angle_fn2).call(_a7, from, to, axis);
        }
        /**
         * 将向量投影到任意长度的方向向量上；方向退化为零或非有限时返回零向量。
         * @param value 待投影的源向量。
         * @param onto 投影目标方向，不要求单位化。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 投影结果向量。
         */
        static project(value, onto, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, resolve_fn).call(_a7, value, onto, 0, 1, result);
        }
        /**
         * 移除 `value` 在 `onto` 方向上的投影分量，保留正交分量。
         * @param value 源向量。
         * @param onto 要移除投影的方向，不要求单位化。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 与 `onto` 正交的结果向量；方向退化时返回 `value` 的副本。
         */
        static reject(value, onto, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, resolve_fn).call(_a7, value, onto, 1, -1, result);
        }
        /**
         * 沿表面滑动：移除 `value` 在法线方向上的分量，法线不要求为单位向量。
         * @param value 待滑动的源向量。
         * @param normal 表面法线，不要求单位化。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 滑动结果向量；法线退化时返回 `value` 的副本。
         */
        static slide(value, normal, result) {
          return _Vector3.reject(value, normal, result);
        }
        /**
         * 沿表面反弹：按法线反射向量，法线不要求为单位向量。
         * @param value 入射向量。
         * @param normal 表面法线，不要求单位化。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 反射后的结果向量；法线退化时返回 `value` 的副本。
         */
        static bounce(value, normal, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, resolve_fn).call(_a7, value, normal, 1, -2, result);
        }
        /**
         * 计算折射向量，保留入射向量长度；`eta` 为入射介质与出射介质的折射率之比，全反射、零向量或非有限输入时返回零向量。
         * @param incident 入射向量。
         * @param normal 界面法线，不要求单位化。
         * @param eta 入射介质与出射介质的折射率之比。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 折射后的向量；发生全反射或输入退化时为零向量。
         */
        static refract(incident, normal, eta, result) {
          var _a7, _b, _c;
          const length = Math.hypot(__privateGet(incident, _x2), __privateGet(incident, _y2), __privateGet(incident, _z2));
          const size = Math.hypot(__privateGet(normal, _x2), __privateGet(normal, _y2), __privateGet(normal, _z2));
          if (!length || !size || !Number.isFinite(length) || !Number.isFinite(size)) return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, 0, 0, 0);
          const x2 = __privateGet(normal, _x2) / size, y = __privateGet(normal, _y2) / size, z5 = __privateGet(normal, _z2) / size;
          const dot2 = Math.max(-1, Math.min(1, (__privateGet(incident, _x2) * x2 + __privateGet(incident, _y2) * y + __privateGet(incident, _z2) * z5) / length));
          const k = 1 - eta * eta * (1 - dot2 * dot2);
          if (!(k >= 0)) return __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, 0, 0, 0);
          const factor = length * (eta * dot2 + Math.sqrt(k));
          return __privateMethod(_c = _Vector3, _Vector3_static, write_fn2).call(_c, result, eta * __privateGet(incident, _x2) - factor * x2, eta * __privateGet(incident, _y2) - factor * y, eta * __privateGet(incident, _z2) - factor * z5);
        }
        /**
         * 从 `current` 向 `target` 移动至多 `maxDistance`，不越过目标；负步长按 0 处理。
         * @param current 当前位置向量。
         * @param target 目标位置向量。
         * @param maxDistance 本次最大移动距离；负值按 0 处理。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 移动后的位置向量。
         */
        static moveTowards(current, target, maxDistance, result) {
          var _a7, _b;
          const x2 = __privateGet(target, _x2) - __privateGet(current, _x2), y = __privateGet(target, _y2) - __privateGet(current, _y2), z5 = __privateGet(target, _z2) - __privateGet(current, _z2);
          const distance = Math.hypot(x2, y, z5);
          if (distance === 0 || distance <= maxDistance) return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, __privateGet(target, _x2), __privateGet(target, _y2), __privateGet(target, _z2));
          const fraction = Math.max(0, maxDistance) / distance;
          return __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, __privateGet(current, _x2) + x2 * fraction, __privateGet(current, _y2) + y * fraction, __privateGet(current, _z2) + z5 * fraction);
        }
        /**
         * 将向量长度限制在 `maxLength` 以内而不改变方向，负上限按 0 处理。
         * @param value 源向量。
         * @param maxLength 允许的最大长度；非正值按 0 处理。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 限长后的结果向量。
         */
        static clampMagnitude(value, maxLength, result) {
          var _a7, _b, _c;
          if (maxLength <= 0) return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, 0, 0, 0);
          const length = Math.hypot(__privateGet(value, _x2), __privateGet(value, _y2), __privateGet(value, _z2));
          if (length <= maxLength) return __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, __privateGet(value, _x2), __privateGet(value, _y2), __privateGet(value, _z2));
          const factor = maxLength / length;
          return __privateMethod(_c = _Vector3, _Vector3_static, write_fn2).call(_c, result, __privateGet(value, _x2) * factor, __privateGet(value, _y2) * factor, __privateGet(value, _z2) * factor);
        }
        /**
         * 按临界阻尼平滑跟随目标，时间以秒计，原地更新 `velocity`；`result` 可复用当前位置或目标实例。
         * 通过限制初始位置误差的长度实现最大速度限制；非正时间步不更新速度和位置状态，仅复制当前位置。
         * @param current 当前位置向量。
         * @param target 目标位置向量。
         * @param velocity 当前速度向量，会被原地更新为新的速度。
         * @param smoothTime 平滑接近目标的大致时间，单位为秒；小于 1e-4 时按 1e-4 处理。
         * @param deltaTime 时间步长，单位为秒；非正值时不更新状态。
         * @param maxSpeed 最大速度上限，默认为 Infinity（不限制）；负值按 0 处理。
         * @param result 接收新位置的可复用向量；省略时新建向量，不能与 `velocity` 为同一实例。
         * @returns 平滑移动后的新位置向量。
         */
        static smoothDamp(current, target, velocity, smoothTime, deltaTime, maxSpeed = Infinity, result) {
          var _a7, _b, _c, _d2;
          if (velocity === result) throw new RangeError("\u4F4D\u7F6E\u4E0E\u901F\u5EA6\u7684\u8F93\u51FA\u5FC5\u987B\u4F7F\u7528\u4E0D\u540C\u7684\u5B9E\u4F8B\u3002");
          if (deltaTime <= 0) return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, __privateGet(current, _x2), __privateGet(current, _y2), __privateGet(current, _z2));
          const time = Math.max(1e-4, smoothTime), omega = 2 / time;
          const change = Math.expm1(-omega * deltaTime), decay = change + 1;
          const dx = __privateGet(current, _x2) - __privateGet(target, _x2), dy = __privateGet(current, _y2) - __privateGet(target, _y2), dz = __privateGet(current, _z2) - __privateGet(target, _z2);
          const distance = Math.hypot(dx, dy, dz);
          const limit2 = Math.max(0, maxSpeed) * time;
          const scale = distance > limit2 ? limit2 / distance : 1;
          const tx = (__privateGet(velocity, _x2) + omega * dx * scale) * deltaTime;
          const ty = (__privateGet(velocity, _y2) + omega * dy * scale) * deltaTime;
          const tz = (__privateGet(velocity, _z2) + omega * dz * scale) * deltaTime;
          const x2 = __privateGet(current, _x2) + dx * scale * change + tx * decay;
          const y = __privateGet(current, _y2) + dy * scale * change + ty * decay;
          const z5 = __privateGet(current, _z2) + dz * scale * change + tz * decay;
          if (dx * (x2 - __privateGet(target, _x2)) + dy * (y - __privateGet(target, _y2)) + dz * (z5 - __privateGet(target, _z2)) < 0) {
            const endX = __privateGet(target, _x2), endY = __privateGet(target, _y2), endZ = __privateGet(target, _z2);
            __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, velocity, 0, 0, 0);
            return __privateMethod(_c = _Vector3, _Vector3_static, write_fn2).call(_c, result, endX, endY, endZ);
          }
          __privateSet(velocity, _x2, (__privateGet(velocity, _x2) - omega * tx) * decay);
          __privateSet(velocity, _y2, (__privateGet(velocity, _y2) - omega * ty) * decay);
          __privateSet(velocity, _z2, (__privateGet(velocity, _z2) - omega * tz) * decay);
          return __privateMethod(_d2 = _Vector3, _Vector3_static, write_fn2).call(_d2, result, x2, y, z5);
        }
        /**
         * 将向量投影到过原点、以 `normal` 为法线的平面上，法线无需单位化。
         * @param value 待投影的源向量。
         * @param normal 平面法线，不要求单位化。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 平面上的投影向量；法线退化时返回 `value` 的副本。
         */
        static projectOnPlane(value, normal, result) {
          return _Vector3.reject(value, normal, result);
        }
        /**
         * 在 XZ 平面上朝目标水平移动至多 `maxDistance`，保留当前位置的 Y 坐标；负步长按 0 处理。
         * @param current 当前位置向量。
         * @param target 目标位置向量，仅使用其 X、Z 分量。
         * @param maxDistance 水平方向最大移动距离；负值按 0 处理。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 水平移动后的位置向量，Y 分量与 `current` 相同。
         */
        static moveTowardsHorizontal(current, target, maxDistance, result) {
          var _a7, _b;
          const x2 = __privateGet(target, _x2) - __privateGet(current, _x2), z5 = __privateGet(target, _z2) - __privateGet(current, _z2);
          const distance = Math.hypot(x2, z5);
          if (distance === 0 || distance <= maxDistance) return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, __privateGet(target, _x2), __privateGet(current, _y2), __privateGet(target, _z2));
          const fraction = Math.max(0, maxDistance) / distance;
          return __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, __privateGet(current, _x2) + x2 * fraction, __privateGet(current, _y2), __privateGet(current, _z2) + z5 * fraction);
        }
        /**
         * 构造与输入向量垂直的确定性单位向量；输入退化（零向量或非有限）时返回正 X 轴单位向量。
         * @param value 源向量。
         * @param result 接收结果的目标向量，默认使用新建的零向量。
         * @returns 与输入垂直的单位向量，即写入后的 `result`。
         */
        static orthogonal(value, result = _Vector3.zero) {
          var _a7, _b, _c;
          const x2 = __privateGet(value, _x2), y = __privateGet(value, _y2), z5 = __privateGet(value, _z2);
          if (Math.abs(x2) > Math.abs(z5)) __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, -y, x2, 0);
          else __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, 0, -z5, y);
          if (!_Vector3.tryNormalize(result, result)) __privateMethod(_c = _Vector3, _Vector3_static, write_fn2).call(_c, result, 1, 0, 0);
          return result;
        }
        /**
         * 原地构造正交单位基，保留法线的方向及切线的方向偏好；退化时自动补全，若提供副切线则保留其手性。
         * 三个输出必须为不同实例，返回的对象引用这些同一组输出。
         * @param normal 法线输入兼输出：被归一化为单位法线；退化时写为 (1, 0, 0)。
         * @param tangent 切线输入兼输出：被正交化并归一化为与法线垂直的单位切线；退化时自动补全。
         * @param bitangent 副切线输入兼输出，默认使用新建的零向量；若其非零方向与新副切线相反则取反，以保留输入手性。
         * @returns 包含三个输出向量引用的对象：归一化后的法线、切线和副切线。
         */
        static orthonormalize(normal, tangent, bitangent = _Vector3.zero) {
          var _a7;
          if (normal === tangent || tangent === bitangent || bitangent === normal) throw new RangeError("\u57FA\u5411\u91CF\u7684\u8F93\u51FA\u5FC5\u987B\u4E3A\u4E92\u4E0D\u76F8\u540C\u7684\u5B9E\u4F8B\u3002");
          if (!_Vector3.tryNormalize(normal, normal)) __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, normal, 1, 0, 0);
          _Vector3.normalizeSafe(tangent, void 0, tangent);
          _Vector3.reject(tangent, normal, tangent);
          if (!_Vector3.tryNormalize(tangent, tangent, 1e-12)) _Vector3.orthogonal(normal, tangent);
          const bx = __privateGet(bitangent, _x2), by = __privateGet(bitangent, _y2), bz = __privateGet(bitangent, _z2);
          _Vector3.cross(normal, tangent, bitangent);
          _Vector3.normalizeSafe(bitangent, void 0, bitangent);
          _Vector3.cross(bitangent, normal, tangent);
          if (bx * __privateGet(bitangent, _x2) + by * __privateGet(bitangent, _y2) + bz * __privateGet(bitangent, _z2) < 0) _Vector3.negate(bitangent, bitangent);
          return {
            /** 归一化后的法线输出引用。 */
            normal,
            /** 与法线正交的单位切线输出引用。 */
            tangent,
            /** 与法线和切线均正交的单位副切线输出引用。 */
            bitangent
          };
        }
        /**
         * 方向沿最短弧球面插值，长度线性插值；一端为零时使用另一端的方向。
         * 完全反向时选取确定的垂直方向；`amount` 不限于 [0, 1]。
         * @param from 起始向量。
         * @param to 目标向量。
         * @param amount 插值权重；0 返回 `from`，1 返回 `to`，可超出 [0, 1]。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 插值结果向量。
         */
        static slerp(from, to, amount, result) {
          var _a7, _b, _c;
          if (amount === 0) return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, __privateGet(from, _x2), __privateGet(from, _y2), __privateGet(from, _z2));
          if (amount === 1) return __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, __privateGet(to, _x2), __privateGet(to, _y2), __privateGet(to, _z2));
          const a = Math.hypot(__privateGet(from, _x2), __privateGet(from, _y2), __privateGet(from, _z2)), b = Math.hypot(__privateGet(to, _x2), __privateGet(to, _y2), __privateGet(to, _z2));
          return __privateMethod(_c = _Vector3, _Vector3_static, interpolate_fn).call(_c, from, to, a, b, amount, a * (1 - amount) + b * amount, result);
        }
        /**
         * 朝目标方向旋转至多 `maxRadiansDelta` 弧度，同时将长度每次最多改变 `maxMagnitudeDelta`（默认为 0，即保持长度）。
         * @param current 当前向量。
         * @param target 目标向量；零向量按方向退化的目标处理。
         * @param maxRadiansDelta 本次允许的最大旋转角，单位为弧度；负值按 0 处理。
         * @param maxMagnitudeDelta 本次允许的最大长度变化量，默认为 0；负值按 0 处理。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 旋转并调整长度后的结果向量。
         */
        static rotateTowards(current, target, maxRadiansDelta, maxMagnitudeDelta = 0, result) {
          var _a7;
          const a = Math.hypot(__privateGet(current, _x2), __privateGet(current, _y2), __privateGet(current, _z2)), b = Math.hypot(__privateGet(target, _x2), __privateGet(target, _y2), __privateGet(target, _z2));
          const step = Math.max(0, maxMagnitudeDelta);
          const length = Math.abs(b - a) <= step ? b : a + Math.sign(b - a) * step;
          const angle = _Vector3.angle(current, target);
          const amount = angle === 0 ? 1 : Math.min(1, Math.max(0, maxRadiansDelta) / angle);
          return __privateMethod(_a7 = _Vector3, _Vector3_static, interpolate_fn).call(_a7, current, target, a, b, amount, length, result);
        }
        /**
         * 按右手定则绕过 `center` 的 `axis` 轴旋转指定弧度；零轴、非有限轴或零弧度时返回 `point` 的副本。
         * @param point 待旋转的点。
         * @param center 旋转轴经过的中心点。
         * @param axis 旋转轴方向，不要求单位化。
         * @param radians 旋转角度，单位为弧度。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 旋转后的点。
         */
        static rotateAround(point, center, axis, radians, result) {
          var _a7, _b;
          const size = Math.hypot(__privateGet(axis, _x2), __privateGet(axis, _y2), __privateGet(axis, _z2));
          if (!size || !Number.isFinite(size) || radians === 0) return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, __privateGet(point, _x2), __privateGet(point, _y2), __privateGet(point, _z2));
          const u2 = __privateGet(axis, _x2) / size, v2 = __privateGet(axis, _y2) / size, w4 = __privateGet(axis, _z2) / size;
          const x2 = __privateGet(point, _x2) - __privateGet(center, _x2), y = __privateGet(point, _y2) - __privateGet(center, _y2), z5 = __privateGet(point, _z2) - __privateGet(center, _z2);
          const c2 = Math.cos(radians), s2 = Math.sin(radians), projection = (u2 * x2 + v2 * y + w4 * z5) * (1 - c2);
          return __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, __privateGet(center, _x2) + x2 * c2 + (v2 * z5 - w4 * y) * s2 + u2 * projection, __privateGet(center, _y2) + y * c2 + (w4 * x2 - u2 * z5) * s2 + v2 * projection, __privateGet(center, _z2) + z5 * c2 + (u2 * y - v2 * x2) * s2 + w4 * projection);
        }
        /**
         * 球坐标转直角坐标；方位角从 +X 朝 +Z，仰角从 XZ 平面朝 +Y，均为弧度。
         * @param radius 到原点的径向距离。
         * @param azimuth 方位角（弧度），从 +X 轴朝 +Z 轴测量。
         * @param elevation 仰角（弧度），从 XZ 平面朝 +Y 轴测量。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 对应的直角坐标向量。
         */
        static fromSpherical(radius, azimuth, elevation, result) {
          return _Vector3.fromCylindrical(radius * Math.cos(elevation), azimuth, radius * Math.sin(elevation), result);
        }
        /**
         * 直角坐标转球坐标；原点的两个角和 Y 轴上的方位角取零。
         * @param value 源直角坐标向量。
         * @returns 球坐标对象，包含半径、方位角与仰角。
         */
        static toSpherical(value) {
          const horizontal = Math.hypot(__privateGet(value, _x2), __privateGet(value, _z2)), radius = Math.hypot(horizontal, __privateGet(value, _y2));
          return {
            radius,
            azimuth: horizontal === 0 ? 0 : Math.atan2(__privateGet(value, _z2), __privateGet(value, _x2)),
            elevation: radius === 0 ? 0 : Math.atan2(__privateGet(value, _y2), horizontal)
          };
        }
        /**
         * 取当前向量的球坐标（角度单位为弧度）；原点的两个角和 Y 轴上的方位角取零。
         * @returns 球坐标对象，包含半径、方位角与仰角。
         */
        toSpherical() {
          return _Vector3.toSpherical(this);
        }
        /**
         * 柱坐标转直角坐标；Y 为高度，方位角从 +X 朝 +Z，单位为弧度。
         * @param radius 到 Y 轴的径向距离。
         * @param azimuth 方位角（弧度），从 +X 轴朝 +Z 轴测量。
         * @param height 沿 Y 轴的高度坐标。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 对应的直角坐标向量。
         */
        static fromCylindrical(radius, azimuth, height, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, radius * Math.cos(azimuth), height, radius * Math.sin(azimuth));
        }
        /**
         * 直角坐标转柱坐标，Y 轴上的方位角取零。
         * @param value 源直角坐标向量。
         * @returns 柱坐标对象，包含半径、方位角与高度。
         */
        static toCylindrical(value) {
          const radius = Math.hypot(__privateGet(value, _x2), __privateGet(value, _z2));
          return { radius, azimuth: radius === 0 ? 0 : Math.atan2(__privateGet(value, _z2), __privateGet(value, _x2)), height: __privateGet(value, _y2) };
        }
        /**
         * 取当前向量的柱坐标（角度单位为弧度），Y 轴上的方位角取零。
         * @returns 柱坐标对象，包含半径、方位角与高度。
         */
        toCylindrical() {
          return _Vector3.toCylindrical(this);
        }
        /**
         * 按行向量变换仿射点（w=1），含平移，不做透视除法。
         * @param point 待变换的点。
         * @param matrix 仿射变换矩阵。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 变换后的点。
         */
        static transformPoint(point, matrix, result) {
          if (!result) return _Vector3.transform(point, matrix);
          _Vector3.transform(point, matrix, result);
          return result;
        }
        /**
         * 按行向量变换方向（w=0），保留缩放，不含平移。
         * @param direction 待变换的方向向量。
         * @param matrix 变换矩阵。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 变换后的方向向量。
         */
        static transformDirection(direction, matrix, result) {
          if (!result) return _Vector3.transformNormal(direction, matrix);
          _Vector3.transformNormal(direction, matrix, result);
          return result;
        }
        /**
         * 使用仿射矩阵线性部分的逆转置变换法线，不自动单位化；奇异矩阵返回零向量。
         * @param normal 待变换的法线向量。
         * @param matrix 仿射变换矩阵。
         * @param result 接收结果的可复用向量；省略时新建向量。
         * @returns 变换后的法线向量；矩阵奇异或行列式非有限时为零向量。
         */
        static transformNormalInverseTranspose(normal, matrix, result) {
          var _a7, _b;
          const a = matrix.m11, b = matrix.m12, c2 = matrix.m13;
          const d = matrix.m21, e = matrix.m22, f = matrix.m23;
          const g = matrix.m31, h = matrix.m32, i = matrix.m33;
          const c11 = e * i - f * h, c12 = f * g - d * i, c13 = d * h - e * g;
          const det = a * c11 + b * c12 + c2 * c13;
          if (!Number.isFinite(det) || det === 0) return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, 0, 0, 0);
          const x2 = __privateGet(normal, _x2), y = __privateGet(normal, _y2), z5 = __privateGet(normal, _z2);
          return __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, (x2 * c11 + y * (c2 * h - b * i) + z5 * (b * f - c2 * e)) / det, (x2 * c12 + y * (a * i - c2 * g) + z5 * (c2 * d - a * f)) / det, (x2 * c13 + y * (b * g - a * h) + z5 * (a * e - b * d)) / det);
        }
        /**
         * 通过指定视口将世界坐标转换为屏幕坐标。
         * @param point 世界坐标点。
         * @param viewport 执行投影换算的视口。
         * @param view 观察矩阵。
         * @param projection 投影矩阵。
         * @returns 对应的屏幕坐标点。
         */
        static worldToScreen(point, viewport, view2, projection) {
          return viewport.worldToScreen(point, view2, projection);
        }
        /**
         * 通过指定视口将带深度的屏幕坐标转换为世界坐标。
         * @param point 带深度的屏幕坐标点。
         * @param viewport 执行投影换算的视口。
         * @param view 观察矩阵。
         * @param projection 投影矩阵。
         * @returns 对应的世界坐标点。
         */
        static screenToWorld(point, viewport, view2, projection) {
          return viewport.screenToWorld(point, view2, projection);
        }
        /**
         * 将世界坐标转换为归一化视口坐标。
         * @param point 世界坐标点。
         * @param viewport 执行投影换算的视口。
         * @param view 观察矩阵。
         * @param projection 投影矩阵。
         * @returns 对应的归一化视口坐标点。
         */
        static worldToViewport(point, viewport, view2, projection) {
          return viewport.worldToViewport(point, view2, projection);
        }
        /**
         * 将带深度的归一化视口坐标转换为世界坐标。
         * @param point 带深度的归一化视口坐标点。
         * @param viewport 执行投影换算的视口。
         * @param view 观察矩阵。
         * @param projection 投影矩阵。
         * @returns 对应的世界坐标点。
         */
        static viewportToWorld(point, viewport, view2, projection) {
          return viewport.viewportToWorld(point, view2, projection);
        }
        /**
         * 变换重载分派实现：按参数组合编译并缓存矩阵、四元数及批量变换分支，再执行对应结果。
         * @param params 按重载签名接收的实参列表。
         * @returns 按重载签名返回结果：生成新矢量的重载返回 Vector3，原地写入或批量重载无返回值（void）。
         */
        static transform(...params) {
          const compiled = St().add([_Vector3, Matrix], function(position, matrix) {
            const px = __privateGet(position, _x2), py = __privateGet(position, _y2), pz = __privateGet(position, _z2);
            const x2 = px * matrix.m11 + py * matrix.m21 + pz * matrix.m31 + matrix.m41;
            const y = px * matrix.m12 + py * matrix.m22 + pz * matrix.m32 + matrix.m42;
            const z5 = px * matrix.m13 + py * matrix.m23 + pz * matrix.m33 + matrix.m43;
            return new _Vector3(x2, y, z5);
          }).add([_Vector3, Matrix, _Vector3], function(position, matrix, result) {
            const px = __privateGet(position, _x2), py = __privateGet(position, _y2), pz = __privateGet(position, _z2);
            __privateSet(result, _x2, px * matrix.m11 + py * matrix.m21 + pz * matrix.m31 + matrix.m41);
            __privateSet(result, _y2, px * matrix.m12 + py * matrix.m22 + pz * matrix.m32 + matrix.m42);
            __privateSet(result, _z2, px * matrix.m13 + py * matrix.m23 + pz * matrix.m33 + matrix.m43);
          }).add([_Vector3, Quaternion], function(value, rotation) {
            const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
            const vx = __privateGet(value, _x2), vy = __privateGet(value, _y2), vz = __privateGet(value, _z2);
            const x2 = 2 * (ry * vz - rz * vy);
            const y = 2 * (rz * vx - rx * vz);
            const z5 = 2 * (rx * vy - ry * vx);
            return new _Vector3(
              vx + x2 * rw + (ry * z5 - rz * y),
              vy + y * rw + (rz * x2 - rx * z5),
              vz + z5 * rw + (rx * y - ry * x2)
            );
          }).add([_Vector3, Quaternion, _Vector3], function(value, rotation, result) {
            const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
            const vx = __privateGet(value, _x2), vy = __privateGet(value, _y2), vz = __privateGet(value, _z2);
            const x2 = 2 * (ry * vz - rz * vy);
            const y = 2 * (rz * vx - rx * vz);
            const z5 = 2 * (rx * vy - ry * vx);
            __privateSet(result, _x2, vx + x2 * rw + (ry * z5 - rz * y));
            __privateSet(result, _y2, vy + y * rw + (rz * x2 - rx * z5));
            __privateSet(result, _z2, vz + z5 * rw + (rx * y - ry * x2));
          }).add([Vector3Buffer, Matrix, Vector3Buffer], function(source2, matrix, destination) {
            _Vector3.transformBatch(source2, matrix, destination);
          }).add([re.T(_Vector3), Number, Matrix, re.T(_Vector3), Number, Number], function(sourceArray, sourceIndex, matrix, destinationArray, destinationIndex, length) {
            const apply = compiled.get(_Vector3, Matrix);
            transformRange(
              sourceArray,
              sourceIndex,
              destinationArray,
              destinationIndex,
              length,
              (value) => apply(value, matrix)
            );
          }).add([re.T(_Vector3), Number, Quaternion, re.T(_Vector3), Number, Number], function(sourceArray, sourceIndex, rotation, destinationArray, destinationIndex, length) {
            const apply = compiled.get(_Vector3, Quaternion);
            transformRange(
              sourceArray,
              sourceIndex,
              destinationArray,
              destinationIndex,
              length,
              (value) => apply(value, rotation)
            );
          }).add([re.T(_Vector3), Matrix, re.T(_Vector3)], function(sourceArray, matrix, destinationArray) {
            _Vector3.transform(sourceArray, 0, matrix, destinationArray, 0, sourceArray.length);
          }).add([re.T(_Vector3), Quaternion, re.T(_Vector3)], function(sourceArray, rotation, destinationArray) {
            _Vector3.transform(sourceArray, 0, rotation, destinationArray, 0, sourceArray.length);
          }).compile();
          _Vector3.transform = compiled;
          return _Vector3.transform.apply(this, params);
        }
        /**
         * 法线变换重载分派实现：按参数组合编译并缓存单矢量与列表变换分支，再执行对应结果。
         * @param params 按重载签名接收的实参列表。
         * @returns 按重载签名返回结果：生成新矢量的重载返回 Vector3，原地写入或列表重载无返回值（void）。
         */
        static transformNormal(...params) {
          const compiled = St().add([_Vector3, Matrix], function(normal, matrix) {
            const nx = __privateGet(normal, _x2), ny = __privateGet(normal, _y2), nz = __privateGet(normal, _z2);
            const x2 = nx * matrix.m11 + ny * matrix.m21 + nz * matrix.m31;
            const y = nx * matrix.m12 + ny * matrix.m22 + nz * matrix.m32;
            const z5 = nx * matrix.m13 + ny * matrix.m23 + nz * matrix.m33;
            return new _Vector3(x2, y, z5);
          }).add([_Vector3, Matrix, _Vector3], function(normal, matrix, result) {
            const nx = __privateGet(normal, _x2), ny = __privateGet(normal, _y2), nz = __privateGet(normal, _z2);
            __privateSet(result, _x2, nx * matrix.m11 + ny * matrix.m21 + nz * matrix.m31);
            __privateSet(result, _y2, nx * matrix.m12 + ny * matrix.m22 + nz * matrix.m32);
            __privateSet(result, _z2, nx * matrix.m13 + ny * matrix.m23 + nz * matrix.m33);
          }).add([re.T(_Vector3), Number, Matrix, re.T(_Vector3), Number, Number], function(sourceArray, sourceIndex, matrix, destinationArray, destinationIndex, length) {
            const apply = compiled.get(_Vector3, Matrix);
            transformRange(
              sourceArray,
              sourceIndex,
              destinationArray,
              destinationIndex,
              length,
              (value) => apply(value, matrix)
            );
          }).add([re.T(_Vector3), Matrix, re.T(_Vector3)], function(sourceArray, matrix, destinationArray) {
            _Vector3.transformNormal(sourceArray, 0, matrix, destinationArray, 0, sourceArray.length);
          }).compile();
          _Vector3.transformNormal = compiled;
          return _Vector3.transformNormal.apply(this, params);
        }
        /**
         * 静态一元取负运算符 `-` 的重载分派实现：编译并缓存分派后返回 `other` 的取反结果。
         * @param params 按重载签名接收的实参列表。
         * @returns 取反后的新 Vector3。
         */
        static ["-"](...params) {
          _Vector3["-"] = St([_Vector3], function(other) {
            return _Vector3.negate(other);
          }).compile();
          return _Vector3["-"].apply(this, params);
        }
        /**
         * 实例加法运算符 `+` 的重载分派实现：编译并缓存分派后计算当前矢量与 `other` 的和。
         * @param params 按重载签名接收的实参列表。
         * @returns 相加后的新 Vector3。
         */
        ["+"](...params) {
          _Vector3.prototype["+"] = St([_Vector3], function(other) {
            return _Vector3.add(this, other);
          }).compile();
          return _Vector3.prototype["+"].apply(this, params);
        }
        /**
         * 实例减法运算符 `-` 的重载分派实现：编译并缓存分派后计算当前矢量与 `other` 的差。
         * @param params 按重载签名接收的实参列表。
         * @returns 相减后的新 Vector3。
         */
        ["-"](...params) {
          _Vector3.prototype["-"] = St([_Vector3], function(other) {
            return _Vector3.subtract(this, other);
          }).compile();
          return _Vector3.prototype["-"].apply(this, params);
        }
        /**
         * 实例乘法运算符 `*` 的重载分派实现：编译并缓存分派后计算当前矢量与 `other` 的逐分量乘积。
         * @param params 按重载签名接收的实参列表。
         * @returns 相乘后的新 Vector3。
         */
        ["*"](...params) {
          _Vector3.prototype["*"] = St([_Vector3], function(other) {
            return _Vector3.multiply(this, other);
          }).compile();
          return _Vector3.prototype["*"].apply(this, params);
        }
        /**
         * 实例除法运算符 `/` 的重载分派实现：编译并缓存分派后计算当前矢量与 `other` 的逐分量商。
         * @param params 按重载签名接收的实参列表。
         * @returns 相除后的新 Vector3。
         */
        ["/"](...params) {
          _Vector3.prototype["/"] = St([_Vector3], function(other) {
            return _Vector3.divide(this, other);
          }).compile();
          return _Vector3.prototype["/"].apply(this, params);
        }
        /**
         * 相等运算符 `==` 的重载分派实现：编译并缓存分派后调用 `equals` 比较当前矢量与 `other`。
         * @param params 按重载签名接收的实参列表。
         * @returns 两者分量严格相等时返回真，否则返回假。
         */
        ["=="](...params) {
          _Vector3.prototype["=="] = St([_Vector3], function(other) {
            return this.equals(other);
          }).compile();
          return _Vector3.prototype["=="].apply(this, params);
        }
        /**
         * 不等运算符 `!=` 的重载分派实现：编译并缓存分派后返回 `equals` 比较结果的逻辑非。
         * @param params 按重载签名接收的实参列表。
         * @returns 两者分量不完全相等时返回真，否则返回假。
         */
        ["!="](...params) {
          _Vector3.prototype["!="] = St([_Vector3], function(other) {
            return !this.equals(other);
          }).compile();
          return _Vector3.prototype["!="].apply(this, params);
        }
        /**
         * `equals` 的重载分派实现：编译并缓存分派后比较当前矢量与 `other` 的分量。
         * @param params 按重载签名接收的实参列表。
         * @returns 两者三个分量严格相等时返回真；参数不匹配时返回假。
         */
        equals(...params) {
          _Vector3.prototype.equals = St([_Vector3], function(other) {
            return __privateGet(this, _x2) === __privateGet(other, _x2) && __privateGet(this, _y2) === __privateGet(other, _y2) && __privateGet(this, _z2) === __privateGet(other, _z2);
          }).any(() => false).compile();
          return _Vector3.prototype.equals.apply(this, params);
        }
        /**
         * `length` 的重载分派实现：编译并缓存无参分派后计算当前矢量的欧几里得长度。
         * @param params 按重载签名接收的实参列表（无参数）。
         * @returns 当前矢量的欧几里得长度。
         */
        length(...params) {
          _Vector3.prototype.length = St([], function() {
            return Math.sqrt(__privateGet(this, _x2) ** 2 + __privateGet(this, _y2) ** 2 + __privateGet(this, _z2) ** 2);
          }).compile();
          return _Vector3.prototype.length.apply(this, params);
        }
        /**
         * `lengthSquared` 的重载分派实现：编译并缓存无参分派后计算当前矢量长度的平方。
         * @param params 按重载签名接收的实参列表（无参数）。
         * @returns 当前矢量长度的平方。
         */
        lengthSquared(...params) {
          _Vector3.prototype.lengthSquared = St([], function() {
            return __privateGet(this, _x2) ** 2 + __privateGet(this, _y2) ** 2 + __privateGet(this, _z2) ** 2;
          }).compile();
          return _Vector3.prototype.lengthSquared.apply(this, params);
        }
        /**
         * `normalize` 的重载分派实现：编译并缓存无参分派后原地单位化当前矢量。
         * @param params 按重载签名接收的实参列表（无参数）。
         * @returns 原地修改当前实例，无返回值。
         */
        normalize(...params) {
          _Vector3.prototype.normalize = St([], function() {
            const factor = 1 / Math.sqrt(__privateGet(this, _x2) ** 2 + __privateGet(this, _y2) ** 2 + __privateGet(this, _z2) ** 2);
            __privateSet(this, _x2, __privateGet(this, _x2) * factor);
            __privateSet(this, _y2, __privateGet(this, _y2) * factor);
            __privateSet(this, _z2, __privateGet(this, _z2) * factor);
          }).compile();
          return _Vector3.prototype.normalize.apply(this, params);
        }
        /**
         * `toString` 的重载分派实现：编译并缓存无参分派后返回当前矢量的 JSON 字符串。
         * @param params 按重载签名接收的实参列表（无参数）。
         * @returns 当前矢量的 JSON 字符串表示。
         */
        toString(...params) {
          _Vector3.prototype.toString = St([], function() {
            return JSON.stringify(this);
          }).compile();
          return _Vector3.prototype.toString.apply(this, params);
        }
        /**
         * 返回当前 Vector3 的 JSON 表示形式。
         * @returns 包含 x、y、z 三个分量的普通对象。
         */
        toJSON() {
          return {
            /** x 分量。 */
            x: __privateGet(this, _x2),
            /** y 分量。 */
            y: __privateGet(this, _y2),
            /** z 分量。 */
            z: __privateGet(this, _z2)
          };
        }
      };
      _init2 = __decoratorStart(null);
      _x2 = new WeakMap();
      _y2 = new WeakMap();
      _z2 = new WeakMap();
      _Vector3_static = new WeakSet();
      write_fn2 = function(result, x2, y, z5) {
        if (!result) return new _Vector3(x2, y, z5);
        __privateSet(result, _x2, x2);
        __privateSet(result, _y2, y);
        __privateSet(result, _z2, z5);
        return result;
      };
      angle_fn2 = function(from, to, axis) {
        const a = Math.max(Math.abs(__privateGet(from, _x2)), Math.abs(__privateGet(from, _y2)), Math.abs(__privateGet(from, _z2)));
        const b = Math.max(Math.abs(__privateGet(to, _x2)), Math.abs(__privateGet(to, _y2)), Math.abs(__privateGet(to, _z2)));
        if (!(a > 0 && b > 0)) return 0;
        const ax = __privateGet(from, _x2) / a, ay = __privateGet(from, _y2) / a, az = __privateGet(from, _z2) / a;
        const bx = __privateGet(to, _x2) / b, by = __privateGet(to, _y2) / b, bz = __privateGet(to, _z2) / b;
        const x2 = ay * bz - az * by, y = az * bx - ax * bz, z5 = ax * by - ay * bx;
        const radians = Math.atan2(Math.hypot(x2, y, z5), ax * bx + ay * by + az * bz);
        return axis && x2 * __privateGet(axis, _x2) + y * __privateGet(axis, _y2) + z5 * __privateGet(axis, _z2) < 0 ? -radians : radians;
      };
      resolve_fn = function(value, normal, keep, weight, result) {
        var _a7, _b, _c;
        const scale = Math.max(Math.abs(__privateGet(normal, _x2)), Math.abs(__privateGet(normal, _y2)), Math.abs(__privateGet(normal, _z2)));
        if (scale === 0 || !Number.isFinite(scale)) {
          return keep ? __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, __privateGet(value, _x2), __privateGet(value, _y2), __privateGet(value, _z2)) : __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, 0, 0, 0);
        }
        const x2 = __privateGet(normal, _x2) / scale, y = __privateGet(normal, _y2) / scale, z5 = __privateGet(normal, _z2) / scale;
        const factor = weight * ((__privateGet(value, _x2) * x2 + __privateGet(value, _y2) * y + __privateGet(value, _z2) * z5) / (x2 * x2 + y * y + z5 * z5));
        return __privateMethod(_c = _Vector3, _Vector3_static, write_fn2).call(_c, result, keep * __privateGet(value, _x2) + factor * x2, keep * __privateGet(value, _y2) + factor * y, keep * __privateGet(value, _z2) + factor * z5);
      };
      interpolate_fn = function(from, to, a, b, amount, length, result) {
        var _a7, _b, _c, _d2, _e6, _f;
        if (length === 0) return __privateMethod(_a7 = _Vector3, _Vector3_static, write_fn2).call(_a7, result, 0, 0, 0);
        if (a === 0 || amount === 1 && b !== 0) {
          const scale = length / b;
          return __privateMethod(_b = _Vector3, _Vector3_static, write_fn2).call(_b, result, __privateGet(to, _x2) * scale, __privateGet(to, _y2) * scale, __privateGet(to, _z2) * scale);
        }
        if (b === 0 || amount === 0) {
          const scale = length / a;
          return __privateMethod(_c = _Vector3, _Vector3_static, write_fn2).call(_c, result, __privateGet(from, _x2) * scale, __privateGet(from, _y2) * scale, __privateGet(from, _z2) * scale);
        }
        const x2 = __privateGet(from, _x2) / a, y = __privateGet(from, _y2) / a, z5 = __privateGet(from, _z2) / a;
        const u2 = __privateGet(to, _x2) / b, v2 = __privateGet(to, _y2) / b, w4 = __privateGet(to, _z2) / b;
        const nx = y * w4 - z5 * v2, ny = z5 * u2 - x2 * w4, nz = x2 * v2 - y * u2;
        const sine = Math.hypot(nx, ny, nz), cosine = x2 * u2 + y * v2 + z5 * w4;
        const angle = Math.atan2(sine, cosine) * amount;
        const c2 = length * Math.cos(angle), s2 = length * Math.sin(angle);
        if (sine <= Number.EPSILON * 4) {
          if (cosine >= 0) return __privateMethod(_d2 = _Vector3, _Vector3_static, write_fn2).call(_d2, result, x2 * length, y * length, z5 * length);
          const tangent = _Vector3.orthogonal(from, result);
          return __privateMethod(_e6 = _Vector3, _Vector3_static, write_fn2).call(_e6, tangent, x2 * c2 + __privateGet(tangent, _x2) * s2, y * c2 + __privateGet(tangent, _y2) * s2, z5 * c2 + __privateGet(tangent, _z2) * s2);
        }
        const tx = ny * z5 - nz * y, ty = nz * x2 - nx * z5, tz = nx * y - ny * x2;
        const factor = s2 / Math.hypot(tx, ty, tz);
        return __privateMethod(_f = _Vector3, _Vector3_static, write_fn2).call(_f, result, x2 * c2 + tx * factor, y * c2 + ty * factor, z5 * c2 + tz * factor);
      };
      __decorateElement(_init2, 3, "x", _x_dec2, _Vector3);
      __decorateElement(_init2, 3, "y", _y_dec2, _Vector3);
      __decorateElement(_init2, 3, "z", _z_dec2, _Vector3);
      __privateAdd(_Vector3, _Vector3_static);
      __decoratorMetadata(_init2, _Vector3);
      /**
       * 将两个矢量逐分量相加。
       * 省略 `result` 时返回新建的结果矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 第一个源矢量。
       * @param value2 第二个源矢量。
       * @param result 可选出参：接收相加结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回相加后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "add", St().add([_Vector3, _Vector3], function(value1, value2) {
        return new _Vector3(
          __privateGet(value1, _x2) + __privateGet(value2, _x2),
          __privateGet(value1, _y2) + __privateGet(value2, _y2),
          __privateGet(value1, _z2) + __privateGet(value2, _z2)
        );
      }).add([_Vector3, _Vector3, _Vector3], function(value1, value2, result) {
        __privateSet(result, _x2, __privateGet(value1, _x2) + __privateGet(value2, _x2));
        __privateSet(result, _y2, __privateGet(value1, _y2) + __privateGet(value2, _y2));
        __privateSet(result, _z2, __privateGet(value1, _z2) + __privateGet(value2, _z2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.add", read, fast])));
      /**
       * 按重心坐标计算 3D 三角形内指定点的直角坐标。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 包含三角形顶点 1 坐标的矢量。
       * @param value2 包含三角形顶点 2 坐标的矢量。
       * @param value3 包含三角形顶点 3 坐标的矢量。
       * @param amount1 重心坐标 b2，表示趋向顶点 2（`value2`）的权重。
       * @param amount2 重心坐标 b3，表示趋向顶点 3（`value3`）的权重。
       * @param result 可选出参：接收指定点坐标的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回指定点的坐标矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "barycentric", St().add([_Vector3, _Vector3, _Vector3, Number, Number], function(value1, value2, value3, amount1, amount2) {
        return new _Vector3(
          MathHelper.barycentric(__privateGet(value1, _x2), __privateGet(value2, _x2), __privateGet(value3, _x2), amount1, amount2),
          MathHelper.barycentric(__privateGet(value1, _y2), __privateGet(value2, _y2), __privateGet(value3, _y2), amount1, amount2),
          MathHelper.barycentric(__privateGet(value1, _z2), __privateGet(value2, _z2), __privateGet(value3, _z2), amount1, amount2)
        );
      }).add([_Vector3, _Vector3, _Vector3, Number, Number, _Vector3], function(value1, value2, value3, amount1, amount2, result) {
        __privateSet(result, _x2, MathHelper.barycentric(__privateGet(value1, _x2), __privateGet(value2, _x2), __privateGet(value3, _x2), amount1, amount2));
        __privateSet(result, _y2, MathHelper.barycentric(__privateGet(value1, _y2), __privateGet(value2, _y2), __privateGet(value3, _y2), amount1, amount2));
        __privateSet(result, _z2, MathHelper.barycentric(__privateGet(value1, _z2), __privateGet(value2, _z2), __privateGet(value3, _z2), amount1, amount2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.barycentric", read, fast])));
      /**
       * 用指定的四个位置执行 Catmull-Rom 插值。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 插值中的第一个位置。
       * @param value2 插值中的第二个位置。
       * @param value3 插值中的第三个位置。
       * @param value4 插值中的第四个位置。
       * @param amount 插值权重。
       * @param result 可选出参：接收 Catmull-Rom 插值结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回插值结果矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "catmullRom", St().add([_Vector3, _Vector3, _Vector3, _Vector3, Number], function(value1, value2, value3, value4, amount) {
        return new _Vector3(
          MathHelper.catmullRom(__privateGet(value1, _x2), __privateGet(value2, _x2), __privateGet(value3, _x2), __privateGet(value4, _x2), amount),
          MathHelper.catmullRom(__privateGet(value1, _y2), __privateGet(value2, _y2), __privateGet(value3, _y2), __privateGet(value4, _y2), amount),
          MathHelper.catmullRom(__privateGet(value1, _z2), __privateGet(value2, _z2), __privateGet(value3, _z2), __privateGet(value4, _z2), amount)
        );
      }).add([_Vector3, _Vector3, _Vector3, _Vector3, Number, _Vector3], function(value1, value2, value3, value4, amount, result) {
        __privateSet(result, _x2, MathHelper.catmullRom(__privateGet(value1, _x2), __privateGet(value2, _x2), __privateGet(value3, _x2), __privateGet(value4, _x2), amount));
        __privateSet(result, _y2, MathHelper.catmullRom(__privateGet(value1, _y2), __privateGet(value2, _y2), __privateGet(value3, _y2), __privateGet(value4, _y2), amount));
        __privateSet(result, _z2, MathHelper.catmullRom(__privateGet(value1, _z2), __privateGet(value2, _z2), __privateGet(value3, _z2), __privateGet(value4, _z2), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.catmullRom", read, fast])));
      /**
       * 将各分量分别限制在 `min` 与 `max` 对应分量之间。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 要限制的矢量。
       * @param min 各分量的下界矢量。
       * @param max 各分量的上界矢量。
       * @param result 可选出参：接收限制结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回限制后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "clamp", St().add([_Vector3, _Vector3, _Vector3], function(value1, min, max) {
        return new _Vector3(
          MathHelper.clamp(__privateGet(value1, _x2), __privateGet(min, _x2), __privateGet(max, _x2)),
          MathHelper.clamp(__privateGet(value1, _y2), __privateGet(min, _y2), __privateGet(max, _y2)),
          MathHelper.clamp(__privateGet(value1, _z2), __privateGet(min, _z2), __privateGet(max, _z2))
        );
      }).add([_Vector3, _Vector3, _Vector3, _Vector3], function(value1, min, max, result) {
        __privateSet(result, _x2, MathHelper.clamp(__privateGet(value1, _x2), __privateGet(min, _x2), __privateGet(max, _x2)));
        __privateSet(result, _y2, MathHelper.clamp(__privateGet(value1, _y2), __privateGet(min, _y2), __privateGet(max, _y2)));
        __privateSet(result, _z2, MathHelper.clamp(__privateGet(value1, _z2), __privateGet(min, _z2), __privateGet(max, _z2)));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.clamp", read, fast])));
      /**
       * 按右手定则计算两个矢量的叉积。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param vector1 第一个源矢量。
       * @param vector2 第二个源矢量。
       * @param result 可选出参：接收叉积结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回叉积矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "cross", St().add([_Vector3, _Vector3], function(vector1, vector2) {
        const x1 = __privateGet(vector1, _x2), y1 = __privateGet(vector1, _y2), z1 = __privateGet(vector1, _z2);
        const x2 = __privateGet(vector2, _x2), y2 = __privateGet(vector2, _y2), z22 = __privateGet(vector2, _z2);
        const x3 = y1 * z22 - y2 * z1;
        const y = -(x1 * z22 - x2 * z1);
        const z5 = x1 * y2 - x2 * y1;
        return new _Vector3(x3, y, z5);
      }).add([_Vector3, _Vector3, _Vector3], function(vector1, vector2, result) {
        const x1 = __privateGet(vector1, _x2), y1 = __privateGet(vector1, _y2), z1 = __privateGet(vector1, _z2);
        const x2 = __privateGet(vector2, _x2), y2 = __privateGet(vector2, _y2), z22 = __privateGet(vector2, _z2);
        __privateSet(result, _x2, y1 * z22 - y2 * z1);
        __privateSet(result, _y2, -(x1 * z22 - x2 * z1));
        __privateSet(result, _z2, x1 * y2 - x2 * y1);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.cross", read, fast])));
      /**
       * 计算两个矢量之间的欧几里得距离。
       * @param value1 第一个源矢量。
       * @param value2 第二个源矢量。
       * @returns 两个矢量之间的欧几里得距离。
       */
      __publicField(_Vector3, "distance", St().add([_Vector3, _Vector3], function(value1, value2) {
        const x1 = __privateGet(value1, _x2), y1 = __privateGet(value1, _y2), z1 = __privateGet(value1, _z2);
        const x2 = __privateGet(value2, _x2), y2 = __privateGet(value2, _y2), z22 = __privateGet(value2, _z2);
        return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2 + (z1 - z22) ** 2);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.distance", read, fast])));
      /**
       * 计算两个矢量之间欧几里得距离的平方。
       * @param value1 第一个源矢量。
       * @param value2 第二个源矢量。
       * @returns 两个矢量之间距离的平方。
       */
      __publicField(_Vector3, "distanceSquared", St().add([_Vector3, _Vector3], function(value1, value2) {
        const x1 = __privateGet(value1, _x2), y1 = __privateGet(value1, _y2), z1 = __privateGet(value1, _z2);
        const x2 = __privateGet(value2, _x2), y2 = __privateGet(value2, _y2), z22 = __privateGet(value2, _z2);
        return (x1 - x2) ** 2 + (y1 - y2) ** 2 + (z1 - z22) ** 2;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.distanceSquared", read, fast])));
      /**
       * 将矢量逐分量除以标量，或逐分量除以另一个矢量。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 源矢量（被除数）。
       * @param value2 标量除数，或提供各分量除数的矢量。
       * @param result 可选出参：接收相除结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回相除后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "divide", St().add([_Vector3, Number], function(value1, value2) {
        const factor = 1 / value2;
        return new _Vector3(
          __privateGet(value1, _x2) * factor,
          __privateGet(value1, _y2) * factor,
          __privateGet(value1, _z2) * factor
        );
      }).add([_Vector3, Number, _Vector3], function(value1, value2, result) {
        const factor = 1 / value2;
        __privateSet(result, _x2, __privateGet(value1, _x2) * factor);
        __privateSet(result, _y2, __privateGet(value1, _y2) * factor);
        __privateSet(result, _z2, __privateGet(value1, _z2) * factor);
      }).add([_Vector3, _Vector3], function(value1, value2) {
        return new _Vector3(
          __privateGet(value1, _x2) / __privateGet(value2, _x2),
          __privateGet(value1, _y2) / __privateGet(value2, _y2),
          __privateGet(value1, _z2) / __privateGet(value2, _z2)
        );
      }).add([_Vector3, _Vector3, _Vector3], function(value1, value2, result) {
        __privateSet(result, _x2, __privateGet(value1, _x2) / __privateGet(value2, _x2));
        __privateSet(result, _y2, __privateGet(value1, _y2) / __privateGet(value2, _y2));
        __privateSet(result, _z2, __privateGet(value1, _z2) / __privateGet(value2, _z2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.divide", read, fast])));
      /**
       * 计算两个矢量的点积。若两个矢量均为单位矢量，点积为 -1 到 1 之间的浮点数，可用来判断两者正交、平行还是成锐角或钝角。
       * @param vector1 第一个源矢量。
       * @param vector2 第二个源矢量。
       * @returns 两个矢量的点积（标量）。
       */
      __publicField(_Vector3, "dot", St().add([_Vector3, _Vector3], function(vector1, vector2) {
        const x1 = __privateGet(vector1, _x2), y1 = __privateGet(vector1, _y2), z1 = __privateGet(vector1, _z2);
        const x2 = __privateGet(vector2, _x2), y2 = __privateGet(vector2, _y2), z22 = __privateGet(vector2, _z2);
        return x1 * x2 + y1 * y2 + z1 * z22;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.dot", read, fast])));
      /**
       * 使用四个控制位置与切线执行 Hermite 样条插值。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 源位置矢量。
       * @param tangent1 源切线矢量。
       * @param value2 源位置矢量。
       * @param tangent2 源切线矢量。
       * @param amount 插值权重。
       * @param result 可选出参：接收 Hermite 样条插值结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回插值结果矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "hermite", St().add([_Vector3, _Vector3, _Vector3, _Vector3, Number], function(value1, tangent1, value2, tangent2, amount) {
        return new _Vector3(
          MathHelper.hermite(__privateGet(value1, _x2), __privateGet(tangent1, _x2), __privateGet(value2, _x2), __privateGet(tangent2, _x2), amount),
          MathHelper.hermite(__privateGet(value1, _y2), __privateGet(tangent1, _y2), __privateGet(value2, _y2), __privateGet(tangent2, _y2), amount),
          MathHelper.hermite(__privateGet(value1, _z2), __privateGet(tangent1, _z2), __privateGet(value2, _z2), __privateGet(tangent2, _z2), amount)
        );
      }).add([_Vector3, _Vector3, _Vector3, _Vector3, Number, _Vector3], function(value1, tangent1, value2, tangent2, amount, result) {
        __privateSet(result, _x2, MathHelper.hermite(__privateGet(value1, _x2), __privateGet(tangent1, _x2), __privateGet(value2, _x2), __privateGet(tangent2, _x2), amount));
        __privateSet(result, _y2, MathHelper.hermite(__privateGet(value1, _y2), __privateGet(tangent1, _y2), __privateGet(value2, _y2), __privateGet(tangent2, _y2), amount));
        __privateSet(result, _z2, MathHelper.hermite(__privateGet(value1, _z2), __privateGet(tangent1, _z2), __privateGet(value2, _z2), __privateGet(tangent2, _z2), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.hermite", read, fast])));
      /**
       * 在两个矢量之间执行线性插值。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 插值起点矢量。
       * @param value2 插值终点矢量。
       * @param amount 指示 `value2` 权重的 0 到 1 之间的值。
       * @param result 可选出参：接收插值结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回插值结果矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "lerp", St().add([_Vector3, _Vector3, Number], function(value1, value2, amount) {
        return new _Vector3(
          MathHelper.lerp(__privateGet(value1, _x2), __privateGet(value2, _x2), amount),
          MathHelper.lerp(__privateGet(value1, _y2), __privateGet(value2, _y2), amount),
          MathHelper.lerp(__privateGet(value1, _z2), __privateGet(value2, _z2), amount)
        );
      }).add([_Vector3, _Vector3, Number, _Vector3], function(value1, value2, amount, result) {
        __privateSet(result, _x2, MathHelper.lerp(__privateGet(value1, _x2), __privateGet(value2, _x2), amount));
        __privateSet(result, _y2, MathHelper.lerp(__privateGet(value1, _y2), __privateGet(value2, _y2), amount));
        __privateSet(result, _z2, MathHelper.lerp(__privateGet(value1, _z2), __privateGet(value2, _z2), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.lerp", read, fast])));
      /**
       * 逐分量取两个矢量的较大值组成新矢量。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 第一个源矢量。
       * @param value2 第二个源矢量。
       * @param result 可选出参：接收逐分量最大值结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回逐分量取最大值后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "max", St().add([_Vector3, _Vector3], function(value1, value2) {
        return new _Vector3(
          Math.max(__privateGet(value1, _x2), __privateGet(value2, _x2)),
          Math.max(__privateGet(value1, _y2), __privateGet(value2, _y2)),
          Math.max(__privateGet(value1, _z2), __privateGet(value2, _z2))
        );
      }).add([_Vector3, _Vector3, _Vector3], function(value1, value2, result) {
        __privateSet(result, _x2, Math.max(__privateGet(value1, _x2), __privateGet(value2, _x2)));
        __privateSet(result, _y2, Math.max(__privateGet(value1, _y2), __privateGet(value2, _y2)));
        __privateSet(result, _z2, Math.max(__privateGet(value1, _z2), __privateGet(value2, _z2)));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.max", read, fast])));
      /**
       * 逐分量取两个矢量的较小值组成新矢量。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 第一个源矢量。
       * @param value2 第二个源矢量。
       * @param result 可选出参：接收逐分量最小值结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回逐分量取最小值后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "min", St().add([_Vector3, _Vector3], function(value1, value2) {
        return new _Vector3(
          Math.min(__privateGet(value1, _x2), __privateGet(value2, _x2)),
          Math.min(__privateGet(value1, _y2), __privateGet(value2, _y2)),
          Math.min(__privateGet(value1, _z2), __privateGet(value2, _z2))
        );
      }).add([_Vector3, _Vector3, _Vector3], function(value1, value2, result) {
        __privateSet(result, _x2, Math.min(__privateGet(value1, _x2), __privateGet(value2, _x2)));
        __privateSet(result, _y2, Math.min(__privateGet(value1, _y2), __privateGet(value2, _y2)));
        __privateSet(result, _z2, Math.min(__privateGet(value1, _z2), __privateGet(value2, _z2)));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.min", read, fast])));
      /**
       * 将矢量逐分量乘以标量，或逐分量乘以另一个矢量。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 源矢量。
       * @param scaleFactor 标量重载中的标量乘数。
       * @param value2 矢量重载中逐分量相乘的另一个矢量。
       * @param result 可选出参：接收相乘结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回相乘后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "multiply", St().add([_Vector3, Number], function(value1, value2) {
        return new _Vector3(
          __privateGet(value1, _x2) * value2,
          __privateGet(value1, _y2) * value2,
          __privateGet(value1, _z2) * value2
        );
      }).add([_Vector3, Number, _Vector3], function(value1, value2, result) {
        __privateSet(result, _x2, __privateGet(value1, _x2) * value2);
        __privateSet(result, _y2, __privateGet(value1, _y2) * value2);
        __privateSet(result, _z2, __privateGet(value1, _z2) * value2);
      }).add([_Vector3, _Vector3], function(value1, value2) {
        return new _Vector3(
          __privateGet(value1, _x2) * __privateGet(value2, _x2),
          __privateGet(value1, _y2) * __privateGet(value2, _y2),
          __privateGet(value1, _z2) * __privateGet(value2, _z2)
        );
      }).add([_Vector3, _Vector3, _Vector3], function(value1, value2, result) {
        __privateSet(result, _x2, __privateGet(value1, _x2) * __privateGet(value2, _x2));
        __privateSet(result, _y2, __privateGet(value1, _y2) * __privateGet(value2, _y2));
        __privateSet(result, _z2, __privateGet(value1, _z2) * __privateGet(value2, _z2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.multiply", read, fast])));
      /**
       * 返回与源矢量方向相反、长度相等的矢量（各分量取负）。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value 源矢量。
       * @param result 可选出参：接收取反结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回取反后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "negate", St().add([_Vector3], function(value) {
        return new _Vector3(-__privateGet(value, _x2), -__privateGet(value, _y2), -__privateGet(value, _z2));
      }).add([_Vector3, _Vector3], function(value, result) {
        __privateSet(result, _x2, -__privateGet(value, _x2));
        __privateSet(result, _y2, -__privateGet(value, _y2));
        __privateSet(result, _z2, -__privateGet(value, _z2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.negate", read, fast])));
      /**
       * 将源矢量单位化，返回与源矢量同方向的单位矢量。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value 源矢量。
       * @param result 可选出参：接收单位化结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回单位化后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "normalize", St().add([_Vector3], function(value) {
        const factor = 1 / Math.sqrt(__privateGet(value, _x2) ** 2 + __privateGet(value, _y2) ** 2 + __privateGet(value, _z2) ** 2);
        return new _Vector3(__privateGet(value, _x2) * factor, __privateGet(value, _y2) * factor, __privateGet(value, _z2) * factor);
      }).add([_Vector3, _Vector3], function(value, result) {
        const factor = 1 / Math.sqrt(__privateGet(value, _x2) ** 2 + __privateGet(value, _y2) ** 2 + __privateGet(value, _z2) ** 2);
        __privateSet(result, _x2, __privateGet(value, _x2) * factor);
        __privateSet(result, _y2, __privateGet(value, _y2) * factor);
        __privateSet(result, _z2, __privateGet(value, _z2) * factor);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.normalize", read, fast])));
      /**
       * 按 `vector - 2 * (vector · normal) * normal` 计算矢量关于表面的反射，`normal` 应为单位法线。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param vector 入射源矢量。
       * @param normal 表面单位法线。
       * @param result 可选出参：接收反射结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回反射后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "reflect", St().add([_Vector3, _Vector3], function(vector, normal) {
        const dotProduct = __privateGet(vector, _x2) * __privateGet(normal, _x2) + __privateGet(vector, _y2) * __privateGet(normal, _y2) + __privateGet(vector, _z2) * __privateGet(normal, _z2);
        const factor = 2 * dotProduct;
        return new _Vector3(
          __privateGet(vector, _x2) - __privateGet(normal, _x2) * factor,
          __privateGet(vector, _y2) - __privateGet(normal, _y2) * factor,
          __privateGet(vector, _z2) - __privateGet(normal, _z2) * factor
        );
      }).add([_Vector3, _Vector3, _Vector3], function(vector, normal, result) {
        const dotProduct = __privateGet(vector, _x2) * __privateGet(normal, _x2) + __privateGet(vector, _y2) * __privateGet(normal, _y2) + __privateGet(vector, _z2) * __privateGet(normal, _z2);
        const factor = 2 * dotProduct;
        __privateSet(result, _x2, __privateGet(vector, _x2) - __privateGet(normal, _x2) * factor);
        __privateSet(result, _y2, __privateGet(vector, _y2) - __privateGet(normal, _y2) * factor);
        __privateSet(result, _z2, __privateGet(vector, _z2) - __privateGet(normal, _z2) * factor);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.reflect", read, fast])));
      /**
       * 使用三次平滑方程（3t² − 2t³）在两个矢量之间插值，`amount` 会先限制在 [0, 1] 内。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 插值起点矢量。
       * @param value2 插值终点矢量。
       * @param amount 插值权重，限制在 [0, 1] 内。
       * @param result 可选出参：接收插值结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回插值结果矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "smoothStep", St().add([_Vector3, _Vector3, Number], function(value1, value2, amount) {
        return new _Vector3(
          MathHelper.smoothStep(__privateGet(value1, _x2), __privateGet(value2, _x2), amount),
          MathHelper.smoothStep(__privateGet(value1, _y2), __privateGet(value2, _y2), amount),
          MathHelper.smoothStep(__privateGet(value1, _z2), __privateGet(value2, _z2), amount)
        );
      }).add([_Vector3, _Vector3, Number, _Vector3], function(value1, value2, amount, result) {
        __privateSet(result, _x2, MathHelper.smoothStep(__privateGet(value1, _x2), __privateGet(value2, _x2), amount));
        __privateSet(result, _y2, MathHelper.smoothStep(__privateGet(value1, _y2), __privateGet(value2, _y2), amount));
        __privateSet(result, _z2, MathHelper.smoothStep(__privateGet(value1, _z2), __privateGet(value2, _z2), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.smoothStep", read, fast])));
      /**
       * 从第一个矢量逐分量减去第二个矢量。
       * 省略 `result` 时返回新建矢量；提供 `result` 时将结果写入该实例并返回 void。
       * @param value1 被减矢量。
       * @param value2 减数矢量。
       * @param result 可选出参：接收相减结果的已有 Vector3；省略时返回新实例。
       * @returns 未提供 `result` 时返回相减后的新矢量；提供 `result` 时无返回值（结果写入 `result`）。
       */
      __publicField(_Vector3, "subtract", St().add([_Vector3, _Vector3], function(value1, value2) {
        return new _Vector3(
          __privateGet(value1, _x2) - __privateGet(value2, _x2),
          __privateGet(value1, _y2) - __privateGet(value2, _y2),
          __privateGet(value1, _z2) - __privateGet(value2, _z2)
        );
      }).add([_Vector3, _Vector3, _Vector3], function(value1, value2, result) {
        __privateSet(result, _x2, __privateGet(value1, _x2) - __privateGet(value2, _x2));
        __privateSet(result, _y2, __privateGet(value1, _y2) - __privateGet(value2, _y2));
        __privateSet(result, _z2, __privateGet(value1, _z2) - __privateGet(value2, _z2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["33:Vector3.subtract", read, fast])));
      Vector3 = _Vector3;
      vector3_default = Vector3;
    }
  });

  // src/ray.ts
  var CONSTRUCTOR_SYMBOL3, _position_dec, _direction_dec, _direction, _init3, _position, _Ray, Ray;
  var init_ray = __esm({
    "src/ray.ts"() {
      "use strict";
      init_dist();
      init_decorator();
      init_bounding_box();
      init_bounding_frustum();
      init_bounding_sphere();
      init_plane();
      init_vector3();
      CONSTRUCTOR_SYMBOL3 = /* @__PURE__ */ Symbol("constructor");
      _Ray = class _Ray {
        /**
         * 创建 Ray 实例，实参交由重载构造函数分发。
         * @param params 按重载签名接收的实参列表：无参时使用零向量，或依次为起点与方向。
         */
        constructor(...params) {
          __runInitializers(_init3, 5, this);
          /**
           * Ray 的方向，不要求是单位向量。
           */
          __privateAdd(this, _direction, null);
          /**
           * Ray 的起点。
           */
          __privateAdd(this, _position, null);
          _Ray[CONSTRUCTOR_SYMBOL3].apply(this, params);
        }
        /**
         * 获取 Ray 的方向。
         * @returns 当前的方向向量，不要求为单位向量。
         */
        get direction() {
          return __privateGet(this, _direction);
        }
        set direction(value) {
          __privateSet(this, _direction, value);
        }
        /**
         * 获取 Ray 的起点。
         * @returns 当前的起点向量。
         */
        get position() {
          return __privateGet(this, _position);
        }
        set position(value) {
          __privateSet(this, _position, value);
        }
        /**
         * 结构化构造函数。
         * @returns Ray 实例。
         */
        static ["##STRUCT_CONSTRUCTOR##"]() {
          return new _Ray();
        }
        /**
         * 编译重载构造函数并将本次构造参数分发给匹配的重载。
         * @param params 按重载签名接收的实参列表：无参时使用零向量，或依次为起点与方向。
         */
        static [(_direction_dec = [An(() => Vector3)], _position_dec = [An(() => Vector3)], CONSTRUCTOR_SYMBOL3)](...params) {
          _Ray[CONSTRUCTOR_SYMBOL3] = St().add([], function() {
            __privateSet(this, _position, Vector3.zero);
            __privateSet(this, _direction, Vector3.zero);
          }).add([Vector3, Vector3], function(position, direction) {
            __privateSet(this, _position, position);
            __privateSet(this, _direction, direction);
          }).compile();
          return _Ray[CONSTRUCTOR_SYMBOL3].apply(this, params);
        }
        /**
         * 依次迭代射线的起点与方向。
         * @returns 依次产出起点与方向的迭代器。
         */
        *[Symbol.iterator]() {
          yield __privateGet(this, _position);
          yield __privateGet(this, _direction);
        }
        /**
         * 从视口的近裁剪面向远处发出射线。
         * @param point 屏幕空间坐标点。
         * @param viewport 定义屏幕坐标映射的视口。
         * @param view 视图矩阵。
         * @param projection 投影矩阵。
         * @returns 由视口计算得到、从近裁剪面发出的射线。
         */
        static fromScreenPoint(point, viewport, view2, projection) {
          return viewport.screenPointToRay(point, view2, projection);
        }
        /**
         * 从归一化视口坐标创建射线，左上角为 (0,0)。
         * @param point 归一化视口坐标，左上角为 `(0, 0)`。
         * @param viewport 定义视口坐标映射的视口。
         * @param view 视图矩阵。
         * @param projection 投影矩阵。
         * @returns 由视口计算得到的射线。
         */
        static fromViewportPoint(point, viewport, view2, projection) {
          return viewport.viewportPointToRay(point, view2, projection);
        }
        /**
         * 按射线参数（非距离）计算点。
         * @param t 射线参数，与方向向量长度成比例；方向归一化时才等于世界距离。
         * @param result 接收结果的输出向量，默认新建 `Vector3`；会被写入并返回。
         * @returns 点 `position + direction * t`。
         */
        at(t, result = new Vector3()) {
          const p = this.position, d = this.direction;
          result.x = p.x + t * d.x;
          result.y = p.y + t * d.y;
          result.z = p.z + t * d.z;
          return result;
        }
        /**
         * 成功时一次性写入距离、射线参数和命中点；失败不修改 result。
         * @param target 待求交的目标几何体：包围盒、包围球、包围视锥或平面。
         * @param result 接收命中信息的对象；成功时写入 `distance`、`t` 并改写其 `point`。
         * @returns 相交时返回 `true`；不相交时返回 `false` 且不修改 `result`。
         */
        tryIntersect(target, result) {
          const distance = this.intersects(target);
          if (distance === null) return false;
          const d = this.direction;
          const t = distance === 0 ? 0 : distance / Math.hypot(d.x, d.y, d.z);
          this.at(t, result.point);
          result.distance = distance;
          result.t = t;
          return true;
        }
        /**
         * 以重载方式比较当前 Ray 与指定 Ray 是否相等。
         * @param params 按重载签名接收的实参列表，首项为用于比较的 Ray。
         * @returns 是否相等；传入非 Ray 实参时返回 `false`。
         */
        ["=="](...params) {
          return this.equals.apply(this, params);
        }
        /**
         * 以重载方式比较当前 Ray 与指定 Ray 是否不相等。
         * @param params 按重载签名接收的实参列表，首项为用于比较的 Ray。
         * @returns 是否不相等；传入非 Ray 实参时返回 `true`。
         */
        ["!="](...params) {
          return !this.equals.apply(this, params);
        }
        /**
         * 以重载方式检测 Ray 与目标几何体的相交情况。
         * @param params 按重载签名接收的实参列表，首项为包围盒、包围视锥、包围球或平面。
         * @returns 如果相交则返回自起点沿归一化方向到首个交点的距离，否则为 null。
         */
        intersects(...params) {
          _Ray.prototype.intersects = St().add([BoundingBox], function(box) {
            let tMin = 0;
            let tMax = Infinity;
            const positionX = __privateGet(this, _position).x, positionY = __privateGet(this, _position).y, positionZ = __privateGet(this, _position).z;
            const directionX = __privateGet(this, _direction).x, directionY = __privateGet(this, _direction).y, directionZ = __privateGet(this, _direction).z;
            const length = Math.hypot(directionX, directionY, directionZ);
            if (!Number.isFinite(length)) return null;
            const checkAxis = (position, direction, min, max) => {
              if (direction === 0) {
                if (position < min || position > max) return false;
              } else {
                let t1 = (min - position) / direction;
                let t2 = (max - position) / direction;
                if (t1 > t2) [t1, t2] = [t2, t1];
                if (t1 > tMin) tMin = t1;
                if (t2 < tMax) tMax = t2;
                if (tMin > tMax) return false;
              }
              return true;
            };
            const divisor = length || 1;
            if (!checkAxis(positionX, directionX / divisor, box.min.x, box.max.x) || !checkAxis(positionY, directionY / divisor, box.min.y, box.max.y) || !checkAxis(positionZ, directionZ / divisor, box.min.z, box.max.z)) {
              return null;
            }
            return tMin;
          }).add([BoundingFrustum], function(frustum) {
            return frustum.intersects(this);
          }).add([BoundingSphere], function(sphere2) {
            const p = this.position, d = this.direction, center = sphere2.center;
            const x2 = center.x - p.x, y = center.y - p.y, z5 = center.z - p.z;
            if (Math.hypot(x2, y, z5) <= sphere2.radius) return 0;
            const length = Math.hypot(d.x, d.y, d.z);
            if (!length || !Number.isFinite(length)) return null;
            const u2 = d.x / length, v2 = d.y / length, w4 = d.z / length;
            const along = x2 * u2 + y * v2 + z5 * w4;
            if (along < 0) return null;
            const h = Math.hypot(y * w4 - z5 * v2, z5 * u2 - x2 * w4, x2 * v2 - y * u2);
            if (h > sphere2.radius) return null;
            return Math.max(0, along - Math.sqrt((sphere2.radius - h) * (sphere2.radius + h)));
          }).add([Plane], function(plane) {
            const d = this.direction, n = plane.normal;
            const length = Math.hypot(d.x, d.y, d.z);
            if (!length || !Number.isFinite(length)) return null;
            const den = d.x / length * n.x + d.y / length * n.y + d.z / length * n.z;
            if (Math.abs(den) <= Number.EPSILON * Math.hypot(n.x, n.y, n.z)) return null;
            const result = (-plane.d - Vector3.dot(n, this.position)) / den;
            return result >= 0 ? Math.max(0, result) : null;
          }).compile();
          return _Ray.prototype.intersects.apply(this, params);
        }
        /**
         * 以重载方式判断两条 Ray 是否具有相同的起点与方向。
         * @param params 按重载签名接收的实参列表，首项为用于比较的 Ray。
         * @returns 起点与方向均相等时返回 `true`；传入非 Ray 实参时返回 `false`。
         */
        equals(...params) {
          _Ray.prototype.equals = St([_Ray], function(other) {
            return __privateGet(this, _direction).equals(__privateGet(other, _direction)) && __privateGet(this, _position).equals(__privateGet(other, _position));
          }).any(() => false).compile();
          return _Ray.prototype.equals.apply(this, params);
        }
        /**
         * 以重载方式返回当前 Ray 的 JSON 字符串表示。
         * @param params 按重载签名接收的实参列表，应为空。
         * @returns 包含 `position` 与 `direction` 字段的 JSON 字符串。
         */
        toString(...params) {
          _Ray.prototype.toString = St([], function() {
            return JSON.stringify(this);
          }).compile();
          return _Ray.prototype.toString.apply(this, params);
        }
        /**
         * 返回当前 Ray 的 JSON 表示形式。
         * @returns 当前 Ray 的 JSON 表示形式。
         */
        toJSON() {
          return {
            /** 射线起点。 */
            position: __privateGet(this, _position),
            /** 射线方向。 */
            direction: __privateGet(this, _direction)
          };
        }
      };
      _init3 = __decoratorStart(null);
      _direction = new WeakMap();
      _position = new WeakMap();
      __decorateElement(_init3, 3, "direction", _direction_dec, _Ray);
      __decorateElement(_init3, 3, "position", _position_dec, _Ray);
      __decoratorMetadata(_init3, _Ray);
      Ray = _Ray;
    }
  });

  // src/bounding-sphere.ts
  function farthestDistanceSquared(center, min, max) {
    const a = (center - min) ** 2, b = (center - max) ** 2;
    return Number.isNaN(a) ? b : Number.isNaN(b) ? a : Math.max(a, b);
  }
  var CONSTRUCTOR_SYMBOL4, _radius_dec, _center_dec, _center, _init4, _radius, _BoundingSphere_static, merge_fn, _BoundingSphere, BoundingSphere, bounding_sphere_default;
  var init_bounding_sphere = __esm({
    "src/bounding-sphere.ts"() {
      "use strict";
      init_jyostudio_overload_bindings();
      init_list();
      init_list2();
      init_dist();
      init_decorator();
      init_bounding_box();
      init_bounding_frustum();
      init_containment_type();
      init_matrix();
      init_plane();
      init_plane_intersection_type();
      init_ray();
      init_vector3();
      CONSTRUCTOR_SYMBOL4 = /* @__PURE__ */ Symbol("constructor");
      _BoundingSphere = class _BoundingSphere {
        /**
         * 按重载签名转发构造参数，初始化新的 BoundingSphere 实例。
         * @param params 按重载签名接收的实参列表。
         */
        constructor(...params) {
          __runInitializers(_init4, 5, this);
          /**
           * 球体的中心点。
           */
          __privateAdd(this, _center, null);
          /**
           * 球形半径。
           */
          __privateAdd(this, _radius, 0);
          _BoundingSphere[CONSTRUCTOR_SYMBOL4].apply(this, params);
        }
        /**
         * 获取球体的中心点。
         * @returns 当前球心 Vector3 的引用。
         */
        get center() {
          return __privateGet(this, _center);
        }
        set center(value) {
          __privateSet(this, _center, value);
        }
        /**
         * 获取球形半径。
         * @returns 当前球体半径。
         */
        get radius() {
          return __privateGet(this, _radius);
        }
        set radius(value) {
          __privateSet(this, _radius, value);
        }
        /**
         * 结构化构造函数。
         * @returns 一个新的空 BoundingSphere 实例。
         */
        static ["##STRUCT_CONSTRUCTOR##"]() {
          return new _BoundingSphere();
        }
        /**
         * 构造重载分派器，支持无参或由球心与半径构造。
         * @param params 按重载签名接收的实参列表。
         */
        static [(_center_dec = [An(() => Vector3)], _radius_dec = [Nn(Number)], CONSTRUCTOR_SYMBOL4)](...params) {
          _BoundingSphere[CONSTRUCTOR_SYMBOL4] = St().add([], function() {
            __privateSet(this, _center, Vector3.zero);
            __privateSet(this, _radius, 0);
          }).add([Vector3, Number], function(center, radius) {
            __privateSet(this, _center, center);
            __privateSet(this, _radius, radius);
          }).compile();
          return _BoundingSphere[CONSTRUCTOR_SYMBOL4].apply(this, params);
        }
        /**
         * 按球心、半径的顺序迭代球体数据。
         * @returns 依次产出 center 与 radius 的迭代器。
         */
        *[Symbol.iterator]() {
          yield __privateGet(this, _center);
          yield __privateGet(this, _radius);
        }
        /**
         * 从 BoundingBox 创建 BoundingSphere 的重载实现，按是否提供 `result` 分派到对应重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新的 BoundingSphere 实例；提供 `result` 时返回 `undefined`。
         */
        static createFromBoundingBox(...params) {
          _BoundingSphere.createFromBoundingBox = St().add([BoundingBox], function(box) {
            const center = new Vector3(
              (box.min.x + box.max.x) / 2,
              (box.min.y + box.max.y) / 2,
              (box.min.z + box.max.z) / 2
            );
            const radius = Vector3.distance(center, box.max);
            return new _BoundingSphere(center, radius);
          }).add([BoundingBox, _BoundingSphere], function(box, result) {
            result.center = new Vector3(
              (box.min.x + box.max.x) / 2,
              (box.min.y + box.max.y) / 2,
              (box.min.z + box.max.z) / 2
            );
            result.radius = Vector3.distance(result.center, box.max);
          }).compile();
          return _BoundingSphere.createFromBoundingBox.apply(this, params);
        }
        /**
         * 从 BoundingFrustum 创建 BoundingSphere 的重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 包含该视锥所有角点的新 BoundingSphere 实例。
         */
        static createFromFrustum(...params) {
          _BoundingSphere.createFromFrustum = St([BoundingFrustum], function(frustum) {
            return _BoundingSphere.createFromPoints(frustum.getCorners());
          }).compile();
          return _BoundingSphere.createFromFrustum.apply(this, params);
        }
        /**
         * 从点列表创建 BoundingSphere 的重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 包含所有给定点的 BoundingSphere 实例。
         */
        static createFromPoints(...params) {
          _BoundingSphere.createFromPoints = St([re.T(Vector3)], function(points) {
            if (points.length === 0) {
              throw new Error("points \u4E2D\u5E94\u81F3\u5C11\u5305\u542B\u4E00\u4E2A\u70B9\u3002");
            }
            let minX = Infinity, minY = Infinity, minZ = Infinity;
            let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
            const get = points.get, length = points.length;
            for (let i = 0; i < length; ++i) {
              const { x: x2, y, z: z5 } = requireElement(get(i));
              minX = Math.min(minX, x2);
              maxX = Math.max(maxX, x2);
              minY = Math.min(minY, y);
              maxY = Math.max(maxY, y);
              minZ = Math.min(minZ, z5);
              maxZ = Math.max(maxZ, z5);
            }
            const sqDistX = (minX - maxX) ** 2;
            const sqDistY = (minY - maxY) ** 2;
            const sqDistZ = (minZ - maxZ) ** 2;
            let cx = 0, cy = 0, cz = 0, extent;
            if (sqDistY > sqDistX && sqDistY > sqDistZ) {
              cy = (minY + maxY) * 0.5;
              extent = maxY - cy;
            } else if (sqDistZ > sqDistX && sqDistZ > sqDistY) {
              cz = (minZ + maxZ) * 0.5;
              extent = maxZ - cz;
            } else {
              cx = (minX + maxX) * 0.5;
              extent = maxX - cx;
            }
            let radius = Math.sqrt(extent ** 2);
            let sqRadius = radius * radius;
            for (let i = 0; i < length; ++i) {
              const { x: x2, y, z: z5 } = requireElement(get(i));
              const dx = x2 - cx, dy = y - cy, dz = z5 - cz;
              const sqDist = dx ** 2 + dy ** 2 + dz ** 2;
              if (sqDist > sqRadius) {
                const invDistance = 1 / Math.sqrt(sqDist);
                cx = (cx - dx * invDistance * radius + x2) * 0.5;
                cy = (cy - dy * invDistance * radius + y) * 0.5;
                cz = (cz - dz * invDistance * radius + z5) * 0.5;
                radius = Math.sqrt((x2 - cx) ** 2 + (y - cy) ** 2 + (z5 - cz) ** 2);
                sqRadius = radius * radius;
              }
            }
            return new _BoundingSphere(new Vector3(cx, cy, cz), radius);
          }).compile();
          return _BoundingSphere.createFromPoints.apply(this, params);
        }
        /**
         * 相等运算符重载实现，将实参转发给 `equals` 进行比较。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个 BoundingSphere 是否相等。
         */
        ["=="](...params) {
          return this.equals.apply(this, params);
        }
        /**
         * 不等运算符重载实现，将实参转发给 `equals` 后取反。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个 BoundingSphere 是否不相等。
         */
        ["!="](...params) {
          return !this.equals.apply(this, params);
        }
        /**
         * 包含测试重载实现，按参数类型分派到 BoundingBox、BoundingFrustum、BoundingSphere 或 Vector3 的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 测试包含结果。
         */
        contains(...params) {
          _BoundingSphere.prototype.contains = St().add([BoundingBox], function(box) {
            const { x: x2, y, z: z5 } = __privateGet(this, _center);
            const min = box.min, max = box.max;
            const sqRadius = __privateGet(this, _radius) ** 2;
            const farthest = farthestDistanceSquared(x2, min.x, max.x) + farthestDistanceSquared(y, min.y, max.y) + farthestDistanceSquared(z5, min.z, max.z);
            if (!(farthest > sqRadius)) return containment_type_default.contains;
            const dx = x2 < min.x ? x2 - min.x : x2 > max.x ? x2 - max.x : 0;
            const dy = y < min.y ? y - min.y : y > max.y ? y - max.y : 0;
            const dz = z5 < min.z ? z5 - min.z : z5 > max.z ? z5 - max.z : 0;
            return dx ** 2 + dy ** 2 + dz ** 2 <= sqRadius ? containment_type_default.intersects : containment_type_default.disjoint;
          }).add([BoundingFrustum], function(frustum) {
            let inside = true;
            const corners = frustum.getCorners();
            for (var i = 0; i < corners.length; i++) {
              if (this.contains(requireElement(corners[i])) === containment_type_default.disjoint) {
                inside = false;
                break;
              }
            }
            if (inside) return containment_type_default.contains;
            if (frustum.intersects(this)) {
              return containment_type_default.intersects;
            }
            return containment_type_default.disjoint;
          }).add([_BoundingSphere], function(sphere2) {
            const sqDistance = Vector3.distanceSquared(__privateGet(sphere2, _center), __privateGet(this, _center));
            const radiusSum = __privateGet(sphere2, _radius) + __privateGet(this, _radius);
            const radiusDiff = __privateGet(this, _radius) - __privateGet(sphere2, _radius);
            if (sqDistance > radiusSum * radiusSum) return containment_type_default.disjoint;
            else if (radiusDiff >= 0 && sqDistance <= radiusDiff * radiusDiff) return containment_type_default.contains;
            else return containment_type_default.intersects;
          }).add([Vector3], function(point) {
            const sqRadius = __privateGet(this, _radius) ** 2;
            const sqDistance = Vector3.distanceSquared(point, __privateGet(this, _center));
            if (sqDistance > sqRadius) return containment_type_default.disjoint;
            else if (sqDistance < sqRadius) return containment_type_default.contains;
            else return containment_type_default.intersects;
          }).compile();
          return _BoundingSphere.prototype.contains.apply(this, params);
        }
        /**
         * 相等比较重载实现，按参数类型分派；非 BoundingSphere 参数返回 false。
         * @param params 按重载签名接收的实参列表。
         * @returns 指定的 BoundingSphere 是否等于当前 BoundingSphere。
         */
        equals(...params) {
          _BoundingSphere.prototype.equals = St([_BoundingSphere], function(other) {
            return __privateGet(this, _center).equals(__privateGet(other, _center)) && __privateGet(this, _radius) === __privateGet(other, _radius);
          }).any(() => false).compile();
          return _BoundingSphere.prototype.equals.apply(this, params);
        }
        /**
         * 相交检查重载实现，按参数类型分派到 Plane、BoundingBox、BoundingFrustum、BoundingSphere 或 Ray 的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 根据具体重载返回平面相交类型、布尔值或射线相交距离（未相交时为 `null`）。
         */
        intersects(...params) {
          _BoundingSphere.prototype.intersects = St().add([Plane], function(plane) {
            let distance = Vector3.dot(plane.normal, __privateGet(this, _center));
            distance += plane.d;
            if (distance > __privateGet(this, _radius)) return plane_intersection_type_default.front;
            else if (distance < -__privateGet(this, _radius)) return plane_intersection_type_default.back;
            else return plane_intersection_type_default.intersecting;
          }).add([BoundingBox], function(box) {
            return box.intersects(this);
          }).add([BoundingFrustum], function(frustum) {
            return frustum.intersects(this);
          }).add([_BoundingSphere], function(sphere2) {
            const sqDistance = Vector3.distanceSquared(__privateGet(sphere2, _center), __privateGet(this, _center));
            if (sqDistance > (__privateGet(sphere2, _radius) + __privateGet(this, _radius)) ** 2) return false;
            else return true;
          }).add([Ray], function(ray) {
            return ray.intersects(this);
          }).compile();
          return _BoundingSphere.prototype.intersects.apply(this, params);
        }
        /**
         * 变换重载实现，按是否提供 `result` 分派到返回新实例或原地写入两种方式。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回变换后的新 BoundingSphere 实例；提供 `result` 时返回 `undefined`。
         */
        transform(...params) {
          _BoundingSphere.prototype.transform = St().add([Matrix], function(matrix) {
            const center = Vector3.transform(__privateGet(this, _center), matrix);
            const m11 = matrix.m11, m12 = matrix.m12, m13 = matrix.m13;
            const m21 = matrix.m21, m22 = matrix.m22, m23 = matrix.m23;
            const m31 = matrix.m31, m32 = matrix.m32, m33 = matrix.m33;
            const max1 = Math.max(
              m11 * m11 + m12 * m12 + m13 * m13,
              m21 * m21 + m22 * m22 + m23 * m23
            );
            const max2 = Math.max(max1, m31 * m31 + m32 * m32 + m33 * m33);
            return new _BoundingSphere(center, __privateGet(this, _radius) * Math.sqrt(max2));
          }).add([Matrix, _BoundingSphere], function(matrix, result) {
            __privateSet(result, _center, Vector3.transform(__privateGet(this, _center), matrix));
            const m11 = matrix.m11, m12 = matrix.m12, m13 = matrix.m13;
            const m21 = matrix.m21, m22 = matrix.m22, m23 = matrix.m23;
            const m31 = matrix.m31, m32 = matrix.m32, m33 = matrix.m33;
            const max1 = Math.max(
              m11 * m11 + m12 * m12 + m13 * m13,
              m21 * m21 + m22 * m22 + m23 * m23
            );
            const max2 = Math.max(max1, m31 * m31 + m32 * m32 + m33 * m33);
            __privateSet(result, _radius, __privateGet(this, _radius) * Math.sqrt(max2));
          }).compile();
          return _BoundingSphere.prototype.transform.apply(this, params);
        }
        /**
         * 字符串转换重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前 BoundingSphere 的 JSON 字符串表示。
         */
        toString(...params) {
          _BoundingSphere.prototype.toString = St([], function() {
            return JSON.stringify(this);
          }).compile();
          return _BoundingSphere.prototype.toString.apply(this, params);
        }
        /**
         * 返回当前 BoundingSphere 的 JSON 表示形式。
         * @returns 包含 center 和 radius 字段的普通对象，供 `JSON.stringify` 序列化使用。
         */
        toJSON() {
          return {
            /** 球心坐标的 JSON 表示。 */
            center: __privateGet(this, _center).toJSON(),
            /** 球体半径。 */
            radius: __privateGet(this, _radius)
          };
        }
      };
      _init4 = __decoratorStart(null);
      _center = new WeakMap();
      _radius = new WeakMap();
      _BoundingSphere_static = new WeakSet();
      merge_fn = function(original, additional, result) {
        const a = __privateGet(original, _center), b = __privateGet(additional, _center);
        const r1 = __privateGet(original, _radius), r2 = __privateGet(additional, _radius);
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        const distance = Math.sqrt(dx ** 2 + dy ** 2 + dz ** 2);
        let center, radius;
        if (distance <= r1 + r2 && distance <= r1 - r2) {
          center = a;
          radius = r1;
        } else if (distance <= r1 + r2 && distance <= r2 - r1) {
          center = b;
          radius = r2;
        } else {
          const leftRadius = Math.max(r1 - distance, r2);
          const rightRadius = Math.max(r1 + distance, r2);
          const adjustmentFactor = (leftRadius - rightRadius) / (2 * distance);
          center = new Vector3(
            a.x + (dx + dx * adjustmentFactor),
            a.y + (dy + dy * adjustmentFactor),
            a.z + (dz + dz * adjustmentFactor)
          );
          radius = (leftRadius + rightRadius) / 2;
        }
        if (!result) return new _BoundingSphere(center, radius);
        __privateSet(result, _center, center);
        __privateSet(result, _radius, radius);
        return result;
      };
      __decorateElement(_init4, 3, "center", _center_dec, _BoundingSphere);
      __decorateElement(_init4, 3, "radius", _radius_dec, _BoundingSphere);
      __privateAdd(_BoundingSphere, _BoundingSphere_static);
      __decoratorMetadata(_init4, _BoundingSphere);
      /**
       * 创建包含两个指定 BoundingSphere 实例的 BoundingSphere。
       * 省略 `result` 时返回新实例；传入 `result` 时原地写入并返回 `void`。
       * @param original 要合并的 BoundingSphere。
       * @param additional 要合并的另一个 BoundingSphere。
       * @param result [OutAttribute] 接收合并结果的 BoundingSphere，会被原地写入。
       * @returns 省略 `result` 时返回合并后的新 BoundingSphere 实例；提供 `result` 时返回 `void`。
       */
      __publicField(_BoundingSphere, "createMerged", St().add([_BoundingSphere, _BoundingSphere], function(original, additional) {
        var _a7;
        return __privateMethod(_a7 = _BoundingSphere, _BoundingSphere_static, merge_fn).call(_a7, original, additional);
      }).add([_BoundingSphere, _BoundingSphere, _BoundingSphere], function(original, additional, result) {
        var _a7;
        __privateMethod(_a7 = _BoundingSphere, _BoundingSphere_static, merge_fn).call(_a7, original, additional, result);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["26:BoundingSphere.createMerged", read, fast])));
      BoundingSphere = _BoundingSphere;
      bounding_sphere_default = BoundingSphere;
    }
  });

  // src/bounding-frustum.ts
  var CONSTRUCTOR_SYMBOL5, _matrix_dec, _symmetricDepth, _reverseZ, _unbounded, _BoundingFrustum_static, planeCount_get, _matrix, _init5, _corners, _planes, _BoundingFrustum_instances, createCorners_fn, createPlanes_fn, intersectionPoint_fn, normalizePlane_fn, _BoundingFrustum, BoundingFrustum;
  var init_bounding_frustum = __esm({
    "src/bounding-frustum.ts"() {
      "use strict";
      init_list();
      init_dist();
      init_decorator();
      init_bounding_box();
      init_bounding_sphere();
      init_containment_type();
      init_matrix();
      init_plane();
      init_plane_intersection_type();
      init_ray();
      init_vector3();
      CONSTRUCTOR_SYMBOL5 = /* @__PURE__ */ Symbol("constructor");
      _BoundingFrustum = class _BoundingFrustum {
        /**
         * 按重载签名转发构造参数，初始化新的 BoundingFrustum 实例。
         * @param params 按重载签名接收的实参列表。
         */
        constructor(...params) {
          __runInitializers(_init5, 5, this);
          __privateAdd(this, _BoundingFrustum_instances);
          /** 是否使用对称深度范围（[-1, 1] 约定）。 */
          __privateAdd(this, _symmetricDepth, false);
          /** 是否交换近、远平面以匹配逆 Z（reverse-Z）投影。 */
          __privateAdd(this, _reverseZ, false);
          /** 当前视锥是否为无有限远裁剪面的无限远视锥。 */
          __privateAdd(this, _unbounded, false);
          /**
           * 描述此边界视锥的 Matrix。
           */
          __privateAdd(this, _matrix, null);
          /**
           * 边界视锥的角点集合。
           */
          __privateAdd(this, _corners, []);
          /**
           * 边界视锥的平面集合。
           */
          __privateAdd(this, _planes, []);
          _BoundingFrustum[CONSTRUCTOR_SYMBOL5].apply(this, params);
        }
        /**
         * 是否为无有限远裁剪面的视锥。
         * @returns 远裁剪面为无限远时返回 true，否则返回 false。
         */
        get infiniteFar() {
          return __privateGet(this, _unbounded);
        }
        /**
         * 从视图投影矩阵提取裁剪面。深度范围、逆 Z 需要与投影一致。
         * @param matrix 视图矩阵与投影矩阵的组合矩阵。
         * @param options 投影约定；未指定时按右手系、深度范围 [0, 1]、非逆 Z 处理。
         * @returns 根据该矩阵提取出平面与角点的新 BoundingFrustum 实例。
         */
        static fromMatrix(matrix, options = {}) {
          return new _BoundingFrustum(matrix, options);
        }
        /**
         * 指定 BoundingFrustum 中的角点总数 (8)。
         * @returns 角点总数，恒为 8。
         */
        static get cornerCount() {
          return 8;
        }
        /**
         * 获取描述此边界视锥的 Matrix。
         * @returns 当前视图投影组合矩阵的引用。
         */
        get matrix() {
          return __privateGet(this, _matrix);
        }
        set matrix(value) {
          __privateSet(this, _matrix, value);
          __privateMethod(this, _BoundingFrustum_instances, createPlanes_fn).call(this);
          __privateMethod(this, _BoundingFrustum_instances, createCorners_fn).call(this);
        }
        /**
         * 获取 BoundingFrustum 的近处平面。
         * @returns 近裁剪面的 Plane 对象。
         */
        get near() {
          return __privateGet(this, _planes)[0];
        }
        /**
         * 获取 BoundingFrustum 的远处平面。
         * @returns 远裁剪面的 Plane 对象。
         */
        get far() {
          return __privateGet(this, _planes)[1];
        }
        /**
         * 获取 BoundingFrustum 的左侧平面。
         * @returns 左侧裁剪面的 Plane 对象。
         */
        get left() {
          return __privateGet(this, _planes)[2];
        }
        /**
         * 获取 BoundingFrustum 的右侧平面。
         * @returns 右侧裁剪面的 Plane 对象。
         */
        get right() {
          return __privateGet(this, _planes)[3];
        }
        /**
         * 获取 BoundingFrustum 的顶部平面。
         * @returns 顶部裁剪面的 Plane 对象。
         */
        get top() {
          return __privateGet(this, _planes)[4];
        }
        /**
         * 获取 BoundingFrustum 的底部平面。
         * @returns 底部裁剪面的 Plane 对象。
         */
        get bottom() {
          return __privateGet(this, _planes)[5];
        }
        /**
         * 构造重载分派器，支持仅传矩阵，或传矩阵加投影约定对象两种方式。
         * @param params 按重载签名接收的实参列表。
         */
        static [(_matrix_dec = [An(() => Matrix)], CONSTRUCTOR_SYMBOL5)](...params) {
          _BoundingFrustum[CONSTRUCTOR_SYMBOL5] = St([Matrix], function(value) {
            this.matrix = value;
          }).add([Matrix, Object], function(value, options) {
            if (!options || typeof options !== "object") throw new TypeError("\u9700\u8981\u6295\u5F71\u7EA6\u5B9A\u3002");
            const convention2 = options;
            __privateSet(this, _symmetricDepth, convention2.depthRange === "negative-one-to-one");
            __privateSet(this, _reverseZ, convention2.reverseZ ?? false);
            this.matrix = value;
          }).compile();
          return _BoundingFrustum[CONSTRUCTOR_SYMBOL5].apply(this, params);
        }
        /**
         * 迭代当前视锥所基于的视图投影矩阵。
         * @returns 仅产出当前 matrix 的迭代器。
         */
        *[Symbol.iterator]() {
          yield __privateGet(this, _matrix);
        }
        /**
         * 相等运算符重载实现，将实参转发给 `equals` 进行比较。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个 BoundingFrustum 是否相等。
         */
        ["=="](...params) {
          return this.equals.apply(this, params);
        }
        /**
         * 不等运算符重载实现，将实参转发给 `equals` 后取反。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个 BoundingFrustum 是否不相等。
         */
        ["!="](...params) {
          return !this.equals.apply(this, params);
        }
        /**
         * 包含测试重载实现，按参数类型分派到 BoundingBox、BoundingFrustum、BoundingSphere 或 Vector3 的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 测试包含的结果。
         */
        contains(...params) {
          _BoundingFrustum.prototype.contains = St().add([BoundingBox], function(box) {
            let intersects2 = false;
            let planeCount = __privateGet(_BoundingFrustum, _BoundingFrustum_static, planeCount_get);
            for (let i = 0; i < planeCount; ++i) {
              if (i === 1 && __privateGet(this, _unbounded)) continue;
              let planeIntersectionType = box.intersects(__privateGet(this, _planes)[i]);
              switch (planeIntersectionType) {
                case plane_intersection_type_default.front:
                  return containment_type_default.disjoint;
                case plane_intersection_type_default.intersecting:
                  intersects2 = true;
                  break;
              }
            }
            return intersects2 ? containment_type_default.intersects : containment_type_default.contains;
          }).add([_BoundingFrustum], function(frustum) {
            if (this === frustum) return containment_type_default.contains;
            let intersects2 = false;
            const planeCount = __privateGet(_BoundingFrustum, _BoundingFrustum_static, planeCount_get);
            for (let i = 0; i < planeCount; ++i) {
              if (i === 1 && __privateGet(this, _unbounded)) continue;
              let planeIntersectionType = frustum.intersects(__privateGet(this, _planes)[i]);
              switch (planeIntersectionType) {
                case plane_intersection_type_default.front:
                  return containment_type_default.disjoint;
                case plane_intersection_type_default.intersecting:
                  intersects2 = true;
                  break;
              }
            }
            return intersects2 ? containment_type_default.intersects : containment_type_default.contains;
          }).add([BoundingSphere], function(sphere2) {
            let intersects2 = false;
            const planeCount = __privateGet(_BoundingFrustum, _BoundingFrustum_static, planeCount_get);
            for (let i = 0; i < planeCount; ++i) {
              if (i === 1 && __privateGet(this, _unbounded)) continue;
              let planeIntersectionType = sphere2.intersects(__privateGet(this, _planes)[i]);
              switch (planeIntersectionType) {
                case plane_intersection_type_default.front:
                  return containment_type_default.disjoint;
                case plane_intersection_type_default.intersecting:
                  intersects2 = true;
                  break;
              }
            }
            return intersects2 ? containment_type_default.intersects : containment_type_default.contains;
          }).add([Vector3], function(point) {
            const planeCount = __privateGet(_BoundingFrustum, _BoundingFrustum_static, planeCount_get);
            for (let i = 0; i < planeCount; ++i) {
              let plane = __privateGet(this, _planes)[i];
              if (point.x * plane.normal.x + point.y * plane.normal.y + point.z * plane.normal.z + plane.d > 0) {
                return containment_type_default.disjoint;
              }
            }
            return containment_type_default.contains;
          }).compile();
          return _BoundingFrustum.prototype.contains.apply(this, params);
        }
        /**
         * 相等比较重载实现，按参数类型分派；非 BoundingFrustum 参数返回 false。
         * @param params 按重载签名接收的实参列表。
         * @returns 指定的 BoundingFrustum 是否等于当前 BoundingFrustum。
         */
        equals(...params) {
          _BoundingFrustum.prototype.equals = St([_BoundingFrustum], function(other) {
            return __privateGet(this, _reverseZ) === __privateGet(other, _reverseZ) && __privateGet(this, _symmetricDepth) === __privateGet(other, _symmetricDepth) && __privateGet(this, _matrix).equals(__privateGet(other, _matrix));
          }).any(() => false).compile();
          return _BoundingFrustum.prototype.equals.apply(this, params);
        }
        /**
         * 角点获取重载实现，按是否提供 `corners` 分派到返回新列表或原地写入两种方式；无限远视锥会抛出 `RangeError`。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `corners` 时返回包含 8 个角点的新 List；提供 `corners` 时返回 `undefined`。
         */
        getCorners(...params) {
          _BoundingFrustum.prototype.getCorners = St().add([], function() {
            if (__privateGet(this, _unbounded)) throw new RangeError("\u65E0\u9650\u8FDC\u89C6\u9525\u6CA1\u6709\u516B\u4E2A\u6709\u9650\u89D2\u70B9\u3002");
            return new re(Vector3, __privateGet(this, _corners).map((p) => new Vector3(p.x, p.y, p.z)));
          }).add([re.T(Vector3)], function(corners) {
            if (__privateGet(this, _unbounded)) throw new RangeError("\u65E0\u9650\u8FDC\u89C6\u9525\u6CA1\u6709\u516B\u4E2A\u6709\u9650\u89D2\u70B9\u3002");
            if (corners.length < _BoundingFrustum.cornerCount) {
              throw new RangeError("corners \u7684\u957F\u5EA6\u5C0F\u4E8E BoundingFrustum.cornerCount\u3002");
            }
            for (let i = 0; i < __privateGet(this, _corners).length; i++) {
              const source2 = __privateGet(this, _corners)[i];
              const target = corners[i] ?? (corners[i] = new Vector3());
              target.x = source2.x;
              target.y = source2.y;
              target.z = source2.z;
            }
          }).compile();
          return _BoundingFrustum.prototype.getCorners.apply(this, params);
        }
        /**
         * 相交检查重载实现，按参数类型分派到 Plane、BoundingBox、BoundingFrustum、BoundingSphere 或 Ray 的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 根据具体重载返回平面相交类型、布尔值或射线相交距离参数（未相交时为 `null`）。
         */
        intersects(...params) {
          _BoundingFrustum.prototype.intersects = St().add([Plane], function(plane) {
            const corners = __privateGet(this, _corners);
            const result = plane.intersects(corners[0]);
            if (result === plane_intersection_type_default.intersecting) return result;
            for (let i = 1; i < corners.length; i++) {
              if (plane.intersects(corners[i]) !== result) return plane_intersection_type_default.intersecting;
            }
            if (__privateGet(this, _unbounded)) {
              const sign = result === plane_intersection_type_default.front ? 1 : -1;
              for (const side of [this.left, this.right]) {
                for (const cap of [this.top, this.bottom]) {
                  const edge = Vector3.cross(side.normal, cap.normal);
                  const inward = Vector3.dot(edge, this.near.normal) < 0 ? 1 : -1;
                  if (sign * inward * Vector3.dot(plane.normal, edge) < 0) return plane_intersection_type_default.intersecting;
                }
              }
            }
            return result;
          }).add([BoundingBox], function(box) {
            return this.contains(box) !== containment_type_default.disjoint;
          }).add([_BoundingFrustum], function(frustum) {
            return this.contains(frustum) !== containment_type_default.disjoint;
          }).add([BoundingSphere], function(sphere2) {
            return this.contains(sphere2) !== containment_type_default.disjoint;
          }).add([Ray], function(ray) {
            const p = ray.position, d = ray.direction;
            const length = Math.hypot(d.x, d.y, d.z);
            if (!Number.isFinite(length)) return null;
            const divisor = length || 1;
            const dx = d.x / divisor, dy = d.y / divisor, dz = d.z / divisor;
            let enter = 0, exit = Infinity;
            for (const plane of __privateGet(this, _planes)) {
              const n = plane.normal;
              const origin = n.x * p.x + n.y * p.y + n.z * p.z + plane.d;
              const slope = n.x * dx + n.y * dy + n.z * dz;
              if (slope === 0) {
                if (origin > 0) return null;
              } else if (slope < 0) enter = Math.max(enter, -origin / slope);
              else exit = Math.min(exit, -origin / slope);
              if (exit < enter) return null;
            }
            return enter;
          }).compile();
          return _BoundingFrustum.prototype.intersects.apply(this, params);
        }
        /**
         * 字符串转换重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前 BoundingFrustum 的 JSON 字符串表示。
         */
        toString(...params) {
          _BoundingFrustum.prototype.toString = St([], function() {
            return JSON.stringify(this);
          }).compile();
          return _BoundingFrustum.prototype.toString.apply(this, params);
        }
        /**
         * 返回当前 BoundingFrustum 的 JSON 表示形式。
         * @returns 包含六个裁剪面字段的普通对象，供 `JSON.stringify` 序列化使用。
         */
        toJSON() {
          return {
            /** 近裁剪面。 */
            near: this.near,
            /** 远裁剪面。 */
            far: this.far,
            /** 左侧裁剪面。 */
            left: this.left,
            /** 右侧裁剪面。 */
            right: this.right,
            /** 顶部裁剪面。 */
            top: this.top,
            /** 底部裁剪面。 */
            bottom: this.bottom
          };
        }
      };
      _init5 = __decoratorStart(null);
      _symmetricDepth = new WeakMap();
      _reverseZ = new WeakMap();
      _unbounded = new WeakMap();
      _BoundingFrustum_static = new WeakSet();
      planeCount_get = function() {
        return 6;
      };
      _matrix = new WeakMap();
      _corners = new WeakMap();
      _planes = new WeakMap();
      _BoundingFrustum_instances = new WeakSet();
      /**
       * 根据当前裁剪面重新计算视锥角点；无限远视锥仅生成近面的 4 个角点，否则生成全部 8 个角点。
       */
      createCorners_fn = function() {
        const p = __privateGet(this, _planes);
        __privateSet(this, _corners, [
          __privateMethod(this, _BoundingFrustum_instances, intersectionPoint_fn).call(this, p[0], p[2], p[4]),
          __privateMethod(this, _BoundingFrustum_instances, intersectionPoint_fn).call(this, p[0], p[3], p[4]),
          __privateMethod(this, _BoundingFrustum_instances, intersectionPoint_fn).call(this, p[0], p[3], p[5]),
          __privateMethod(this, _BoundingFrustum_instances, intersectionPoint_fn).call(this, p[0], p[2], p[5])
        ]);
        if (!__privateGet(this, _unbounded)) __privateGet(this, _corners).push(
          __privateMethod(this, _BoundingFrustum_instances, intersectionPoint_fn).call(this, p[1], p[2], p[4]),
          __privateMethod(this, _BoundingFrustum_instances, intersectionPoint_fn).call(this, p[1], p[3], p[4]),
          __privateMethod(this, _BoundingFrustum_instances, intersectionPoint_fn).call(this, p[1], p[3], p[5]),
          __privateMethod(this, _BoundingFrustum_instances, intersectionPoint_fn).call(this, p[1], p[2], p[5])
        );
      };
      /**
       * 从视图投影矩阵提取 6 个裁剪面，按逆 Z 约定交换近远面，归一化各平面并识别无限远视锥。
       */
      createPlanes_fn = function() {
        const m = __privateGet(this, _matrix);
        const m11 = m.m11, m12 = m.m12, m13 = m.m13, m14 = m.m14;
        const m21 = m.m21, m22 = m.m22, m23 = m.m23, m24 = m.m24;
        const m31 = m.m31, m32 = m.m32, m33 = m.m33, m34 = m.m34;
        const m41 = m.m41, m42 = m.m42, m43 = m.m43, m44 = m.m44;
        __privateSet(this, _planes, [
          __privateGet(this, _symmetricDepth) ? new Plane(-m13 - m14, -m23 - m24, -m33 - m34, -m43 - m44) : new Plane(-m13, -m23, -m33, -m43),
          new Plane(m13 - m14, m23 - m24, m33 - m34, m43 - m44),
          new Plane(-m14 - m11, -m24 - m21, -m34 - m31, -m44 - m41),
          new Plane(m11 - m14, m21 - m24, m31 - m34, m41 - m44),
          new Plane(m12 - m14, m22 - m24, m32 - m34, m42 - m44),
          new Plane(-m14 - m12, -m24 - m22, -m34 - m32, -m44 - m42)
        ]);
        if (__privateGet(this, _reverseZ)) [__privateGet(this, _planes)[0], __privateGet(this, _planes)[1]] = [__privateGet(this, _planes)[1], __privateGet(this, _planes)[0]];
        __privateSet(this, _unbounded, this.far.normal.lengthSquared() === 0 && this.far.d < 0);
        for (const plane of __privateGet(this, _planes)) {
          if (__privateGet(this, _unbounded) && plane === this.far) continue;
          __privateMethod(this, _BoundingFrustum_instances, normalizePlane_fn).call(this, plane);
        }
      };
      /**
       * 计算三个平面的交点。
       * @param a 第一个平面。
       * @param b 第二个平面。
       * @param c 第三个平面。
       * @returns 由三个平面交点坐标构成的新 Vector3 实例。
       */
      intersectionPoint_fn = function(a, b, c2) {
        const { x: ax, y: ay, z: az } = a.normal;
        const { x: bx, y: by, z: bz } = b.normal;
        const { x: cx, y: cy, z: cz } = c2.normal;
        const bcx = by * cz - cy * bz, bcy = -(bx * cz - cx * bz), bcz = bx * cy - cx * by;
        const f = -(ax * bcx + ay * bcy + az * bcz);
        const ad = a.d, bd = b.d, cd = c2.d;
        return new Vector3(
          (bcx * ad + (cy * az - ay * cz) * bd + (ay * bz - by * az) * cd) / f,
          (bcy * ad + -(cx * az - ax * cz) * bd + -(ax * bz - bx * az) * cd) / f,
          (bcz * ad + (cx * ay - ax * cy) * bd + (ax * by - bx * ay) * cd) / f
        );
      };
      /**
       * 将平面法线归一化为单位长度，并按相同比例缩放距离 d。
       * @param p 要原地归一化的平面。
       */
      normalizePlane_fn = function(p) {
        const planeNormal = p.normal;
        const factor = 1 / planeNormal.length();
        planeNormal.x *= factor;
        planeNormal.y *= factor;
        planeNormal.z *= factor;
        p.d *= factor;
      };
      __decorateElement(_init5, 3, "matrix", _matrix_dec, _BoundingFrustum);
      __privateAdd(_BoundingFrustum, _BoundingFrustum_static);
      __decoratorMetadata(_init5, _BoundingFrustum);
      BoundingFrustum = _BoundingFrustum;
    }
  });

  // src/bounding-box.ts
  var CONSTRUCTOR_SYMBOL6, _min_dec, _max_dec, _max, _init6, _min, _BoundingBox, BoundingBox, bounding_box_default;
  var init_bounding_box = __esm({
    "src/bounding-box.ts"() {
      "use strict";
      init_jyostudio_overload_bindings();
      init_list();
      init_list2();
      init_dist();
      init_decorator();
      init_bounding_frustum();
      init_bounding_sphere();
      init_containment_type();
      init_plane();
      init_plane_intersection_type();
      init_ray();
      init_vector3();
      CONSTRUCTOR_SYMBOL6 = /* @__PURE__ */ Symbol("constructor");
      _BoundingBox = class _BoundingBox {
        /**
         * 按重载签名转发构造参数，初始化新的 BoundingBox 实例。
         * @param params 按重载签名接收的实参列表。
         */
        constructor(...params) {
          __runInitializers(_init6, 5, this);
          /**
           * BoundingBox 包含的最多点。
           */
          __privateAdd(this, _max, null);
          /**
           * BoundingBox 包含的最少点。
           */
          __privateAdd(this, _min, null);
          _BoundingBox[CONSTRUCTOR_SYMBOL6].apply(this, params);
        }
        /**
         * 指定 BoundingBox 中的角点总数 (8)。
         * @returns 角点总数，恒为 8。
         */
        static get cornerCount() {
          return 8;
        }
        /**
         * 获取 BoundingBox 包含的最多点。
         * @returns 当前最大角点 Vector3 的引用。
         */
        get max() {
          return __privateGet(this, _max);
        }
        set max(value) {
          __privateSet(this, _max, value);
        }
        /**
         * 获取 BoundingBox 包含的最少点。
         * @returns 当前最小角点 Vector3 的引用。
         */
        get min() {
          return __privateGet(this, _min);
        }
        set min(value) {
          __privateSet(this, _min, value);
        }
        /**
         * 结构化构造函数。
         * @returns 一个新的空 BoundingBox 实例。
         */
        static ["##STRUCT_CONSTRUCTOR##"]() {
          return new _BoundingBox();
        }
        /**
         * 构造重载分派器，支持无参或由 min、max 两个 Vector3 构造。
         * @param params 按重载签名接收的实参列表。
         */
        static [(_max_dec = [An(() => Vector3)], _min_dec = [An(() => Vector3)], CONSTRUCTOR_SYMBOL6)](...params) {
          _BoundingBox[CONSTRUCTOR_SYMBOL6] = St().add([], function() {
            __privateSet(this, _min, Vector3.zero);
            __privateSet(this, _max, Vector3.zero);
          }).add([Vector3, Vector3], function(min, max) {
            __privateSet(this, _min, min);
            __privateSet(this, _max, max);
          }).compile();
          return _BoundingBox[CONSTRUCTOR_SYMBOL6].apply(this, params);
        }
        /**
         * 按 min、max 的顺序迭代 BoundingBox 的两个边界点。
         * @returns 依次产出最小点与最大点的迭代器。
         */
        *[Symbol.iterator]() {
          yield __privateGet(this, _min);
          yield __privateGet(this, _max);
        }
        /**
         * 从点列表创建 BoundingBox 的重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 包含所有给定点的最小 BoundingBox 实例。
         */
        static createFromPoints(...params) {
          _BoundingBox.createFromPoints = St([re.T(Vector3)], function(points) {
            if (!points.length) throw new RangeError("\u5217\u8868\u4E2D\u6CA1\u6709\u70B9\u3002");
            let minX = Infinity, minY = Infinity, minZ = Infinity;
            let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
            for (const point of points) {
              const { x: x2, y, z: z5 } = requireElement(point);
              minX = minX < x2 ? minX : x2;
              minY = minY < y ? minY : y;
              minZ = minZ < z5 ? minZ : z5;
              maxX = maxX > x2 ? maxX : x2;
              maxY = maxY > y ? maxY : y;
              maxZ = maxZ > z5 ? maxZ : z5;
            }
            return new _BoundingBox(new Vector3(minX, minY, minZ), new Vector3(maxX, maxY, maxZ));
          }).compile();
          return _BoundingBox.createFromPoints.apply(this, params);
        }
        /**
         * 从球体创建 BoundingBox 的重载实现，按是否提供 `result` 分派到对应重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新的 BoundingBox 实例；提供 `result` 时返回 `undefined`。
         */
        static createFromSphere(...params) {
          _BoundingBox.createFromSphere = St().add([BoundingSphere], function(sphere2) {
            const corner = new Vector3(sphere2.radius);
            return new _BoundingBox(
              Vector3.subtract(sphere2.center, corner),
              Vector3.add(sphere2.center, corner)
            );
          }).add([BoundingSphere, _BoundingBox], function(sphere2, result) {
            const corner = new Vector3(sphere2.radius);
            result.min = Vector3.subtract(sphere2.center, corner);
            result.max = Vector3.add(sphere2.center, corner);
          }).compile();
          return _BoundingBox.createFromSphere.apply(this, params);
        }
        /**
         * 相等运算符重载实现，将实参转发给 `equals` 进行比较。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个 BoundingBox 是否相等。
         */
        ["=="](...params) {
          return this.equals.apply(this, params);
        }
        /**
         * 不等运算符重载实现，将实参转发给 `equals` 后取反。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个 BoundingBox 是否不相等。
         */
        ["!="](...params) {
          return !this.equals.apply(this, params);
        }
        /**
         * 包含测试重载实现，按参数类型分派到 BoundingBox、BoundingFrustum、BoundingSphere 或 Vector3 的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 测试包含的结果。
         */
        contains(...params) {
          _BoundingBox.prototype.contains = St().add([_BoundingBox], function(box) {
            const bMin = __privateGet(box, _min), bMax = __privateGet(box, _max);
            const min = __privateGet(this, _min), max = __privateGet(this, _max);
            if (bMax.x < min.x || bMin.x > max.x || bMax.y < min.y || bMin.y > max.y || bMax.z < min.z || bMin.z > max.z) {
              return containment_type_default.disjoint;
            }
            if (bMin.x >= min.x && bMax.x <= max.x && bMin.y >= min.y && bMax.y <= max.y && bMin.z >= min.z && bMax.z <= max.z) {
              return containment_type_default.contains;
            }
            return containment_type_default.intersects;
          }).add([BoundingFrustum], function(frustum) {
            const corners = frustum.getCorners();
            let i;
            for (i = 0; i < corners.length; i++) {
              if (this.contains(requireElement(corners[i])) === containment_type_default.disjoint) {
                break;
              }
            }
            if (i === corners.length) {
              return containment_type_default.contains;
            }
            if (this.intersects(frustum)) {
              return containment_type_default.intersects;
            }
            return containment_type_default.disjoint;
          }).add([BoundingSphere], function(sphere2) {
            const r = sphere2.radius;
            const sphereCenter = sphere2.center;
            const cx = sphereCenter.x, cy = sphereCenter.y, cz = sphereCenter.z;
            const minx = __privateGet(this, _min).x, miny = __privateGet(this, _min).y, minz = __privateGet(this, _min).z;
            const maxx = __privateGet(this, _max).x, maxy = __privateGet(this, _max).y, maxz = __privateGet(this, _max).z;
            if (cx - minx >= r && cy - miny >= r && cz - minz >= r && maxx - cx >= r && maxy - cy >= r && maxz - cz >= r) {
              return containment_type_default.contains;
            }
            let dmin = 0;
            const coords = [
              { c: cx, min: minx, max: maxx },
              { c: cy, min: miny, max: maxy },
              { c: cz, min: minz, max: maxz }
            ];
            for (const { c: c2, min, max } of coords) {
              let e = c2 - min;
              if (e < 0) {
                if (e < -r) {
                  return containment_type_default.disjoint;
                }
                dmin += e * e;
              } else {
                e = c2 - max;
                if (e > 0) {
                  if (e > r) {
                    return containment_type_default.disjoint;
                  }
                  dmin += e * e;
                }
              }
            }
            if (dmin <= r * r) {
              return containment_type_default.intersects;
            }
            return containment_type_default.disjoint;
          }).add([Vector3], function(point) {
            const px = point.x, py = point.y, pz = point.z;
            const minx = __privateGet(this, _min).x, miny = __privateGet(this, _min).y, minz = __privateGet(this, _min).z;
            const maxx = __privateGet(this, _max).x, maxy = __privateGet(this, _max).y, maxz = __privateGet(this, _max).z;
            if (px < minx || px > maxx || py < miny || py > maxy || pz < minz || pz > maxz) {
              return containment_type_default.disjoint;
            }
            if (px == minx || px == maxx || py == miny || py == maxy || pz == minz || pz == maxz) {
              return containment_type_default.intersects;
            }
            return containment_type_default.contains;
          }).compile();
          return _BoundingBox.prototype.contains.apply(this, params);
        }
        /**
         * 相等比较重载实现，按参数类型分派；非 BoundingBox 参数返回 false。
         * @param params 按重载签名接收的实参列表。
         * @returns 指定的 BoundingBox 是否等于当前 BoundingBox。
         */
        equals(...params) {
          _BoundingBox.prototype.equals = St([_BoundingBox], function(box) {
            return __privateGet(this, _min).equals(__privateGet(box, _min)) && __privateGet(this, _max).equals(__privateGet(box, _max));
          }).any(() => false).compile();
          return _BoundingBox.prototype.equals.apply(this, params);
        }
        /**
         * 角点获取重载实现，按是否提供 `corners` 分派到返回新列表或原地写入两种方式。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `corners` 时返回包含 8 个角点的新 List；提供 `corners` 时返回 `undefined`。
         */
        getCorners(...params) {
          _BoundingBox.prototype.getCorners = St().add([], function() {
            const minx = __privateGet(this, _min).x, miny = __privateGet(this, _min).y, minz = __privateGet(this, _min).z;
            const maxx = __privateGet(this, _max).x, maxy = __privateGet(this, _max).y, maxz = __privateGet(this, _max).z;
            return new re(Vector3, [
              new Vector3(minx, maxy, maxz),
              new Vector3(maxx, maxy, maxz),
              new Vector3(maxx, miny, maxz),
              new Vector3(minx, miny, maxz),
              new Vector3(minx, maxy, minz),
              new Vector3(maxx, maxy, minz),
              new Vector3(maxx, miny, minz),
              new Vector3(minx, miny, minz)
            ]);
          }).add([re.T(Vector3)], function(corners) {
            if (corners.length < 8) {
              throw new RangeError("\u5217\u8868\u5FC5\u987B\u81F3\u5C11\u6709 8 \u4E2A\u5143\u7D20\u3002");
            }
            const minx = __privateGet(this, _min).x, miny = __privateGet(this, _min).y, minz = __privateGet(this, _min).z;
            const maxx = __privateGet(this, _max).x, maxy = __privateGet(this, _max).y, maxz = __privateGet(this, _max).z;
            const offsets = [
              { x: minx, y: maxy, z: maxz },
              { x: maxx, y: maxy, z: maxz },
              { x: maxx, y: miny, z: maxz },
              { x: minx, y: miny, z: maxz },
              { x: minx, y: maxy, z: minz },
              { x: maxx, y: maxy, z: minz },
              { x: maxx, y: miny, z: minz },
              { x: minx, y: miny, z: minz }
            ];
            for (let i = 0; i < 8; i++) {
              const target = corners[i] ?? (corners[i] = new Vector3());
              target.x = offsets[i].x;
              target.y = offsets[i].y;
              target.z = offsets[i].z;
            }
          }).compile();
          return _BoundingBox.prototype.getCorners.apply(this, params);
        }
        /**
         * 相交检查重载实现，按参数类型分派到 BoundingBox、BoundingFrustum、BoundingSphere、Plane 或 Ray 的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 根据具体重载返回布尔值、平面相交类型，或射线相交距离（未相交时为 `null`）。
         */
        intersects(...params) {
          _BoundingBox.prototype.intersects = St().add([_BoundingBox], function(box) {
            const minx = __privateGet(this, _min).x, miny = __privateGet(this, _min).y, minz = __privateGet(this, _min).z;
            const maxx = __privateGet(this, _max).x, maxy = __privateGet(this, _max).y, maxz = __privateGet(this, _max).z;
            const bMinx = box.min.x, bMiny = box.min.y, bMinz = box.min.z;
            const bMaxx = box.max.x, bMaxy = box.max.y, bMaxz = box.max.z;
            if (maxx >= bMinx && minx <= bMaxx) {
              if (maxy < bMiny || miny > bMaxy) return false;
              return maxz >= bMinz && minz <= bMaxz;
            }
            return false;
          }).add([BoundingFrustum], function(frustum) {
            return frustum.intersects(this);
          }).add([BoundingSphere], function(sphere2) {
            return this.contains(sphere2) !== containment_type_default.disjoint;
          }).add([Plane], function(plane) {
            const positiveVertex = new Vector3();
            const negativeVertex = new Vector3();
            const planeNormal = plane.normal;
            const px = planeNormal.x, py = planeNormal.y, pz = planeNormal.z;
            const pd = plane.d;
            const minx = __privateGet(this, _min).x, miny = __privateGet(this, _min).y, minz = __privateGet(this, _min).z;
            const maxx = __privateGet(this, _max).x, maxy = __privateGet(this, _max).y, maxz = __privateGet(this, _max).z;
            const setVertexCoordinates = (planeNormalComponent, minComponent, maxComponent, positiveVertex2, negativeVertex2, axis) => {
              if (planeNormalComponent >= 0) {
                positiveVertex2[axis] = maxComponent;
                negativeVertex2[axis] = minComponent;
              } else {
                positiveVertex2[axis] = minComponent;
                negativeVertex2[axis] = maxComponent;
              }
            };
            setVertexCoordinates(px, minx, maxx, positiveVertex, negativeVertex, "x");
            setVertexCoordinates(py, miny, maxy, positiveVertex, negativeVertex, "y");
            setVertexCoordinates(pz, minz, maxz, positiveVertex, negativeVertex, "z");
            let distance = px * negativeVertex.x + py * negativeVertex.y + pz * negativeVertex.z + pd;
            if (distance > 0) return plane_intersection_type_default.front;
            distance = px * positiveVertex.x + py * positiveVertex.y + pz * positiveVertex.z + pd;
            if (distance < 0) return plane_intersection_type_default.back;
            return plane_intersection_type_default.intersecting;
          }).add([Ray], function(ray) {
            return ray.intersects(this);
          }).compile();
          return _BoundingBox.prototype.intersects.apply(this, params);
        }
        /**
         * 字符串转换重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前 BoundingBox 的 JSON 字符串表示。
         */
        toString(...params) {
          _BoundingBox.prototype.toString = St([], function() {
            return JSON.stringify(this);
          }).compile();
          return _BoundingBox.prototype.toString.apply(this, params);
        }
        /**
         * 返回当前 BoundingBox 的 JSON 表示形式。
         * @returns 包含 min 和 max 字段的普通对象，供 `JSON.stringify` 序列化使用。
         */
        toJSON() {
          return {
            /** 包围盒的最小角点。 */
            min: __privateGet(this, _min),
            /** 包围盒的最大角点。 */
            max: __privateGet(this, _max)
          };
        }
      };
      _init6 = __decoratorStart(null);
      _max = new WeakMap();
      _min = new WeakMap();
      __decorateElement(_init6, 3, "max", _max_dec, _BoundingBox);
      __decorateElement(_init6, 3, "min", _min_dec, _BoundingBox);
      __decoratorMetadata(_init6, _BoundingBox);
      /**
       * 创建包含两个指定 BoundingBox 实例的最小 BoundingBox。
       * 省略 `result` 时返回新实例；传入 `result` 时原地写入并返回 `void`。
       * @param original 要包含的一个 BoundingBox。
       * @param additional 要包含的另一个 BoundingBox。
       * @param result [OutAttribute] 接收合并结果的 BoundingBox，会被原地写入。
       * @returns 省略 `result` 时返回合并后的新 BoundingBox 实例；提供 `result` 时返回 `void`。
       */
      __publicField(_BoundingBox, "createMerged", St().add([_BoundingBox, _BoundingBox], function(original, additional) {
        const oMin = __privateGet(original, _min), oMax = __privateGet(original, _max);
        const aMin = __privateGet(additional, _min), aMax = __privateGet(additional, _max);
        const vec3Min = new Vector3(
          Math.min(oMin.x, aMin.x),
          Math.min(oMin.y, aMin.y),
          Math.min(oMin.z, aMin.z)
        );
        const vec3Max = new Vector3(
          Math.max(oMax.x, aMax.x),
          Math.max(oMax.y, aMax.y),
          Math.max(oMax.z, aMax.z)
        );
        return new _BoundingBox(vec3Min, vec3Max);
      }).add([_BoundingBox, _BoundingBox, _BoundingBox], function(original, additional, result) {
        const oMin = __privateGet(original, _min), oMax = __privateGet(original, _max);
        const aMin = __privateGet(additional, _min), aMax = __privateGet(additional, _max);
        result.min = new Vector3(
          Math.min(oMin.x, aMin.x),
          Math.min(oMin.y, aMin.y),
          Math.min(oMin.z, aMin.z)
        );
        result.max = new Vector3(
          Math.max(oMax.x, aMax.x),
          Math.max(oMax.y, aMax.y),
          Math.max(oMax.z, aMax.z)
        );
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["28:BoundingBox.createMerged", read, fast])));
      BoundingBox = _BoundingBox;
      bounding_box_default = BoundingBox;
    }
  });

  // src/vector4.ts
  var CONSTRUCTOR_SYMBOL7, _w_dec2, _z_dec3, _y_dec3, _x_dec3, _x3, _init7, _y3, _z3, _w2, _Vector4_static, write_fn3, _Vector4, Vector4, vector4_default;
  var init_vector4 = __esm({
    "src/vector4.ts"() {
      "use strict";
      init_jyostudio_overload_bindings();
      init_list();
      init_compute_context();
      init_buffers();
      init_list2();
      init_dist();
      init_decorator();
      init_math_helper();
      init_matrix();
      init_quaternion();
      init_vector2();
      init_vector3();
      CONSTRUCTOR_SYMBOL7 = /* @__PURE__ */ Symbol("constructor");
      _Vector4 = class _Vector4 {
        /**
         * 按重载签名构造 Vector4 实例；四数字签名直接写入分量以绕过重载分派。
         * @param params 按重载签名接收的实参列表。
         */
        constructor(...params) {
          __runInitializers(_init7, 5, this);
          /**
           * 矢量的 x 分量。
           */
          __privateAdd(this, _x3, 0);
          /**
           * 矢量的 y 分量。
           */
          __privateAdd(this, _y3, 0);
          /**
           * 矢量的 z 分量。
           */
          __privateAdd(this, _z3, 0);
          /**
           * 矢量的 w 分量。
           */
          __privateAdd(this, _w2, 0);
          if (params.length === 4 && typeof params[0] === "number" && typeof params[1] === "number" && typeof params[2] === "number" && typeof params[3] === "number") {
            __privateSet(this, _x3, params[0]);
            __privateSet(this, _y3, params[1]);
            __privateSet(this, _z3, params[2]);
            __privateSet(this, _w2, params[3]);
            return;
          }
          _Vector4[CONSTRUCTOR_SYMBOL7].apply(this, params);
        }
        /**
         * 同步变换连续数组或带步长的缓冲区，允许原地写入。
         * @param source 输入 `Vector4Buffer` 或连续数值数组。
         * @param matrix 用于变换的矩阵。
         * @param destination 接收结果的同类型缓冲区或数组，可与 `source` 相同。
         * @returns 写入结果后的 `destination`（原引用）。
         */
        static transformBatch(source2, matrix, destination) {
          transformBatch(4, source2, matrix, destination, false);
          return destination;
        }
        /**
         * 可在 WebGPU 上执行的异步版本；完成前不要改写输入或输出。
         * @param source 输入 `Vector4Buffer` 或连续数值数组。
         * @param matrix 用于变换的矩阵。
         * @param destination 接收结果的同类型缓冲区或数组，可与 `source` 相同。
         * @returns 计算完成后解析为 `destination`（原引用）的 Promise。
         */
        static async transformBatchAsync(source2, matrix, destination) {
          await transformBatch(4, source2, matrix, destination, true);
          return destination;
        }
        /**
         * 返回所有组件均设置为一的 Vector4。
         * @returns 分量为 `(1, 1, 1, 1)` 的新实例。
         */
        static get one() {
          return new _Vector4(1, 1, 1, 1);
        }
        /**
         * 返回 Vector4 (0, 0, 0, 1)。
         * @returns 分量为 `(0, 0, 0, 1)` 的新实例。
         */
        static get unitW() {
          return new _Vector4(0, 0, 0, 1);
        }
        /**
         * 返回 Vector4 (1, 0, 0, 0)。
         * @returns 分量为 `(1, 0, 0, 0)` 的新实例。
         */
        static get unitX() {
          return new _Vector4(1, 0, 0, 0);
        }
        /**
         * 返回 Vector4 (0, 1, 0, 0)。
         * @returns 分量为 `(0, 1, 0, 0)` 的新实例。
         */
        static get unitY() {
          return new _Vector4(0, 1, 0, 0);
        }
        /**
         * 返回 Vector4 (0, 0, 1, 0)。
         * @returns 分量为 `(0, 0, 1, 0)` 的新实例。
         */
        static get unitZ() {
          return new _Vector4(0, 0, 1, 0);
        }
        /**
         * 返回所有组件均设置为零的 Vector4。
         * @returns 分量为 `(0, 0, 0, 0)` 的新实例。
         */
        static get zero() {
          return new _Vector4(0, 0, 0, 0);
        }
        /**
         * 获取矢量的 x 分量。
         * @returns x 分量。
         */
        get x() {
          return __privateGet(this, _x3);
        }
        set x(value) {
          __privateSet(this, _x3, value);
        }
        /**
         * 获取矢量的 y 分量。
         * @returns y 分量。
         */
        get y() {
          return __privateGet(this, _y3);
        }
        set y(value) {
          __privateSet(this, _y3, value);
        }
        /**
         * 获取矢量的 z 分量。
         * @returns z 分量。
         */
        get z() {
          return __privateGet(this, _z3);
        }
        set z(value) {
          __privateSet(this, _z3, value);
        }
        /**
         * 获取矢量的 w 分量。
         * @returns w 分量。
         */
        get w() {
          return __privateGet(this, _w2);
        }
        set w(value) {
          __privateSet(this, _w2, value);
        }
        /**
         * 结构化构造函数。
         * @returns Vector4 实例。
         */
        static ["##STRUCT_CONSTRUCTOR##"]() {
          return _Vector4.zero;
        }
        /**
         * 延迟编译并分派构造器重载，按参数签名初始化实例分量。
         * @param params 按重载签名接收的实参列表。
         */
        static [(_x_dec3 = [Nn(Number)], _y_dec3 = [Nn(Number)], _z_dec3 = [Nn(Number)], _w_dec2 = [Nn(Number)], CONSTRUCTOR_SYMBOL7)](...params) {
          _Vector4[CONSTRUCTOR_SYMBOL7] = St().add([], function() {
          }).add([Number], function(value) {
            __privateSet(this, _x3, value);
            __privateSet(this, _y3, value);
            __privateSet(this, _z3, value);
            __privateSet(this, _w2, value);
          }).add([Number, Number, Number, Number], function(x2, y, z5, w4) {
            __privateSet(this, _x3, x2);
            __privateSet(this, _y3, y);
            __privateSet(this, _z3, z5);
            __privateSet(this, _w2, w4);
          }).add([Vector2, Number, Number], function(value, z5, w4) {
            __privateSet(this, _x3, value.x);
            __privateSet(this, _y3, value.y);
            __privateSet(this, _z3, z5);
            __privateSet(this, _w2, w4);
          }).add([Vector3, Number], function(value, w4) {
            __privateSet(this, _x3, value.x);
            __privateSet(this, _y3, value.y);
            __privateSet(this, _z3, value.z);
            __privateSet(this, _w2, w4);
          }).compile();
          return _Vector4[CONSTRUCTOR_SYMBOL7].apply(this, params);
        }
        /**
         * 按 x、y、z、w 顺序迭代当前矢量的分量。
         * @returns 依次产出四个分量的迭代器。
         */
        *[Symbol.iterator]() {
          yield __privateGet(this, _x3);
          yield __privateGet(this, _y3);
          yield __privateGet(this, _z3);
          yield __privateGet(this, _w2);
        }
        /**
         * 读取 xy 分量的独立副本；赋值时仅修改这些分量。
         * @returns 包含当前 x、y 分量的新 Vector2 实例。
         */
        get xy() {
          return new Vector2(__privateGet(this, _x3), __privateGet(this, _y3));
        }
        /**
         * 设置 x、y 分量，保持 z、w 分量不变。
         * @param value 提供新 x、y 分量的二维矢量。
         */
        set xy(value) {
          __privateSet(this, _x3, value.x);
          __privateSet(this, _y3, value.y);
        }
        /**
         * 读取 xz 分量的独立副本；赋值时仅修改这些分量。
         * @returns 包含当前 x、z 分量的新 Vector2 实例。
         */
        get xz() {
          return new Vector2(__privateGet(this, _x3), __privateGet(this, _z3));
        }
        /**
         * 设置 x、z 分量，保持 y、w 分量不变。
         * @param value 第一个分量写入 x，第二个分量写入 z。
         */
        set xz(value) {
          __privateSet(this, _x3, value.x);
          __privateSet(this, _z3, value.y);
        }
        /**
         * 读取 yz 分量的独立副本；赋值时仅修改这些分量。
         * @returns 包含当前 y、z 分量的新 Vector2 实例。
         */
        get yz() {
          return new Vector2(__privateGet(this, _y3), __privateGet(this, _z3));
        }
        /**
         * 设置 y、z 分量，保持 x、w 分量不变。
         * @param value 第一个分量写入 y，第二个分量写入 z。
         */
        set yz(value) {
          __privateSet(this, _y3, value.x);
          __privateSet(this, _z3, value.y);
        }
        /**
         * 读取 xyz 分量的独立副本；赋值时仅修改这些分量。
         * @returns 包含当前 x、y、z 分量的新 Vector3 实例。
         */
        get xyz() {
          return new Vector3(__privateGet(this, _x3), __privateGet(this, _y3), __privateGet(this, _z3));
        }
        /**
         * 设置 x、y、z 分量，保持 w 分量不变。
         * @param value 提供新 x、y、z 分量的三维矢量。
         */
        set xyz(value) {
          __privateSet(this, _x3, value.x);
          __privateSet(this, _y3, value.y);
          __privateSet(this, _z3, value.z);
        }
        /**
         * 从数组的元素偏移处读取，支持复用结果向量。
         * @param array 提供四个连续分量的数组或类数组对象。
         * @param offset 起始元素偏移，必须为非负安全整数，默认 `0`。
         * @param result 可选结果向量；传入时覆盖其分量并返回同一实例。
         * @returns 读取或写入后的结果向量。
         */
        static fromArray(array, offset = 0, result) {
          var _a7;
          if (!Number.isSafeInteger(offset) || offset < 0 || offset + 4 > array.length) throw new RangeError("\u65E0\u6548\u7684\u6570\u7EC4\u504F\u79FB\u91CF\u3002");
          return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, array[offset], array[offset + 1], array[offset + 2], array[offset + 3]);
        }
        /**
         * 按记录索引读取向量缓冲区（含 SoA、带步长视图）或连续浮点数组。
         * @param buffer 输入 `Vector4Buffer` 或按记录连续存放的数值数组。
         * @param index 记录索引，默认 `0`；连续数组要求为非负安全整数。
         * @param result 可选结果向量；传入时覆盖其分量并返回同一实例。
         * @returns 读取或写入后的结果向量。
         */
        static fromBuffer(buffer, index = 0, result) {
          var _a7;
          if (buffer instanceof Vector4Buffer) {
            return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, buffer.get(index, 0), buffer.get(index, 1), buffer.get(index, 2), buffer.get(index, 3));
          }
          if (!Number.isSafeInteger(index)) throw new RangeError("\u65E0\u6548\u7684\u7F13\u51B2\u533A\u7D22\u5F15\u3002");
          return _Vector4.fromArray(buffer, index * 4, result);
        }
        /**
         * 按分量顺序导出，并从指定元素偏移写入已有数组。
         * @param array 接收分量的数组或类型化数组，默认新建空数组。
         * @param offset 起始元素偏移，必须为非负安全整数，默认 `0`。
         * @returns 写入后的同一 `array`。
         */
        toArray(array = [], offset = 0) {
          if (!Number.isSafeInteger(offset) || offset < 0 || offset + 4 > (Array.isArray(array) ? 4294967295 : array.length)) {
            throw new RangeError("\u65E0\u6548\u7684\u6570\u7EC4\u504F\u79FB\u91CF\u3002");
          }
          array[offset] = __privateGet(this, _x3);
          array[offset + 1] = __privateGet(this, _y3);
          array[offset + 2] = __privateGet(this, _z3);
          array[offset + 3] = __privateGet(this, _w2);
          return array;
        }
        /**
         * 导出到单精度浮点数组。
         * @param array 接收分量的单精度浮点数组；省略时分配长度为 `4` 的新数组。
         * @param offset 起始元素偏移，默认 `0`；数组须有足够容量。
         * @returns 写入后的同一 `Float32Array`。
         */
        toFloat32Array(array = new Float32Array(4), offset = 0) {
          return this.toArray(array, offset);
        }
        /**
         * 导出到双精度浮点数组。
         * @param array 接收分量的双精度浮点数组；省略时分配长度为 `4` 的新数组。
         * @param offset 起始元素偏移，默认 `0`；数组须有足够容量。
         * @returns 写入后的同一 `Float64Array`。
         */
        toFloat64Array(array = new Float64Array(4), offset = 0) {
          return this.toArray(array, offset);
        }
        /**
         * 逐分量取绝对值。
         * @param value 源矢量。
         * @param result 可选结果矢量；省略时新建实例。
         * @returns 写入绝对值后的结果矢量。
         */
        static abs(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, Math.abs(__privateGet(value, _x3)), Math.abs(__privateGet(value, _y3)), Math.abs(__privateGet(value, _z3)), Math.abs(__privateGet(value, _w2)));
        }
        /**
         * 逐分量向下取整。
         * @param value 源矢量。
         * @param result 可选结果矢量；省略时新建实例。
         * @returns 写入向下取整分量后的结果矢量。
         */
        static floor(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, Math.floor(__privateGet(value, _x3)), Math.floor(__privateGet(value, _y3)), Math.floor(__privateGet(value, _z3)), Math.floor(__privateGet(value, _w2)));
        }
        /**
         * 逐分量向上取整。
         * @param value 源矢量。
         * @param result 可选结果矢量；省略时新建实例。
         * @returns 写入向上取整分量后的结果矢量。
         */
        static ceil(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, Math.ceil(__privateGet(value, _x3)), Math.ceil(__privateGet(value, _y3)), Math.ceil(__privateGet(value, _z3)), Math.ceil(__privateGet(value, _w2)));
        }
        /**
         * 逐分量四舍五入（半值向正无穷取整）。
         * @param value 源矢量。
         * @param result 可选结果矢量；省略时新建实例。
         * @returns 写入四舍五入分量后的结果矢量。
         */
        static round(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, Math.round(__privateGet(value, _x3)), Math.round(__privateGet(value, _y3)), Math.round(__privateGet(value, _z3)), Math.round(__privateGet(value, _w2)));
        }
        /**
         * 逐分量截去小数部分。
         * @param value 源矢量。
         * @param result 可选结果矢量；省略时新建实例。
         * @returns 写入截断分量后的结果矢量。
         */
        static trunc(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, Math.trunc(__privateGet(value, _x3)), Math.trunc(__privateGet(value, _y3)), Math.trunc(__privateGet(value, _z3)), Math.trunc(__privateGet(value, _w2)));
        }
        /**
         * 逐分量取符号。
         * @param value 源矢量。
         * @param result 可选结果矢量；省略时新建实例。
         * @returns 写入符号值（`-1`、`0` 或 `1`）后的结果矢量。
         */
        static sign(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, Math.sign(__privateGet(value, _x3)), Math.sign(__privateGet(value, _y3)), Math.sign(__privateGet(value, _z3)), Math.sign(__privateGet(value, _w2)));
        }
        /**
         * 逐分量取平方根。
         * @param value 源矢量。
         * @param result 可选结果矢量；省略时新建实例。
         * @returns 写入平方根后的结果矢量。
         */
        static sqrt(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, Math.sqrt(__privateGet(value, _x3)), Math.sqrt(__privateGet(value, _y3)), Math.sqrt(__privateGet(value, _z3)), Math.sqrt(__privateGet(value, _w2)));
        }
        /**
         * 逐分量计算自然指数。
         * @param value 源矢量。
         * @param result 可选结果矢量；省略时新建实例。
         * @returns 写入自然指数值后的结果矢量。
         */
        static exp(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, Math.exp(__privateGet(value, _x3)), Math.exp(__privateGet(value, _y3)), Math.exp(__privateGet(value, _z3)), Math.exp(__privateGet(value, _w2)));
        }
        /**
         * 逐分量求倒数，保留 IEEE 754 零除行为。
         * @param value 源矢量。
         * @param result 可选结果矢量；省略时新建实例。
         * @returns 写入倒数后的结果矢量。
         */
        static reciprocal(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, 1 / __privateGet(value, _x3), 1 / __privateGet(value, _y3), 1 / __privateGet(value, _z3), 1 / __privateGet(value, _w2));
        }
        /**
         * 逐分量求幂，支持标量或每个分量各自的指数。
         * @param value 提供底数的源矢量。
         * @param exponent 标量指数，或逐分量提供指数的矢量。
         * @param result 可选结果矢量；省略时新建实例。
         * @returns 写入幂运算结果后的结果矢量。
         */
        static pow(value, exponent, result) {
          var _a7, _b;
          return typeof exponent === "number" ? __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, __privateGet(value, _x3) ** exponent, __privateGet(value, _y3) ** exponent, __privateGet(value, _z3) ** exponent, __privateGet(value, _w2) ** exponent) : __privateMethod(_b = _Vector4, _Vector4_static, write_fn3).call(_b, result, __privateGet(value, _x3) ** __privateGet(exponent, _x3), __privateGet(value, _y3) ** __privateGet(exponent, _y3), __privateGet(value, _z3) ** __privateGet(exponent, _z3), __privateGet(value, _w2) ** __privateGet(exponent, _w2));
        }
        /**
         * 返回最小分量。
         * @param value 源矢量。
         * @returns 四个分量中的最小值。
         */
        static minComponent(value) {
          return Math.min(__privateGet(value, _x3), __privateGet(value, _y3), __privateGet(value, _z3), __privateGet(value, _w2));
        }
        /**
         * 返回最大分量。
         * @param value 源矢量。
         * @returns 四个分量中的最大值。
         */
        static maxComponent(value) {
          return Math.max(__privateGet(value, _x3), __privateGet(value, _y3), __privateGet(value, _z3), __privateGet(value, _w2));
        }
        /**
         * 返回所有分量之和。
         * @param value 源矢量。
         * @returns 四个分量之和。
         */
        static sum(value) {
          return __privateGet(value, _x3) + __privateGet(value, _y3) + __privateGet(value, _z3) + __privateGet(value, _w2);
        }
        /**
         * 判断各分量的绝对误差是否均在容差内。
         * @param a 第一个矢量。
         * @param b 第二个矢量。
         * @param epsilon 每个分量允许的最大绝对误差，默认 `1e-6`。
         * @returns 四个分量的绝对误差都不超过 `epsilon` 时返回 `true`。
         */
        static approximately(a, b, epsilon = 1e-6) {
          return Math.abs(__privateGet(a, _x3) - __privateGet(b, _x3)) <= epsilon && Math.abs(__privateGet(a, _y3) - __privateGet(b, _y3)) <= epsilon && Math.abs(__privateGet(a, _z3) - __privateGet(b, _z3)) <= epsilon && Math.abs(__privateGet(a, _w2) - __privateGet(b, _w2)) <= epsilon;
        }
        /**
         * 判断所有分量是否均为有限数。
         * @param value 源矢量。
         * @returns 四个分量均为有限数时返回 `true`。
         */
        static isFinite(value) {
          return Number.isFinite(__privateGet(value, _x3)) && Number.isFinite(__privateGet(value, _y3)) && Number.isFinite(__privateGet(value, _z3)) && Number.isFinite(__privateGet(value, _w2));
        }
        /**
         * 判断是否存在 NaN 分量。
         * @param value 源矢量。
         * @returns 任一分量为 `NaN` 时返回 `true`。
         */
        static isNaN(value) {
          return Number.isNaN(__privateGet(value, _x3)) || Number.isNaN(__privateGet(value, _y3)) || Number.isNaN(__privateGet(value, _z3)) || Number.isNaN(__privateGet(value, _w2));
        }
        /**
         * 判断欧几里得长度是否不超过容差，默认精确判断零向量。
         * @param value 源矢量。
         * @param epsilon 长度容差，默认 `0`。
         * @returns 长度不超过 `epsilon` 时返回 `true`。
         */
        static isZero(value, epsilon = 0) {
          return Math.hypot(__privateGet(value, _x3), __privateGet(value, _y3), __privateGet(value, _z3), __privateGet(value, _w2)) <= epsilon;
        }
        /**
         * 尝试单位化；非有限或长度不超过容差时返回 `false`，保持 `result` 不变。
         * @param value 源矢量。
         * @param result 接收单位化结果的矢量。
         * @param epsilon 长度容差，默认 `0`。
         * @returns 成功单位化并写入 `result` 时返回 `true`。
         */
        static tryNormalize(value, result, epsilon = 0) {
          var _a7;
          const scale = Math.max(Math.abs(__privateGet(value, _x3)), Math.abs(__privateGet(value, _y3)), Math.abs(__privateGet(value, _z3)), Math.abs(__privateGet(value, _w2)));
          if (!Number.isFinite(scale) || scale === 0) return false;
          const x2 = __privateGet(value, _x3) / scale, y = __privateGet(value, _y3) / scale, z5 = __privateGet(value, _z3) / scale, w4 = __privateGet(value, _w2) / scale;
          const length = Math.hypot(x2, y, z5, w4);
          if (!(length > epsilon / scale)) return false;
          __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, x2 / length, y / length, z5 / length, w4 / length);
          return true;
        }
        /**
         * 安全单位化；退化时复制 `fallback`，未指定时写入零向量。
         * @param value 源矢量。
         * @param fallback 退化时使用的备用方向；省略时使用零向量。
         * @param result 接收结果的矢量，默认新建零向量。
         * @param epsilon 长度容差，默认 `0`。
         * @returns 写入单位化结果或退化回退值后的 `result`。
         */
        static normalizeSafe(value, fallback, result = _Vector4.zero, epsilon = 0) {
          var _a7, _b;
          if (_Vector4.tryNormalize(value, result, epsilon)) return result;
          return fallback ? __privateMethod(_a7 = _Vector4, _Vector4_static, write_fn3).call(_a7, result, __privateGet(fallback, _x3), __privateGet(fallback, _y3), __privateGet(fallback, _z3), __privateGet(fallback, _w2)) : __privateMethod(_b = _Vector4, _Vector4_static, write_fn3).call(_b, result, 0, 0, 0, 0);
        }
        /**
         * 按重载签名变换单个矢量、缓冲区或列表范围，并返回或写入对应的结果。
         * @param params 按重载签名接收的实参列表。
         * @returns 按匹配重载返回变换后的 Vector4；原地写入或批量变换重载返回 `void`。
         */
        static transform(...params) {
          const rotate = (position, rotation, result, w4) => {
            const x2 = position.x, y = position.y, z5 = position.z;
            const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
            const x22 = rx + rx, y2 = ry + ry, z22 = rz + rz;
            const wx = rw * x22, wy = rw * y2, wz = rw * z22;
            const xx = rx * x22, xy = rx * y2, xz = rx * z22;
            const yy = ry * y2, yz = ry * z22, zz = rz * z22;
            __privateSet(result, _x3, x2 * (1 - yy - zz) + y * (xy - wz) + z5 * (xz + wy));
            __privateSet(result, _y3, x2 * (xy + wz) + y * (1 - xx - zz) + z5 * (yz - wx));
            __privateSet(result, _z3, x2 * (xz - wy) + y * (yz + wx) + z5 * (1 - xx - yy));
            __privateSet(result, _w2, w4);
            return result;
          };
          const compiled = St().add([Vector2, Matrix], function(position, matrix) {
            const x2 = position.x, y = position.y;
            return new _Vector4(
              x2 * matrix.m11 + y * matrix.m21 + matrix.m41,
              x2 * matrix.m12 + y * matrix.m22 + matrix.m42,
              x2 * matrix.m13 + y * matrix.m23 + matrix.m43,
              x2 * matrix.m14 + y * matrix.m24 + matrix.m44
            );
          }).add([Vector2, Matrix, _Vector4], function(position, matrix, result) {
            const x2 = position.x, y = position.y;
            __privateSet(result, _x3, x2 * matrix.m11 + y * matrix.m21 + matrix.m41);
            __privateSet(result, _y3, x2 * matrix.m12 + y * matrix.m22 + matrix.m42);
            __privateSet(result, _z3, x2 * matrix.m13 + y * matrix.m23 + matrix.m43);
            __privateSet(result, _w2, x2 * matrix.m14 + y * matrix.m24 + matrix.m44);
          }).add([Vector2, Quaternion], function(value, rotation) {
            const x2 = value.x, y = value.y;
            const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
            const x22 = rx + rx, y2 = ry + ry, z22 = rz + rz;
            const wz2 = rw * z22, xy2 = rx * y2, zz2 = rz * z22;
            return new _Vector4(
              x2 * (1 - ry * y2 - zz2) + y * (xy2 - wz2),
              x2 * (xy2 + wz2) + y * (1 - rx * x22 - zz2),
              x2 * (rx * z22 - rw * y2) + y * (ry * z22 + rw * x22),
              1
            );
          }).add([Vector2, Quaternion, _Vector4], function(value, rotation, result) {
            const x2 = value.x, y = value.y;
            const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
            const x22 = rx + rx, y2 = ry + ry, z22 = rz + rz;
            const wz2 = rw * z22, xy2 = rx * y2, zz2 = rz * z22;
            __privateSet(result, _x3, x2 * (1 - ry * y2 - zz2) + y * (xy2 - wz2));
            __privateSet(result, _y3, x2 * (xy2 + wz2) + y * (1 - rx * x22 - zz2));
            __privateSet(result, _z3, x2 * (rx * z22 - rw * y2) + y * (ry * z22 + rw * x22));
            __privateSet(result, _w2, 1);
          }).add([Vector3, Matrix], function(position, matrix) {
            const x2 = position.x, y = position.y, z5 = position.z;
            return new _Vector4(
              x2 * matrix.m11 + y * matrix.m21 + z5 * matrix.m31 + matrix.m41,
              x2 * matrix.m12 + y * matrix.m22 + z5 * matrix.m32 + matrix.m42,
              x2 * matrix.m13 + y * matrix.m23 + z5 * matrix.m33 + matrix.m43,
              x2 * matrix.m14 + y * matrix.m24 + z5 * matrix.m34 + matrix.m44
            );
          }).add([Vector3, Matrix, _Vector4], function(position, matrix, result) {
            const x2 = position.x, y = position.y, z5 = position.z;
            __privateSet(result, _x3, x2 * matrix.m11 + y * matrix.m21 + z5 * matrix.m31 + matrix.m41);
            __privateSet(result, _y3, x2 * matrix.m12 + y * matrix.m22 + z5 * matrix.m32 + matrix.m42);
            __privateSet(result, _z3, x2 * matrix.m13 + y * matrix.m23 + z5 * matrix.m33 + matrix.m43);
            __privateSet(result, _w2, x2 * matrix.m14 + y * matrix.m24 + z5 * matrix.m34 + matrix.m44);
          }).add([Vector3, Quaternion], function(position, rotation) {
            return rotate(position, rotation, new _Vector4(), 1);
          }).add([Vector3, Quaternion, _Vector4], function(position, rotation, result) {
            rotate(position, rotation, result, 1);
          }).add([_Vector4, Matrix], function(position, matrix) {
            const x2 = __privateGet(position, _x3), y = __privateGet(position, _y3), z5 = __privateGet(position, _z3), w4 = __privateGet(position, _w2);
            return new _Vector4(
              x2 * matrix.m11 + y * matrix.m21 + z5 * matrix.m31 + w4 * matrix.m41,
              x2 * matrix.m12 + y * matrix.m22 + z5 * matrix.m32 + w4 * matrix.m42,
              x2 * matrix.m13 + y * matrix.m23 + z5 * matrix.m33 + w4 * matrix.m43,
              x2 * matrix.m14 + y * matrix.m24 + z5 * matrix.m34 + w4 * matrix.m44
            );
          }).add([_Vector4, Matrix, _Vector4], function(position, matrix, result) {
            const x2 = __privateGet(position, _x3), y = __privateGet(position, _y3), z5 = __privateGet(position, _z3), w4 = __privateGet(position, _w2);
            __privateSet(result, _x3, x2 * matrix.m11 + y * matrix.m21 + z5 * matrix.m31 + w4 * matrix.m41);
            __privateSet(result, _y3, x2 * matrix.m12 + y * matrix.m22 + z5 * matrix.m32 + w4 * matrix.m42);
            __privateSet(result, _z3, x2 * matrix.m13 + y * matrix.m23 + z5 * matrix.m33 + w4 * matrix.m43);
            __privateSet(result, _w2, x2 * matrix.m14 + y * matrix.m24 + z5 * matrix.m34 + w4 * matrix.m44);
          }).add([_Vector4, Quaternion], function(value, rotation) {
            return rotate(value, rotation, new _Vector4(), __privateGet(value, _w2));
          }).add([_Vector4, Quaternion, _Vector4], function(value, rotation, result) {
            rotate(value, rotation, result, __privateGet(value, _w2));
          }).add([Vector4Buffer, Matrix, Vector4Buffer], function(source2, matrix, destination) {
            _Vector4.transformBatch(source2, matrix, destination);
          }).add([re.T(_Vector4), Number, Matrix, re.T(_Vector4), Number, Number], function(sourceArray, sourceIndex, matrix, destinationArray, destinationIndex, length) {
            const apply = compiled.get(_Vector4, Matrix);
            transformRange(
              sourceArray,
              sourceIndex,
              destinationArray,
              destinationIndex,
              length,
              (value) => apply(value, matrix)
            );
          }).add([re.T(_Vector4), Number, Quaternion, re.T(_Vector4), Number, Number], function(sourceArray, sourceIndex, quaternion, destinationArray, destinationIndex, length) {
            const apply = compiled.get(_Vector4, Quaternion);
            transformRange(
              sourceArray,
              sourceIndex,
              destinationArray,
              destinationIndex,
              length,
              (value) => apply(value, quaternion)
            );
          }).add([re.T(_Vector4), Matrix, re.T(_Vector4)], function(sourceArray, matrix, destinationArray) {
            _Vector4.transform(sourceArray, 0, matrix, destinationArray, 0, sourceArray.length);
          }).add([re.T(_Vector4), Quaternion, re.T(_Vector4)], function(sourceArray, rotation, destinationArray) {
            _Vector4.transform(sourceArray, 0, rotation, destinationArray, 0, sourceArray.length);
          }).compile();
          _Vector4.transform = compiled;
          return _Vector4.transform.apply(this, params);
        }
        /**
         * 编译并执行静态取负重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 各分量取反后的新 Vector4。
         */
        static ["-"](...params) {
          _Vector4["-"] = St([_Vector4], function(value) {
            return _Vector4.negate(value);
          }).compile();
          return _Vector4["-"].apply(this, params);
        }
        /**
         * 编译并执行实例加法重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前向量与参数向量逐分量相加后的新 Vector4。
         */
        ["+"](...params) {
          _Vector4.prototype["+"] = St([_Vector4], function(other) {
            return _Vector4.add(this, other);
          }).compile();
          return _Vector4.prototype["+"].apply(this, params);
        }
        /**
         * 编译并执行实例减法重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前向量减去参数向量后的新 Vector4。
         */
        ["-"](...params) {
          _Vector4.prototype["-"] = St([_Vector4], function(other) {
            return _Vector4.subtract(this, other);
          }).compile();
          return _Vector4.prototype["-"].apply(this, params);
        }
        /**
         * 编译并执行实例逐分量乘法重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前向量与参数向量逐分量相乘后的新 Vector4。
         */
        ["*"](...params) {
          _Vector4.prototype["*"] = St([_Vector4], function(other) {
            return _Vector4.multiply(this, other);
          }).compile();
          return _Vector4.prototype["*"].apply(this, params);
        }
        /**
         * 编译并执行实例逐分量除法重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前向量逐分量除以参数向量后的新 Vector4。
         */
        ["/"](...params) {
          _Vector4.prototype["/"] = St([_Vector4], function(other) {
            return _Vector4.divide(this, other);
          }).compile();
          return _Vector4.prototype["/"].apply(this, params);
        }
        /**
         * 编译并执行实例相等比较重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 逐分量精确相等时返回 `true`，否则返回 `false`。
         */
        ["=="](...params) {
          _Vector4.prototype["=="] = St([_Vector4], function(other) {
            return this.equals(other);
          }).compile();
          return _Vector4.prototype["=="].apply(this, params);
        }
        /**
         * 编译并执行实例不等比较重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 逐分量并非全部精确相等时返回 `true`，否则返回 `false`。
         */
        ["!="](...params) {
          _Vector4.prototype["!="] = St([_Vector4], function(other) {
            return !this.equals(other);
          }).compile();
          return _Vector4.prototype["!="].apply(this, params);
        }
        /**
         * 编译并执行逐分量精确相等比较。
         * @param params 按重载签名接收的实参列表。
         * @returns 传入 Vector4 且四个分量均严格相等时返回 `true`；其他参数或不等时返回 `false`。
         */
        equals(...params) {
          _Vector4.prototype.equals = St([_Vector4], function(other) {
            return __privateGet(this, _x3) === __privateGet(other, _x3) && __privateGet(this, _y3) === __privateGet(other, _y3) && __privateGet(this, _z3) === __privateGet(other, _z3) && __privateGet(this, _w2) === __privateGet(other, _w2);
          }).any(() => false).compile();
          return _Vector4.prototype.equals.apply(this, params);
        }
        /**
         * 编译并执行矢量长度计算。
         * @param params 按重载签名接收的实参列表。
         * @returns 四个分量平方和的平方根。
         */
        length(...params) {
          _Vector4.prototype.length = St([], function() {
            return Math.sqrt(__privateGet(this, _x3) ** 2 + __privateGet(this, _y3) ** 2 + __privateGet(this, _z3) ** 2 + __privateGet(this, _w2) ** 2);
          }).compile();
          return _Vector4.prototype.length.apply(this, params);
        }
        /**
         * 编译并执行矢量长度平方计算。
         * @param params 按重载签名接收的实参列表。
         * @returns 四个分量的平方和。
         */
        lengthSquared(...params) {
          _Vector4.prototype.lengthSquared = St([], function() {
            return __privateGet(this, _x3) ** 2 + __privateGet(this, _y3) ** 2 + __privateGet(this, _z3) ** 2 + __privateGet(this, _w2) ** 2;
          }).compile();
          return _Vector4.prototype.lengthSquared.apply(this, params);
        }
        /**
         * 编译并原地执行单位化，将当前实例各分量除以矢量长度。
         * @param params 按重载签名接收的实参列表。
         * @returns 无返回值；原地修改当前实例。
         */
        normalize(...params) {
          _Vector4.prototype.normalize = St().add([], function() {
            const factor = 1 / Math.sqrt(__privateGet(this, _x3) ** 2 + __privateGet(this, _y3) ** 2 + __privateGet(this, _z3) ** 2 + __privateGet(this, _w2) ** 2);
            __privateSet(this, _x3, __privateGet(this, _x3) * factor);
            __privateSet(this, _y3, __privateGet(this, _y3) * factor);
            __privateSet(this, _z3, __privateGet(this, _z3) * factor);
            __privateSet(this, _w2, __privateGet(this, _w2) * factor);
          }).compile();
          return _Vector4.prototype.normalize.apply(this, params);
        }
        /**
         * 编译并执行字符串转换重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前分量的 JSON 字符串表示。
         */
        toString(...params) {
          _Vector4.prototype.toString = St().add([], function() {
            return JSON.stringify(this);
          }).compile();
          return _Vector4.prototype.toString.apply(this, params);
        }
        /**
         * 返回当前 Vector4 的 JSON 表示形式。
         * @returns 包含 `x`、`y`、`z`、`w` 四个分量的普通对象。
         */
        toJSON() {
          return {
            /** 当前矢量的 x 分量。 */
            x: __privateGet(this, _x3),
            /** 当前矢量的 y 分量。 */
            y: __privateGet(this, _y3),
            /** 当前矢量的 z 分量。 */
            z: __privateGet(this, _z3),
            /** 当前矢量的 w 分量。 */
            w: __privateGet(this, _w2)
          };
        }
      };
      _init7 = __decoratorStart(null);
      _x3 = new WeakMap();
      _y3 = new WeakMap();
      _z3 = new WeakMap();
      _w2 = new WeakMap();
      _Vector4_static = new WeakSet();
      write_fn3 = function(result, x2, y, z5, w4) {
        if (!result) return new _Vector4(x2, y, z5, w4);
        __privateSet(result, _x3, x2);
        __privateSet(result, _y3, y);
        __privateSet(result, _z3, z5);
        __privateSet(result, _w2, w4);
        return result;
      };
      __decorateElement(_init7, 3, "x", _x_dec3, _Vector4);
      __decorateElement(_init7, 3, "y", _y_dec3, _Vector4);
      __decorateElement(_init7, 3, "z", _z_dec3, _Vector4);
      __decorateElement(_init7, 3, "w", _w_dec2, _Vector4);
      __privateAdd(_Vector4, _Vector4_static);
      __decoratorMetadata(_init7, _Vector4);
      /**
       * 将两个矢量相加。
       * @param value1 第一个源矢量。
       * @param value2 第二个源矢量。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入两个源矢量之和并返回 `void`。
       * @returns 省略 `result` 时返回新的结果矢量；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "add", St().add([_Vector4, _Vector4], function(value1, value2) {
        return new _Vector4(
          __privateGet(value1, _x3) + __privateGet(value2, _x3),
          __privateGet(value1, _y3) + __privateGet(value2, _y3),
          __privateGet(value1, _z3) + __privateGet(value2, _z3),
          __privateGet(value1, _w2) + __privateGet(value2, _w2)
        );
      }).add([_Vector4, _Vector4, _Vector4], function(value1, value2, result) {
        __privateSet(result, _x3, __privateGet(value1, _x3) + __privateGet(value2, _x3));
        __privateSet(result, _y3, __privateGet(value1, _y3) + __privateGet(value2, _y3));
        __privateSet(result, _z3, __privateGet(value1, _z3) + __privateGet(value2, _z3));
        __privateSet(result, _w2, __privateGet(value1, _w2) + __privateGet(value2, _w2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.add", read, fast])));
      /**
       * 返回四维三角形中由质心（重心）坐标指定点的四维笛卡尔坐标。
       * @param value1 包含三角形顶点 1 的四维笛卡尔坐标的 Vector4。
       * @param value2 包含三角形顶点 2 的四维笛卡尔坐标的 Vector4。
       * @param value3 包含三角形顶点 3 的四维笛卡尔坐标的 Vector4。
       * @param amount1 质心坐标 b2，用于表达趋向顶点 2 的权重因子（在 value2 中指定）。
       * @param amount2 质心坐标 b3，用于表达趋向顶点 3 的权重因子（在 value3 中指定）。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入指定点的四维笛卡尔坐标并返回 `void`。
       * @returns 省略 `result` 时返回指定点的四维笛卡尔坐标；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "barycentric", St().add([_Vector4, _Vector4, _Vector4, Number, Number], function(value1, value2, value3, amount1, amount2) {
        return new _Vector4(
          MathHelper.barycentric(__privateGet(value1, _x3), __privateGet(value2, _x3), __privateGet(value3, _x3), amount1, amount2),
          MathHelper.barycentric(__privateGet(value1, _y3), __privateGet(value2, _y3), __privateGet(value3, _y3), amount1, amount2),
          MathHelper.barycentric(__privateGet(value1, _z3), __privateGet(value2, _z3), __privateGet(value3, _z3), amount1, amount2),
          MathHelper.barycentric(__privateGet(value1, _w2), __privateGet(value2, _w2), __privateGet(value3, _w2), amount1, amount2)
        );
      }).add([_Vector4, _Vector4, _Vector4, Number, Number, _Vector4], function(value1, value2, value3, amount1, amount2, result) {
        __privateSet(result, _x3, MathHelper.barycentric(__privateGet(value1, _x3), __privateGet(value2, _x3), __privateGet(value3, _x3), amount1, amount2));
        __privateSet(result, _y3, MathHelper.barycentric(__privateGet(value1, _y3), __privateGet(value2, _y3), __privateGet(value3, _y3), amount1, amount2));
        __privateSet(result, _z3, MathHelper.barycentric(__privateGet(value1, _z3), __privateGet(value2, _z3), __privateGet(value3, _z3), amount1, amount2));
        __privateSet(result, _w2, MathHelper.barycentric(__privateGet(value1, _w2), __privateGet(value2, _w2), __privateGet(value3, _w2), amount1, amount2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.barycentric", read, fast])));
      /**
       * 用指定的位置执行 Catmull-Rom 插值。
       * @param value1 插值中的第一个位置。
       * @param value2 插值中的第二个位置。
       * @param value3 插值中的第三个位置。
       * @param value4 插值中的第四个位置。
       * @param amount 权重因子。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入 Catmull-Rom 插值结果并返回 `void`。
       * @returns 省略 `result` 时返回新的插值结果；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "catmullRom", St().add([_Vector4, _Vector4, _Vector4, _Vector4, Number], function(value1, value2, value3, value4, amount) {
        return new _Vector4(
          MathHelper.catmullRom(__privateGet(value1, _x3), __privateGet(value2, _x3), __privateGet(value3, _x3), __privateGet(value4, _x3), amount),
          MathHelper.catmullRom(__privateGet(value1, _y3), __privateGet(value2, _y3), __privateGet(value3, _y3), __privateGet(value4, _y3), amount),
          MathHelper.catmullRom(__privateGet(value1, _z3), __privateGet(value2, _z3), __privateGet(value3, _z3), __privateGet(value4, _z3), amount),
          MathHelper.catmullRom(__privateGet(value1, _w2), __privateGet(value2, _w2), __privateGet(value3, _w2), __privateGet(value4, _w2), amount)
        );
      }).add([_Vector4, _Vector4, _Vector4, _Vector4, Number, _Vector4], function(value1, value2, value3, value4, amount, result) {
        __privateSet(result, _x3, MathHelper.catmullRom(__privateGet(value1, _x3), __privateGet(value2, _x3), __privateGet(value3, _x3), __privateGet(value4, _x3), amount));
        __privateSet(result, _y3, MathHelper.catmullRom(__privateGet(value1, _y3), __privateGet(value2, _y3), __privateGet(value3, _y3), __privateGet(value4, _y3), amount));
        __privateSet(result, _z3, MathHelper.catmullRom(__privateGet(value1, _z3), __privateGet(value2, _z3), __privateGet(value3, _z3), __privateGet(value4, _z3), amount));
        __privateSet(result, _w2, MathHelper.catmullRom(__privateGet(value1, _w2), __privateGet(value2, _w2), __privateGet(value3, _w2), __privateGet(value4, _w2), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.catmullRom", read, fast])));
      /**
       * 将值限制在指定范围内。
       * @param value1 逐分量待限制的源矢量。
       * @param min 提供各分量下界的矢量。
       * @param max 提供各分量上界的矢量。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入限制后的分量并返回 `void`。
       * @returns 省略 `result` 时返回新的限制结果；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "clamp", St().add([_Vector4, _Vector4, _Vector4], function(value1, min, max) {
        return new _Vector4(
          MathHelper.clamp(__privateGet(value1, _x3), __privateGet(min, _x3), __privateGet(max, _x3)),
          MathHelper.clamp(__privateGet(value1, _y3), __privateGet(min, _y3), __privateGet(max, _y3)),
          MathHelper.clamp(__privateGet(value1, _z3), __privateGet(min, _z3), __privateGet(max, _z3)),
          MathHelper.clamp(__privateGet(value1, _w2), __privateGet(min, _w2), __privateGet(max, _w2))
        );
      }).add([_Vector4, _Vector4, _Vector4, _Vector4], function(value1, min, max, result) {
        __privateSet(result, _x3, MathHelper.clamp(__privateGet(value1, _x3), __privateGet(min, _x3), __privateGet(max, _x3)));
        __privateSet(result, _y3, MathHelper.clamp(__privateGet(value1, _y3), __privateGet(min, _y3), __privateGet(max, _y3)));
        __privateSet(result, _z3, MathHelper.clamp(__privateGet(value1, _z3), __privateGet(min, _z3), __privateGet(max, _z3)));
        __privateSet(result, _w2, MathHelper.clamp(__privateGet(value1, _w2), __privateGet(min, _w2), __privateGet(max, _w2)));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.clamp", read, fast])));
      /**
       * 计算两个矢量之间的距离。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @returns 两个矢量之间的距离。
       */
      __publicField(_Vector4, "distance", St().add([_Vector4, _Vector4], function(value1, value2) {
        const deltaW = value1.w - value2.w;
        const deltaX = value1.x - value2.x;
        const deltaY = value1.y - value2.y;
        const deltaZ = value1.z - value2.z;
        return Math.sqrt(deltaW ** 2 + deltaX ** 2 + deltaY ** 2 + deltaZ ** 2);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.distance", read, fast])));
      /**
       * 计算两个矢量之间距离的平方。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @returns 两个矢量各分量差值的平方和。
       */
      __publicField(_Vector4, "distanceSquared", St().add([_Vector4, _Vector4], function(value1, value2) {
        const deltaW = value1.w - value2.w;
        const deltaX = value1.x - value2.x;
        const deltaY = value1.y - value2.y;
        const deltaZ = value1.z - value2.z;
        return deltaW ** 2 + deltaX ** 2 + deltaY ** 2 + deltaZ ** 2;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.distanceSquared", read, fast])));
      /**
       * 将矢量除以标量或另一个矢量；支持省略或传入 `result` 输出矢量的两种重载。
       * @param value1 源矢量。
       * @param divider 标量除数，用于 `(value1, divider[, result])` 重载。
       * @param value2 逐分量除数矢量，用于 `(value1, value2[, result])` 重载。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入相除结果并返回 `void`。
       * @returns 省略 `result` 时返回新的相除结果；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "divide", St().add([_Vector4, Number], function(value1, divider) {
        const factor = 1 / divider;
        return new _Vector4(
          __privateGet(value1, _x3) * factor,
          __privateGet(value1, _y3) * factor,
          __privateGet(value1, _z3) * factor,
          __privateGet(value1, _w2) * factor
        );
      }).add([_Vector4, Number, _Vector4], function(value1, divider, result) {
        const factor = 1 / divider;
        __privateSet(result, _x3, __privateGet(value1, _x3) * factor);
        __privateSet(result, _y3, __privateGet(value1, _y3) * factor);
        __privateSet(result, _z3, __privateGet(value1, _z3) * factor);
        __privateSet(result, _w2, __privateGet(value1, _w2) * factor);
      }).add([_Vector4, _Vector4], function(value1, value2) {
        return new _Vector4(
          __privateGet(value1, _x3) / __privateGet(value2, _x3),
          __privateGet(value1, _y3) / __privateGet(value2, _y3),
          __privateGet(value1, _z3) / __privateGet(value2, _z3),
          __privateGet(value1, _w2) / __privateGet(value2, _w2)
        );
      }).add([_Vector4, _Vector4, _Vector4], function(value1, value2, result) {
        __privateSet(result, _x3, __privateGet(value1, _x3) / __privateGet(value2, _x3));
        __privateSet(result, _y3, __privateGet(value1, _y3) / __privateGet(value2, _y3));
        __privateSet(result, _z3, __privateGet(value1, _z3) / __privateGet(value2, _z3));
        __privateSet(result, _w2, __privateGet(value1, _w2) / __privateGet(value2, _w2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.divide", read, fast])));
      /**
       * 计算两个矢量的点积。
       * @param vector1 源矢量。
       * @param vector2 源矢量。
       * @returns 点积。
       */
      __publicField(_Vector4, "dot", St().add([_Vector4, _Vector4], function(vector1, vector2) {
        const x1 = __privateGet(vector1, _x3), y1 = __privateGet(vector1, _y3), z1 = __privateGet(vector1, _z3), w1 = __privateGet(vector1, _w2);
        const x2 = __privateGet(vector2, _x3), y2 = __privateGet(vector2, _y3), z22 = __privateGet(vector2, _z3), w22 = __privateGet(vector2, _w2);
        return x1 * x2 + y1 * y2 + z1 * z22 + w1 * w22;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.dot", read, fast])));
      /**
       * 执行 Hermite 样条插值。
       * @param value1 源位置矢量。
       * @param tangent1 源切线矢量。
       * @param value2 源位置矢量。
       * @param tangent2 源切线矢量。
       * @param amount 权重因子。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入 Hermite 插值结果并返回 `void`。
       * @returns 省略 `result` 时返回新的插值结果；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "hermite", St().add([_Vector4, _Vector4, _Vector4, _Vector4, Number], function(value1, tangent1, value2, tangent2, amount) {
        return new _Vector4(
          MathHelper.hermite(__privateGet(value1, _x3), __privateGet(tangent1, _x3), __privateGet(value2, _x3), __privateGet(tangent2, _x3), amount),
          MathHelper.hermite(__privateGet(value1, _y3), __privateGet(tangent1, _y3), __privateGet(value2, _y3), __privateGet(tangent2, _y3), amount),
          MathHelper.hermite(__privateGet(value1, _z3), __privateGet(tangent1, _z3), __privateGet(value2, _z3), __privateGet(tangent2, _z3), amount),
          MathHelper.hermite(__privateGet(value1, _w2), __privateGet(tangent1, _w2), __privateGet(value2, _w2), __privateGet(tangent2, _w2), amount)
        );
      }).add([_Vector4, _Vector4, _Vector4, _Vector4, Number, _Vector4], function(value1, tangent1, value2, tangent2, amount, result) {
        __privateSet(result, _x3, MathHelper.hermite(__privateGet(value1, _x3), __privateGet(tangent1, _x3), __privateGet(value2, _x3), __privateGet(tangent2, _x3), amount));
        __privateSet(result, _y3, MathHelper.hermite(__privateGet(value1, _y3), __privateGet(tangent1, _y3), __privateGet(value2, _y3), __privateGet(tangent2, _y3), amount));
        __privateSet(result, _z3, MathHelper.hermite(__privateGet(value1, _z3), __privateGet(tangent1, _z3), __privateGet(value2, _z3), __privateGet(tangent2, _z3), amount));
        __privateSet(result, _w2, MathHelper.hermite(__privateGet(value1, _w2), __privateGet(tangent1, _w2), __privateGet(value2, _w2), __privateGet(tangent2, _w2), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.hermite", read, fast])));
      /**
       * 在两个矢量之间执行线性插值。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @param amount 指示 value2 权重的 0 到 1 之间的值。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入插值结果并返回 `void`。
       * @returns 省略 `result` 时返回新的插值结果；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "lerp", St().add([_Vector4, _Vector4, Number], function(value1, value2, amount) {
        return new _Vector4(
          MathHelper.lerp(__privateGet(value1, _x3), __privateGet(value2, _x3), amount),
          MathHelper.lerp(__privateGet(value1, _y3), __privateGet(value2, _y3), amount),
          MathHelper.lerp(__privateGet(value1, _z3), __privateGet(value2, _z3), amount),
          MathHelper.lerp(__privateGet(value1, _w2), __privateGet(value2, _w2), amount)
        );
      }).add([_Vector4, _Vector4, Number, _Vector4], function(value1, value2, amount, result) {
        __privateSet(result, _x3, MathHelper.lerp(__privateGet(value1, _x3), __privateGet(value2, _x3), amount));
        __privateSet(result, _y3, MathHelper.lerp(__privateGet(value1, _y3), __privateGet(value2, _y3), amount));
        __privateSet(result, _z3, MathHelper.lerp(__privateGet(value1, _z3), __privateGet(value2, _z3), amount));
        __privateSet(result, _w2, MathHelper.lerp(__privateGet(value1, _w2), __privateGet(value2, _w2), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.lerp", read, fast])));
      /**
       * 从每个匹配的组件对中返回包含最大值的矢量。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入逐分量最大值并返回 `void`。
       * @returns 省略 `result` 时返回新的最大值矢量；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "max", St().add([_Vector4, _Vector4], function(value1, value2) {
        return new _Vector4(
          Math.max(__privateGet(value1, _x3), __privateGet(value2, _x3)),
          Math.max(__privateGet(value1, _y3), __privateGet(value2, _y3)),
          Math.max(__privateGet(value1, _z3), __privateGet(value2, _z3)),
          Math.max(__privateGet(value1, _w2), __privateGet(value2, _w2))
        );
      }).add([_Vector4, _Vector4, _Vector4], function(value1, value2, result) {
        __privateSet(result, _x3, Math.max(__privateGet(value1, _x3), __privateGet(value2, _x3)));
        __privateSet(result, _y3, Math.max(__privateGet(value1, _y3), __privateGet(value2, _y3)));
        __privateSet(result, _z3, Math.max(__privateGet(value1, _z3), __privateGet(value2, _z3)));
        __privateSet(result, _w2, Math.max(__privateGet(value1, _w2), __privateGet(value2, _w2)));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.max", read, fast])));
      /**
       * 从每个匹配的组件对中返回包含最小值的矢量。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入逐分量最小值并返回 `void`。
       * @returns 省略 `result` 时返回新的最小值矢量；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "min", St().add([_Vector4, _Vector4], function(value1, value2) {
        return new _Vector4(
          Math.min(__privateGet(value1, _x3), __privateGet(value2, _x3)),
          Math.min(__privateGet(value1, _y3), __privateGet(value2, _y3)),
          Math.min(__privateGet(value1, _z3), __privateGet(value2, _z3)),
          Math.min(__privateGet(value1, _w2), __privateGet(value2, _w2))
        );
      }).add([_Vector4, _Vector4, _Vector4], function(value1, value2, result) {
        __privateSet(result, _x3, Math.min(__privateGet(value1, _x3), __privateGet(value2, _x3)));
        __privateSet(result, _y3, Math.min(__privateGet(value1, _y3), __privateGet(value2, _y3)));
        __privateSet(result, _z3, Math.min(__privateGet(value1, _z3), __privateGet(value2, _z3)));
        __privateSet(result, _w2, Math.min(__privateGet(value1, _w2), __privateGet(value2, _w2)));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.min", read, fast])));
      /**
       * 将矢量乘以标量或另一个矢量；支持省略或传入 `result` 输出矢量的两种重载。
       * @param value1 源矢量。
       * @param scaleFactor 标量乘数，用于 `(value1, scaleFactor[, result])` 重载。
       * @param value2 逐分量乘数矢量，用于 `(value1, value2[, result])` 重载。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入相乘结果并返回 `void`。
       * @returns 省略 `result` 时返回新的相乘结果；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "multiply", St().add([_Vector4, Number], function(value1, value2) {
        return new _Vector4(
          __privateGet(value1, _x3) * value2,
          __privateGet(value1, _y3) * value2,
          __privateGet(value1, _z3) * value2,
          __privateGet(value1, _w2) * value2
        );
      }).add([_Vector4, Number, _Vector4], function(value1, value2, result) {
        __privateSet(result, _x3, __privateGet(value1, _x3) * value2);
        __privateSet(result, _y3, __privateGet(value1, _y3) * value2);
        __privateSet(result, _z3, __privateGet(value1, _z3) * value2);
        __privateSet(result, _w2, __privateGet(value1, _w2) * value2);
      }).add([_Vector4, _Vector4], function(value1, value2) {
        return new _Vector4(
          __privateGet(value1, _x3) * __privateGet(value2, _x3),
          __privateGet(value1, _y3) * __privateGet(value2, _y3),
          __privateGet(value1, _z3) * __privateGet(value2, _z3),
          __privateGet(value1, _w2) * __privateGet(value2, _w2)
        );
      }).add([_Vector4, _Vector4, _Vector4], function(value1, value2, result) {
        __privateSet(result, _x3, __privateGet(value1, _x3) * __privateGet(value2, _x3));
        __privateSet(result, _y3, __privateGet(value1, _y3) * __privateGet(value2, _y3));
        __privateSet(result, _z3, __privateGet(value1, _z3) * __privateGet(value2, _z3));
        __privateSet(result, _w2, __privateGet(value1, _w2) * __privateGet(value2, _w2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.multiply", read, fast])));
      /**
       * 返回指向反方向的矢量。
       * @param value 源矢量。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入取反结果并返回 `void`。
       * @returns 省略 `result` 时返回新的取反结果；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "negate", St().add([_Vector4], function(value) {
        return new _Vector4(-__privateGet(value, _x3), -__privateGet(value, _y3), -__privateGet(value, _z3), -__privateGet(value, _w2));
      }).add([_Vector4, _Vector4], function(value, result) {
        __privateSet(result, _x3, -__privateGet(value, _x3));
        __privateSet(result, _y3, -__privateGet(value, _y3));
        __privateSet(result, _z3, -__privateGet(value, _z3));
        __privateSet(result, _w2, -__privateGet(value, _w2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.negate", read, fast])));
      /**
       * 将指定矢量单位化。
       * @param vector 源 Vector4。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入单位化结果并返回 `void`。
       * @returns 省略 `result` 时返回新的单位矢量；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "normalize", St().add([_Vector4], function(value) {
        const x2 = __privateGet(value, _x3), y = __privateGet(value, _y3), z5 = __privateGet(value, _z3), w4 = __privateGet(value, _w2);
        const factor = 1 / Math.sqrt(x2 ** 2 + y ** 2 + z5 ** 2 + w4 ** 2);
        return new _Vector4(x2 * factor, y * factor, z5 * factor, w4 * factor);
      }).add([_Vector4, _Vector4], function(value, result) {
        const x2 = __privateGet(value, _x3), y = __privateGet(value, _y3), z5 = __privateGet(value, _z3), w4 = __privateGet(value, _w2);
        const factor = 1 / Math.sqrt(x2 ** 2 + y ** 2 + z5 ** 2 + w4 ** 2);
        __privateSet(result, _x3, x2 * factor);
        __privateSet(result, _y3, y * factor);
        __privateSet(result, _z3, z5 * factor);
        __privateSet(result, _w2, w4 * factor);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.normalize", read, fast])));
      /**
       * 使用三次方程计算两个值之间的插值。
       * @param value1 源值。
       * @param value2 源值。
       * @param amount 权重值。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入平滑插值结果并返回 `void`。
       * @returns 省略 `result` 时返回新的插值结果；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "smoothStep", St().add([_Vector4, _Vector4, Number], function(value1, value2, amount) {
        return new _Vector4(
          MathHelper.smoothStep(__privateGet(value1, _x3), __privateGet(value2, _x3), amount),
          MathHelper.smoothStep(__privateGet(value1, _y3), __privateGet(value2, _y3), amount),
          MathHelper.smoothStep(__privateGet(value1, _z3), __privateGet(value2, _z3), amount),
          MathHelper.smoothStep(__privateGet(value1, _w2), __privateGet(value2, _w2), amount)
        );
      }).add([_Vector4, _Vector4, Number, _Vector4], function(value1, value2, amount, result) {
        __privateSet(result, _x3, MathHelper.smoothStep(__privateGet(value1, _x3), __privateGet(value2, _x3), amount));
        __privateSet(result, _y3, MathHelper.smoothStep(__privateGet(value1, _y3), __privateGet(value2, _y3), amount));
        __privateSet(result, _z3, MathHelper.smoothStep(__privateGet(value1, _z3), __privateGet(value2, _z3), amount));
        __privateSet(result, _w2, MathHelper.smoothStep(__privateGet(value1, _w2), __privateGet(value2, _w2), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.smoothStep", read, fast])));
      /**
       * 将一个矢量减去一个矢量。
       * @param value1 被减矢量。
       * @param value2 减去的矢量。
       * @param result [OutAttribute] 可选的输出矢量；传入时原地写入相减结果并返回 `void`。
       * @returns 省略 `result` 时返回新的相减结果；传入 `result` 时原地写入并返回 `void`。
       */
      __publicField(_Vector4, "subtract", St().add([_Vector4, _Vector4], function(value1, value2) {
        return new _Vector4(
          __privateGet(value1, _x3) - __privateGet(value2, _x3),
          __privateGet(value1, _y3) - __privateGet(value2, _y3),
          __privateGet(value1, _z3) - __privateGet(value2, _z3),
          __privateGet(value1, _w2) - __privateGet(value2, _w2)
        );
      }).add([_Vector4, _Vector4, _Vector4], function(value1, value2, result) {
        __privateSet(result, _x3, __privateGet(value1, _x3) - __privateGet(value2, _x3));
        __privateSet(result, _y3, __privateGet(value1, _y3) - __privateGet(value2, _y3));
        __privateSet(result, _z3, __privateGet(value1, _z3) - __privateGet(value2, _z3));
        __privateSet(result, _w2, __privateGet(value1, _w2) - __privateGet(value2, _w2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["23:Vector4.subtract", read, fast])));
      Vector4 = _Vector4;
      vector4_default = Vector4;
    }
  });

  // src/plane.ts
  var CONSTRUCTOR_SYMBOL8, _d_dec, _normal_dec, _normal, _init8, _d, _Plane, Plane, plane_default;
  var init_plane = __esm({
    "src/plane.ts"() {
      "use strict";
      init_jyostudio_overload_bindings();
      init_dist();
      init_decorator();
      init_bounding_box();
      init_bounding_frustum();
      init_bounding_sphere();
      init_matrix();
      init_plane_intersection_type();
      init_quaternion();
      init_vector3();
      init_vector4();
      CONSTRUCTOR_SYMBOL8 = /* @__PURE__ */ Symbol("constructor");
      _Plane = class _Plane {
        /**
         * 按重载签名转发构造参数，并用默认法线与距离初始化实例。
         * @param params 按重载签名接收的实参列表。
         */
        constructor(...params) {
          __runInitializers(_init8, 5, this);
          /**
           * Plane 的法线矢量。
           */
          __privateAdd(this, _normal, null);
          /**
           * Plane 从原点位置起沿法线方向的距离。
           */
          __privateAdd(this, _d, 0);
          __privateSet(this, _normal, Vector3.zero);
          _Plane[CONSTRUCTOR_SYMBOL8].apply(this, params);
        }
        /**
         * 安全归一化平面系数；法线退化、非有限或距离无法表示时保持输出不变。
         * @param value 待归一化的平面，只读不修改。
         * @param result 接收归一化结果的平面，成功时会被原地写入。
         * @param epsilon 法线长度的最小阈值，默认 0；长度必须严格大于该值。
         * @returns 归一化成功返回 true；法线长度不大于 `epsilon`、非有限或 `d / length` 无法表示时返回 false 且不修改 `result`。
         */
        static tryNormalize(value, result, epsilon = 0) {
          const { x: x2, y, z: z5 } = value.normal;
          const length = Math.hypot(x2, y, z5);
          if (!(length > epsilon) || !Number.isFinite(length) || !Number.isFinite(value.d / length)) return false;
          const d = value.d / length;
          result.normal.x = x2 / length;
          result.normal.y = y / length;
          result.normal.z = z5 / length;
          result.d = d;
          return true;
        }
        /**
         * 原地安全归一化当前平面。
         * @param epsilon 法线长度的最小阈值，默认 0；长度必须严格大于该值。
         * @returns 归一化成功返回 true 并原地更新 `normal` 与 `d`；失败返回 false 且保持原值不变。
         */
        tryNormalize(epsilon = 0) {
          return _Plane.tryNormalize(this, this, epsilon);
        }
        /**
         * 获取 Plane 的法线矢量。
         * @returns 当前法线 Vector3 的引用。
         */
        get normal() {
          return __privateGet(this, _normal);
        }
        set normal(value) {
          __privateSet(this, _normal, value);
        }
        /**
         * 获取 Plane 从原点位置起沿法线方向的距离。
         * @returns 平面方程 n·p + d = 0 中的常数项 d。
         */
        get d() {
          return __privateGet(this, _d);
        }
        set d(value) {
          __privateSet(this, _d, value);
        }
        /**
         * 结构化构造函数。
         * @returns 一个新的空 Plane 实例。
         */
        static ["##STRUCT_CONSTRUCTOR##"]() {
          return new _Plane();
        }
        /**
         * 构造重载分派器，支持四数值、法线与距离、三点、Vector4 四种构造方式。
         * @param params 按重载签名接收的实参列表。
         */
        static [(_normal_dec = [An(() => Vector3)], _d_dec = [Nn(Number)], CONSTRUCTOR_SYMBOL8)](...params) {
          _Plane[CONSTRUCTOR_SYMBOL8] = St().add([], function() {
          }).add([Number, Number, Number, Number], function(a, b, c2, d) {
            __privateGet(this, _normal).x = a;
            __privateGet(this, _normal).y = b;
            __privateGet(this, _normal).z = c2;
            __privateSet(this, _d, d);
          }).add([Vector3, Number], function(normal, d) {
            __privateGet(this, _normal).x = normal.x;
            __privateGet(this, _normal).y = normal.y;
            __privateGet(this, _normal).z = normal.z;
            __privateSet(this, _d, d);
          }).add([Vector3, Vector3, Vector3], function(point1, point2, point3) {
            const ab = Vector3.subtract(point2, point1);
            const ac = Vector3.subtract(point3, point1);
            const cross = Vector3.cross(ab, ac);
            const normal = Vector3.normalize(cross);
            __privateGet(this, _normal).x = normal.x;
            __privateGet(this, _normal).y = normal.y;
            __privateGet(this, _normal).z = normal.z;
            __privateSet(this, _d, -Vector3.dot(normal, point1));
          }).add([Vector4], function(value) {
            __privateGet(this, _normal).x = value.x;
            __privateGet(this, _normal).y = value.y;
            __privateGet(this, _normal).z = value.z;
            __privateSet(this, _d, value.w);
          }).compile();
          return _Plane[CONSTRUCTOR_SYMBOL8].apply(this, params);
        }
        /**
         * 按法线矢量、距离的顺序迭代平面数据。
         * @returns 依次产出 normal 与 d 的迭代器。
         */
        *[Symbol.iterator]() {
          yield __privateGet(this, _normal);
          yield __privateGet(this, _d);
        }
        /**
         * 变换重载实现，按参数类型分派到 Matrix 或 Quaternion 变换，并支持传入 `result` 原地写入。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回变换后的新 Plane；提供 `result` 时返回 `undefined`。
         */
        static transform(...params) {
          _Plane.transform = St().add([_Plane, Matrix], function(plane, matrix) {
            const transformedMatrix = Matrix.transpose(Matrix.invert(matrix));
            const vector = new Vector4(__privateGet(plane, _normal), __privateGet(plane, _d));
            return new _Plane(Vector4.transform(vector, transformedMatrix));
          }).add([_Plane, Matrix, _Plane], function(plane, matrix, result) {
            const transformedMatrix = Matrix.transpose(Matrix.invert(matrix));
            const vector = new Vector4(__privateGet(plane, _normal), __privateGet(plane, _d));
            Vector4.transform(vector, transformedMatrix, vector);
            __privateGet(result, _normal).x = vector.x;
            __privateGet(result, _normal).y = vector.y;
            __privateGet(result, _normal).z = vector.z;
            __privateSet(result, _d, vector.w);
          }).add([_Plane, Quaternion], function(plane, rotation) {
            const result = new _Plane();
            __privateSet(result, _normal, Vector3.transform(__privateGet(plane, _normal), rotation));
            __privateSet(result, _d, __privateGet(plane, _d));
            return result;
          }).add([_Plane, Quaternion, _Plane], function(plane, rotation, result) {
            Vector3.transform(__privateGet(plane, _normal), rotation, __privateGet(result, _normal));
            __privateSet(result, _d, __privateGet(plane, _d));
          }).compile();
          return _Plane.transform.apply(this, params);
        }
        /**
         * 相等运算符重载实现，将实参转发给 `equals` 进行比较。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个 Plane 是否相等。
         */
        ["=="](...params) {
          return this.equals.apply(this, params);
        }
        /**
         * 不等运算符重载实现，将实参转发给 `equals` 后取反。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个 Plane 是否不相等。
         */
        ["!="](...params) {
          return !this.equals.apply(this, params);
        }
        /**
         * 点积重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 指定的 Vector4 与此 Plane 的点积。
         */
        dot(...params) {
          _Plane.prototype.dot = St().add([Vector4], function(value) {
            const normal = __privateGet(this, _normal);
            const nx = normal.x, ny = normal.y, nz = normal.z;
            const vx = value.x, vy = value.y, vz = value.z, vw = value.w;
            return nx * vx + ny * vy + nz * vz + __privateGet(this, _d) * vw;
          }).compile();
          return _Plane.prototype.dot.apply(this, params);
        }
        /**
         * 点坐标计算重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 指定的 Vector3 与法线的点积再加上距离值 d。
         */
        dotCoordinate(...params) {
          _Plane.prototype.dotCoordinate = St().add([Vector3], function(value) {
            const normal = __privateGet(this, _normal);
            const nx = normal.x, ny = normal.y, nz = normal.z;
            const vx = value.x, vy = value.y, vz = value.z;
            return nx * vx + ny * vy + nz * vz + __privateGet(this, _d);
          }).compile();
          return _Plane.prototype.dotCoordinate.apply(this, params);
        }
        /**
         * 法线点积重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 指定的 Vector3 与此 Plane 法线的点积。
         */
        dotNormal(...params) {
          _Plane.prototype.dotNormal = St().add([Vector3], function(value) {
            const normal = __privateGet(this, _normal);
            const nx = normal.x, ny = normal.y, nz = normal.z;
            const vx = value.x, vy = value.y, vz = value.z;
            return nx * vx + ny * vy + nz * vz;
          }).compile();
          return _Plane.prototype.dotNormal.apply(this, params);
        }
        /**
         * 相等比较重载实现，按参数类型分派；非 Plane 参数返回 false。
         * @param params 按重载签名接收的实参列表。
         * @returns 指定的 Plane 是否等于当前 Plane。
         */
        equals(...params) {
          _Plane.prototype.equals = St([_Plane], function(other) {
            return __privateGet(this, _normal).equals(__privateGet(other, _normal)) && __privateGet(this, _d) === __privateGet(other, _d);
          }).any(() => false).compile();
          return _Plane.prototype.equals.apply(this, params);
        }
        /**
         * 相交检查重载实现，按参数类型分派到 BoundingBox、BoundingFrustum、BoundingSphere 或 Vector3 的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 平面相交类型枚举值。
         */
        intersects(...params) {
          _Plane.prototype.intersects = St().add([BoundingBox], function(box) {
            return box.intersects(this);
          }).add([BoundingFrustum], function(frustum) {
            return frustum.intersects(this);
          }).add([BoundingSphere], function(sphere2) {
            return sphere2.intersects(this);
          }).add([Vector3], function(vec3) {
            const distance = this.dotCoordinate(vec3);
            if (distance > 0) return plane_intersection_type_default.front;
            else if (distance < 0) return plane_intersection_type_default.back;
            else return plane_intersection_type_default.intersecting;
          }).compile();
          return _Plane.prototype.intersects.apply(this, params);
        }
        /**
         * 原地归一化重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 无返回值（返回 `undefined`）。
         */
        normalize(...params) {
          _Plane.prototype.normalize = St([], function() {
            const factor = 1 / __privateGet(this, _normal).length();
            __privateSet(this, _normal, Vector3.multiply(__privateGet(this, _normal), factor));
            __privateSet(this, _d, __privateGet(this, _d) * factor);
          }).compile();
          return _Plane.prototype.normalize.apply(this, params);
        }
        /**
         * 字符串转换重载实现，将实参转发给已编译的重载。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前 Plane 的 JSON 字符串表示。
         */
        toString(...params) {
          _Plane.prototype.toString = St([], function() {
            return JSON.stringify(this);
          }).compile();
          return _Plane.prototype.toString.apply(this, params);
        }
        /**
         * 返回当前 Plane 的 JSON 表示形式。
         * @returns 包含 normal 和 d 字段的普通对象，供 `JSON.stringify` 序列化使用。
         */
        toJSON() {
          return {
            /** 平面的法线矢量。 */
            normal: __privateGet(this, _normal),
            /** 平面方程中的距离常数 d。 */
            d: __privateGet(this, _d)
          };
        }
      };
      _init8 = __decoratorStart(null);
      _normal = new WeakMap();
      _d = new WeakMap();
      __decorateElement(_init8, 3, "normal", _normal_dec, _Plane);
      __decorateElement(_init8, 3, "d", _d_dec, _Plane);
      __decoratorMetadata(_init8, _Plane);
      /**
       * 更改 Plane 的 Normal 矢量系数以使其成为单位长度，并按相同比例缩放距离。
       * 省略 `result` 时返回新平面；传入 `result` 时原地写入并返回 `void`。
       * @param value 要归一化的 Plane。
       * @param result [OutAttribute] 接收归一化结果的现有 Plane，会被原地写入。
       * @returns 省略 `result` 时返回归一化后的新 Plane；提供 `result` 时返回 `void`。
       */
      __publicField(_Plane, "normalize", St().add([_Plane], function(value) {
        const result = new _Plane();
        Vector3.normalize(__privateGet(value, _normal), __privateGet(result, _normal));
        const x1 = __privateGet(result, _normal).x, y1 = __privateGet(result, _normal).y, z1 = __privateGet(result, _normal).z;
        const x2 = __privateGet(value, _normal).x, y2 = __privateGet(value, _normal).y, z22 = __privateGet(value, _normal).z;
        const factor = Math.sqrt(x1 ** 2 + y1 ** 2 + z1 ** 2) / Math.sqrt(x2 ** 2 + y2 ** 2 + z22 ** 2);
        __privateSet(result, _d, __privateGet(value, _d) * factor);
        return result;
      }).add([_Plane, _Plane], function(value, result) {
        const length = __privateGet(value, _normal).length();
        Vector3.normalize(__privateGet(value, _normal), __privateGet(result, _normal));
        __privateSet(result, _d, __privateGet(value, _d) / length);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["27:Plane.normalize", read, fast])));
      Plane = _Plane;
      plane_default = Plane;
    }
  });

  // src/small-matrices.ts
  function storeInverse(out, values) {
    if (!values.every((value) => Number.isFinite(Math.fround(value)))) return false;
    out.set(values);
    return true;
  }
  var Matrix3x3;
  var init_small_matrices = __esm({
    "src/small-matrices.ts"() {
      "use strict";
      init_matrix();
      init_quaternion();
      init_vector2();
      init_vector3();
      Matrix3x3 = class _Matrix3x3 {
        /**
         * 无参时构造 3×3 零矩阵，否则按行主序写入九个矩阵元素。
         * @param values 按行主序传入的矩阵元素；省略时保持零矩阵，长度不为 0 或 9 时抛出 `TypeError`。
         */
        constructor(...values) {
          /** 与各分量共享存储的行主序数组。 */
          __publicField(this, "values", new Float32Array(9));
          if (values.length === 0) return;
          if (values.length !== 9 || values.some((v2) => typeof v2 !== "number")) throw new TypeError("\u9700\u8981\u4E5D\u4E2A\u77E9\u9635\u5143\u7D20");
          this.values.set(values);
        }
        /**
         * 读取第 1 行第 1 列分量。
         * @returns 当前矩阵的 `m11` 分量。
         */
        get m11() {
          return this.values[0];
        }
        /**
         * 设置第 1 行第 1 列分量。
         * @param v 新的 `m11` 分量值。
         */
        set m11(v2) {
          this.values[0] = v2;
        }
        /**
         * 读取第 1 行第 2 列分量。
         * @returns 当前矩阵的 `m12` 分量。
         */
        get m12() {
          return this.values[1];
        }
        /**
         * 设置第 1 行第 2 列分量。
         * @param v 新的 `m12` 分量值。
         */
        set m12(v2) {
          this.values[1] = v2;
        }
        /**
         * 读取第 1 行第 3 列分量。
         * @returns 当前矩阵的 `m13` 分量。
         */
        get m13() {
          return this.values[2];
        }
        /**
         * 设置第 1 行第 3 列分量。
         * @param v 新的 `m13` 分量值。
         */
        set m13(v2) {
          this.values[2] = v2;
        }
        /**
         * 读取第 2 行第 1 列分量。
         * @returns 当前矩阵的 `m21` 分量。
         */
        get m21() {
          return this.values[3];
        }
        /**
         * 设置第 2 行第 1 列分量。
         * @param v 新的 `m21` 分量值。
         */
        set m21(v2) {
          this.values[3] = v2;
        }
        /**
         * 读取第 2 行第 2 列分量。
         * @returns 当前矩阵的 `m22` 分量。
         */
        get m22() {
          return this.values[4];
        }
        /**
         * 设置第 2 行第 2 列分量。
         * @param v 新的 `m22` 分量值。
         */
        set m22(v2) {
          this.values[4] = v2;
        }
        /**
         * 读取第 2 行第 3 列分量。
         * @returns 当前矩阵的 `m23` 分量。
         */
        get m23() {
          return this.values[5];
        }
        /**
         * 设置第 2 行第 3 列分量。
         * @param v 新的 `m23` 分量值。
         */
        set m23(v2) {
          this.values[5] = v2;
        }
        /**
         * 读取第 3 行第 1 列分量。
         * @returns 当前矩阵的 `m31` 分量。
         */
        get m31() {
          return this.values[6];
        }
        /**
         * 设置第 3 行第 1 列分量。
         * @param v 新的 `m31` 分量值。
         */
        set m31(v2) {
          this.values[6] = v2;
        }
        /**
         * 读取第 3 行第 2 列分量。
         * @returns 当前矩阵的 `m32` 分量。
         */
        get m32() {
          return this.values[7];
        }
        /**
         * 设置第 3 行第 2 列分量。
         * @param v 新的 `m32` 分量值。
         */
        set m32(v2) {
          this.values[7] = v2;
        }
        /**
         * 读取第 3 行第 3 列分量。
         * @returns 当前矩阵的 `m33` 分量。
         */
        get m33() {
          return this.values[8];
        }
        /**
         * 设置第 3 行第 3 列分量。
         * @param v 新的 `m33` 分量值。
         */
        set m33(v2) {
          this.values[8] = v2;
        }
        /**
         * 按行主序迭代九个矩阵元素。
         * @returns 与内部 `values` 共享存储的迭代器。
         */
        [Symbol.iterator]() {
          return this.values[Symbol.iterator]();
        }
        /**
         * 返回新的单位矩阵。
         * @returns 新的 3×3 单位矩阵。
         */
        static get identity() {
          return new _Matrix3x3(1, 0, 0, 0, 1, 0, 0, 0, 1);
        }
        /**
         * 创建均匀或分轴三维缩放矩阵。
         * @param x 均匀缩放系数或三分量缩放向量。
         * @param y `x` 为数值时的 Y 轴缩放系数，省略时取 `x`；`x` 为向量时忽略。
         * @param z `x` 为数值时的 Z 轴缩放系数，省略时取 `x`；`x` 为向量时忽略。
         * @returns 新的三维缩放矩阵。
         */
        static createScale(x2, y, z5) {
          return typeof x2 === "number" ? new _Matrix3x3(x2, 0, 0, 0, y ?? x2, 0, 0, 0, z5 ?? x2) : new _Matrix3x3(x2.x, 0, 0, 0, x2.y, 0, 0, 0, x2.z);
        }
        /**
         * 从单位四元数创建旋转矩阵。
         * @param rotation 表示旋转的单位四元数。
         * @returns 由该四元数构造的 3×3 旋转矩阵。
         */
        static createFromQuaternion(rotation) {
          return _Matrix3x3.fromMatrix(Matrix.createFromQuaternion(rotation));
        }
        /**
         * 按第一行展开得到行列式。
         * @returns 3×3 矩阵的行列式。
         */
        determinant() {
          const { m11, m12, m13, m21, m22, m23, m31, m32, m33 } = this;
          return m11 * (m22 * m33 - m23 * m32) - m12 * (m21 * m33 - m23 * m31) + m13 * (m21 * m32 - m22 * m31);
        }
        /**
         * 先应用 a 再应用 b；输出可与任意输入重合。
         * @param a 先应用的变换。
         * @param b 后应用的变换。
         * @param result 可选的输出矩阵，可与输入重合；省略时新建矩阵并返回。
         * @returns 省略 `result` 时返回新建的组合矩阵，否则无返回值。
         */
        static multiply(a, b, result) {
          const out = result ?? new _Matrix3x3();
          const { m11, m12, m13, m21, m22, m23, m31, m32, m33 } = b;
          for (let i = 0; i < 9; i += 3) {
            const x2 = a.values[i], y = a.values[i + 1], z5 = a.values[i + 2];
            out.values[i] = x2 * m11 + y * m21 + z5 * m31;
            out.values[i + 1] = x2 * m12 + y * m22 + z5 * m32;
            out.values[i + 2] = x2 * m13 + y * m23 + z5 * m33;
          }
          if (!result) return out;
        }
        /**
         * 尝试求逆。奇异或结果非有限时返回 false，不修改输出。
         * @param input 待求逆的三维矩阵，不会被修改。
         * @param result 成功时接收逆矩阵的输出矩阵，失败时保持不变。
         * @returns 求逆成功且所有分量可表示为有限单精度数时为 `true`，否则为 `false`。
         */
        static tryInvert(input, result) {
          const { m11: a, m12: b, m13: c2, m21: d, m22: e, m23: f, m31: g, m32: h, m33: i } = input;
          const det = input.determinant();
          if (!Number.isFinite(det) || det === 0) return false;
          return storeInverse(result.values, [
            (e * i - f * h) / det,
            (c2 * h - b * i) / det,
            (b * f - c2 * e) / det,
            (f * g - d * i) / det,
            (a * i - c2 * g) / det,
            (c2 * d - a * f) / det,
            (d * h - e * g) / det,
            (b * g - a * h) / det,
            (a * e - b * d) / det
          ]);
        }
        /**
         * 求逆，可原地写回；不可逆时抛出 RangeError。
         * @param input 待求逆的三维矩阵。
         * @param result 可选的输出矩阵，可与 `input` 重合；省略时新建矩阵并返回。
         * @returns 省略 `result` 时返回新的逆矩阵，否则无返回值。
         */
        static invert(input, result) {
          const out = result ?? new _Matrix3x3();
          if (!_Matrix3x3.tryInvert(input, out)) throw new RangeError("\u4E09\u7EF4\u7EBF\u6027\u77E9\u9635\u4E0D\u53EF\u9006");
          if (!result) return out;
        }
        /**
         * 交换行列，可原地写回。
         * @param input 待转置的矩阵。
         * @param result 可选的输出矩阵，可与 `input` 重合；省略时新建矩阵并返回。
         * @returns 省略 `result` 时返回新的转置矩阵，否则无返回值。
         */
        static transpose(input, result) {
          const out = result ?? new _Matrix3x3();
          const { m12, m13, m23 } = input;
          out.m11 = input.m11;
          out.m12 = input.m21;
          out.m13 = input.m31;
          out.m21 = m12;
          out.m22 = input.m22;
          out.m23 = input.m32;
          out.m31 = m13;
          out.m32 = m23;
          out.m33 = input.m33;
          if (!result) return out;
        }
        /**
         * 左乘三维行向量，可原地写回。
         * @param value 待变换的三维向量。
         * @param matrix 应用的线性变换矩阵。
         * @param result 可选的输出向量，可与 `value` 重合；省略时新建向量并返回。
         * @returns 省略 `result` 时返回新的变换后向量，否则无返回值。
         */
        static transform(value, matrix, result) {
          const { x: x2, y, z: z5 } = value;
          const out = result ?? new Vector3();
          out.x = x2 * matrix.m11 + y * matrix.m21 + z5 * matrix.m31;
          out.y = x2 * matrix.m12 + y * matrix.m22 + z5 * matrix.m32;
          out.z = x2 * matrix.m13 + y * matrix.m23 + z5 * matrix.m33;
          if (!result) return out;
        }
        /**
         * 变换三维向量。
         * @param value 待变换的三维向量。
         * @returns 新的变换后向量。
         */
        transform(value) {
          return _Matrix3x3.transform(value, this);
        }
        /**
         * 嵌入四维齐次矩阵，不包含平移。
         * @returns 线性部分相同、平移为零的四维齐次矩阵。
         */
        toMatrix() {
          return new Matrix(
            this.m11,
            this.m12,
            this.m13,
            0,
            this.m21,
            this.m22,
            this.m23,
            0,
            this.m31,
            this.m32,
            this.m33,
            0,
            0,
            0,
            0,
            1
          );
        }
        /**
         * 提取四维齐次矩阵左上角的 3×3 线性部分。
         * @param m 源四维齐次矩阵。
         * @returns 由左上角 3×3 元素构造的线性矩阵。
         */
        static fromMatrix(m) {
          return new _Matrix3x3(m.m11, m.m12, m.m13, m.m21, m.m22, m.m23, m.m31, m.m32, m.m33);
        }
      };
    }
  });

  // src/matrix.ts
  var CONSTRUCTOR_SYMBOL9, _up_dec, _translation_dec, _right_dec, _left_dec, _forward_dec, _down_dec, _backward_dec, _m44_dec, _m43_dec, _m42_dec, _m41_dec, _m34_dec, _m33_dec, _m32_dec, _m31_dec, _m24_dec, _m23_dec, _m22_dec, _m21_dec, _m14_dec, _m13_dec, _m12_dec, _m11_dec, _init9, _values, _Matrix_static, isAffine_fn, affineInverse_fn, multiplyMatrices_fn, isOrthonormal_fn, _Matrix, Matrix, matrix_default;
  var init_matrix = __esm({
    "src/matrix.ts"() {
      "use strict";
      init_jyostudio_overload_bindings();
      init_dist();
      init_decorator();
      init_projection();
      init_plane();
      init_quaternion();
      init_small_matrices();
      init_vector3();
      CONSTRUCTOR_SYMBOL9 = /* @__PURE__ */ Symbol("constructor");
      _Matrix = class _Matrix {
        /**
         * 按重载签名接收的实参构造矩阵实例。
         * @param params 按重载签名接收的实参列表。
         */
        constructor(...params) {
          __runInitializers(_init9, 5, this);
          /**
           * 按行主序保存 16 个矩阵元素的内部数组。
           */
          __privateAdd(this, _values, new Float32Array(16));
          _Matrix[CONSTRUCTOR_SYMBOL9].apply(this, params);
        }
        /**
         * 返回单位矩阵（标识矩阵）的新实例。
         * @returns 新建的 4×4 单位矩阵。
         */
        static get identity() {
          return new _Matrix(
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1
          );
        }
        /**
         * 获取矩阵第 1 行第 1 列的值。
         * @returns 第 1 行第 1 列的元素值。
         */
        get m11() {
          return __privateGet(this, _values)[0];
        }
        set m11(value) {
          __privateGet(this, _values)[0] = value;
        }
        /**
         * 获取矩阵第 1 行第 2 列的值。
         * @returns 第 1 行第 2 列的元素值。
         */
        get m12() {
          return __privateGet(this, _values)[1];
        }
        set m12(value) {
          __privateGet(this, _values)[1] = value;
        }
        /**
         * 获取矩阵第 1 行第 3 列的值。
         * @returns 第 1 行第 3 列的元素值。
         */
        get m13() {
          return __privateGet(this, _values)[2];
        }
        set m13(value) {
          __privateGet(this, _values)[2] = value;
        }
        /**
         * 获取矩阵第 1 行第 4 列的值。
         * @returns 第 1 行第 4 列的元素值。
         */
        get m14() {
          return __privateGet(this, _values)[3];
        }
        set m14(value) {
          __privateGet(this, _values)[3] = value;
        }
        /**
         * 获取矩阵第 2 行第 1 列的值。
         * @returns 第 2 行第 1 列的元素值。
         */
        get m21() {
          return __privateGet(this, _values)[4];
        }
        set m21(value) {
          __privateGet(this, _values)[4] = value;
        }
        /**
         * 获取矩阵第 2 行第 2 列的值。
         * @returns 第 2 行第 2 列的元素值。
         */
        get m22() {
          return __privateGet(this, _values)[5];
        }
        set m22(value) {
          __privateGet(this, _values)[5] = value;
        }
        /**
         * 获取矩阵第 2 行第 3 列的值。
         * @returns 第 2 行第 3 列的元素值。
         */
        get m23() {
          return __privateGet(this, _values)[6];
        }
        set m23(value) {
          __privateGet(this, _values)[6] = value;
        }
        /**
         * 获取矩阵第 2 行第 4 列的值。
         * @returns 第 2 行第 4 列的元素值。
         */
        get m24() {
          return __privateGet(this, _values)[7];
        }
        set m24(value) {
          __privateGet(this, _values)[7] = value;
        }
        /**
         * 获取矩阵第 3 行第 1 列的值。
         * @returns 第 3 行第 1 列的元素值。
         */
        get m31() {
          return __privateGet(this, _values)[8];
        }
        set m31(value) {
          __privateGet(this, _values)[8] = value;
        }
        /**
         * 获取矩阵第 3 行第 2 列的值。
         * @returns 第 3 行第 2 列的元素值。
         */
        get m32() {
          return __privateGet(this, _values)[9];
        }
        set m32(value) {
          __privateGet(this, _values)[9] = value;
        }
        /**
         * 获取矩阵第 3 行第 3 列的值。
         * @returns 第 3 行第 3 列的元素值。
         */
        get m33() {
          return __privateGet(this, _values)[10];
        }
        set m33(value) {
          __privateGet(this, _values)[10] = value;
        }
        /**
         * 获取矩阵第 3 行第 4 列的值。
         * @returns 第 3 行第 4 列的元素值。
         */
        get m34() {
          return __privateGet(this, _values)[11];
        }
        set m34(value) {
          __privateGet(this, _values)[11] = value;
        }
        /**
         * 获取矩阵第 4 行第 1 列的值。
         * @returns 第 4 行第 1 列的元素值。
         */
        get m41() {
          return __privateGet(this, _values)[12];
        }
        set m41(value) {
          __privateGet(this, _values)[12] = value;
        }
        /**
         * 获取矩阵第 4 行第 2 列的值。
         * @returns 第 4 行第 2 列的元素值。
         */
        get m42() {
          return __privateGet(this, _values)[13];
        }
        set m42(value) {
          __privateGet(this, _values)[13] = value;
        }
        /**
         * 获取矩阵第 4 行第 3 列的值。
         * @returns 第 4 行第 3 列的元素值。
         */
        get m43() {
          return __privateGet(this, _values)[14];
        }
        set m43(value) {
          __privateGet(this, _values)[14] = value;
        }
        /**
         * 获取矩阵第 4 行第 4 列的值。
         * @returns 第 4 行第 4 列的元素值。
         */
        get m44() {
          return __privateGet(this, _values)[15];
        }
        set m44(value) {
          __privateGet(this, _values)[15] = value;
        }
        /**
         * 获取 Matrix 的后向矢量。
         * @returns 由矩阵第三行前三个元素（m31、m32、m33）组成的后向基矢量。
         */
        get backward() {
          return new Vector3(__privateGet(this, _values)[8], __privateGet(this, _values)[9], __privateGet(this, _values)[10]);
        }
        set backward(value) {
          __privateGet(this, _values)[8] = value.x;
          __privateGet(this, _values)[9] = value.y;
          __privateGet(this, _values)[10] = value.z;
        }
        /**
         * 获取 Matrix 的向下矢量。
         * @returns 由矩阵第二行前三个元素取反（-m21、-m22、-m23）得到的向下基矢量。
         */
        get down() {
          return new Vector3(-__privateGet(this, _values)[4], -__privateGet(this, _values)[5], -__privateGet(this, _values)[6]);
        }
        set down(value) {
          __privateGet(this, _values)[4] = -value.x;
          __privateGet(this, _values)[5] = -value.y;
          __privateGet(this, _values)[6] = -value.z;
        }
        /**
         * 获取 Matrix 的向前矢量。
         * @returns 由矩阵第三行前三个元素取反（-m31、-m32、-m33）得到的向前基矢量。
         */
        get forward() {
          return new Vector3(-__privateGet(this, _values)[8], -__privateGet(this, _values)[9], -__privateGet(this, _values)[10]);
        }
        set forward(value) {
          __privateGet(this, _values)[8] = -value.x;
          __privateGet(this, _values)[9] = -value.y;
          __privateGet(this, _values)[10] = -value.z;
        }
        /**
         * 获取 Matrix 的向左矢量。
         * @returns 由矩阵第一行前三个元素取反（-m11、-m12、-m13）得到的向左基矢量。
         */
        get left() {
          return new Vector3(-__privateGet(this, _values)[0], -__privateGet(this, _values)[1], -__privateGet(this, _values)[2]);
        }
        set left(value) {
          __privateGet(this, _values)[0] = -value.x;
          __privateGet(this, _values)[1] = -value.y;
          __privateGet(this, _values)[2] = -value.z;
        }
        /**
         * 获取 Matrix 的向右矢量。
         * @returns 由矩阵第一行前三个元素（m11、m12、m13）组成的向右基矢量。
         */
        get right() {
          return new Vector3(__privateGet(this, _values)[0], __privateGet(this, _values)[1], __privateGet(this, _values)[2]);
        }
        set right(value) {
          __privateGet(this, _values)[0] = value.x;
          __privateGet(this, _values)[1] = value.y;
          __privateGet(this, _values)[2] = value.z;
        }
        /**
         * 获取 Matrix 的平移矢量。
         * @returns 由矩阵第四行前三个元素（m41、m42、m43）组成的平移矢量。
         */
        get translation() {
          return new Vector3(__privateGet(this, _values)[12], __privateGet(this, _values)[13], __privateGet(this, _values)[14]);
        }
        set translation(value) {
          __privateGet(this, _values)[12] = value.x;
          __privateGet(this, _values)[13] = value.y;
          __privateGet(this, _values)[14] = value.z;
        }
        /**
         * 获取 Matrix 的向上矢量。
         * @returns 由矩阵第二行前三个元素（m21、m22、m23）组成的向上基矢量。
         */
        get up() {
          return new Vector3(__privateGet(this, _values)[4], __privateGet(this, _values)[5], __privateGet(this, _values)[6]);
        }
        set up(value) {
          __privateGet(this, _values)[4] = value.x;
          __privateGet(this, _values)[5] = value.y;
          __privateGet(this, _values)[6] = value.z;
        }
        /**
         * 获取矩阵元素数组。
         * @returns 直接引用内部存储的行主序 `Float32Array`，修改其内容会同时改变矩阵本身。
         */
        get values() {
          return __privateGet(this, _values);
        }
        /**
         * 结构化构造函数。
         * @returns 新建的空 Matrix 实例。
         */
        static ["##STRUCT_CONSTRUCTOR##"]() {
          return new _Matrix();
        }
        /**
         * 初始化构造器重载并分发构造参数。
         * @param params 按重载签名接收的实参列表。
         */
        static [(_m11_dec = [Nn(Number)], _m12_dec = [Nn(Number)], _m13_dec = [Nn(Number)], _m14_dec = [Nn(Number)], _m21_dec = [Nn(Number)], _m22_dec = [Nn(Number)], _m23_dec = [Nn(Number)], _m24_dec = [Nn(Number)], _m31_dec = [Nn(Number)], _m32_dec = [Nn(Number)], _m33_dec = [Nn(Number)], _m34_dec = [Nn(Number)], _m41_dec = [Nn(Number)], _m42_dec = [Nn(Number)], _m43_dec = [Nn(Number)], _m44_dec = [Nn(Number)], _backward_dec = [An(() => Vector3)], _down_dec = [An(() => Vector3)], _forward_dec = [An(() => Vector3)], _left_dec = [An(() => Vector3)], _right_dec = [An(() => Vector3)], _translation_dec = [An(() => Vector3)], _up_dec = [An(() => Vector3)], CONSTRUCTOR_SYMBOL9)](...params) {
          _Matrix[CONSTRUCTOR_SYMBOL9] = St().add([], function() {
          }).add([Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number, Number], function(m11, m12, m13, m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44) {
            __privateGet(this, _values)[0] = m11, __privateGet(this, _values)[1] = m12, __privateGet(this, _values)[2] = m13, __privateGet(this, _values)[3] = m14;
            __privateGet(this, _values)[4] = m21, __privateGet(this, _values)[5] = m22, __privateGet(this, _values)[6] = m23, __privateGet(this, _values)[7] = m24;
            __privateGet(this, _values)[8] = m31, __privateGet(this, _values)[9] = m32, __privateGet(this, _values)[10] = m33, __privateGet(this, _values)[11] = m34;
            __privateGet(this, _values)[12] = m41, __privateGet(this, _values)[13] = m42, __privateGet(this, _values)[14] = m43, __privateGet(this, _values)[15] = m44;
          }).compile();
          return _Matrix[CONSTRUCTOR_SYMBOL9].apply(this, params);
        }
        /**
         * 按行主序依次迭代矩阵的 16 个元素。
         * @returns 依次产生各元素值的迭代器。
         */
        *[Symbol.iterator]() {
          const elements = [
            __privateGet(this, _values)[0],
            __privateGet(this, _values)[1],
            __privateGet(this, _values)[2],
            __privateGet(this, _values)[3],
            __privateGet(this, _values)[4],
            __privateGet(this, _values)[5],
            __privateGet(this, _values)[6],
            __privateGet(this, _values)[7],
            __privateGet(this, _values)[8],
            __privateGet(this, _values)[9],
            __privateGet(this, _values)[10],
            __privateGet(this, _values)[11],
            __privateGet(this, _values)[12],
            __privateGet(this, _values)[13],
            __privateGet(this, _values)[14],
            __privateGet(this, _values)[15]
          ];
          for (const element of elements) {
            yield element;
          }
        }
        /**
         * 按重载签名创建公告板矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的公告板矩阵；提供时写入并返回 `undefined`。
         */
        static createBillboard(...params) {
          _Matrix.createBillboard = St().add([Vector3, Vector3, Vector3, [Vector3, null]], function(objectPosition, cameraPosition, cameraUpVector, cameraForwardVector) {
            const ox = objectPosition.x, oy = objectPosition.y, oz = objectPosition.z;
            const cx = cameraPosition.x, cy = cameraPosition.y, cz = cameraPosition.z;
            const cux = cameraUpVector.x, cuy = cameraUpVector.y, cuz = cameraUpVector.z;
            let vx = ox - cx;
            let vy = oy - cy;
            let vz = oz - cz;
            const num = vx * vx + vy * vy + vz * vz;
            if (num < 1e-4) {
              if (null === cameraForwardVector) {
                vx = 0;
                vy = 0;
                vz = -1;
              } else {
                vx = -cameraForwardVector.x;
                vy = -cameraForwardVector.y;
                vz = -cameraForwardVector.z;
              }
            } else {
              const invLen = 1 / Math.sqrt(num);
              vx *= invLen;
              vy *= invLen;
              vz *= invLen;
            }
            let v2x = cuy * vz - cuz * vy;
            let v2y = cuz * vx - cux * vz;
            let v2z = cux * vy - cuy * vx;
            const len2 = v2x * v2x + v2y * v2y + v2z * v2z;
            const invLen2 = 1 / Math.sqrt(len2);
            v2x *= invLen2;
            v2y *= invLen2;
            v2z *= invLen2;
            const v3x = vy * v2z - vz * v2y;
            const v3y = vz * v2x - vx * v2z;
            const v3z = vx * v2y - vy * v2x;
            return new _Matrix(
              v2x,
              v2y,
              v2z,
              0,
              v3x,
              v3y,
              v3z,
              0,
              vx,
              vy,
              vz,
              0,
              ox,
              oy,
              oz,
              1
            );
          }).add([Vector3, Vector3, Vector3, [Vector3, null], _Matrix], function(objectPosition, cameraPosition, cameraUpVector, cameraForwardVector, result) {
            const ox = objectPosition.x, oy = objectPosition.y, oz = objectPosition.z;
            const cx = cameraPosition.x, cy = cameraPosition.y, cz = cameraPosition.z;
            const cux = cameraUpVector.x, cuy = cameraUpVector.y, cuz = cameraUpVector.z;
            let vx = ox - cx;
            let vy = oy - cy;
            let vz = oz - cz;
            const num = vx * vx + vy * vy + vz * vz;
            if (num < 1e-4) {
              if (null === cameraForwardVector) {
                vx = 0;
                vy = 0;
                vz = -1;
              } else {
                vx = -cameraForwardVector.x;
                vy = -cameraForwardVector.y;
                vz = -cameraForwardVector.z;
              }
            } else {
              const invLen = 1 / Math.sqrt(num);
              vx *= invLen;
              vy *= invLen;
              vz *= invLen;
            }
            let v2x = cuy * vz - cuz * vy;
            let v2y = cuz * vx - cux * vz;
            let v2z = cux * vy - cuy * vx;
            const len2 = v2x * v2x + v2y * v2y + v2z * v2z;
            const invLen2 = 1 / Math.sqrt(len2);
            v2x *= invLen2;
            v2y *= invLen2;
            v2z *= invLen2;
            const v3x = vy * v2z - vz * v2y;
            const v3y = vz * v2x - vx * v2z;
            const v3z = vx * v2y - vy * v2x;
            __privateGet(result, _values)[0] = v2x;
            __privateGet(result, _values)[1] = v2y;
            __privateGet(result, _values)[2] = v2z;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = v3x;
            __privateGet(result, _values)[5] = v3y;
            __privateGet(result, _values)[6] = v3z;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = vx;
            __privateGet(result, _values)[9] = vy;
            __privateGet(result, _values)[10] = vz;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = ox;
            __privateGet(result, _values)[13] = oy;
            __privateGet(result, _values)[14] = oz;
            __privateGet(result, _values)[15] = 1;
          }).compile();
          return _Matrix.createBillboard.apply(this, params);
        }
        /**
         * 按重载签名创建受约束公告板矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的受约束公告板矩阵；提供时写入并返回 `undefined`。
         */
        static createConstrainedBillboard(...params) {
          _Matrix.createConstrainedBillboard = St().add([Vector3, Vector3, Vector3, [Vector3, null], [Vector3, null]], function(objectPosition, cameraPosition, rotateAxis, cameraForwardVector, objectForwardVector) {
            const ox = objectPosition.x, oy = objectPosition.y, oz = objectPosition.z;
            let v2x = ox - cameraPosition.x;
            let v2y = oy - cameraPosition.y;
            let v2z = oz - cameraPosition.z;
            let num2 = v2x * v2x + v2y * v2y + v2z * v2z;
            if (num2 < 1e-4) {
              if (!cameraForwardVector) {
                v2x = 0;
                v2y = 0;
                v2z = -1;
              } else {
                v2x = -cameraForwardVector.x;
                v2y = -cameraForwardVector.y;
                v2z = -cameraForwardVector.z;
              }
            } else {
              const val = 1 / Math.sqrt(num2);
              v2x *= val;
              v2y *= val;
              v2z *= val;
            }
            const v4x = rotateAxis.x;
            const v4y = rotateAxis.y;
            const v4z = rotateAxis.z;
            let num = v4x * v2x + v4y * v2y + v4z * v2z;
            let vx, vy, vz;
            let v3x, v3y, v3z;
            if (Math.abs(num) > 0.9982547) {
              let vec3ForwardX = 0, vec3ForwardY = 0, vec3ForwardZ = -1;
              if (objectForwardVector) {
                vx = objectForwardVector.x;
                vy = objectForwardVector.y;
                vz = objectForwardVector.z;
                num = v4x * vx + v4y * vy + v4z * vz;
                if (Math.abs(num) > 0.9982547) {
                  num = v4x * vec3ForwardX + v4y * vec3ForwardY + v4z * vec3ForwardZ;
                  if (Math.abs(num) > 0.9982547) {
                    vx = 1;
                    vy = 0;
                    vz = 0;
                  } else {
                    vx = vec3ForwardX;
                    vy = vec3ForwardY;
                    vz = vec3ForwardZ;
                  }
                }
              } else {
                num = v4x * vec3ForwardX + v4y * vec3ForwardY + v4z * vec3ForwardZ;
                if (Math.abs(num) > 0.9982547) {
                  vx = 1;
                  vy = 0;
                  vz = 0;
                } else {
                  vx = vec3ForwardX;
                  vy = vec3ForwardY;
                  vz = vec3ForwardZ;
                }
              }
              v3x = v4y * vz - v4z * vy;
              v3y = v4z * vx - v4x * vz;
              v3z = v4x * vy - v4y * vx;
              const len3 = v3x * v3x + v3y * v3y + v3z * v3z;
              const invLen3 = 1 / Math.sqrt(len3);
              v3x *= invLen3;
              v3y *= invLen3;
              v3z *= invLen3;
              vx = v3y * v4z - v3z * v4y;
              vy = v3z * v4x - v3x * v4z;
              vz = v3x * v4y - v3y * v4x;
              const len = vx * vx + vy * vy + vz * vz;
              const invLen = 1 / Math.sqrt(len);
              vx *= invLen;
              vy *= invLen;
              vz *= invLen;
            } else {
              v3x = v4y * v2z - v4z * v2y;
              v3y = v4z * v2x - v4x * v2z;
              v3z = v4x * v2y - v4y * v2x;
              const len3 = v3x * v3x + v3y * v3y + v3z * v3z;
              const invLen3 = 1 / Math.sqrt(len3);
              v3x *= invLen3;
              v3y *= invLen3;
              v3z *= invLen3;
              vx = v3y * v4z - v3z * v4y;
              vy = v3z * v4x - v3x * v4z;
              vz = v3x * v4y - v3y * v4x;
              const len = vx * vx + vy * vy + vz * vz;
              const invLen = 1 / Math.sqrt(len);
              vx *= invLen;
              vy *= invLen;
              vz *= invLen;
            }
            return new _Matrix(
              v3x,
              v3y,
              v3z,
              0,
              v4x,
              v4y,
              v4z,
              0,
              vx,
              vy,
              vz,
              0,
              ox,
              oy,
              oz,
              1
            );
          }).add([Vector3, Vector3, Vector3, [Vector3, null], [Vector3, null], _Matrix], function(objectPosition, cameraPosition, rotateAxis, cameraForwardVector, objectForwardVector, result) {
            const ox = objectPosition.x, oy = objectPosition.y, oz = objectPosition.z;
            let v2x = ox - cameraPosition.x;
            let v2y = oy - cameraPosition.y;
            let v2z = oz - cameraPosition.z;
            let num2 = v2x * v2x + v2y * v2y + v2z * v2z;
            if (num2 < 1e-4) {
              if (!cameraForwardVector) {
                v2x = 0;
                v2y = 0;
                v2z = -1;
              } else {
                v2x = -cameraForwardVector.x;
                v2y = -cameraForwardVector.y;
                v2z = -cameraForwardVector.z;
              }
            } else {
              const val = 1 / Math.sqrt(num2);
              v2x *= val;
              v2y *= val;
              v2z *= val;
            }
            const v4x = rotateAxis.x;
            const v4y = rotateAxis.y;
            const v4z = rotateAxis.z;
            let num = v4x * v2x + v4y * v2y + v4z * v2z;
            let vx, vy, vz;
            let v3x, v3y, v3z;
            if (Math.abs(num) > 0.9982547) {
              let vec3ForwardX = 0, vec3ForwardY = 0, vec3ForwardZ = -1;
              if (objectForwardVector) {
                vx = objectForwardVector.x;
                vy = objectForwardVector.y;
                vz = objectForwardVector.z;
                num = v4x * vx + v4y * vy + v4z * vz;
                if (Math.abs(num) > 0.9982547) {
                  num = v4x * vec3ForwardX + v4y * vec3ForwardY + v4z * vec3ForwardZ;
                  if (Math.abs(num) > 0.9982547) {
                    vx = 1;
                    vy = 0;
                    vz = 0;
                  } else {
                    vx = vec3ForwardX;
                    vy = vec3ForwardY;
                    vz = vec3ForwardZ;
                  }
                }
              } else {
                num = v4x * vec3ForwardX + v4y * vec3ForwardY + v4z * vec3ForwardZ;
                if (Math.abs(num) > 0.9982547) {
                  vx = 1;
                  vy = 0;
                  vz = 0;
                } else {
                  vx = vec3ForwardX;
                  vy = vec3ForwardY;
                  vz = vec3ForwardZ;
                }
              }
              v3x = v4y * vz - v4z * vy;
              v3y = v4z * vx - v4x * vz;
              v3z = v4x * vy - v4y * vx;
              const len3 = v3x * v3x + v3y * v3y + v3z * v3z;
              const invLen3 = 1 / Math.sqrt(len3);
              v3x *= invLen3;
              v3y *= invLen3;
              v3z *= invLen3;
              vx = v3y * v4z - v3z * v4y;
              vy = v3z * v4x - v3x * v4z;
              vz = v3x * v4y - v3y * v4x;
              const len = vx * vx + vy * vy + vz * vz;
              const invLen = 1 / Math.sqrt(len);
              vx *= invLen;
              vy *= invLen;
              vz *= invLen;
            } else {
              v3x = v4y * v2z - v4z * v2y;
              v3y = v4z * v2x - v4x * v2z;
              v3z = v4x * v2y - v4y * v2x;
              const len3 = v3x * v3x + v3y * v3y + v3z * v3z;
              const invLen3 = 1 / Math.sqrt(len3);
              v3x *= invLen3;
              v3y *= invLen3;
              v3z *= invLen3;
              vx = v3y * v4z - v3z * v4y;
              vy = v3z * v4x - v3x * v4z;
              vz = v3x * v4y - v3y * v4x;
              const len = vx * vx + vy * vy + vz * vz;
              const invLen = 1 / Math.sqrt(len);
              vx *= invLen;
              vy *= invLen;
              vz *= invLen;
            }
            __privateGet(result, _values)[0] = v3x;
            __privateGet(result, _values)[1] = v3y;
            __privateGet(result, _values)[2] = v3z;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = v4x;
            __privateGet(result, _values)[5] = v4y;
            __privateGet(result, _values)[6] = v4z;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = vx;
            __privateGet(result, _values)[9] = vy;
            __privateGet(result, _values)[10] = vz;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = ox;
            __privateGet(result, _values)[13] = oy;
            __privateGet(result, _values)[14] = oz;
            __privateGet(result, _values)[15] = 1;
          }).compile();
          return _Matrix.createConstrainedBillboard.apply(this, params);
        }
        /**
         * 按重载签名创建绕任意轴旋转的矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入并返回 `undefined`。
         */
        static createFromAxisAngle(...params) {
          _Matrix.createFromAxisAngle = St().add([Vector3, Number], function(axis, angle) {
            const axisX = axis.x, axisY = axis.y, axisZ = axis.z;
            const sinAngle = Math.sin(angle), cosAngle = Math.cos(angle);
            const axisXSquare = axisX ** 2, axisYSquare = axisY ** 2, axisZSquare = axisZ ** 2;
            const axisXY = axisX * axisY, axisXZ = axisX * axisZ, axisYZ = axisY * axisZ;
            const a = axisXY - cosAngle * axisXY;
            const b = sinAngle * axisZ;
            const c2 = axisXZ - cosAngle * axisXZ;
            const d = sinAngle * axisY;
            const e = axisYZ - cosAngle * axisYZ;
            const f = sinAngle * axisX;
            return new _Matrix(
              axisXSquare + cosAngle * (1 - axisXSquare),
              a + b,
              c2 - d,
              0,
              a - b,
              axisYSquare + cosAngle * (1 - axisYSquare),
              e + f,
              0,
              c2 + d,
              e - f,
              axisZSquare + cosAngle * (1 - axisZSquare),
              0,
              0,
              0,
              0,
              1
            );
          }).add([Vector3, Number, _Matrix], function(axis, angle, result) {
            const axisX = axis.x, axisY = axis.y, axisZ = axis.z;
            const sinAngle = Math.sin(angle), cosAngle = Math.cos(angle);
            const axisXSquare = axisX ** 2, axisYSquare = axisY ** 2, axisZSquare = axisZ ** 2;
            const axisXY = axisX * axisY, axisXZ = axisX * axisZ, axisYZ = axisY * axisZ;
            const a = axisXY - cosAngle * axisXY;
            const b = sinAngle * axisZ;
            const c2 = axisXZ - cosAngle * axisXZ;
            const d = sinAngle * axisY;
            const e = axisYZ - cosAngle * axisYZ;
            const f = sinAngle * axisX;
            __privateGet(result, _values)[0] = axisXSquare + cosAngle * (1 - axisXSquare);
            __privateGet(result, _values)[1] = a + b;
            __privateGet(result, _values)[2] = c2 - d;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = a - b;
            __privateGet(result, _values)[5] = axisYSquare + cosAngle * (1 - axisYSquare);
            __privateGet(result, _values)[6] = e + f;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = c2 + d;
            __privateGet(result, _values)[9] = e - f;
            __privateGet(result, _values)[10] = axisZSquare + cosAngle * (1 - axisZSquare);
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = 0;
            __privateGet(result, _values)[13] = 0;
            __privateGet(result, _values)[14] = 0;
            __privateGet(result, _values)[15] = 1;
          }).compile();
          return _Matrix.createFromAxisAngle.apply(this, params);
        }
        /**
         * 按重载签名从四元数创建旋转矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入并返回 `undefined`。
         */
        static createFromQuaternion(...params) {
          _Matrix.createFromQuaternion = St().add([Quaternion], function(quaternion) {
            const x2 = quaternion.x, y = quaternion.y, z5 = quaternion.z, w4 = quaternion.w;
            const xx = x2 ** 2, yy = y ** 2, zz = z5 ** 2;
            const xy = x2 * y, xz = x2 * z5, yz = y * z5;
            const wx = w4 * x2, wy = w4 * y, wz = w4 * z5;
            return new _Matrix(
              1 - 2 * (yy + zz),
              2 * (xy + wz),
              2 * (xz - wy),
              0,
              2 * (xy - wz),
              1 - 2 * (zz + xx),
              2 * (yz + wx),
              0,
              2 * (xz + wy),
              2 * (yz - wx),
              1 - 2 * (yy + xx),
              0,
              0,
              0,
              0,
              1
            );
          }).add([Quaternion, _Matrix], function(quaternion, result) {
            const x2 = quaternion.x, y = quaternion.y, z5 = quaternion.z, w4 = quaternion.w;
            const xx = x2 ** 2, yy = y ** 2, zz = z5 ** 2;
            const xy = x2 * y, xz = x2 * z5, yz = y * z5;
            const wx = w4 * x2, wy = w4 * y, wz = w4 * z5;
            __privateGet(result, _values)[0] = 1 - 2 * (yy + zz);
            __privateGet(result, _values)[1] = 2 * (xy + wz);
            __privateGet(result, _values)[2] = 2 * (xz - wy);
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = 2 * (xy - wz);
            __privateGet(result, _values)[5] = 1 - 2 * (zz + xx);
            __privateGet(result, _values)[6] = 2 * (yz + wx);
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = 2 * (xz + wy);
            __privateGet(result, _values)[9] = 2 * (yz - wx);
            __privateGet(result, _values)[10] = 1 - 2 * (yy + xx);
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = 0;
            __privateGet(result, _values)[13] = 0;
            __privateGet(result, _values)[14] = 0;
            __privateGet(result, _values)[15] = 1;
          }).compile();
          return _Matrix.createFromQuaternion.apply(this, params);
        }
        /**
         * 按重载签名创建视图矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的视图矩阵；提供时写入并返回 `undefined`。
         */
        static createLookAt(...params) {
          _Matrix.createLookAt = St().add([Vector3, Vector3, Vector3], function(cameraPosition, cameraTarget, cameraUpVector) {
            const vzx = cameraPosition.x - cameraTarget.x;
            const vzy = cameraPosition.y - cameraTarget.y;
            const vzz = cameraPosition.z - cameraTarget.z;
            let len = Math.sqrt(vzx * vzx + vzy * vzy + vzz * vzz);
            const invLen = 1 / len;
            const vzx_n = vzx * invLen;
            const vzy_n = vzy * invLen;
            const vzz_n = vzz * invLen;
            const vxx = cameraUpVector.y * vzz_n - cameraUpVector.z * vzy_n;
            const vxy = cameraUpVector.z * vzx_n - cameraUpVector.x * vzz_n;
            const vxz = cameraUpVector.x * vzy_n - cameraUpVector.y * vzx_n;
            len = Math.sqrt(vxx * vxx + vxy * vxy + vxz * vxz);
            const invLen2 = 1 / len;
            const vxx_n = vxx * invLen2;
            const vxy_n = vxy * invLen2;
            const vxz_n = vxz * invLen2;
            const vyx = vzy_n * vxz_n - vzz_n * vxy_n;
            const vyy = vzz_n * vxx_n - vzx_n * vxz_n;
            const vyz = vzx_n * vxy_n - vzy_n * vxx_n;
            return new _Matrix(
              vxx_n,
              vyx,
              vzx_n,
              0,
              vxy_n,
              vyy,
              vzy_n,
              0,
              vxz_n,
              vyz,
              vzz_n,
              0,
              -(vxx_n * cameraPosition.x + vxy_n * cameraPosition.y + vxz_n * cameraPosition.z),
              -(vyx * cameraPosition.x + vyy * cameraPosition.y + vyz * cameraPosition.z),
              -(vzx_n * cameraPosition.x + vzy_n * cameraPosition.y + vzz_n * cameraPosition.z),
              1
            );
          }).add([Vector3, Vector3, Vector3, _Matrix], function(cameraPosition, cameraTarget, cameraUpVector, result) {
            const vzx = cameraPosition.x - cameraTarget.x;
            const vzy = cameraPosition.y - cameraTarget.y;
            const vzz = cameraPosition.z - cameraTarget.z;
            let len = Math.sqrt(vzx * vzx + vzy * vzy + vzz * vzz);
            const invLen = 1 / len;
            const vzx_n = vzx * invLen;
            const vzy_n = vzy * invLen;
            const vzz_n = vzz * invLen;
            const vxx = cameraUpVector.y * vzz_n - cameraUpVector.z * vzy_n;
            const vxy = cameraUpVector.z * vzx_n - cameraUpVector.x * vzz_n;
            const vxz = cameraUpVector.x * vzy_n - cameraUpVector.y * vzx_n;
            len = Math.sqrt(vxx * vxx + vxy * vxy + vxz * vxz);
            const invLen2 = 1 / len;
            const vxx_n = vxx * invLen2;
            const vxy_n = vxy * invLen2;
            const vxz_n = vxz * invLen2;
            const vyx = vzy_n * vxz_n - vzz_n * vxy_n;
            const vyy = vzz_n * vxx_n - vzx_n * vxz_n;
            const vyz = vzx_n * vxy_n - vzy_n * vxx_n;
            __privateGet(result, _values)[0] = vxx_n;
            __privateGet(result, _values)[1] = vyx;
            __privateGet(result, _values)[2] = vzx_n;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = vxy_n;
            __privateGet(result, _values)[5] = vyy;
            __privateGet(result, _values)[6] = vzy_n;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = vxz_n;
            __privateGet(result, _values)[9] = vyz;
            __privateGet(result, _values)[10] = vzz_n;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = -(vxx_n * cameraPosition.x + vxy_n * cameraPosition.y + vxz_n * cameraPosition.z);
            __privateGet(result, _values)[13] = -(vyx * cameraPosition.x + vyy * cameraPosition.y + vyz * cameraPosition.z);
            __privateGet(result, _values)[14] = -(vzx_n * cameraPosition.x + vzy_n * cameraPosition.y + vzz_n * cameraPosition.z);
            __privateGet(result, _values)[15] = 1;
          }).compile();
          return _Matrix.createLookAt.apply(this, params);
        }
        /**
         * 按选项或传统参数创建正交投影矩阵。
         * @param width 正交投影选项对象，或视体宽度。
         * @param height 视体高度；当 `width` 为选项对象时忽略。
         * @param near 近裁剪面距离；当 `width` 为选项对象时忽略。
         * @param far 远裁剪面距离；当 `width` 为选项对象时忽略。
         * @param result 可选的输出矩阵；提供时写入该矩阵。
         * @returns 传入选项对象或省略 `result` 时返回新建的投影矩阵；写入 `result` 时返回 `undefined`。
         */
        static createOrthographic(width, height, near, far, result) {
          if (typeof width !== "number") return Projection.createOrthographic(width);
          const projection = Projection.createOrthographic({ width, height, near, far }, result);
          if (!result) return projection;
        }
        /**
         * 按选项或边界参数创建偏心正交投影矩阵。
         * @param left 偏心正交投影选项对象，或视体左边界。
         * @param right 视体右边界；当 `left` 为选项对象时忽略。
         * @param bottom 视体下边界；当 `left` 为选项对象时忽略。
         * @param top 视体上边界；当 `left` 为选项对象时忽略。
         * @param near 近裁剪面距离；当 `left` 为选项对象时忽略。
         * @param far 远裁剪面距离；当 `left` 为选项对象时忽略。
         * @param result 可选的输出矩阵；提供时写入该矩阵。
         * @returns 传入选项对象或省略 `result` 时返回新建的投影矩阵；写入 `result` 时返回 `undefined`。
         */
        static createOrthographicOffCenter(left, right, bottom, top, near, far, result) {
          if (typeof left !== "number") return Projection.createOrthographicOffCenter(left);
          const projection = Projection.createOrthographicOffCenter({ left, right, bottom, top, near, far }, result);
          if (!result) return projection;
        }
        /**
         * 按选项或近裁剪面宽高创建透视投影矩阵。
         * @param width 透视投影选项对象，或近裁剪面宽度。
         * @param height 近裁剪面高度；当 `width` 为选项对象时忽略。
         * @param near 近裁剪面距离；当 `width` 为选项对象时忽略。
         * @param far 远裁剪面距离；当 `width` 为选项对象时忽略。
         * @param result 可选的输出矩阵；提供时写入该矩阵。
         * @returns 传入选项对象或省略 `result` 时返回新建的投影矩阵；写入 `result` 时返回 `undefined`。
         */
        static createPerspective(width, height, near, far, result) {
          if (typeof width !== "number") return Projection.createPerspective(width);
          const projection = Projection.createPerspectiveOffCenter({
            left: -width / 2,
            right: width / 2,
            bottom: -height / 2,
            top: height / 2,
            near,
            far
          }, result);
          if (!result) return projection;
        }
        /**
         * 按垂直视场角构造左手透视投影矩阵。
         * @param fieldOfView 垂直视场角，以弧度计。
         * @param aspectRatio 视口宽高比（宽度除以高度）。
         * @param near 近裁剪面距离。
         * @param far 远裁剪面距离，可为 `Infinity`。
         * @param out 可选的输出矩阵；提供时写入该矩阵。
         * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
         */
        static createPerspectiveLH(fieldOfView, aspectRatio, near, far, out) {
          return Projection.createPerspective({ fieldOfView, aspectRatio, near, far, handedness: "left" }, out);
        }
        /**
         * 按垂直视场角构造右手透视投影矩阵。
         * @param fieldOfView 垂直视场角，以弧度计。
         * @param aspectRatio 视口宽高比（宽度除以高度）。
         * @param near 近裁剪面距离。
         * @param far 远裁剪面距离，可为 `Infinity`。
         * @param out 可选的输出矩阵；提供时写入该矩阵。
         * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
         */
        static createPerspectiveRH(fieldOfView, aspectRatio, near, far, out) {
          return Projection.createPerspective({ fieldOfView, aspectRatio, near, far }, out);
        }
        /**
         * 构造右手逆 Z 透视投影矩阵，近裁剪面映射到 1，远裁剪面映射到 0。
         * @param fieldOfView 垂直视场角，以弧度计。
         * @param aspectRatio 视口宽高比（宽度除以高度）。
         * @param near 近裁剪面距离。
         * @param far 远裁剪面距离，可为 `Infinity`。
         * @param out 可选的输出矩阵；提供时写入该矩阵。
         * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
         */
        static createPerspectiveReverseZ(fieldOfView, aspectRatio, near, far, out) {
          return Projection.createPerspective({ fieldOfView, aspectRatio, near, far, reverseZ: true }, out);
        }
        /**
         * 构造右手无限远透视投影矩阵。
         * @param fieldOfView 垂直视场角，以弧度计。
         * @param aspectRatio 视口宽高比（宽度除以高度）。
         * @param near 近裁剪面距离。
         * @param out 可选的输出矩阵；提供时写入该矩阵。
         * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
         */
        static createPerspectiveInfinite(fieldOfView, aspectRatio, near, out) {
          return _Matrix.createPerspectiveRH(fieldOfView, aspectRatio, near, Infinity, out);
        }
        /**
         * 构造右手无限远逆 Z 透视投影矩阵。
         * @param fieldOfView 垂直视场角，以弧度计。
         * @param aspectRatio 视口宽高比（宽度除以高度）。
         * @param near 近裁剪面距离。
         * @param out 可选的输出矩阵；提供时写入该矩阵。
         * @returns 新建的透视投影矩阵，或写入结果后的 `out`。
         */
        static createPerspectiveInfiniteReverseZ(fieldOfView, aspectRatio, near, out) {
          return _Matrix.createPerspectiveReverseZ(fieldOfView, aspectRatio, near, Infinity, out);
        }
        /**
         * 构造左手正交投影矩阵。
         * @param width 视体宽度。
         * @param height 视体高度。
         * @param near 近裁剪面距离。
         * @param far 远裁剪面距离。
         * @param out 可选的输出矩阵；提供时写入该矩阵。
         * @returns 新建的正交投影矩阵，或写入结果后的 `out`。
         */
        static createOrthographicLH(width, height, near, far, out) {
          return Projection.createOrthographic({ width, height, near, far, handedness: "left" }, out);
        }
        /**
         * 构造右手正交投影矩阵。
         * @param width 视体宽度。
         * @param height 视体高度。
         * @param near 近裁剪面距离。
         * @param far 远裁剪面距离。
         * @param out 可选的输出矩阵；提供时写入该矩阵。
         * @returns 新建的正交投影矩阵，或写入结果后的 `out`。
         */
        static createOrthographicRH(width, height, near, far, out) {
          return Projection.createOrthographic({ width, height, near, far }, out);
        }
        /**
         * 由视场角参数创建右手透视投影矩阵。
         * @param fieldOfView 垂直视场角，以弧度计。
         * @param aspectRatio 视口宽高比（宽度除以高度）。
         * @param near 近裁剪面距离。
         * @param far 远裁剪面距离。
         * @param result 可选的输出矩阵；提供时写入该矩阵。
         * @returns 未提供 `result` 时返回新建的透视投影矩阵；提供时写入并返回 `undefined`。
         */
        static createPerspectiveFieldOfView(fieldOfView, aspectRatio, near, far, result) {
          const projection = Projection.createPerspective({ fieldOfView, aspectRatio, near, far }, result);
          if (!result) return projection;
        }
        /**
         * 按选项或近裁剪面边界创建偏心透视投影矩阵。
         * @param left 偏心透视投影选项对象，或近裁剪面左边界。
         * @param right 近裁剪面右边界；当 `left` 为选项对象时忽略。
         * @param bottom 近裁剪面下边界；当 `left` 为选项对象时忽略。
         * @param top 近裁剪面上边界；当 `left` 为选项对象时忽略。
         * @param near 近裁剪面距离；当 `left` 为选项对象时忽略。
         * @param far 远裁剪面距离；当 `left` 为选项对象时忽略。
         * @param result 可选的输出矩阵；提供时写入该矩阵。
         * @returns 传入选项对象或省略 `result` 时返回新建的投影矩阵；写入 `result` 时返回 `undefined`。
         */
        static createPerspectiveOffCenter(left, right, bottom, top, near, far, result) {
          if (typeof left !== "number") return Projection.createPerspectiveOffCenter(left);
          const projection = Projection.createPerspectiveOffCenter({ left, right, bottom, top, near, far }, result);
          if (!result) return projection;
        }
        /**
         * 以视空间平面替换近裁剪面，构造斜投影矩阵，保留 `normal·point + d ≥ 0` 的一侧。
         * @param projection 原投影矩阵。
         * @param plane 视空间中的裁剪平面。
         * @param options 可选的投影约定选项，深度范围与逆 Z 必须与原矩阵一致。
         * @returns 新建的斜投影矩阵（不修改 `projection`）。
         */
        static createObliqueProjection(projection, plane, options) {
          return Projection.createObliqueProjection(projection, plane, options);
        }
        /**
         * 为投影矩阵添加 NDC 抖动；正方向为右、上，若给出视口宽高，则抖动量按像素计且 Y 轴向下。
         * @param projection 原投影矩阵。
         * @param dx 水平方向抖动量。
         * @param dy 垂直方向抖动量。
         * @param width 可选的视口宽度（像素）；提供时 `dx` 按像素计。
         * @param height 可选的视口高度（像素）；提供时 `dy` 按像素计。
         * @returns 添加抖动后的新投影矩阵（不修改 `projection`）。
         */
        static createJitteredProjection(projection, dx, dy, width, height) {
          return Projection.createJitteredProjection(projection, dx, dy, width, height);
        }
        /**
         * 按重载签名创建关于指定平面的反射矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的反射矩阵；提供时写入并返回 `undefined`。
         */
        static createReflection(...params) {
          _Matrix.createReflection = St().add([Plane], function(value) {
            const normal = value.normal;
            const x2 = normal.x;
            const y = normal.y;
            const z5 = normal.z;
            const d = value.d;
            const lenSq = x2 * x2 + y * y + z5 * z5;
            const invLen = 1 / Math.sqrt(lenSq);
            const nx = x2 * invLen;
            const ny = y * invLen;
            const nz = z5 * invLen;
            const nd = d * invLen;
            const num3 = -2 * nx;
            const num2 = -2 * ny;
            const num = -2 * nz;
            return new _Matrix(
              num3 * nx + 1,
              num2 * nx,
              num * nx,
              0,
              num3 * ny,
              num2 * ny + 1,
              num * ny,
              0,
              num3 * nz,
              num2 * nz,
              num * nz + 1,
              0,
              num3 * nd,
              num2 * nd,
              num * nd,
              1
            );
          }).add([Plane, _Matrix], function(value, result) {
            const normal = value.normal;
            const x2 = normal.x;
            const y = normal.y;
            const z5 = normal.z;
            const d = value.d;
            const lenSq = x2 * x2 + y * y + z5 * z5;
            const invLen = 1 / Math.sqrt(lenSq);
            const nx = x2 * invLen;
            const ny = y * invLen;
            const nz = z5 * invLen;
            const nd = d * invLen;
            const num3 = -2 * nx;
            const num2 = -2 * ny;
            const num = -2 * nz;
            __privateGet(result, _values)[0] = num3 * nx + 1;
            __privateGet(result, _values)[1] = num2 * nx;
            __privateGet(result, _values)[2] = num * nx;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = num3 * ny;
            __privateGet(result, _values)[5] = num2 * ny + 1;
            __privateGet(result, _values)[6] = num * ny;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = num3 * nz;
            __privateGet(result, _values)[9] = num2 * nz;
            __privateGet(result, _values)[10] = num * nz + 1;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = num3 * nd;
            __privateGet(result, _values)[13] = num2 * nd;
            __privateGet(result, _values)[14] = num * nd;
            __privateGet(result, _values)[15] = 1;
          }).compile();
          return _Matrix.createReflection.apply(this, params);
        }
        /**
         * 按重载签名创建缩放矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的缩放矩阵；提供时写入并返回 `undefined`。
         */
        static createScale(...params) {
          _Matrix.createScale = St().add([Number], function(scale) {
            const result = new _Matrix();
            __privateGet(result, _values)[0] = scale;
            __privateGet(result, _values)[5] = scale;
            __privateGet(result, _values)[10] = scale;
            __privateGet(result, _values)[15] = 1;
            return result;
          }).add([Number, _Matrix], function(scale, result) {
            __privateGet(result, _values)[0] = scale;
            __privateGet(result, _values)[1] = 0;
            __privateGet(result, _values)[2] = 0;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = 0;
            __privateGet(result, _values)[5] = scale;
            __privateGet(result, _values)[6] = 0;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = 0;
            __privateGet(result, _values)[9] = 0;
            __privateGet(result, _values)[10] = scale;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = 0;
            __privateGet(result, _values)[13] = 0;
            __privateGet(result, _values)[14] = 0;
            __privateGet(result, _values)[15] = 1;
          }).add([Number, Number, Number], function(xScale, yScale, zScale) {
            const result = new _Matrix();
            __privateGet(result, _values)[0] = xScale;
            __privateGet(result, _values)[5] = yScale;
            __privateGet(result, _values)[10] = zScale;
            __privateGet(result, _values)[15] = 1;
            return result;
          }).add([Number, Number, Number, _Matrix], function(xScale, yScale, zScale, result) {
            __privateGet(result, _values)[0] = xScale;
            __privateGet(result, _values)[1] = 0;
            __privateGet(result, _values)[2] = 0;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = 0;
            __privateGet(result, _values)[5] = yScale;
            __privateGet(result, _values)[6] = 0;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = 0;
            __privateGet(result, _values)[9] = 0;
            __privateGet(result, _values)[10] = zScale;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = 0;
            __privateGet(result, _values)[13] = 0;
            __privateGet(result, _values)[14] = 0;
            __privateGet(result, _values)[15] = 1;
          }).add([Vector3], function(scales) {
            const result = new _Matrix();
            __privateGet(result, _values)[0] = scales.x;
            __privateGet(result, _values)[5] = scales.y;
            __privateGet(result, _values)[10] = scales.z;
            __privateGet(result, _values)[15] = 1;
            return result;
          }).add([Vector3, _Matrix], function(scales, result) {
            __privateGet(result, _values)[0] = scales.x;
            __privateGet(result, _values)[1] = 0;
            __privateGet(result, _values)[2] = 0;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = 0;
            __privateGet(result, _values)[5] = scales.y;
            __privateGet(result, _values)[6] = 0;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = 0;
            __privateGet(result, _values)[9] = 0;
            __privateGet(result, _values)[10] = scales.z;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = 0;
            __privateGet(result, _values)[13] = 0;
            __privateGet(result, _values)[14] = 0;
            __privateGet(result, _values)[15] = 1;
          }).compile();
          return _Matrix.createScale.apply(this, params);
        }
        /**
         * 按重载签名创建将几何体展平到指定平面的阴影矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的阴影矩阵；提供时写入并返回 `undefined`。
         */
        static createShadow(...params) {
          _Matrix.createShadow = St().add([Vector3, Plane], function(lightDirection, plane) {
            const ldx = lightDirection.x, ldy = lightDirection.y, ldz = lightDirection.z;
            const planeNormal = plane.normal;
            const dot2 = Vector3.dot(planeNormal, lightDirection);
            const x2 = -planeNormal.x, y = -planeNormal.y, z5 = -planeNormal.z;
            const d = -plane.d;
            const result = new _Matrix();
            __privateGet(result, _values)[0] = x2 * ldx + dot2;
            __privateGet(result, _values)[1] = x2 * ldy;
            __privateGet(result, _values)[2] = x2 * ldz;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = y * ldx;
            __privateGet(result, _values)[5] = y * ldy + dot2;
            __privateGet(result, _values)[6] = y * ldz;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = z5 * ldx;
            __privateGet(result, _values)[9] = z5 * ldy;
            __privateGet(result, _values)[10] = z5 * ldz + dot2;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = d * ldx;
            __privateGet(result, _values)[13] = d * ldy;
            __privateGet(result, _values)[14] = d * ldz;
            __privateGet(result, _values)[15] = dot2;
            return result;
          }).add([Vector3, Plane, _Matrix], function(lightDirection, plane, result) {
            const ldx = lightDirection.x, ldy = lightDirection.y, ldz = lightDirection.z;
            const planeNormal = plane.normal;
            const dot2 = Vector3.dot(planeNormal, lightDirection);
            const x2 = -planeNormal.x, y = -planeNormal.y, z5 = -planeNormal.z;
            const d = -plane.d;
            __privateGet(result, _values)[0] = x2 * ldx + dot2;
            __privateGet(result, _values)[1] = x2 * ldy;
            __privateGet(result, _values)[2] = x2 * ldz;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = y * ldx;
            __privateGet(result, _values)[5] = y * ldy + dot2;
            __privateGet(result, _values)[6] = y * ldz;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = z5 * ldx;
            __privateGet(result, _values)[9] = z5 * ldy;
            __privateGet(result, _values)[10] = z5 * ldz + dot2;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = d * ldx;
            __privateGet(result, _values)[13] = d * ldy;
            __privateGet(result, _values)[14] = d * ldz;
            __privateGet(result, _values)[15] = dot2;
          }).compile();
          return _Matrix.createShadow.apply(this, params);
        }
        /**
         * 按重载签名创建平移矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的平移矩阵；提供时写入并返回 `undefined`。
         */
        static createTranslation(...params) {
          _Matrix.createTranslation = St().add([Number, Number, Number], function(xPosition, yPosition, zPosition) {
            const result = new _Matrix();
            __privateGet(result, _values)[0] = 1;
            __privateGet(result, _values)[5] = 1;
            __privateGet(result, _values)[10] = 1;
            __privateGet(result, _values)[12] = xPosition;
            __privateGet(result, _values)[13] = yPosition;
            __privateGet(result, _values)[14] = zPosition;
            __privateGet(result, _values)[15] = 1;
            return result;
          }).add([Number, Number, Number, _Matrix], function(xPosition, yPosition, zPosition, result) {
            __privateGet(result, _values)[0] = 1;
            __privateGet(result, _values)[1] = 0;
            __privateGet(result, _values)[2] = 0;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = 0;
            __privateGet(result, _values)[5] = 1;
            __privateGet(result, _values)[6] = 0;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = 0;
            __privateGet(result, _values)[9] = 0;
            __privateGet(result, _values)[10] = 1;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = xPosition;
            __privateGet(result, _values)[13] = yPosition;
            __privateGet(result, _values)[14] = zPosition;
            __privateGet(result, _values)[15] = 1;
          }).add([Vector3], function(position) {
            const result = new _Matrix();
            __privateGet(result, _values)[0] = 1;
            __privateGet(result, _values)[5] = 1;
            __privateGet(result, _values)[10] = 1;
            __privateGet(result, _values)[12] = position.x;
            __privateGet(result, _values)[13] = position.y;
            __privateGet(result, _values)[14] = position.z;
            __privateGet(result, _values)[15] = 1;
            return result;
          }).add([Vector3, _Matrix], function(position, result) {
            __privateGet(result, _values)[0] = 1;
            __privateGet(result, _values)[1] = 0;
            __privateGet(result, _values)[2] = 0;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = 0;
            __privateGet(result, _values)[5] = 1;
            __privateGet(result, _values)[6] = 0;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = 0;
            __privateGet(result, _values)[9] = 0;
            __privateGet(result, _values)[10] = 1;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = position.x;
            __privateGet(result, _values)[13] = position.y;
            __privateGet(result, _values)[14] = position.z;
            __privateGet(result, _values)[15] = 1;
          }).compile();
          return _Matrix.createTranslation.apply(this, params);
        }
        /**
         * 按重载签名创建世界变换矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的世界矩阵；提供时写入并返回 `undefined`。
         */
        static createWorld(...params) {
          _Matrix.createWorld = St().add([Vector3, Vector3, Vector3], function(position, forward, up) {
            const x2 = forward.x;
            const y = forward.y;
            const z5 = forward.z;
            let len = Math.sqrt(x2 * x2 + y * y + z5 * z5);
            const invLen = 1 / len;
            const zx = x2 * invLen;
            const zy = y * invLen;
            const zz = z5 * invLen;
            const x_x = zy * up.z - zz * up.y;
            const x_y = zz * up.x - zx * up.z;
            const x_z = zx * up.y - zy * up.x;
            len = Math.sqrt(x_x * x_x + x_y * x_y + x_z * x_z);
            const invLen2 = 1 / len;
            const xx = x_x * invLen2;
            const xy = x_y * invLen2;
            const xz = x_z * invLen2;
            const yx = xy * zz - xz * zy;
            const yy = xz * zx - xx * zz;
            const yz = xx * zy - xy * zx;
            const result = new _Matrix();
            __privateGet(result, _values)[0] = xx;
            __privateGet(result, _values)[1] = xy;
            __privateGet(result, _values)[2] = xz;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = yx;
            __privateGet(result, _values)[5] = yy;
            __privateGet(result, _values)[6] = yz;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = -zx;
            __privateGet(result, _values)[9] = -zy;
            __privateGet(result, _values)[10] = -zz;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = position.x;
            __privateGet(result, _values)[13] = position.y;
            __privateGet(result, _values)[14] = position.z;
            __privateGet(result, _values)[15] = 1;
            return result;
          }).add([Vector3, Vector3, Vector3, _Matrix], function(position, forward, up, result) {
            const x2 = forward.x;
            const y = forward.y;
            const z5 = forward.z;
            let len = Math.sqrt(x2 * x2 + y * y + z5 * z5);
            const invLen = 1 / len;
            const zx = x2 * invLen;
            const zy = y * invLen;
            const zz = z5 * invLen;
            const x_x = zy * up.z - zz * up.y;
            const x_y = zz * up.x - zx * up.z;
            const x_z = zx * up.y - zy * up.x;
            len = Math.sqrt(x_x * x_x + x_y * x_y + x_z * x_z);
            const invLen2 = 1 / len;
            const xx = x_x * invLen2;
            const xy = x_y * invLen2;
            const xz = x_z * invLen2;
            const yx = xy * zz - xz * zy;
            const yy = xz * zx - xx * zz;
            const yz = xx * zy - xy * zx;
            __privateGet(result, _values)[0] = xx;
            __privateGet(result, _values)[1] = xy;
            __privateGet(result, _values)[2] = xz;
            __privateGet(result, _values)[3] = 0;
            __privateGet(result, _values)[4] = yx;
            __privateGet(result, _values)[5] = yy;
            __privateGet(result, _values)[6] = yz;
            __privateGet(result, _values)[7] = 0;
            __privateGet(result, _values)[8] = -zx;
            __privateGet(result, _values)[9] = -zy;
            __privateGet(result, _values)[10] = -zz;
            __privateGet(result, _values)[11] = 0;
            __privateGet(result, _values)[12] = position.x;
            __privateGet(result, _values)[13] = position.y;
            __privateGet(result, _values)[14] = position.z;
            __privateGet(result, _values)[15] = 1;
          }).compile();
          return _Matrix.createWorld.apply(this, params);
        }
        /**
         * 判断矩阵是否奇异或含非有限分量。按各行长度缩放阈值，仿射矩阵不计平移。
         * @param input 要检测的矩阵。
         * @param epsilon 相对行列式容差，默认为 `1e-7`；设为 0 可只排除零行列式及非有限输入。
         * @returns 矩阵奇异或含非有限分量时返回 `true`，否则返回 `false`。
         * @throws RangeError 当 `epsilon` 不是非负有限数时抛出。
         */
        static isSingular(input, epsilon = 1e-7) {
          var _a7;
          if (!Number.isFinite(epsilon) || epsilon < 0) throw new RangeError("epsilon \u5FC5\u987B\u4E3A\u975E\u8D1F\u6709\u9650\u6570\u3002");
          const m = __privateGet(input, _values);
          const det = input.determinant();
          if (!Number.isFinite(det) || det === 0) return true;
          const bound = Math.hypot(m[0], m[1], m[2], m[3]) * Math.hypot(m[4], m[5], m[6], m[7]) * Math.hypot(m[8], m[9], m[10], m[11]) * (__privateMethod(_a7 = _Matrix, _Matrix_static, isAffine_fn).call(_a7, m) ? 1 : Math.hypot(m[12], m[13], m[14], m[15]));
          return Math.abs(det) <= epsilon * bound;
        }
        /**
         * 按与 `isSingular` 相同的相对容差判断可逆性。
         * @param input 要检测的矩阵。
         * @param epsilon 相对行列式容差，默认为 `1e-7`。
         * @returns 矩阵可逆（非奇异且元素有限）时返回 `true`，否则返回 `false`。
         */
        static isInvertible(input, epsilon = 1e-7) {
          return !_Matrix.isSingular(input, epsilon);
        }
        /**
         * 安全求逆。输入与输出可相同；矩阵奇异或逆超出 Float32 范围时不改写输出。
         * @param input 要求逆的矩阵。
         * @param out 用于接收逆矩阵的输出矩阵；成功时被写入。
         * @param epsilon 相对行列式容差，默认为 `1e-7`。
         * @returns 求逆成功并写入 `out` 时返回 `true`；失败时返回 `false` 且保持 `out` 不变。
         */
        static tryInvert(input, out, epsilon = 1e-7) {
          if (_Matrix.isSingular(input, epsilon)) return false;
          const inverse = _Matrix.invert(input);
          if (!__privateGet(inverse, _values).every(Number.isFinite)) return false;
          __privateGet(out, _values).set(__privateGet(inverse, _values));
          return true;
        }
        /**
         * 判断当前矩阵是否奇异或含非有限分量。
         * @param epsilon 相对行列式容差，默认为 `1e-7`。
         * @returns 当前矩阵奇异或含非有限分量时返回 `true`，否则返回 `false`。
         */
        isSingular(epsilon = 1e-7) {
          return _Matrix.isSingular(this, epsilon);
        }
        /**
         * 判断当前矩阵是否可逆。
         * @param epsilon 相对行列式容差，默认为 `1e-7`。
         * @returns 当前矩阵可逆时返回 `true`，否则返回 `false`。
         */
        isInvertible(epsilon = 1e-7) {
          return _Matrix.isInvertible(this, epsilon);
        }
        /**
         * 将当前矩阵的逆写入 `out`，失败时保持 `out` 不变。
         * @param out 用于接收逆矩阵的输出矩阵；成功时被写入。
         * @param epsilon 相对行列式容差，默认为 `1e-7`。
         * @returns 求逆成功并写入 `out` 时返回 `true`；失败时返回 `false` 且保持 `out` 不变。
         */
        tryInvert(out, epsilon = 1e-7) {
          return _Matrix.tryInvert(this, out, epsilon);
        }
        /**
         * 返回仿射矩阵线性部分的逆转置。法线应以行向量右乘该矩阵并重新归一化。
         * @param input 可逆的有限仿射矩阵。
         * @returns 输入矩阵线性部分逆转置得到的 3×3 矩阵。
         * @throws RangeError 输入不是可逆的有限仿射变换。
         */
        static createNormalMatrix(input) {
          var _a7;
          const m = __privateGet(input, _values);
          if (!__privateMethod(_a7 = _Matrix, _Matrix_static, isAffine_fn).call(_a7, m) || _Matrix.isSingular(input)) throw new RangeError("\u9700\u8981\u53EF\u9006\u7684\u4EFF\u5C04\u77E9\u9635\u3002");
          const k = 1 / input.determinant();
          return new Matrix3x3(
            (m[5] * m[10] - m[6] * m[9]) * k,
            (m[6] * m[8] - m[4] * m[10]) * k,
            (m[4] * m[9] - m[5] * m[8]) * k,
            (m[2] * m[9] - m[1] * m[10]) * k,
            (m[0] * m[10] - m[2] * m[8]) * k,
            (m[1] * m[8] - m[0] * m[9]) * k,
            (m[1] * m[6] - m[2] * m[5]) * k,
            (m[2] * m[4] - m[0] * m[6]) * k,
            (m[0] * m[5] - m[1] * m[4]) * k
          );
        }
        /**
         * 对含缩放或剪切的可逆仿射矩阵求逆；可原地写入。
         * @param input 要求逆的可逆仿射矩阵。
         * @param out 可选的输出矩阵，可与 `input` 为同一实例；省略时新建矩阵。
         * @returns 逆矩阵（即 `out` 或新建的矩阵）。
         * @throws RangeError 当 `input` 不是可逆的有限仿射矩阵时抛出。
         */
        static invertAffine(input, out) {
          var _a7;
          return __privateMethod(_a7 = _Matrix, _Matrix_static, affineInverse_fn).call(_a7, input, _Matrix.createNormalMatrix(input), out);
        }
        /**
         * 借助正交基的转置求刚体变换的逆，不接受缩放、剪切或投影。
         * @param input 要求逆的刚体变换矩阵（仿射且线性部分正交）。
         * @param out 可选的输出矩阵，可与 `input` 为同一实例；省略时新建矩阵。
         * @returns 逆矩阵（即 `out` 或新建的矩阵）。
         * @throws RangeError 当 `input` 不是正交的仿射矩阵时抛出。
         */
        static invertRigid(input, out) {
          var _a7, _b, _c;
          if (!__privateMethod(_a7 = _Matrix, _Matrix_static, isAffine_fn).call(_a7, __privateGet(input, _values)) || !__privateMethod(_b = _Matrix, _Matrix_static, isOrthonormal_fn).call(_b, __privateGet(input, _values))) {
            throw new RangeError("\u521A\u4F53\u6C42\u9006\u9700\u8981\u6B63\u4EA4\u7684\u4EFF\u5C04\u77E9\u9635\u3002");
          }
          return __privateMethod(_c = _Matrix, _Matrix_static, affineInverse_fn).call(_c, input, input, out);
        }
        /**
         * 按重载签名应用四元数旋转来变换矩阵。
         * @param params 按重载签名接收的实参列表。
         * @returns 未提供 `result` 时返回新建的变换后矩阵；提供时写入并返回 `undefined`。
         */
        static transform(...params) {
          _Matrix.transform = St().add([_Matrix, Quaternion], function(value, rotation) {
            const x2 = rotation.x, y = rotation.y, z5 = rotation.z, w4 = rotation.w;
            const m11 = __privateGet(value, _values)[0], m12 = __privateGet(value, _values)[1], m13 = __privateGet(value, _values)[2], m14 = __privateGet(value, _values)[3];
            const m21 = __privateGet(value, _values)[4], m22 = __privateGet(value, _values)[5], m23 = __privateGet(value, _values)[6], m24 = __privateGet(value, _values)[7];
            const m31 = __privateGet(value, _values)[8], m32 = __privateGet(value, _values)[9], m33 = __privateGet(value, _values)[10], m34 = __privateGet(value, _values)[11];
            const m41 = __privateGet(value, _values)[12], m42 = __privateGet(value, _values)[13], m43 = __privateGet(value, _values)[14], m44 = __privateGet(value, _values)[15];
            const x22 = x2 + x2, y2 = y + y, z22 = z5 + z5;
            const wx2 = w4 * x22, wy2 = w4 * y2, wz2 = w4 * z22;
            const xx2 = x2 * x22, xy2 = x2 * y2, xz2 = x2 * z22;
            const yy2 = y * y2, yz2 = y * z22, zz2 = z5 * z22;
            const q11 = 1 - yy2 - zz2, q21 = xy2 - wz2, q31 = xz2 + wy2;
            const q12 = xy2 + wz2, q22 = 1 - xx2 - zz2, q32 = yz2 - wx2;
            const q13 = xz2 - wy2, q23 = yz2 + wx2, q33 = 1 - xx2 - yy2;
            return new _Matrix(
              m11 * q11 + m12 * q21 + m13 * q31,
              m11 * q12 + m12 * q22 + m13 * q32,
              m11 * q13 + m12 * q23 + m13 * q33,
              m14,
              m21 * q11 + m22 * q21 + m23 * q31,
              m21 * q12 + m22 * q22 + m23 * q32,
              m21 * q13 + m22 * q23 + m23 * q33,
              m24,
              m31 * q11 + m32 * q21 + m33 * q31,
              m31 * q12 + m32 * q22 + m33 * q32,
              m31 * q13 + m32 * q23 + m33 * q33,
              m34,
              m41 * q11 + m42 * q21 + m43 * q31,
              m41 * q12 + m42 * q22 + m43 * q32,
              m41 * q13 + m42 * q23 + m43 * q33,
              m44
            );
          }).add([_Matrix, Quaternion, _Matrix], function(value, rotation, result) {
            const x2 = rotation.x, y = rotation.y, z5 = rotation.z, w4 = rotation.w;
            const m11 = __privateGet(value, _values)[0], m12 = __privateGet(value, _values)[1], m13 = __privateGet(value, _values)[2], m14 = __privateGet(value, _values)[3];
            const m21 = __privateGet(value, _values)[4], m22 = __privateGet(value, _values)[5], m23 = __privateGet(value, _values)[6], m24 = __privateGet(value, _values)[7];
            const m31 = __privateGet(value, _values)[8], m32 = __privateGet(value, _values)[9], m33 = __privateGet(value, _values)[10], m34 = __privateGet(value, _values)[11];
            const m41 = __privateGet(value, _values)[12], m42 = __privateGet(value, _values)[13], m43 = __privateGet(value, _values)[14], m44 = __privateGet(value, _values)[15];
            const x22 = x2 + x2, y2 = y + y, z22 = z5 + z5;
            const wx2 = w4 * x22, wy2 = w4 * y2, wz2 = w4 * z22;
            const xx2 = x2 * x22, xy2 = x2 * y2, xz2 = x2 * z22;
            const yy2 = y * y2, yz2 = y * z22, zz2 = z5 * z22;
            const q11 = 1 - yy2 - zz2, q21 = xy2 - wz2, q31 = xz2 + wy2;
            const q12 = xy2 + wz2, q22 = 1 - xx2 - zz2, q32 = yz2 - wx2;
            const q13 = xz2 - wy2, q23 = yz2 + wx2, q33 = 1 - xx2 - yy2;
            __privateGet(result, _values)[0] = m11 * q11 + m12 * q21 + m13 * q31;
            __privateGet(result, _values)[1] = m11 * q12 + m12 * q22 + m13 * q32;
            __privateGet(result, _values)[2] = m11 * q13 + m12 * q23 + m13 * q33;
            __privateGet(result, _values)[3] = m14;
            __privateGet(result, _values)[4] = m21 * q11 + m22 * q21 + m23 * q31;
            __privateGet(result, _values)[5] = m21 * q12 + m22 * q22 + m23 * q32;
            __privateGet(result, _values)[6] = m21 * q13 + m22 * q23 + m23 * q33;
            __privateGet(result, _values)[7] = m24;
            __privateGet(result, _values)[8] = m31 * q11 + m32 * q21 + m33 * q31;
            __privateGet(result, _values)[9] = m31 * q12 + m32 * q22 + m33 * q32;
            __privateGet(result, _values)[10] = m31 * q13 + m32 * q23 + m33 * q33;
            __privateGet(result, _values)[11] = m34;
            __privateGet(result, _values)[12] = m41 * q11 + m42 * q21 + m43 * q31;
            __privateGet(result, _values)[13] = m41 * q12 + m42 * q22 + m43 * q32;
            __privateGet(result, _values)[14] = m41 * q13 + m42 * q23 + m43 * q33;
            __privateGet(result, _values)[15] = m44;
          }).compile();
          return _Matrix.transform.apply(this, params);
        }
        /**
         * 按重载签名对矩阵取反。
         * @param params 按重载签名接收的实参列表。
         * @returns 对应矩阵各元素取反后的新矩阵。
         */
        static ["-"](...params) {
          return _Matrix.negate.apply(this, params);
        }
        /**
         * 按重载签名将当前 Matrix 与另一个 Matrix 相加。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个矩阵对应元素之和。
         */
        ["+"](...params) {
          return _Matrix.add.apply(this, params);
        }
        /**
         * 按重载签名将当前 Matrix 与另一个 Matrix 相减。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个矩阵对应元素之差。
         */
        ["-"](...params) {
          return _Matrix.subtract.apply(this, params);
        }
        /**
         * 按重载签名将当前 Matrix 与另一个 Matrix 相乘。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个矩阵的乘积矩阵。
         */
        ["*"](...params) {
          return _Matrix.multiply.apply(this, params);
        }
        /**
         * 按重载签名将当前 Matrix 与另一个 Matrix 相除。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个矩阵对应元素之商。
         */
        ["/"](...params) {
          return _Matrix.divide.apply(this, params);
        }
        /**
         * 按重载签名判断当前 Matrix 是否与另一个 Matrix 相等。
         * @param params 按重载签名接收的实参列表。
         * @returns 当 `other` 为 Matrix 且全部元素严格相等时返回 `true`，否则返回 `false`。
         */
        ["=="](...params) {
          return this.equals.apply(this, params);
        }
        /**
         * 按重载签名判断当前 Matrix 是否与另一个 Matrix 不相等。
         * @param params 按重载签名接收的实参列表。
         * @returns 当 `other` 不为 Matrix 或存在元素不相等时返回 `true`，否则返回 `false`。
         */
        ["!="](...params) {
          return !this.equals.apply(this, params);
        }
        /**
         * 从 3D 缩放/旋转/平移 (SRT) Matrix 中提取标量、平移和旋转组件。
         * @param scale [OutAttribute] 转换矩阵的标量组件，表达为 Vector3。
         * @param rotation [OutAttribute] 转换矩阵的旋转组件，表达为 Quaternion。
         * @param translation [OutAttribute] 转换矩阵的平移组件，表达为 Vector3。
         * @returns 是否可以被分解。
         */
        decompose(scale, rotation, translation) {
          return _Matrix.tryDecompose(this, scale, rotation, translation);
        }
        /**
         * 安全分解当前矩阵，失败时保持输出不变。
         * @param scale [OutAttribute] 用于接收缩放组件的矢量。
         * @param rotation [OutAttribute] 用于接收旋转组件的四元数。
         * @param translation [OutAttribute] 用于接收平移组件的矢量。
         * @returns 分解成功时返回 `true`，失败时返回 `false` 且不改写输出。
         */
        tryDecompose(scale, rotation, translation) {
          return _Matrix.tryDecompose(this, scale, rotation, translation);
        }
        /**
         * 按行向量约定分解 S·R·T。缩放符号并不唯一，若有镜像，将负号归于 X 轴。
         * 含剪切、透视、非有限值或退化轴时返回 `false`，不改写输出。
         * @param input 要分解的 SRT 矩阵。
         * @param scale [OutAttribute] 用于接收缩放组件的矢量。
         * @param rotation [OutAttribute] 用于接收旋转组件的四元数。
         * @param translation [OutAttribute] 用于接收平移组件的矢量。
         * @returns 分解成功时返回 `true`，失败时返回 `false` 且不改写输出。
         */
        static tryDecompose(input, scale, rotation, translation) {
          var _a7, _b;
          const m = __privateGet(input, _values);
          if (!__privateMethod(_a7 = _Matrix, _Matrix_static, isAffine_fn).call(_a7, m) || scale === translation) return false;
          const sx = Math.hypot(m[0], m[1], m[2]) * Math.sign(input.determinant());
          const sy = Math.hypot(m[4], m[5], m[6]);
          const sz = Math.hypot(m[8], m[9], m[10]);
          if (!sx || !sy || !sz) return false;
          const basis = new _Matrix(
            m[0] / sx,
            m[1] / sx,
            m[2] / sx,
            0,
            m[4] / sy,
            m[5] / sy,
            m[6] / sy,
            0,
            m[8] / sz,
            m[9] / sz,
            m[10] / sz,
            0,
            0,
            0,
            0,
            1
          );
          if (!__privateMethod(_b = _Matrix, _Matrix_static, isOrthonormal_fn).call(_b, __privateGet(basis, _values))) return false;
          Quaternion.createFromRotationMatrix(basis, rotation);
          rotation.normalize();
          scale.x = sx;
          scale.y = sy;
          scale.z = sz;
          translation.x = m[12];
          translation.y = m[13];
          translation.z = m[14];
          return true;
        }
        /**
         * 按重载签名计算当前矩阵的行列式。
         * @param params 按重载签名接收的实参列表（无参数）。
         * @returns 当前矩阵的行列式值。
         */
        determinant(...params) {
          _Matrix.prototype.determinant = St([], function() {
            const m11 = __privateGet(this, _values)[0], m12 = __privateGet(this, _values)[1], m13 = __privateGet(this, _values)[2], m14 = __privateGet(this, _values)[3];
            const m21 = __privateGet(this, _values)[4], m22 = __privateGet(this, _values)[5], m23 = __privateGet(this, _values)[6], m24 = __privateGet(this, _values)[7];
            const m31 = __privateGet(this, _values)[8], m32 = __privateGet(this, _values)[9], m33 = __privateGet(this, _values)[10], m34 = __privateGet(this, _values)[11];
            const m41 = __privateGet(this, _values)[12], m42 = __privateGet(this, _values)[13], m43 = __privateGet(this, _values)[14], m44 = __privateGet(this, _values)[15];
            const a = m33 * m44 - m34 * m43;
            const b = m32 * m44 - m34 * m42;
            const c2 = m32 * m43 - m33 * m42;
            const d = m31 * m44 - m34 * m41;
            const e = m31 * m43 - m33 * m41;
            const f = m31 * m42 - m32 * m41;
            return m11 * (m22 * a - m23 * b + m24 * c2) - m12 * (m21 * a - m23 * d + m24 * e) + m13 * (m21 * b - m22 * d + m24 * f) - m14 * (m21 * c2 - m22 * e + m23 * f);
          }).compile();
          return _Matrix.prototype.determinant.apply(this, params);
        }
        /**
         * 按重载签名比较当前矩阵与另一个对象是否相等。
         * @param params 按重载签名接收的实参列表。
         * @returns 两个矩阵全部 16 个元素严格相等时返回 `true`，否则返回 `false`。
         */
        equals(...params) {
          _Matrix.prototype.equals = St([_Matrix], function(other) {
            return __privateGet(this, _values)[0] === __privateGet(other, _values)[0] && __privateGet(this, _values)[5] === __privateGet(other, _values)[5] && __privateGet(this, _values)[10] === __privateGet(other, _values)[10] && __privateGet(this, _values)[15] === __privateGet(other, _values)[15] && __privateGet(this, _values)[1] === __privateGet(other, _values)[1] && __privateGet(this, _values)[2] === __privateGet(other, _values)[2] && __privateGet(this, _values)[3] === __privateGet(other, _values)[3] && __privateGet(this, _values)[4] === __privateGet(other, _values)[4] && __privateGet(this, _values)[6] === __privateGet(other, _values)[6] && __privateGet(this, _values)[7] === __privateGet(other, _values)[7] && __privateGet(this, _values)[8] === __privateGet(other, _values)[8] && __privateGet(this, _values)[9] === __privateGet(other, _values)[9] && __privateGet(this, _values)[11] === __privateGet(other, _values)[11] && __privateGet(this, _values)[12] === __privateGet(other, _values)[12] && __privateGet(this, _values)[13] === __privateGet(other, _values)[13] && __privateGet(this, _values)[14] === __privateGet(other, _values)[14];
          }).any(() => false).compile();
          return _Matrix.prototype.equals.apply(this, params);
        }
        /**
         * 按重载签名返回当前矩阵的 JSON 字符串。
         * @param params 按重载签名接收的实参列表（无参数）。
         * @returns 由 `JSON.stringify(this)` 生成的 JSON 字符串。
         */
        toString(...params) {
          _Matrix.prototype.toString = St([], function() {
            return JSON.stringify(this);
          }).compile();
          return _Matrix.prototype.toString.apply(this, params);
        }
        /**
         * 返回当前 Matrix 的 JSON 表示形式。
         * @returns 当前 Matrix 的 JSON 表示形式。
         */
        toJSON() {
          return {
            /** 第 1 行第 1 列的元素值。 */
            m11: __privateGet(this, _values)[0],
            /** 第 1 行第 2 列的元素值。 */
            m12: __privateGet(this, _values)[1],
            /** 第 1 行第 3 列的元素值。 */
            m13: __privateGet(this, _values)[2],
            /** 第 1 行第 4 列的元素值。 */
            m14: __privateGet(this, _values)[3],
            /** 第 2 行第 1 列的元素值。 */
            m21: __privateGet(this, _values)[4],
            /** 第 2 行第 2 列的元素值。 */
            m22: __privateGet(this, _values)[5],
            /** 第 2 行第 3 列的元素值。 */
            m23: __privateGet(this, _values)[6],
            /** 第 2 行第 4 列的元素值。 */
            m24: __privateGet(this, _values)[7],
            /** 第 3 行第 1 列的元素值。 */
            m31: __privateGet(this, _values)[8],
            /** 第 3 行第 2 列的元素值。 */
            m32: __privateGet(this, _values)[9],
            /** 第 3 行第 3 列的元素值。 */
            m33: __privateGet(this, _values)[10],
            /** 第 3 行第 4 列的元素值。 */
            m34: __privateGet(this, _values)[11],
            /** 第 4 行第 1 列的元素值。 */
            m41: __privateGet(this, _values)[12],
            /** 第 4 行第 2 列的元素值。 */
            m42: __privateGet(this, _values)[13],
            /** 第 4 行第 3 列的元素值。 */
            m43: __privateGet(this, _values)[14],
            /** 第 4 行第 4 列的元素值。 */
            m44: __privateGet(this, _values)[15]
          };
        }
      };
      _init9 = __decoratorStart(null);
      _values = new WeakMap();
      _Matrix_static = new WeakSet();
      isAffine_fn = function(m) {
        return m[3] === 0 && m[7] === 0 && m[11] === 0 && m[15] === 1 && m.every(Number.isFinite);
      };
      affineInverse_fn = function(input, normal, out = new _Matrix()) {
        const { m11: a, m12: b, m13: c2, m21: d, m22: e, m23: f, m31: g, m32: h, m33: i } = normal;
        const { m41: x2, m42: y, m43: z5 } = input;
        const tx = -(x2 * a + y * b + z5 * c2), ty = -(x2 * d + y * e + z5 * f), tz = -(x2 * g + y * h + z5 * i);
        const values = [a, d, g, 0, b, e, h, 0, c2, f, i, 0, tx, ty, tz, 1];
        if (!values.every((value) => Number.isFinite(Math.fround(value)))) throw new RangeError("\u9006\u77E9\u9635\u8D85\u51FA Float32 \u8303\u56F4\u3002");
        __privateGet(out, _values).set(values);
        return out;
      };
      multiplyMatrices_fn = function(left, right, result) {
        const a = __privateGet(left, _values), b = __privateGet(right, _values), out = __privateGet(result, _values);
        const b11 = b[0], b12 = b[1], b13 = b[2], b14 = b[3];
        const b21 = b[4], b22 = b[5], b23 = b[6], b24 = b[7];
        const b31 = b[8], b32 = b[9], b33 = b[10], b34 = b[11];
        const b41 = b[12], b42 = b[13], b43 = b[14], b44 = b[15];
        for (let i = 0; i < 16; i += 4) {
          const x2 = a[i], y = a[i + 1], z5 = a[i + 2], w4 = a[i + 3];
          out[i] = x2 * b11 + y * b21 + z5 * b31 + w4 * b41;
          out[i + 1] = x2 * b12 + y * b22 + z5 * b32 + w4 * b42;
          out[i + 2] = x2 * b13 + y * b23 + z5 * b33 + w4 * b43;
          out[i + 3] = x2 * b14 + y * b24 + z5 * b34 + w4 * b44;
        }
      };
      isOrthonormal_fn = function(m) {
        for (let i = 0; i < 12; i += 4) {
          for (let j4 = i; j4 < 12; j4 += 4) {
            const dot2 = m[i] * m[j4] + m[i + 1] * m[j4 + 1] + m[i + 2] * m[j4 + 2];
            if (Math.abs(dot2 - (i === j4 ? 1 : 0)) > 1e-6) return false;
          }
        }
        return true;
      };
      __decorateElement(_init9, 3, "m11", _m11_dec, _Matrix);
      __decorateElement(_init9, 3, "m12", _m12_dec, _Matrix);
      __decorateElement(_init9, 3, "m13", _m13_dec, _Matrix);
      __decorateElement(_init9, 3, "m14", _m14_dec, _Matrix);
      __decorateElement(_init9, 3, "m21", _m21_dec, _Matrix);
      __decorateElement(_init9, 3, "m22", _m22_dec, _Matrix);
      __decorateElement(_init9, 3, "m23", _m23_dec, _Matrix);
      __decorateElement(_init9, 3, "m24", _m24_dec, _Matrix);
      __decorateElement(_init9, 3, "m31", _m31_dec, _Matrix);
      __decorateElement(_init9, 3, "m32", _m32_dec, _Matrix);
      __decorateElement(_init9, 3, "m33", _m33_dec, _Matrix);
      __decorateElement(_init9, 3, "m34", _m34_dec, _Matrix);
      __decorateElement(_init9, 3, "m41", _m41_dec, _Matrix);
      __decorateElement(_init9, 3, "m42", _m42_dec, _Matrix);
      __decorateElement(_init9, 3, "m43", _m43_dec, _Matrix);
      __decorateElement(_init9, 3, "m44", _m44_dec, _Matrix);
      __decorateElement(_init9, 3, "backward", _backward_dec, _Matrix);
      __decorateElement(_init9, 3, "down", _down_dec, _Matrix);
      __decorateElement(_init9, 3, "forward", _forward_dec, _Matrix);
      __decorateElement(_init9, 3, "left", _left_dec, _Matrix);
      __decorateElement(_init9, 3, "right", _right_dec, _Matrix);
      __decorateElement(_init9, 3, "translation", _translation_dec, _Matrix);
      __decorateElement(_init9, 3, "up", _up_dec, _Matrix);
      __privateAdd(_Matrix, _Matrix_static);
      __decoratorMetadata(_init9, _Matrix);
      /**
       * 将两个矩阵逐元素相加。
       * @param matrix1 第一个源矩阵。
       * @param matrix2 第二个源矩阵。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入两个矩阵对应元素之和。
       * @returns 未提供 `result` 时返回包含两个矩阵对应元素之和的新矩阵。
       */
      __publicField(_Matrix, "add", St().add([_Matrix, _Matrix], function(matrix1, matrix2) {
        return new _Matrix(
          __privateGet(matrix1, _values)[0] + __privateGet(matrix2, _values)[0],
          __privateGet(matrix1, _values)[1] + __privateGet(matrix2, _values)[1],
          __privateGet(matrix1, _values)[2] + __privateGet(matrix2, _values)[2],
          __privateGet(matrix1, _values)[3] + __privateGet(matrix2, _values)[3],
          __privateGet(matrix1, _values)[4] + __privateGet(matrix2, _values)[4],
          __privateGet(matrix1, _values)[5] + __privateGet(matrix2, _values)[5],
          __privateGet(matrix1, _values)[6] + __privateGet(matrix2, _values)[6],
          __privateGet(matrix1, _values)[7] + __privateGet(matrix2, _values)[7],
          __privateGet(matrix1, _values)[8] + __privateGet(matrix2, _values)[8],
          __privateGet(matrix1, _values)[9] + __privateGet(matrix2, _values)[9],
          __privateGet(matrix1, _values)[10] + __privateGet(matrix2, _values)[10],
          __privateGet(matrix1, _values)[11] + __privateGet(matrix2, _values)[11],
          __privateGet(matrix1, _values)[12] + __privateGet(matrix2, _values)[12],
          __privateGet(matrix1, _values)[13] + __privateGet(matrix2, _values)[13],
          __privateGet(matrix1, _values)[14] + __privateGet(matrix2, _values)[14],
          __privateGet(matrix1, _values)[15] + __privateGet(matrix2, _values)[15]
        );
      }).add([_Matrix, _Matrix, _Matrix], function(matrix1, matrix2, result) {
        __privateGet(result, _values)[0] = __privateGet(matrix1, _values)[0] + __privateGet(matrix2, _values)[0];
        __privateGet(result, _values)[1] = __privateGet(matrix1, _values)[1] + __privateGet(matrix2, _values)[1];
        __privateGet(result, _values)[2] = __privateGet(matrix1, _values)[2] + __privateGet(matrix2, _values)[2];
        __privateGet(result, _values)[3] = __privateGet(matrix1, _values)[3] + __privateGet(matrix2, _values)[3];
        __privateGet(result, _values)[4] = __privateGet(matrix1, _values)[4] + __privateGet(matrix2, _values)[4];
        __privateGet(result, _values)[5] = __privateGet(matrix1, _values)[5] + __privateGet(matrix2, _values)[5];
        __privateGet(result, _values)[6] = __privateGet(matrix1, _values)[6] + __privateGet(matrix2, _values)[6];
        __privateGet(result, _values)[7] = __privateGet(matrix1, _values)[7] + __privateGet(matrix2, _values)[7];
        __privateGet(result, _values)[8] = __privateGet(matrix1, _values)[8] + __privateGet(matrix2, _values)[8];
        __privateGet(result, _values)[9] = __privateGet(matrix1, _values)[9] + __privateGet(matrix2, _values)[9];
        __privateGet(result, _values)[10] = __privateGet(matrix1, _values)[10] + __privateGet(matrix2, _values)[10];
        __privateGet(result, _values)[11] = __privateGet(matrix1, _values)[11] + __privateGet(matrix2, _values)[11];
        __privateGet(result, _values)[12] = __privateGet(matrix1, _values)[12] + __privateGet(matrix2, _values)[12];
        __privateGet(result, _values)[13] = __privateGet(matrix1, _values)[13] + __privateGet(matrix2, _values)[13];
        __privateGet(result, _values)[14] = __privateGet(matrix1, _values)[14] + __privateGet(matrix2, _values)[14];
        __privateGet(result, _values)[15] = __privateGet(matrix1, _values)[15] + __privateGet(matrix2, _values)[15];
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.add", read, fast])));
      /**
       * 用指定的偏转、俯仰和侧滚新建旋转矩阵。
       * @param yaw 绕 y 轴的旋转角度，以弧度计。
       * @param pitch 绕 x 轴的旋转角度，以弧度计。
       * @param roll 绕 z 轴的旋转角度，以弧度计。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
       * @returns 未提供 `result` 时返回新建的旋转矩阵。
       */
      __publicField(_Matrix, "createFromYawPitchRoll", St().add([Number, Number, Number], function(yaw, pitch, roll) {
        const halfRoll = roll * 0.5;
        const halfPitch = pitch * 0.5;
        const halfYaw = yaw * 0.5;
        const sinRoll = Math.sin(halfRoll);
        const cosRoll = Math.cos(halfRoll);
        const sinPitch = Math.sin(halfPitch);
        const cosPitch = Math.cos(halfPitch);
        const sinYaw = Math.sin(halfYaw);
        const cosYaw = Math.cos(halfYaw);
        const qx = cosYaw * sinPitch * cosRoll + sinYaw * cosPitch * sinRoll;
        const qy = sinYaw * cosPitch * cosRoll - cosYaw * sinPitch * sinRoll;
        const qz = cosYaw * cosPitch * sinRoll - sinYaw * sinPitch * cosRoll;
        const qw = cosYaw * cosPitch * cosRoll + sinYaw * sinPitch * sinRoll;
        const xx = qx * qx;
        const yy = qy * qy;
        const zz = qz * qz;
        const xy = qx * qy;
        const xz = qx * qz;
        const yz = qy * qz;
        const wx = qw * qx;
        const wy = qw * qy;
        const wz = qw * qz;
        return new _Matrix(
          1 - 2 * (yy + zz),
          2 * (xy + wz),
          2 * (xz - wy),
          0,
          2 * (xy - wz),
          1 - 2 * (zz + xx),
          2 * (yz + wx),
          0,
          2 * (xz + wy),
          2 * (yz - wx),
          1 - 2 * (yy + xx),
          0,
          0,
          0,
          0,
          1
        );
      }).add([Number, Number, Number, _Matrix], function(yaw, pitch, roll, result) {
        const halfRoll = roll * 0.5;
        const halfPitch = pitch * 0.5;
        const halfYaw = yaw * 0.5;
        const sinRoll = Math.sin(halfRoll);
        const cosRoll = Math.cos(halfRoll);
        const sinPitch = Math.sin(halfPitch);
        const cosPitch = Math.cos(halfPitch);
        const sinYaw = Math.sin(halfYaw);
        const cosYaw = Math.cos(halfYaw);
        const qx = cosYaw * sinPitch * cosRoll + sinYaw * cosPitch * sinRoll;
        const qy = sinYaw * cosPitch * cosRoll - cosYaw * sinPitch * sinRoll;
        const qz = cosYaw * cosPitch * sinRoll - sinYaw * sinPitch * cosRoll;
        const qw = cosYaw * cosPitch * cosRoll + sinYaw * sinPitch * sinRoll;
        const xx = qx * qx;
        const yy = qy * qy;
        const zz = qz * qz;
        const xy = qx * qy;
        const xz = qx * qz;
        const yz = qy * qz;
        const wx = qw * qx;
        const wy = qw * qy;
        const wz = qw * qz;
        __privateGet(result, _values)[0] = 1 - 2 * (yy + zz);
        __privateGet(result, _values)[1] = 2 * (xy + wz);
        __privateGet(result, _values)[2] = 2 * (xz - wy);
        __privateGet(result, _values)[3] = 0;
        __privateGet(result, _values)[4] = 2 * (xy - wz);
        __privateGet(result, _values)[5] = 1 - 2 * (zz + xx);
        __privateGet(result, _values)[6] = 2 * (yz + wx);
        __privateGet(result, _values)[7] = 0;
        __privateGet(result, _values)[8] = 2 * (xz + wy);
        __privateGet(result, _values)[9] = 2 * (yz - wx);
        __privateGet(result, _values)[10] = 1 - 2 * (yy + xx);
        __privateGet(result, _values)[11] = 0;
        __privateGet(result, _values)[12] = 0;
        __privateGet(result, _values)[13] = 0;
        __privateGet(result, _values)[14] = 0;
        __privateGet(result, _values)[15] = 1;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.createFromYawPitchRoll", read, fast])));
      /**
       * 创建绕 x 轴旋转的矩阵。
       * @param radians 绕 x 轴旋转的角度，以弧度计；可使用 `ToRadians` 将角度转换为弧度。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
       * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入该矩阵。
       */
      __publicField(_Matrix, "createRotationX", St().add([Number], function(radians) {
        const result = _Matrix.identity;
        const val1 = Math.cos(radians);
        const val2 = Math.sin(radians);
        __privateGet(result, _values)[5] = val1;
        __privateGet(result, _values)[6] = val2;
        __privateGet(result, _values)[9] = -val2;
        __privateGet(result, _values)[10] = val1;
        return result;
      }).add([Number, _Matrix], function(radians, result) {
        const val1 = Math.cos(radians);
        const val2 = Math.sin(radians);
        __privateGet(result, _values)[0] = 1;
        __privateGet(result, _values)[1] = 0;
        __privateGet(result, _values)[2] = 0;
        __privateGet(result, _values)[3] = 0;
        __privateGet(result, _values)[4] = 0;
        __privateGet(result, _values)[5] = val1;
        __privateGet(result, _values)[6] = val2;
        __privateGet(result, _values)[7] = 0;
        __privateGet(result, _values)[8] = 0;
        __privateGet(result, _values)[9] = -val2;
        __privateGet(result, _values)[10] = val1;
        __privateGet(result, _values)[11] = 0;
        __privateGet(result, _values)[12] = 0;
        __privateGet(result, _values)[13] = 0;
        __privateGet(result, _values)[14] = 0;
        __privateGet(result, _values)[15] = 1;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.createRotationX", read, fast])));
      /**
       * 创建绕 y 轴旋转的矩阵。
       * @param radians 绕 y 轴旋转的角度，以弧度计；可使用 `ToRadians` 将角度转换为弧度。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
       * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入该矩阵。
       */
      __publicField(_Matrix, "createRotationY", St().add([Number], function(radians) {
        const result = _Matrix.identity;
        const val1 = Math.cos(radians);
        const val2 = Math.sin(radians);
        __privateGet(result, _values)[0] = val1;
        __privateGet(result, _values)[2] = -val2;
        __privateGet(result, _values)[8] = val2;
        __privateGet(result, _values)[10] = val1;
        return result;
      }).add([Number, _Matrix], function(radians, result) {
        const val1 = Math.cos(radians);
        const val2 = Math.sin(radians);
        __privateGet(result, _values)[0] = val1;
        __privateGet(result, _values)[1] = 0;
        __privateGet(result, _values)[2] = -val2;
        __privateGet(result, _values)[3] = 0;
        __privateGet(result, _values)[4] = 0;
        __privateGet(result, _values)[5] = 1;
        __privateGet(result, _values)[6] = 0;
        __privateGet(result, _values)[7] = 0;
        __privateGet(result, _values)[8] = val2;
        __privateGet(result, _values)[9] = 0;
        __privateGet(result, _values)[10] = val1;
        __privateGet(result, _values)[11] = 0;
        __privateGet(result, _values)[12] = 0;
        __privateGet(result, _values)[13] = 0;
        __privateGet(result, _values)[14] = 0;
        __privateGet(result, _values)[15] = 1;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.createRotationY", read, fast])));
      /**
       * 创建绕 z 轴旋转的矩阵。
       * @param radians 绕 z 轴旋转的角度，以弧度计；可使用 `ToRadians` 将角度转换为弧度。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入旋转矩阵。
       * @returns 未提供 `result` 时返回新建的旋转矩阵；提供时写入该矩阵。
       */
      __publicField(_Matrix, "createRotationZ", St().add([Number], function(radians) {
        const result = _Matrix.identity;
        const val1 = Math.cos(radians);
        const val2 = Math.sin(radians);
        __privateGet(result, _values)[0] = val1;
        __privateGet(result, _values)[1] = val2;
        __privateGet(result, _values)[4] = -val2;
        __privateGet(result, _values)[5] = val1;
        return result;
      }).add([Number, _Matrix], function(radians, result) {
        const val1 = Math.cos(radians);
        const val2 = Math.sin(radians);
        __privateGet(result, _values)[0] = val1;
        __privateGet(result, _values)[1] = val2;
        __privateGet(result, _values)[2] = 0;
        __privateGet(result, _values)[3] = 0;
        __privateGet(result, _values)[4] = -val2;
        __privateGet(result, _values)[5] = val1;
        __privateGet(result, _values)[6] = 0;
        __privateGet(result, _values)[7] = 0;
        __privateGet(result, _values)[8] = 0;
        __privateGet(result, _values)[9] = 0;
        __privateGet(result, _values)[10] = 1;
        __privateGet(result, _values)[11] = 0;
        __privateGet(result, _values)[12] = 0;
        __privateGet(result, _values)[13] = 0;
        __privateGet(result, _values)[14] = 0;
        __privateGet(result, _values)[15] = 1;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.createRotationZ", read, fast])));
      /**
       * 将矩阵与标量或另一个矩阵逐元素相除。
       * @param matrix1 被除矩阵。
       * @param divider 标量除数，用于 `[Matrix, number]` 重载。
       * @param matrix2 矩阵除数，逐元素相除，用于 `[Matrix, Matrix]` 重载。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入相除结果。
       * @returns 未提供 `result` 时返回相除后的新矩阵。
       */
      __publicField(_Matrix, "divide", St().add([_Matrix, Number], function(matrix1, divider) {
        const num = 1 / divider;
        return new _Matrix(
          __privateGet(matrix1, _values)[0] * num,
          __privateGet(matrix1, _values)[1] * num,
          __privateGet(matrix1, _values)[2] * num,
          __privateGet(matrix1, _values)[3] * num,
          __privateGet(matrix1, _values)[4] * num,
          __privateGet(matrix1, _values)[5] * num,
          __privateGet(matrix1, _values)[6] * num,
          __privateGet(matrix1, _values)[7] * num,
          __privateGet(matrix1, _values)[8] * num,
          __privateGet(matrix1, _values)[9] * num,
          __privateGet(matrix1, _values)[10] * num,
          __privateGet(matrix1, _values)[11] * num,
          __privateGet(matrix1, _values)[12] * num,
          __privateGet(matrix1, _values)[13] * num,
          __privateGet(matrix1, _values)[14] * num,
          __privateGet(matrix1, _values)[15] * num
        );
      }).add([_Matrix, Number, _Matrix], function(matrix1, divider, result) {
        const num = 1 / divider;
        __privateGet(result, _values)[0] = __privateGet(matrix1, _values)[0] * num;
        __privateGet(result, _values)[1] = __privateGet(matrix1, _values)[1] * num;
        __privateGet(result, _values)[2] = __privateGet(matrix1, _values)[2] * num;
        __privateGet(result, _values)[3] = __privateGet(matrix1, _values)[3] * num;
        __privateGet(result, _values)[4] = __privateGet(matrix1, _values)[4] * num;
        __privateGet(result, _values)[5] = __privateGet(matrix1, _values)[5] * num;
        __privateGet(result, _values)[6] = __privateGet(matrix1, _values)[6] * num;
        __privateGet(result, _values)[7] = __privateGet(matrix1, _values)[7] * num;
        __privateGet(result, _values)[8] = __privateGet(matrix1, _values)[8] * num;
        __privateGet(result, _values)[9] = __privateGet(matrix1, _values)[9] * num;
        __privateGet(result, _values)[10] = __privateGet(matrix1, _values)[10] * num;
        __privateGet(result, _values)[11] = __privateGet(matrix1, _values)[11] * num;
        __privateGet(result, _values)[12] = __privateGet(matrix1, _values)[12] * num;
        __privateGet(result, _values)[13] = __privateGet(matrix1, _values)[13] * num;
        __privateGet(result, _values)[14] = __privateGet(matrix1, _values)[14] * num;
        __privateGet(result, _values)[15] = __privateGet(matrix1, _values)[15] * num;
      }).add([_Matrix, _Matrix], function(matrix1, matrix2) {
        return new _Matrix(
          __privateGet(matrix1, _values)[0] / __privateGet(matrix2, _values)[0],
          __privateGet(matrix1, _values)[1] / __privateGet(matrix2, _values)[1],
          __privateGet(matrix1, _values)[2] / __privateGet(matrix2, _values)[2],
          __privateGet(matrix1, _values)[3] / __privateGet(matrix2, _values)[3],
          __privateGet(matrix1, _values)[4] / __privateGet(matrix2, _values)[4],
          __privateGet(matrix1, _values)[5] / __privateGet(matrix2, _values)[5],
          __privateGet(matrix1, _values)[6] / __privateGet(matrix2, _values)[6],
          __privateGet(matrix1, _values)[7] / __privateGet(matrix2, _values)[7],
          __privateGet(matrix1, _values)[8] / __privateGet(matrix2, _values)[8],
          __privateGet(matrix1, _values)[9] / __privateGet(matrix2, _values)[9],
          __privateGet(matrix1, _values)[10] / __privateGet(matrix2, _values)[10],
          __privateGet(matrix1, _values)[11] / __privateGet(matrix2, _values)[11],
          __privateGet(matrix1, _values)[12] / __privateGet(matrix2, _values)[12],
          __privateGet(matrix1, _values)[13] / __privateGet(matrix2, _values)[13],
          __privateGet(matrix1, _values)[14] / __privateGet(matrix2, _values)[14],
          __privateGet(matrix1, _values)[15] / __privateGet(matrix2, _values)[15]
        );
      }).add([_Matrix, _Matrix, _Matrix], function(matrix1, matrix2, result) {
        __privateGet(result, _values)[0] = __privateGet(matrix1, _values)[0] / __privateGet(matrix2, _values)[0];
        __privateGet(result, _values)[1] = __privateGet(matrix1, _values)[1] / __privateGet(matrix2, _values)[1];
        __privateGet(result, _values)[2] = __privateGet(matrix1, _values)[2] / __privateGet(matrix2, _values)[2];
        __privateGet(result, _values)[3] = __privateGet(matrix1, _values)[3] / __privateGet(matrix2, _values)[3];
        __privateGet(result, _values)[4] = __privateGet(matrix1, _values)[4] / __privateGet(matrix2, _values)[4];
        __privateGet(result, _values)[5] = __privateGet(matrix1, _values)[5] / __privateGet(matrix2, _values)[5];
        __privateGet(result, _values)[6] = __privateGet(matrix1, _values)[6] / __privateGet(matrix2, _values)[6];
        __privateGet(result, _values)[7] = __privateGet(matrix1, _values)[7] / __privateGet(matrix2, _values)[7];
        __privateGet(result, _values)[8] = __privateGet(matrix1, _values)[8] / __privateGet(matrix2, _values)[8];
        __privateGet(result, _values)[9] = __privateGet(matrix1, _values)[9] / __privateGet(matrix2, _values)[9];
        __privateGet(result, _values)[10] = __privateGet(matrix1, _values)[10] / __privateGet(matrix2, _values)[10];
        __privateGet(result, _values)[11] = __privateGet(matrix1, _values)[11] / __privateGet(matrix2, _values)[11];
        __privateGet(result, _values)[12] = __privateGet(matrix1, _values)[12] / __privateGet(matrix2, _values)[12];
        __privateGet(result, _values)[13] = __privateGet(matrix1, _values)[13] / __privateGet(matrix2, _values)[13];
        __privateGet(result, _values)[14] = __privateGet(matrix1, _values)[14] / __privateGet(matrix2, _values)[14];
        __privateGet(result, _values)[15] = __privateGet(matrix1, _values)[15] / __privateGet(matrix2, _values)[15];
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.divide", read, fast])));
      /**
       * 计算矩阵的逆矩阵。
       * @param matrix 源矩阵。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入逆矩阵，可与 `matrix` 为同一实例。
       * @returns 未提供 `result` 时返回新建的逆矩阵。
       */
      __publicField(_Matrix, "invert", St().add([_Matrix], function(matrix) {
        const m11 = __privateGet(matrix, _values)[0], m12 = __privateGet(matrix, _values)[1], m13 = __privateGet(matrix, _values)[2], m14 = __privateGet(matrix, _values)[3];
        const m21 = __privateGet(matrix, _values)[4], m22 = __privateGet(matrix, _values)[5], m23 = __privateGet(matrix, _values)[6], m24 = __privateGet(matrix, _values)[7];
        const m31 = __privateGet(matrix, _values)[8], m32 = __privateGet(matrix, _values)[9], m33 = __privateGet(matrix, _values)[10], m34 = __privateGet(matrix, _values)[11];
        const m41 = __privateGet(matrix, _values)[12], m42 = __privateGet(matrix, _values)[13], m43 = __privateGet(matrix, _values)[14], m44 = __privateGet(matrix, _values)[15];
        const result = new _Matrix();
        const minor33_44 = m33 * m44 - m34 * m43;
        const minor32_44 = m32 * m44 - m34 * m42;
        const minor32_43 = m32 * m43 - m33 * m42;
        const minor31_44 = m31 * m44 - m34 * m41;
        const minor31_43 = m31 * m43 - m33 * m41;
        const minor31_42 = m31 * m42 - m32 * m41;
        const cofactor11 = m22 * minor33_44 - m23 * minor32_44 + m24 * minor32_43;
        const cofactor12 = -(m21 * minor33_44 - m23 * minor31_44 + m24 * minor31_43);
        const cofactor13 = m21 * minor32_44 - m22 * minor31_44 + m24 * minor31_42;
        const cofactor14 = -(m21 * minor32_43 - m22 * minor31_43 + m23 * minor31_42);
        const determinant = 1 / (m11 * cofactor11 + m12 * cofactor12 + m13 * cofactor13 + m14 * cofactor14);
        __privateGet(result, _values)[0] = cofactor11 * determinant;
        __privateGet(result, _values)[4] = cofactor12 * determinant;
        __privateGet(result, _values)[8] = cofactor13 * determinant;
        __privateGet(result, _values)[12] = cofactor14 * determinant;
        __privateGet(result, _values)[1] = -(m12 * minor33_44 - m13 * minor32_44 + m14 * minor32_43) * determinant;
        __privateGet(result, _values)[5] = (m11 * minor33_44 - m13 * minor31_44 + m14 * minor31_43) * determinant;
        __privateGet(result, _values)[9] = -(m11 * minor32_44 - m12 * minor31_44 + m14 * minor31_42) * determinant;
        __privateGet(result, _values)[13] = (m11 * minor32_43 - m12 * minor31_43 + m13 * minor31_42) * determinant;
        const minor23_44 = m23 * m44 - m24 * m43;
        const minor22_44 = m22 * m44 - m24 * m42;
        const minor22_43 = m22 * m43 - m23 * m42;
        const minor21_44 = m21 * m44 - m24 * m41;
        const minor21_43 = m21 * m43 - m23 * m41;
        const minor21_42 = m21 * m42 - m22 * m41;
        __privateGet(result, _values)[2] = (m12 * minor23_44 - m13 * minor22_44 + m14 * minor22_43) * determinant;
        __privateGet(result, _values)[6] = -(m11 * minor23_44 - m13 * minor21_44 + m14 * minor21_43) * determinant;
        __privateGet(result, _values)[10] = (m11 * minor22_44 - m12 * minor21_44 + m14 * minor21_42) * determinant;
        __privateGet(result, _values)[14] = -(m11 * minor22_43 - m12 * minor21_43 + m13 * minor21_42) * determinant;
        const minor23_34 = m23 * m34 - m24 * m33;
        const minor22_34 = m22 * m34 - m24 * m32;
        const minor22_33 = m22 * m33 - m23 * m32;
        const minor21_34 = m21 * m34 - m24 * m31;
        const minor21_33 = m21 * m33 - m23 * m31;
        const minor21_32 = m21 * m32 - m22 * m31;
        __privateGet(result, _values)[3] = -(m12 * minor23_34 - m13 * minor22_34 + m14 * minor22_33) * determinant;
        __privateGet(result, _values)[7] = (m11 * minor23_34 - m13 * minor21_34 + m14 * minor21_33) * determinant;
        __privateGet(result, _values)[11] = -(m11 * minor22_34 - m12 * minor21_34 + m14 * minor21_32) * determinant;
        __privateGet(result, _values)[15] = (m11 * minor22_33 - m12 * minor21_33 + m13 * minor21_32) * determinant;
        return result;
      }).add([_Matrix, _Matrix], function(matrix, result) {
        const m11 = __privateGet(matrix, _values)[0], m12 = __privateGet(matrix, _values)[1], m13 = __privateGet(matrix, _values)[2], m14 = __privateGet(matrix, _values)[3];
        const m21 = __privateGet(matrix, _values)[4], m22 = __privateGet(matrix, _values)[5], m23 = __privateGet(matrix, _values)[6], m24 = __privateGet(matrix, _values)[7];
        const m31 = __privateGet(matrix, _values)[8], m32 = __privateGet(matrix, _values)[9], m33 = __privateGet(matrix, _values)[10], m34 = __privateGet(matrix, _values)[11];
        const m41 = __privateGet(matrix, _values)[12], m42 = __privateGet(matrix, _values)[13], m43 = __privateGet(matrix, _values)[14], m44 = __privateGet(matrix, _values)[15];
        const minor33_44 = m33 * m44 - m34 * m43;
        const minor32_44 = m32 * m44 - m34 * m42;
        const minor32_43 = m32 * m43 - m33 * m42;
        const minor31_44 = m31 * m44 - m34 * m41;
        const minor31_43 = m31 * m43 - m33 * m41;
        const minor31_42 = m31 * m42 - m32 * m41;
        const cofactor11 = m22 * minor33_44 - m23 * minor32_44 + m24 * minor32_43;
        const cofactor12 = -(m21 * minor33_44 - m23 * minor31_44 + m24 * minor31_43);
        const cofactor13 = m21 * minor32_44 - m22 * minor31_44 + m24 * minor31_42;
        const cofactor14 = -(m21 * minor32_43 - m22 * minor31_43 + m23 * minor31_42);
        const determinant = 1 / (m11 * cofactor11 + m12 * cofactor12 + m13 * cofactor13 + m14 * cofactor14);
        __privateGet(result, _values)[0] = cofactor11 * determinant;
        __privateGet(result, _values)[4] = cofactor12 * determinant;
        __privateGet(result, _values)[8] = cofactor13 * determinant;
        __privateGet(result, _values)[12] = cofactor14 * determinant;
        __privateGet(result, _values)[1] = -(m12 * minor33_44 - m13 * minor32_44 + m14 * minor32_43) * determinant;
        __privateGet(result, _values)[5] = (m11 * minor33_44 - m13 * minor31_44 + m14 * minor31_43) * determinant;
        __privateGet(result, _values)[9] = -(m11 * minor32_44 - m12 * minor31_44 + m14 * minor31_42) * determinant;
        __privateGet(result, _values)[13] = (m11 * minor32_43 - m12 * minor31_43 + m13 * minor31_42) * determinant;
        const minor23_44 = m23 * m44 - m24 * m43;
        const minor22_44 = m22 * m44 - m24 * m42;
        const minor22_43 = m22 * m43 - m23 * m42;
        const minor21_44 = m21 * m44 - m24 * m41;
        const minor21_43 = m21 * m43 - m23 * m41;
        const minor21_42 = m21 * m42 - m22 * m41;
        __privateGet(result, _values)[2] = (m12 * minor23_44 - m13 * minor22_44 + m14 * minor22_43) * determinant;
        __privateGet(result, _values)[6] = -(m11 * minor23_44 - m13 * minor21_44 + m14 * minor21_43) * determinant;
        __privateGet(result, _values)[10] = (m11 * minor22_44 - m12 * minor21_44 + m14 * minor21_42) * determinant;
        __privateGet(result, _values)[14] = -(m11 * minor22_43 - m12 * minor21_43 + m13 * minor21_42) * determinant;
        const minor23_34 = m23 * m34 - m24 * m33;
        const minor22_34 = m22 * m34 - m24 * m32;
        const minor22_33 = m22 * m33 - m23 * m32;
        const minor21_34 = m21 * m34 - m24 * m31;
        const minor21_33 = m21 * m33 - m23 * m31;
        const minor21_32 = m21 * m32 - m22 * m31;
        __privateGet(result, _values)[3] = -(m12 * minor23_34 - m13 * minor22_34 + m14 * minor22_33) * determinant;
        __privateGet(result, _values)[7] = (m11 * minor23_34 - m13 * minor21_34 + m14 * minor21_33) * determinant;
        __privateGet(result, _values)[11] = -(m11 * minor22_34 - m12 * minor21_34 + m14 * minor21_32) * determinant;
        __privateGet(result, _values)[15] = (m11 * minor22_33 - m12 * minor21_33 + m13 * minor21_32) * determinant;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.invert", read, fast])));
      /**
       * 在两个矩阵的对应值之间执行线性插值。
       * @param matrix1 起始矩阵。
       * @param matrix2 目标矩阵。
       * @param amount 插值系数，0 对应 `matrix1`，1 对应 `matrix2`。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入插值结果。
       * @returns 未提供 `result` 时返回新建的插值结果矩阵。
       */
      __publicField(_Matrix, "lerp", St().add([_Matrix, _Matrix, Number], function(matrix1, matrix2, amount) {
        return new _Matrix(
          __privateGet(matrix1, _values)[0] + (__privateGet(matrix2, _values)[0] - __privateGet(matrix1, _values)[0]) * amount,
          __privateGet(matrix1, _values)[1] + (__privateGet(matrix2, _values)[1] - __privateGet(matrix1, _values)[1]) * amount,
          __privateGet(matrix1, _values)[2] + (__privateGet(matrix2, _values)[2] - __privateGet(matrix1, _values)[2]) * amount,
          __privateGet(matrix1, _values)[3] + (__privateGet(matrix2, _values)[3] - __privateGet(matrix1, _values)[3]) * amount,
          __privateGet(matrix1, _values)[4] + (__privateGet(matrix2, _values)[4] - __privateGet(matrix1, _values)[4]) * amount,
          __privateGet(matrix1, _values)[5] + (__privateGet(matrix2, _values)[5] - __privateGet(matrix1, _values)[5]) * amount,
          __privateGet(matrix1, _values)[6] + (__privateGet(matrix2, _values)[6] - __privateGet(matrix1, _values)[6]) * amount,
          __privateGet(matrix1, _values)[7] + (__privateGet(matrix2, _values)[7] - __privateGet(matrix1, _values)[7]) * amount,
          __privateGet(matrix1, _values)[8] + (__privateGet(matrix2, _values)[8] - __privateGet(matrix1, _values)[8]) * amount,
          __privateGet(matrix1, _values)[9] + (__privateGet(matrix2, _values)[9] - __privateGet(matrix1, _values)[9]) * amount,
          __privateGet(matrix1, _values)[10] + (__privateGet(matrix2, _values)[10] - __privateGet(matrix1, _values)[10]) * amount,
          __privateGet(matrix1, _values)[11] + (__privateGet(matrix2, _values)[11] - __privateGet(matrix1, _values)[11]) * amount,
          __privateGet(matrix1, _values)[12] + (__privateGet(matrix2, _values)[12] - __privateGet(matrix1, _values)[12]) * amount,
          __privateGet(matrix1, _values)[13] + (__privateGet(matrix2, _values)[13] - __privateGet(matrix1, _values)[13]) * amount,
          __privateGet(matrix1, _values)[14] + (__privateGet(matrix2, _values)[14] - __privateGet(matrix1, _values)[14]) * amount,
          __privateGet(matrix1, _values)[15] + (__privateGet(matrix2, _values)[15] - __privateGet(matrix1, _values)[15]) * amount
        );
      }).add([_Matrix, _Matrix, Number, _Matrix], function(matrix1, matrix2, amount, result) {
        __privateGet(result, _values)[0] = __privateGet(matrix1, _values)[0] + (__privateGet(matrix2, _values)[0] - __privateGet(matrix1, _values)[0]) * amount;
        __privateGet(result, _values)[1] = __privateGet(matrix1, _values)[1] + (__privateGet(matrix2, _values)[1] - __privateGet(matrix1, _values)[1]) * amount;
        __privateGet(result, _values)[2] = __privateGet(matrix1, _values)[2] + (__privateGet(matrix2, _values)[2] - __privateGet(matrix1, _values)[2]) * amount;
        __privateGet(result, _values)[3] = __privateGet(matrix1, _values)[3] + (__privateGet(matrix2, _values)[3] - __privateGet(matrix1, _values)[3]) * amount;
        __privateGet(result, _values)[4] = __privateGet(matrix1, _values)[4] + (__privateGet(matrix2, _values)[4] - __privateGet(matrix1, _values)[4]) * amount;
        __privateGet(result, _values)[5] = __privateGet(matrix1, _values)[5] + (__privateGet(matrix2, _values)[5] - __privateGet(matrix1, _values)[5]) * amount;
        __privateGet(result, _values)[6] = __privateGet(matrix1, _values)[6] + (__privateGet(matrix2, _values)[6] - __privateGet(matrix1, _values)[6]) * amount;
        __privateGet(result, _values)[7] = __privateGet(matrix1, _values)[7] + (__privateGet(matrix2, _values)[7] - __privateGet(matrix1, _values)[7]) * amount;
        __privateGet(result, _values)[8] = __privateGet(matrix1, _values)[8] + (__privateGet(matrix2, _values)[8] - __privateGet(matrix1, _values)[8]) * amount;
        __privateGet(result, _values)[9] = __privateGet(matrix1, _values)[9] + (__privateGet(matrix2, _values)[9] - __privateGet(matrix1, _values)[9]) * amount;
        __privateGet(result, _values)[10] = __privateGet(matrix1, _values)[10] + (__privateGet(matrix2, _values)[10] - __privateGet(matrix1, _values)[10]) * amount;
        __privateGet(result, _values)[11] = __privateGet(matrix1, _values)[11] + (__privateGet(matrix2, _values)[11] - __privateGet(matrix1, _values)[11]) * amount;
        __privateGet(result, _values)[12] = __privateGet(matrix1, _values)[12] + (__privateGet(matrix2, _values)[12] - __privateGet(matrix1, _values)[12]) * amount;
        __privateGet(result, _values)[13] = __privateGet(matrix1, _values)[13] + (__privateGet(matrix2, _values)[13] - __privateGet(matrix1, _values)[13]) * amount;
        __privateGet(result, _values)[14] = __privateGet(matrix1, _values)[14] + (__privateGet(matrix2, _values)[14] - __privateGet(matrix1, _values)[14]) * amount;
        __privateGet(result, _values)[15] = __privateGet(matrix1, _values)[15] + (__privateGet(matrix2, _values)[15] - __privateGet(matrix1, _values)[15]) * amount;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.lerp", read, fast])));
      /**
       * 将矩阵与标量或另一个矩阵相乘。
       * @param matrix1 被乘矩阵。
       * @param scaleFactor 标量缩放因子，用于 `[Matrix, number]` 重载。
       * @param matrix2 右乘矩阵，用于 `[Matrix, Matrix]` 重载。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入相乘结果。
       * @returns 未提供 `result` 时返回缩放或矩阵相乘后的新矩阵。
       */
      __publicField(_Matrix, "multiply", St().add([_Matrix, Number], function(matrix1, scaleFactor) {
        return new _Matrix(
          __privateGet(matrix1, _values)[0] * scaleFactor,
          __privateGet(matrix1, _values)[1] * scaleFactor,
          __privateGet(matrix1, _values)[2] * scaleFactor,
          __privateGet(matrix1, _values)[3] * scaleFactor,
          __privateGet(matrix1, _values)[4] * scaleFactor,
          __privateGet(matrix1, _values)[5] * scaleFactor,
          __privateGet(matrix1, _values)[6] * scaleFactor,
          __privateGet(matrix1, _values)[7] * scaleFactor,
          __privateGet(matrix1, _values)[8] * scaleFactor,
          __privateGet(matrix1, _values)[9] * scaleFactor,
          __privateGet(matrix1, _values)[10] * scaleFactor,
          __privateGet(matrix1, _values)[11] * scaleFactor,
          __privateGet(matrix1, _values)[12] * scaleFactor,
          __privateGet(matrix1, _values)[13] * scaleFactor,
          __privateGet(matrix1, _values)[14] * scaleFactor,
          __privateGet(matrix1, _values)[15] * scaleFactor
        );
      }).add([_Matrix, _Matrix], function(matrix1, matrix2) {
        var _a7;
        const matrix = new _Matrix();
        __privateMethod(_a7 = _Matrix, _Matrix_static, multiplyMatrices_fn).call(_a7, matrix1, matrix2, matrix);
        return matrix;
      }).add([_Matrix, Number, _Matrix], function(matrix1, scaleFactor, result) {
        __privateGet(result, _values)[0] = __privateGet(matrix1, _values)[0] * scaleFactor;
        __privateGet(result, _values)[1] = __privateGet(matrix1, _values)[1] * scaleFactor;
        __privateGet(result, _values)[2] = __privateGet(matrix1, _values)[2] * scaleFactor;
        __privateGet(result, _values)[3] = __privateGet(matrix1, _values)[3] * scaleFactor;
        __privateGet(result, _values)[4] = __privateGet(matrix1, _values)[4] * scaleFactor;
        __privateGet(result, _values)[5] = __privateGet(matrix1, _values)[5] * scaleFactor;
        __privateGet(result, _values)[6] = __privateGet(matrix1, _values)[6] * scaleFactor;
        __privateGet(result, _values)[7] = __privateGet(matrix1, _values)[7] * scaleFactor;
        __privateGet(result, _values)[8] = __privateGet(matrix1, _values)[8] * scaleFactor;
        __privateGet(result, _values)[9] = __privateGet(matrix1, _values)[9] * scaleFactor;
        __privateGet(result, _values)[10] = __privateGet(matrix1, _values)[10] * scaleFactor;
        __privateGet(result, _values)[11] = __privateGet(matrix1, _values)[11] * scaleFactor;
        __privateGet(result, _values)[12] = __privateGet(matrix1, _values)[12] * scaleFactor;
        __privateGet(result, _values)[13] = __privateGet(matrix1, _values)[13] * scaleFactor;
        __privateGet(result, _values)[14] = __privateGet(matrix1, _values)[14] * scaleFactor;
        __privateGet(result, _values)[15] = __privateGet(matrix1, _values)[15] * scaleFactor;
      }).add([_Matrix, _Matrix, _Matrix], function(matrix1, matrix2, result) {
        var _a7;
        __privateMethod(_a7 = _Matrix, _Matrix_static, multiplyMatrices_fn).call(_a7, matrix1, matrix2, result);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.multiply", read, fast])));
      /**
       * 将矩阵的每个元素取反。
       * @param matrix 源矩阵。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入取反结果。
       * @returns 未提供 `result` 时返回新建的取反矩阵。
       */
      __publicField(_Matrix, "negate", St().add([_Matrix], function(matrix) {
        return new _Matrix(
          -__privateGet(matrix, _values)[0],
          -__privateGet(matrix, _values)[1],
          -__privateGet(matrix, _values)[2],
          -__privateGet(matrix, _values)[3],
          -__privateGet(matrix, _values)[4],
          -__privateGet(matrix, _values)[5],
          -__privateGet(matrix, _values)[6],
          -__privateGet(matrix, _values)[7],
          -__privateGet(matrix, _values)[8],
          -__privateGet(matrix, _values)[9],
          -__privateGet(matrix, _values)[10],
          -__privateGet(matrix, _values)[11],
          -__privateGet(matrix, _values)[12],
          -__privateGet(matrix, _values)[13],
          -__privateGet(matrix, _values)[14],
          -__privateGet(matrix, _values)[15]
        );
      }).add([_Matrix, _Matrix], function(matrix, result) {
        __privateGet(result, _values)[0] = -__privateGet(matrix, _values)[0];
        __privateGet(result, _values)[1] = -__privateGet(matrix, _values)[1];
        __privateGet(result, _values)[2] = -__privateGet(matrix, _values)[2];
        __privateGet(result, _values)[3] = -__privateGet(matrix, _values)[3];
        __privateGet(result, _values)[4] = -__privateGet(matrix, _values)[4];
        __privateGet(result, _values)[5] = -__privateGet(matrix, _values)[5];
        __privateGet(result, _values)[6] = -__privateGet(matrix, _values)[6];
        __privateGet(result, _values)[7] = -__privateGet(matrix, _values)[7];
        __privateGet(result, _values)[8] = -__privateGet(matrix, _values)[8];
        __privateGet(result, _values)[9] = -__privateGet(matrix, _values)[9];
        __privateGet(result, _values)[10] = -__privateGet(matrix, _values)[10];
        __privateGet(result, _values)[11] = -__privateGet(matrix, _values)[11];
        __privateGet(result, _values)[12] = -__privateGet(matrix, _values)[12];
        __privateGet(result, _values)[13] = -__privateGet(matrix, _values)[13];
        __privateGet(result, _values)[14] = -__privateGet(matrix, _values)[14];
        __privateGet(result, _values)[15] = -__privateGet(matrix, _values)[15];
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.negate", read, fast])));
      /**
       * 将两个矩阵逐元素相减。
       * @param matrix1 被减矩阵。
       * @param matrix2 减数矩阵。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入差值。
       * @returns 未提供 `result` 时返回新建的差值矩阵。
       */
      __publicField(_Matrix, "subtract", St().add([_Matrix, _Matrix], function(matrix1, matrix2) {
        return new _Matrix(
          __privateGet(matrix1, _values)[0] - __privateGet(matrix2, _values)[0],
          __privateGet(matrix1, _values)[1] - __privateGet(matrix2, _values)[1],
          __privateGet(matrix1, _values)[2] - __privateGet(matrix2, _values)[2],
          __privateGet(matrix1, _values)[3] - __privateGet(matrix2, _values)[3],
          __privateGet(matrix1, _values)[4] - __privateGet(matrix2, _values)[4],
          __privateGet(matrix1, _values)[5] - __privateGet(matrix2, _values)[5],
          __privateGet(matrix1, _values)[6] - __privateGet(matrix2, _values)[6],
          __privateGet(matrix1, _values)[7] - __privateGet(matrix2, _values)[7],
          __privateGet(matrix1, _values)[8] - __privateGet(matrix2, _values)[8],
          __privateGet(matrix1, _values)[9] - __privateGet(matrix2, _values)[9],
          __privateGet(matrix1, _values)[10] - __privateGet(matrix2, _values)[10],
          __privateGet(matrix1, _values)[11] - __privateGet(matrix2, _values)[11],
          __privateGet(matrix1, _values)[12] - __privateGet(matrix2, _values)[12],
          __privateGet(matrix1, _values)[13] - __privateGet(matrix2, _values)[13],
          __privateGet(matrix1, _values)[14] - __privateGet(matrix2, _values)[14],
          __privateGet(matrix1, _values)[15] - __privateGet(matrix2, _values)[15]
        );
      }).add([_Matrix, _Matrix, _Matrix], function(matrix1, matrix2, result) {
        __privateGet(result, _values)[0] = __privateGet(matrix1, _values)[0] - __privateGet(matrix2, _values)[0];
        __privateGet(result, _values)[1] = __privateGet(matrix1, _values)[1] - __privateGet(matrix2, _values)[1];
        __privateGet(result, _values)[2] = __privateGet(matrix1, _values)[2] - __privateGet(matrix2, _values)[2];
        __privateGet(result, _values)[3] = __privateGet(matrix1, _values)[3] - __privateGet(matrix2, _values)[3];
        __privateGet(result, _values)[4] = __privateGet(matrix1, _values)[4] - __privateGet(matrix2, _values)[4];
        __privateGet(result, _values)[5] = __privateGet(matrix1, _values)[5] - __privateGet(matrix2, _values)[5];
        __privateGet(result, _values)[6] = __privateGet(matrix1, _values)[6] - __privateGet(matrix2, _values)[6];
        __privateGet(result, _values)[7] = __privateGet(matrix1, _values)[7] - __privateGet(matrix2, _values)[7];
        __privateGet(result, _values)[8] = __privateGet(matrix1, _values)[8] - __privateGet(matrix2, _values)[8];
        __privateGet(result, _values)[9] = __privateGet(matrix1, _values)[9] - __privateGet(matrix2, _values)[9];
        __privateGet(result, _values)[10] = __privateGet(matrix1, _values)[10] - __privateGet(matrix2, _values)[10];
        __privateGet(result, _values)[11] = __privateGet(matrix1, _values)[11] - __privateGet(matrix2, _values)[11];
        __privateGet(result, _values)[12] = __privateGet(matrix1, _values)[12] - __privateGet(matrix2, _values)[12];
        __privateGet(result, _values)[13] = __privateGet(matrix1, _values)[13] - __privateGet(matrix2, _values)[13];
        __privateGet(result, _values)[14] = __privateGet(matrix1, _values)[14] - __privateGet(matrix2, _values)[14];
        __privateGet(result, _values)[15] = __privateGet(matrix1, _values)[15] - __privateGet(matrix2, _values)[15];
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.subtract", read, fast])));
      /**
       * 转置矩阵的行和列。
       * @param matrix 源矩阵。
       * @param result [OutAttribute] 可选的结果矩阵；提供时原地写入转置结果，可与 `matrix` 为同一实例。
       * @returns 未提供 `result` 时返回新建的转置矩阵。
       */
      __publicField(_Matrix, "transpose", St().add([_Matrix], function(matrix) {
        return new _Matrix(
          __privateGet(matrix, _values)[0],
          __privateGet(matrix, _values)[4],
          __privateGet(matrix, _values)[8],
          __privateGet(matrix, _values)[12],
          __privateGet(matrix, _values)[1],
          __privateGet(matrix, _values)[5],
          __privateGet(matrix, _values)[9],
          __privateGet(matrix, _values)[13],
          __privateGet(matrix, _values)[2],
          __privateGet(matrix, _values)[6],
          __privateGet(matrix, _values)[10],
          __privateGet(matrix, _values)[14],
          __privateGet(matrix, _values)[3],
          __privateGet(matrix, _values)[7],
          __privateGet(matrix, _values)[11],
          __privateGet(matrix, _values)[15]
        );
      }).add([_Matrix, _Matrix], function(matrix, result) {
        const src = __privateGet(matrix, _values), out = __privateGet(result, _values);
        const m12 = src[1], m13 = src[2], m14 = src[3];
        const m23 = src[6], m24 = src[7], m34 = src[11];
        out[0] = src[0];
        out[1] = src[4];
        out[2] = src[8];
        out[3] = src[12];
        out[4] = m12;
        out[5] = src[5];
        out[6] = src[9];
        out[7] = src[13];
        out[8] = m13;
        out[9] = m23;
        out[10] = src[10];
        out[11] = src[14];
        out[12] = m14;
        out[13] = m24;
        out[14] = m34;
        out[15] = src[15];
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["22:Matrix.transpose", read, fast])));
      Matrix = _Matrix;
      matrix_default = Matrix;
    }
  });

  // src/vector2.ts
  var CONSTRUCTOR_SYMBOL10, _y_dec4, _x_dec4, _x4, _init10, _y4, _Vector2_static, write_fn4, resolve_fn2, _Vector2, Vector2, vector2_default;
  var init_vector2 = __esm({
    "src/vector2.ts"() {
      "use strict";
      init_jyostudio_overload_bindings();
      init_list();
      init_compute_context();
      init_buffers();
      init_list2();
      init_dist();
      init_decorator();
      init_math_helper();
      init_matrix();
      init_quaternion();
      CONSTRUCTOR_SYMBOL10 = /* @__PURE__ */ Symbol("constructor");
      _Vector2 = class _Vector2 {
        /**
         * 按实参数量与类型分派构造器重载：无参数时为零向量，单参数时同时设置两个分量，双参数时分别设置 x 与 y。
         * @param params 按重载签名接收的实参列表。
         */
        constructor(...params) {
          __runInitializers(_init10, 5, this);
          /**
           * 矢量的 x 值。
           */
          __privateAdd(this, _x4, 0);
          /**
           * 矢量的 y 值。
           */
          __privateAdd(this, _y4, 0);
          if (params.length === 2 && typeof params[0] === "number" && typeof params[1] === "number") {
            __privateSet(this, _x4, params[0]);
            __privateSet(this, _y4, params[1]);
            return;
          }
          _Vector2[CONSTRUCTOR_SYMBOL10].apply(this, params);
        }
        /**
         * 同步变换连续数组或带步长的缓冲区，允许原地写入。
         * @param source 源向量缓冲区或连续数值数组。
         * @param matrix 变换矩阵。
         * @param destination 目标缓冲区或数组，必须与 source 等长且同精度；结果写入其中。
         * @returns 写入结果后的 destination（与传入对象为同一引用）。
         */
        static transformBatch(source2, matrix, destination) {
          transformBatch(2, source2, matrix, destination, false);
          return destination;
        }
        /**
         * 可在 WebGPU 上执行的异步版本。完成前不要改写输入或输出。
         * @param source 源向量缓冲区或连续数值数组。
         * @param matrix 变换矩阵。
         * @param destination 目标缓冲区或数组，必须与 source 等长且同精度；结果写入其中。
         * @returns 解析为写入结果后的 destination（与传入对象为同一引用）。
         */
        static async transformBatchAsync(source2, matrix, destination) {
          await transformBatch(2, source2, matrix, destination, true);
          return destination;
        }
        /**
         * 返回两个组件均设置为一的 Vector2。
         * @returns 两个分量均为 1 的新 Vector2 实例。
         */
        static get one() {
          return new _Vector2(1, 1);
        }
        /**
         * 返回 x 轴的单位矢量。
         * @returns 分量为 (1, 0) 的新 Vector2 实例。
         */
        static get unitX() {
          return new _Vector2(1, 0);
        }
        /**
         * 返回 y 轴的单位矢量。
         * @returns 分量为 (0, 1) 的新 Vector2 实例。
         */
        static get unitY() {
          return new _Vector2(0, 1);
        }
        /**
         * 返回所有组件均设置为零的 Vector2。
         * @returns 两个分量均为 0 的新 Vector2 实例。
         */
        static get zero() {
          return new _Vector2(0, 0);
        }
        /**
         * 获取矢量的 x 值。
         * @returns 当前的 x 分量。
         */
        get x() {
          return __privateGet(this, _x4);
        }
        set x(value) {
          __privateSet(this, _x4, value);
        }
        /**
         * 获取矢量的 y 值。
         * @returns 当前的 y 分量。
         */
        get y() {
          return __privateGet(this, _y4);
        }
        set y(value) {
          __privateSet(this, _y4, value);
        }
        /**
         * 结构化构造函数，用于创建默认的零向量。
         * @returns Vector2 实例。
         */
        static ["##STRUCT_CONSTRUCTOR##"]() {
          return _Vector2.zero;
        }
        /**
         * 延迟编译并分派构造器重载，兼容无参、单标量与双分量三种调用方式。
         * @param params 按重载签名接收的实参列表。
         */
        static [(_x_dec4 = [Nn(Number)], _y_dec4 = [Nn(Number)], CONSTRUCTOR_SYMBOL10)](...params) {
          _Vector2[CONSTRUCTOR_SYMBOL10] = St().add([], function() {
          }).add([Number], function(value) {
            __privateSet(this, _x4, value);
            __privateSet(this, _y4, value);
          }).add([Number, Number], function(x2, y) {
            __privateSet(this, _x4, x2);
            __privateSet(this, _y4, y);
          }).compile();
          return _Vector2[CONSTRUCTOR_SYMBOL10].apply(this, params);
        }
        /**
         * 依次产出 x 与 y 分量，便于使用 `for...of` 或展开运算符遍历向量。
         * @returns 按 x、y 顺序产出分量值的迭代器。
         */
        *[Symbol.iterator]() {
          yield __privateGet(this, _x4);
          yield __privateGet(this, _y4);
        }
        /**
         * 获取由当前 x、y 分量组成的独立副本；修改返回的向量不会影响当前实例。
         * @returns 分量为当前 (x, y) 的新 Vector2 实例。
         */
        get xy() {
          return new _Vector2(__privateGet(this, _x4), __privateGet(this, _y4));
        }
        /**
         * 从给定向量复制 x、y 分量到当前实例。
         * @param value 提供新 x、y 分量的向量（不会被修改）。
         */
        set xy(value) {
          __privateSet(this, _x4, value.x);
          __privateSet(this, _y4, value.y);
        }
        /**
         * 从数组的元素偏移处读取一对数值，支持复用结果向量。
         * @param array 源数组（类数组对象，按连续两个元素读取 x、y）。
         * @param offset 读取起始元素偏移量，默认 0；必须是非负安全整数且 `offset + 2` 不越界。
         * @param result 可选的输出向量；传入时原地写入并返回该实例。
         * @returns 读取到的向量；未传入 result 时为新建实例。
         */
        static fromArray(array, offset = 0, result) {
          var _a7;
          if (!Number.isSafeInteger(offset) || offset < 0 || offset + 2 > array.length) throw new RangeError("\u65E0\u6548\u7684\u6570\u7EC4\u504F\u79FB\u91CF\u3002");
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, array[offset], array[offset + 1]);
        }
        /**
         * 按记录索引读取向量缓冲区（含 SoA、带步长视图）或连续浮点数组。
         * @param buffer 源缓冲区：Vector2Buffer（按记录索引读取）或连续数值数组（按 `index * 2` 偏移读取）。
         * @param index 记录索引（Vector2Buffer）或向量索引（连续数组），默认 0；连续数组要求为安全整数。
         * @param result 可选的输出向量；传入时原地写入并返回该实例。
         * @returns 读取到的向量；未传入 result 时为新建实例。
         */
        static fromBuffer(buffer, index = 0, result) {
          var _a7;
          if (buffer instanceof Vector2Buffer) {
            return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, buffer.get(index, 0), buffer.get(index, 1));
          }
          if (!Number.isSafeInteger(index)) throw new RangeError("\u65E0\u6548\u7684\u7F13\u51B2\u533A\u7D22\u5F15\u3002");
          return _Vector2.fromArray(buffer, index * 2, result);
        }
        /**
         * 按 x、y 分量顺序导出，可从指定元素偏移写入已有数组；未提供数组时新建普通数组。
         * @param array 目标数组，默认创建新的空数组。
         * @param offset 写入起始元素偏移量，默认 0；必须是非负安全整数且不越过数组长度上限。
         * @returns 写入后的数组；使用默认参数时为新建的普通数字数组。
         */
        toArray(array = [], offset = 0) {
          if (!Number.isSafeInteger(offset) || offset < 0 || offset + 2 > (Array.isArray(array) ? 4294967295 : array.length)) {
            throw new RangeError("\u65E0\u6548\u7684\u6570\u7EC4\u504F\u79FB\u91CF\u3002");
          }
          array[offset] = __privateGet(this, _x4);
          array[offset + 1] = __privateGet(this, _y4);
          return array;
        }
        /**
         * 导出到单精度浮点数组，分量按 IEEE 754 单精度存储。
         * @param array 目标 Float32Array，默认新建长度为 2 的数组。
         * @param offset 写入起始元素偏移量，默认 0。
         * @returns 写入 x、y 分量后的 Float32Array（与传入的 array 为同一引用）。
         */
        toFloat32Array(array = new Float32Array(2), offset = 0) {
          return this.toArray(array, offset);
        }
        /**
         * 导出到双精度浮点数组。
         * @param array 目标 Float64Array，默认新建长度为 2 的数组。
         * @param offset 写入起始元素偏移量，默认 0。
         * @returns 写入 x、y 分量后的 Float64Array（与传入的 array 为同一引用）。
         */
        toFloat64Array(array = new Float64Array(2), offset = 0) {
          return this.toArray(array, offset);
        }
        /**
         * 逐分量取绝对值。
         * @param value 源向量（不会被修改）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 各分量取绝对值后的结果向量。
         */
        static abs(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, Math.abs(__privateGet(value, _x4)), Math.abs(__privateGet(value, _y4)));
        }
        /**
         * 逐分量向下取整。
         * @param value 源向量（不会被修改）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 各分量向下取整后的结果向量。
         */
        static floor(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, Math.floor(__privateGet(value, _x4)), Math.floor(__privateGet(value, _y4)));
        }
        /**
         * 逐分量向上取整。
         * @param value 源向量（不会被修改）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 各分量向上取整后的结果向量。
         */
        static ceil(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, Math.ceil(__privateGet(value, _x4)), Math.ceil(__privateGet(value, _y4)));
        }
        /**
         * 逐分量四舍五入（半值向正无穷取整，与 `Math.round` 一致）。
         * @param value 源向量（不会被修改）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 各分量四舍五入后的结果向量。
         */
        static round(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, Math.round(__privateGet(value, _x4)), Math.round(__privateGet(value, _y4)));
        }
        /**
         * 逐分量截去小数部分，向零取整。
         * @param value 源向量（不会被修改）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 各分量截断后的结果向量。
         */
        static trunc(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, Math.trunc(__privateGet(value, _x4)), Math.trunc(__privateGet(value, _y4)));
        }
        /**
         * 逐分量取符号，返回 -1、0、1 或 NaN。
         * @param value 源向量（不会被修改）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 各分量符号值组成的结果向量。
         */
        static sign(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, Math.sign(__privateGet(value, _x4)), Math.sign(__privateGet(value, _y4)));
        }
        /**
         * 逐分量取平方根；负分量得到 NaN。
         * @param value 源向量（不会被修改）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 各分量平方根组成的结果向量。
         */
        static sqrt(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, Math.sqrt(__privateGet(value, _x4)), Math.sqrt(__privateGet(value, _y4)));
        }
        /**
         * 逐分量计算自然指数。
         * @param value 源向量（不会被修改）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 各分量以 e 为底的指数组成的结果向量。
         */
        static exp(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, Math.exp(__privateGet(value, _x4)), Math.exp(__privateGet(value, _y4)));
        }
        /**
         * 逐分量求倒数，保留 IEEE 754 零除行为。
         * @param value 源向量（不会被修改）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 各分量倒数组成的结果向量。
         */
        static reciprocal(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, 1 / __privateGet(value, _x4), 1 / __privateGet(value, _y4));
        }
        /**
         * 逐分量求幂，支持标量指数或每个分量各自的指数。
         * @param value 源向量（不会被修改）。
         * @param exponent 标量指数，或提供各分量指数的 Vector2。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 各分量幂运算结果组成的向量。
         */
        static pow(value, exponent, result) {
          var _a7, _b;
          return typeof exponent === "number" ? __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, __privateGet(value, _x4) ** exponent, __privateGet(value, _y4) ** exponent) : __privateMethod(_b = _Vector2, _Vector2_static, write_fn4).call(_b, result, __privateGet(value, _x4) ** __privateGet(exponent, _x4), __privateGet(value, _y4) ** __privateGet(exponent, _y4));
        }
        /**
         * 返回两个分量中的最小值。
         * @param value 源向量。
         * @returns x 与 y 中较小的分量。
         */
        static minComponent(value) {
          return Math.min(__privateGet(value, _x4), __privateGet(value, _y4));
        }
        /**
         * 返回两个分量中的最大值。
         * @param value 源向量。
         * @returns x 与 y 中较大的分量。
         */
        static maxComponent(value) {
          return Math.max(__privateGet(value, _x4), __privateGet(value, _y4));
        }
        /**
         * 返回所有分量之和。
         * @param value 源向量。
         * @returns x 与 y 分量相加的结果。
         */
        static sum(value) {
          return __privateGet(value, _x4) + __privateGet(value, _y4);
        }
        /**
         * 判断两向量各分量的绝对误差是否均在容差内。
         * @param a 第一个向量。
         * @param b 第二个向量。
         * @param epsilon 每个分量允许的绝对误差上限，默认 `1e-6`。
         * @returns 两个分量的绝对差均不超过 epsilon 时返回真，否则返回假。
         */
        static approximately(a, b, epsilon = 1e-6) {
          return Math.abs(__privateGet(a, _x4) - __privateGet(b, _x4)) <= epsilon && Math.abs(__privateGet(a, _y4) - __privateGet(b, _y4)) <= epsilon;
        }
        /**
         * 判断所有分量是否均为有限数。
         * @param value 待检查的向量。
         * @returns x 与 y 均为有限数（非 NaN、非 ±Infinity）时返回真。
         */
        static isFinite(value) {
          return Number.isFinite(__privateGet(value, _x4)) && Number.isFinite(__privateGet(value, _y4));
        }
        /**
         * 判断是否存在 NaN 分量。
         * @param value 待检查的向量。
         * @returns x 或 y 任一分量为 NaN 时返回真。
         */
        static isNaN(value) {
          return Number.isNaN(__privateGet(value, _x4)) || Number.isNaN(__privateGet(value, _y4));
        }
        /**
         * 判断向量长度是否不超过给定容差，默认精确判断零向量。
         * @param value 待检查的向量。
         * @param epsilon 长度容差，默认 0（仅零向量返回真）。
         * @returns 向量长度小于或等于 epsilon 时返回真。
         */
        static isZero(value, epsilon = 0) {
          return Math.hypot(__privateGet(value, _x4), __privateGet(value, _y4)) <= epsilon;
        }
        /**
         * 尝试单位化向量；输入非有限、为零向量或长度不超过容差时返回假，并保持 result 不变。
         * @param value 待单位化的源向量（不会被修改，可与 result 为同一实例）。
         * @param result 用于写入单位向量的输出向量；失败时保持原值不变。
         * @param epsilon 长度容差，默认 0；长度不超过该值时视为退化向量。
         * @returns 成功单位化并写入 result 时返回真，否则返回假。
         */
        static tryNormalize(value, result, epsilon = 0) {
          var _a7;
          const scale = Math.max(Math.abs(__privateGet(value, _x4)), Math.abs(__privateGet(value, _y4)));
          if (!Number.isFinite(scale) || scale === 0) return false;
          const x2 = __privateGet(value, _x4) / scale, y = __privateGet(value, _y4) / scale;
          const length = Math.hypot(x2, y);
          if (!(length > epsilon / scale)) return false;
          __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, x2 / length, y / length);
          return true;
        }
        /**
         * 安全单位化向量；输入退化时复制 fallback，未指定 fallback 时写入零向量。
         * @param value 待单位化的源向量（不会被修改）。
         * @param fallback 退化时用于复制的回退向量；省略时结果为 (0, 0)。
         * @param result 输出向量，默认新建零向量；成功或回退的结果均写入并返回该实例。
         * @param epsilon 长度容差，默认 0；长度不超过该值时视为退化向量。
         * @returns 写入结果后的输出向量（result）。
         */
        static normalizeSafe(value, fallback, result = _Vector2.zero, epsilon = 0) {
          var _a7, _b;
          if (_Vector2.tryNormalize(value, result, epsilon)) return result;
          return fallback ? __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, __privateGet(fallback, _x4), __privateGet(fallback, _y4)) : __privateMethod(_b = _Vector2, _Vector2_static, write_fn4).call(_b, result, 0, 0);
        }
        /**
         * 计算两个方向之间的无符号夹角（0 至 π 弧度）；任一为零向量或分量非有限时按 0 处理。
         * @param from 起始方向向量。
         * @param to 目标方向向量。
         * @returns 两方向夹角，单位为弧度，范围 [0, π]。
         */
        static angle(from, to) {
          return Math.abs(_Vector2.signedAngle(from, to));
        }
        /**
         * 计算从起始方向转到目标方向的有符号角度，逆时针为正。
         * @param from 起始方向向量。
         * @param to 目标方向向量。
         * @returns 有符号弧度，范围 [-π, π]；任一方向退化或非有限时返回 0。
         */
        static signedAngle(from, to) {
          const a = Math.max(Math.abs(__privateGet(from, _x4)), Math.abs(__privateGet(from, _y4))), b = Math.max(Math.abs(__privateGet(to, _x4)), Math.abs(__privateGet(to, _y4)));
          if (!(a > 0 && b > 0)) return 0;
          const ax = __privateGet(from, _x4) / a, ay = __privateGet(from, _y4) / a;
          const bx = __privateGet(to, _x4) / b, by = __privateGet(to, _y4) / b;
          return Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
        }
        /**
         * 将向量投影到任意长度的方向上；目标方向为零向量或非有限时投影结果为零向量。
         * @param value 待投影的向量。
         * @param onto 投影目标方向向量（无需单位化）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns value 在 onto 方向上的投影向量。
         */
        static project(value, onto, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, resolve_fn2).call(_a7, value, onto, 0, 1, result);
        }
        /**
         * 移除向量在指定方向上的投影，保留与其正交的分量。
         * @param value 源向量。
         * @param onto 要移除投影的方向向量（无需单位化）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 与 onto 正交的分量；onto 退化或非有限时返回 value 的副本。
         */
        static reject(value, onto, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, resolve_fn2).call(_a7, value, onto, 1, -1, result);
        }
        /**
         * 沿表面滑动向量，保留与法线正交的分量；法线不要求为单位向量。
         * @param value 待滑动的向量。
         * @param normal 表面法线（无需单位化）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 沿表面滑动后的向量，等价于移除法线方向投影后的结果。
         */
        static slide(value, normal, result) {
          return _Vector2.reject(value, normal, result);
        }
        /**
         * 沿表面反弹向量；法线不要求为单位向量。
         * @param value 入射向量。
         * @param normal 表面法线（无需单位化）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 关于表面法线反射后的向量；法线退化或非有限时返回 value 的副本。
         */
        static bounce(value, normal, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, resolve_fn2).call(_a7, value, normal, 1, -2, result);
        }
        /**
         * 计算折射向量。eta 为入射介质与出射介质折射率之比；结果保留入射向量长度，发生全反射或输入退化时返回零向量。
         * @param incident 入射向量（不会被修改）。
         * @param normal 界面法线向量（内部会单位化）。
         * @param eta 入射介质与出射介质的折射率之比。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 折射后的向量；全反射、退化或非有限输入时为 (0, 0)。
         */
        static refract(incident, normal, eta, result) {
          var _a7, _b, _c;
          const length = Math.hypot(__privateGet(incident, _x4), __privateGet(incident, _y4));
          const size = Math.hypot(__privateGet(normal, _x4), __privateGet(normal, _y4));
          if (!length || !size || !Number.isFinite(length) || !Number.isFinite(size)) return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, 0, 0);
          const x2 = __privateGet(normal, _x4) / size, y = __privateGet(normal, _y4) / size;
          const dot2 = Math.max(-1, Math.min(1, (__privateGet(incident, _x4) * x2 + __privateGet(incident, _y4) * y) / length));
          const k = 1 - eta * eta * (1 - dot2 * dot2);
          if (!(k >= 0)) return __privateMethod(_b = _Vector2, _Vector2_static, write_fn4).call(_b, result, 0, 0);
          const factor = length * (eta * dot2 + Math.sqrt(k));
          return __privateMethod(_c = _Vector2, _Vector2_static, write_fn4).call(_c, result, eta * __privateGet(incident, _x4) - factor * x2, eta * __privateGet(incident, _y4) - factor * y);
        }
        /**
         * 从当前位置向目标移动最多 maxDistance 的距离，不会越过目标；负步长按零处理。
         * @param current 起点向量。
         * @param target 目标向量。
         * @param maxDistance 本次允许移动的最大距离；负值按 0 处理。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 移动后的向量；距离不超出 maxDistance 时返回 target 的副本。
         */
        static moveTowards(current, target, maxDistance, result) {
          var _a7, _b;
          const x2 = __privateGet(target, _x4) - __privateGet(current, _x4), y = __privateGet(target, _y4) - __privateGet(current, _y4);
          const distance = Math.hypot(x2, y);
          if (distance === 0 || distance <= maxDistance) return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, __privateGet(target, _x4), __privateGet(target, _y4));
          const fraction = Math.max(0, maxDistance) / distance;
          return __privateMethod(_b = _Vector2, _Vector2_static, write_fn4).call(_b, result, __privateGet(current, _x4) + x2 * fraction, __privateGet(current, _y4) + y * fraction);
        }
        /**
         * 限制向量长度而不改变方向；非正的长度上限按零处理。
         * @param value 源向量。
         * @param maxLength 允许的最大长度；小于或等于 0 时结果为零向量。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 长度不超过 maxLength 且方向保持不变的向量。
         */
        static clampMagnitude(value, maxLength, result) {
          var _a7, _b, _c;
          if (maxLength <= 0) return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, 0, 0);
          const length = Math.hypot(__privateGet(value, _x4), __privateGet(value, _y4));
          if (length <= maxLength) return __privateMethod(_b = _Vector2, _Vector2_static, write_fn4).call(_b, result, __privateGet(value, _x4), __privateGet(value, _y4));
          const factor = maxLength / length;
          return __privateMethod(_c = _Vector2, _Vector2_static, write_fn4).call(_c, result, __privateGet(value, _x4) * factor, __privateGet(value, _y4) * factor);
        }
        /**
         * 按临界阻尼平滑跟随目标，时间以秒计，原地更新 velocity；result 可复用当前位置或目标。
         * 通过限制初始位置误差的长度限速；非正时间步不改变状态。
         * @param current 当前位置向量（不会被修改）。
         * @param target 目标位置向量（不会被修改）。
         * @param velocity 当前速度向量，会被原地更新。
         * @param smoothTime 平滑时间（秒），内部最小按 `1e-4` 处理。
         * @param deltaTime 时间步长（秒）；小于或等于 0 时直接返回当前位置副本且不改变状态。
         * @param maxSpeed 最大速度限制，默认 `Infinity`；负值按 0 处理。
         * @param result 可选的输出向量；可与 current 或 target 为同一实例，但不得与 velocity 相同。
         * @returns 平滑更新后的位置向量；速度在调用中被原地更新。
         */
        static smoothDamp(current, target, velocity, smoothTime, deltaTime, maxSpeed = Infinity, result) {
          var _a7, _b, _c, _d2;
          if (velocity === result) throw new RangeError("\u4F4D\u7F6E\u4E0E\u901F\u5EA6\u7684\u8F93\u51FA\u5FC5\u987B\u662F\u4E0D\u540C\u7684 Vector2 \u5B9E\u4F8B\u3002");
          if (deltaTime <= 0) return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, __privateGet(current, _x4), __privateGet(current, _y4));
          const time = Math.max(1e-4, smoothTime), omega = 2 / time;
          const change = Math.expm1(-omega * deltaTime), decay = change + 1;
          const dx = __privateGet(current, _x4) - __privateGet(target, _x4), dy = __privateGet(current, _y4) - __privateGet(target, _y4);
          const distance = Math.hypot(dx, dy);
          const limit2 = Math.max(0, maxSpeed) * time;
          const scale = distance > limit2 ? limit2 / distance : 1;
          const tx = (__privateGet(velocity, _x4) + omega * dx * scale) * deltaTime;
          const ty = (__privateGet(velocity, _y4) + omega * dy * scale) * deltaTime;
          const x2 = __privateGet(current, _x4) + dx * scale * change + tx * decay;
          const y = __privateGet(current, _y4) + dy * scale * change + ty * decay;
          if (dx * (x2 - __privateGet(target, _x4)) + dy * (y - __privateGet(target, _y4)) < 0) {
            const endX = __privateGet(target, _x4), endY = __privateGet(target, _y4);
            __privateMethod(_b = _Vector2, _Vector2_static, write_fn4).call(_b, velocity, 0, 0);
            return __privateMethod(_c = _Vector2, _Vector2_static, write_fn4).call(_c, result, endX, endY);
          }
          __privateSet(velocity, _x4, (__privateGet(velocity, _x4) - omega * tx) * decay);
          __privateSet(velocity, _y4, (__privateGet(velocity, _y4) - omega * ty) * decay);
          return __privateMethod(_d2 = _Vector2, _Vector2_static, write_fn4).call(_d2, result, x2, y);
        }
        /**
         * 将向量围绕原点逆时针旋转指定弧度。
         * @param value 源向量。
         * @param radians 逆时针旋转角度（弧度）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 旋转后的向量。
         */
        static rotate(value, radians, result) {
          var _a7;
          const c2 = Math.cos(radians), s2 = Math.sin(radians);
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, c2 * __privateGet(value, _x4) - s2 * __privateGet(value, _y4), s2 * __privateGet(value, _x4) + c2 * __privateGet(value, _y4));
        }
        /**
         * 将点围绕指定中心逆时针旋转给定弧度。
         * @param point 要旋转的点向量。
         * @param center 旋转中心点。
         * @param radians 逆时针旋转角度（弧度）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 绕 center 旋转后的点向量。
         */
        static rotateAround(point, center, radians, result) {
          var _a7;
          const x2 = __privateGet(point, _x4) - __privateGet(center, _x4), y = __privateGet(point, _y4) - __privateGet(center, _y4);
          const c2 = Math.cos(radians), s2 = Math.sin(radians);
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, __privateGet(center, _x4) + c2 * x2 - s2 * y, __privateGet(center, _y4) + s2 * x2 + c2 * y);
        }
        /**
         * 返回逆时针旋转 π/2 后的等长垂直向量 `(-y, x)`。
         * @param value 源向量。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 与源向量等长且垂直的向量。
         */
        static perpendicular(value, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, -__privateGet(value, _y4), __privateGet(value, _x4));
        }
        /**
         * 从正 X 轴逆时针量取给定弧度，构造对应的单位向量。
         * @param radians 与正 X 轴的夹角（弧度，逆时针为正）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 该方向的单位向量。
         */
        static fromAngle(radians, result) {
          return _Vector2.fromPolar(1, radians, result);
        }
        /**
         * 根据极坐标半径和相对于正 X 轴的逆时针角度构造笛卡尔向量。
         * @param radius 极坐标半径。
         * @param angle 相对正 X 轴的逆时针角度（弧度）。
         * @param result 可选的输出向量；传入时原地写入并返回。
         * @returns 对应的笛卡尔向量 `(radius * cos(angle), radius * sin(angle))`。
         */
        static fromPolar(radius, angle, result) {
          var _a7;
          return __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, radius * Math.cos(angle), radius * Math.sin(angle));
        }
        /**
         * 将向量转为极坐标；零向量的角度按 0 处理。
         * @param value 源向量。
         * @returns 极坐标对象，包含半径 `radius` 与角度 `angle`（弧度）。
         */
        static toPolar(value) {
          const radius = Math.hypot(__privateGet(value, _x4), __privateGet(value, _y4));
          return { radius, angle: radius === 0 ? 0 : Math.atan2(__privateGet(value, _y4), __privateGet(value, _x4)) };
        }
        /**
         * 取当前向量的极坐标（角度单位为弧度）。
         * @returns 极坐标对象，包含半径 `radius` 与角度 `angle`。
         */
        toPolar() {
          return _Vector2.toPolar(this);
        }
        /**
         * 按重载签名分派矩阵或四元数变换，支持单向量、输出向量、批量缓冲区以及 Vector2 列表（整表或指定范围）。
         * @param params 按重载签名接收的实参列表。
         * @returns 不写入输出参数的重载返回新构造的 Vector2；写入 result、缓冲区或列表的重载无返回值（undefined）。
         */
        static transform(...params) {
          const compiled = St().add([_Vector2, Matrix], function(position, matrix) {
            return new _Vector2(
              __privateGet(position, _x4) * matrix.m11 + __privateGet(position, _y4) * matrix.m21 + matrix.m41,
              __privateGet(position, _x4) * matrix.m12 + __privateGet(position, _y4) * matrix.m22 + matrix.m42
            );
          }).add([_Vector2, Matrix, _Vector2], function(position, matrix, result) {
            const x2 = __privateGet(position, _x4), y = __privateGet(position, _y4);
            __privateSet(result, _x4, x2 * matrix.m11 + y * matrix.m21 + matrix.m41);
            __privateSet(result, _y4, x2 * matrix.m12 + y * matrix.m22 + matrix.m42);
          }).add([_Vector2, Quaternion], function(value, rotation) {
            const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
            const x2 = __privateGet(value, _x4), y = __privateGet(value, _y4);
            const xx = (rx + rx) * rx, yy = (ry + ry) * ry, zz = (rz + rz) * rz;
            const xy = (ry + ry) * rx, zw = (rz + rz) * rw;
            return new _Vector2(
              x2 * (1 - yy - zz) + y * (xy - zw),
              x2 * (xy + zw) + y * (1 - xx - zz)
            );
          }).add([_Vector2, Quaternion, _Vector2], function(value, rotation, result) {
            const rx = rotation.x, ry = rotation.y, rz = rotation.z, rw = rotation.w;
            const x2 = __privateGet(value, _x4), y = __privateGet(value, _y4);
            const xx = (rx + rx) * rx, yy = (ry + ry) * ry, zz = (rz + rz) * rz;
            const xy = (ry + ry) * rx, zw = (rz + rz) * rw;
            __privateSet(result, _x4, x2 * (1 - yy - zz) + y * (xy - zw));
            __privateSet(result, _y4, x2 * (xy + zw) + y * (1 - xx - zz));
          }).add([Vector2Buffer, Matrix, Vector2Buffer], function(source2, matrix, destination) {
            _Vector2.transformBatch(source2, matrix, destination);
          }).add([re.T(_Vector2), Number, Matrix, re.T(_Vector2), Number, Number], function(sourceArray, sourceIndex, matrix, destinationArray, destinationIndex, length) {
            const apply = compiled.get(_Vector2, Matrix, _Vector2);
            transformRange(sourceArray, sourceIndex, destinationArray, destinationIndex, length, (value, target) => {
              const result = target ?? new _Vector2();
              apply(value, matrix, result);
              return result;
            }, true);
          }).add([re.T(_Vector2), Number, Quaternion, re.T(_Vector2), Number, Number], function(sourceArray, sourceIndex, rotation, destinationArray, destinationIndex, length) {
            const apply = compiled.get(_Vector2, Quaternion, _Vector2);
            transformRange(sourceArray, sourceIndex, destinationArray, destinationIndex, length, (value, target) => {
              const result = target ?? new _Vector2();
              apply(value, rotation, result);
              return result;
            }, true);
          }).add([re.T(_Vector2), Matrix, re.T(_Vector2)], function(sourceArray, matrix, destinationArray) {
            _Vector2.transform(sourceArray, 0, matrix, destinationArray, 0, sourceArray.length);
          }).add([re.T(_Vector2), Quaternion, re.T(_Vector2)], function(sourceArray, rotation, destinationArray) {
            _Vector2.transform(sourceArray, 0, rotation, destinationArray, 0, sourceArray.length);
          }).compile();
          _Vector2.transform = compiled;
          return _Vector2.transform.apply(this, params);
        }
        /**
         * 按重载签名分派矢量法线变换，支持单向量、输出向量以及 Vector2 列表（整表或指定范围）；变换仅使用矩阵的线性部分（不含平移）。
         * @param params 按重载签名接收的实参列表。
         * @returns 不写入输出参数的重载返回新构造的 Vector2；写入 result 或列表的重载无返回值（undefined）。
         */
        static transformNormal(...params) {
          const compiled = St().add([_Vector2, Matrix], function(normal, matrix) {
            return new _Vector2(
              __privateGet(normal, _x4) * matrix.m11 + __privateGet(normal, _y4) * matrix.m21,
              __privateGet(normal, _x4) * matrix.m12 + __privateGet(normal, _y4) * matrix.m22
            );
          }).add([_Vector2, Matrix, _Vector2], function(normal, matrix, result) {
            __privateSet(result, _x4, __privateGet(normal, _x4) * matrix.m11 + __privateGet(normal, _y4) * matrix.m21);
            __privateSet(result, _y4, __privateGet(normal, _x4) * matrix.m12 + __privateGet(normal, _y4) * matrix.m22);
          }).add([re.T(_Vector2), Number, Matrix, re.T(_Vector2), Number, Number], function(sourceArray, sourceIndex, matrix, destinationArray, destinationIndex, length) {
            const apply = compiled.get(_Vector2, Matrix);
            transformRange(
              sourceArray,
              sourceIndex,
              destinationArray,
              destinationIndex,
              length,
              (value) => apply(value, matrix)
            );
          }).add([re.T(_Vector2), Matrix, re.T(_Vector2)], function(sourceArray, matrix, destinationArray) {
            _Vector2.transformNormal(sourceArray, 0, matrix, destinationArray, 0, sourceArray.length);
          }).compile();
          _Vector2.transformNormal = compiled;
          return _Vector2.transformNormal.apply(this, params);
        }
        /**
         * 按重载签名对传入的 Vector2 取反，等价于调用 `Vector2.negate`。
         * @param params 按重载签名接收的实参列表。
         * @returns 各分量取反后的新 Vector2。
         */
        static ["-"](...params) {
          _Vector2["-"] = St([_Vector2], function(value) {
            return _Vector2.negate(value);
          }).compile();
          return _Vector2["-"].apply(this, params);
        }
        /**
         * 将当前 Vector2 与另一个 Vector2 相加，等价于调用 `Vector2.add(this, other)`。
         * @param params 按重载签名接收的实参列表。
         * @returns 相加后的新 Vector2。
         */
        ["+"](...params) {
          _Vector2.prototype["+"] = St([_Vector2], function(value) {
            return _Vector2.add(this, value);
          }).compile();
          return _Vector2.prototype["+"].apply(this, params);
        }
        /**
         * 将当前 Vector2 与另一个 Vector2 相减，等价于调用 `Vector2.subtract(this, other)`。
         * @param params 按重载签名接收的实参列表。
         * @returns 相减后的新 Vector2。
         */
        ["-"](...params) {
          _Vector2.prototype["-"] = St([_Vector2], function(value) {
            return _Vector2.subtract(this, value);
          }).compile();
          return _Vector2.prototype["-"].apply(this, params);
        }
        /**
         * 按重载签名将当前 Vector2 与另一个 Vector2 或标量相乘，等价于调用 `Vector2.multiply(this, value)`。
         * @param params 按重载签名接收的实参列表（Vector2 或 number）。
         * @returns 相乘后的新 Vector2。
         */
        ["*"](...params) {
          _Vector2.prototype["*"] = St([_Vector2], function(value) {
            return _Vector2.multiply(this, value);
          }).add([Number], function(value) {
            return _Vector2.multiply(this, value);
          }).compile();
          return _Vector2.prototype["*"].apply(this, params);
        }
        /**
         * 按重载签名将当前 Vector2 与另一个 Vector2 或标量相除，等价于调用 `Vector2.divide(this, value)`。
         * @param params 按重载签名接收的实参列表（Vector2 或 number）。
         * @returns 相除后的新 Vector2。
         */
        ["/"](...params) {
          _Vector2.prototype["/"] = St([_Vector2], function(value) {
            return _Vector2.divide(this, value);
          }).add([Number], function(value) {
            return _Vector2.divide(this, value);
          }).compile();
          return _Vector2.prototype["/"].apply(this, params);
        }
        /**
         * 按重载签名判断当前 Vector2 是否与给定 Vector2 各分量严格相等，等价于调用 `this.equals(other)`。
         * @param params 按重载签名接收的实参列表。
         * @returns 各分量完全相等时返回真；参数不是 Vector2 时返回假。
         */
        ["=="](...params) {
          _Vector2.prototype["=="] = St([_Vector2], function(value) {
            return this.equals(value);
          }).compile();
          return _Vector2.prototype["=="].apply(this, params);
        }
        /**
         * 按重载签名判断当前 Vector2 是否不等于给定 Vector2，等价于对 `this.equals(other)` 取反。
         * @param params 按重载签名接收的实参列表。
         * @returns 任一分量不相等或参数不是 Vector2 时返回真。
         */
        ["!="](...params) {
          _Vector2.prototype["!="] = St([_Vector2], function(value) {
            return !this.equals(value);
          }).compile();
          return _Vector2.prototype["!="].apply(this, params);
        }
        /**
         * 计算当前矢量的欧几里得长度。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前矢量的长度 `sqrt(x² + y²)`。
         */
        length(...params) {
          _Vector2.prototype.length = St([], function() {
            return Math.sqrt(__privateGet(this, _x4) ** 2 + __privateGet(this, _y4) ** 2);
          }).compile();
          return _Vector2.prototype.length.apply(this, params);
        }
        /**
         * 计算当前矢量长度的平方。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前矢量的长度平方 `x² + y²`。
         */
        lengthSquared(...params) {
          _Vector2.prototype.lengthSquared = St([], function() {
            return __privateGet(this, _x4) ** 2 + __privateGet(this, _y4) ** 2;
          }).compile();
          return _Vector2.prototype.lengthSquared.apply(this, params);
        }
        /**
         * 原地单位化当前矢量，各分量除以当前长度。
         * @param params 按重载签名接收的实参列表。
         * @returns 无返回值（undefined），原实例的 x、y 分量被就地修改。
         */
        normalize(...params) {
          _Vector2.prototype.normalize = St([], function() {
            const val = 1 / this.length();
            __privateSet(this, _x4, __privateGet(this, _x4) * val);
            __privateSet(this, _y4, __privateGet(this, _y4) * val);
          }).compile();
          return _Vector2.prototype.normalize.apply(this, params);
        }
        /**
         * 按重载签名判断当前 Vector2 是否与另一个 Vector2 各分量严格相等。
         * @param params 按重载签名接收的实参列表。
         * @returns 各分量完全相等时返回真；参数不是 Vector2 时返回假。
         */
        equals(...params) {
          _Vector2.prototype.equals = St([_Vector2], function(other) {
            return __privateGet(this, _x4) === __privateGet(other, _x4) && __privateGet(this, _y4) === __privateGet(other, _y4);
          }).any(() => false).compile();
          return _Vector2.prototype.equals.apply(this, params);
        }
        /**
         * 返回当前 Vector2 的 JSON 字符串表示。
         * @param params 按重载签名接收的实参列表。
         * @returns 当前向量的 JSON 字符串（包含 x、y 字段）。
         */
        toString(...params) {
          _Vector2.prototype.toString = St([], function() {
            return JSON.stringify(this);
          }).compile();
          return _Vector2.prototype.toString.apply(this, params);
        }
        /**
         * 返回当前 Vector2 的 JSON 表示形式。
         * @returns 当前 Vector2 的 JSON 表示形式。
         */
        toJSON() {
          return {
            /** 当前向量的 x 分量。 */
            x: __privateGet(this, _x4),
            /** 当前向量的 y 分量。 */
            y: __privateGet(this, _y4)
          };
        }
      };
      _init10 = __decoratorStart(null);
      _x4 = new WeakMap();
      _y4 = new WeakMap();
      _Vector2_static = new WeakSet();
      write_fn4 = function(result, x2, y) {
        if (!result) return new _Vector2(x2, y);
        __privateSet(result, _x4, x2);
        __privateSet(result, _y4, y);
        return result;
      };
      resolve_fn2 = function(value, normal, keep, weight, result) {
        var _a7, _b, _c;
        const scale = Math.max(Math.abs(__privateGet(normal, _x4)), Math.abs(__privateGet(normal, _y4)));
        if (scale === 0 || !Number.isFinite(scale)) {
          return keep ? __privateMethod(_a7 = _Vector2, _Vector2_static, write_fn4).call(_a7, result, __privateGet(value, _x4), __privateGet(value, _y4)) : __privateMethod(_b = _Vector2, _Vector2_static, write_fn4).call(_b, result, 0, 0);
        }
        const x2 = __privateGet(normal, _x4) / scale, y = __privateGet(normal, _y4) / scale;
        const factor = weight * ((__privateGet(value, _x4) * x2 + __privateGet(value, _y4) * y) / (x2 * x2 + y * y));
        return __privateMethod(_c = _Vector2, _Vector2_static, write_fn4).call(_c, result, keep * __privateGet(value, _x4) + factor * x2, keep * __privateGet(value, _y4) + factor * y);
      };
      __decorateElement(_init10, 3, "x", _x_dec4, _Vector2);
      __decorateElement(_init10, 3, "y", _y_dec4, _Vector2);
      __privateAdd(_Vector2, _Vector2_static);
      __decoratorMetadata(_init10, _Vector2);
      /**
       * 将两个矢量相加。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @param result [OutAttribute] 源矢量之和。
       * @returns 相加后的矢量。
       */
      __publicField(_Vector2, "add", St().add([_Vector2, _Vector2], function(value1, value2) {
        return new _Vector2(
          __privateGet(value1, _x4) + __privateGet(value2, _x4),
          __privateGet(value1, _y4) + __privateGet(value2, _y4)
        );
      }).add([_Vector2, _Vector2, _Vector2], function(value1, value2, result) {
        __privateSet(result, _x4, __privateGet(value1, _x4) + __privateGet(value2, _x4));
        __privateSet(result, _y4, __privateGet(value1, _y4) + __privateGet(value2, _y4));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.add", read, fast])));
      /**
       * 返回一个相对于 2D 三角形的质心（重心）坐标中某指定点的 2D Cartesian 坐标所在的 Vector2。
       * @param value1 包含三角形顶点 1 的 2D Cartesian 坐标的 Vector2。
       * @param value2 包含三角形顶点 2 的 2D Cartesian 坐标的 Vector2。
       * @param value3 包含三角形顶点 3 的 2D Cartesian 坐标的 Vector2。
       * @param amount1 质心坐标 b2，用于表达趋向顶点 2 的权重因子（在 value2 中指定）。
       * @param amount2 质心坐标 b3，用于表达趋向顶点 3 的权重因子（在 value3 中指定）。
       * @param result [OutAttribute] 在退出时，指定点的 2D Cartesian 坐标放置在该 Vector2 中。
       * @returns 相对于 2D 三角形的质心（重心）坐标中某指定点的 2D Cartesian 坐标所在的 Vector2。
       */
      __publicField(_Vector2, "barycentric", St().add([_Vector2, _Vector2, _Vector2, Number, Number], function(value1, value2, value3, amount1, amount2) {
        return new _Vector2(
          MathHelper.barycentric(__privateGet(value1, _x4), __privateGet(value2, _x4), __privateGet(value3, _x4), amount1, amount2),
          MathHelper.barycentric(__privateGet(value1, _y4), __privateGet(value2, _y4), __privateGet(value3, _y4), amount1, amount2)
        );
      }).add([_Vector2, _Vector2, _Vector2, Number, Number, _Vector2], function(value1, value2, value3, amount1, amount2, result) {
        __privateSet(result, _x4, MathHelper.barycentric(__privateGet(value1, _x4), __privateGet(value2, _x4), __privateGet(value3, _x4), amount1, amount2));
        __privateSet(result, _y4, MathHelper.barycentric(__privateGet(value1, _y4), __privateGet(value2, _y4), __privateGet(value3, _y4), amount1, amount2));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.barycentric", read, fast])));
      /**
       * 用指定的位置执行 Catmull-Rom 插值。
       * @param value1 插值中的第一个位置。
       * @param value2 插值中的第二个位置。
       * @param value3 插值中的第三个位置。
       * @param value4 插值中的第四个位置。
       * @param amount 权重因子。
       * @param result [OutAttribute] 作为 Catmull-Rom 插值结果的矢量。
       * @returns 插值结果。
       */
      __publicField(_Vector2, "catmullRom", St().add([_Vector2, _Vector2, _Vector2, _Vector2, Number], function(value1, value2, value3, value4, amount) {
        return new _Vector2(
          MathHelper.catmullRom(__privateGet(value1, _x4), __privateGet(value2, _x4), __privateGet(value3, _x4), __privateGet(value4, _x4), amount),
          MathHelper.catmullRom(__privateGet(value1, _y4), __privateGet(value2, _y4), __privateGet(value3, _y4), __privateGet(value4, _y4), amount)
        );
      }).add([_Vector2, _Vector2, _Vector2, _Vector2, Number, _Vector2], function(value1, value2, value3, value4, amount, result) {
        __privateSet(result, _x4, MathHelper.catmullRom(__privateGet(value1, _x4), __privateGet(value2, _x4), __privateGet(value3, _x4), __privateGet(value4, _x4), amount));
        __privateSet(result, _y4, MathHelper.catmullRom(__privateGet(value1, _y4), __privateGet(value2, _y4), __privateGet(value3, _y4), __privateGet(value4, _y4), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.catmullRom", read, fast])));
      /**
       * 将值限制在指定范围内。
       * @param value1 要限制的值。
       * @param min 最小值。
       * @param max 最大值。
       * @param result [OutAttribute] 限制的值。
       * @returns 限制后的值。
       */
      __publicField(_Vector2, "clamp", St().add([_Vector2, _Vector2, _Vector2], function(value1, min, max) {
        return new _Vector2(
          MathHelper.clamp(__privateGet(value1, _x4), __privateGet(min, _x4), __privateGet(max, _x4)),
          MathHelper.clamp(__privateGet(value1, _y4), __privateGet(min, _y4), __privateGet(max, _y4))
        );
      }).add([_Vector2, _Vector2, _Vector2, _Vector2], function(value1, min, max, result) {
        __privateSet(result, _x4, MathHelper.clamp(__privateGet(value1, _x4), __privateGet(min, _x4), __privateGet(max, _x4)));
        __privateSet(result, _y4, MathHelper.clamp(__privateGet(value1, _y4), __privateGet(min, _y4), __privateGet(max, _y4)));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.clamp", read, fast])));
      /**
       * 计算两个矢量的叉积。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @returns 两个矢量的叉积。
       */
      __publicField(_Vector2, "cross", St().add([_Vector2, _Vector2], function(value1, value2) {
        return __privateGet(value1, _x4) * __privateGet(value2, _y4) - __privateGet(value1, _y4) * __privateGet(value2, _x4);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.cross", read, fast])));
      /**
       * 计算两个矢量之间的距离。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @returns 两个矢量之间的距离。
       */
      __publicField(_Vector2, "distance", St().add([_Vector2, _Vector2], function(value1, value2) {
        const v1 = __privateGet(value1, _x4) - __privateGet(value2, _x4);
        const v2 = __privateGet(value1, _y4) - __privateGet(value2, _y4);
        return Math.sqrt(v1 * v1 + v2 * v2);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.distance", read, fast])));
      /**
       * 计算两个矢量之间的平方距离（省去开方运算）。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @returns 两个矢量之间的平方距离。
       */
      __publicField(_Vector2, "distanceSquared", St().add([_Vector2, _Vector2], function(value1, value2) {
        const v1 = __privateGet(value1, _x4) - __privateGet(value2, _x4);
        const v2 = __privateGet(value1, _y4) - __privateGet(value2, _y4);
        return v1 * v1 + v2 * v2;
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.distanceSquared", read, fast])));
      /**
       * 将矢量与标量或另一个矢量相除，支持逐分量相除。
       * @param value1 源矢量。
       * @param divider 标量除数（标量重载），除以零时遵循 IEEE 754 得到 Infinity 或 NaN。
       * @param value2 除数矢量（逐分量相除重载）。
       * @param result [OutAttribute] 可选的输出矢量；提供时将相除结果写入该实例。
       * @returns 结果矢量。
       */
      __publicField(_Vector2, "divide", St().add([_Vector2, Number], function(value1, divider) {
        const factor = 1 / divider;
        return new _Vector2(
          __privateGet(value1, _x4) * factor,
          __privateGet(value1, _y4) * factor
        );
      }).add([_Vector2, Number, _Vector2], function(value1, divider, result) {
        const factor = 1 / divider;
        __privateSet(result, _x4, __privateGet(value1, _x4) * factor);
        __privateSet(result, _y4, __privateGet(value1, _y4) * factor);
      }).add([_Vector2, _Vector2], function(value1, value2) {
        return new _Vector2(
          __privateGet(value1, _x4) / __privateGet(value2, _x4),
          __privateGet(value1, _y4) / __privateGet(value2, _y4)
        );
      }).add([_Vector2, _Vector2, _Vector2], function(value1, value2, result) {
        __privateSet(result, _x4, __privateGet(value1, _x4) / __privateGet(value2, _x4));
        __privateSet(result, _y4, __privateGet(value1, _y4) / __privateGet(value2, _y4));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.divide", read, fast])));
      /**
       * 计算两个矢量的点积。如果两个矢量均为单位矢量，则点积返回 -1 到 1 之间的浮点值，该值可以用来确定两个矢量之间的角度的一些性质。例如，它可以显示这些矢量是正交、平行，还是互为锐角或钝角。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @returns 点积。
       */
      __publicField(_Vector2, "dot", St().add([_Vector2, _Vector2], function(value1, value2) {
        return __privateGet(value1, _x4) * __privateGet(value2, _x4) + __privateGet(value1, _y4) * __privateGet(value2, _y4);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.dot", read, fast])));
      /**
       * 执行 Hermite 样条插值。
       * @param value1 源位置矢量。
       * @param tangent1 源切线矢量。
       * @param value2 源位置矢量。
       * @param tangent2 源切线矢量。
       * @param amount 权重因子。
       * @param result [OutAttribute] 插值结果。
       * @returns 插值结果。
       */
      __publicField(_Vector2, "hermite", St().add([_Vector2, _Vector2, _Vector2, _Vector2, Number], function(value1, tangent1, value2, tangent2, amount) {
        return new _Vector2(
          MathHelper.hermite(__privateGet(value1, _x4), __privateGet(tangent1, _x4), __privateGet(value2, _x4), __privateGet(tangent2, _x4), amount),
          MathHelper.hermite(__privateGet(value1, _y4), __privateGet(tangent1, _y4), __privateGet(value2, _y4), __privateGet(tangent2, _y4), amount)
        );
      }).add([_Vector2, _Vector2, _Vector2, _Vector2, Number, _Vector2], function(value1, tangent1, value2, tangent2, amount, result) {
        __privateSet(result, _x4, MathHelper.hermite(__privateGet(value1, _x4), __privateGet(tangent1, _x4), __privateGet(value2, _x4), __privateGet(tangent2, _x4), amount));
        __privateSet(result, _y4, MathHelper.hermite(__privateGet(value1, _y4), __privateGet(tangent1, _y4), __privateGet(value2, _y4), __privateGet(tangent2, _y4), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.hermite", read, fast])));
      /**
       * 在两个矢量之间执行线性插值。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @param amount 指示 value2 权重的 0 到 1 之间的值。
       * @param result [OutAttribute] 插值的结果。
       * @returns 插值结果。
       */
      __publicField(_Vector2, "lerp", St().add([_Vector2, _Vector2, Number], function(value1, value2, amount) {
        return new _Vector2(
          MathHelper.lerp(__privateGet(value1, _x4), __privateGet(value2, _x4), amount),
          MathHelper.lerp(__privateGet(value1, _y4), __privateGet(value2, _y4), amount)
        );
      }).add([_Vector2, _Vector2, Number, _Vector2], function(value1, value2, amount, result) {
        __privateSet(result, _x4, MathHelper.lerp(__privateGet(value1, _x4), __privateGet(value2, _x4), amount));
        __privateSet(result, _y4, MathHelper.lerp(__privateGet(value1, _y4), __privateGet(value2, _y4), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.lerp", read, fast])));
      /**
       * 从每个匹配的组件对中返回包含最大值的矢量。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @param result [OutAttribute] 最大化的矢量。
       * @returns 结果矢量。
       */
      __publicField(_Vector2, "max", St().add([_Vector2, _Vector2], function(value1, value2) {
        return new _Vector2(
          __privateGet(value1, _x4) > __privateGet(value2, _x4) ? __privateGet(value1, _x4) : __privateGet(value2, _x4),
          __privateGet(value1, _y4) > __privateGet(value2, _y4) ? __privateGet(value1, _y4) : __privateGet(value2, _y4)
        );
      }).add([_Vector2, _Vector2, _Vector2], function(value1, value2, result) {
        __privateSet(result, _x4, __privateGet(value1, _x4) > __privateGet(value2, _x4) ? __privateGet(value1, _x4) : __privateGet(value2, _x4));
        __privateSet(result, _y4, __privateGet(value1, _y4) > __privateGet(value2, _y4) ? __privateGet(value1, _y4) : __privateGet(value2, _y4));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.max", read, fast])));
      /**
       * 从每个匹配的组件对中返回包含最小值的矢量。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @param result [OutAttribute] 最小化的矢量。
       * @returns 结果矢量。
       */
      __publicField(_Vector2, "min", St().add([_Vector2, _Vector2], function(value1, value2) {
        return new _Vector2(
          __privateGet(value1, _x4) < __privateGet(value2, _x4) ? __privateGet(value1, _x4) : __privateGet(value2, _x4),
          __privateGet(value1, _y4) < __privateGet(value2, _y4) ? __privateGet(value1, _y4) : __privateGet(value2, _y4)
        );
      }).add([_Vector2, _Vector2, _Vector2], function(value1, value2, result) {
        __privateSet(result, _x4, __privateGet(value1, _x4) < __privateGet(value2, _x4) ? __privateGet(value1, _x4) : __privateGet(value2, _x4));
        __privateSet(result, _y4, __privateGet(value1, _y4) < __privateGet(value2, _y4) ? __privateGet(value1, _y4) : __privateGet(value2, _y4));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.min", read, fast])));
      /**
       * 将矢量与标量或另一个矢量相乘，支持逐分量相乘。
       * @param value1 源矢量。
       * @param scaleFactor 标量乘数（标量重载）。
       * @param value2 乘数矢量（逐分量相乘重载）。
       * @param result [OutAttribute] 可选的输出矢量；提供时将相乘结果写入该实例。
       * @returns 结果矢量。
       */
      __publicField(_Vector2, "multiply", St().add([_Vector2, Number], function(value1, scaleFactor) {
        return new _Vector2(
          __privateGet(value1, _x4) * scaleFactor,
          __privateGet(value1, _y4) * scaleFactor
        );
      }).add([_Vector2, Number, _Vector2], function(value1, scaleFactor, result) {
        __privateSet(result, _x4, __privateGet(value1, _x4) * scaleFactor);
        __privateSet(result, _y4, __privateGet(value1, _y4) * scaleFactor);
      }).add([_Vector2, _Vector2], function(value1, value2) {
        return new _Vector2(
          __privateGet(value1, _x4) * __privateGet(value2, _x4),
          __privateGet(value1, _y4) * __privateGet(value2, _y4)
        );
      }).add([_Vector2, _Vector2, _Vector2], function(value1, value2, result) {
        __privateSet(result, _x4, __privateGet(value1, _x4) * __privateGet(value2, _x4));
        __privateSet(result, _y4, __privateGet(value1, _y4) * __privateGet(value2, _y4));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.multiply", read, fast])));
      /**
       * 返回指向反方向的矢量。
       * @param value 源矢量。
       * @param result [OutAttribute] 指向反方向的矢量。
       * @returns 结果矢量。
       */
      __publicField(_Vector2, "negate", St().add([_Vector2], function(value) {
        return new _Vector2(
          -__privateGet(value, _x4),
          -__privateGet(value, _y4)
        );
      }).add([_Vector2, _Vector2], function(value, result) {
        __privateSet(result, _x4, -__privateGet(value, _x4));
        __privateSet(result, _y4, -__privateGet(value, _y4));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.negate", read, fast])));
      /**
       * 根据指定的矢量创建单位矢量。结果是与原始矢量相同方向的长度矢量单位。
       * @param value 源 Vector2。
       * @param result [OutAttribute] 法线化的矢量。
       * @returns 结果矢量。
       */
      __publicField(_Vector2, "normalize", St().add([_Vector2], function(value) {
        const val = 1 / Math.sqrt(__privateGet(value, _x4) * __privateGet(value, _x4) + __privateGet(value, _y4) * __privateGet(value, _y4));
        return new _Vector2(
          __privateGet(value, _x4) * val,
          __privateGet(value, _y4) * val
        );
      }).add([_Vector2, _Vector2], function(value, result) {
        const val = 1 / Math.sqrt(__privateGet(value, _x4) * __privateGet(value, _x4) + __privateGet(value, _y4) * __privateGet(value, _y4));
        __privateSet(result, _x4, __privateGet(value, _x4) * val);
        __privateSet(result, _y4, __privateGet(value, _y4) * val);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.normalize", read, fast])));
      /**
       * 确定给定矢量和法线的反射矢量。
       * @param vector 源矢量。
       * @param normal vector 的法线。
       * @param result [OutAttribute] 创建的反射矢量。
       * @returns 结果矢量。
       */
      __publicField(_Vector2, "reflect", St().add([_Vector2, _Vector2], function(vector, normal) {
        const val = 2 * (__privateGet(vector, _x4) * __privateGet(normal, _x4) + __privateGet(vector, _y4) * __privateGet(normal, _y4));
        return new _Vector2(
          __privateGet(vector, _x4) - __privateGet(normal, _x4) * val,
          __privateGet(vector, _y4) - __privateGet(normal, _y4) * val
        );
      }).add([_Vector2, _Vector2, _Vector2], function(vector, normal, result) {
        const val = 2 * (__privateGet(vector, _x4) * __privateGet(normal, _x4) + __privateGet(vector, _y4) * __privateGet(normal, _y4));
        const x2 = __privateGet(normal, _x4), y = __privateGet(normal, _y4);
        __privateSet(result, _x4, __privateGet(vector, _x4) - x2 * val);
        __privateSet(result, _y4, __privateGet(vector, _y4) - y * val);
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.reflect", read, fast])));
      /**
       * 使用三次方程计算两个值之间的插值。
       * @param value1 源值。
       * @param value2 源值。
       * @param amount 权重值。
       * @param result [OutAttribute] 插入值。
       * @returns 矢量插值结果。
       */
      __publicField(_Vector2, "smoothStep", St().add([_Vector2, _Vector2, Number], function(value1, value2, amount) {
        return new _Vector2(
          MathHelper.smoothStep(__privateGet(value1, _x4), __privateGet(value2, _x4), amount),
          MathHelper.smoothStep(__privateGet(value1, _y4), __privateGet(value2, _y4), amount)
        );
      }).add([_Vector2, _Vector2, Number, _Vector2], function(value1, value2, amount, result) {
        __privateSet(result, _x4, MathHelper.smoothStep(__privateGet(value1, _x4), __privateGet(value2, _x4), amount));
        __privateSet(result, _y4, MathHelper.smoothStep(__privateGet(value1, _y4), __privateGet(value2, _y4), amount));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.smoothStep", read, fast])));
      /**
       * 将一个矢量减去一个矢量。
       * @param value1 源矢量。
       * @param value2 源矢量。
       * @param result [OutAttribute] 相减结果。
       * @returns 结果矢量。
       */
      __publicField(_Vector2, "subtract", St().add([_Vector2, _Vector2], function(value1, value2) {
        return new _Vector2(
          __privateGet(value1, _x4) - __privateGet(value2, _x4),
          __privateGet(value1, _y4) - __privateGet(value2, _y4)
        );
      }).add([_Vector2, _Vector2, _Vector2], function(value1, value2, result) {
        __privateSet(result, _x4, __privateGet(value1, _x4) - __privateGet(value2, _x4));
        __privateSet(result, _y4, __privateGet(value1, _y4) - __privateGet(value2, _y4));
      }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["32:Vector2.subtract", read, fast])));
      Vector2 = _Vector2;
      vector2_default = Vector2;
    }
  });

  // src/compute/collision-gpu.ts
  var collision_gpu_exports = {};
  __export(collision_gpu_exports, {
    createCollisionGPU: () => createCollisionGPU
  });
  function shader(op) {
    const [aw, bw, width] = collisionLayout[op];
    let helper = "", body, invalid;
    if (op === "pointTriangleDistance" || op === "closestPointOnTriangle") {
      invalid = "0x7fc00000u";
      helper = triangle;
      body = `let q = closest(x, y, right3(j+3), right3(j+6));
    ` + (width === 1 ? "dst[k] = bitcast<u32>(length(x-q));" : "dst[k] = bitcast<u32>(q.x); dst[k+1] = bitcast<u32>(q.y); dst[k+2] = bitcast<u32>(q.z);");
    } else if (op === "sphereSphere" || op === "sphereBox" || op === "boxBox") {
      invalid = "0u";
      body = `${masks[op]}
    dst[k] = select(0u, 1u, hit);`;
    } else {
      invalid = "0x7f800000u";
      helper = (op === "raySphere" || op === "rayCapsule" ? sphere : "") + `
fn ray(origin: vec3f, d: vec3f, lo: vec3f, j: u32) -> f32 {
    ${rays[op]}
}`;
      body = `let t = ray(x, direction(left3(i+3)), y, j);
    dst[k] = select(0x7f800000u, bitcast<u32>(t), t < miss);`;
    }
    return `${shared}${helper}
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let tid = id.x + id.y * params.w;
    if (tid >= params.x) { return; }
    let i = tid * params.y; let j = tid * params.z; let k = tid * ${width}u;
    var bits = 0u;
    for (var index = 0u; index < ${aw}; index++) { bits = max(bits, a[i+index] & 0x7fffffffu); }
    for (var index = 0u; index < ${bw}; index++) { bits = max(bits, b[j+index] & 0x7fffffffu); }
    if (bits >= 0x7f800000u) {
        ${Array.from({ length: width }, (_2, l2) => `dst[k+${l2}] = ${invalid};`).join(" ")} return;
    }
    let x = left3(i); let y = right3(j);
    ${body}
}`;
  }
  function createCollisionGPU(rec) {
    function bind(op) {
      return (left, right, out, count, broadcast = "none") => {
        if (!Number.isSafeInteger(count) || count < 0 || count > 4294967295) throw new RangeError("\u78B0\u649E\u8BB0\u5F55\u6570\u65E0\u6548\u3002");
        if (broadcast !== "none" && broadcast !== "left" && broadcast !== "right") throw new TypeError("\u65E0\u6548\u7684\u5E7F\u64AD\u6A21\u5F0F\u3002");
        if (left === out || right === out) throw new TypeError("\u78B0\u649E\u8F93\u51FA\u4E0D\u5F97\u4E0E\u8F93\u5165\u5171\u7528\u7F13\u51B2\u533A\u3002");
        if (!count) return;
        const [aw, bw, width] = collisionLayout[op];
        const da = broadcast === "left" ? 0 : aw, db = broadcast === "right" ? 0 : bw;
        checkStorage(left, ((count - 1) * da + aw) * 4);
        checkStorage(right, ((count - 1) * db + bw) * 4);
        checkStorage(out, count * width * 4);
        const limit2 = rec.device.limits.maxComputeWorkgroupsPerDimension;
        const gx = Math.min(Math.ceil(count / 64), limit2), gy = Math.ceil(count / (64 * gx));
        if (gy > limit2) throw new RangeError("\u78B0\u649E\u8C03\u5EA6\u8D85\u51FA\u8BBE\u5907\u9650\u5236\u3002");
        let code = programs.get(op);
        if (!code) programs.set(op, code = shader(op));
        rec.dispatch({
          key: `collision.${op}`,
          code,
          bindings: [left, right, out],
          groups: [gx, gy],
          params: new Uint32Array([count, da, db, gx * 64])
        });
      };
    }
    return {
      /**
       * 射线与双面三角形 → f32 世界距离，未命中 +Infinity。
       * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
       * @param right 只读右输入缓冲区，每条三角形 9 个 f32（三个顶点 xyz）。
       * @param out 只写输出缓冲区，每条 1 个 f32 距离。
       * @param count 记录数量。
       * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
       */
      rayTriangle: bind("rayTriangle"),
      /**
       * 射线与球 → f32 世界距离。
       * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
       * @param right 只读右输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
       * @param out 只写输出缓冲区，每条 1 个 f32 距离。
       * @param count 记录数量。
       * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
       */
      raySphere: bind("raySphere"),
      /**
       * 射线与轴对齐盒 → f32 世界距离。
       * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
       * @param right 只读右输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
       * @param out 只写输出缓冲区，每条 1 个 f32 距离。
       * @param count 记录数量。
       * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
       */
      rayBox: bind("rayBox"),
      /**
       * 射线与胶囊 → f32 世界距离。
       * @param left 只读左输入缓冲区，每条射线 6 个 f32（原点 xyz、方向 xyz）。
       * @param right 只读右输入缓冲区，每条胶囊 7 个 f32（两端点 xyz 与半径）。
       * @param out 只写输出缓冲区，每条 1 个 f32 距离。
       * @param count 记录数量。
       * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
       */
      rayCapsule: bind("rayCapsule"),
      /**
       * 球与球 → u32 相交掩码。
       * @param left 只读左输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
       * @param right 只读右输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
       * @param out 只写输出缓冲区，每条 1 个 u32 掩码。
       * @param count 记录数量。
       * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
       */
      sphereSphere: bind("sphereSphere"),
      /**
       * 球与轴对齐盒 → u32 相交掩码。
       * @param left 只读左输入缓冲区，每条球 4 个 f32（中心 xyz、半径）。
       * @param right 只读右输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
       * @param out 只写输出缓冲区，每条 1 个 u32 掩码。
       * @param count 记录数量。
       * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
       */
      sphereBox: bind("sphereBox"),
      /**
       * 轴对齐盒与轴对齐盒 → u32 相交掩码。
       * @param left 只读左输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
       * @param right 只读右输入缓冲区，每条包围盒 6 个 f32（min xyz、max xyz）。
       * @param out 只写输出缓冲区，每条 1 个 u32 掩码。
       * @param count 记录数量。
       * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
       */
      boxBox: bind("boxBox"),
      /**
       * 点与三角形 → f32 距离。
       * @param left 只读左输入缓冲区，每条点 3 个 f32（xyz）。
       * @param right 只读右输入缓冲区，每条三角形 9 个 f32（三个顶点 xyz）。
       * @param out 只写输出缓冲区，每条 1 个 f32 距离。
       * @param count 记录数量。
       * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
       */
      pointTriangleDistance: bind("pointTriangleDistance"),
      /**
       * 点与三角形 → 每条 3 个 f32 最近点坐标。
       * @param left 只读左输入缓冲区，每条点 3 个 f32（xyz）。
       * @param right 只读右输入缓冲区，每条三角形 9 个 f32（三个顶点 xyz）。
       * @param out 只写输出缓冲区，每条 3 个 f32（最近点 xyz）。
       * @param count 记录数量。
       * @param broadcast 广播模式，默认 `'none'`：`'left'` 用单条左记录测试全部右记录，`'right'` 反之。
       */
      closestPointOnTriangle: bind("closestPointOnTriangle")
    };
  }
  var collisionLayout, shared, sphere, rays, masks, triangle, programs;
  var init_collision_gpu = __esm({
    "src/compute/collision-gpu.ts"() {
      "use strict";
      init_gpu();
      collisionLayout = {
        rayTriangle: [6, 9, 1],
        raySphere: [6, 4, 1],
        rayBox: [6, 6, 1],
        rayCapsule: [6, 7, 1],
        sphereSphere: [4, 4, 1],
        sphereBox: [4, 6, 1],
        boxBox: [6, 6, 1],
        pointTriangleDistance: [3, 9, 1],
        closestPointOnTriangle: [3, 9, 3]
      };
      shared = `
@group(0) @binding(0) var<storage,read> a: array<u32>;
@group(0) @binding(1) var<storage,read> b: array<u32>;
@group(0) @binding(2) var<storage,read_write> dst: array<u32>;
@group(0) @binding(3) var<uniform> params: vec4u;
const miss = 3.402823466e38f;
fn left3(i: u32) -> vec3f { return bitcast<vec3f>(vec3u(a[i], a[i+1], a[i+2])); }
fn right3(i: u32) -> vec3f { return bitcast<vec3f>(vec3u(b[i], b[i+1], b[i+2])); }
fn direction(x: vec3f) -> vec3f {
    let scale = max(max(abs(x.x),abs(x.y)),abs(x.z));
    if (scale == 0) { return vec3f(0); }
    let v = x / scale;
    return v / length(v);
}
`;
      sphere = `
fn ball(p: vec3f, d: vec3f, r: f32) -> f32 {
    if (r < 0) { return miss; }
    if (length(p) <= r) { return 0; }
    let s = -dot(p, d);
    if (s < 0 || all(d == vec3f(0))) { return miss; }
    let h = length(cross(p, d));
    if (h > r) { return miss; }
    return max(0., s - sqrt((r-h)*(r+h)));
}
`;
      rays = {
        raySphere: `return ball(origin - lo, d, bitcast<f32>(b[j+3]));`,
        rayBox: `
    let hi = right3(j+3);
    if (any(lo > hi)) { return miss; }
    var near = 0.; var far = miss;
    for (var k = 0u; k < 3; k++) {
        if (d[k] == 0.) {
            if (origin[k] < lo[k] || origin[k] > hi[k]) { return miss; }
        } else {
            let t0 = (lo[k] - origin[k]) / d[k];
            let t1 = (hi[k] - origin[k]) / d[k];
            near = max(near, min(t0, t1)); far = min(far, max(t0, t1));
        }
    }
    return select(miss, near, near <= far);`,
        rayTriangle: `
    let ab = right3(j+3) - lo; let ac = right3(j+6) - lo;
    let p = cross(d, ac); let det = dot(ab, p);
    if (det == 0.) { return miss; }
    let offset = origin - lo; let q = cross(offset, ab);
    let v = dot(offset, p) * sign(det); let w = dot(d, q) * sign(det);
    if (v < 0 || w < 0 || v + w > abs(det)) { return miss; }
    let t = dot(ac, q) / det;
    return select(miss, max(0.,t), t >= 0.);`,
        rayCapsule: `
    let hi = right3(j+3); let r = bitcast<f32>(b[j+6]);
    if (r < 0) { return miss; }
    let p = origin - lo; let ab = hi - lo; let height = length(ab);
    var best = ball(p, d, r);
    if (height == 0 || best == 0) { return best; }
    best = min(best, ball(origin - hi, d, r));
    let axis = ab / height; let h = dot(p, axis); let rate = dot(d, axis);
    let radial = p - h * axis; let velocity = d - rate * axis; let speed = length(velocity);
    if (h >= 0 && h <= height && length(radial) <= r) { return 0; }
    if (speed > 0) {
        let distance = ball(radial, velocity / speed, r);
        if (distance < miss) {
            let t = distance / speed; let level = h + rate * t;
            if (level >= 0 && level <= height) { best = min(best, t); }
        }
    }
    return best;`
      };
      masks = {
        sphereSphere: `let r = bitcast<f32>(a[i+3]); let s = bitcast<f32>(b[j+3]);
    let hit = r >= 0 && s >= 0 && length(x-y) <= r+s;`,
        sphereBox: `let hi = right3(j+3);
    let hit = all(y <= hi) && length(max(max(y-x,x-hi),vec3f(0))) <= bitcast<f32>(a[i+3]);`,
        boxBox: `let hi = left3(i+3); let top = right3(j+3);
    let hit = all(x <= hi) && all(y <= top) && all(x <= top) && all(y <= hi);`
      };
      triangle = `
fn edge(p: vec3f, u: vec3f, v: vec3f) -> vec3f {
    let axis = v - u; let d = dot(axis, axis); let s = dot(p-u, axis);
    if (d == 0 || s <= 0) { return u; }
    if (s >= d) { return v; }
    return u + axis * (s / d);
}
fn closest(p: vec3f, x: vec3f, y: vec3f, z: vec3f) -> vec3f {
    let ab = y-x; let ac = z-x; let ap = p-x; let n = cross(ab, ac); let nn = dot(n,n);
    let v = dot(cross(ap, ac), n); let w = dot(cross(ab, ap), n);
    if (nn > 0 && v >= 0 && w >= 0 && v+w <= nn) { return p - n * (dot(ap,n) / nn); }
    let s = edge(p,x,y); let t = edge(p,y,z); let u = edge(p,z,x);
    let ds = dot(s-p,s-p); let dt = dot(t-p,t-p); let du = dot(u-p,u-p);
    if (ds <= dt && ds <= du) { return s; }
    return select(u,t,dt <= du);
}
`;
      programs = /* @__PURE__ */ new Map();
    }
  });

  // src/compute/culling.ts
  var EyeVisibility;
  var init_culling = __esm({
    "src/compute/culling.ts"() {
      "use strict";
      init_runtime();
      EyeVisibility = Object.freeze({
        /** 双眼均不可见（0）。 */
        none: 0,
        /** 仅左眼可见（位 1）。 */
        left: 1,
        /** 仅右眼可见（位 2）。 */
        right: 2,
        /** 双眼均可见（位 3）。 */
        both: 3,
        /** `none` 的别名（0）。 */
        None: 0,
        /** `left` 的别名（1）。 */
        Left: 1,
        /** `right` 的别名（2）。 */
        Right: 2,
        /** `both` 的别名（3）。 */
        Both: 3
      });
    }
  });

  // src/xr/tracking.ts
  var init_tracking = __esm({
    "src/xr/tracking.ts"() {
      "use strict";
      init_matrix();
      init_quaternion();
      init_vector3();
    }
  });

  // src/compute/noise.ts
  var init_noise = __esm({
    "src/compute/noise.ts"() {
      "use strict";
      init_noise2();
      init_runtime();
    }
  });

  // src/noise.ts
  var init_noise2 = __esm({
    "src/noise.ts"() {
      "use strict";
      init_vector2();
      init_vector3();
      init_noise();
    }
  });

  // src/xr/camera.ts
  var init_camera = __esm({
    "src/xr/camera.ts"() {
      "use strict";
      init_ray();
      init_small_matrices();
      init_vector2();
      init_vector3();
    }
  });

  // benchmark/runner.ts
  var BenchmarkSuite = class {
    /**
     * 创建指定名称的基准测试套件。
     * @param name 套件名称。
     */
    constructor(name) {
      /** 套件名称。 */
      __publicField(this, "name");
      /** 该套件包含的测试用例列表。 */
      __publicField(this, "tests", []);
      this.name = name;
    }
    /**
     * 向当前套件追加一个测试用例。
     * @param name 测试用例名称。
     * @param fn 执行一次测试用例的同步函数。
     * @returns 当前套件实例，便于链式调用。
     */
    add(name, fn) {
      this.tests.push({ name, fn });
      return this;
    }
    /**
     * 依次测量套件内所有测试用例的每秒操作数。
     * @param onProgress 可选回调，每完成一个测试项时收到其结果。
     * @returns 解析为按测试顺序排列的基准结果列表的 Promise。
     */
    async run(onProgress) {
      const results = [];
      for (const test of this.tests) {
        let count = 100;
        let start = performance.now();
        for (let i = 0; i < count; i++) test.fn();
        let end = performance.now();
        let duration = end - start;
        if (duration === 0) duration = 1e-3;
        const batchSize = Math.max(100, Math.ceil(50 / duration * count));
        const targetTime = 500;
        let totalOps = 0;
        const runStart = performance.now();
        while (performance.now() - runStart < targetTime) {
          for (let i = 0; i < batchSize; i++) test.fn();
          totalOps += batchSize;
        }
        const runEnd = performance.now();
        const opsPerSecond = totalOps / (runEnd - runStart) * 1e3;
        const result = {
          suite: this.name,
          name: test.name,
          opsPerSecond
        };
        results.push(result);
        if (onProgress) onProgress(result);
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      return results;
    }
  };
  var suites = [];
  function suite(name, setup) {
    const s2 = new BenchmarkSuite(name);
    setup(s2);
    suites.push(s2);
  }

  // benchmark/suites/vector2.bench.ts
  init_vector2();
  init_matrix();
  init_quaternion();
  suite("Vector2", (s2) => {
    const v1 = new vector2_default(1, 2);
    const v2 = new vector2_default(3, 4);
    const result = vector2_default.zero;
    const m = matrix_default.identity;
    s2.add("constructor", () => {
      new vector2_default(1, 2);
    });
    s2.add("add", () => {
      vector2_default.add(v1, v2);
    });
    s2.add("add (result)", () => {
      vector2_default.add(v1, v2, result);
    });
    s2.add("subtract", () => {
      vector2_default.subtract(v1, v2);
    });
    s2.add("subtract (result)", () => {
      vector2_default.subtract(v1, v2, result);
    });
    s2.add("multiply (scalar)", () => {
      vector2_default.multiply(v1, 2);
    });
    s2.add("multiply (scalar) (result)", () => {
      vector2_default.multiply(v1, 2, result);
    });
    s2.add("dot", () => {
      vector2_default.dot(v1, v2);
    });
    s2.add("length", () => {
      v1.length();
    });
    s2.add("normalize", () => {
      vector2_default.normalize(v1);
    });
    s2.add("distance", () => {
      vector2_default.distance(v1, v2);
    });
    s2.add("transform (matrix)", () => {
      vector2_default.transform(v1, m);
    });
    s2.add("barycentric", () => {
      vector2_default.barycentric(v1, v2, v2, 0.5, 0.5);
    });
    s2.add("catmullRom", () => {
      vector2_default.catmullRom(v1, v2, v2, v1, 0.5);
    });
    s2.add("clamp", () => {
      vector2_default.clamp(v1, v2, v2);
    });
    s2.add("distanceSquared", () => {
      vector2_default.distanceSquared(v1, v2);
    });
    s2.add("divide (scalar)", () => {
      vector2_default.divide(v1, 2);
    });
    s2.add("divide (vector)", () => {
      vector2_default.divide(v1, v2);
    });
    s2.add("equals", () => {
      v1.equals(v2);
    });
    s2.add("hermite", () => {
      vector2_default.hermite(v1, v2, v2, v1, 0.5);
    });
    s2.add("lerp", () => {
      vector2_default.lerp(v1, v2, 0.5);
    });
    s2.add("max", () => {
      vector2_default.max(v1, v2);
    });
    s2.add("min", () => {
      vector2_default.min(v1, v2);
    });
    s2.add("multiply (vector)", () => {
      vector2_default.multiply(v1, v2);
    });
    s2.add("negate", () => {
      vector2_default.negate(v1);
    });
    s2.add("reflect", () => {
      vector2_default.reflect(v1, v2);
    });
    s2.add("smoothStep", () => {
      vector2_default.smoothStep(v1, v2, 0.5);
    });
    s2.add("transform (quaternion)", () => {
      vector2_default.transform(v1, quaternion_default.identity);
    });
    s2.add("transformNormal", () => {
      vector2_default.transformNormal(v1, m);
    });
  });

  // benchmark/suites/vector3.bench.ts
  init_vector3();
  init_matrix();
  init_quaternion();
  suite("Vector3", (s2) => {
    const v1 = new vector3_default(1, 2, 3);
    const v2 = new vector3_default(4, 5, 6);
    const result = vector3_default.zero;
    const m = matrix_default.identity;
    s2.add("constructor", () => {
      new vector3_default(1, 2, 3);
    });
    s2.add("add", () => {
      vector3_default.add(v1, v2);
    });
    s2.add("add (result)", () => {
      vector3_default.add(v1, v2, result);
    });
    s2.add("subtract", () => {
      vector3_default.subtract(v1, v2);
    });
    s2.add("subtract (result)", () => {
      vector3_default.subtract(v1, v2, result);
    });
    s2.add("multiply (scalar)", () => {
      vector3_default.multiply(v1, 2);
    });
    s2.add("multiply (scalar) (result)", () => {
      vector3_default.multiply(v1, 2, result);
    });
    s2.add("dot", () => {
      vector3_default.dot(v1, v2);
    });
    s2.add("cross", () => {
      vector3_default.cross(v1, v2);
    });
    s2.add("cross (result)", () => {
      vector3_default.cross(v1, v2, result);
    });
    s2.add("normalize", () => {
      vector3_default.normalize(v1);
    });
    s2.add("normalize (result)", () => {
      vector3_default.normalize(v1, result);
    });
    s2.add("transform (Matrix)", () => {
      vector3_default.transform(v1, m);
    });
    s2.add("transform (Matrix) (result)", () => {
      vector3_default.transform(v1, m, result);
    });
    s2.add("distance", () => {
      vector3_default.distance(v1, v2);
    });
    s2.add("barycentric", () => {
      vector3_default.barycentric(v1, v2, v2, 0.5, 0.5);
    });
    s2.add("catmullRom", () => {
      vector3_default.catmullRom(v1, v2, v2, v1, 0.5);
    });
    s2.add("clamp", () => {
      vector3_default.clamp(v1, v2, v2);
    });
    s2.add("distanceSquared", () => {
      vector3_default.distanceSquared(v1, v2);
    });
    s2.add("divide (scalar)", () => {
      vector3_default.divide(v1, 2);
    });
    s2.add("divide (vector)", () => {
      vector3_default.divide(v1, v2);
    });
    s2.add("equals", () => {
      v1.equals(v2);
    });
    s2.add("hermite", () => {
      vector3_default.hermite(v1, v2, v2, v1, 0.5);
    });
    s2.add("lerp", () => {
      vector3_default.lerp(v1, v2, 0.5);
    });
    s2.add("max", () => {
      vector3_default.max(v1, v2);
    });
    s2.add("min", () => {
      vector3_default.min(v1, v2);
    });
    s2.add("multiply (vector)", () => {
      vector3_default.multiply(v1, v2);
    });
    s2.add("negate", () => {
      vector3_default.negate(v1);
    });
    s2.add("reflect", () => {
      vector3_default.reflect(v1, v2);
    });
    s2.add("smoothStep", () => {
      vector3_default.smoothStep(v1, v2, 0.5);
    });
    s2.add("transform (quaternion)", () => {
      vector3_default.transform(v1, quaternion_default.identity);
    });
    s2.add("transformNormal", () => {
      vector3_default.transformNormal(v1, m);
    });
  });

  // benchmark/suites/vector4.bench.ts
  init_vector4();
  init_matrix();
  init_quaternion();
  suite("Vector4", (s2) => {
    const v1 = new vector4_default(1, 2, 3, 4);
    const v2 = new vector4_default(5, 6, 7, 8);
    const result = vector4_default.zero;
    const m = matrix_default.identity;
    s2.add("constructor", () => {
      new vector4_default(1, 2, 3, 4);
    });
    s2.add("add", () => {
      vector4_default.add(v1, v2);
    });
    s2.add("add (result)", () => {
      vector4_default.add(v1, v2, result);
    });
    s2.add("subtract", () => {
      vector4_default.subtract(v1, v2);
    });
    s2.add("subtract (result)", () => {
      vector4_default.subtract(v1, v2, result);
    });
    s2.add("multiply (scalar)", () => {
      vector4_default.multiply(v1, 2);
    });
    s2.add("multiply (scalar) (result)", () => {
      vector4_default.multiply(v1, 2, result);
    });
    s2.add("dot", () => {
      vector4_default.dot(v1, v2);
    });
    s2.add("length", () => {
      v1.length();
    });
    s2.add("normalize", () => {
      vector4_default.normalize(v1);
    });
    s2.add("distance", () => {
      vector4_default.distance(v1, v2);
    });
    s2.add("transform (matrix)", () => {
      vector4_default.transform(v1, m);
    });
    s2.add("barycentric", () => {
      vector4_default.barycentric(v1, v2, v2, 0.5, 0.5);
    });
    s2.add("catmullRom", () => {
      vector4_default.catmullRom(v1, v2, v2, v1, 0.5);
    });
    s2.add("clamp", () => {
      vector4_default.clamp(v1, v2, v2);
    });
    s2.add("distanceSquared", () => {
      vector4_default.distanceSquared(v1, v2);
    });
    s2.add("divide (scalar)", () => {
      vector4_default.divide(v1, 2);
    });
    s2.add("divide (vector)", () => {
      vector4_default.divide(v1, v2);
    });
    s2.add("equals", () => {
      v1.equals(v2);
    });
    s2.add("hermite", () => {
      vector4_default.hermite(v1, v2, v2, v1, 0.5);
    });
    s2.add("lerp", () => {
      vector4_default.lerp(v1, v2, 0.5);
    });
    s2.add("max", () => {
      vector4_default.max(v1, v2);
    });
    s2.add("min", () => {
      vector4_default.min(v1, v2);
    });
    s2.add("multiply (vector)", () => {
      vector4_default.multiply(v1, v2);
    });
    s2.add("negate", () => {
      vector4_default.negate(v1);
    });
    s2.add("smoothStep", () => {
      vector4_default.smoothStep(v1, v2, 0.5);
    });
    s2.add("transform (quaternion)", () => {
      vector4_default.transform(v1, quaternion_default.identity);
    });
  });

  // benchmark/suites/matrix.bench.ts
  init_matrix();
  init_vector3();
  init_plane();
  init_quaternion();
  suite("Matrix", (s2) => {
    const m1 = matrix_default.identity;
    const m2 = matrix_default.createTranslation(new vector3_default(10, 20, 30));
    const v2 = new vector3_default(1, 2, 3);
    const result = new matrix_default();
    const plane = new plane_default(new vector3_default(0, 1, 0), 0);
    s2.add("multiply", () => {
      matrix_default.multiply(m1, m2);
    });
    s2.add("multiplyWithResult", () => {
      matrix_default.multiply(m1, m2, result);
    });
    s2.add("invert", () => {
      matrix_default.invert(m2);
    });
    s2.add("invertWithResult", () => {
      matrix_default.invert(m2, result);
    });
    s2.add("transpose", () => {
      matrix_default.transpose(m2);
    });
    s2.add("transposeWithResult", () => {
      matrix_default.transpose(m2, result);
    });
    s2.add("createLookAt", () => {
      matrix_default.createLookAt(new vector3_default(0, 0, 10), vector3_default.zero, vector3_default.up);
    });
    s2.add("createLookAtWithResult", () => {
      matrix_default.createLookAt(new vector3_default(0, 0, 10), vector3_default.zero, vector3_default.up, result);
    });
    s2.add("createPerspectiveFieldOfView", () => {
      matrix_default.createPerspectiveFieldOfView(Math.PI / 4, 1.33, 0.1, 1e3);
    });
    s2.add("createPerspectiveFieldOfViewWithResult", () => {
      matrix_default.createPerspectiveFieldOfView(Math.PI / 4, 1.33, 0.1, 1e3, result);
    });
    s2.add("createWorld", () => {
      matrix_default.createWorld(new vector3_default(10, 20, 30), vector3_default.forward, vector3_default.up);
    });
    s2.add("createWorldWithResult", () => {
      matrix_default.createWorld(new vector3_default(10, 20, 30), vector3_default.forward, vector3_default.up, result);
    });
    s2.add("createReflection", () => {
      matrix_default.createReflection(plane);
    });
    s2.add("createReflectionWithResult", () => {
      matrix_default.createReflection(plane, result);
    });
    s2.add("createFromYawPitchRoll", () => {
      matrix_default.createFromYawPitchRoll(1, 2, 3);
    });
    s2.add("createFromYawPitchRollWithResult", () => {
      matrix_default.createFromYawPitchRoll(1, 2, 3, result);
    });
    s2.add("createBillboard", () => {
      matrix_default.createBillboard(new vector3_default(10, 20, 30), new vector3_default(0, 0, 0), vector3_default.up, null);
    });
    s2.add("createBillboardWithResult", () => {
      matrix_default.createBillboard(new vector3_default(10, 20, 30), new vector3_default(0, 0, 0), vector3_default.up, null, result);
    });
    s2.add("createConstrainedBillboard", () => {
      matrix_default.createConstrainedBillboard(new vector3_default(10, 20, 30), new vector3_default(0, 0, 0), vector3_default.up, null, null);
    });
    s2.add("createConstrainedBillboardWithResult", () => {
      matrix_default.createConstrainedBillboard(new vector3_default(10, 20, 30), new vector3_default(0, 0, 0), vector3_default.up, null, null, result);
    });
    s2.add("add", () => {
      matrix_default.add(m1, m2);
    });
    s2.add("createFromAxisAngle", () => {
      matrix_default.createFromAxisAngle(vector3_default.up, Math.PI / 4);
    });
    s2.add("createFromQuaternion", () => {
      matrix_default.createFromQuaternion(quaternion_default.identity);
    });
    s2.add("createOrthographic", () => {
      matrix_default.createOrthographic(800, 600, 0.1, 1e3);
    });
    s2.add("createOrthographicOffCenter", () => {
      matrix_default.createOrthographicOffCenter(0, 800, 600, 0, 0.1, 1e3);
    });
    s2.add("createPerspective", () => {
      matrix_default.createPerspective(800, 600, 0.1, 1e3);
    });
    s2.add("createPerspectiveOffCenter", () => {
      matrix_default.createPerspectiveOffCenter(0, 800, 600, 0, 0.1, 1e3);
    });
    s2.add("createRotationX", () => {
      matrix_default.createRotationX(Math.PI / 4);
    });
    s2.add("createRotationY", () => {
      matrix_default.createRotationY(Math.PI / 4);
    });
    s2.add("createRotationZ", () => {
      matrix_default.createRotationZ(Math.PI / 4);
    });
    s2.add("createScale", () => {
      matrix_default.createScale(new vector3_default(2, 2, 2));
    });
    s2.add("createShadow", () => {
      matrix_default.createShadow(vector3_default.up, plane);
    });
    s2.add("createTranslation", () => {
      matrix_default.createTranslation(new vector3_default(10, 20, 30));
    });
    s2.add("decompose", () => {
      m2.decompose(new vector3_default(), new quaternion_default(), new vector3_default());
    });
    s2.add("determinant", () => {
      m2.determinant();
    });
    s2.add("divide", () => {
      matrix_default.divide(m1, m2);
    });
    s2.add("equals", () => {
      m1.equals(m2);
    });
    s2.add("lerp", () => {
      matrix_default.lerp(m1, m2, 0.5);
    });
    s2.add("negate", () => {
      matrix_default.negate(m1);
    });
    s2.add("subtract", () => {
      matrix_default.subtract(m1, m2);
    });
    s2.add("transform (quaternion)", () => {
      matrix_default.transform(m1, quaternion_default.identity);
    });
  });

  // benchmark/suites/quaternion.bench.ts
  init_quaternion();
  init_vector3();
  init_matrix();
  suite("Quaternion", (s2) => {
    const q1 = quaternion_default.identity;
    const q22 = quaternion_default.createFromAxisAngle(vector3_default.unitY, Math.PI / 2);
    s2.add("multiply", () => {
      quaternion_default.multiply(q1, q22);
    });
    s2.add("slerp", () => {
      quaternion_default.slerp(q1, q22, 0.5);
    });
    s2.add("lerp", () => {
      quaternion_default.lerp(q1, q22, 0.5);
    });
    s2.add("inverse", () => {
      quaternion_default.inverse(q22);
    });
    s2.add("add", () => {
      quaternion_default.add(q1, q22);
    });
    s2.add("concatenate", () => {
      quaternion_default.concatenate(q1, q22);
    });
    s2.add("conjugate", () => {
      quaternion_default.conjugate(q22);
    });
    s2.add("createFromAxisAngle", () => {
      quaternion_default.createFromAxisAngle(vector3_default.up, Math.PI / 4);
    });
    s2.add("createFromRotationMatrix", () => {
      quaternion_default.createFromRotationMatrix(matrix_default.identity);
    });
    s2.add("createFromYawPitchRoll", () => {
      quaternion_default.createFromYawPitchRoll(1, 2, 3);
    });
    s2.add("divide", () => {
      quaternion_default.divide(q1, q22);
    });
    s2.add("dot", () => {
      quaternion_default.dot(q1, q22);
    });
    s2.add("equals", () => {
      q1.equals(q22);
    });
    s2.add("negate", () => {
      quaternion_default.negate(q1);
    });
    s2.add("normalize", () => {
      quaternion_default.normalize(q22);
    });
    s2.add("subtract", () => {
      quaternion_default.subtract(q1, q22);
    });
  });

  // benchmark/suites/plane.bench.ts
  init_plane();
  init_vector3();
  init_vector4();
  init_matrix();
  init_quaternion();
  init_bounding_box();
  init_bounding_frustum();
  init_bounding_sphere();
  suite("Plane", (s2) => {
    const p = new plane_default(0, 1, 0, 10);
    const v3 = new vector3_default(1, 2, 3);
    const v4 = new vector4_default(1, 2, 3, 1);
    s2.add("dot", () => {
      p.dot(v4);
    });
    s2.add("dotCoordinate", () => {
      p.dotCoordinate(v3);
    });
    s2.add("dotNormal", () => {
      p.dotNormal(v3);
    });
    s2.add("normalize", () => {
      plane_default.normalize(p);
    });
    s2.add("transform (matrix)", () => {
      plane_default.transform(p, matrix_default.identity);
    });
    s2.add("transform (quaternion)", () => {
      plane_default.transform(p, quaternion_default.identity);
    });
    s2.add("intersects (box)", () => {
      p.intersects(new bounding_box_default(vector3_default.zero, vector3_default.one));
    });
    s2.add("intersects (frustum)", () => {
      p.intersects(new BoundingFrustum(matrix_default.identity));
    });
    s2.add("intersects (sphere)", () => {
      p.intersects(new bounding_sphere_default(vector3_default.zero, 1));
    });
    s2.add("intersects (point)", () => {
      p.intersects(vector3_default.zero);
    });
  });

  // benchmark/suites/bounding-box.bench.ts
  init_list();
  init_bounding_box();
  init_bounding_sphere();
  init_vector3();
  init_ray();
  init_bounding_frustum();
  init_plane();
  init_matrix();
  suite("BoundingBox", (s2) => {
    const box1 = new bounding_box_default(new vector3_default(0, 0, 0), new vector3_default(10, 10, 10));
    const box2 = new bounding_box_default(new vector3_default(5, 5, 5), new vector3_default(15, 15, 15));
    const sphere2 = new bounding_sphere_default(new vector3_default(5, 5, 5), 5);
    const point = new vector3_default(5, 5, 5);
    const ray = new Ray(new vector3_default(-5, 5, 5), new vector3_default(1, 0, 0));
    s2.add("constructor", () => {
      new bounding_box_default(new vector3_default(0, 0, 0), new vector3_default(10, 10, 10));
    });
    s2.add("intersects (box)", () => {
      box1.intersects(box2);
    });
    s2.add("intersects (sphere)", () => {
      box1.intersects(sphere2);
    });
    s2.add("intersects (ray)", () => {
      box1.intersects(ray);
    });
    s2.add("contains (box)", () => {
      box1.contains(box2);
    });
    s2.add("contains (sphere)", () => {
      box1.contains(sphere2);
    });
    s2.add("contains (point)", () => {
      box1.contains(point);
    });
    s2.add("createMerged", () => {
      bounding_box_default.createMerged(box1, box2);
    });
    s2.add("createFromPoints", () => {
      const points = new re(vector3_default);
      points.add(vector3_default.zero);
      points.add(vector3_default.one);
      bounding_box_default.createFromPoints(points);
    });
    s2.add("createFromSphere", () => {
      bounding_box_default.createFromSphere(sphere2);
    });
    s2.add("contains (frustum)", () => {
      box1.contains(new BoundingFrustum(matrix_default.identity));
    });
    s2.add("intersects (frustum)", () => {
      box1.intersects(new BoundingFrustum(matrix_default.identity));
    });
    s2.add("intersects (plane)", () => {
      box1.intersects(new plane_default(vector3_default.up, 0));
    });
    s2.add("equals", () => {
      box1.equals(box2);
    });
    s2.add("getCorners", () => {
      box1.getCorners();
    });
  });

  // benchmark/suites/bounding-frustum.bench.ts
  init_bounding_frustum();
  init_matrix();
  init_bounding_box();
  init_bounding_sphere();
  init_vector3();
  init_ray();
  init_plane();
  suite("BoundingFrustum", (s2) => {
    const view2 = matrix_default.createLookAt(new vector3_default(0, 0, 10), vector3_default.zero, vector3_default.up);
    const projection = matrix_default.createPerspectiveFieldOfView(Math.PI / 4, 1, 1, 100);
    const viewProjection = matrix_default.multiply(view2, projection);
    const frustum = new BoundingFrustum(viewProjection);
    const box = new bounding_box_default(new vector3_default(-1, -1, -1), new vector3_default(1, 1, 1));
    const sphere2 = new bounding_sphere_default(vector3_default.zero, 1);
    const point = vector3_default.zero;
    const ray = new Ray(new vector3_default(0, 0, 20), new vector3_default(0, 0, -1));
    s2.add("constructor", () => {
      new BoundingFrustum(viewProjection);
    });
    s2.add("contains (box)", () => {
      frustum.contains(box);
    });
    s2.add("contains (sphere)", () => {
      frustum.contains(sphere2);
    });
    s2.add("contains (point)", () => {
      frustum.contains(point);
    });
    s2.add("intersects (box)", () => {
      frustum.intersects(box);
    });
    s2.add("intersects (sphere)", () => {
      frustum.intersects(sphere2);
    });
    s2.add("intersects (ray)", () => {
      frustum.intersects(ray);
    });
    s2.add("contains (frustum)", () => {
      frustum.contains(frustum);
    });
    s2.add("intersects (frustum)", () => {
      frustum.intersects(frustum);
    });
    s2.add("intersects (plane)", () => {
      frustum.intersects(new plane_default(vector3_default.up, 0));
    });
    s2.add("equals", () => {
      frustum.equals(frustum);
    });
    s2.add("getCorners", () => {
      frustum.getCorners();
    });
  });

  // benchmark/suites/bounding-sphere.bench.ts
  init_list();
  init_bounding_sphere();
  init_bounding_box();
  init_vector3();
  init_ray();
  init_bounding_frustum();
  init_plane();
  init_matrix();
  suite("BoundingSphere", (s2) => {
    const sphere1 = new bounding_sphere_default(new vector3_default(0, 0, 0), 10);
    const sphere2 = new bounding_sphere_default(new vector3_default(5, 0, 0), 10);
    const box = new bounding_box_default(new vector3_default(0, 0, 0), new vector3_default(10, 10, 10));
    const point = new vector3_default(5, 5, 5);
    const ray = new Ray(new vector3_default(-20, 0, 0), new vector3_default(1, 0, 0));
    s2.add("constructor", () => {
      new bounding_sphere_default(new vector3_default(0, 0, 0), 10);
    });
    s2.add("intersects (sphere)", () => {
      sphere1.intersects(sphere2);
    });
    s2.add("intersects (box)", () => {
      sphere1.intersects(box);
    });
    s2.add("intersects (ray)", () => {
      sphere1.intersects(ray);
    });
    s2.add("contains (sphere)", () => {
      sphere1.contains(sphere2);
    });
    s2.add("contains (box)", () => {
      sphere1.contains(box);
    });
    s2.add("contains (point)", () => {
      sphere1.contains(point);
    });
    s2.add("createMerged", () => {
      bounding_sphere_default.createMerged(sphere1, sphere2);
    });
    s2.add("createFromBoundingBox", () => {
      bounding_sphere_default.createFromBoundingBox(box);
    });
    s2.add("createFromFrustum", () => {
      bounding_sphere_default.createFromFrustum(new BoundingFrustum(matrix_default.identity));
    });
    s2.add("createFromPoints", () => {
      const points = new re(vector3_default);
      points.add(vector3_default.zero);
      points.add(vector3_default.one);
      bounding_sphere_default.createFromPoints(points);
    });
    s2.add("contains (frustum)", () => {
      sphere1.contains(new BoundingFrustum(matrix_default.identity));
    });
    s2.add("intersects (frustum)", () => {
      sphere1.intersects(new BoundingFrustum(matrix_default.identity));
    });
    s2.add("intersects (plane)", () => {
      sphere1.intersects(new plane_default(vector3_default.up, 0));
    });
    s2.add("equals", () => {
      sphere1.equals(sphere2);
    });
    s2.add("transform (matrix)", () => {
      sphere1.transform(matrix_default.identity);
    });
  });

  // benchmark/suites/ray.bench.ts
  init_ray();
  init_vector3();
  init_bounding_box();
  init_bounding_sphere();
  init_plane();
  init_bounding_frustum();
  init_matrix();
  suite("Ray", (s2) => {
    const ray = new Ray(new vector3_default(0, 0, 0), new vector3_default(0, 0, 1));
    const box = new bounding_box_default(new vector3_default(-5, -5, 5), new vector3_default(5, 5, 15));
    const sphere2 = new bounding_sphere_default(new vector3_default(0, 0, 10), 5);
    const plane = new plane_default(new vector3_default(0, 0, 1), -10);
    s2.add("constructor", () => {
      new Ray(new vector3_default(0, 0, 0), new vector3_default(0, 0, 1));
    });
    s2.add("intersects (box)", () => {
      ray.intersects(box);
    });
    s2.add("intersects (sphere)", () => {
      ray.intersects(sphere2);
    });
    s2.add("intersects (plane)", () => {
      ray.intersects(plane);
    });
    s2.add("intersects (frustum)", () => {
      ray.intersects(new BoundingFrustum(matrix_default.identity));
    });
    s2.add("equals", () => {
      ray.equals(new Ray(vector3_default.zero, vector3_default.forward));
    });
  });

  // src/rectangle.ts
  init_jyostudio_overload_bindings();
  init_dist();
  init_decorator();

  // src/point.ts
  init_dist();
  init_decorator();
  var CONSTRUCTOR_SYMBOL11 = /* @__PURE__ */ Symbol("constructor");
  var _y_dec5, _x_dec5, _x5, _init11, _y5;
  var _Point = class _Point {
    /**
     * 按重载签名分发构造参数，并写入点的初始坐标。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params) {
      __runInitializers(_init11, 5, this);
      /**
       * 当前点的 x 轴坐标。
       */
      __privateAdd(this, _x5, 0);
      /**
       * 当前点的 y 轴坐标。
       */
      __privateAdd(this, _y5, 0);
      _Point[CONSTRUCTOR_SYMBOL11].apply(this, params);
    }
    /**
     * 返回位于原点的点 `(0, 0)`。
     * @returns 坐标为 `(0, 0)` 的新 Point 实例。
     */
    static get zero() {
      return new _Point(0, 0);
    }
    /**
     * 获取 Point 的 x 方向坐标。
     * @returns 当前点的 x 坐标（32 位有符号整数）。
     */
    get x() {
      return __privateGet(this, _x5);
    }
    set x(value) {
      __privateSet(this, _x5, value | 0);
    }
    /**
     * 获取 Point 的 y 方向坐标。
     * @returns 当前点的 y 坐标（32 位有符号整数）。
     */
    get y() {
      return __privateGet(this, _y5);
    }
    set y(value) {
      __privateSet(this, _y5, value | 0);
    }
    /**
     * 结构化构造入口，返回位于原点的新 Point 实例。
     * @returns 坐标为 `(0, 0)` 的 Point 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"]() {
      return _Point.zero;
    }
    /**
     * 配置按参数数量和类型分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    static [(_x_dec5 = [Nn(Number)], _y_dec5 = [Nn(Number)], CONSTRUCTOR_SYMBOL11)](...params) {
      _Point[CONSTRUCTOR_SYMBOL11] = St().add([], function() {
      }).add([Number, Number], function(x2, y) {
        this.x = x2;
        this.y = y;
      }).compile();
      return _Point[CONSTRUCTOR_SYMBOL11].apply(this, params);
    }
    /**
     * 按 x、y 的顺序遍历点的坐标。
     * @returns 依次产出 x、y 坐标的迭代器。
     */
    *[Symbol.iterator]() {
      yield __privateGet(this, _x5);
      yield __privateGet(this, _y5);
    }
    /**
     * 按重载签名分发静态取反运算。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个坐标分别取反后的新 Point。
     */
    static ["-"](...params) {
      _Point["-"] = St([_Point], function(other) {
        return new _Point(-other.x, -other.y);
      }).compile();
      return _Point["-"].apply(this, params);
    }
    /**
     * 按重载签名分发当前点的加法运算。
     * @param params 按重载签名接收的实参列表。
     * @returns 对应坐标相加后的新 Point。
     */
    ["+"](...params) {
      _Point.prototype["+"] = St([_Point], function(other) {
        return new _Point(__privateGet(this, _x5) + __privateGet(other, _x5), __privateGet(this, _y5) + __privateGet(other, _y5));
      }).compile();
      return _Point.prototype["+"].apply(this, params);
    }
    /**
     * 按重载签名分发当前点的减法运算。
     * @param params 按重载签名接收的实参列表。
     * @returns 对应坐标相减后的新 Point。
     */
    ["-"](...params) {
      _Point.prototype["-"] = St([_Point], function(other) {
        return new _Point(__privateGet(this, _x5) - __privateGet(other, _x5), __privateGet(this, _y5) - __privateGet(other, _y5));
      }).compile();
      return _Point.prototype["-"].apply(this, params);
    }
    /**
     * 按重载签名分发当前点的乘法运算；运行时同时支持传入单个数值标量，将两个坐标分别乘以该标量。
     * @param params 按重载签名接收的实参列表。
     * @returns 逐分量相乘或按标量缩放后的新 Point。
     */
    ["*"](...params) {
      _Point.prototype["*"] = St().add([Number], function(scalar) {
        return new _Point(__privateGet(this, _x5) * scalar, __privateGet(this, _y5) * scalar);
      }).add([_Point], function(other) {
        return new _Point(__privateGet(this, _x5) * __privateGet(other, _x5), __privateGet(this, _y5) * __privateGet(other, _y5));
      }).compile();
      return _Point.prototype["*"].apply(this, params);
    }
    /**
     * 按重载签名分发当前点的除法运算；运行时同时支持传入单个数值标量，将两个坐标分别除以该标量。
     * @param params 按重载签名接收的实参列表。
     * @returns 逐分量相除或按标量缩放后的新 Point。
     */
    ["/"](...params) {
      _Point.prototype["/"] = St().add([Number], function(scalar) {
        return new _Point(__privateGet(this, _x5) / scalar, __privateGet(this, _y5) / scalar);
      }).add([_Point], function(other) {
        return new _Point(__privateGet(this, _x5) / other.x, __privateGet(this, _y5) / other.y);
      }).compile();
      return _Point.prototype["/"].apply(this, params);
    }
    /**
     * 通过 `equals` 判断当前点与指定点是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 坐标相等时返回 `true`；实参不是 `Point` 时返回 `false`。
     */
    ["=="](...params) {
      _Point.prototype["=="] = St([_Point], function(other) {
        return this.equals(other);
      }).any(() => false).compile();
      return _Point.prototype["=="].apply(this, params);
    }
    /**
     * 通过取反 `equals` 的结果判断当前点与指定点是否不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 坐标不相等时返回 `true`；实参不是 `Point` 时返回 `true`。
     */
    ["!="](...params) {
      _Point.prototype["!="] = St([_Point], function(other) {
        return !this.equals(other);
      }).any(() => true).compile();
      return _Point.prototype["!="].apply(this, params);
    }
    /**
     * 比较当前点与指定点的存储坐标是否严格相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个坐标均相等时返回 `true`；实参不是 `Point` 时返回 `false`。
     */
    equals(...params) {
      _Point.prototype.equals = St([_Point], function(other) {
        return __privateGet(this, _x5) === __privateGet(other, _x5) && __privateGet(this, _y5) === __privateGet(other, _y5);
      }).any(() => false).compile();
      return _Point.prototype.equals.apply(this, params);
    }
    /**
     * 通过 JSON 序列化生成当前点的字符串表示。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前点的 JSON 字符串。
     */
    toString(...params) {
      _Point.prototype.toString = St([], function() {
        return JSON.stringify(this);
      }).compile();
      return _Point.prototype.toString.apply(this, params);
    }
    /**
     * 返回当前 Point 的 JSON 表示形式。
     * @returns 包含 x、y 坐标字段的普通对象。
     */
    toJSON() {
      return {
        /** 当前点的 x 轴坐标。 */
        x: this.x,
        /** 当前点的 y 轴坐标。 */
        y: this.y
      };
    }
  };
  _init11 = __decoratorStart(null);
  _x5 = new WeakMap();
  _y5 = new WeakMap();
  __decorateElement(_init11, 3, "x", _x_dec5, _Point);
  __decorateElement(_init11, 3, "y", _y_dec5, _Point);
  __decoratorMetadata(_init11, _Point);
  var Point = _Point;

  // src/rectangle.ts
  var CONSTRUCTOR_SYMBOL12 = /* @__PURE__ */ Symbol("constructor");
  function __jyoGuard13(self, current, a0, a1, a2) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "30:Rectangle.union" && slot[1](1, arguments);
    return Reflect.apply(kernel || current, self, [a0, a1, a2]);
  }
  var _size_dec, _location_dec, _height_dec, _width_dec, _y_dec6, _x_dec6, _x6, _init12, _y6, _width, _height;
  var _Rectangle = class _Rectangle {
    /**
     * 按重载签名转发构造参数，初始化新的 Rectangle 实例。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params) {
      __runInitializers(_init12, 5, this);
      /**
       * 矩形的 x 方向坐标。
       */
      __privateAdd(this, _x6, 0);
      /**
       * 矩形的 y 方向坐标。
       */
      __privateAdd(this, _y6, 0);
      /**
       * 矩形的宽度。
       */
      __privateAdd(this, _width, 0);
      /**
       * 矩形的高度。
       */
      __privateAdd(this, _height, 0);
      _Rectangle[CONSTRUCTOR_SYMBOL12].apply(this, params);
    }
    /**
     * 返回所有值均设置为零的 Rectangle。
     * @returns 一个新的空 Rectangle 实例，其 x、y、width、height 均为 0。
     */
    static get empty() {
      return new _Rectangle();
    }
    /**
     * 获取矩形的 x 方向坐标。
     * @returns 矩形左边界的 x 坐标（32 位整数）。
     */
    get x() {
      return __privateGet(this, _x6);
    }
    set x(value) {
      __privateSet(this, _x6, value | 0);
    }
    /**
     * 获取矩形的 y 方向坐标。
     * @returns 矩形顶部的 y 坐标（32 位整数）。
     */
    get y() {
      return __privateGet(this, _y6);
    }
    set y(value) {
      __privateSet(this, _y6, value | 0);
    }
    /**
     * 获取矩形的宽度。
     * @returns 矩形的宽度（32 位整数）。
     */
    get width() {
      return __privateGet(this, _width);
    }
    set width(value) {
      __privateSet(this, _width, value | 0);
    }
    /**
     * 获取矩形的高度。
     * @returns 矩形的高度（32 位整数）。
     */
    get height() {
      return __privateGet(this, _height);
    }
    set height(value) {
      __privateSet(this, _height, value | 0);
    }
    /**
     * 获取矩形的位置。
     * @returns 根据矩形左上角坐标新建的 Point 实例。
     */
    get location() {
      return new Point(__privateGet(this, _x6), __privateGet(this, _y6));
    }
    set location(value) {
      __privateSet(this, _x6, value.x | 0);
      __privateSet(this, _y6, value.y | 0);
    }
    /**
     * 获取矩形的大小。
     * @returns 根据矩形宽度和高度新建的 Point 实例。
     */
    get size() {
      return new Point(__privateGet(this, _width), __privateGet(this, _height));
    }
    set size(value) {
      __privateSet(this, _width, value.x | 0);
      __privateSet(this, _height, value.y | 0);
    }
    /**
     * 获取一个指示 Rectangle 是否为空的值。
     * @returns 当 x、y、width、height 全部为 0 时返回 true，否则返回 false。
     */
    get isEmpty() {
      return !__privateGet(this, _x6) && !__privateGet(this, _y6) && !__privateGet(this, _width) && !__privateGet(this, _height);
    }
    /**
     * 返回矩形底部的 y 方向坐标。
     * @returns 矩形底边的 y 坐标，即 y + height。
     */
    get bottom() {
      return __privateGet(this, _y6) + __privateGet(this, _height);
    }
    /**
     * 获取指定矩形中心的 Point。
     * @returns 位于矩形中心 (x + width / 2, y + height / 2) 的新 Point 实例。
     */
    get center() {
      return new Point(__privateGet(this, _x6) + __privateGet(this, _width) / 2, __privateGet(this, _y6) + __privateGet(this, _height) / 2);
    }
    /**
     * 返回矩形左边的 x 方向坐标。
     * @returns 矩形左边界的 x 坐标，即 x。
     */
    get left() {
      return __privateGet(this, _x6);
    }
    /**
     * 返回矩形右侧的 x 方向坐标。
     * @returns 矩形右边界的 x 坐标，即 x + width。
     */
    get right() {
      return __privateGet(this, _x6) + __privateGet(this, _width);
    }
    /**
     * 返回矩形顶部的 y 方向坐标。
     * @returns 矩形顶边的 y 坐标，即 y。
     */
    get top() {
      return __privateGet(this, _y6);
    }
    /**
     * 结构化构造函数。
     * @returns 一个新的空 Rectangle 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"]() {
      return _Rectangle.empty;
    }
    /**
     * 构造重载分派器，按参数类型选择无参或四数值构造方式。
     * @param params 按重载签名接收的实参列表。
     */
    static [(_x_dec6 = [Nn(Number)], _y_dec6 = [Nn(Number)], _width_dec = [Nn(Number)], _height_dec = [Nn(Number)], _location_dec = [An(() => Point)], _size_dec = [An(() => Point)], CONSTRUCTOR_SYMBOL12)](...params) {
      _Rectangle[CONSTRUCTOR_SYMBOL12] = St().add([], function() {
      }).add([Number, Number, Number, Number], function(x2, y, width, height) {
        this.x = x2;
        this.y = y;
        this.width = width;
        this.height = height;
      }).compile();
      return _Rectangle[CONSTRUCTOR_SYMBOL12].apply(this, params);
    }
    /**
     * 按 x、y、width、height 的顺序迭代矩形的四个分量。
     * @returns 依次产出 x、y、width、height 的迭代器。
     */
    *[Symbol.iterator]() {
      yield __privateGet(this, _x6);
      yield __privateGet(this, _y6);
      yield __privateGet(this, _width);
      yield __privateGet(this, _height);
    }
    /**
     * 相等运算符重载实现，将实参转发给 `equals` 进行比较。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 Rectangle 是否相等。
     */
    ["=="](...params) {
      _Rectangle.prototype["=="] = St([_Rectangle], function(other) {
        return this.equals(other);
      }).compile();
      return _Rectangle.prototype["=="].apply(this, params);
    }
    /**
     * 不等运算符重载实现，将实参转发给 `equals` 后取反；非 Rectangle 参数返回 true。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个 Rectangle 是否不相等。
     */
    ["!="](...params) {
      _Rectangle.prototype["!="] = St([_Rectangle], function(other) {
        return !this.equals(other);
      }).any(() => true).compile();
      return _Rectangle.prototype["!="].apply(this, params);
    }
    /**
     * 包含关系重载实现，按参数类型分派到坐标、Point 或 Rectangle 的包含判断。
     * @param params 按重载签名接收的实参列表。
     * @returns 包含判断结果。
     */
    contains(...params) {
      _Rectangle.prototype.contains = St().add([Number, Number], function(x2, y) {
        const withinXBounds = __privateGet(this, _x6) <= x2 && x2 < __privateGet(this, _x6) + __privateGet(this, _width);
        const withinYBounds = __privateGet(this, _y6) <= y && y < __privateGet(this, _y6) + __privateGet(this, _height);
        return withinXBounds && withinYBounds;
      }).add([Point], function(value) {
        const withinXBounds = __privateGet(this, _x6) <= value.x && value.x < __privateGet(this, _x6) + __privateGet(this, _width);
        const withinYBounds = __privateGet(this, _y6) <= value.y && value.y < __privateGet(this, _y6) + __privateGet(this, _height);
        return withinXBounds && withinYBounds;
      }).add([_Rectangle], function(value) {
        const isXWithinBounds = __privateGet(this, _x6) <= __privateGet(value, _x6) && __privateGet(value, _x6) + __privateGet(value, _width) <= __privateGet(this, _x6) + __privateGet(this, _width);
        const isYWithinBounds = __privateGet(this, _y6) <= __privateGet(value, _y6) && __privateGet(value, _y6) + __privateGet(value, _height) <= __privateGet(this, _y6) + __privateGet(this, _height);
        return isXWithinBounds && isYWithinBounds;
      }).compile();
      return _Rectangle.prototype.contains.apply(this, params);
    }
    /**
     * 相等比较重载实现，按参数类型分派；非 Rectangle 参数返回 false。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定的 Rectangle 是否等于当前 Rectangle。
     */
    equals(...params) {
      _Rectangle.prototype.equals = St([_Rectangle], function(other) {
        const x2 = __privateGet(other, _x6), y = __privateGet(other, _y6), width = __privateGet(other, _width), height = __privateGet(other, _height);
        return __privateGet(this, _x6) === x2 && __privateGet(this, _y6) === y && __privateGet(this, _width) === width && __privateGet(this, _height) === height;
      }).any(() => false).compile();
      return _Rectangle.prototype.equals.apply(this, params);
    }
    /**
     * 膨胀操作重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 无返回值（返回 `undefined`）。
     */
    inflate(...params) {
      _Rectangle.prototype.inflate = St([Number, Number], function(horizontalAmount, verticalAmount) {
        this.x -= horizontalAmount;
        this.y -= verticalAmount;
        this.width += horizontalAmount * 2;
        this.height += verticalAmount * 2;
      }).compile();
      return _Rectangle.prototype.inflate.apply(this, params);
    }
    /**
     * 相交判断重载实现，按参数类型分派到已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 是否相交。
     */
    intersects(...params) {
      _Rectangle.prototype.intersects = St().add([_Rectangle], function(value) {
        const left = value.left, right = value.right, top = value.top, bottom = value.bottom;
        const thisLeft = this.left, thisRight = this.right, thisTop = this.top, thisBottom = this.bottom;
        return left < thisRight && thisLeft < right && top < thisBottom && thisTop < bottom;
      }).compile();
      return _Rectangle.prototype.intersects.apply(this, params);
    }
    /**
     * 偏移重载实现，按参数类型分派到坐标或 Point 重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 无返回值（返回 `undefined`）。
     */
    offset(...params) {
      _Rectangle.prototype.offset = St().add([Number, Number], function(offsetX, offsetY) {
        this.x += offsetX;
        this.y += offsetY;
      }).add([Point], function(amount) {
        this.x += amount.x;
        this.y += amount.y;
      }).compile();
      return _Rectangle.prototype.offset.apply(this, params);
    }
    /**
     * 字符串转换重载实现，将实参转发给已编译的重载。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前 Rectangle 的 JSON 字符串表示。
     */
    toString(...params) {
      _Rectangle.prototype.toString = St([], function() {
        return JSON.stringify(this);
      }).compile();
      return _Rectangle.prototype.toString.apply(this, params);
    }
    /**
     * 返回当前 Rectangle 的 JSON 表示形式。
     * @returns 包含 x、y、width 和 height 字段的普通对象，供 `JSON.stringify` 序列化使用。
     */
    toJSON() {
      return {
        /** 矩形左上角的 x 坐标。 */
        x: __privateGet(this, _x6),
        /** 矩形左上角的 y 坐标。 */
        y: __privateGet(this, _y6),
        /** 矩形的宽度。 */
        width: __privateGet(this, _width),
        /** 矩形的高度。 */
        height: __privateGet(this, _height)
      };
    }
  };
  _init12 = __decoratorStart(null);
  _x6 = new WeakMap();
  _y6 = new WeakMap();
  _width = new WeakMap();
  _height = new WeakMap();
  __decorateElement(_init12, 3, "x", _x_dec6, _Rectangle);
  __decorateElement(_init12, 3, "y", _y_dec6, _Rectangle);
  __decorateElement(_init12, 3, "width", _width_dec, _Rectangle);
  __decorateElement(_init12, 3, "height", _height_dec, _Rectangle);
  __decorateElement(_init12, 3, "location", _location_dec, _Rectangle);
  __decorateElement(_init12, 3, "size", _size_dec, _Rectangle);
  __decoratorMetadata(_init12, _Rectangle);
  /**
   * 创建一个 Rectangle，用于定义一个矩形与另一个矩形重叠的区域。
   * 省略 `result` 时返回新矩形；传入 `result` 时原地写入重叠区域并在无重叠时清零。
   * @param value1 要比较的第一个 Rectangle。
   * @param value2 要比较的第二个 Rectangle。
   * @param result [OutAttribute] 前两个参数重叠的区域；提供时会被原地写入，重叠时写入交集，否则各字段清零。
   * @returns 省略 `result` 时返回表示重叠区域的新 Rectangle（无重叠时为空矩形）；提供 `result` 时返回 `void`。
   */
  __publicField(_Rectangle, "intersect", St().add([_Rectangle, _Rectangle], function(value1, value2) {
    if (value1.intersects(value2)) {
      const x1 = __privateGet(value1, _x6), y1 = __privateGet(value1, _y6), w1 = __privateGet(value1, _width), h1 = __privateGet(value1, _height);
      const x2 = __privateGet(value2, _x6), y2 = __privateGet(value2, _y6), w22 = __privateGet(value2, _width), h2 = __privateGet(value2, _height);
      const rightSide = Math.min(x1 + w1, x2 + w22);
      const leftSide = Math.max(x1, x2);
      const topSide = Math.max(y1, y2);
      const bottomSide = Math.min(y1 + h1, y2 + h2);
      return new _Rectangle(leftSide, topSide, rightSide - leftSide, bottomSide - topSide);
    }
    return _Rectangle.empty;
  }).add([_Rectangle, _Rectangle, _Rectangle], function(value1, value2, result) {
    if (value1.intersects(value2)) {
      const x1 = __privateGet(value1, _x6), y1 = __privateGet(value1, _y6), w1 = __privateGet(value1, _width), h1 = __privateGet(value1, _height);
      const x2 = __privateGet(value2, _x6), y2 = __privateGet(value2, _y6), w22 = __privateGet(value2, _width), h2 = __privateGet(value2, _height);
      const rightSide = Math.min(x1 + w1, x2 + w22);
      const leftSide = Math.max(x1, x2);
      const topSide = Math.max(y1, y2);
      const bottomSide = Math.min(y1 + h1, y2 + h2);
      result.x = leftSide;
      result.y = topSide;
      result.width = rightSide - leftSide;
      result.height = bottomSide - topSide;
    } else {
      result.x = 0;
      result.y = 0;
      result.width = 0;
      result.height = 0;
    }
  }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["30:Rectangle.intersect", read, fast])));
  /**
   * 创建一个完全包含两个其他矩形的新 Rectangle。
   * 省略 `result` 时返回新矩形；传入 `result` 时原地写入并集并返回 `void`。
   * @param value1 要包含的第一个 Rectangle。
   * @param value2 要包含的第二个 Rectangle。
   * @param result [OutAttribute] 接收前两个矩形并集的 Rectangle，会被原地写入。
   * @returns 省略 `result` 时返回完全包含两个矩形的新 Rectangle；提供 `result` 时返回 `void`。
   */
  __publicField(_Rectangle, "union", St().add([_Rectangle, _Rectangle], function(value1, value2) {
    const result = new _Rectangle();
    __jyoGuard13(_Rectangle, _Rectangle.union, value1, value2, result);
    return result;
  }).add([_Rectangle, _Rectangle, _Rectangle], function(value1, value2, result) {
    const x2 = Math.min(__privateGet(value1, _x6), __privateGet(value2, _x6));
    const y = Math.min(__privateGet(value1, _y6), __privateGet(value2, _y6));
    const right = Math.max(value1.right, value2.right);
    const bottom = Math.max(value1.bottom, value2.bottom);
    result.x = x2;
    result.y = y;
    result.width = right - x2;
    result.height = bottom - y;
  }).compile("@jyostudio/overload:aot:1", (fn, read, fast) => slots.set(fn, ["30:Rectangle.union", read, fast])));
  var Rectangle = _Rectangle;
  var rectangle_default = Rectangle;

  // benchmark/suites/rectangle.bench.ts
  suite("Rectangle", (s2) => {
    const rect1 = new rectangle_default(0, 0, 100, 100);
    const rect2 = new rectangle_default(50, 50, 100, 100);
    const point = new Point(50, 50);
    s2.add("constructor", () => {
      new rectangle_default(0, 0, 100, 100);
    });
    s2.add("contains (point)", () => {
      rect1.contains(point);
    });
    s2.add("contains (rect)", () => {
      rect1.contains(rect2);
    });
    s2.add("intersects", () => {
      rect1.intersects(rect2);
    });
    s2.add("intersect", () => {
      rectangle_default.intersect(rect1, rect2);
    });
    s2.add("union", () => {
      rectangle_default.union(rect1, rect2);
    });
    s2.add("equals", () => {
      rect1.equals(rect2);
    });
    s2.add("offset", () => {
      rect1.offset(10, 10);
    });
    s2.add("inflate", () => {
      rect1.inflate(10, 10);
    });
  });

  // benchmark/suites/point.bench.ts
  suite("Point", (s2) => {
    const p1 = new Point(10, 20);
    const p2 = new Point(30, 40);
    s2.add("constructor", () => {
      new Point(10, 20);
    });
    s2.add("equals", () => {
      p1.equals(p2);
    });
    s2.add("add", () => {
      p1["+"](p2);
    });
    s2.add("subtract", () => {
      p1["-"](p2);
    });
    s2.add("multiply", () => {
      p1["*"](p2);
    });
    s2.add("divide", () => {
      p1["/"](p2);
    });
    s2.add("negate", () => {
      Point["-"](p1);
    });
  });

  // benchmark/suites/math-helper.bench.ts
  init_jyostudio_overload_bindings();
  init_math_helper();
  function __jyoGuard14(self, current, a0, a1, a2, a3, a4) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "20:MathHelper.barycentric" && (slot[2] && typeof a0 === "number" && typeof a1 === "number" && typeof a2 === "number" && typeof a3 === "number" && typeof a4 === "number" ? slot[2][0] : slot[1](0, arguments));
    return Reflect.apply(kernel || current, self, [a0, a1, a2, a3, a4]);
  }
  function __jyoGuard2(self, current, a0, a1, a2, a3, a4) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "20:MathHelper.catmullRom" && (slot[2] && typeof a0 === "number" && typeof a1 === "number" && typeof a2 === "number" && typeof a3 === "number" && typeof a4 === "number" ? slot[2][0] : slot[1](0, arguments));
    return Reflect.apply(kernel || current, self, [a0, a1, a2, a3, a4]);
  }
  function __jyoGuard3(self, current, a0, a1, a2) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "20:MathHelper.clamp" && (slot[2] && typeof a0 === "number" && typeof a1 === "number" && typeof a2 === "number" ? slot[2][0] : slot[1](0, arguments));
    return Reflect.apply(kernel || current, self, [a0, a1, a2]);
  }
  function __jyoGuard4(self, current, a0, a1, a2, a3, a4) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "20:MathHelper.hermite" && (slot[2] && typeof a0 === "number" && typeof a1 === "number" && typeof a2 === "number" && typeof a3 === "number" && typeof a4 === "number" ? slot[2][0] : slot[1](0, arguments));
    return Reflect.apply(kernel || current, self, [a0, a1, a2, a3, a4]);
  }
  function __jyoGuard5(self, current, a0, a1, a2) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "20:MathHelper.lerp" && (slot[2] && typeof a0 === "number" && typeof a1 === "number" && typeof a2 === "number" ? slot[2][0] : slot[1](0, arguments));
    return Reflect.apply(kernel || current, self, [a0, a1, a2]);
  }
  function __jyoGuard6(self, current, a0, a1, a2) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "20:MathHelper.smoothStep" && (slot[2] && typeof a0 === "number" && typeof a1 === "number" && typeof a2 === "number" ? slot[2][0] : slot[1](0, arguments));
    return Reflect.apply(kernel || current, self, [a0, a1, a2]);
  }
  function __jyoGuard7(self, current, a0) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "20:MathHelper.toRadians" && (slot[2] && typeof a0 === "number" ? slot[2][0] : slot[1](0, arguments));
    return Reflect.apply(kernel || current, self, [a0]);
  }
  function __jyoGuard8(self, current, a0) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "20:MathHelper.isPowerOfTwo" && (slot[2] && typeof a0 === "number" ? slot[2][0] : slot[1](0, arguments));
    return Reflect.apply(kernel || current, self, [a0]);
  }
  function __jyoGuard9(self, current, a0) {
    const slot = slots.get(current);
    const kernel = slot && slot[0] === "20:MathHelper.floorPowerOfTwo" && (slot[2] && typeof a0 === "number" ? slot[2][0] : slot[1](0, arguments));
    return Reflect.apply(kernel || current, self, [a0]);
  }
  suite("MathHelper", (s2) => {
    s2.add("barycentric", () => {
      __jyoGuard14(MathHelper, MathHelper.barycentric, 0, 10, 20, 0.3, 0.3);
    });
    s2.add("catmullRom", () => {
      __jyoGuard2(MathHelper, MathHelper.catmullRom, 0, 10, 20, 30, 0.5);
    });
    s2.add("clamp", () => {
      __jyoGuard3(MathHelper, MathHelper.clamp, 15, 0, 10);
    });
    s2.add("distance", () => {
      MathHelper.distance(10, 20);
    });
    s2.add("hermite", () => {
      __jyoGuard4(MathHelper, MathHelper.hermite, 0, 10, 20, 10, 0.5);
    });
    s2.add("lerp", () => {
      __jyoGuard5(MathHelper, MathHelper.lerp, 0, 10, 0.5);
    });
    s2.add("max", () => {
      MathHelper.max(10, 20);
    });
    s2.add("min", () => {
      MathHelper.min(10, 20);
    });
    s2.add("smoothStep", () => {
      __jyoGuard6(MathHelper, MathHelper.smoothStep, 0, 10, 0.5);
    });
    s2.add("toDegrees", () => {
      MathHelper.toDegrees(MathHelper.pi);
    });
    s2.add("toRadians", () => {
      __jyoGuard7(MathHelper, MathHelper.toRadians, 180);
    });
    s2.add("wrapAngle", () => {
      MathHelper.wrapAngle(MathHelper.twoPi + 1);
    });
    s2.add("isPowerOfTwo", () => {
      __jyoGuard8(MathHelper, MathHelper.isPowerOfTwo, 16);
    });
    s2.add("floorPowerOfTwo", () => {
      __jyoGuard9(MathHelper, MathHelper.floorPowerOfTwo, 15);
    });
  });

  // src/core.ts
  init_list();
  init_math_helper();

  // src/precision.ts
  var bits = new DataView(new ArrayBuffer(8));

  // src/random.ts
  init_quaternion();
  init_vector2();
  init_vector3();
  var MASK = (1n << 64n) - 1n;
  var TAU = Math.PI * 2;

  // src/algebra.ts
  init_vector2();
  init_vector3();
  init_vector4();
  init_matrix();
  init_quaternion();

  // src/integer.ts
  init_vector2();
  init_vector3();

  // src/algebra.ts
  init_small_matrices();
  init_euler();

  // src/transforms.ts
  init_matrix();
  init_quaternion();
  init_small_matrices();
  init_vector2();
  init_vector3();

  // src/large-world.ts
  init_matrix();
  init_vector3();

  // src/primitives.ts
  init_bounding_box();
  init_bounding_frustum();
  init_bounding_sphere();
  init_containment_type();
  init_plane();
  init_plane_intersection_type();
  init_ray();

  // src/shapes2.ts
  init_vector2();
  var TAU2 = 2 * Math.PI;

  // src/shapes3.ts
  init_vector3();
  init_quaternion();
  init_bounding_box();
  init_bounding_sphere();

  // src/convex.ts
  init_bounding_box();
  init_bounding_sphere();
  init_vector3();
  var ROUND = 32 * Number.EPSILON;

  // src/queries.ts
  init_vector2();
  init_vector3();
  var roundoff = 32 * Number.EPSILON;

  // src/queries2.ts
  init_vector2();

  // src/compute/collision.ts
  init_runtime();
  var collisionLayout2 = {
    rayTriangle: [6, 9, 1],
    raySphere: [6, 4, 1],
    rayBox: [6, 6, 1],
    rayCapsule: [6, 7, 1],
    sphereSphere: [4, 4, 1],
    sphereBox: [4, 6, 1],
    boxBox: [6, 6, 1],
    pointTriangleDistance: [3, 9, 1],
    closestPointOnTriangle: [3, 9, 3]
  };
  function floats(a) {
    return a instanceof Float32Array || a instanceof Float64Array;
  }
  function overlaps(a, b) {
    return a.buffer === b.buffer && a.byteOffset < b.byteOffset + b.byteLength && b.byteOffset < a.byteOffset + a.byteLength;
  }
  function finite(a, i, width) {
    for (let j4 = i; j4 < i + width; j4++) if (!Number.isFinite(a[j4])) return false;
    return true;
  }
  function validBox(a, i) {
    return a[i] <= a[i + 3] && a[i + 1] <= a[i + 4] && a[i + 2] <= a[i + 5];
  }
  function ball(x2, y, z5, dx, dy, dz, r) {
    if (Math.hypot(x2, y, z5) <= r) return 0;
    const s2 = -(x2 * dx + y * dy + z5 * dz);
    if (s2 < 0 || !(dx || dy || dz)) return Infinity;
    const h = Math.hypot(y * dz - z5 * dy, z5 * dx - x2 * dz, x2 * dy - y * dx);
    return h <= r ? Math.max(0, s2 - Math.sqrt((r - h) * (r + h))) : Infinity;
  }
  function cast(op, a, i, b, j4) {
    const x2 = a[i] - b[j4], y = a[i + 1] - b[j4 + 1], z5 = a[i + 2] - b[j4 + 2];
    let dx = a[i + 3], dy = a[i + 4], dz = a[i + 5];
    const scale = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
    if (scale) {
      dx /= scale;
      dy /= scale;
      dz /= scale;
      const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
      dx /= length;
      dy /= length;
      dz /= length;
    }
    if (op === "raySphere") return ball(x2, y, z5, dx, dy, dz, b[j4 + 3]);
    if (op === "rayBox") {
      if (!validBox(b, j4)) return Infinity;
      let enter = 0, exit = Infinity;
      for (let k = 0; k < 3; k++) {
        const d = k === 0 ? dx : k === 1 ? dy : dz;
        const low = b[j4 + k] - a[i + k], high = b[j4 + k + 3] - a[i + k];
        if (d === 0) {
          if (low > 0 || high < 0) return Infinity;
        } else {
          enter = Math.max(enter, (d > 0 ? low : high) / d);
          exit = Math.min(exit, (d > 0 ? high : low) / d);
          if (enter > exit) return Infinity;
        }
      }
      return enter;
    }
    const ux = b[j4 + 3] - b[j4], uy = b[j4 + 4] - b[j4 + 1], uz = b[j4 + 5] - b[j4 + 2];
    if (op === "rayTriangle") {
      const vx2 = b[j4 + 6] - b[j4], vy2 = b[j4 + 7] - b[j4 + 1], vz2 = b[j4 + 8] - b[j4 + 2];
      const px = dy * vz2 - dz * vy2, py = dz * vx2 - dx * vz2, pz = dx * vy2 - dy * vx2;
      const det = ux * px + uy * py + uz * pz, v2 = x2 * px + y * py + z5 * pz;
      if (!det || (det > 0 ? v2 < 0 || v2 > det : v2 > 0 || v2 < det)) return Infinity;
      const qx = y * uz - z5 * uy, qy = z5 * ux - x2 * uz, qz = x2 * uy - y * ux;
      const w4 = dx * qx + dy * qy + dz * qz;
      if (det > 0 ? w4 < 0 || v2 + w4 > det : w4 > 0 || v2 + w4 < det) return Infinity;
      const t = (vx2 * qx + vy2 * qy + vz2 * qz) / det;
      return t >= 0 ? Math.max(t, 0) : Infinity;
    }
    const height = Math.hypot(ux, uy, uz), r = b[j4 + 6];
    let best = ball(x2, y, z5, dx, dy, dz, r);
    if (!height || best === 0 || r < 0) return best;
    best = Math.min(best, ball(a[i] - b[j4 + 3], a[i + 1] - b[j4 + 4], a[i + 2] - b[j4 + 5], dx, dy, dz, r));
    const nx = ux / height, ny = uy / height, nz = uz / height;
    const h = x2 * nx + y * ny + z5 * nz, rate = dx * nx + dy * ny + dz * nz;
    const rx = x2 - h * nx, ry = y - h * ny, rz = z5 - h * nz;
    if (h >= 0 && h <= height && Math.hypot(rx, ry, rz) <= r) return 0;
    const vx = dx - rate * nx, vy = dy - rate * ny, vz = dz - rate * nz;
    const speed = Math.hypot(vx, vy, vz);
    if (speed) {
      const t = ball(rx, ry, rz, vx / speed, vy / speed, vz / speed, r) / speed;
      const level = h + rate * t;
      if (level >= 0 && level <= height && t < best) best = t;
    }
    return best;
  }
  function intersects(op, a, i, b, j4) {
    if (op === "sphereSphere") {
      const s2 = a[i + 3], t = b[j4 + 3];
      return s2 >= 0 && t >= 0 && Math.hypot(a[i] - b[j4], a[i + 1] - b[j4 + 1], a[i + 2] - b[j4 + 2]) <= s2 + t;
    }
    if (!validBox(b, j4)) return false;
    if (op === "sphereBox") {
      const x2 = Math.max(b[j4] - a[i], 0, a[i] - b[j4 + 3]);
      const y = Math.max(b[j4 + 1] - a[i + 1], 0, a[i + 1] - b[j4 + 4]);
      const z5 = Math.max(b[j4 + 2] - a[i + 2], 0, a[i + 2] - b[j4 + 5]);
      return Math.hypot(x2, y, z5) <= a[i + 3];
    }
    return validBox(a, i) && a[i] <= b[j4 + 3] && a[i + 3] >= b[j4] && a[i + 1] <= b[j4 + 4] && a[i + 4] >= b[j4 + 1] && a[i + 2] <= b[j4 + 5] && a[i + 5] >= b[j4 + 2];
  }
  function closest(a, i, b, j4, out, k, width) {
    const px = a[i], py = a[i + 1], pz = a[i + 2];
    const x2 = px - b[j4], y = py - b[j4 + 1], z5 = pz - b[j4 + 2];
    const ux = b[j4 + 3] - b[j4], uy = b[j4 + 4] - b[j4 + 1], uz = b[j4 + 5] - b[j4 + 2];
    const vx = b[j4 + 6] - b[j4], vy = b[j4 + 7] - b[j4 + 1], vz = b[j4 + 8] - b[j4 + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nn = nx * nx + ny * ny + nz * nz;
    const v2 = (y * vz - z5 * vy) * nx + (z5 * vx - x2 * vz) * ny + (x2 * vy - y * vx) * nz;
    const w4 = (uy * z5 - uz * y) * nx + (uz * x2 - ux * z5) * ny + (ux * y - uy * x2) * nz;
    let cx = 0, cy = 0, cz = 0;
    if (nn > 0 && v2 >= 0 && w4 >= 0 && v2 + w4 <= nn) {
      const t = (x2 * nx + y * ny + z5 * nz) / nn;
      cx = px - t * nx;
      cy = py - t * ny;
      cz = pz - t * nz;
    } else {
      let best = Infinity;
      for (let l2 = j4; l2 < j4 + 9; l2 += 3) {
        const m = l2 === j4 + 6 ? j4 : l2 + 3;
        const dx = b[m] - b[l2], dy = b[m + 1] - b[l2 + 1], dz = b[m + 2] - b[l2 + 2];
        const len2 = dx * dx + dy * dy + dz * dz;
        const s2 = (px - b[l2]) * dx + (py - b[l2 + 1]) * dy + (pz - b[l2 + 2]) * dz;
        const t = len2 ? Math.max(0, s2 / len2) : 0;
        const qx = t >= 1 ? b[m] : b[l2] + dx * t;
        const qy = t >= 1 ? b[m + 1] : b[l2 + 1] + dy * t;
        const qz = t >= 1 ? b[m + 2] : b[l2 + 2] + dz * t;
        const d2 = (qx - px) ** 2 + (qy - py) ** 2 + (qz - pz) ** 2;
        if (l2 === j4 || d2 < best) {
          best = d2;
          cx = qx;
          cy = qy;
          cz = qz;
        }
      }
    }
    if (width === 1) out[k] = Math.hypot(px - cx, py - cy, pz - cz);
    else {
      out[k] = cx;
      out[k + 1] = cy;
      out[k + 2] = cz;
    }
  }
  function prepare(op, a, b, dest) {
    if (!floats(a) || !floats(b) || a.BYTES_PER_ELEMENT !== b.BYTES_PER_ELEMENT) {
      throw new TypeError("\u9700\u8981\u4E24\u4E2A\u7CBE\u5EA6\u76F8\u540C\u7684\u6D6E\u70B9\u6570\u7EC4\u3002");
    }
    const [aw, bw, width] = collisionLayout2[op];
    const na = a.length / aw, nb = b.length / bw;
    if (!Number.isInteger(na) || !Number.isInteger(nb) || na !== nb && na !== 1 && nb !== 1) {
      throw new RangeError(`${op}\uFF1A\u9700\u8981\u8BB0\u5F55\u6570\u4E00\u81F4\uFF0C\u6216\u63D0\u4F9B\u5355\u6761\u8BB0\u5F55\u7528\u4E8E\u5E7F\u64AD\u3002`);
    }
    const n = na === 1 ? nb : na;
    const mask2 = op === "sphereSphere" || op === "sphereBox" || op === "boxBox";
    const out = dest === void 0 ? mask2 ? new Uint32Array(n) : a instanceof Float32Array ? new Float32Array(n * width) : new Float64Array(n * width) : dest;
    if (mask2 ? !(out instanceof Uint32Array || out instanceof Uint8Array) : !floats(out) || out.BYTES_PER_ELEMENT !== a.BYTES_PER_ELEMENT) {
      throw new TypeError(`${op}\uFF1A\u8F93\u51FA\u7C7B\u578B\u4E0D\u517C\u5BB9\u3002`);
    }
    if (out.length !== n * width) throw new RangeError(`${op}\uFF1A\u8F93\u51FA\u957F\u5EA6\u4E0D\u5339\u914D\u3002`);
    return {
      /** 查询运算名称。 */
      op,
      /** 左侧输入数组。 */
      a,
      /** 右侧输入数组。 */
      b,
      /** 实际写入的输出数组。 */
      out,
      /** 批记录数量。 */
      n,
      /** 结果是否为 0/1 相交掩码。 */
      mask: mask2,
      /** 左侧每条记录的宽度。 */
      aw,
      /** 右侧每条记录的宽度。 */
      bw,
      /** 输出每条记录的宽度。 */
      width,
      /** 左侧输入步长；左侧广播时为 0。 */
      da: na === 1 ? 0 : aw,
      /** 右侧输入步长；右侧广播时为 0。 */
      db: nb === 1 ? 0 : bw
    };
  }
  function cpu(job) {
    const { op, a, b, out, n, mask: mask2, aw, bw, width, da, db } = job;
    if (!n) return out;
    const name = `collision.${op}`;
    if (!(out instanceof Uint8Array) && trySIMD(name, n, `${name}${a.BYTES_PER_ELEMENT * 8}`, [a, b], [out], [n, da * a.BYTES_PER_ELEMENT, db * a.BYTES_PER_ELEMENT])) return out;
    return measureJS(name, n, () => {
      const d = overlaps(a, out) || overlaps(b, out) ? out.slice() : out;
      for (let k = 0, i = 0, j4 = 0; k < n * width; k += width, i += da, j4 += db) {
        if (!finite(a, i, aw) || !finite(b, j4, bw)) {
          if (width === 3) d[k] = d[k + 1] = d[k + 2] = NaN;
          else d[k] = mask2 ? 0 : aw === 3 ? NaN : Infinity;
        } else if (mask2) d[k] = +intersects(op, a, i, b, j4);
        else if (aw === 3) closest(a, i, b, j4, d, k, width);
        else d[k] = cast(op, a, i, b, j4);
      }
      if (d !== out) out.set(d);
      return out;
    });
  }
  async function asyncQuery(op, a, b, dest) {
    const params = prepare(op, a, b, dest), { n, out, da, db } = params;
    const name = `collision.${op}`;
    if (n && a instanceof Float32Array && !(out instanceof Uint8Array) && canGPU(name, n)) {
      const { createCollisionGPU: createCollisionGPU2 } = await Promise.resolve().then(() => (init_collision_gpu(), collision_gpu_exports));
      if (await runGPU(name, n, [a, b], out, (rec, [left, right], result) => createCollisionGPU2(rec)[op](left, right, result, n, !da ? "left" : !db ? "right" : "none"))) return out;
    }
    return cpu(params);
  }
  function numeric(op) {
    return (a, b, out) => cpu(prepare(op, a, b, out));
  }
  function numericAsync(op) {
    return (a, b, out) => asyncQuery(op, a, b, out);
  }
  function mask(op) {
    return (a, b, out) => cpu(prepare(op, a, b, out));
  }
  function maskAsync(op) {
    return (a, b, out) => asyncQuery(op, a, b, out);
  }
  var CollisionBatch = class {
  };
  /**
   * 双面三角形，射线平行或三角形退化时未命中。
   * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
   * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
   * @returns 写入每条射线世界距离的输出数组，未命中为 `Infinity`。
   */
  __publicField(CollisionBatch, "rayTriangle", numeric("rayTriangle"));
  /**
   * 射线到球的入射距离。
   * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
   * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
   * @returns 写入每条射线世界距离的输出数组，未命中为 `Infinity`。
   */
  __publicField(CollisionBatch, "raySphere", numeric("raySphere"));
  /**
   * 射线到轴对齐盒的入射距离。
   * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
   * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
   * @returns 写入每条射线世界距离的输出数组，未命中或包围盒倒置为 `Infinity`。
   */
  __publicField(CollisionBatch, "rayBox", numeric("rayBox"));
  /**
   * 射线到胶囊的入射距离，两端重合时按球检测。
   * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
   * @param b 右侧胶囊数组，每条 `[a xyz, b xyz, 半径]`（7 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
   * @returns 写入每条射线世界距离的输出数组，未命中为 `Infinity`。
   */
  __publicField(CollisionBatch, "rayCapsule", numeric("rayCapsule"));
  /**
   * 两个闭球的相交掩码。
   * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
   * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
   * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
   * @returns 每条记录一个 0/1 相交掩码的输出数组，相切计为相交。
   */
  __publicField(CollisionBatch, "sphereSphere", mask("sphereSphere"));
  /**
   * 球与轴对齐盒的相交掩码。
   * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
   * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
   * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
   * @returns 每条记录一个 0/1 相交掩码的输出数组，相切计为相交。
   */
  __publicField(CollisionBatch, "sphereBox", mask("sphereBox"));
  /**
   * 两个轴对齐盒的相交掩码。
   * @param a 左侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
   * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
   * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
   * @returns 每条记录一个 0/1 相交掩码的输出数组，相切计为相交。
   */
  __publicField(CollisionBatch, "boxBox", mask("boxBox"));
  /**
   * 点 `xyz` 到闭三角形的欧氏距离。
   * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
   * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
   * @returns 写入每条点距离的输出数组；无效点或三角形输出 `NaN`。
   */
  __publicField(CollisionBatch, "pointTriangleDistance", numeric("pointTriangleDistance"));
  /**
   * 点 `xyz` 在闭三角形上的最近点 `xyz`；支持三点共线、重合。
   * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
   * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同，每条占 3 个元素；省略时自动分配。
   * @returns 写入每条最近点 `xyz` 的输出数组；无效点或三角形输出 `NaN`。
   */
  __publicField(CollisionBatch, "closestPointOnTriangle", numeric("closestPointOnTriangle"));
  /**
   * 异步版 {@link rayTriangle}，优先尝试 WebGPU 路径。
   * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
   * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
   * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
   */
  __publicField(CollisionBatch, "rayTriangleAsync", numericAsync("rayTriangle"));
  /**
   * 异步版 {@link raySphere}，优先尝试 WebGPU 路径。
   * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
   * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
   * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
   */
  __publicField(CollisionBatch, "raySphereAsync", numericAsync("raySphere"));
  /**
   * 异步版 {@link rayBox}，优先尝试 WebGPU 路径。
   * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
   * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
   * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
   */
  __publicField(CollisionBatch, "rayBoxAsync", numericAsync("rayBox"));
  /**
   * 异步版 {@link rayCapsule}，优先尝试 WebGPU 路径。
   * @param a 左侧射线数组，每条 `[原点 xyz, 方向 xyz]`（6 个元素）；或待广播的单条记录。
   * @param b 右侧胶囊数组，每条 `[a xyz, b xyz, 半径]`（7 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
   * @returns 解析为写入每条射线世界距离的输出数组的 Promise，未命中为 `Infinity`。
   */
  __publicField(CollisionBatch, "rayCapsuleAsync", numericAsync("rayCapsule"));
  /**
   * 异步版 {@link sphereSphere}，优先尝试 WebGPU 路径。
   * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
   * @param b 右侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
   * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
   * @returns 解析为每条记录一个 0/1 相交掩码的输出数组的 Promise。
   */
  __publicField(CollisionBatch, "sphereSphereAsync", maskAsync("sphereSphere"));
  /**
   * 异步版 {@link sphereBox}，优先尝试 WebGPU 路径。
   * @param a 左侧球数组，每条 `[中心 xyz, 半径]`（4 个元素）；或待广播的单条记录。
   * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
   * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
   * @returns 解析为每条记录一个 0/1 相交掩码的输出数组的 Promise。
   */
  __publicField(CollisionBatch, "sphereBoxAsync", maskAsync("sphereBox"));
  /**
   * 异步版 {@link boxBox}，优先尝试 WebGPU 路径。
   * @param a 左侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
   * @param b 右侧包围盒数组，每条 `[min xyz, max xyz]`（6 个元素）；或待广播的单条记录。
   * @param out 可选的掩码输出数组，类型为 `Uint32Array` 或 `Uint8Array`；省略时输出 `Uint32Array`。
   * @returns 解析为每条记录一个 0/1 相交掩码的输出数组的 Promise。
   */
  __publicField(CollisionBatch, "boxBoxAsync", maskAsync("boxBox"));
  /**
   * 异步版 {@link pointTriangleDistance}，优先尝试 WebGPU 路径。
   * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
   * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同；省略时自动分配。
   * @returns 解析为写入每条点距离的输出数组的 Promise；无效点或三角形输出 `NaN`。
   */
  __publicField(CollisionBatch, "pointTriangleDistanceAsync", numericAsync("pointTriangleDistance"));
  /**
   * 异步版 {@link closestPointOnTriangle}，优先尝试 WebGPU 路径。
   * @param a 左侧点数组，每条 3 个元素 `xyz`；或待广播的单条记录。
   * @param b 右侧三角形数组，每条三个顶点 `xyz`（9 个元素）；或待广播的单条记录。
   * @param out 可选的输出数组，精度与 `a` 相同，每条占 3 个元素；省略时自动分配。
   * @returns 解析为写入每条最近点 `xyz` 的输出数组的 Promise；无效点或三角形输出 `NaN`。
   */
  __publicField(CollisionBatch, "closestPointOnTriangleAsync", numericAsync("closestPointOnTriangle"));

  // src/spatial/partition.ts
  var maxCells = 1 << 20;

  // src/compute/spatial.ts
  init_runtime();

  // src/graphics.ts
  init_projection();

  // src/viewport.ts
  init_matrix();
  init_vector3();
  init_ray();

  // src/graphics.ts
  init_bounding_frustum();

  // src/compute/color.ts
  init_runtime();

  // src/compute/packing.ts
  init_runtime();

  // src/graphics.ts
  init_culling();

  // src/cubic-bezier.ts
  init_dist();
  init_decorator();
  init_math_helper();
  init_vector2();
  var CONSTRUCTOR_SYMBOL13 = /* @__PURE__ */ Symbol("constructor");
  var _y2_dec, _x2_dec, _y1_dec, _x1_dec, _dontCalc, _x1, _init13, _y1, _x22, _y22, _v1, _v2, _v3, _CubicBezier_instances, calc_fn;
  var _CubicBezier = class _CubicBezier {
    /**
     * 按重载签名分发构造参数，并初始化控制点及多项式系数。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params) {
      __runInitializers(_init13, 5, this);
      __privateAdd(this, _CubicBezier_instances);
      /**
       * 构造期间暂缓重新计算多项式系数的标志。
       */
      __privateAdd(this, _dontCalc, false);
      /**
       * 第一个控制点 P1 的 x 轴坐标。
       */
      __privateAdd(this, _x1, 0);
      /**
       * 第一个控制点 P1 的 y 轴坐标。
       */
      __privateAdd(this, _y1, 0);
      /**
       * 第二个控制点 P2 的 x 轴坐标。
       */
      __privateAdd(this, _x22, 0);
      /**
       * 第二个控制点 P2 的 y 轴坐标。
       */
      __privateAdd(this, _y22, 0);
      /**
       * 多项式展开后 x、y 分量的三次项系数向量。
       */
      __privateAdd(this, _v1, null);
      /**
       * 多项式展开后 x、y 分量的二次项系数向量。
       */
      __privateAdd(this, _v2, null);
      /**
       * 多项式展开后 x、y 分量的一次项系数向量。
       */
      __privateAdd(this, _v3, null);
      _CubicBezier[CONSTRUCTOR_SYMBOL13].apply(this, params);
    }
    /**
     * 获取以相同速度开始至结束的三次贝塞尔曲线。
     * @returns 以相同速度开始至结束的三次贝塞尔曲线。
     */
    static get linear() {
      return new _CubicBezier(0, 0, 1, 1);
    }
    /**
     * 获取慢速开始，然后变快，然后慢速结束的三次贝塞尔曲线。
     * @returns 慢速开始，然后变快，然后慢速结束的三次贝塞尔曲线。
     */
    static get ease() {
      return new _CubicBezier(0.25, 0.1, 0.25, 1);
    }
    /**
     * 获取以慢速开始的三次贝塞尔曲线。
     * @returns 以慢速开始的三次贝塞尔曲线。
     */
    static get easeIn() {
      return new _CubicBezier(0.42, 0, 1, 1);
    }
    /**
     * 获取以慢速结束的三次贝塞尔曲线。
     * @returns 以慢速结束的三次贝塞尔曲线。
     */
    static get easeOut() {
      return new _CubicBezier(0, 0, 0.58, 1);
    }
    /**
     * 获取以慢速开始和结束的三次贝塞尔曲线。
     * @returns 以慢速开始和结束的三次贝塞尔曲线。
     */
    static get easeInOut() {
      return new _CubicBezier(0.42, 0, 0.58, 1);
    }
    /**
     * 获取正弦缓动（Sine）的三次贝塞尔曲线（慢速开始）。
     * @returns 正弦缓动（Sine）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInSine() {
      return new _CubicBezier(0.12, 0, 0.39, 0);
    }
    /**
     * 获取正弦缓动（Sine）的三次贝塞尔曲线（慢速结束）。
     * @returns 正弦缓动（Sine）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutSine() {
      return new _CubicBezier(0.61, 1, 0.88, 1);
    }
    /**
     * 获取正弦缓动（Sine）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 正弦缓动（Sine）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutSine() {
      return new _CubicBezier(0.37, 0, 0.63, 1);
    }
    /**
     * 获取二次方缓动（Quad）的三次贝塞尔曲线（慢速开始）。
     * @returns 二次方缓动（Quad）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInQuad() {
      return new _CubicBezier(0.11, 0, 0.5, 0);
    }
    /**
     * 获取二次方缓动（Quad）的三次贝塞尔曲线（慢速结束）。
     * @returns 二次方缓动（Quad）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutQuad() {
      return new _CubicBezier(0.5, 1, 0.89, 1);
    }
    /**
     * 获取二次方缓动（Quad）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 二次方缓动（Quad）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutQuad() {
      return new _CubicBezier(0.45, 0, 0.55, 1);
    }
    /**
     * 获取三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始）。
     * @returns 三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInCubic() {
      return new _CubicBezier(0.32, 0, 0.67, 0);
    }
    /**
     * 获取三次方缓动（Cubic）的三次贝塞尔曲线（慢速结束）。
     * @returns 三次方缓动（Cubic）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutCubic() {
      return new _CubicBezier(0.33, 1, 0.68, 1);
    }
    /**
     * 获取三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 三次方缓动（Cubic）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutCubic() {
      return new _CubicBezier(0.65, 0, 0.35, 1);
    }
    /**
     * 获取四次方缓动（Quart）的三次贝塞尔曲线（慢速开始）。
     * @returns 四次方缓动（Quart）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInQuart() {
      return new _CubicBezier(0.5, 0, 0.75, 0);
    }
    /**
     * 获取四次方缓动（Quart）的三次贝塞尔曲线（慢速结束）。
     * @returns 四次方缓动（Quart）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutQuart() {
      return new _CubicBezier(0.25, 1, 0.5, 1);
    }
    /**
     * 获取四次方缓动（Quart）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 四次方缓动（Quart）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutQuart() {
      return new _CubicBezier(0.76, 0, 0.24, 1);
    }
    /**
     * 获取五次方缓动（Quint）的三次贝塞尔曲线（慢速开始）。
     * @returns 五次方缓动（Quint）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInQuint() {
      return new _CubicBezier(0.64, 0, 0.78, 0);
    }
    /**
     * 获取五次方缓动（Quint）的三次贝塞尔曲线（慢速结束）。
     * @returns 五次方缓动（Quint）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutQuint() {
      return new _CubicBezier(0.22, 1, 0.36, 1);
    }
    /**
     * 获取五次方缓动（Quint）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 五次方缓动（Quint）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutQuint() {
      return new _CubicBezier(0.83, 0, 0.17, 1);
    }
    /**
     * 获取指数缓动（Expo）的三次贝塞尔曲线（慢速开始）。
     * @returns 指数缓动（Expo）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInExpo() {
      return new _CubicBezier(0.7, 0, 0.84, 0);
    }
    /**
     * 获取指数缓动（Expo）的三次贝塞尔曲线（慢速结束）。
     * @returns 指数缓动（Expo）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutExpo() {
      return new _CubicBezier(0.16, 1, 0.3, 1);
    }
    /**
     * 获取指数缓动（Expo）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 指数缓动（Expo）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutExpo() {
      return new _CubicBezier(0.87, 0, 0.13, 1);
    }
    /**
     * 获取圆形缓动（Circ）的三次贝塞尔曲线（慢速开始）。
     * @returns 圆形缓动（Circ）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInCirc() {
      return new _CubicBezier(0.55, 0, 1, 0.45);
    }
    /**
     * 获取圆形缓动（Circ）的三次贝塞尔曲线（慢速结束）。
     * @returns 圆形缓动（Circ）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutCirc() {
      return new _CubicBezier(0, 0.55, 0.45, 1);
    }
    /**
     * 获取圆形缓动（Circ）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 圆形缓动（Circ）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutCirc() {
      return new _CubicBezier(0.85, 0, 0.15, 1);
    }
    /**
     * 获取回退缓动（Back）的三次贝塞尔曲线（慢速开始）。
     * @returns 回退缓动（Back）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInBack() {
      return new _CubicBezier(0.36, 0, 0.66, -0.56);
    }
    /**
     * 获取回退缓动（Back）的三次贝塞尔曲线（慢速结束）。
     * @returns 回退缓动（Back）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutBack() {
      return new _CubicBezier(0.34, 1.56, 0.64, 1);
    }
    /**
     * 获取回退缓动（Back）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 回退缓动（Back）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutBack() {
      return new _CubicBezier(0.68, -0.6, 0.32, 1.6);
    }
    /**
     * 获取弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始）。
     * @returns 弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInElastic() {
      return new _CubicBezier(0.7, -1, 0.84, 1);
    }
    /**
     * 获取弹性缓动（Elastic）的三次贝塞尔曲线（慢速结束）。
     * @returns 弹性缓动（Elastic）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutElastic() {
      return new _CubicBezier(0.16, -1, 0.3, 2);
    }
    /**
     * 获取弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 弹性缓动（Elastic）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutElastic() {
      return new _CubicBezier(0.87, -1, 0.13, 2);
    }
    /**
     * 获取弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始）。
     * @returns 弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始）。
     */
    static get easeInBounce() {
      return new _CubicBezier(0.7, 1.56, 0.84, 1);
    }
    /**
     * 获取弹跳缓动（Bounce）的三次贝塞尔曲线（慢速结束）。
     * @returns 弹跳缓动（Bounce）的三次贝塞尔曲线（慢速结束）。
     */
    static get easeOutBounce() {
      return new _CubicBezier(0.16, -0.56, 0.3, 1);
    }
    /**
     * 获取弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始和结束）。
     * @returns 弹跳缓动（Bounce）的三次贝塞尔曲线（慢速开始和结束）。
     */
    static get easeInOutBounce() {
      return new _CubicBezier(0.87, 1.56, 0.13, 1);
    }
    /**
     * 获取第一个控制点 P1 的 x 轴坐标。
     * @returns 控制点 P1 的 x 轴坐标。
     */
    get x1() {
      return __privateGet(this, _x1);
    }
    set x1(value) {
      __privateSet(this, _x1, MathHelper.clamp(value, 0, 1));
      __privateMethod(this, _CubicBezier_instances, calc_fn).call(this);
    }
    /**
     * 获取第一个控制点 P1 的 y 轴坐标。
     * @returns 控制点 P1 的 y 轴坐标。
     */
    get y1() {
      return __privateGet(this, _y1);
    }
    set y1(value) {
      __privateSet(this, _y1, value);
      __privateMethod(this, _CubicBezier_instances, calc_fn).call(this);
    }
    /**
     * 获取第二个控制点 P2 的 x 轴坐标。
     * @returns 控制点 P2 的 x 轴坐标。
     */
    get x2() {
      return __privateGet(this, _x22);
    }
    set x2(value) {
      __privateSet(this, _x22, MathHelper.clamp(value, 0, 1));
      __privateMethod(this, _CubicBezier_instances, calc_fn).call(this);
    }
    /**
     * 获取第二个控制点 P2 的 y 轴坐标。
     * @returns 控制点 P2 的 y 轴坐标。
     */
    get y2() {
      return __privateGet(this, _y22);
    }
    set y2(value) {
      __privateSet(this, _y22, value);
      __privateMethod(this, _CubicBezier_instances, calc_fn).call(this);
    }
    /**
     * 获取三次贝塞尔曲线起点向量坐标 (P0)。
     * @returns 坐标为 `(0, 0)` 的新 Vector2 实例。
     */
    get p0() {
      return new Vector2(0, 0);
    }
    /**
     * 获取三次贝塞尔曲线第一个控制点向量坐标 (P1)。
     * @returns 坐标为 `(x1, y1)` 的新 Vector2 实例。
     */
    get p1() {
      return new Vector2(__privateGet(this, _x1), __privateGet(this, _y1));
    }
    /**
     * 获取三次贝塞尔曲线第二个控制点向量坐标 (P2)。
     * @returns 坐标为 `(x2, y2)` 的新 Vector2 实例。
     */
    get p2() {
      return new Vector2(__privateGet(this, _x22), __privateGet(this, _y22));
    }
    /**
     * 获取三次贝塞尔曲线终点向量坐标 (P3)。
     * @returns 坐标为 `(1, 1)` 的新 Vector2 实例。
     */
    get p3() {
      return new Vector2(1, 1);
    }
    /**
     * 结构化构造入口，返回使用默认控制点的新 CubicBezier 实例。
     * @returns 使用默认参数创建的 CubicBezier 实例。
     */
    static ["##STRUCT_CONSTRUCTOR##"]() {
      return new _CubicBezier();
    }
    /**
     * 配置按参数数量和类型分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    static [(_x1_dec = [Nn(Number)], _y1_dec = [Nn(Number)], _x2_dec = [Nn(Number)], _y2_dec = [Nn(Number)], CONSTRUCTOR_SYMBOL13)](...params) {
      _CubicBezier[CONSTRUCTOR_SYMBOL13] = St().add([], function() {
        _CubicBezier[CONSTRUCTOR_SYMBOL13].call(this, 0, 0, 1, 1);
      }).add([Vector2, Vector2], function(p1, p2) {
        _CubicBezier[CONSTRUCTOR_SYMBOL13].call(this, p1.x, p1.y, p2.x, p2.y);
      }).add([Number, Number, Number, Number], function(x1, y1, x2, y2) {
        __privateSet(this, _dontCalc, true);
        __privateSet(this, _x1, x1);
        __privateSet(this, _y1, y1);
        __privateSet(this, _x22, x2);
        __privateSet(this, _y22, y2);
        __privateSet(this, _v1, new Vector2());
        __privateSet(this, _v2, new Vector2());
        __privateSet(this, _v3, new Vector2());
        __privateSet(this, _dontCalc, false);
        __privateMethod(this, _CubicBezier_instances, calc_fn).call(this);
      }).compile();
      return _CubicBezier[CONSTRUCTOR_SYMBOL13].apply(this, params);
    }
    /**
     * 通过 `equals` 判断当前曲线与指定曲线是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线相等时返回 `true`；实参不是 `CubicBezier` 时返回 `false`。
     */
    ["=="](...params) {
      _CubicBezier.prototype["=="] = St([_CubicBezier], function(other) {
        return this.equals(other);
      }).any(() => false).compile();
      return _CubicBezier.prototype["=="].apply(this, params);
    }
    /**
     * 通过取反 `equals` 的结果判断当前曲线与指定曲线是否不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线不相等时返回 `true`；实参不是 `CubicBezier` 时返回 `true`。
     */
    ["!="](...params) {
      _CubicBezier.prototype["!="] = St([_CubicBezier], function(other) {
        return !this.equals(other);
      }).any(() => true).compile();
      return _CubicBezier.prototype["!="].apply(this, params);
    }
    /**
     * 使用 x 分量的三次多项式求值。
     * @param params 按重载签名接收的实参列表。
     * @returns 参数 `t` 对应的 x 轴坐标。
     */
    getX(...params) {
      _CubicBezier.prototype.getX = St([Number], function(t) {
        return ((__privateGet(this, _v1).x * t + __privateGet(this, _v2).x) * t + __privateGet(this, _v3).x) * t;
      }).compile();
      return _CubicBezier.prototype.getX.apply(this, params);
    }
    /**
     * 使用 y 分量的三次多项式求值。
     * @param params 按重载签名接收的实参列表。
     * @returns 参数 `t` 对应的 y 轴坐标。
     */
    getY(...params) {
      _CubicBezier.prototype.getY = St().add([Number], function(t) {
        return ((__privateGet(this, _v1).y * t + __privateGet(this, _v2).y) * t + __privateGet(this, _v3).y) * t;
      }).compile();
      return _CubicBezier.prototype.getY.apply(this, params);
    }
    /**
     * 对 x 分量进行牛顿迭代以反解参数 `t`，再返回对应的 y 分量；端点 `x = 0` 和 `x = 1` 直接取 `getY(x)`。
     * @param params 按重载签名接收的实参列表。
     * @returns 求解得到的 y 轴坐标。
     */
    solve(...params) {
      _CubicBezier.prototype.solve = St().add([Number], function(x2) {
        if (x2 === 0 || x2 === 1) return this.getY(x2);
        let t = x2;
        for (let i = 0; i < 8; i++) {
          const g = this.getX(t) - x2;
          if (Math.abs(g) < Number.EPSILON) return this.getY(t);
          const d = (3 * __privateGet(this, _v1).x * t + 2 * __privateGet(this, _v2).x) * t + __privateGet(this, _v3).x;
          if (Math.abs(d) < Number.EPSILON) break;
          t -= g / d;
        }
        return this.getY(t);
      }).compile();
      return _CubicBezier.prototype.solve.apply(this, params);
    }
    /**
     * 比较当前曲线与指定曲线的两个控制点坐标是否相同。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线的控制点坐标均相同时返回 `true`；实参不是 `CubicBezier` 时返回 `false`。
     */
    equals(...params) {
      _CubicBezier.prototype.equals = St([_CubicBezier], function(cubicBezier) {
        return this.p1.equals(cubicBezier.p1) && this.p2.equals(cubicBezier.p2);
      }).any(() => false).compile();
      return _CubicBezier.prototype.equals.apply(this, params);
    }
    /**
     * 通过 JSON 序列化生成当前曲线的字符串表示。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前曲线的 JSON 字符串。
     */
    toString(...params) {
      _CubicBezier.prototype.toString = St([], function() {
        return JSON.stringify(this);
      }).compile();
      return _CubicBezier.prototype.toString.apply(this, params);
    }
    /**
     * 返回当前三次贝塞尔曲线的 JSON 格式表示。
     * @returns 包含 `p0`、`p1`、`p2`、`p3` 四个点 JSON 表示的普通对象。
     */
    toJSON() {
      return {
        /** 起点 P0 的 JSON 表示。 */
        p0: this.p0.toJSON(),
        /** 第一个控制点 P1 的 JSON 表示。 */
        p1: this.p1.toJSON(),
        /** 第二个控制点 P2 的 JSON 表示。 */
        p2: this.p2.toJSON(),
        /** 终点 P3 的 JSON 表示。 */
        p3: this.p3.toJSON()
      };
    }
  };
  _init13 = __decoratorStart(null);
  _dontCalc = new WeakMap();
  _x1 = new WeakMap();
  _y1 = new WeakMap();
  _x22 = new WeakMap();
  _y22 = new WeakMap();
  _v1 = new WeakMap();
  _v2 = new WeakMap();
  _v3 = new WeakMap();
  _CubicBezier_instances = new WeakSet();
  /**
   * 根据控制点坐标重新计算三次多项式的系数向量；构造期间由 `#dontCalc` 暂缓执行。
   */
  calc_fn = function() {
    if (__privateGet(this, _dontCalc)) return;
    __privateGet(this, _v3).x = 3 * __privateGet(this, _x1);
    __privateGet(this, _v3).y = 3 * __privateGet(this, _y1);
    __privateGet(this, _v2).x = 3 * (__privateGet(this, _x22) - __privateGet(this, _x1)) - __privateGet(this, _v3).x;
    __privateGet(this, _v2).y = 3 * (__privateGet(this, _y22) - __privateGet(this, _y1)) - __privateGet(this, _v3).y;
    __privateGet(this, _v1).x = 1 - __privateGet(this, _v3).x - __privateGet(this, _v2).x;
    __privateGet(this, _v1).y = 1 - __privateGet(this, _v3).y - __privateGet(this, _v2).y;
  };
  __decorateElement(_init13, 3, "x1", _x1_dec, _CubicBezier);
  __decorateElement(_init13, 3, "y1", _y1_dec, _CubicBezier);
  __decorateElement(_init13, 3, "x2", _x2_dec, _CubicBezier);
  __decorateElement(_init13, 3, "y2", _y2_dec, _CubicBezier);
  __decoratorMetadata(_init13, _CubicBezier);
  var CubicBezier = _CubicBezier;

  // src/curve.ts
  init_dist();
  init_decorator();

  // src/curve-continuity.ts
  init_dist2();
  var CurveContinuity = Ye2.define({
    /**
     * 在相邻关键点之间采用平滑插值。
     */
    smooth: 0,
    /**
     * 不在相邻关键点之间插值；位置达到下一个关键点之前保持前一个关键点的值。
     */
    step: 1
  });
  var curve_continuity_default = CurveContinuity;

  // src/curve-key-collection.ts
  init_list();
  init_dist();

  // src/curve-key.ts
  init_dist();
  init_decorator();
  var CONSTRUCTOR_SYMBOL14 = /* @__PURE__ */ Symbol("constructor");
  var _value_dec, _tangentOut_dec, _tangentIn_dec, _continuity_dec, _continuity, _init14, _tangentIn, _tangentOut, _value, _position2;
  var _CurveKey = class _CurveKey {
    /**
     * 按重载签名分发构造参数，并初始化关键点的位置、值、切线和连续性。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params) {
      __runInitializers(_init14, 5, this);
      /**
       * 描述当前关键点到下一个关键点的线段采用平滑插值还是阶跃形式。
       */
      __privateAdd(this, _continuity, null);
      /**
       * 表示曲线从前一个关键点接近当前关键点时使用的入切线值。
       */
      __privateAdd(this, _tangentIn, 0);
      /**
       * 表示曲线从当前关键点离开并接近下一个关键点时的出切线值。
       */
      __privateAdd(this, _tangentOut, 0);
      /**
       * 当前关键点的曲线值。
       */
      __privateAdd(this, _value, 0);
      /**
       * 当前关键点在曲线上的位置。
       */
      __privateAdd(this, _position2, 0);
      _CurveKey[CONSTRUCTOR_SYMBOL14].apply(this, params);
    }
    /**
     * 获取当前关键点的连续性类型。
     * @returns 当前关键点的 CurveContinuity 值。
     */
    get continuity() {
      return __privateGet(this, _continuity);
    }
    set continuity(value) {
      __privateSet(this, _continuity, value);
    }
    /**
     * 获取当前关键点的入切线值。
     * @returns 从前一个关键点接近当前点时的切线值。
     */
    get tangentIn() {
      return __privateGet(this, _tangentIn);
    }
    set tangentIn(value) {
      __privateSet(this, _tangentIn, value);
    }
    /**
     * 获取当前关键点的出切线值。
     * @returns 从当前点离开并接近下一个点时的切线值。
     */
    get tangentOut() {
      return __privateGet(this, _tangentOut);
    }
    set tangentOut(value) {
      __privateSet(this, _tangentOut, value);
    }
    /**
     * 获取当前关键点的曲线值。
     * @returns 当前关键点的值。
     */
    get value() {
      return __privateGet(this, _value);
    }
    set value(value) {
      __privateSet(this, _value, value);
    }
    /**
     * 获取当前关键点在曲线上的位置。
     * @returns 当前关键点的位置。
     */
    get position() {
      return __privateGet(this, _position2);
    }
    /**
     * 配置按参数数量和类型分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    static [(_continuity_dec = [An(() => curve_continuity_default)], _tangentIn_dec = [Nn(Number)], _tangentOut_dec = [Nn(Number)], _value_dec = [Nn(Number)], CONSTRUCTOR_SYMBOL14)](...params) {
      _CurveKey[CONSTRUCTOR_SYMBOL14] = St().add([Number, Number], function(position, value) {
        __privateSet(this, _continuity, curve_continuity_default.smooth);
        __privateSet(this, _tangentIn, 0);
        __privateSet(this, _tangentOut, 0);
        __privateSet(this, _value, value);
        __privateSet(this, _position2, position);
      }).add([Number, Number, Number, Number], function(position, value, tangentIn, tangentOut) {
        __privateSet(this, _continuity, curve_continuity_default.smooth);
        __privateSet(this, _tangentIn, tangentIn);
        __privateSet(this, _tangentOut, tangentOut);
        __privateSet(this, _value, value);
        __privateSet(this, _position2, position);
      }).add([Number, Number, Number, Number, curve_continuity_default], function(position, value, tangentIn, tangentOut, continuity) {
        __privateSet(this, _continuity, continuity);
        __privateSet(this, _tangentIn, tangentIn);
        __privateSet(this, _tangentOut, tangentOut);
        __privateSet(this, _value, value);
        __privateSet(this, _position2, position);
      }).compile();
      return _CurveKey[CONSTRUCTOR_SYMBOL14].apply(this, params);
    }
    /**
     * 按连续性、位置、入切线、出切线和值的顺序遍历当前关键点的状态。
     * @returns 依次产出当前关键点属性的迭代器。
     */
    *[Symbol.iterator]() {
      yield __privateGet(this, _continuity);
      yield __privateGet(this, _position2);
      yield __privateGet(this, _tangentIn);
      yield __privateGet(this, _tangentOut);
      yield __privateGet(this, _value);
    }
    /**
     * 通过 `equals` 判断当前关键点与指定关键点是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个关键点相等时返回 `true`，否则返回 `false`。
     */
    ["=="](...params) {
      return this.equals.apply(this, params);
    }
    /**
     * 通过取反 `equals` 的结果判断当前关键点与指定关键点是否不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个关键点不相等时返回 `true`，否则返回 `false`。
     */
    ["!="](...params) {
      return !this.equals.apply(this, params);
    }
    /**
     * 使用当前关键点的全部属性创建新实例。
     * @param params 按重载签名接收的实参列表。
     * @returns 新的 CurveKey 实例。
     */
    clone(...params) {
      _CurveKey.prototype.clone = St([], function() {
        return new _CurveKey(__privateGet(this, _position2), __privateGet(this, _value), __privateGet(this, _tangentIn), __privateGet(this, _tangentOut), __privateGet(this, _continuity));
      }).compile();
      return _CurveKey.prototype.clone.apply(this, params);
    }
    /**
     * 比较当前关键点与指定关键点的位置。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前位置大于、等于或小于指定位置时分别返回 `1`、`0` 或 `-1`。
     */
    compareTo(...params) {
      _CurveKey.prototype.compareTo = St([_CurveKey], function(other) {
        if (__privateGet(this, _position2) > __privateGet(other, _position2)) return 1;
        else if (__privateGet(this, _position2) < __privateGet(other, _position2)) return -1;
        else return 0;
      }).compile();
      return _CurveKey.prototype.compareTo.apply(this, params);
    }
    /**
     * 比较当前关键点与指定关键点的全部属性是否严格相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 全部属性相等时返回 `true`；实参不是 CurveKey 时返回 `false`。
     */
    equals(...params) {
      _CurveKey.prototype.equals = St([_CurveKey], function(other) {
        return __privateGet(this, _position2) === __privateGet(other, _position2) && __privateGet(this, _value) === __privateGet(other, _value) && __privateGet(this, _tangentIn) === __privateGet(other, _tangentIn) && __privateGet(this, _tangentOut) === __privateGet(other, _tangentOut) && __privateGet(this, _continuity) === __privateGet(other, _continuity);
      }).any(() => false).compile();
      return _CurveKey.prototype.equals.apply(this, params);
    }
    /**
     * 通过 JSON 序列化生成当前关键点的字符串表示。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前关键点的 JSON 字符串。
     */
    toString(...params) {
      _CurveKey.prototype.toString = St([], function() {
        return JSON.stringify(this);
      }).compile();
      return _CurveKey.prototype.toString.apply(this, params);
    }
    /**
     * 返回当前 CurveKey 的 JSON 表示形式。
     * @returns 包含位置、值、入/出切线和连续性字段的普通对象。
     */
    toJSON() {
      return {
        /** 关键点在曲线上的位置。 */
        position: __privateGet(this, _position2),
        /** 关键点的曲线值。 */
        value: __privateGet(this, _value),
        /** 从前一个关键点接近当前点时的入切线值。 */
        tangentIn: __privateGet(this, _tangentIn),
        /** 从当前点离开并接近下一个点时的出切线值。 */
        tangentOut: __privateGet(this, _tangentOut),
        /** 当前关键点的连续性类型。 */
        continuity: __privateGet(this, _continuity)
      };
    }
  };
  _init14 = __decoratorStart(null);
  _continuity = new WeakMap();
  _tangentIn = new WeakMap();
  _tangentOut = new WeakMap();
  _value = new WeakMap();
  _position2 = new WeakMap();
  __decorateElement(_init14, 3, "continuity", _continuity_dec, _CurveKey);
  __decorateElement(_init14, 3, "tangentIn", _tangentIn_dec, _CurveKey);
  __decorateElement(_init14, 3, "tangentOut", _tangentOut_dec, _CurveKey);
  __decorateElement(_init14, 3, "value", _value_dec, _CurveKey);
  __decoratorMetadata(_init14, _CurveKey);
  var CurveKey = _CurveKey;

  // src/curve-key-collection.ts
  var CurveKeyCollection = class _CurveKeyCollection extends re {
    /**
     * 初始化空集合，并将列表的元素类型设为 CurveKey。
     */
    constructor() {
      super(CurveKey);
    }
    /**
     * 通过 `equals` 判断当前集合与指定集合是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个集合相等时返回 `true`，否则返回 `false`。
     */
    ["=="](...params) {
      return this.equals.apply(this, params);
    }
    /**
     * 通过取反 `equals` 的结果判断当前集合与指定集合是否不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个集合不相等时返回 `true`，否则返回 `false`。
     */
    ["!="](...params) {
      return !this.equals.apply(this, params);
    }
    /**
     * 创建当前集合的浅拷贝并按顺序加入全部关键点。
     * @param params 按重载签名接收的实参列表。
     * @returns 包含相同 CurveKey 引用的新 CurveKeyCollection。
     */
    clone(...params) {
      _CurveKeyCollection.prototype.clone = St([], function() {
        const newCurveKeyCollection = new _CurveKeyCollection();
        newCurveKeyCollection.addRange(this);
        return newCurveKeyCollection;
      }).compile();
      return _CurveKeyCollection.prototype.clone.apply(this, params);
    }
    /**
     * 按顺序比较两个集合的长度和对应位置的关键点。
     * @param params 按重载签名接收的实参列表。
     * @returns 两个集合相等时返回 `true`；实参不是 CurveKeyCollection 时返回 `false`。
     */
    equals(...params) {
      _CurveKeyCollection.prototype.equals = St([_CurveKeyCollection], function(other) {
        const length = this.length;
        if (length !== other.length) return false;
        for (let i = 0; i < length; i++) {
          const a = this.get(i), b = other.get(i);
          if (a !== b && (!a || !b || !a.equals(b))) return false;
        }
        return true;
      }).any(() => false).compile();
      return _CurveKeyCollection.prototype.equals.apply(this, params);
    }
    /**
     * 返回表示当前 CurveKeyCollection 的字符串。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前集合序列化后的 JSON 字符串。
     */
    toString(...params) {
      _CurveKeyCollection.prototype.toString = St([], function() {
        return JSON.stringify(this);
      }).compile();
      return _CurveKeyCollection.prototype.toString.apply(this, params);
    }
    /**
     * 返回由各关键点 JSON 表示组成的数组；缺失的关键点以 `null` 占位。
     * @returns 当前集合的 JSON 兼容数组。
     */
    toJSON() {
      return Array.from(this, (key) => key?.toJSON() ?? null);
    }
  };

  // src/curve-loop-type.ts
  init_dist2();
  var CurveLoopType = Ye2.define({
    /**
     * 起点之前取第一个关键点的值，终点之后取最后一个关键点的值。
     */
    constant: 0,
    /**
     * 越过端点的位置绕回曲线的另一侧，按关键帧区间周期重复。
     */
    cycle: 1,
    /**
     * 越过端点的位置绕回曲线的另一侧并重复，同时按首尾关键点差值进行偏移：
     * 偏移量等于最后一个关键点与第一个关键点的值之差乘以环绕次数；
     * 位置在起点之前时减去偏移量，在终点之后时加上偏移量。
     */
    cycleOffset: 2,
    /**
     * 越过端点的位置在曲线两侧之间来回反射。
     */
    oscillate: 3,
    /**
     * 使用线性外推求取端点之外的值。
     */
    linear: 4
  });
  var curve_loop_type_default = CurveLoopType;

  // src/curve-tangent.ts
  init_dist2();
  var CurveTangent = Ye2.define({
    /**
     * 切线始终为零。
     */
    flat: 0,
    /**
     * 线性切线取当前关键点值与相邻关键点值之差。
     * 对于内部关键点 `i`，`tangentIn = keys[i].value - keys[i - 1].value`，
     * `tangentOut = keys[i + 1].value - keys[i].value`；缺少相邻点时对应切线为零。
     */
    linear: 1,
    /**
     * 平滑切线利用相邻关键点的值和位置，使入切线与出切线平滑过渡。
     * 对于存在前后相邻点的内部关键点 `i`：
     * `tangentIn = (keys[i + 1].value - keys[i - 1].value) * ((keys[i].position - keys[i - 1].position) / (keys[i + 1].position - keys[i - 1].position))`，
     * `tangentOut = (keys[i + 1].value - keys[i - 1].value) * ((keys[i + 1].position - keys[i].position) / (keys[i + 1].position - keys[i - 1].position))`；
     * 边界关键点的缺失邻居按当前点处理，位置跨度过小时对应切线为零。
     */
    smooth: 2
  });
  var curve_tangent_default = CurveTangent;

  // src/curve.ts
  init_list2();
  var CONSTRUCTOR_SYMBOL15 = /* @__PURE__ */ Symbol("constructor");
  function interpolate(prev, next, position) {
    if (prev.continuity === curve_continuity_default.step || next.position === prev.position) {
      return position >= next.position ? next.value : prev.value;
    }
    const t = (position - prev.position) / (next.position - prev.position);
    const ts = t * t, tss = ts * t;
    return (2 * tss - 3 * ts + 1) * prev.value + (tss - 2 * ts + t) * prev.tangentOut + (3 * ts - 2 * tss) * next.value + (tss - ts) * next.tangentIn;
  }
  function evaluateKeys(position, first, last, pre, post, sample2) {
    const before = position < first.position;
    if (!before && position <= last.position) return sample2(position);
    const loop = before ? pre : post;
    if (loop === curve_loop_type_default.constant) return before ? first.value : last.value;
    if (loop === curve_loop_type_default.linear) {
      return before ? first.value - first.tangentIn * (first.position - position) : last.value + first.tangentOut * (position - last.position);
    }
    const period = last.position - first.position;
    if (period <= 0) return before ? first.value : last.value;
    const turns = (position - first.position) / period;
    const cycle = turns < 0 ? Math.ceil(turns) - 1 : Math.floor(turns);
    const t = loop === curve_loop_type_default.oscillate && cycle % 2 !== 0 ? last.position - position + first.position + cycle * period : position - cycle * period;
    return loop === curve_loop_type_default.cycleOffset ? sample2(t) + cycle * (last.value - first.value) : sample2(t);
  }
  var _preLoop_dec, _postLoop_dec, _postLoop, _init15, _preLoop, _keys;
  var _Curve = class _Curve {
    /**
     * 按重载签名分发构造参数，并初始化曲线的延伸策略与关键点集合。
     * @param params 按重载签名接收的实参列表。
     */
    constructor(...params) {
      __runInitializers(_init15, 5, this);
      /**
       * 指定如何处理大于曲线最后一个关键点位置的位置。
       */
      __privateAdd(this, _postLoop, null);
      /**
       * 指定如何处理小于曲线第一个关键点位置的位置。
       */
      __privateAdd(this, _preLoop, null);
      /**
       * 构成曲线的关键点集合。
       */
      __privateAdd(this, _keys, null);
      _Curve[CONSTRUCTOR_SYMBOL15].apply(this, params);
    }
    /**
     * 获取大于曲线最后一个关键点位置时的循环策略。
     * @returns 当前的后延伸循环类型。
     */
    get postLoop() {
      return __privateGet(this, _postLoop);
    }
    set postLoop(value) {
      __privateSet(this, _postLoop, value);
    }
    /**
     * 获取小于曲线第一个关键点位置时的循环策略。
     * @returns 当前的前延伸循环类型。
     */
    get preLoop() {
      return __privateGet(this, _preLoop);
    }
    set preLoop(value) {
      __privateSet(this, _preLoop, value);
    }
    /**
     * 获取构成曲线的关键点集合。
     * @returns 当前 Curve 的关键点集合。
     */
    get keys() {
      return __privateGet(this, _keys);
    }
    /**
     * 获取指示曲线是否为常量的布尔值。
     * @returns 关键点数量不超过 1 时返回 `true`，否则返回 `false`。
     */
    get isConstant() {
      return __privateGet(this, _keys).length <= 1;
    }
    /**
     * 配置按参数数量分发的构造重载。
     * @param params 按重载签名接收的实参列表。
     */
    static [(_postLoop_dec = [An(() => curve_loop_type_default)], _preLoop_dec = [An(() => curve_loop_type_default)], CONSTRUCTOR_SYMBOL15)](...params) {
      _Curve[CONSTRUCTOR_SYMBOL15] = St([], function() {
        __privateSet(this, _postLoop, curve_loop_type_default.constant);
        __privateSet(this, _preLoop, curve_loop_type_default.constant);
        __privateSet(this, _keys, new CurveKeyCollection());
      }).compile();
      return _Curve[CONSTRUCTOR_SYMBOL15].apply(this, params);
    }
    /**
     * 依次遍历曲线的后延伸循环类型和前延伸循环类型。
     * @returns 依次产出 `postLoop` 与 `preLoop` 的迭代器。
     */
    *[Symbol.iterator]() {
      yield __privateGet(this, _postLoop);
      yield __privateGet(this, _preLoop);
    }
    /**
     * 通过 `equals` 判断当前曲线与指定曲线是否相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线相等时返回 `true`；实参不是 `Curve` 时返回 `false`。
     */
    ["=="](...params) {
      return this.equals.apply(this, params);
    }
    /**
     * 通过取反 `equals` 的结果判断当前曲线与指定曲线是否不相等。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线不相等时返回 `true`；实参不是 `Curve` 时返回 `true`。
     */
    ["!="](...params) {
      return !this.equals.apply(this, params);
    }
    /**
     * 复制当前曲线的关键点集合与前、后循环类型。
     * @param params 按重载签名接收的实参列表。
     * @returns 新的 Curve 实例。
     */
    clone(...params) {
      _Curve.prototype.clone = St([], function() {
        const curve = new _Curve();
        __privateSet(curve, _keys, __privateGet(this, _keys).clone());
        __privateSet(curve, _preLoop, __privateGet(this, _preLoop));
        __privateSet(curve, _postLoop, __privateGet(this, _postLoop));
        return curve;
      }).compile();
      return _Curve.prototype.clone.apply(this, params);
    }
    /**
     * 按重载签名分发切线计算参数；单类型重载会让入切线和出切线共用该切线类型。
     * @param params 按重载签名接收的实参列表。
     * @returns 分发调用后的返回值；重载处理函数本身不返回结果。
     */
    computeTangent(...params) {
      _Curve.prototype.computeTangent = St().add([Number, curve_tangent_default], function(keyIndex, tangentType) {
        this.computeTangent(keyIndex, tangentType, tangentType);
      }).add([Number, curve_tangent_default, curve_tangent_default], function(keyIndex, tangentInType, tangentOutType) {
        const keys = __privateGet(this, _keys);
        const key = requireElement(keys.get(keyIndex));
        let p0, p, p1;
        p0 = p = p1 = key.position;
        let v0, v2, v1;
        v0 = v2 = v1 = key.value;
        if (keyIndex > 0) {
          const prev = requireElement(keys.get(keyIndex - 1));
          p0 = prev.position;
          v0 = prev.value;
        }
        const keyLength = keys.length;
        if (keyIndex < keyLength - 1) {
          const next = requireElement(keys.get(keyIndex + 1));
          p1 = next.position;
          v1 = next.value;
        }
        switch (tangentInType) {
          case curve_tangent_default.flat:
            key.tangentIn = 0;
            break;
          case curve_tangent_default.linear:
            key.tangentIn = v2 - v0;
            break;
          case curve_tangent_default.smooth:
            const pn = p1 - p0;
            if (Math.abs(pn) < Number.EPSILON) {
              key.tangentIn = 0;
            } else {
              key.tangentIn = (v1 - v0) * ((p - p0) / pn);
            }
            break;
        }
        switch (tangentOutType) {
          case curve_tangent_default.flat:
            key.tangentOut = 0;
            break;
          case curve_tangent_default.linear:
            key.tangentOut = v1 - v2;
            break;
          case curve_tangent_default.smooth:
            const pn = p1 - p0;
            if (Math.abs(pn) < Number.EPSILON) {
              key.tangentOut = 0;
            } else {
              key.tangentOut = (v1 - v0) * ((p1 - p) / pn);
            }
            break;
        }
      }).compile();
      return _Curve.prototype.computeTangent.apply(this, params);
    }
    /**
     * 按重载签名分发全曲线切线计算参数；单类型重载会让入切线和出切线共用该切线类型。
     * @param params 按重载签名接收的实参列表。
     * @returns 分发调用后的返回值；重载处理函数本身不返回结果。
     */
    computeTangents(...params) {
      _Curve.prototype.computeTangents = St().add([curve_tangent_default], function(tangentType) {
        this.computeTangents(tangentType, tangentType);
      }).add([curve_tangent_default, curve_tangent_default], function(tangentInType, tangentOutType) {
        for (let i = 0; i < __privateGet(this, _keys).length; ++i) {
          this.computeTangent(i, tangentInType, tangentOutType);
        }
      }).compile();
      return _Curve.prototype.computeTangents.apply(this, params);
    }
    /**
     * 对位置严格递增的关键帧创建独立采样快照。重复命中同一区间为 O(1)，随机查找为 O(log n)。
     * 原曲线后续编辑不会影响快照，编辑完成后需重新创建采样器。
     * @returns 接收曲线位置并返回对应曲线值的采样函数；传入非有限位置时会抛出 `RangeError`。
     */
    createSampler() {
      const keys = Array.from(__privateGet(this, _keys), (key) => requireElement(key).clone());
      for (let i = 0; i < keys.length; i++) {
        if (!Number.isFinite(keys[i].position) || i > 0 && keys[i - 1].position >= keys[i].position) {
          throw new RangeError("\u91C7\u6837\u5FEB\u7167\u9700\u8981\u6309\u4F4D\u7F6E\u4E25\u683C\u9012\u589E\u7684\u6709\u9650\u5173\u952E\u5E27\u3002");
        }
      }
      const pre = this.preLoop, post = this.postLoop;
      let index = 1;
      const sample2 = (position) => {
        if (position > keys[index].position || position < keys[index - 1].position) {
          let lo = 1, hi = keys.length - 1;
          while (lo < hi) {
            const mid = lo + Math.floor((hi - lo) / 2);
            if (keys[mid].position < position) lo = mid + 1;
            else hi = mid;
          }
          index = lo;
        }
        return interpolate(keys[index - 1], keys[index], position);
      };
      return (position) => {
        if (!Number.isFinite(position)) throw new RangeError("\u91C7\u6837\u4F4D\u7F6E\u5FC5\u987B\u6709\u9650\u3002");
        if (keys.length < 2) return keys[0]?.value ?? 0;
        return evaluateKeys(position, keys[0], keys[keys.length - 1], pre, post, sample2);
      };
    }
    /**
     * 按重载签名分发位置求值：空曲线返回 0，单关键点曲线返回该点值，多关键点曲线按当前顺序采样。
     * @param params 按重载签名接收的实参列表。
     * @returns 指定位置处的曲线值。
     */
    evaluate(...params) {
      _Curve.prototype.evaluate = St([Number], function(position) {
        const keys = __privateGet(this, _keys);
        const length = keys.length;
        if (length === 0) return 0;
        const get = keys.get;
        const first = requireElement(get(0));
        if (length === 1) return first.value;
        const last = requireElement(get(length - 1));
        return evaluateKeys(position, first, last, this.preLoop, this.postLoop, (t) => {
          let prev = first;
          for (let i = 1; i < length; ++i) {
            const next = i === length - 1 ? last : requireElement(get(i));
            if (next.position >= t) return interpolate(prev, next, t);
            prev = next;
          }
          return 0;
        });
      }).compile();
      return _Curve.prototype.evaluate.apply(this, params);
    }
    /**
     * 比较当前曲线与指定曲线的前、后循环类型及关键点集合。
     * @param params 按重载签名接收的实参列表。
     * @returns 两条曲线相等时返回 `true`；实参不是 `Curve` 时返回 `false`。
     */
    equals(...params) {
      _Curve.prototype.equals = St([_Curve], function(other) {
        return __privateGet(this, _postLoop) === __privateGet(other, _postLoop) && __privateGet(this, _preLoop) === __privateGet(other, _preLoop) && __privateGet(this, _keys).equals(__privateGet(other, _keys));
      }).any(() => false).compile();
      return _Curve.prototype.equals.apply(this, params);
    }
    /**
     * 通过 JSON 序列化生成当前曲线的字符串表示。
     * @param params 按重载签名接收的实参列表。
     * @returns 当前曲线的 JSON 字符串。
     */
    toString(...params) {
      _Curve.prototype.toString = St([], function() {
        return JSON.stringify(this);
      }).compile();
      return _Curve.prototype.toString.apply(this, params);
    }
    /**
     * 返回当前 Curve 的 JSON 表示形式。
     * @returns 包含前延伸循环类型、后延伸循环类型和关键点集合的普通对象。
     */
    toJSON() {
      return {
        /** 后延伸循环类型。 */
        postLoop: __privateGet(this, _postLoop),
        /** 前延伸循环类型。 */
        preLoop: __privateGet(this, _preLoop),
        /** 当前曲线的关键点集合。 */
        keys: __privateGet(this, _keys)
      };
    }
  };
  _init15 = __decoratorStart(null);
  _postLoop = new WeakMap();
  _preLoop = new WeakMap();
  _keys = new WeakMap();
  __decorateElement(_init15, 3, "postLoop", _postLoop_dec, _Curve);
  __decorateElement(_init15, 3, "preLoop", _preLoop_dec, _Curve);
  __decoratorMetadata(_init15, _Curve);
  var Curve = _Curve;

  // src/splines.ts
  init_vector2();
  init_vector3();

  // src/compute/splines.ts
  init_vector2();
  init_vector3();
  init_runtime();
  function polynomial(s2, origin, sign) {
    const c2 = new Float64Array((s2.degree + 1) * 3);
    let scale = 1;
    for (let i = 0; i <= s2.degree; i++) {
      if (i) scale *= sign / i;
      const d = s2.at(origin, i);
      for (let k = 0; k < 3; k++) c2[3 * i + k] = d[k] * scale;
    }
    if (!c2.every(Number.isFinite)) throw new RangeError("\u6837\u6761\u591A\u9879\u5F0F\u7CFB\u6570\u5FC5\u987B\u6709\u9650");
    return c2;
  }
  var Piece = class {
    /**
     * 编译单个多项式区间，生成多项式系数、端点缓存与分段弧长表。
     * @param s 源区间描述。
     * @param samples 当前区间的弧长表分段数，决定 `lut` 的长度。
     * @param offset 当前区间起点在整条曲线上的累计弧长。
     */
    constructor(s2, samples, offset) {
      /** 区间在整条曲线上的起始归一化参数。 */
      __publicField(this, "start");
      /** 区间在整条曲线上的结束归一化参数。 */
      __publicField(this, "end");
      /** 从区间起点展开的升幂交错 xyz 系数数组。 */
      __publicField(this, "c");
      /** 高次区间从区间终点反向展开的系数数组，仅次数大于 3 时存在。 */
      __publicField(this, "reverse");
      /** 区间终点位置缓存，避免 Horner 相消影响驻点附近的精度。 */
      __publicField(this, "endpoint");
      /** 区间终点一阶导数缓存，避免驻点切线因相消而变为非零值。 */
      __publicField(this, "velocity");
      /** 当前区间的累计弧长查表数组，首项为 0，后续项对应均匀局部参数。 */
      __publicField(this, "lut");
      /** 当前区间起点在整条曲线上的累计弧长。 */
      __publicField(this, "offset");
      /** 当前区间终点在整条曲线上的累计弧长。 */
      __publicField(this, "limit");
      this.start = s2.start;
      this.end = s2.end;
      this.c = polynomial(s2, 0, 1);
      if (s2.degree > 3) this.reverse = polynomial(s2, 1, -1);
      this.endpoint = s2.at(1, 0);
      this.velocity = s2.at(1, 1);
      this.offset = offset;
      const lut = this.lut = new Float64Array(samples + 1);
      for (let i = 1; i <= samples; i++) {
        const a = (i - 1) / samples, b = i / samples;
        lut[i] = lut[i - 1] + this.integrate(a, b, this.gauss(a, b), 14);
      }
      this.limit = offset + lut[samples];
      if (!Number.isFinite(this.limit)) throw new RangeError("\u6837\u6761\u5F27\u957F\u5FC5\u987B\u6709\u9650");
    }
    /**
     * 计算区间局部参数处指定阶导数在某一坐标轴上的分量。
     * @param u 区间内归一化参数，范围为 [0, 1]。
     * @param order 导数阶数；0 为位置，1 为一阶导数，2 为二阶导数。
     * @param axis 坐标轴索引，0、1、2 分别对应 x、y、z。
     * @returns 对应阶数与坐标轴上的数值分量。
     */
    value(u2, order, axis) {
      if (u2 === 1 && order < 2) return (order ? this.velocity : this.endpoint)[axis];
      const backwards = this.reverse && u2 > 0.5;
      const c2 = backwards ? this.reverse : this.c;
      if (backwards) u2 = 1 - u2;
      let v2 = 0;
      for (let j4 = c2.length / 3 - 1; j4 >= order; --j4) {
        const k = order === 0 ? 1 : order === 1 ? j4 : j4 * (j4 - 1);
        v2 = v2 * u2 + k * c2[3 * j4 + axis];
      }
      return backwards && order === 1 ? -v2 : v2;
    }
    /**
     * 计算区间局部参数处的速率（速度向量的欧氏模长）。
     * @param u 区间内归一化参数。
     * @returns 速度向量的模长；驻点处为 0。
     */
    speed(u2) {
      return Math.hypot(this.value(u2, 1, 0), this.value(u2, 1, 1), this.value(u2, 1, 2));
    }
    /**
     * 用三点 Gauss-Legendre 公式估算区间上的弧长增量。
     * 编译时自适应细分，运行时只在命中的表格内校正。
     * @param a 局部积分下限。
     * @param b 局部积分上限。
     * @returns 区间 `[a, b]` 上速率的近似积分。
     */
    gauss(a, b) {
      const m = (a + b) * 0.5, d = (b - a) * 0.3872983346207417;
      return (b - a) / 18 * (5 * (this.speed(m - d) + this.speed(m + d)) + 8 * this.speed(m));
    }
    /**
     * 自适应细分积分区间，直到相邻两层的估计足够接近。
     * @param a 局部积分下限。
     * @param b 局部积分上限。
     * @param whole 当前区间的一次 Gauss 求积估计。
     * @param depth 剩余最大细分深度。
     * @returns 区间 `[a, b]` 上的细化弧长估计。
     */
    integrate(a, b, whole, depth) {
      if (!Number.isFinite(whole)) throw new RangeError("\u6837\u6761\u901F\u5EA6\u5FC5\u987B\u6709\u9650");
      const m = (a + b) * 0.5, left = this.gauss(a, m), right = this.gauss(m, b);
      const sum = left + right;
      if (depth === 0 || Math.abs(sum - whole) <= 1e-10 * sum && this.value(a, 1, 0) * this.value(b, 1, 0) + this.value(a, 1, 1) * this.value(b, 1, 1) + this.value(a, 1, 2) * this.value(b, 1, 2) >= 0) return sum;
      return this.integrate(a, m, left, depth - 1) + this.integrate(m, b, right, depth - 1);
    }
    /**
     * 估算从局部参数 `a` 到 `u` 的弧长增量。
     * @param a 区间起点的局部参数。
     * @param u 区间终点的局部参数。
     * @returns 从 `a` 到 `u` 的近似弧长增量。
     */
    partial(a, u2) {
      if (u2 === a) return 0;
      const estimate = this.gauss(a, u2);
      return this.lut.length <= 32 ? this.integrate(a, u2, estimate, 14) : estimate;
    }
    /**
     * 查询区间局部参数处相对于整条曲线起点的累计弧长。
     * @param u 区间内归一化参数；大于等于 1 时返回区间终点累计弧长。
     * @returns 从整条曲线起点到 `u` 的累计弧长。
     */
    arc(u2) {
      const n = this.lut.length - 1;
      if (u2 >= 1) return this.limit;
      const i = Math.floor(n * u2);
      return this.offset + this.lut[i] + this.partial(i / n, u2);
    }
    /**
     * 在区间内按目标总弧长反求局部归一化参数。
     * @param distance 从整条曲线起点量起的累计弧长。
     * @returns 对应的区间局部参数；不超过区间起点时返回 0，达到或超过区间终点时返回 1。
     */
    byDistance(distance) {
      if (distance <= this.offset) return 0;
      if (distance >= this.limit) return 1;
      const d = distance - this.offset, lut = this.lut, n = lut.length - 1;
      let l2 = 0, r = n;
      while (r - l2 > 1) {
        const m = l2 + r >>> 1;
        if (lut[m] < d) l2 = m;
        else r = m;
      }
      if (d === lut[r]) return r / n;
      const a = l2 / n, b = r / n;
      let u2 = (l2 + (d - lut[l2]) / (lut[r] - lut[l2])) / n;
      let lo = a, hi = b;
      for (let i = 0; i < 24; i++) {
        const error = lut[l2] + this.partial(a, u2) - d;
        if (Math.abs(error) <= 1e-12 * lut[n]) break;
        if (error < 0) lo = u2;
        else hi = u2;
        const next = u2 - error / this.speed(u2);
        u2 = next > lo && next < hi ? next : (lo + hi) * 0.5;
      }
      return u2;
    }
  };
  var pieces = /* @__PURE__ */ new WeakMap();
  function locate(parts, x2, distance) {
    let lo = 0, hi = parts.length - 1;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (distance ? x2 <= parts[mid].limit : x2 < parts[mid].end) hi = mid;
      else lo = mid + 1;
    }
    return parts[lo];
  }
  function sample(parts, dim, op, x2, out, i) {
    if (Number.isNaN(x2)) throw new RangeError("\u53C2\u6570\u6216\u8DDD\u79BB\u4E0D\u80FD\u4E3A NaN");
    const distance = op === "sampleByDistance";
    const p = locate(parts, x2, distance);
    const u2 = distance ? x2 > p.limit ? 1 : p.byDistance(x2) : Math.max(0, Math.min(1, (x2 - p.start) / (p.end - p.start)));
    if (distance || op === "evaluate") {
      for (let j4 = 0; j4 < dim; j4++) out[i + j4] = p.value(u2, 0, j4);
      return;
    }
    let a = p.value(u2, 1, 0), b = p.value(u2, 1, 1), c2 = p.value(u2, 1, 2);
    const speed = Math.hypot(a, b, c2);
    if (!speed) {
      out.fill(0, i, i + (op === "curvature" ? 1 : dim));
      return;
    }
    a /= speed;
    b /= speed;
    c2 /= speed;
    if (op === "normal" && dim === 2) {
      out[i] = -b;
      out[i + 1] = a;
      return;
    }
    if (op !== "tangent") {
      const ax = p.value(u2, 2, 0), ay = p.value(u2, 2, 1), az = p.value(u2, 2, 2);
      if (op === "curvature") {
        out[i] = Math.hypot(b * az - c2 * ay, c2 * ax - a * az, a * ay - b * ax) / speed / speed;
        return;
      }
      const dot2 = a * ax + b * ay + c2 * az;
      let nx = ax - dot2 * a, ny = ay - dot2 * b, nz = az - dot2 * c2;
      let length = Math.hypot(nx, ny, nz);
      if (length <= 1e-12 * Math.hypot(ax, ay, az)) {
        if (Math.abs(a) < 0.8) {
          nx = 0;
          ny = c2;
          nz = -b;
        } else {
          nx = -c2;
          ny = 0;
          nz = a;
        }
        length = Math.hypot(nx, ny, nz);
      }
      a = nx / length;
      b = ny / length;
      c2 = nz / length;
    }
    out[i] = a;
    out[i + 1] = b;
    if (dim === 3) out[i + 2] = c2;
  }
  var CompiledSpline = class {
    /**
     * 由内置样条提供的归一化区间与局部导数构造编译快照。
     * @internal
     * @param zero 与曲线同维度的零向量，用于判定曲线维度。
     * @param spans 按参数顺序提供非零参数区间的可迭代对象；构造时会立即遍历一次，不会留存。
     * @param options 弧长表编译选项；默认使用 512 个采样区间。
     */
    constructor(zero, spans, options = {}) {
      /** 曲线维度：二维为 2，三维为 3。 */
      __publicField(this, "dimension");
      /** 编译时请求的归一化参数弧长表区间数，默认 512。 */
      __publicField(this, "arcLengthSamples");
      /** 编译快照包含的非零参数区间数量。 */
      __publicField(this, "segmentCount");
      /** 整条曲线的预计算总弧长，不计不连续区间之间的空隙。 */
      __publicField(this, "totalLength");
      const samples = this.arcLengthSamples = options.arcLengthSamples ?? 512;
      if (!Number.isSafeInteger(samples) || samples < 1 || samples > 1048576)
        throw new RangeError("arcLengthSamples \u5FC5\u987B\u4E3A 1 \u81F3 1048576 \u7684\u6574\u6570");
      this.dimension = "z" in zero ? 3 : 2;
      const parts = [];
      let offset = 0;
      for (const s2 of spans) {
        if (!(s2.end > s2.start)) throw new RangeError("\u6837\u6761\u533A\u95F4\u65E0\u6548");
        const piece = new Piece(s2, Math.max(1, Math.round(samples * (s2.end - s2.start))), offset);
        parts.push(piece);
        offset = piece.limit;
      }
      if (!parts.length) throw new RangeError("\u7A7A\u6837\u6761");
      pieces.set(this, parts);
      this.segmentCount = parts.length;
      this.totalLength = offset;
      Object.freeze(this);
    }
    /**
     * 执行单次查询并将结果包装为对应维度的向量。
     * @param op 查询操作类型。
     * @param x 归一化参数或累计弧长，取决于 `op`。
     * @returns 查询得到的二维或三维向量。
     */
    vector(op, x2) {
      const out = new Float64Array(this.dimension);
      sample(pieces.get(this), this.dimension, op, x2, out, 0);
      return this.dimension === 3 ? new Vector3(out[0], out[1], out[2]) : new Vector2(out[0], out[1]);
    }
    /**
     * 按归一化参数取点。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 参数对应的曲线点。
     */
    evaluate(t) {
      return this.vector("evaluate", t);
    }
    /**
     * 取归一化参数处的单位切向量，驻点处返回零向量。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 单位切向量；驻点为零向量。
     */
    tangent(t) {
      return this.vector("tangent", t);
    }
    /**
     * 取归一化参数处的法向量：二维为左法线，三维为主法线。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 单位法向量；驻点为零向量。
     */
    normal(t) {
      return this.vector("normal", t);
    }
    /**
     * 取归一化参数处的非负曲率。
     * @param t 归一化曲线参数，范围外夹取到相应端点；为 NaN 时抛出 `RangeError`。
     * @returns 曲率大小；驻点处约定为零。
     */
    curvature(t) {
      const out = new Float64Array(1);
      sample(pieces.get(this), this.dimension, "curvature", t, out, 0);
      return out[0];
    }
    /**
     * 获取编译时预计算的总弧长。
     * @returns 整条曲线的总弧长。
     */
    length() {
      return this.totalLength;
    }
    /**
     * 查表并计算从起点到参数 `t` 的累计弧长。
     * @param t 归一化终点参数，默认为 1；非正值取 0，大于等于 1 时返回总弧长，NaN 抛出 `RangeError`。
     * @returns 从起点到 `t` 的弧长。
     */
    arcLength(t = 1) {
      if (Number.isNaN(t)) throw new RangeError("\u53C2\u6570\u4E0D\u80FD\u4E3A NaN");
      if (t <= 0) return 0;
      if (t >= 1) return this.totalLength;
      const p = locate(pieces.get(this), t, false);
      return p.arc((t - p.start) / (p.end - p.start));
    }
    /**
     * 按累计距离查表取点，越界时取对应端点。
     * @param distance 距起点的目标累计弧长；非正值返回起点，超过总长返回终点，NaN 抛出 `RangeError`。
     * @returns 对应累计距离处的曲线点。
     */
    sampleByDistance(distance) {
      return this.vector("sampleByDistance", distance);
    }
  };

  // src/splines.ts
  var xyz = (v2) => [v2.x, v2.y, "z" in v2 ? v2.z : 0];
  var sub = (a, b, s2 = 1) => [(a[0] - b[0]) * s2, (a[1] - b[1]) * s2, (a[2] - b[2]) * s2];
  var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var norm = (a) => Math.hypot(...a);
  var unit = (a) => {
    const s2 = norm(a);
    return s2 ? [a[0] / s2, a[1] / s2, a[2] / s2] : [0, 0, 0];
  };
  function clamp(t) {
    if (Number.isNaN(t)) throw new RangeError("\u53C2\u6570\u4E0D\u80FD\u4E3A NaN");
    return Math.max(0, Math.min(1, t));
  }
  var source = /* @__PURE__ */ Symbol("polynomial spans");
  function integrate(span2, end) {
    if (!end) return 0;
    const speed = (u2) => norm(span2.at(u2, 1));
    function gauss(a, b) {
      const m = (a + b) / 2, h = (b - a) / 2;
      const pair = (x2) => speed(m - h * x2) + speed(m + h * x2);
      return h * (0.5688888888888889 * speed(m) + 0.4786286704993665 * pair(0.5384693101056831) + 0.2369268850561891 * pair(0.906179845938664));
    }
    function refine(a, b, whole, depth) {
      const m = (a + b) / 2, l2 = gauss(a, m), r = gauss(m, b);
      if (depth === 0 || Math.abs(l2 + r - whole) <= 1e-9 * (l2 + r) && dot(span2.at(a, 1), span2.at(b, 1)) >= 0)
        return l2 + r;
      return refine(a, m, l2, depth - 1) + refine(m, b, r, depth - 1);
    }
    return refine(0, end, gauss(0, end), 18);
  }
  function project(span2, target) {
    const delta = (u2) => sub(span2.at(u2, 0), target);
    const slope = (u2) => dot(delta(u2), span2.at(u2, 1));
    let best = 0, distance = norm(delta(0));
    function visit(u2) {
      const d = norm(delta(u2));
      if (d < distance) {
        distance = d;
        best = u2;
      }
    }
    const steps = 16 * span2.degree;
    let prev = slope(0);
    for (let i = 1; i <= steps; i++) {
      const next = slope(i / steps);
      if (prev < 0 && next >= 0) {
        let a = (i - 1) / steps, b = i / steps;
        for (let j4 = 0; j4 < 45; j4++) {
          const m = (a + b) / 2;
          if (slope(m) < 0) a = m;
          else b = m;
        }
        visit(b);
      }
      prev = next;
    }
    visit(1);
    return {
      /** 当前段内找到的近似最小距离。 */
      distance,
      /** 最小距离对应的全局归一化参数。 */
      t: span2.start + (span2.end - span2.start) * best
    };
  }
  var Curve2 = class {
    /**
     * 供路径展平逻辑读取内部多项式段。
     * @returns 当前曲线生成的多项式段迭代器。
     */
    [source]() {
      return this.spans();
    }
    /**
     * 固定当前控制点、切向量及节点，生成可重复批量查询的独立快照。
     * @param options 弧长表的编译选项；省略时使用默认采样数。
     * @returns 包含多项式系数和弧长表的独立编译快照。
     */
    compile(options) {
      return new CompiledSpline(this.vector(0, 0, 0), this.spans(), options);
    }
    /**
     * 查询归一化参数处的指定阶导数，并将参数夹取到 [0, 1]。
     * @param t 归一化曲线参数。
     * @param order 导数阶数；0 为位置，1 为速度，2 及以上为高阶导数。
     * @returns 对应阶数的 `[x, y, z]` 向量；无可用区间时返回零向量。
     */
    at(t, order) {
      t = clamp(t);
      for (const s2 of this.spans()) {
        if (t < s2.end || s2.end === 1) return s2.at((t - s2.start) / (s2.end - s2.start), order);
      }
      return [0, 0, 0];
    }
    /**
     * 取点，超出 [0, 1] 时取相应端点。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 参数对应的曲线点。
     */
    evaluate(t) {
      return this.vector(...this.at(t, 0));
    }
    /**
     * 取单位切向量；内部节点取右侧导数，驻点处返回零向量。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 单位切向量；驻点为零向量。
     */
    tangent(t) {
      return this.vector(...unit(this.at(t, 1)));
    }
    /**
     * 取单位法向量：二维为左法线，三维为主法线；退化时选择稳定的正交方向。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 单位法向量；驻点为零向量。
     */
    normal(t) {
      const d = unit(this.at(t, 1));
      if (!norm(d)) return this.vector(0, 0, 0);
      if (!("z" in this.vector(0, 0, 0))) return this.vector(-d[1], d[0], 0);
      const a = this.at(t, 2);
      const projection = dot(a, d);
      let n = sub(a, [d[0] * projection, d[1] * projection, d[2] * projection]);
      if (norm(n) <= 1e-12 * norm(a)) {
        n = Math.abs(d[0]) < 0.8 ? [0, d[2], -d[1]] : [-d[2], 0, d[0]];
      }
      return this.vector(...unit(n));
    }
    /**
     * 取曲率大小 |v × a| / |v|³，驻点处约定为零。
     * @param t 归一化曲线参数，内部夹取到 [0, 1]。
     * @returns 非负曲率。
     */
    curvature(t) {
      const v2 = this.at(t, 1), speed = norm(v2);
      if (!speed) return 0;
      const [x2, y, z5] = unit(v2), [a, b, c2] = this.at(t, 2);
      return Math.hypot(y * c2 - z5 * b, z5 * a - x2 * c2, x2 * b - y * a) / speed / speed;
    }
    /**
     * 获取曲线总弧长。
     * @returns 从起点到终点的总弧长。
     */
    length() {
      return this.arcLength(1);
    }
    /**
     * 计算从起点到 `t` 的弧长，逐段自适应积分。
     * @param t 归一化终点参数，默认为 1，内部夹取到 [0, 1]。
     * @returns 从起点到 `t` 的弧长。
     */
    arcLength(t = 1) {
      t = clamp(t);
      let sum = 0;
      for (const s2 of this.spans()) {
        if (t <= s2.start) break;
        sum += integrate(s2, Math.min(1, (t - s2.start) / (s2.end - s2.start)));
        if (t <= s2.end) break;
      }
      return sum;
    }
    /**
     * 按距离定位所在区间，再二分反求局部参数。
     * @param distance 距起点的目标弧长；非正值返回起点，超出总长返回终点，NaN 抛出 `RangeError`。
     * @returns 对应距离处的曲线点。
     */
    sampleByDistance(distance) {
      if (Number.isNaN(distance)) throw new RangeError("\u8DDD\u79BB\u4E0D\u80FD\u4E3A NaN");
      if (distance <= 0) return this.evaluate(0);
      for (const s2 of this.spans()) {
        const length = integrate(s2, 1);
        if (distance > length) {
          distance -= length;
          continue;
        }
        if (distance === length) return this.vector(...s2.at(1, 0));
        let a = 0, b = 1;
        for (let i = 0; i < 40; i++) {
          const m = (a + b) / 2;
          if (integrate(s2, m) < distance) a = m;
          else b = m;
        }
        return this.vector(...s2.at((a + b) / 2, 0));
      }
      return this.evaluate(1);
    }
    /**
     * 比较各段最近点的参数；极接近的多个驻点可能落在同一搜索格内。
     * @param point 查询点。
     * @returns 最近点对应的归一化曲线参数。
     */
    closestParameter(point) {
      const target = xyz(point);
      let best = 0, distance = Infinity;
      for (const s2 of this.spans()) {
        const p = project(s2, target);
        if (p.distance < distance) {
          distance = p.distance;
          best = p.t;
        }
      }
      return best;
    }
    /**
     * 返回最近参数所对应的曲线点。
     * @param point 查询点。
     * @returns 曲线上离 `point` 最近的点。
     */
    closestPoint(point) {
      return this.evaluate(this.closestParameter(point));
    }
  };
  function cubic(start, end, p, q5, m, n) {
    return {
      start,
      end,
      degree: 3,
      /**
       * 计算三次多项式在段内参数处的指定阶导数。
       * @param t 段内归一化参数，范围为 [0, 1]。
       * @param order 导数阶数；0 为位置，1 为切向量，2、3 为高阶导数。
       * @returns 对应的三维导数向量；端点处一阶导数直接使用缓存的端点速度。
       */
      at(t, order) {
        if (order < 2 && (t === 0 || t === 1)) return order ? t ? n : m : t ? q5 : p;
        function value(i) {
          const d = q5[i] - p[i], a = m[i] + n[i] - 2 * d, b = 3 * d - 2 * m[i] - n[i];
          if (order === 2) return 6 * a * t + 2 * b;
          if (order === 3) return 6 * a;
          if (order === 1) return (3 * a * t + 2 * b) * t + m[i];
          return ((a * t + b) * t + m[i]) * t + p[i];
        }
        return [value(0), value(1), value(2)];
      }
    };
  }
  var Path = class _Path {
    /**
     * 创建路径。
     * 依次连接首尾相接的曲线段；各段参数等分 [0,1]，不自动补线。
     * @param segments 有序的曲线段列表；默认为空数组，传入数组会直接作为 `segments` 属性保存，空路径求值返回零向量。
     */
    constructor(segments = []) {
      this.segments = segments;
    }
    /**
     * 递归展平所有内置样条子段，并按路径层级重新分配归一化参数区间。
     * @param parents 当前递归路径上的祖先集合，用于检测循环引用；默认新建空集合，递归期间会临时加入并移出当前路径。
     * @returns 按参数递增顺序生成展平后的多项式段。
     */
    *[source](parents = /* @__PURE__ */ new Set()) {
      if (parents.has(this)) throw new RangeError("\u8DEF\u5F84\u4E0D\u80FD\u5FAA\u73AF\u5F15\u7528");
      parents.add(this);
      const count = this.segments.length;
      if (!count) {
        const zero = [0, 0, 0];
        yield cubic(0, 1, zero, zero, zero, zero);
      }
      for (let i = 0; i < count; i++) {
        const segment = this.segments[i];
        if (!(segment instanceof Curve2 || segment instanceof _Path)) throw new TypeError("\u4EC5\u652F\u6301\u7F16\u8BD1\u5185\u7F6E\u6837\u6761\u8DEF\u5F84");
        for (const s2 of segment[source](parents)) {
          yield { ...s2, start: (i + s2.start) / count, end: (i + s2.end) / count };
        }
      }
      parents.delete(this);
    }
    /**
     * 展平内置样条组成的路径，弧长表不包含不连续段之间的空隙。
     * @param options 弧长表的编译选项；省略时使用默认采样数。
     * @returns 包含展平多项式段和弧长表的独立编译快照。
     */
    compile(options) {
      return new CompiledSpline(this.zero(), this[source](), options);
    }
    /**
     * 追加一段曲线，返回路径本身。
     * @param segment 追加到末尾的曲线段，按该段的参数区间参与后续查询。
     * @returns 当前路径实例，便于链式调用。
     */
    add(segment) {
      this.segments.push(segment);
      return this;
    }
    /**
     * 将全局归一化参数映射到所在子段及其段内参数。
     * @param t 全局归一化参数，内部夹取到 [0, 1]；NaN 抛出 `RangeError`。
     * @returns 包含子段索引、子段引用及段内参数的对象。
     */
    locate(t) {
      const x2 = clamp(t) * this.segments.length, i = Math.min(Math.floor(x2), this.segments.length - 1);
      return {
        /** 命中的子段索引；空路径时为 `-1`。 */
        i,
        /** 命中的子段；空路径时为 `undefined`。 */
        segment: this.segments[i],
        /** 子段内的归一化参数；空路径时为 `1`。 */
        u: x2 - i
      };
    }
    /**
     * 按段等分参数取点；空路径返回零向量。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 对应子段上的点；空路径返回零向量。
     */
    evaluate(t) {
      const { segment, u: u2 } = this.locate(t);
      return segment?.evaluate(u2) ?? this.zero();
    }
    /**
     * 取路径的单位切向量；拼接点处使用后一段的切向量，空路径返回零向量。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 所在段的单位切向量；空路径返回零向量。
     */
    tangent(t) {
      const { segment, u: u2 } = this.locate(t);
      return segment?.tangent(u2) ?? this.zero();
    }
    /**
     * 取所在段的单位法向量。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 所在段的单位法向量；空路径返回零向量。
     */
    normal(t) {
      const { segment, u: u2 } = this.locate(t);
      return segment?.normal(u2) ?? this.zero();
    }
    /**
     * 取所在段的曲率。
     * @param t 全局归一化参数，内部夹取到 [0, 1]。
     * @returns 所在段的非负曲率；空路径返回 0。
     */
    curvature(t) {
      const { segment, u: u2 } = this.locate(t);
      return segment?.curvature(u2) ?? 0;
    }
    /**
     * 获取路径总弧长，不计段间空隙。
     * @returns 所有子段弧长之和。
     */
    length() {
      return this.segments.reduce((sum, segment) => sum + segment.length(), 0);
    }
    /**
     * 计算从路径起点到参数 `t` 的累计弧长。
     * @param t 全局归一化终点参数，默认为 1，内部夹取到 [0, 1]。
     * @returns 前面各段全长与当前段部分弧长之和，不计段间空隙。
     */
    arcLength(t = 1) {
      const { i, segment, u: u2 } = this.locate(t);
      let sum = 0;
      for (let j4 = 0; j4 < i; j4++) sum += this.segments[j4].length();
      return sum + (segment?.arcLength(u2) ?? 0);
    }
    /**
     * 按实际弧长定位曲线点，跳过零长段。
     * @param distance 距路径起点的目标弧长；非正值返回起点，超出总长返回终点，NaN 抛出 `RangeError`。
     * @returns 对应累计距离处的曲线点。
     */
    sampleByDistance(distance) {
      if (Number.isNaN(distance)) throw new RangeError("\u8DDD\u79BB\u4E0D\u80FD\u4E3A NaN");
      if (distance <= 0) return this.evaluate(0);
      for (const segment of this.segments) {
        const length = segment.length();
        if (distance <= length) return segment.sampleByDistance(distance);
        distance -= length;
      }
      return this.evaluate(1);
    }
    /**
     * 遍历全部子段，查找离查询点最近的位置及全局参数。
     * @param point 查询点。
     * @returns 包含最近点全局参数与最近点坐标的对象；空路径返回参数 0 和零向量。
     */
    nearest(point) {
      let distance = Infinity, t = 0, result = this.zero();
      const target = xyz(point);
      this.segments.forEach((segment, i) => {
        const u2 = segment.closestParameter(point), p = segment.evaluate(u2), d = norm(sub(xyz(p), target));
        if (d < distance) {
          distance = d;
          t = (i + u2) / this.segments.length;
          result = p;
        }
      });
      return {
        /** 最近点在整条路径上的归一化参数。 */
        t,
        /** 最近点的坐标。 */
        result
      };
    }
    /**
     * 遍历全部子段，返回最近点的全局参数。
     * @param point 查询点。
     * @returns 最近点对应的整条路径归一化参数。
     */
    closestParameter(point) {
      return this.nearest(point).t;
    }
    /**
     * 遍历全部子段，返回最近点。
     * @param point 查询点。
     * @returns 路径上离 `point` 最近的点。
     */
    closestPoint(point) {
      return this.nearest(point).result;
    }
  };

  // src/skeleton.ts
  init_matrix();
  init_quaternion();
  init_vector3();

  // src/compute/skinning.ts
  init_runtime();

  // src/compute/pose.ts
  init_buffers();
  init_batch_types();
  init_quaternion();
  init_vector3();
  init_tracking();

  // src/xr/interaction.ts
  init_bounding_box();
  init_bounding_frustum();
  init_bounding_sphere();
  init_plane();
  init_quaternion();
  init_ray();
  init_vector3();
  init_tracking();
  var XR_JOINTS = [
    "wrist",
    "thumb-metacarpal",
    "thumb-phalanx-proximal",
    "thumb-phalanx-distal",
    "thumb-tip",
    "index-finger-metacarpal",
    "index-finger-phalanx-proximal",
    "index-finger-phalanx-intermediate",
    "index-finger-phalanx-distal",
    "index-finger-tip",
    "middle-finger-metacarpal",
    "middle-finger-phalanx-proximal",
    "middle-finger-phalanx-intermediate",
    "middle-finger-phalanx-distal",
    "middle-finger-tip",
    "ring-finger-metacarpal",
    "ring-finger-phalanx-proximal",
    "ring-finger-phalanx-intermediate",
    "ring-finger-phalanx-distal",
    "ring-finger-tip",
    "pinky-finger-metacarpal",
    "pinky-finger-phalanx-proximal",
    "pinky-finger-phalanx-intermediate",
    "pinky-finger-phalanx-distal",
    "pinky-finger-tip"
  ];
  var FINGERS = ["thumb", "index-finger", "middle-finger", "ring-finger", "pinky-finger"];
  var CHAINS = new Map(FINGERS.map((finger) => [finger, XR_JOINTS.filter((name) => name.startsWith(`${finger}-`))]));
  var XR_HAND_CONNECTIONS = FINGERS.flatMap((finger) => CHAINS.get(finger).map((joint, i, chain) => [i === 0 ? "wrist" : chain[i - 1], joint]));

  // src/compute/pose.ts
  init_runtime();
  var jointsPerHand = XR_JOINTS.length;
  var connections = XR_HAND_CONNECTIONS.map(([a, b]) => [XR_JOINTS.indexOf(a), XR_JOINTS.indexOf(b)]);

  // src/procedural.ts
  init_noise2();
  init_noise();

  // src/memory.ts
  init_buffers();

  // src/backends.ts
  init_compute_context();

  // src/batch-operations.ts
  init_runtime();
  init_bounding_box();
  init_vector3();
  init_buffers();
  init_batch_types();
  init_compute_context();

  // src/backends.ts
  init_gpu();

  // src/xr.ts
  init_tracking();

  // src/xr/view.ts
  init_matrix();
  init_projection();
  init_vector2();
  init_vector3();
  init_quaternion();
  init_bounding_frustum();
  init_ray();
  init_tracking();

  // src/xr.ts
  init_camera();

  // src/xr/depth.ts
  init_matrix();
  init_projection();
  init_vector2();
  init_vector3();
  init_camera();
  init_tracking();

  // src/compute/xr-depth.ts
  init_matrix();
  init_tracking();
  init_runtime();

  // src/xr/depth.ts
  init_runtime();

  // src/compute/xr-async.ts
  init_runtime();

  // src/compute/optics.ts
  init_vector2();
  init_camera();
  init_runtime();

  // src/xr.ts
  init_culling();

  // src/compute.ts
  init_culling();
  init_noise();

  // benchmark/suites/cubic-bezier.bench.ts
  suite("CubicBezier", (s2) => {
    const bezier = CubicBezier.ease;
    const other = CubicBezier.linear;
    s2.add("constructor", () => {
      new CubicBezier(0.25, 0.1, 0.25, 1);
    });
    s2.add("linear", () => {
      const b = CubicBezier.linear;
    });
    s2.add("ease", () => {
      const b = CubicBezier.ease;
    });
    s2.add("easeIn", () => {
      const b = CubicBezier.easeIn;
    });
    s2.add("easeOut", () => {
      const b = CubicBezier.easeOut;
    });
    s2.add("easeInOut", () => {
      const b = CubicBezier.easeInOut;
    });
    s2.add("easeInSine", () => {
      const b = CubicBezier.easeInSine;
    });
    s2.add("easeOutSine", () => {
      const b = CubicBezier.easeOutSine;
    });
    s2.add("easeInOutSine", () => {
      const b = CubicBezier.easeInOutSine;
    });
    s2.add("easeInQuad", () => {
      const b = CubicBezier.easeInQuad;
    });
    s2.add("easeOutQuad", () => {
      const b = CubicBezier.easeOutQuad;
    });
    s2.add("easeInOutQuad", () => {
      const b = CubicBezier.easeInOutQuad;
    });
    s2.add("easeInCubic", () => {
      const b = CubicBezier.easeInCubic;
    });
    s2.add("easeOutCubic", () => {
      const b = CubicBezier.easeOutCubic;
    });
    s2.add("easeInOutCubic", () => {
      const b = CubicBezier.easeInOutCubic;
    });
    s2.add("easeInQuart", () => {
      const b = CubicBezier.easeInQuart;
    });
    s2.add("easeOutQuart", () => {
      const b = CubicBezier.easeOutQuart;
    });
    s2.add("easeInOutQuart", () => {
      const b = CubicBezier.easeInOutQuart;
    });
    s2.add("easeInQuint", () => {
      const b = CubicBezier.easeInQuint;
    });
    s2.add("easeOutQuint", () => {
      const b = CubicBezier.easeOutQuint;
    });
    s2.add("easeInOutQuint", () => {
      const b = CubicBezier.easeInOutQuint;
    });
    s2.add("easeInExpo", () => {
      const b = CubicBezier.easeInExpo;
    });
    s2.add("easeOutExpo", () => {
      const b = CubicBezier.easeOutExpo;
    });
    s2.add("easeInOutExpo", () => {
      const b = CubicBezier.easeInOutExpo;
    });
    s2.add("easeInCirc", () => {
      const b = CubicBezier.easeInCirc;
    });
    s2.add("easeOutCirc", () => {
      const b = CubicBezier.easeOutCirc;
    });
    s2.add("easeInOutCirc", () => {
      const b = CubicBezier.easeInOutCirc;
    });
    s2.add("easeInBack", () => {
      const b = CubicBezier.easeInBack;
    });
    s2.add("easeOutBack", () => {
      const b = CubicBezier.easeOutBack;
    });
    s2.add("easeInOutBack", () => {
      const b = CubicBezier.easeInOutBack;
    });
    s2.add("easeInElastic", () => {
      const b = CubicBezier.easeInElastic;
    });
    s2.add("easeOutElastic", () => {
      const b = CubicBezier.easeOutElastic;
    });
    s2.add("easeInOutElastic", () => {
      const b = CubicBezier.easeInOutElastic;
    });
    s2.add("easeInBounce", () => {
      const b = CubicBezier.easeInBounce;
    });
    s2.add("easeOutBounce", () => {
      const b = CubicBezier.easeOutBounce;
    });
    s2.add("easeInOutBounce", () => {
      const b = CubicBezier.easeInOutBounce;
    });
    s2.add("solve", () => {
      bezier.solve(0.5);
    });
    s2.add("getX", () => {
      bezier.getX(0.5);
    });
    s2.add("getY", () => {
      bezier.getY(0.5);
    });
    s2.add("equals", () => {
      bezier.equals(other);
    });
  });

  // benchmark/suites/curve.bench.ts
  suite("Curve", (s2) => {
    const curve = new Curve();
    curve.keys.add(new CurveKey(0, 0));
    curve.keys.add(new CurveKey(1, 10));
    curve.keys.add(new CurveKey(2, 20));
    curve.keys.add(new CurveKey(3, 30));
    curve.computeTangents(curve_tangent_default.flat);
    const other = curve.clone();
    s2.add("constructor", () => {
      new Curve();
    });
    s2.add("isConstant", () => {
      const b = curve.isConstant;
    });
    s2.add("clone", () => {
      curve.clone();
    });
    s2.add("computeTangent", () => {
      curve.computeTangent(1, curve_tangent_default.smooth);
    });
    s2.add("computeTangents", () => {
      curve.computeTangents(curve_tangent_default.flat);
    });
    s2.add("evaluate", () => {
      curve.evaluate(1.5);
    });
    s2.add("equals", () => {
      curve.equals(other);
    });
  });

  // benchmark/suites/curve-key.bench.ts
  suite("CurveKey", (s2) => {
    const key1 = new CurveKey(0, 10);
    const key2 = new CurveKey(1, 20);
    s2.add("constructor", () => {
      new CurveKey(0, 10);
    });
    s2.add("clone", () => {
      key1.clone();
    });
    s2.add("compareTo", () => {
      key1.compareTo(key2);
    });
    s2.add("equals", () => {
      key1.equals(key2);
    });
  });

  // benchmark/suites/curve-key-collection.bench.ts
  suite("CurveKeyCollection", (s2) => {
    const collection = new CurveKeyCollection();
    collection.add(new CurveKey(0, 0));
    collection.add(new CurveKey(1, 10));
    const other = collection.clone();
    s2.add("constructor", () => {
      new CurveKeyCollection();
    });
    s2.add("clone", () => {
      collection.clone();
    });
    s2.add("equals", () => {
      collection.equals(other);
    });
  });

  // benchmark/index.ts
  window.benchmarkSuites = suites;
})();
//# sourceMappingURL=bundle.js.map
