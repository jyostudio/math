/**
 * List 允许空槽，但几何计算要求读取的元素有值；遇到空值时抛出 `TypeError`。
 * @param value 从列表指定下标读出的值，可能为 `null` 或 `undefined`。
 * @returns 校验通过后的非空元素值。
 */
export function requireElement<T>(value: T | null | undefined): T {
    if (value == null) throw new TypeError("参与几何计算的列表元素不能为空。");
    return value;
}

/**
 * 批量将源容器的指定区间经转换函数写入目标容器的对应区间；当目标写入会覆盖尚未读取的后续源元素时自动反向遍历。
 * @param source 提供元素的源容器，需支持按下标读取和 `length` 属性。
 * @param sourceIndex 源区间起始下标，必须是非负安全整数。
 * @param destination 接收元素的目标容器，需支持按下标读取、写入和 `length` 属性。
 * @param destinationIndex 目标区间起始下标，必须是非负安全整数。
 * @param length 要转换并写入的元素数量，必须是非负安全整数且两个区间均不得越界。
 * @param transform 元素转换函数，接收源元素与可选的目标旧值并返回新值。
 * @param reuse 是否把目标槽位的当前值作为第二个参数传给转换函数以复用对象，默认 `false`。
 */
export function transformRange<T>(
    source: {
        /** 源容器中的元素总数（含空槽）。 */
        length: number;
        /**
         * 读取指定下标的元素。
         * @param i 元素下标。
         * @returns 对应元素；空槽时返回 `null` 或 `undefined`。
         */
        get(i: number): T | null | undefined;
    }, sourceIndex: number,
    destination: {
        /** 目标容器中的槽位总数。 */
        length: number;
        /**
         * 读取目标槽位的当前元素。
         * @param i 槽位下标。
         * @returns 当前元素；空槽时返回 `null` 或 `undefined`。
         */
        get(i: number): T | null | undefined;
        /**
         * 写入指定槽位的元素。
         * @param i 槽位下标。
         * @param value 要写入的新元素值。
         */
        set(i: number, value: T): void;
    },
    destinationIndex: number, length: number, transform: (value: T, target?: T | null) => T, reuse = false
): void {
    if (!Number.isSafeInteger(length) || length < 0 || !Number.isSafeInteger(sourceIndex) || sourceIndex < 0 ||
        !Number.isSafeInteger(destinationIndex) || destinationIndex < 0 ||
        sourceIndex + length > source.length || destinationIndex + length > destination.length) {
        throw new RangeError('无效的转换范围。');
    }
    const read = source.get, current = destination.get, write = destination.set;
    const reverse = source === destination && destinationIndex > sourceIndex && destinationIndex < sourceIndex + length;
    for (let j = 0; j < length; j++) {
        const i = reverse ? length - 1 - j : j;
        const slot = destinationIndex + i;
        const value = requireElement(read(sourceIndex + i));
        write(slot, transform(value, reuse ? current(slot) : undefined));
    }
}
