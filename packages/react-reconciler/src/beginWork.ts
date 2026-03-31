/**
 * 开始处理Fiber节点的工作
 * 这是协调器工作的第一阶段，负责创建和更新子Fiber节点
 *
 * @param current 当前已渲染的Fiber节点（双缓冲中的"current"树）
 *                - 在update阶段：指向已渲染的旧Fiber，用于diff比较
 *                - 在mount阶段：为null，表示首次渲染
 *                - 在当前实现中：始终为null（简化版本）
 *
 * @param workInProgress 正在构建的Fiber节点（双缓冲中的"workInProgress"树）
 *                      - 这是我们正在构建和更新的新Fiber树
 *                      - 最终会替换current成为新的渲染结果
 *
 * @returns 第一个子Fiber节点，如果有的话；否则返回null
 */
export const beginWork = (current, workInProgress) => {
	// 获取当前Fiber的类型标签
	const tag = workInProgress.tag;

	// 根据不同的类型标签执行不同的工作逻辑
	switch (tag) {
		case HostRoot:
			return updateHostRoot(current, workInProgress);
		case HostComponent:
			return updateHostComponent(current, workInProgress);
		case HostText:
			return null; // 文本节点没有子节点，不需要继续构建
		case FunctionComponent:
			return updateFunctionComponent(current, workInProgress);
		default:
			console.warn('beginWork未处理的类型', tag);
			return null;
	}
};
