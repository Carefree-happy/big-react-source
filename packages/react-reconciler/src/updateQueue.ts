/** 导入 Action 类型，用于定义更新动作 */
import { Action } from 'shared/UpdateType';
import { FiberNode } from './fiber';
import { Props } from 'shared/ReactType';
import { NoFlags } from './fiberFlags';
import { Dispatch } from 'react/src/currentDispatcher';

/** 更新对象的接口，表示一个状态更新 */
export interface Update<State> {
	action: Action<State>;
	next: Update<State> | null;
}

/**
 * 创建一个新的更新对象
 * @param action 更新动作，可以是状态值或更新函数
 * @returns 返回一个新的 Update 对象，包含动作和指向下一个更新的指针（初始为 null）
 */
export const createUpdate = <State>(action: Action<State>): Update<State> => {
	return {
		action,
		next: null
	};
};

/** 更新队列的接口，用于管理待处理的更新 */
export interface UpdateQueue<State> {
	shared: {
		pending: Update<State> | null;
	};
	dispatch: Dispatch<State> | null;
}

/**
 * 创建一个新的更新队列
 * @returns 返回一个新的 UpdateQueue 对象，初始 pending 为 null
 */
export const createUpdateQueue = <State>(): UpdateQueue<State> => {
	return {
		shared: {
			pending: null
		},
		dispatch: null
	};
};

/**
 * 将更新加入队列，形成环状链表
 * @param updateQueue 更新队列
 * @param update 要加入的更新对象
 */
export const enqueueUpdate = <State>(updateQueue: UpdateQueue<State>, update: Update<State>) => {
	const pending = updateQueue.shared.pending;
	if (pending === null) {
		// 这是第一个更新，形成环状链表
		update.next = update;
	} else {
		// 将新更新插入到环状链表中
		update.next = pending.next;
		pending.next = update;
	}
	// 更新队列的 pending 指向最新的更新
	updateQueue.shared.pending = update;
};

/**
 * 处理更新队列，计算新的状态
 * @param baseState 基础状态
 * @param pendingUpdate 待处理的更新
 * @returns 返回计算后的新状态
 */
export const processUpdateQueue = <State>(baseState: State, pendingUpdate: Update<State> | null): State => {
	if (pendingUpdate === null) {
		return baseState;
	}

	const result = {
		memorizedState: baseState,
		baseUpdate: pendingUpdate.next
	};
	let currentUpdate = result.baseUpdate;

	do {
		const action = currentUpdate!.action;
		if (typeof action === 'function') {
			// ✅ 完美！TS 自动识别，不用 as，不用类型
			result.memorizedState = (action as (prevState: State) => State)(result.memorizedState);
		} else {
			// 否则直接使用 action 作为新的状态
			result.memorizedState = action;
		}
		currentUpdate = currentUpdate!.next;
	} while (currentUpdate !== result.baseUpdate);

	return result.memorizedState;
};

export const createWorkInProgress = (current: FiberNode, pendingProps: Props): FiberNode => {
	// 创建一个新的 Fiber 节点，作为当前工作中的 Fiber
	let workInProgress = current.alternate;

	if (workInProgress === null) {
		// 如果没有备用 Fiber，创建一个新的 Fiber 节点，也就是mount阶段
		workInProgress = new FiberNode(current.tag, pendingProps, current.key);

		workInProgress.type = current.type;
		workInProgress.stateNode = current.stateNode;

		// 双向链接当前 Fiber 和备用 Fiber
		workInProgress.alternate = current;
		current.alternate = workInProgress;
	} else {
		// 如果已有备用 Fiber，重置其属性以准备新的工作，也就是update阶段
		workInProgress.props = pendingProps;
		workInProgress.flags = NoFlags;
	}

	workInProgress.type = current.type;
	workInProgress.updateQueue = current.updateQueue;
	workInProgress.child = current.child;
	workInProgress.memoizedProps = current.memoizedProps;
	workInProgress.memorizedState = current.memorizedState;

	return workInProgress;
};
