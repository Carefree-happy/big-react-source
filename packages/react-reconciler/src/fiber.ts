import { Container } from 'hostConfig';
import { NoFlags } from './fiberFlags';
import {
	FunctionComponent,
	HostComponent,
	IndeterminateComponent,
	WorkTag
} from './workTags';
import { ReactElementType } from 'shared/ReactType';
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Fiber 节点类
 * Fiber 是 React 协调器的核心数据结构，表示组件实例或 DOM 元素
 * 每个 Fiber 节点都包含组件的类型、状态、生命周期等信息
 */
export class FiberNode {
	/**
	 * 工作标签 - 标识节点的类型（如函数组件、类组件、DOM 元素等）
	 */
	tag: WorkTag;

	/**
	 * 节点的 key 属性 - 用于优化列表渲染时的元素识别
	 */
	key: string | null;

	/**
	 * 节点的 ref 属性 - 存储对DOM节点或组件实例的引用
	 */
	ref: any;

	/**
	 * 节点的状态 - 存储组件的状态数据（如 useState 的值）
	 */
	stateNode: any;

	/**
	 * 节点的类型 - 对于组件是函数或类，对于 DOM 元素是标签名
	 */
	type: any;

	/**
	 * 指向父节点的指针
	 */
	return: FiberNode | null;

	/**
	 * 指向第一个子节点的指针
	 */
	child: FiberNode | null;

	/**
	 * 指向下一个兄弟节点的指针
	 */
	sibling: FiberNode | null;

	/**
	 * 节点的属性和子元素
	 */
	props: any;

	/**
	 * 节点的内部状态（如 hooks 数据、context 值等）
	 */
	memorizedState: any;

	/**
	 * 节点的 props 缓存 - 用于优化更新检测
	 */
	memoizedProps: any;

	/**
	 * 节点的更新队列 - 存储待处理的更新
	 */
	updateQueue: any;

	/**
	 * 节点的副作用标记 - 标识需要执行的副作用（如 DOM 更新、生命周期等）
	 */
	flags: number;

	/**
	 * 子树的副作用标记 - 用于优化子树更新
	 */
	subtreeFlags: number;

	/**
	 * 节点的备用 Fiber - 用于双缓冲机制，支持中断和恢复
	 */
	alternate: FiberNode | null;

	/**
	 * 节点的索引 - 用于列表渲染优化
	 */
	index: number;

	/**
	 * 节点的删除时间 - 用于延迟删除优化
	 */
	deletions: FiberNode[] | null;

	/**
	 * 节点的优先级 - 影响更新处理的紧急程度
	 */
	lanes: number;

	/**
	 * 子节点的优先级 - 用于子树优先级计算
	 */
	childLanes: number;

	/**
	 * 构造函数 - 初始化 Fiber 节点
	 * @param tag 工作标签
	 * @param pendingProps 待处理的属性
	 * @param key 节点的 key
	 */
	constructor(tag: WorkTag, pendingProps: any, key: string | null) {
		// ===== 基本标识信息 =====
		// 用于识别和分类 Fiber 节点的核心属性
		this.tag = tag; // 节点类型标识（如函数组件、类组件等）
		this.key = key; // React key，用于列表渲染优化
		this.ref = null; // ref引用，指向DOM节点或组件实例
		this.type = null; // 组件类型或元素类型（函数、类或DOM标签）
		this.stateNode = null; // 对应的实际节点（DOM节点或组件实例）

		// ===== Fiber 树结构 =====
		// 构成 Fiber 树的双向链表结构
		this.return = null; // 父节点指针
		this.child = null; // 第一个子节点指针
		this.sibling = null; // 下一个兄弟节点指针

		// ===== 状态和属性 =====
		// 组件的状态数据和属性
		this.props = pendingProps; // 当前属性（从构造函数参数pendingProps初始化）
		this.memorizedState = null; // 缓存的状态（hooks数据等）
		this.memoizedProps = null; // 缓存的属性（用于优化更新检测）

		// ===== 更新和副作用 =====
		// 处理组件更新和副作用的机制
		this.updateQueue = null; // 更新队列
		this.flags = NoFlags; // 副作用标记
		this.subtreeFlags = NoFlags; // 子树副作用标记

		// ===== 双缓冲机制 =====
		// 支持中断和恢复的 alternate Fiber
		this.alternate = null; // 备用 Fiber 节点

		// ===== 优化字段 =====
		// 用于性能优化的辅助字段
		this.index = 0; // 节点索引（列表渲染优化）
		this.deletions = null; // 待删除的子节点列表

		// ===== 优先级调度 =====
		// React 并发模式的优先级系统
		this.lanes = 0; // 当前节点的优先级
		this.childLanes = 0; // 子树中所有节点的优先级
	}
}

/**
 * Fiber 根节点类
 * FiberRootNode 是整个 Fiber 树的根节点，管理应用的容器和当前 Fiber 树
 */
export class FiberRootNode {
	/**
	 * 应用的容器 - 通常是 DOM 元素或容器对象
	 */
	container: Container;

	/**
	 * 当前的 Fiber 树根节点 - 指向当前渲染的 Fiber 树
	 */
	current: FiberNode;

	/**
	 * 已完成的工作 Fiber 树 - 在协调阶段完成后，指向新的 Fiber 树
	 */
	finishedWork: FiberNode | null;

	/**
	 * 构造函数 - 初始化 Fiber 根节点
	 * @param container 应用的容器
	 * @param hostRootFiber 宿主根 Fiber 节点
	 */
	constructor(container: Container, hostRootFiber: FiberNode) {
		this.container = container;
		this.current = hostRootFiber;
		hostRootFiber.stateNode = this;
		this.finishedWork = null;
	}
}

/**
 * =============================================================================
 * 🌐 FIBER NODE 工作机制详解 - 结合实际网页div元素分析
 * =============================================================================
 *
 * 让我们用一个具体的React组件来理解每个FiberNode变量的实际意义：
 *
 * ```jsx
 * // 我们的React组件
 * function MyApp() {
 *   const [count, setCount] = useState(0);
 *
 *   return (
 *     <div id="app" className="container">
 *       <h1>Hello React</h1>
 *       <button onClick={() => setCount(count + 1)}>
 *         Count: {count}
 *       </button>
 *     </div>
 *   );
 * }
 *
 * // 渲染到页面
 * ReactDOM.render(<MyApp />, document.getElementById('root'));
 * ```
 *
 * 当React处理这个组件时，会创建多个FiberNode。以下是每个变量的实际意义：
 */

/**
 * 🏷️ 基本标识属性 - 节点的"身份证"
 *
 * tag: WorkTag
 * - 对于 <div> 元素：HostComponent (5)
 * - 对于 MyApp 组件：FunctionComponent (0)
 * - 对于 <h1> 元素：HostComponent (5)
 * - 对于 <button> 元素：HostComponent (5)
 *
 * key: string | null
 * - 如果是列表渲染：<div key="unique-id"> 则为 "unique-id"
 * - 如果不是列表：null
 *
 * ref: any
 * - 如果组件有 ref：<div ref={myRef}> 则 myRef.current 指向真实DOM
 * - 没有ref时：null
 *
 * type: any
 * - 对于 <div>：'div' (字符串)
 * - 对于 <MyApp>：MyApp函数本身
 * - 对于 <h1>：'h1' (字符串)
 *
 * stateNode: any
 * - 对于 <div id="app">：指向真实的div DOM元素
 * - 对于函数组件：通常是null
 * - 对于类组件：指向组件实例
 */

/**
 * 🏗️ 树结构指针 - 网页的"家族树"
 *
 * 网页结构：
 * <div id="app">          <- 根容器Fiber (HostRoot)
 *   <h1>Hello React</h1>  <- child (第一个子元素)
 *   <button>...</button>  <- sibling (兄弟元素)
 * </div>
 *
 * return: FiberNode | null    // 父节点（谁包含了我）
 * child: FiberNode | null     // 第一个子元素（<h1>）
 * sibling: FiberNode | null   // 下一个兄弟元素（<button>）
 */

/**
 * 📦 属性和状态 - 组件的"背包"
 *
 * props: any
 * - 对于 <div id="app" className="container">
 * - props = {
 *     id: "app",
 *     className: "container",
 *     children: [<h1>, <button>]  // 子元素数组
 *   }
 *
 * memorizedState: any
 * - 对于MyApp组件：存储useState的count值
 * - { count: 0 } 或 { count: 1 }
 *
 * memoizedProps: any
 * - 上次渲染时的props副本，用于比较是否需要更新
 */

/**
 * 🔄 更新机制 - 处理变化的"任务队列"
 *
 * updateQueue: any
 * - 当点击按钮时，setCount(1)会创建一个更新对象
 * - updateQueue = [{ action: 1, next: null }] // 设置count为1
 *
 * flags: number
 * - 需要更新DOM：Placement(新增) | Update(更新) | Deletion(删除)
 * - flags = 0b0001 (需要插入DOM) 或 0b0010 (需要更新)
 *
 * subtreeFlags: number
 * - 如果<h1>需要更新，那么父<div>的subtreeFlags也会标记
 */

/**
 * 🔀 双缓冲机制 - React的"双路线"策略
 *
 * alternate: FiberNode | null
 * - 当前屏幕显示的Fiber叫"current"，正在构建的叫"workInProgress"
 * - alternate指向另一个版本，支持可中断更新
 * - 就像登山时的A路线和B路线，可以随时切换
 */

/**
 * ⚡ 性能优化 - 让更新更高效
 *
 * index: number
 * - 在列表渲染中：<li key="0">第0项</li> 则 index = 0
 *
 * deletions: FiberNode[] | null
 * - 当删除元素时，先标记在这里，稍后批量删除
 */

/**
 * 🎯 优先级调度 - 任务的"紧急程度"
 *
 * lanes: number
 * - 用户点击：SyncLane (最高优先级，立即执行)
 * - 数据获取：DefaultLane (正常优先级)
 * - 离屏渲染：IdleLane (最低优先级，可以被打断)
 *
 * childLanes: number
 * - 子元素中最高优先级的任务
 */

/**
 * 🎬 完整工作流程 - 从网页加载到按钮点击
 *
 * 阶段1: 初始渲染 (网页刚加载)
 * =========================================
 * 1. ReactDOM.render(<MyApp />, root) 被调用
 * 2. 创建根Fiber节点 (HostRoot)
 *    - tag: HostRoot
 *    - stateNode: 真实的root DOM元素
 *    - child: 指向MyApp组件的Fiber
 *
 * 3. 创建MyApp组件Fiber
 *    - tag: FunctionComponent
 *    - type: MyApp函数
 *    - memorizedState: { count: 0 } (useState初始化)
 *    - child: 指向<div>的Fiber
 *
 * 4. 创建<div>元素Fiber
 *    - tag: HostComponent
 *    - type: 'div'
 *    - props: { id: "app", className: "container", children: [...] }
 *    - child: 指向<h1>的Fiber
 *
 * 5. 创建<h1>和<button>的Fiber节点
 * 6. 执行副作用：将Fiber树转换为真实DOM
 *
 * 阶段2: 用户点击按钮 (+1操作)
 * =========================================
 * 1. 触发onClick事件：() => setCount(count + 1)
 * 2. setCount(1)创建更新对象，加入updateQueue
 * 3. 调度器设置高优先级lanes (SyncLane)
 * 4. 开始协调阶段：
 *    - 创建workInProgress Fiber树 (从alternate复制)
 *    - 比较新旧props，计算差异
 *    - 更新memorizedState: { count: 1 }
 *    - 重新执行MyApp函数，生成新的JSX
 *
 * 5. 标记副作用：
 *    - button的flags: Update (文本内容改变)
 *    - div的subtreeFlags: Update (子元素需要更新)
 *
 * 6. 提交阶段：
 *    - workInProgress树成为新的current树
 *    - 执行DOM更新：button.innerText = "Count: 1"
 *    - 清理alternate指针
 *
 * 阶段3: 性能优化特点
 * =========================================
 * - 可中断：如果有更高优先级任务，可以暂停当前更新
 * - 可恢复：暂停后从上次位置继续，不会重新计算
 * - 批量更新：多个setState会合并成一次DOM更新
 * - 最小化DOM操作：只更新真正变化的部分
 *
 * 这就是FiberNode如何管理你的网页div的整个生命周期！🌟
 */
export function createFiberFromElement(element: ReactElementType): FiberNode {
	const { type, key, props } = element;
	let fiberTag: WorkTag;

	if (typeof type === 'function') {
		fiberTag = FunctionComponent;
	} else if (typeof type === 'string') {
		fiberTag = HostComponent;
	} else {
		if (__DEV__) {
			console.warn('createFiberFromElement Unknown element type:', type);
		}
		fiberTag = IndeterminateComponent; // 其他类型暂不处理
	}

	const fiber = new FiberNode(fiberTag, props, key);
	fiber.type = type;
	return fiber;
}
