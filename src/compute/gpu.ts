/// <reference types="@webgpu/types" preserve="true" />

// WebGPU 标准位值；允许仅注入 GPUDevice 的 Node 环境，无需安装全局对象。
const GPUBufferUsage = { MAP_READ: 1, MAP_WRITE: 2, COPY_SRC: 4, COPY_DST: 8, UNIFORM: 64, STORAGE: 128 };
const GPUTextureUsage = { STORAGE_BINDING: 8, RENDER_ATTACHMENT: 16 };
const GPUMapMode = { READ: 1 };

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
export function checkStorage(buffer: GPUBuffer, bytes: number): void {
    if (!(buffer.usage & GPUBufferUsage.STORAGE) || buffer.mapState !== 'unmapped') throw new TypeError('需要具有 STORAGE 用途且未映射的缓冲。');
    if (!Number.isSafeInteger(bytes) || bytes < 0 || buffer.size < bytes) throw new RangeError('存储缓冲字节数无效。');
    if (buffer.size % 4) throw new RangeError('存储绑定大小必须是 4 的倍数。');
}

/** 可被计算环境池化复用的 GPU 资源。 */
type Resource = GPUBuffer | GPUTexture;
/** 池中或借出表中的一条资源记录。 */
type Cached = {
    /** 对应的 GPU 缓冲或纹理。 */
    item: Resource;
    /** 申请时计入内存预算的逻辑字节数。 */
    bytes: number;
    /** 池化键，用于按规格匹配可复用资源。 */
    key: string;
};

/**
 * 将字节数校验后向上对齐到 4 字节边界。
 * @param bytes 期望的字节数，须为非负安全整数。
 * @returns 至少为 4 且为 4 的倍数的对齐后字节数。
 */
function aligned(bytes: number): number {
    if (!Number.isSafeInteger(bytes) || bytes < 0) throw new RangeError('GPU 缓冲字节数无效。');
    return Math.max(4, Math.ceil(bytes / 4) * 4);
}

/**
 * 校验纹理描述符并计算池化键、逻辑字节数与规范化描述符。
 * 仅池化可按像素精确计算逻辑大小的非压缩颜色格式；驱动内部行距、元数据不计入预算。
 * @param device GPU 设备，用于读取纹理尺寸与数组层数限制。
 * @param descriptor 待校验和规范化的纹理描述符。
 * @returns 池化键、按完整 mip 链/层数/采样数计算的逻辑字节数，以及可直接创建纹理的规范化描述符。
 */
function textureInfo(device: GPUDevice, descriptor: GPUTextureDescriptor) {
    const { size, dimension = '2d', mipLevelCount = 1, sampleCount = 1, format, usage } = descriptor;
    const extent = Symbol.iterator in size ? Array.from(size) : [size.width, size.height, size.depthOrArrayLayers];
    const [width = 0, height = 1, depthOrArrayLayers = 1] = extent;
    const match = /^(r|rg|rgba|bgra)(8|16|32)/.exec(format);
    const bpp = match ? match[1].length * Number(match[2]) / 8
        : ['rgb10a2unorm', 'rgb10a2uint', 'rg11b10ufloat', 'rgb9e5ufloat'].includes(format) ? 4 : 0;
    if (!bpp) throw new TypeError('需要非压缩颜色纹理。');
    const limits = device.limits;
    const max = dimension === '1d' ? limits.maxTextureDimension1D
        : dimension === '2d' ? limits.maxTextureDimension2D : limits.maxTextureDimension3D;
    if (!Number.isSafeInteger(usage) || usage < 1 || usage > 31) throw new RangeError('GPU 纹理用途位掩码无效。');
    if (extent.length > 3 || ![width, height, depthOrArrayLayers, mipLevelCount].every(v => Number.isSafeInteger(v) && v > 0)
        || width > max || height > max || depthOrArrayLayers > (dimension === '2d' ? limits.maxTextureArrayLayers : max)
        || (dimension === '1d' && (height !== 1 || depthOrArrayLayers !== 1 || mipLevelCount !== 1))
        || mipLevelCount > 1 + Math.floor(Math.log2(Math.max(width, height, dimension === '3d' ? depthOrArrayLayers : 1)))
        || (sampleCount !== 1 && !(sampleCount === 4 && dimension === '2d' && depthOrArrayLayers === 1 && mipLevelCount === 1
            && (usage & GPUTextureUsage.RENDER_ATTACHMENT) && !(usage & GPUTextureUsage.STORAGE_BINDING)))) {
        throw new RangeError('GPU 纹理尺寸、mip 层级或采样数无效。');
    }
    let bytes = 0;
    for (let i = 0; i < mipLevelCount; i++) {
        bytes += Math.max(1, width >> i) * Math.max(1, height >> i)
            * (dimension === '3d' ? Math.max(1, depthOrArrayLayers >> i) : depthOrArrayLayers) * sampleCount * bpp;
    }
    const viewFormats = Array.from(descriptor.viewFormats ?? []);
    const desc = { ...descriptor, size: { width, height, depthOrArrayLayers }, viewFormats };
    const key = JSON.stringify([width, height, depthOrArrayLayers, dimension, mipLevelCount, sampleCount, format, usage,
        viewFormats, descriptor.textureBindingViewDimension]);
    return {
        /** 涵盖尺寸、维度、mip 层级、采样数、格式、用途、视图格式及绑定视图维度的池化键。 */
        key,
        /** 逻辑字节数，不含驱动行距与元数据。 */
        bytes,
        /** 尺寸已规范化、视图格式已转为数组的纹理描述符。 */
        desc
    };
}

/** GPU 计算环境。预算统计池中空闲及借出资源的逻辑字节数，不包含外部资源、管线和驱动开销。 */
export class GPUComputeContext implements GPURecorder {
    /** 已借出资源到其池化记录的映射。 */
    private readonly leased = new Map<Resource, Cached>();
    /** 当前空闲、可被复用的资源记录集合。 */
    private readonly free = new Set<Cached>();
    /** 按池化键分组的空闲资源桶，用于按规格快速取用。 */
    private readonly buckets = new Map<string, Set<Cached>>();
    /** 按内核键缓存的已编译计算管线，最多保留 128 项。 */
    private readonly pipelines = new Map<string, {
        /** 创建管线时使用的 WGSL 源码，用于判断缓存是否仍匹配。 */
        code: string;
        /** 计算入口函数名。 */
        entryPoint: string;
        /** 已编译的计算管线。 */
        pipeline: GPUComputePipeline;
    }>();
    /** 池中全部资源（含空闲与借出）的逻辑字节数。 */
    private allocated = 0;
    /** 是否已释放；释放后拒绝新的录制与资源申请。 */
    private closed = false;
    /** `run` 串行队列尾部的 Promise。 */
    private tail = Promise.resolve();

    /**
     * 在给定设备上创建受内存预算约束的计算环境，并在设备丢失时自动释放池。
     * @param device 外部提供的 GPU 设备，本环境不负责销毁它。
     * @param budgetBytes 池中资源逻辑字节数上限，须为非负安全整数。
     */
    constructor(readonly device: GPUDevice, readonly budgetBytes: number) {
        if (!Number.isSafeInteger(budgetBytes) || budgetBytes < 0) throw new RangeError('GPU 内存预算无效。');
        const owner = new WeakRef(this);
        device.lost.then(() => owner.deref()?.dispose());
    }

    /**
     * 当前计算环境持有的资源字节数。
     * @returns 池中空闲与借出资源的逻辑字节数之和。
     */
    get memoryUsage(): number { return this.allocated; }

    /** 确认上下文仍处于开启状态；已释放时抛出错误。 */
    private ensureOpen(): void {
        if (this.closed) throw new Error('GPU 计算环境已释放或设备已丢失。');
    }

    /**
     * 将空闲资源记录从其所在桶和空闲集合中移除。
     * @param entry 要移除的空闲资源记录。
     */
    private unlink(entry: Cached): void {
        this.free.delete(entry);
        const bucket = this.buckets.get(entry.key)!;
        bucket.delete(entry);
        if (!bucket.size) this.buckets.delete(entry.key);
    }

    /**
     * 优先复用同规格空闲资源；否则淘汰空闲项并校验预算后新建资源。
     * @param key 池化键。
     * @param bytes 计入内存预算的逻辑字节数。
     * @param create 新建资源时使用的工厂函数。
     * @returns 已登记为借出状态的缓冲或纹理。
     */
    private acquire<T extends Resource>(key: string, bytes: number, create: () => T): T {
        this.ensureOpen();
        const reuse = this.buckets.get(key)?.values().next().value;
        if (reuse) {
            this.unlink(reuse);
            this.leased.set(reuse.item, reuse);
            return reuse.item as T;
        }
        if (bytes > this.budgetBytes) throw new RangeError('超出 GPU 内存预算。');
        for (const entry of this.free) {
            if (this.allocated <= this.budgetBytes - bytes) break;
            this.unlink(entry);
            entry.item.destroy();
            this.allocated -= entry.bytes;
        }
        if (this.allocated > this.budgetBytes - bytes) throw new RangeError('超出 GPU 内存预算。');
        const item = create();
        this.leased.set(item, { key, bytes, item });
        this.allocated += bytes;
        return item;
    }

    /**
     * 校验资源确由本环境借出后，将其移出借出表并放回空闲池。
     * @param item 要归还的 GPU 缓冲或纹理。
     */
    private release(item: Resource): void {
        const entry = this.leased.get(item);
        if (!entry) throw new TypeError('该资源不是由本环境借出的。');
        this.leased.delete(item);
        this.free.add(entry);
        let bucket = this.buckets.get(entry.key);
        if (!bucket) this.buckets.set(entry.key, bucket = new Set());
        bucket.add(entry);
    }

    /**
     * 借出向上对齐至 4 字节的缓冲；旧内容未清空。
     * @param bytes 申请的逻辑字节数，须为非负安全整数，实际大小向上对齐到 4 字节。
     * @param usage 缓冲用途位掩码，默认为 `STORAGE | COPY_SRC | COPY_DST`。
     * @returns 借出的未映射缓冲；请通过 `releaseBuffer` 归还，不要自行销毁。
     */
    acquireBuffer(bytes: number, usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST): GPUBuffer {
        const size = aligned(bytes);
        if (size > this.device.limits.maxBufferSize || ((usage & GPUBufferUsage.STORAGE) && size > this.device.limits.maxStorageBufferBindingSize)
            || ((usage & GPUBufferUsage.UNIFORM) && size > this.device.limits.maxUniformBufferBindingSize)) throw new RangeError('GPU 缓冲大小超出设备限制。');
        if (!Number.isSafeInteger(usage) || usage < 1 || usage > 1023
            || ((usage & GPUBufferUsage.MAP_READ) && (usage & ~(GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST)))
            || ((usage & GPUBufferUsage.MAP_WRITE) && (usage & ~(GPUBufferUsage.MAP_WRITE | GPUBufferUsage.COPY_SRC)))) throw new RangeError('GPU 缓冲用途位掩码无效。');
        return this.acquire(`${size}:${usage}`, size, () => this.device.createBuffer({ size, usage }));
    }

    /**
     * 命令提交之后归还未映射缓冲。
     * @param buffer 要归还的缓冲；须处于未映射状态，且必须是本环境借出的缓冲。
     */
    releaseBuffer(buffer: GPUBuffer): void {
        if (buffer.mapState !== 'unmapped') throw new TypeError('归还缓冲前请先解除映射。');
        this.release(buffer);
    }

    /**
     * 借出非压缩颜色纹理，按完整 mip 链、层数及采样数计费。
     * @param descriptor 纹理描述符，尺寸、mip 层级、采样数及格式须符合池化要求。
     * @returns 借出的纹理；请通过 `releaseTexture` 归还。
     */
    acquireTexture(descriptor: GPUTextureDescriptor): GPUTexture {
        const { key, bytes, desc } = textureInfo(this.device, descriptor);
        return this.acquire(key, bytes, () => this.device.createTexture(desc));
    }

    /**
     * 命令提交之后归还纹理，同时停止使用其视图。
     * @param texture 要归还的纹理。
     */
    releaseTexture(texture: GPUTexture): void { this.release(texture); }

    /**
     * 按内核键查找缓存的管线；代码或入口点变化时重新编译，并在缓存超过 128 项时淘汰最旧项。
     * @param kernel 内核描述，使用其中的 `key`、`code` 与 `entryPoint`。
     * @returns 可用于录制计算命令的管线。
     */
    private getPipeline(kernel: GPUKernel): GPUComputePipeline {
        const { key, code, entryPoint = 'main' } = kernel;
        const cached = this.pipelines.get(key);
        if (cached && cached.code === code && cached.entryPoint === entryPoint) return cached.pipeline;
        const module = this.device.createShaderModule({ label: key, code });
        const pipeline = this.device.createComputePipeline({ label: key, layout: 'auto', compute: { module, entryPoint } });
        if (this.pipelines.size >= 128) this.pipelines.delete(this.pipelines.keys().next().value!);
        this.pipelines.set(key, { code, entryPoint, pipeline });
        return pipeline;
    }

    /**
     * 立即提交一个内核：创建临时命令批，录制、提交并在结束后丢弃。
     * @param kernel 要提交的 GPU 内核。
     */
    dispatch(kernel: GPUKernel): void {
        const batch = this.createCommandBatch();
        try {
            batch.dispatch(kernel);
            batch.submit();
        } finally { batch.discard(); }
    }

    /**
     * 临时缓冲需要显式的命令批生命周期；直接调用总会报错。
     * @param _bytes 请求的临时缓冲字节数（此入口不支持申请）。
     * @returns 不会返回；直接调用必然抛出错误，应改用命令批提供的 `temporary`。
     */
    temporary(_bytes: number): GPUBuffer { throw new Error('临时缓冲必须在命令批中使用。'); }

    /**
     * 合并连续计算为同一个 pass；复制命令会结束当前 pass。整个批次仅提交一次。
     * 录制失败或取消时须调用 discard。临时缓冲不要手工归还或跨批次使用。
     * 同步接口只报告本地参数错误；要接收异步 GPU 验证错误，可在录制前设置设备错误作用域。
     * @returns 一次性命令批，提供 `dispatch`、`temporary`、`copyBuffer`、`submit` 与 `discard`。
     */
    createCommandBatch(): GPUCommandBatch {
        this.ensureOpen();
        const device = this.device;
        let encoder: GPUCommandEncoder | undefined = device.createCommandEncoder();
        let pass: GPUComputePassEncoder | undefined;
        let done = false;
        const held: GPUBuffer[] = [];
        /** 确认环境仍开启且当前批尚未结束；否则抛出错误。 */
        const check = () => {
            this.ensureOpen();
            if (done) throw new Error('GPU 命令批已提交或已丢弃。');
        };
        /** 结束当前计算 pass（若已开启）。 */
        const endPass = () => {
            pass?.end();
            pass = undefined;
        };
        /** 将批次标记为已结束、释放未提交命令并归还本批临时缓冲；已结束时无效果。 */
        const discard = () => {
            if (done) return;
            done = true;
            encoder = undefined;
            pass = undefined;
            // 同一队列的后续写入一定在已提交的命令之后执行，故无需等待 GPU 空闲。
            if (!this.closed) for (const buffer of held) this.releaseBuffer(buffer);
            held.length = 0;
        };
        /**
         * 在当前批内借出临时缓冲并登记到本批归还列表。
         * @param bytes 所需字节数。
         * @param usage 可选的缓冲用途位掩码。
         * @returns 本批结束后自动归还的缓冲。
         */
        const temporary = (bytes: number, usage?: GPUBufferUsageFlags) => {
            check();
            const buffer = this.acquireBuffer(bytes, usage);
            held.push(buffer);
            return buffer;
        };
        return {
            /** 所属 GPU 设备。 */
            device,
            /** 丢弃未提交命令并归还本批临时缓冲；已结束的批调用无效果。 */
            discard,
            /**
             * 在当前批内申请临时缓冲。
             * @param bytes 所需字节数（向上对齐到 4 字节边界）。
             * @returns 本批提交或丢弃时自动归还的缓冲。
             */
            temporary: bytes => temporary(bytes),
            /**
             * 校验并录制一次计算调度；连续调度共用同一个计算 pass，复制命令会结束当前 pass。
             * @param kernel 要录制的内核描述。
             */
            dispatch: kernel => {
                check();
                const { groups, bindings, params } = kernel;
                const [x, y = 1, z = 1] = groups;
                if (groups.length > 3 || ![x, y, z].every(n => Number.isSafeInteger(n)
                    && n >= 0 && n <= device.limits.maxComputeWorkgroupsPerDimension)) throw new RangeError('GPU 工作组数量无效。');
                if (params && (!ArrayBuffer.isView(params) || !params.byteLength || params.byteLength % 16)) throw new RangeError('uniform 大小必须为 16 的正整数倍。');
                const pipeline = this.getPipeline(kernel);
                const entries: GPUBindGroupEntry[] = bindings.map((item, binding) => ({
                    binding, resource: 'mapState' in item ? { buffer: item } : item
                }));
                if (params) {
                    const uniform = temporary(params.byteLength, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST);
                    device.queue.writeBuffer(uniform, 0, params.buffer, params.byteOffset, params.byteLength);
                    entries.push({ binding: entries.length, resource: { buffer: uniform } });
                }
                const group = device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries });
                pass ??= encoder!.beginComputePass();
                pass.setPipeline(pipeline);
                pass.setBindGroup(0, group);
                pass.dispatchWorkgroups(x, y, z);
            },
            /**
             * 结束当前计算 pass 并录制缓冲到缓冲的复制命令。
             * @param from 源缓冲，须具有 `COPY_SRC` 用途且未映射。
             * @param to 目标缓冲，须具有 `COPY_DST` 用途且未映射，不能与 `from` 相同。
             * @param bytes 复制的字节数，须为 4 的倍数且不超过两缓冲大小的较小值。
             */
            copyBuffer: (from, to, bytes) => {
                check();
                if (!Number.isSafeInteger(bytes) || bytes < 0 || bytes % 4 || bytes > Math.min(from.size, to.size)) throw new RangeError('GPU 复制字节数无效。');
                if (from === to || !(from.usage & GPUBufferUsage.COPY_SRC) || !(to.usage & GPUBufferUsage.COPY_DST)
                    || from.mapState !== 'unmapped' || to.mapState !== 'unmapped') throw new TypeError('GPU 复制缓冲无效。');
                endPass();
                encoder!.copyBufferToBuffer(from, 0, to, 0, bytes);
            },
            /** 结束计算 pass 并提交全部已录制命令；无论成功与否都会标记批次结束并归还临时缓冲。 */
            submit: () => {
                check();
                try {
                    endPass();
                    device.queue.submit([encoder!.finish()]);
                } finally { discard(); }
            }
        };
    }

    /**
     * 串行上传、同步录制并读回；输入及输出视图在 Promise 完成前应保持有效。内核应写满输出。
     * 尾部补零到 4 字节，读回时只写视图覆盖的字节。编码异常不会写回输出。
     * @param inputs 按顺序上传的输入视图数组，每个视图会被复制到独立的 GPU 缓冲。
     * @param output 接收读回结果的输出视图；仅在命令成功完成并读回后写入其覆盖的字节。
     * @param record 同步录制回调，接收命令录制器、与 `inputs` 对应的输入缓冲数组以及输出缓冲；回调应写满输出缓冲。
     * @returns 在读取结果写入 `output` 后兑现的 Promise；失败时以错误拒绝，多次调用按顺序串行执行。
     */
    run(inputs: readonly ArrayBufferView[], output: ArrayBufferView,
        record: (commands: GPURecorder, inputs: GPUBuffer[], out: GPUBuffer) => void): Promise<void> {
        const next = this.tail.then(() => this.execute(inputs, output, record));
        this.tail = next.catch(() => {});
        return next;
    }

    /**
     * 串行队列中的实际执行体：上传输入、录制并提交命令、读回结果并写回输出。
     * @param inputs 输入视图数组。
     * @param output 输出视图，字节数为 0 时直接返回且不做任何操作。
     * @param record 同步录制回调。
     * @returns 读回完成并写入输出后兑现的 Promise。
     */
    private async execute(inputs: readonly ArrayBufferView[], output: ArrayBufferView,
        record: (commands: GPURecorder, inputs: GPUBuffer[], out: GPUBuffer) => void): Promise<void> {
        this.ensureOpen();
        const { device } = this;
        const bytes = output.byteLength;
        if (!bytes) return;
        const buffers: GPUBuffer[] = [];
        /**
         * 借出并登记一个将在本轮执行结束时归还的缓冲。
         * @param size 逻辑字节数。
         * @param usage 可选的缓冲用途位掩码。
         * @returns 借出的缓冲。
         */
        const borrow = (size: number, usage?: GPUBufferUsageFlags) => {
            const buffer = this.acquireBuffer(size, usage);
            buffers.push(buffer);
            return buffer;
        };
        const batch = this.createCommandBatch();
        try {
            let readback: GPUBuffer;
            device.pushErrorScope('internal');
            device.pushErrorScope('out-of-memory');
            device.pushErrorScope('validation');
            try {
                const sources = inputs.map(view => {
                    const buffer = borrow(view.byteLength);
                    const prefix = view.byteLength - view.byteLength % 4;
                    if (prefix) device.queue.writeBuffer(buffer, 0, view.buffer, view.byteOffset, prefix);
                    if (prefix < buffer.size) {
                        // 只复制未对齐的尾字，避免为奇数长度的大数组分配等长临时内存。
                        const tail = new Uint8Array(4);
                        tail.set(new Uint8Array(view.buffer, view.byteOffset + prefix, view.byteLength - prefix));
                        device.queue.writeBuffer(buffer, prefix, tail);
                    }
                    return buffer;
                });
                const out = borrow(bytes);
                readback = borrow(bytes, GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST);
                record(batch, sources, out);
                batch.copyBuffer(out, readback, readback.size);
                batch.submit();
            } finally {
                // 在第一次 await 之前弹出全部作用域，避免误捕获同设备其它任务的错误。
                const errors = await Promise.all([device.popErrorScope(), device.popErrorScope(), device.popErrorScope()]);
                const error = errors.find(e => e !== null);
                if (error) {
                    this.pipelines.clear();
                    throw new Error(`WebGPU 错误：${error.message}`);
                }
            }
            this.ensureOpen();
            await readback.mapAsync(GPUMapMode.READ);
            try {
                this.ensureOpen();
                new Uint8Array(output.buffer, output.byteOffset, bytes).set(new Uint8Array(readback.getMappedRange(), 0, bytes));
            } finally { readback.unmap(); }
        } finally {
            batch.discard();
            if (!this.closed) for (const buffer of buffers) this.releaseBuffer(buffer);
        }
    }

    /** 销毁所有借出与空闲资源；不销毁外部提供的设备。 */
    dispose(): void {
        if (this.closed) return;
        this.closed = true;
        for (const item of this.leased.keys()) item.destroy();
        for (const entry of this.free) entry.item.destroy();
        this.leased.clear();
        this.free.clear();
        this.buckets.clear();
        this.pipelines.clear();
        this.allocated = 0;
    }
}
