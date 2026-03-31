import { beginWork } from './beginWork';
import { completeWork } from './completeWork';
import { FiberNode } from './fiber';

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

/**
 * 渲染根节点
 * 从根Fiber开始执行完整的工作循环，处理整个组件树的更新
 * @param rootFiber 根Fiber节点，通常是HostRoot类型的Fiber
 */
function renderRoot(rootFiber: FiberNode) {
	prepareFreshStack(rootFiber);

	do {
		try {
			workLoop();
			break; // 工作循环完成，退出循环
		} catch (error) {
			// 捕获工作循环中的错误，重置状态并重试
			console.error('Error during work loop:', error);
			workInProgress = null; // 重置工作状态
		}
	} while (true);
}

function prepareFreshStack(rootFiber: FiberNode) {
	// 准备新的工作栈，重置相关状态
	workInProgress = rootFiber;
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
	const next = beginWork(null, fiber);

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
	let currentFiber: FiberNode | null = fiber;

	do {
		// 完成当前Fiber的工作
		completeWork(null, currentFiber);

		// 如果有兄弟节点，继续处理兄弟节点
		if (currentFiber.sibling !== null) {
			workInProgress = currentFiber.sibling;
			return;
		}

		// 没有兄弟节点，向上回退到父节点
		currentFiber = currentFiber.return;
		workInProgress = currentFiber;
	} while (currentFiber !== null);
}

export { renderRoot };
