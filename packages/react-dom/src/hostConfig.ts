import { FiberNode } from 'react-reconciler/src/fiber';
import { HostComponent, HostText } from 'react-reconciler/src/workTags';

export type Container = Element;
export type Instance = Element;
export type TextInstance = Text;

export const createInstance = (type: string, props: { [key: string]: string }) => {
	const element = document.createElement(type);
	// 设置属性

	for (const prop in props) {
		// 跳过 children
		if (prop === 'children') continue;

		const value = props[prop];

		// className → class
		if (prop === 'className') {
			if (typeof value === 'string') {
				element.setAttribute('class', value);
			}
		}
		// 处理 style 对象
		else if (prop === 'style' && typeof value === 'object' && value !== null) {
			const styleObj = value as Record<string, string | number>;
			for (const styleName in styleObj) {
				(element.style as unknown as Record<string, unknown>)[styleName] = styleObj[styleName];
			}
		}
		// 处理事件 onClick onMouseEnter...
		else if (prop.startsWith('on') && typeof value === 'function') {
			const eventName = prop.toLowerCase() as keyof HTMLElementEventMap;
			element.addEventListener(eventName.slice(2), value as EventListener);
		}
		// 普通属性
		else if (typeof value === 'string') {
			element.setAttribute(prop, value);
		}
	}
	return element; // 返回创建的实例
};

export const appendInitialChild = (parent: Instance | Container, child: Instance | TextInstance) => {
	parent.appendChild(child); // 将子节点添加到父节点中
};

export const createTextInstance = (text: string) => {
	return document.createTextNode(text); // 创建文本节点并返回
};

export const appendChildToContainer = appendInitialChild; // 将子节点添加到容器中，复用appendInitialChild函数

export const commitUpdate = (fiber: FiberNode) => {
	switch (fiber.tag) {
		case HostComponent:
			break;
		case HostText:
			const text = fiber.memoizedProps.content;
			return commitTextUpdate(fiber.stateNode, text);
		default:
			if (__DEV__) {
				console.warn('未实现的Update类型:', fiber.tag);
			}
			break;
	}
};

export const commitTextUpdate = (textInstance: TextInstance, newText: string) => {
	textInstance.textContent = newText;
};

export const removeChild = (child: Instance | TextInstance, parent: Instance | Container) => {
	parent.removeChild(child);
};

export const commitDeletion = (fiber: FiberNode) => {
	switch (fiber.tag) {
		case HostComponent:
			break;
		case HostText:
			break;
		default:
			if (__DEV__) {
				console.warn('未实现的Deletion类型:', fiber.tag);
			}
			break;
	}
};
