import currentDispatcher from 'shared/internal';
import { FiberNode } from './fiber';
import { Dispatch, Dispatcher } from 'react/src/currentDispatcher';
import { createUpdate, createUpdateQueue, enqueueUpdate, UpdateQueue } from './updateQueue';
import { Action } from 'shared/UpdateType';
import { scheduleUpdateOnFiber } from './workLoop';

// dan: 当前正在渲染的fiber
let currentlyRenderingFiber: FiberNode | null = null;
let workingInProgressHook: Hook | null = null;

interface Hook {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	memorizedState: any;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	updateQuque: any;
	next: Hook | null;
}

export function renderWithHooks(workingInProgress: FiberNode) {
	currentlyRenderingFiber = workingInProgress;
	workingInProgress.memorizedState = null;

	const current = workingInProgress.alternate;

	if (current !== null) {
		// TODO
	} else {
		currentDispatcher.current = HooksDispatcherOnMount;
	}

	// 实现hooks的渲染逻辑
	const Component = workingInProgress.type;
	const props = workingInProgress.props;
	const children = Component(props);

	currentlyRenderingFiber = null;
	return children;
}

const HooksDispatcherOnMount: Dispatcher = {
	useState: mountState
};

function mountState<State>(initialState: (() => State) | State): [State, Dispatch<State>] {
	const hook = mountWorkInProgressHook();
	let memorizedState: State;

	if (initialState instanceof Function) {
		memorizedState = initialState();
	} else {
		memorizedState = initialState;
	}

	const queue = createUpdateQueue<State>();
	hook.updateQuque = queue;

	if (currentlyRenderingFiber === null) {
		throw new Error('hook只能在函数组件中调用');
	}

	// @ts-ignore
	const dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
	queue.dispatch = dispatch;

	return [memorizedState, dispatch];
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
		memorizedState: null,
		updateQuque: null,
		next: null
	};
	// mount时候，第一个hook，next指向null
	if (workingInProgressHook === null) {
		if (currentlyRenderingFiber === null) {
			throw new Error('hook只能在函数组件中调用');
		} else {
			workingInProgressHook = hook;
			//  mount时候，第一个hook，next指向null
			currentlyRenderingFiber.memorizedState = workingInProgressHook;
		}
	} else {
		// mount后续hook，next指向最新的hook，形成链表，workingInProgressHook指向最新的hook
		workingInProgressHook.next = hook;
		workingInProgressHook = hook;
	}

	return hook;
}
