import { Action } from 'shared/UpdateType';

export interface Update<State> {
	action: Action<State>;
	next: Update<State> | null;
}

export const createUpdate = <State>(action: Action<State>): Update<State> => {
	return {
		action,
		next: null
	};
};

export interface UpdateQueue<State> {
	shared: {
		pending: Update<State> | null;
	};
}

export const createUpdateQueue = <State>(): UpdateQueue<State> => {
	return {
		shared: {
			pending: null
		}
	};
};

export const enqueueUpdate = <State>(
	updateQueue: UpdateQueue<State>,
	update: Update<State>
) => {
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

export const processUpdateQueue = <State>(
	baseState: State,
	pendingUpdate: Update<State> | null
): State => {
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
			result.memorizedState = (action as (prevState: State) => State)(
				result.memorizedState
			);
		} else {
			// 否则直接使用 action 作为新的状态
			result.memorizedState = action;
		}
		currentUpdate = currentUpdate!.next;
	} while (currentUpdate !== result.baseUpdate);

	return result.memorizedState;
};
