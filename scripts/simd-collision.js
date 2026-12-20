// 每个 f64x2 同时处理两条记录。在谓词计算前先扩宽为 f64：在 f32 中平方会丢失
// 远处的相切关系，并使极小的非零方向退化为点查询。
const layouts = {
    rayTriangle: [6,9], raySphere: [6,4], rayBox: [6,6], rayCapsule: [6,7],
    sphereSphere: [4,4], sphereBox: [4,6], boxBox: [6,6],
    pointTriangleDistance: [3,9], closestPointOnTriangle: [3,9]
};
/**
 * 生成成对处理碰撞谓词的 SIMD WAT 函数（每条 f64x2 通道对应一条记录）。
 * @param name 碰撞内核名称（`layouts` 的键之一）。
 * @param bits 浮点标量位宽（32 或 64）。
 * @returns 导出函数 `collision.<name><bits>` 的 WAT 文本。
 */
function kernel(name, bits) {
    const [aw,bw] = layouts[name], bytes = bits / 8;
    const mask = name === 'sphereSphere' || name === 'sphereBox' || name === 'boxBox';
    const width = name === 'closestPointOnTriangle' ? 3 : 1;
    const stride = mask ? 4 : bytes * width;
    const ops = [], locals = [];
    // 每个中间值只绑定一次，使胶囊的多个根和三个 Voronoi 边候选也能生成线性的 WAT。
    /**
     * 将中间表达式绑定到新的 v128 局部变量，确保只求值一次。
     * @param expr 需要绑定的 WAT 表达式。
     * @returns 读取该局部变量的 WAT 表达式。
     */
    function bind(expr) {
        const id = `$v${locals.length}`;
        locals.push(`(local ${id} v128)`);
        ops.push(`(local.set ${id} ${expr})`);
        return `(local.get ${id})`;
    }
    /**
     * 加载一对记录在字段 k 处的值，并扩宽/复制为 f64x2 通道。
     * @param side 输入基址参数名（`a` 或 `b`）。
     * @param k 字段索引（按各布局的字段宽度）。
     * @returns 绑定后的 f64x2 表达式。
     */
    function load(side, k) {
        /**
         * 生成车道 n 的标量加载表达式。
         * @param n 车道偏移索引（0 或 1）。
         * @returns 对应地址的标量加载 WAT 表达式。
         */
        const lane = n => `(f${bits}.load offset=${bytes*k} (local.get $${side}${n}))`;
        const pair = `(f${bits}x${128/bits}.replace_lane 1 (v128.load${bits}_splat offset=${bytes*k} (local.get $${side})) ${lane(1)})`;
        return bind(bits === 32 ? `(f64x2.promote_low_f32x4 ${pair})` : pair);
    }
    const a = Array.from({length:aw}, (_,k)=>load('a',k)), b = Array.from({length:bw}, (_,k)=>load('b',k));
    const zero = '(v128.const f64x2 0 0)', one = '(v128.const f64x2 1 1)', inf = '(v128.const f64x2 inf inf)';
    /**
     * 构造 f64x2 运算辅助函数：接收操作数表达式列表，绑定运算结果并返回读取表达式。
     * @param op f64x2 指令名（如 `add`、`sqrt`、`gt`）。
     * @returns 接收 WAT 操作数表达式并返回绑定结果表达式的函数。
     */
    const f = op => (...args)=>bind(`(f64x2.${op} ${args.join(' ')})`);
    const add = f('add'), sub = f('sub'), mul = f('mul'), div = f('div'), sqrt = f('sqrt');
    const max = f('max'), min = f('min'), abs = f('abs'), neg = f('neg');
    const gt = f('gt'), ge = f('ge'), le = f('le'), lt = f('lt'), eq = f('eq');
    /**
     * 根据掩码在两个表达式之间逐通道选择。
     * @param ok 条件掩码表达式。
     * @param x 掩码为真时选取的表达式。
     * @param y 掩码为假时选取的表达式。
     * @returns 选择结果的绑定表达式。
     */
    const choose = (ok,x,y)=>bind(`(v128.bitselect ${x} ${y} ${ok})`);
    /**
     * 按位与合并所有掩码表达式。
     * @param xs 需要按位与的表达式列表。
     * @returns 按位与结果的绑定表达式。
     */
    const and = (...xs)=>xs.reduce((x,y)=>bind(`(v128.and ${x} ${y})`));
    /**
     * 对两个表达式按位或。
     * @param x 左操作数表达式。
     * @param y 右操作数表达式。
     * @returns 按位或结果的绑定表达式。
     */
    const or = (x,y)=>bind(`(v128.or ${x} ${y})`);
    /**
     * 对两个向量表达式数组逐分量应用二元运算。
     * @param x 左向量表达式数组。
     * @param y 右向量表达式数组。
     * @param fn 接收一对分量表达式并返回结果的运算函数。
     * @returns 逐分量运算结果表达式数组。
     */
    const vec = (x,y,fn)=>x.map((u,k)=>fn(u,y[k]));
    /**
     * 计算两个向量表达式数组的差。
     * @param x 被减向量表达式数组。
     * @param y 减数向量表达式数组。
     * @returns 逐分量差向量表达式数组。
     */
    const diff = (x,y)=>vec(x,y,sub);
    /**
     * 用同一标量表达式缩放向量表达式的每个分量。
     * @param x 向量表达式数组。
     * @param t 标量乘数表达式。
     * @returns 逐分量缩放后的表达式数组。
     */
    const scale = (x,t)=>x.map(u=>mul(u,t));
    /**
     * 计算两个向量表达式数组的点积。
     * @param x 左向量表达式数组。
     * @param y 右向量表达式数组。
     * @returns 点积表达式。
     */
    const dot = (x,y)=>vec(x,y,mul).reduce((u,v)=>add(u,v));
    /**
     * 计算向量表达式数组的欧氏长度。
     * @param x 向量表达式数组。
     * @returns 长度表达式。
     */
    const norm = x=>sqrt(dot(x,x));
    /**
     * 计算两个三维向量表达式数组的叉积。
     * @param x 左向量表达式数组。
     * @param y 右向量表达式数组。
     * @returns 叉积三个分量表达式组成的数组。
     */
    const cross = (x,y)=>[0,1,2].map(k=>{
        const i = (k+1)%3, j = (k+2)%3;
        return sub(mul(x[i],y[j]),mul(x[j],y[i]));
    });
    const valid = and(...[...a,...b].map(x=>lt(abs(x),inf)));
    const x = a.slice(0,3), y = b.slice(0,3), hi = b.slice(3,6);
    /**
     * 判断点表达式数组是否位于包围盒区间内。
     * @param lo 包围盒下界分量表达式数组。
     * @param top 包围盒上界分量表达式数组。
     * @returns 各轴均位于区间内的掩码表达式。
     */
    const box = (lo,top)=>and(...vec(lo,top,le));
    /**
     * 计算射线与球的最近命中距离掩码。
     * @param p 球心相对射线起点的向量表达式数组。
     * @param d 单位方向向量表达式数组。
     * @param r 半径表达式。
     * @param moving 射线方向是否非零的掩码表达式。
     * @returns 命中距离掩码表达式；未命中时为 `inf`。
     */
    function ball(p,d,r,moving) {
        const along = neg(dot(p,d)), h = norm(cross(p,d));
        const t = max(zero,sub(along,sqrt(mul(sub(r,h),add(r,h)))));
        return choose(le(norm(p),r),zero,choose(and(moving,ge(along,zero),le(h,r)),t,inf));
    }
    /**
     * 根据当前内核名称计算射线投射的命中距离。
     * @returns 命中距离表达式；未命中时为 `inf`。
     */
    function cast() {
        const raw = a.slice(3), peak = raw.map(v=>abs(v)).reduce((u,v)=>max(u,v)), moving = gt(peak,zero);
        const scaled = raw.map(v=>div(v,peak)), len = norm(scaled);
        const d = scaled.map(v=>choose(moving,div(v,len),zero));
        const p = diff(x,y);
        if (name === 'raySphere') return ball(p,d,b[3],moving);
        if (name === 'rayBox') {
            let near = zero, far = inf, hit = box(y,hi);
            for (let k=0;k<3;k++) {
                const parallel = eq(d[k],zero), inside = and(ge(x[k],y[k]),le(x[k],hi[k]));
                hit = and(hit,or(inside,gt(abs(d[k]),zero)));
                const u = div(neg(p[k]),d[k]), v = div(sub(hi[k],x[k]),d[k]);
                near = choose(parallel,near,max(near,min(u,v)));
                far = choose(parallel,far,min(far,max(u,v)));
            }
            return choose(and(hit,le(near,far)),near,inf);
        }
        const ab = diff(hi,y);
        if (name === 'rayTriangle') {
            const ac = diff(b.slice(6),y), h = cross(d,ac), q = cross(p,ab);
            const det = dot(ab,h), v = dot(p,h), w = dot(d,q), sum = add(v,w), t = div(dot(ac,q),det);
            const front = and(gt(det,zero),ge(v,zero),ge(w,zero),le(sum,det));
            const back = and(lt(det,zero),le(v,zero),le(w,zero),ge(sum,det));
            return choose(and(or(front,back),ge(t,zero)),max(t,zero),inf);
        }
        const r = b[6], height = norm(ab), axis = ab.map(u=>div(u,height));
        const h = dot(p,axis), rate = dot(d,axis);
        const radial = diff(p,scale(axis,h)), velocity = diff(d,scale(axis,rate)), speed = norm(velocity);
        const inside = and(ge(h,zero),le(h,height),le(norm(radial),r));
        const caps = min(ball(p,d,r,moving),ball(diff(x,hi),d,r,moving));
        const t = div(ball(radial,velocity.map(u=>div(u,speed)),r,gt(speed,zero)),speed);
        const level = add(h,mul(rate,t));
        const side = choose(and(gt(speed,zero),ge(level,zero),le(level,height)),t,inf);
        return choose(inside,zero,min(caps,side));
    }
    /**
     * 计算两个形状是否重叠的掩码。
     * @returns 相交判定掩码表达式。
     */
    function overlap() {
        if (name === 'sphereSphere') return and(ge(a[3],zero),ge(b[3],zero),le(norm(diff(x,y)),add(a[3],b[3])));
        if (name === 'sphereBox') {
            const delta = x.map((u,k)=>max(zero,max(sub(y[k],u),sub(u,hi[k]))));
            return and(box(y,hi),le(norm(delta),a[3]));
        }
        const top = a.slice(3);
        return and(box(y,hi),box(x,top),box(y,top),box(x,hi));
    }
    /**
     * 计算点到三角形最近点的坐标或最近距离。
     * @returns 最近点坐标表达式数组（`width === 3`）或最近距离表达式数组。
     */
    function closest() {
        const z = b.slice(6), ab = diff(hi,y), ac = diff(z,y), p = diff(x,y);
        const n = cross(ab,ac), nn = dot(n,n), v = dot(cross(p,ac),n), w = dot(cross(ab,p),n);
        const inside = and(gt(nn,zero),ge(v,zero),ge(w,zero),le(add(v,w),nn));
        const projection = diff(x,scale(n,div(dot(p,n),nn)));
        let best, point;
        for (const [u,t] of [[y,hi],[hi,z],[z,y]]) {
            const edge = diff(t,u), len = dot(edge,edge), s = dot(diff(x,u),edge);
            const fraction = div(s,len);
            const q = u.map((c,k)=>choose(le(s,zero),c,choose(ge(s,len),t[k],add(c,mul(fraction,edge[k])))));
            const delta = diff(q,x), r = dot(delta,delta);
            if (!best) { best = r; point = q; }
            else {
                const nearer = lt(r,best);
                point = vec(q,point,(c,d)=>choose(nearer,c,d));
                best = min(best,r);
            }
        }
        const result = vec(projection,point,(c,d)=>choose(inside,c,d));
        return width === 3 ? result : [norm(diff(x,result))];
    }
    let result;
    if (mask) result = [bind(`(v128.and ${and(valid,overlap())} (v128.const i64x2 1 1))`)];
    else if (aw === 3) result = closest().map(v=>choose(valid,v,'(v128.const f64x2 nan nan)'));
    else result = [choose(valid,cast(),inf)];
    /**
     * 生成单个通道写回结果的存储指令。
     * @param lane 通道索引（0 或 1）。
     * @returns 该通道的 WAT 存储指令文本。
     */
    const store = lane=>result.map((v,k)=>{
        const offset = lane*stride + k*bytes;
        if (mask) return `(i32.store offset=${offset} (local.get $o) (i32x4.extract_lane ${lane*2} ${v}))`;
        const value = `(f64x2.extract_lane ${lane} ${v})`;
        return `(f${bits}.store offset=${offset} (local.get $o) ${bits === 32 ? `(f32.demote_f64 ${value})` : value})`;
    }).join('\n');
    // 最后一条记录数为奇数时：在通道 1 重复最后一个地址，并抑制该通道的写入。
    return `(func (export "collision.${name}${bits}") (param $a i32) (param $b i32) (param $o i32)
        (param $n i32) (param $da i32) (param $db i32)
        (local $a1 i32) (local $b1 i32) ${locals.join(' ')}
        (if (i32.eqz (local.get $n)) (then (return)))
        (loop $next
            (local.set $a1 (select (local.get $a) (i32.add (local.get $a) (local.get $da)) (i32.eq (local.get $n) (i32.const 1))))
            (local.set $b1 (select (local.get $b) (i32.add (local.get $b) (local.get $db)) (i32.eq (local.get $n) (i32.const 1))))
            ${ops.join('\n')}
            ${store(0)}
            (if (i32.eq (local.get $n) (i32.const 1)) (then (return)))
            ${store(1)}
            (local.set $a (i32.add (local.get $a1) (local.get $da)))
            (local.set $b (i32.add (local.get $b1) (local.get $db)))
            (local.set $o (i32.add (local.get $o) (i32.const ${stride*2})))
            (br_if $next (local.tee $n (i32.sub (local.get $n) (i32.const 2))))))`;
}
export default Object.keys(layouts).flatMap(name=>[kernel(name,32),kernel(name,64)]).join('\n');
