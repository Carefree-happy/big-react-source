import { ReactElementType } from 'shared/ReactType';
import { createFiberFromElement, FiberNode } from './fiber';
import { REACT_ELEMENT_TYPE } from 'shared/RreactSymbols';
import { HostText } from './workTags';
import { Placement } from './fiberFlags';

function ChildReconciler(shouldTrackEffects: boolean) {
	function reconcileSingleElement(
		returnFiber: FiberNode,
		currentFiber: FiberNode | null,
		newChild: ReactElementType
	) {
		const created = createFiberFromElement(newChild);
		console.log('currentFiber =', currentFiber); // --- IGNORE ---
		created.return = returnFiber;
		return created;
	}

	function reconcileSingleTextNode(
		returnFiber: FiberNode,
		currentFiber: FiberNode | null,
		content: string | number
	) {
		const fiber = new FiberNode(HostText, { content }, null);
		console.log('currentFiber =', currentFiber); // --- IGNORE ---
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
	return function reconcileChildFibers(
		returnFiber: FiberNode,
		currentFiberNode: FiberNode | null = null,
		newChild?: ReactElementType
	) {
		if (typeof newChild === 'object' && newChild !== null) {
			switch (newChild.$$typeof) {
				case REACT_ELEMENT_TYPE:
					// 处理React元素类型的子节点
					return placeSingleChild(
						reconcileSingleElement(
							returnFiber,
							currentFiberNode,
							newChild
						)
					);
				default:
					if (__DEV__) {
						console.warn(
							'ChildReconciler Unknown child type:',
							newChild
						);
					}
					return null;
			}
		}

		// 多节点，ul > li*3

		// HostText
		if (typeof newChild === 'string' || typeof newChild === 'number') {
			return placeSingleChild(
				reconcileSingleTextNode(returnFiber, currentFiberNode, newChild)
			);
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
