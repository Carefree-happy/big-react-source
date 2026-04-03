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

let nextEffect: FiberNode | null = null;

export const commitMutationEffects = (fiber: FiberNode) => {
	nextEffect = fiber;
	const child: FiberNode | null = nextEffect.child;
	if (
		(nextEffect.subtreeFlags & MutationMask) !== NoFlags &&
		child !== null
	) {
		// 向上便利 DFS
		up: while (nextEffect !== null) {
			commitMutationEffectsOnFiber(nextEffect);
			const sibling: FiberNode | null = nextEffect.sibling;

			if (sibling !== null) {
				nextEffect = sibling;
				break up;
			}

			nextEffect = nextEffect.return;
		}
	}
};

const commitMutationEffectsOnFiber = (fiber: FiberNode) => {
	const flags = fiber.flags;
	if ((flags & Placement) !== NoFlags) {
		commitPlacement(fiber);
		fiber.flags &= ~Placement; // 清除 Placement 标记，表示已经处理过了
	}
	if ((flags & Update) !== NoFlags) {
		// commitUpdate(fiber);
		fiber.flags &= ~Update; // 清除 Update 标记，表示已经处理过了
	}
	if ((flags & Deletion) !== NoFlags) {
		// commitDeletion(fiber);
		fiber.flags &= ~Deletion; // 清除 Deletion 标记，表示已经处理过了
	}
};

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
