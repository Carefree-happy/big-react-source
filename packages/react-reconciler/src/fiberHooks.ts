import currentDispatcher from 'shared/internal';
import { FiberNode } from './fiber';
import { Dispatch, Dispatcher } from 'react/src/currentDispatcher';
import { createUpdate, createUpdateQueue, enqueueUpdate, processUpdateQueue, UpdateQueue } from './updateQueue';
import { Action } from 'shared/UpdateType';
import { scheduleUpdateOnFiber } from './workLoop';

// dan: 当前正在渲染的fiber
let currentlyRenderingFiber: FiberNode | null = null;
let workingInProgressHook: Hook | null = null;
let currentHook: Hook | null = null;

interface Hook {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	memoizedState: any;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	updateQueue: any;
	next: Hook | null;
}

export function renderWithHooks(workingInProgress: FiberNode) {
	currentlyRenderingFiber = workingInProgress;
	workingInProgress.memoizedState = null;

	const current = workingInProgress.alternate;

	if (current !== null) {
		// 更新状态
		console.log('更新状态');
		currentDispatcher.current = HooksDispatcherOnUpdate;
	} else {
		console.log('挂载状态');
		currentDispatcher.current = HooksDispatcherOnMount;
	}

	// 实现hooks的渲染逻辑
	const Component = workingInProgress.type;
	const props = workingInProgress.props;
	const children = Component(props);

	// 重置操作
	currentlyRenderingFiber = null;
	workingInProgressHook = null;
	currentHook = null;
	return children;
}

const HooksDispatcherOnMount: Dispatcher = {
	useState: mountState
};

const HooksDispatcherOnUpdate: Dispatcher = {
	useState: updateState
};

function mountState<State>(initialState: (() => State) | State): [State, Dispatch<State>] {
	const hook = mountWorkInProgressHook();
	let memoizedState: State;

	if (initialState instanceof Function) {
		memoizedState = initialState();
	} else {
		memoizedState = initialState;
	}

	const queue = createUpdateQueue<State>();
	hook.updateQueue = queue;
	hook.memoizedState = memoizedState;

	if (currentlyRenderingFiber === null) {
		throw new Error('hook只能在函数组件中调用');
	}

	// @ts-ignore
	const dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
	queue.dispatch = dispatch;

	return [memoizedState, dispatch];
}

function updateState<State>(): [State, Dispatch<State>] {
	const hook = updateWorkInProgressHook();

	// 计算state最新的状态
	const queue = hook.updateQueue as UpdateQueue<State>;
	const pending = queue.shared.pending;

	if (pending !== null) {
		// 有更新，需要处理
		const { memoizedState } = processUpdateQueue(hook.memoizedState, pending);
		hook.memoizedState = memoizedState;
	}

	return [hook.memoizedState, queue.dispatch as Dispatch<State>];
}

// 实现dispatch函数，并接入现有更新流程内
function dispatchSetState<State>(fiber: FiberNode, updateQueue: UpdateQueue<State>, action: Action<State>) {
	const update = createUpdate(action);
	enqueueUpdate(updateQueue, update);
	scheduleUpdateOnFiber(fiber);
}

function mountWorkInProgressHook(): Hook {
	// 找到当前useState对应的hook数据
	const hook: Hook = {
		memoizedState: null,
		updateQueue: null,
		next: null
	};
	// mount时候，第一个hook，next指向null
	if (workingInProgressHook === null) {
		if (currentlyRenderingFiber === null) {
			throw new Error('hook只能在函数组件中调用');
		} else {
			workingInProgressHook = hook;
			//  mount时候，第一个hook，next指向null
			currentlyRenderingFiber.memoizedState = workingInProgressHook;
		}
	} else {
		// mount后续hook，next指向最新的hook，形成链表，workingInProgressHook指向最新的hook
		workingInProgressHook.next = hook;
		workingInProgressHook = hook;
	}

	return workingInProgressHook;
}

function updateWorkInProgressHook(): Hook {
	let nextCurrentHook: Hook | null = null;

	if (currentHook === null) {
		// 当前 FC update 的第一个 hook
		const current = currentlyRenderingFiber?.alternate;

		if (current !== null) {
			nextCurrentHook = current?.memoizedState;
		} else {
			nextCurrentHook = null;
		}
	} else {
		// 当前FC update的后续hook，next指向最新的hook
		nextCurrentHook = currentHook.next;
	}

	if (nextCurrentHook === null) {
		// mount/update u1 u2 u3
		// update.      u1 u2 u3 u4
		throw new Error(`组件${currentlyRenderingFiber?.type}的hooks数量比上一次渲染多`);
	}

	currentHook = nextCurrentHook as Hook;

	const newHook: Hook = {
		memoizedState: currentHook.memoizedState,
		updateQueue: currentHook.updateQueue,
		next: null
	};

	if (workingInProgressHook === null) {
		if (currentlyRenderingFiber === null) {
			throw new Error('hook只能在函数组件中调用');
		} else {
			workingInProgressHook = newHook;
			// mount时候，第一个hook，next指向null
			currentlyRenderingFiber.memoizedState = workingInProgressHook;
		}
	} else {
		// mount后续newHook，next指向最新的newHook，形成链表，workingInProgressHook指向最新的newHook
		workingInProgressHook.next = newHook;
		workingInProgressHook = newHook;
	}

	return workingInProgressHook;
}
