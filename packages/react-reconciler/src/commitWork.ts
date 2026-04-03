import { Container, appendChildToContainer } from 'hostConfig';
import { FiberNode, FiberRootNode } from './fiber';
import {
	Deletion,
	MutationMask,
	NoFlags,
	Placement,
	Update
} from './fiberFlags';
import { HostComponent, HostText, HostRoot } from './workTags';

export const commitMutationEffects = (finishedWork: FiberNode) => {
	commitMutationEffectsOnFiber(finishedWork);
};

function commitMutationEffectsOnFiber(finishedWork: FiberNode) {
	// const current = finishedWork.alternate; // update阶段的旧fiber
	const flags = finishedWork.flags;

	let child = finishedWork.child;
	if (
		(finishedWork.subtreeFlags & MutationMask) !== NoFlags &&
		child !== null
	) {
		do {
			commitMutationEffectsOnFiber(child);
			child = child.sibling;
		} while (child !== null);
	}

	if ((flags & Placement) !== NoFlags) {
		commitPlacement(finishedWork);
		finishedWork.flags &= ~Placement;
	}

	if ((flags & Update) !== NoFlags) {
		// current 在这里是必须的：对比新旧 props 做属性 diff
		// if (current !== null) {
		// 	commitUpdate(
		// 		finishedWork.stateNode,
		// 		current.memoizedProps, // 旧 props
		// 		finishedWork.memoizedProps // 新 props
		// 	);
		// }
		finishedWork.flags &= ~Update;
	}

	if ((flags & Deletion) !== NoFlags) {
		// current 在这里用于找到要移除的真实 DOM 和触发 cleanup
		// if (current !== null) {
		// 	commitDeletion(finishedWork, current);
		// }
		finishedWork.flags &= ~Deletion;
	}
}

const commitPlacement = (fiber: FiberNode) => {
	if (__DEV__) {
		console.log('Committing placement for fiber:', fiber);
	}
	// parent DOM 节点
	const hostParent = getHostParentContainer(fiber);
	if (hostParent === null) {
		if (__DEV__) {
			console.warn('Host parent container missing for placement:', fiber);
		}
		return;
	}
	// finishPlacementFiber 是要被插入的 DOM 节点对应的 Fiber
	appendPlacementNodeIntoContainer(hostParent, fiber);
};

function getHostParentContainer(fiber: FiberNode): Container | null {
	let parent = fiber.return;
	while (parent !== null) {
		if (parent.tag === HostComponent) {
			return parent.stateNode as Container;
		}
		if (parent.tag === HostRoot) {
			return (parent.stateNode as FiberRootNode).container;
		}
		parent = parent.return;
	}
	if (__DEV__) {
		console.warn('No host parent found for fiber:', fiber);
	}
	return null; // 没有找到 HostParent，返回 null
}

function appendPlacementNodeIntoContainer(parent: Container, child: FiberNode) {
	if (__DEV__) {
		console.log('Appending child to parent:', { parent, child });
	}
	if (child.tag === HostComponent || child.tag === HostText) {
		appendChildToContainer(parent, child.stateNode);
		return;
	}
	const childFiber = child.child;
	if (childFiber !== null) {
		appendPlacementNodeIntoContainer(parent, childFiber);
		let siblingFiber = childFiber.sibling;
		while (siblingFiber !== null) {
			appendPlacementNodeIntoContainer(parent, siblingFiber);
			siblingFiber = siblingFiber.sibling;
		}
	}
}
