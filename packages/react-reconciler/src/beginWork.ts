import { ReactElementType } from 'shared/ReactType';
import { FiberNode } from './fiber';
import { processUpdateQueue, UpdateQueue } from './updateQueue';
import {
	HostRoot,
	HostComponent,
	HostText,
	FunctionComponent
} from './workTags';
import { mountChildFibers, reconcileChildFibers } from './childFibers';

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
export const beginWork = (workInProgress: FiberNode) => {
	// 获取当前Fiber的类型标签
	const tag = workInProgress.tag;

	// 根据不同的类型标签执行不同的工作逻辑
	switch (tag) {
		case HostRoot:
			return updateHostRoot(workInProgress);
		case HostComponent:
			return updateHostComponent(workInProgress);
		case HostText:
			return null; // 文本节点没有子节点，不需要继续构建
		case FunctionComponent:
			return updateFunctionComponent(workInProgress);
		default:
			if (__DEV__) {
				console.warn('beginWork Unknown Fiber tag:', tag);
			}
			return null;
	}

	return null;
};

function updateHostRoot(workInProgress: FiberNode) {
	const baseState = workInProgress.memoizedState;
	const updateQueue = workInProgress.updateQueue as UpdateQueue<Element>;

	const pending = updateQueue.shared.pending;
	updateQueue.shared.pending = null;

	const memoizedState = processUpdateQueue(baseState, pending);
	workInProgress.memoizedState = memoizedState;

	const nextChildren = workInProgress.memoizedState;
	reconcileChildren(workInProgress, nextChildren);
	return workInProgress.child;
}

function updateHostComponent(workInProgress: FiberNode) {
	const nextProps = workInProgress.props;
	const nextChildren = nextProps.children;
	reconcileChildren(workInProgress, nextChildren);
	return workInProgress.child;
}

function updateFunctionComponent(workInProgress: FiberNode) {
	const Component = workInProgress.type;
	const props = workInProgress.props;
	const nextChildren = Component(props);
	reconcileChildren(workInProgress, nextChildren);
	return workInProgress.child;
}

function reconcileChildren(
	workInProgress: FiberNode,
	children?: ReactElementType
) {
	// 这里的 children 可以是单个元素、数组或文本等
	// 简化实现：假设 children 是单个元素
	const current = workInProgress.alternate; // 获取当前Fiber的旧版本（双缓冲中的"current"树）
	if (current !== null) {
		// update 更新阶段：current存在，进行diff比较和更新
		workInProgress.child = reconcileChildFibers(
			workInProgress,
			current?.child,
			children
		);
	} else {
		// mount 挂载阶段：current为null，创建新的Fiber节点
		workInProgress.child = mountChildFibers(workInProgress, null, children);
	}
	reconcileChildFibers(workInProgress, current?.child, children);
}
