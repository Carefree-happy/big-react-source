import { beginWork } from './beginWork';
import { commitMutationEffects } from './commitWork';
import { completeWork } from './completeWork';
import { FiberNode, FiberRootNode } from './fiber';
import { MutationMask, NoFlags } from './fiberFlags';
import { createWorkInProgress } from './updateQueue';
import { HostRoot } from './workTags';

/**
 * React 协调器工作循环
 * 负责调度和执行Fiber树的工作，是React更新机制的核心
 * 采用深度优先遍历的方式处理Fiber节点，支持可中断的异步更新
 */

/**
 * 当前正在工作中的Fiber节点
 * 在工作循环中，始终指向下一个需要处理的Fiber节点
 */
let workInProgress: FiberNode | null = null;

function prepareFreshStack(rootFiber: FiberRootNode): void {
	// TODO 调度功能：目前是同步执行，后续可以集成调度器实现异步更新
	workInProgress = createWorkInProgress(rootFiber.current, {});

	// 这里的 rootFiber.current 是宿主根 Fiber，pendingProps 是初始的 props
	// 通过 createWorkInProgress 创建一个新的 Fiber 节点，作为工作中的 Fiber
}

/**
 * 渲染根节点
 * 从根Fiber开始执行完整的工作循环，处理整个组件树的更新
 * @param rootFiber 根Fiber节点，通常是HostRoot类型的Fiber
 */
function renderRoot(rootFiber: FiberRootNode) {
	prepareFreshStack(rootFiber);

	do {
		try {
			workLoop();
			break; // 工作循环完成，退出循环
		} catch (error) {
			// 捕获工作循环中的错误，重置状态并重试
			if (__DEV__) {
				console.error('Error occurred during work loop:', error);
			}
			workInProgress = null; // 重置工作状态
		}
	} while (true);

	const finishedWork = rootFiber.current.alternate; // 获取完成更新的Fiber树
	rootFiber.finishedWork = finishedWork; // 将完成的Fiber树保存到rootFiber

	// 根据 wip fiberNode树以及树中的 flags 标记，进行 DOM 更新等副作用处理
	commitRoot(rootFiber);
}

function commitRoot(rootFiber: FiberRootNode) {
	// TODO 提交阶段：根据 finishedWork 中的 flags 进行 DOM 更新等副作用处理
	// 这里暂时不实现具体的提交逻辑，后续会根据 flags 进行 DOM 操作
	const finishedWork = rootFiber.finishedWork;
	if (finishedWork === null) {
		return; // 没有完成的工作，直接返回
	}

	if (__DEV__) {
		console.log('Committing root with finished work:', finishedWork);
	}

	rootFiber.finishedWork = null; // 清除 finishedWork 引用，准备下一次更新

	// 判断三个子阶段，beforeMutation阶段，mutation阶段，layout阶段，需要执行的操作
	const subtreeHasFlags = (finishedWork.subtreeFlags & MutationMask) !== NoFlags;

	const rootHasFlags = (finishedWork.flags & MutationMask) !== NoFlags;

	if (subtreeHasFlags || rootHasFlags) {
		// TODO 这里需要执行 DOM 更新等副作用处理
		// 具体的处理逻辑会根据 flags 的类型进行不同的操作
		commitMutationEffects(finishedWork);
		rootFiber.current = finishedWork;
	} else {
		rootFiber.current = finishedWork;
	}
}

export function scheduleUpdateOnFiber(fiber: FiberNode) {
	const root = markUpdateLaneFromFiberToRoot(fiber); // 标记更新优先级，从当前Fiber到根节点
	renderRoot(root);
}

/**
 * 从当前 Fiber 节点向上遍历到根节点
 * 标记更新的优先级，并返回根节点的状态（FiberRootNode）
 *
 * 工作原理：
 * 1. 不断向上遍历 Fiber 树，通过 node.return 找到父节点
 * 2. 当 parent === null 时，说明到达了根节点（root.return 应该为 null）
 * 3. 验证根节点的 tag 确实是 HostRoot，然后返回其 stateNode（FiberRootNode）
 *
 * 返回 null 的场景（异常情况）：
 * - 如果遍历结束后，node.tag 不是 HostRoot，说明 Fiber 树结构异常或未正确初始化
 * - 防御性编程：确保即使 Fiber 树出错，也不会导致程序崩溃
 *
 * @param fiber 当前 Fiber 节点
 * @returns 返回 FiberRootNode（保存在根 Fiber 的 stateNode 中），或 null 如果树结构异常
 */
function markUpdateLaneFromFiberToRoot(fiber: FiberNode) {
	let node = fiber;
	let parent = node.return;

	// 向上遍历 Fiber 树直到到达根节点（node.return === null）
	while (parent !== null) {
		node = parent;
		parent = node.return;
	}

	// 此时 node 应该是根节点，其 tag 应该是 HostRoot
	// HostRoot 的 stateNode 指向 FiberRootNode 实例
	if (node.tag === HostRoot) {
		return node.stateNode;
	}
	// 异常情况：树结构出错，根节点不是 HostRoot
	// 这在正常的 React 应用中不应该发生
	console.warn('Warning: Reached node is not HostRoot, Fiber tree may be corrupted');
	return null;
}

function workLoop() {
	// 工作循环的核心逻辑，持续处理工作单元直到完成
	while (workInProgress !== null) {
		performUnitOfWork(workInProgress);
	}
}

/**
 * 执行工作单元
 * 处理单个Fiber节点的工作，这是工作循环的核心函数
 * 采用"向下遍历-向上完成"的深度优先策略
 * @param fiber 当前需要处理的工作单元
 */
function performUnitOfWork(fiber: FiberNode) {
	// ===== 阶段1: 开始工作 (beginWork) =====
	// beginWork的两个参数：
	// 第一个参数current: 当前已渲染的Fiber节点（这里为null表示初始渲染或简化实现）
	// 第二个参数workInProgress: 正在构建的Fiber节点
	//
	// 为什么第一个参数是null？
	// 1. 初始渲染：第一次渲染时没有已存在的current Fiber
	// 2. 简化实现：当前版本没有维护双缓冲的current Fiber
	// 3. mount阶段：组件首次挂载时，current为null
	const next = beginWork(fiber);

	if (next !== null) {
		// 如果有子节点，继续向下遍建树
		workInProgress = next;
	} else {
		// 没有子节点，完成当前Fiber的工作
		completeUnitOfWork(fiber);
	}
}

/**
 * 完成工作单元
 * 当一个Fiber节点及其所有子节点都处理完成后，执行完成逻辑
 * 会向上回溯到父节点，并处理兄弟节点
 * @param fiber 完成工作的起始Fiber节点
 */
function completeUnitOfWork(fiber: FiberNode) {
	let node = fiber;

	while (true) {
		completeWork(node);

		const sibling = node.sibling;
		if (sibling !== null) {
			workInProgress = sibling;
			return;
		}

		if (node.return === null) {
			workInProgress = null;
			return;
		}
		node = node.return;
	}
}

export { renderRoot };

/** 4. 状态更新机制
 * 首先实现createContainer,也就是创建整个应用的根节点FiberRootNode,并将FiberRootNode与HostRootNode连接起来,
 * updateContainer会创建Update,并将Update enqueue队列之中，这样就把首屏的渲染跟触发的状态更新机制连接起来
 * 触发的状态更新是保存在Fiber节点上的UpdateQueue中，UpdateQueue是一个链表结构，有好几种处理方式如：
 * 更新Update的结构createUpdate,保存Update的结构enqueueUpdate,插入队列processUpdateQueue等，
 * 最终会调用scheduleUpdateOnFiber函数
 *
 * 接着updateContainer调用createUpdate，enqueueUpdate，实现Update和UpdateQueue的创建和入队，最后调用scheduleUpdateOnFiber函数开始调度，
 * scheduleUpdateOnFiber函数会调用markUpdateLaneFromFiberToRoot函数，
 * 向上遍历一直遍历到FiberRootNode节点，
 * renderRoot函数会调用prepareFreshStack函数初始化，
 * 根据FiberRootNode.current，生成HostRootFiber对应的workInProgress的HostRootFiber节点
 *
 * 之后调用workLoop函数，workLoop其实是个递归的流程，
 * 向下递的阶段是beginWork，向上归的阶段是completeUnitOfWork中的completeWork，
 */
