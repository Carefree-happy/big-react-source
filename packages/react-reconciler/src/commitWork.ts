import { Container, appendChildToContainer, commitUpdate, removeChild } from 'hostConfig';
import { FiberNode, FiberRootNode } from './fiber';
import { Deletion, MutationMask, NoFlags, Placement, Update } from './fiberFlags';
import { HostComponent, HostText, HostRoot, FunctionComponent } from './workTags';

export const commitMutationEffects = (finishedWork: FiberNode) => {
	commitMutationEffectsOnFiber(finishedWork);
};

function commitMutationEffectsOnFiber(finishedWork: FiberNode) {
	// const current = finishedWork.alternate; // update阶段的旧fiber
	const flags = finishedWork.flags;

	let child = finishedWork.child;
	if ((finishedWork.subtreeFlags & MutationMask) !== NoFlags && child !== null) {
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
		commitUpdate(finishedWork);
		finishedWork.flags &= ~Update;
	}

	if ((flags & Deletion) !== NoFlags) {
		// current 在这里用于找到要移除的真实 DOM 和触发 cleanup
		const deletions = finishedWork.deletions;
		if (deletions !== null) {
			deletions.forEach((deletion) => commitDeletion(deletion));
		}
		finishedWork.flags &= ~Deletion;
	}
}

const commitDeletion = (childToDelete: FiberNode) => {
	let rootHostNode: FiberNode | null = null;

	// 递归子树
	commitNestedComponent(childToDelete, (unMountFiber) => {
		switch (unMountFiber.tag) {
			case HostComponent:
				if (rootHostNode === null) {
					rootHostNode = unMountFiber;
				}
				// 解绑ref
				return;
			case HostText:
				if (rootHostNode === null) {
					rootHostNode = unMountFiber;
				}
				return;
			case FunctionComponent:
				// TODO useEffect unmount
				return;
			default:
				if (__DEV__) {
					console.warn('未实现的 unmount 类型:', unMountFiber.tag);
				}
		}
	});

	// rootHostNode 是要被移除的 DOM 节点对应的 Fiber
	if (rootHostNode !== null) {
		const hostParent = getHostParentContainer(rootHostNode);

		if (hostParent !== null) {
			removeChild((rootHostNode as FiberNode).stateNode, hostParent);
		}
	}

	childToDelete.return = null;
	childToDelete.child = null;
};

const commitNestedComponent = (root: FiberNode, onCommitUnmount: (fiber: FiberNode) => void) => {
	let node = root;
	while (true) {
		onCommitUnmount(node);

		if (node.child !== null) {
			node.child.return = node;
			node = node.child;
			continue;
		}
		if (node === root) {
			return;
		}
		while (node.sibling === null) {
			if (node.return === null || node.return === root) {
				return;
			}
			// 向上归
			node = node.return;
		}

		node.sibling.return = node.return;
		node = node.sibling;
	}
};

const commitPlacement = (fiber: FiberNode) => {
	if (__DEV__) {
		console.log('执行 placement for fiber:', fiber);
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
