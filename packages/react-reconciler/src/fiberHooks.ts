import { FiberNode } from './fiber';

export function renderWithHooks(workingInProgress: FiberNode) {
	// 实现hooks的渲染逻辑
	const Component = workingInProgress.type;
	const props = workingInProgress.props;
	const children = Component(props);
	return children;
}
