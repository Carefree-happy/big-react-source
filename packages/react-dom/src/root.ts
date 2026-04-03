// ReactDOM.createRoot(root).render(<App />) 的实现

import {
	createContainer,
	updateContainer
} from 'react-reconciler/src/fiberReconciler';
import { ReactElementType } from 'shared/ReactType';

export function createRoot(container: Element) {
	// createRoot 使用闭包把 root 状态封装在外层函数作用域，render 内部可直接访问
	// 优点：root 不暴露，语义清晰，可重复调用同一容器渲染
	// 缺点：闭包微量内存开销，深度闭包复杂（这里只有一层，影响极小）
	// 替代：class Root { render(el){ updateContainer(el,this._root); } } 或显式对象
	const root = createContainer(container); // 创建 FiberRootNode 实例，关联到容器元素
	return {
		render(element: ReactElementType) {
			updateContainer(element, root); // 调用 FiberRootNode 的 render 方法，开始渲染流程
		}
	};
}
