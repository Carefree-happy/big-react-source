import { appendInitialChild, createInstance, createTextInstance } from 'hostConfig';
import { HostComponent, HostText, FunctionComponent, HostRoot } from './workTags';
import { FiberNode } from './fiber';
import { NoFlags, Update } from './fiberFlags';

function markUpdate(fiber: FiberNode) {
	fiber.flags |= Update;
}

export const completeWork = (workInProgress: FiberNode) => {
	const newProps = workInProgress.props;
	const current = workInProgress.alternate;

	switch (workInProgress.tag) {
		case HostRoot:
			bubbleProperties(workInProgress);
			break;
		case HostComponent:
			if (current !== null && workInProgress.stateNode) {
				// update
				// className a b Update
			} else {
				// TODO 创建新的DOM节点，并将其赋值给workInProgress.stateNode
				const instance = createInstance(workInProgress.type, newProps);
				appendAllChildren(instance, workInProgress);
				workInProgress.stateNode = instance;
			}
			bubbleProperties(workInProgress);
			break;
		case HostText:
			// TODO 处理文本节点的完成逻辑，如创建文本节点等
			if (current !== null && workInProgress.stateNode) {
				// update
				const oldText = current.memoizedProps.content;
				const newText = newProps?.content;
				if (oldText !== newText) {
					// 文本内容不同，需要更新
					markUpdate(workInProgress);
				}
			} else {
				// TODO 创建新的DOM节点，并将其赋值给workInProgress.stateNode
				const instance = createTextInstance(newProps?.content);
				workInProgress.stateNode = instance;
			}
			bubbleProperties(workInProgress);
			break;
		case FunctionComponent:
			// TODO 处理函数组件的完成逻辑，如调用组件函数、处理 hooks 等
			bubbleProperties(workInProgress);
			break;
		default:
			if (__DEV__) {
				console.warn('completeWork未处理的类型', workInProgress.tag);
			}
			break;
	}
};

function appendAllChildren(parent: Element, workInProgress: FiberNode) {
	let node = workInProgress.child;

	while (node !== null) {
		if (node.tag === HostComponent || node.tag === HostText) {
			appendInitialChild(parent, node.stateNode);
		} else if (node.child !== null) {
			node = node.child;
			continue;
		}

		if (node === workInProgress) {
			return;
		}

		while (node.sibling === null) {
			if (node.return === workInProgress || node.return === null) {
				return;
			}
			node = node.return;
		}
		node = node.sibling;
	}
}

/** 5. completeWork函数
 * completeWork函数是Fiber节点完成阶段的核心函数，负责处理Fiber节点的完成逻辑。
 * 根据不同类型的Fiber节点（HostComponent、HostText、FunctionComponent等），执行相应的完成操作，如创建DOM节点、更新属性、处理文本节点等。
 * completeWork函数还会调用appendAllChildren函数，将子节点的DOM节点添加到父节点的DOM节点中，构建完整的DOM树。
 * completeWork函数在工作循环中被调用，确保每个Fiber节点在完成阶段都能正确处理和构建对应的DOM结构。
 */

function bubbleProperties(completedWork: FiberNode) {
	let subtreeFlags = NoFlags;
	let child = completedWork.child;

	while (child !== null) {
		subtreeFlags |= child.subtreeFlags;
		subtreeFlags |= child.flags;

		child.return = completedWork;
		child = child.sibling;
	}

	completedWork.subtreeFlags |= subtreeFlags;
}
