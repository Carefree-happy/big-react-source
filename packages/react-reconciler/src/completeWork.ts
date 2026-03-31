export const completeWork = (current, workInProgress) => {
	// 获取当前Fiber的类型标签
	const tag = workInProgress.tag;

	// 根据不同的类型标签执行不同的完成工作逻辑
	switch (tag) {
		case HostRoot:
			return null; // 根节点没有DOM元素，不需要完成工作
		case HostComponent:
			return completeHostComponent(current, workInProgress);
		case HostText:
			return completeHostText(current, workInProgress);
		case FunctionComponent:
			return null; // 函数组件没有DOM元素，不需要完成工作
		default:
			console.warn('completeWork未处理的类型', tag);
			return null;
	}
};
