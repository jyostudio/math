/** 省略 result 时返回新对象，传入 result 时原地写入并返回 void。 */
export type WithResult<Args extends unknown[], Result> =
    ((...args: Args) => Result) &
    ((...args: [...Args, result: Result]) => void);
