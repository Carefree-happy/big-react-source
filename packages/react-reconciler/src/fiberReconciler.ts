/** 导入容器类型，用于定义宿主环境容器 */
import { Container } from 'hostConfig';

/** 导入 Fiber 节点和根节点类，用于构建 Fiber 树 */
import { FiberNode, FiberRootNode } from './fiber';

/** 导入工作标签，用于标识节点类型 */
import { HostRoot } from './workTags';

/** 导入更新队列相关函数，用于管理状态更新 */
import {
	createUpdate,
	createUpdateQueue,
	enqueueUpdate,
	UpdateQueue
} from './updateQueue';

/** 导入 React 元素类型，用于类型定义 */
import { ReactElementType } from 'shared/ReactType';
import { scheduleUpdateOnFiber } from './workLoop';

/**
 * 创建容器 - 初始化 Fiber 树的根节点
 * 这个函数是 React 应用启动的入口点，创建了整个 Fiber 树的根部结构
 * @param container 宿主环境的容器（如 DOM 元素）
 * @returns 返回 FiberRootNode 实例，作为应用的根节点
 */
export function createContainer(container: Container) {
	// 创建宿主根 Fiber 节点，tag 为 HostRoot，表示这是整个应用的根
	const hostRootFiber = new FiberNode(HostRoot, {}, null);

	// 创建 Fiber 根节点，将容器和宿主根 Fiber 关联起来
	const root = new FiberRootNode(container, hostRootFiber);

	// 为宿主根 Fiber 初始化更新队列，用于处理后续的状态更新
	hostRootFiber.updateQueue = createUpdateQueue();

	return root;
}

/**
 * 更新容器 - 触发应用的重新渲染
 * 当有新的 React 元素需要渲染时，通过这个函数将更新加入队列
 * React 会异步处理这个更新，最终导致组件的重新渲染
 * @param element 要渲染的 React 元素，可以是 JSX 或 null
 * @param root Fiber 根节点
 * @returns 返回传入的元素（用于链式调用）
 */
export function updateContainer(
	element: ReactElementType | null,
	root: FiberRootNode
) {
	// 获取当前 Fiber 树的根节点
	const hostRootFiber = root.current;

	// 创建一个更新对象，包含要渲染的新元素
	const update = createUpdate<ReactElementType | null>(element);

	// 将更新加入到根 Fiber 的更新队列中
	// 类型断言用于处理泛型类型兼容性问题
	enqueueUpdate(
		hostRootFiber.updateQueue as UpdateQueue<ReactElementType | null>,
		update
	) as unknown as UpdateQueue<ReactElementType | null>;

	scheduleUpdateOnFiber(hostRootFiber); // 计划在根 Fiber 上执行更新，触发工作循环

	return element;
}
