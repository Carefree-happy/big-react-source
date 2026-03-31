/**
 * React 组件和元素的工作标签定义
 * 这些常量用于标识不同类型的 React 组件和元素，在协调器（reconciler）中用于优化渲染和更新逻辑
 */

/**
 * 工作标签类型联合
 * 表示所有可能的 React 组件和元素类型，用于类型检查和编译时优化
 */
export type WorkTag =
	| typeof FunctionComponent
	| typeof ClassComponent
	| typeof IndeterminateComponent
	| typeof HostRoot
	| typeof HostPortal
	| typeof HostComponent
	| typeof HostText
	| typeof Fragment
	| typeof Mode
	| typeof ContextConsumer
	| typeof ContextProvider
	| typeof ForwardRef
	| typeof Profiler
	| typeof SuspenseComponent
	| typeof MemoComponent
	| typeof SimpleMemoComponent;

// 函数组件 - 使用函数声明或箭头函数创建的组件
export const FunctionComponent = 0;

// 类组件 - 继承自 React.Component 的类组件
export const ClassComponent = 1;

// 不确定组件 - 尚未确定类型的组件（通常是首次渲染时的中间状态）
export const IndeterminateComponent = 2;

// 宿主根节点 - React 应用的根容器节点
export const HostRoot = 3;

// 宿主传送门 - React Portal 的容器节点
export const HostPortal = 4;

// 宿主组件 - 原生 DOM 元素（如 div, span 等）
export const HostComponent = 5;

// 宿主文本 - 纯文本节点
export const HostText = 6;

// 片段 - React.Fragment 组件
export const Fragment = 7;

// 模式 - 用于标识严格模式等特殊渲染模式
export const Mode = 8;

// 上下文消费者 - Context.Consumer 组件
export const ContextConsumer = 9;

// 上下文提供者 - Context.Provider 组件
export const ContextProvider = 10;

// 前向引用 - React.forwardRef 创建的组件
export const ForwardRef = 11;

// 性能分析器 - React.Profiler 组件
export const Profiler = 12;

// 悬念组件 - React.Suspense 组件
export const SuspenseComponent = 13;

// 记忆组件 - React.memo 创建的组件
export const MemoComponent = 14;

// 简单记忆组件 - 经过优化的 React.memo 组件
export const SimpleMemoComponent = 15;
