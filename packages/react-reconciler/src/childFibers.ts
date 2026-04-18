import { Props, ReactElementType } from 'shared/ReactType';
import { createFiberFromElement, FiberNode } from './fiber';
import { REACT_ELEMENT_TYPE } from 'shared/RreactSymbols';
import { HostText } from './workTags';
import { Deletion, Placement } from './fiberFlags';
import { createWorkInProgress } from './updateQueue';

function ChildReconciler(shouldTrackEffects: boolean) {
	function deleteChild(returnFiber: FiberNode, childToDelete: FiberNode) {
		if (!shouldTrackEffects) {
			return;
		}
		const deletion = returnFiber.deletions;
		if (deletion === null) {
			returnFiber.deletions = [childToDelete];
			returnFiber.flags |= Deletion;
		} else {
			deletion.push(childToDelete);
		}
	}
	function reconcileSingleElement(returnFiber: FiberNode, currentFiber: FiberNode | null, newChild: ReactElementType): FiberNode {
		const key = newChild.key;
		work: if (currentFiber !== null) {
			// update
			if (currentFiber.key === key) {
				// key 相同，且类型也相同
				if (newChild.$$typeof === REACT_ELEMENT_TYPE) {
					if (currentFiber.type === newChild.type) {
						// type 相同，且key也相同
						const existing = useFiber(currentFiber, newChild.props);
						existing.return = returnFiber;
						return existing;
					}
					deleteChild(returnFiber, currentFiber);
					break work;
				} else {
					if (__DEV__) {
						console.warn('还未实现的React类型', newChild);
						break work;
					}
				}
			} else {
				// key 不同，且类型也不同, 则创建新的Fiber
				deleteChild(returnFiber, currentFiber);
			}
		}

		const created = createFiberFromElement(newChild);
		created.return = returnFiber;
		return created;
	}

	function useFiber(fiber: FiberNode, pendingProps: Props): FiberNode {
		const clone = createWorkInProgress(fiber, pendingProps);
		clone.index = 0;
		clone.sibling = null;
		return clone;
	}

	function reconcileSingleTextNode(returnFiber: FiberNode, currentFiber: FiberNode | null, content: string | number) {
		if (currentFiber !== null) {
			// update
			if (currentFiber.tag === HostText) {
				// 类型没变，可以复用
				const existing = useFiber(currentFiber, { content });
				existing.return = returnFiber;
				return existing;
			}
			deleteChild(returnFiber, currentFiber);
		}

		const fiber = new FiberNode(HostText, { content }, null);
		fiber.return = returnFiber;
		return fiber;
	}

	function placeSingleChild(fiber: FiberNode) {
		if (shouldTrackEffects && fiber.alternate === null) {
			fiber.flags |= Placement; // 标记这个Fiber需要插入到DOM中
		}
		return fiber;
	}
	// 这里的实现非常简化，实际React会处理更多情况（数组、文本、Fragment等）
	return function reconcileChildFibers(returnFiber: FiberNode, currentFiberNode: FiberNode | null = null, newChild: ReactElementType) {
		if (typeof newChild === 'object' && newChild !== null) {
			switch (newChild.$$typeof) {
				case REACT_ELEMENT_TYPE:
					// 处理React元素类型的子节点
					return placeSingleChild(reconcileSingleElement(returnFiber, currentFiberNode, newChild));
				default:
					if (__DEV__) {
						console.warn('ChildReconciler Unknown child type:', newChild);
					}
					return null;
			}
		}

		// 多节点，ul > li*3

		// HostText
		if (typeof newChild === 'string' || typeof newChild === 'number') {
			return placeSingleChild(reconcileSingleTextNode(returnFiber, currentFiberNode, newChild));
		}

		// 兜底的操作
		if (currentFiberNode !== null) {
			deleteChild(returnFiber, currentFiberNode);
		}

		// 其他类型（例如数组、Fragment等）暂不处理
		if (__DEV__) {
			console.warn('ChildReconciler Unsupported child type:', newChild);
		}
		return null;
	};
}

export const reconcileChildFibers = ChildReconciler(true);
export const mountChildFibers = ChildReconciler(false);
