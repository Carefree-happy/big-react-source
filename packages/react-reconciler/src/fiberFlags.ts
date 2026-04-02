/**
 * Fiber 副作用标记定义
 * 使用二进制位运算定义各种副作用类型，每个标记占用一个独立的位
 * 这样可以通过位运算高效地组合和检查多个副作用
 *
 * 位运算说明：
 * - 每个常量都是2的幂次方（只有一个位为1）
 * - 可以使用 | (或) 运算组合多个标记
 * - 可以使用 & (与) 运算检查是否包含某个标记
 * - 例如：flags & Update !== 0 表示包含Update标记
 */

/**
 * 无副作用标记 - 默认状态，表示不需要执行任何副作用
 */
export const NoFlags = 0b00000000000000000000000000000000;

/**
 * 已执行工作标记 - 表示该Fiber节点的工作已经被处理过
 */
export const PerformedWork = 0b00000000000000000000000000000001;

/**
 * 插入标记 - 需要将此节点插入到DOM中（新增元素）
 */
export const Placement = 0b00000000000000000000000000000010;

/**
 * 更新标记 - 需要更新DOM节点的属性或内容
 */
export const Update = 0b00000000000000000000000000000100;

/**
 * 删除标记 - 需要从DOM中删除此节点
 */
export const Deletion = 0b00000000000000000000000000001000;

/**
 * 内容重置标记 - 需要重置文本内容（通常用于文本节点）
 */
export const ContentReset = 0b00000000000000000000000000010000;

/**
 * 回调标记 - 需要执行生命周期回调或useEffect回调
 */
export const Callback = 0b00000000000000000000000000100000;

/**
 * 错误捕获标记 - 表示在渲染过程中发生了错误并被捕获
 */
export const DidCapture = 0b000000000100100100100100100100100;

/**
 * 引用标记 - 需要更新ref引用
 */
export const Ref = 0b100100100100100100100100100100100;

/**
 * 快照标记 - 需要执行useEffect的cleanup函数或getSnapshotBeforeUpdate
 */
export const Snapshot = 0b00000000000000000000000001000000;

/**
 * 被动效果标记 - 表示这是一个被动效果（useEffect），在commit阶段异步执行
 */
export const Passive = 0b00000000000000000000000010000000;

/**
 * 水合标记 - 表示正在进行服务端渲染的水合过程
 */
export const Hydrating = 0b00000000000000000000000100000000;

/**
 * 水合并更新标记 - 水合过程中同时需要更新的组合标记
 */
export const HydratingAndUpdate = 0b100100100100100100100101100100100;

/**
 * 生命周期效果掩码 - 包含所有生命周期相关效果的组合
 * 用于快速检查是否包含生命周期相关的副作用
 */
export const LifecycleEffectMask = Update | Callback | Ref | Snapshot;

/**
 * 宿主效果掩码 - 包含所有需要与宿主环境（DOM）交互的效果
 * 这些效果会在commit阶段直接操作DOM
 */
export const HostEffectMask =
	Placement |
	Update |
	Deletion |
	ContentReset |
	Callback |
	Ref |
	Snapshot |
	Passive;

/**
 * 未完成标记 - 表示此Fiber的工作尚未完成（可能被中断）
 */
export const Incomplete = 0b00000000000000000000001000000000;

/**
 * 应该捕获标记 - 表示应该捕获子组件中可能抛出的错误
 */
export const ShouldCapture = 0b00000000000000000000010000000000;

/**
 * 遗留Suspense强制更新标记 - 为旧版Suspense组件的特殊处理
 */
export const ForceUpdateForLegacySuspense = 0b00000000000000000000100000000000;

/**
 * 静态掩码 - 用于标识静态节点（不会改变的节点）
 */
export const StaticMask = 0b00000000000000000000110000000000;

/**
 * 被动静态标记 - 被动效果的静态版本
 */
export const PassiveStatic = Passive | StaticMask;

/**
 * 水合静态标记 - 水合的静态版本
 */
export const HydratingStatic = Hydrating | StaticMask;

/**
 * 静态标记 - 纯静态节点标记
 */
export const Static = StaticMask;

export const MutationMask = Placement | Update | Deletion;
