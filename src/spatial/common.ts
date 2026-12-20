/** 二维点坐标，供空间索引读取分量。 */
export type Point2 = {
    /** 水平方向坐标，单位为调用方使用的坐标单位。 */
    readonly x: number;
    /** 竖直方向坐标，单位为调用方使用的坐标单位。 */
    readonly y: number;
};

/** 三维点坐标，供空间索引读取分量。 */
export type Point3 = Point2 & {
    /** 深度方向坐标，单位为调用方使用的坐标单位。 */
    readonly z: number;
};

/** 二维或三维点坐标；省略 `z` 时按二维点处理。 */
export type Point = Point2 & {
    /** 可选的深度方向坐标；二维索引忽略该字段。 */
    readonly z?: number;
};

/** 轴对齐包围盒的最小点与最大点。 */
export type Bounds<P = Point> = {
    /** 各轴最小的闭边界坐标。 */
    readonly min: P;
    /** 各轴最大的闭边界坐标。 */
    readonly max: P;
};

/** 索引内部使用的分轴坐标快照，每个数组长度等于空间的维度数。 */
export type Box = {
    /** 各轴的下界闭区间端点。 */
    lo: number[];
    /** 各轴的上界闭区间端点。 */
    hi: number[];
};

/** 空间索引中的一条对象记录，保存对象键及其包围盒快照。 */
export type Entry<T> = {
    /** 调用方提供、在索引内唯一标识对象的键。 */
    item: T;
    /** 该对象当前包围盒的分轴快照。 */
    box: Box;
};

/**
 * 校验空间索引支持的维度数。
 * @param d 待检查的维度，只能为 `2` 或 `3`。
 * @throws {RangeError} 当维度不是 2 或 3 时抛出。
 */
export function checkDimensions(d: 2 | 3): void {
    if (d !== 2 && d !== 3) throw new RangeError('维度必须为 2 或 3');
}

/**
 * 读取点的坐标并校验其为有限数。
 * @param p 待读取的点。
 * @param d 坐标维度数，`2` 时仅读取 x、y，其他值按三维读取。
 * @returns 按轴顺序排列的新坐标数组。
 * @throws {RangeError} 当任一坐标不是有限数时抛出。
 */
export function coordinates(p: Point, d: number): number[] {
    const v = d === 2 ? [p.x, p.y] : [p.x, p.y, p.z!];
    if (!v.every(Number.isFinite)) throw new RangeError('坐标必须是有限数且维度匹配');
    return v;
}

/**
 * 校验包围盒并将其转换为内部使用的坐标快照。
 * @param bounds 调用方提供的包围盒。
 * @param d 空间的维度数。
 * @returns 各轴下界与上界分离存储的新包围盒。
 * @throws {RangeError} 当坐标非法或某轴最小值大于最大值时抛出。
 */
export function snapshot(bounds: Bounds, d: number): Box {
    const lo = coordinates(bounds.min, d), hi = coordinates(bounds.max, d);
    if (lo.some((n, i) => n > hi[i])) throw new RangeError('包围盒的最小值不得大于最大值');
    return { lo, hi };
}

/**
 * 判断外部包围盒 `a` 是否完整包含内部包围盒 `b`。
 * @param a 外层包围盒。
 * @param b 待检查是否位于 `a` 内的包围盒。
 * @returns 若 `a` 在所有轴上包含 `b` 则为 `true`。
 */
export function contains(a: Box, b: Box): boolean {
    for (let i = 0; i < a.lo.length; i++) {
        if (a.lo[i] > b.lo[i] || a.hi[i] < b.hi[i]) return false;
    }
    return true;
}

/**
 * 判断两个内部包围盒是否相交或相切。
 * @param a 第一个包围盒。
 * @param b 第二个包围盒。
 * @returns 在所有轴上均有重叠（含边界接触）时为 `true`。
 */
export function overlaps(a: Box, b: Box): boolean {
    for (let i = 0; i < a.lo.length; i++) {
        if (a.lo[i] > b.hi[i] || a.hi[i] < b.lo[i]) return false;
    }
    return true;
}

/** 按 Map 键唯一标识对象。索引持有包围盒快照，所有查询均包含边界。 */
export abstract class BoxIndex<T, P extends Point> {
    /** 以对象键为索引保存的包围盒记录。 */
    protected readonly entries = new Map<T, Entry<T>>();

    /**
     * 初始化空间索引的基础状态。
     * @param dimensions 索引空间的维度数。
     * @param world 可选的有限世界包围盒；省略时表示无界空间。
     * @throws {RangeError} 当维度无效或世界范围无效时抛出。
     */
    protected constructor(protected readonly dimensions: 2 | 3, protected readonly world?: Box) {
        checkDimensions(dimensions);
    }

    /**
     * 索引中的对象数。
     * @returns 当前已登记对象的数量。
     */
    get size(): number { return this.entries.size; }

    /**
     * 是否已登记对象。
     * @param item 要查询的对象键。
     * @returns 若存在该键的索引记录则为 `true`。
     */
    has(item: T): boolean { return this.entries.has(item); }

    /**
     * 插入对象；键已存在时替换旧包围盒。有限空间索引不接受越界对象。
     * @param item 对象的唯一键。
     * @param bounds 新的包围盒；会被快照保存，后续修改原对象不会影响索引。
     * @returns 当前索引实例，便于链式调用。
     * @throws {RangeError} 当包围盒无效或超出有限空间范围时抛出。
     */
    insert(item: T, bounds: Bounds<P>): this {
        const box = snapshot(bounds, this.dimensions);
        if (this.world && !contains(this.world, box)) throw new RangeError('对象超出索引范围');
        this.validate(box);
        const entry = this.entries.get(item);
        if (entry) this.move(entry, box);
        else {
            const added = { item, box };
            this.add(added);
            this.entries.set(item, added);
        }
        return this;
    }

    /**
     * 更新已登记对象；键不存在时不插入并返回 false。
     * @param item 要更新的对象键。
     * @param bounds 替换后的包围盒。
     * @returns 若对象存在并已更新则为 `true`，否则为 `false`。
     * @throws {RangeError} 当新包围盒无效或超出有限空间范围时抛出。
     */
    update(item: T, bounds: Bounds<P>): boolean {
        if (!this.has(item)) return false;
        this.insert(item, bounds);
        return true;
    }

    /**
     * 移除对象，返回是否找到。
     * @param item 要移除的对象键。
     * @returns 若找到并移除该对象则为 `true`。
     */
    remove(item: T): boolean {
        const entry = this.entries.get(item);
        if (!entry) return false;
        this.drop(entry);
        return this.entries.delete(item);
    }

    /**
     * 清空索引，保留构造配置。
     * @returns 无返回值。
     */
    clear(): void {
        this.reset();
        this.entries.clear();
    }

    /**
     * 查询与给定包围盒相交的对象，结果不重复、顺序未指定。
     * @param bounds 查询包围盒，包含边界接触。
     * @returns 遇到查询盒的已登记对象键数组。
     */
    query(bounds: Bounds<P>): T[] { return this.search(snapshot(bounds, this.dimensions)); }

    /**
     * 查询包含给定点的所有对象。
     * @param point 要测试的点。
     * @returns 包围盒包含该点的对象键数组。
     * @throws {RangeError} 当点坐标无效时抛出。
     */
    queryPoint(point: P): T[] {
        const v = coordinates(point, this.dimensions);
        return this.search({ lo: v, hi: v });
    }

    /**
     * 子类在插入前校验内部包围盒的钩子。
     * @param _box 已通过维度和有限性检查的包围盒快照。
     * @returns 无返回值。
     */
    protected validate(_box: Box): void {}

    /**
     * 先移除旧记录，再用新包围盒重新加入索引。
     * @param entry 已存在的索引记录。
     * @param box 新的内部包围盒。
     * @returns 无返回值。
     */
    protected move(entry: Entry<T>, box: Box): void {
        this.drop(entry);
        entry.box = box;
        this.add(entry);
    }

    /**
     * 将一条对象记录加入具体索引结构。
     * @param entry 待加入的索引记录。
     * @returns 无返回值。
     */
    protected abstract add(entry: Entry<T>): void;

    /**
     * 从具体索引结构移除一条记录。
     * @param entry 待移除的索引记录。
     * @returns 无返回值。
     */
    protected abstract drop(entry: Entry<T>): void;

    /**
     * 清空具体索引结构的内部存储。
     * @returns 无返回值。
     */
    protected abstract reset(): void;

    /**
     * 在内部包围盒上执行具体范围查询。
     * @param box 已规范化的内部查询包围盒。
     * @returns 与查询盒重叠的对象键数组。
     */
    protected abstract search(box: Box): T[];
}
