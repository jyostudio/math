/// <reference types="@webgpu/types" preserve="true" />
/** 一个 WGSL 计算内核。bindings 按组 0 的绑定序号排列，params 作为最后一个独立 uniform。 */
export interface GPUKernel {
    /** 管线与绑定组缓存键，同时用作着色器模块和计算管线的调试标签；相同键须对应相同的代码与入口点。 */
    key: string;
    /** WGSL 模块源码。 */
    code: string;
    /** 按组 0 绑定序号排列的缓冲或纹理视图；若提供 `params`，uniform 会占用最后一个绑定序号。 */
    bindings: readonly (GPUBuffer | GPUTextureView)[];
    /** 可选的 uniform 参数视图；字节长度须为正且是 16 的倍数，会写入独立的 uniform 缓冲。 */
    params?: ArrayBufferView;
    /** 三维工作组数量 `[x, y?, z?]`，各维为非负安全整数，未给出的维度按 1 处理。 */
    groups: readonly [number, number?, number?];
    /** 计算着色器入口函数名，默认为 `'main'`。 */
    entryPoint?: string;
}
/** GPU 内核录制目标；临时存储只能在命令批中申请。 */
export interface GPURecorder {
    /** 录制目标所使用的 WebGPU 设备。 */
    readonly device: GPUDevice;
    /**
     * 向当前录制目标追加一次计算调度，不提交也不等待 GPU。
     * @param kernel 要录制的 WGSL 内核描述、绑定及工作组数量。
     */
    dispatch(kernel: GPUKernel): void;
    /**
     * 申请仅在当前命令批生命周期内有效的临时缓冲，提交或丢弃后自动归还。
     * @param bytes 所需字节数（向上对齐到 4 字节边界）。
     * @returns 临时缓冲；不得手工归还或跨批使用。
     */
    temporary(bytes: number): GPUBuffer;
}
/** 一次性录制的命令批。提交或丢弃后自动归还临时缓冲。 */
export interface GPUCommandBatch extends GPURecorder {
    /** 结束当前计算 pass 并一次性提交已录制命令，随后将批次标记为结束并归还临时缓冲。 */
    submit(): void;
    /** 放弃尚未提交的命令并归还本批临时缓冲；重复调用无效果。 */
    discard(): void;
    /**
     * 结束当前计算 pass 并录制缓冲到缓冲的字节复制。
     * @param from 源缓冲，须具有 `COPY_SRC` 用途且处于未映射状态。
     * @param to 目标缓冲，须具有 `COPY_DST` 用途且处于未映射状态，且不能与 `from` 相同。
     * @param bytes 复制的字节数，须为 4 的倍数且不超过两个缓冲大小的较小值。
     */
    copyBuffer(from: GPUBuffer, to: GPUBuffer, bytes: number): void;
}
/**
 * 检查常驻缓冲的可用容量、存储用途与映射状态。
 * @param buffer 要检查的 GPU 缓冲。
 * @param bytes 实际所需的字节数，须为非负安全整数且不超过缓冲大小。
 */
export declare function checkStorage(buffer: GPUBuffer, bytes: number): void;
/** GPU 计算环境。预算统计池中空闲及借出资源的逻辑字节数，不包含外部资源、管线和驱动开销。 */
export declare class GPUComputeContext implements GPURecorder {
    readonly device: GPUDevice;
    readonly budgetBytes: number;
    /** 已借出资源到其池化记录的映射。 */
    private readonly leased;
    /** 当前空闲、可被复用的资源记录集合。 */
    private readonly free;
    /** 按池化键分组的空闲资源桶，用于按规格快速取用。 */
    private readonly buckets;
    /** 按内核键缓存的已编译计算管线，最多保留 128 项。 */
    private readonly pipelines;
    /** 池中全部资源（含空闲与借出）的逻辑字节数。 */
    private allocated;
    /** 是否已释放；释放后拒绝新的录制与资源申请。 */
    private closed;
    /** `run` 串行队列尾部的 Promise。 */
    private tail;
    /**
     * 在给定设备上创建受内存预算约束的计算环境，并在设备丢失时自动释放池。
     * @param device 外部提供的 GPU 设备，本环境不负责销毁它。
     * @param budgetBytes 池中资源逻辑字节数上限，须为非负安全整数。
     */
    constructor(device: GPUDevice, budgetBytes: number);
    /**
     * 当前计算环境持有的资源字节数。
     * @returns 池中空闲与借出资源的逻辑字节数之和。
     */
    get memoryUsage(): number;
    /** 确认上下文仍处于开启状态；已释放时抛出错误。 */
    private ensureOpen;
    /**
     * 将空闲资源记录从其所在桶和空闲集合中移除。
     * @param entry 要移除的空闲资源记录。
     */
    private unlink;
    /**
     * 优先复用同规格空闲资源；否则淘汰空闲项并校验预算后新建资源。
     * @param key 池化键。
     * @param bytes 计入内存预算的逻辑字节数。
     * @param create 新建资源时使用的工厂函数。
     * @returns 已登记为借出状态的缓冲或纹理。
     */
    private acquire;
    /**
     * 校验资源确由本环境借出后，将其移出借出表并放回空闲池。
     * @param item 要归还的 GPU 缓冲或纹理。
     */
    private release;
    /**
     * 借出向上对齐至 4 字节的缓冲；旧内容未清空。
     * @param bytes 申请的逻辑字节数，须为非负安全整数，实际大小向上对齐到 4 字节。
     * @param usage 缓冲用途位掩码，默认为 `STORAGE | COPY_SRC | COPY_DST`。
     * @returns 借出的未映射缓冲；请通过 `releaseBuffer` 归还，不要自行销毁。
     */
    acquireBuffer(bytes: number, usage?: number): GPUBuffer;
    /**
     * 命令提交之后归还未映射缓冲。
     * @param buffer 要归还的缓冲；须处于未映射状态，且必须是本环境借出的缓冲。
     */
    releaseBuffer(buffer: GPUBuffer): void;
    /**
     * 借出非压缩颜色纹理，按完整 mip 链、层数及采样数计费。
     * @param descriptor 纹理描述符，尺寸、mip 层级、采样数及格式须符合池化要求。
     * @returns 借出的纹理；请通过 `releaseTexture` 归还。
     */
    acquireTexture(descriptor: GPUTextureDescriptor): GPUTexture;
    /**
     * 命令提交之后归还纹理，同时停止使用其视图。
     * @param texture 要归还的纹理。
     */
    releaseTexture(texture: GPUTexture): void;
    /**
     * 按内核键查找缓存的管线；代码或入口点变化时重新编译，并在缓存超过 128 项时淘汰最旧项。
     * @param kernel 内核描述，使用其中的 `key`、`code` 与 `entryPoint`。
     * @returns 可用于录制计算命令的管线。
     */
    private getPipeline;
    /**
     * 立即提交一个内核：创建临时命令批，录制、提交并在结束后丢弃。
     * @param kernel 要提交的 GPU 内核。
     */
    dispatch(kernel: GPUKernel): void;
    /**
     * 临时缓冲需要显式的命令批生命周期；直接调用总会报错。
     * @param _bytes 请求的临时缓冲字节数（此入口不支持申请）。
     * @returns 不会返回；直接调用必然抛出错误，应改用命令批提供的 `temporary`。
     */
    temporary(_bytes: number): GPUBuffer;
    /**
     * 合并连续计算为同一个 pass；复制命令会结束当前 pass。整个批次仅提交一次。
     * 录制失败或取消时须调用 discard。临时缓冲不要手工归还或跨批次使用。
     * 同步接口只报告本地参数错误；要接收异步 GPU 验证错误，可在录制前设置设备错误作用域。
     * @returns 一次性命令批，提供 `dispatch`、`temporary`、`copyBuffer`、`submit` 与 `discard`。
     */
    createCommandBatch(): GPUCommandBatch;
    /**
     * 串行上传、同步录制并读回；输入及输出视图在 Promise 完成前应保持有效。内核应写满输出。
     * 尾部补零到 4 字节，读回时只写视图覆盖的字节。编码异常不会写回输出。
     * @param inputs 按顺序上传的输入视图数组，每个视图会被复制到独立的 GPU 缓冲。
     * @param output 接收读回结果的输出视图；仅在命令成功完成并读回后写入其覆盖的字节。
     * @param record 同步录制回调，接收命令录制器、与 `inputs` 对应的输入缓冲数组以及输出缓冲；回调应写满输出缓冲。
     * @returns 在读取结果写入 `output` 后兑现的 Promise；失败时以错误拒绝，多次调用按顺序串行执行。
     */
    run(inputs: readonly ArrayBufferView[], output: ArrayBufferView, record: (commands: GPURecorder, inputs: GPUBuffer[], out: GPUBuffer) => void): Promise<void>;
    /**
     * 串行队列中的实际执行体：上传输入、录制并提交命令、读回结果并写回输出。
     * @param inputs 输入视图数组。
     * @param output 输出视图，字节数为 0 时直接返回且不做任何操作。
     * @param record 同步录制回调。
     * @returns 读回完成并写入输出后兑现的 Promise。
     */
    private execute;
    /** 销毁所有借出与空闲资源；不销毁外部提供的设备。 */
    dispose(): void;
}
