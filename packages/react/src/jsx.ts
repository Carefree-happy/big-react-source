import { ReactElementType, Key, Props, Ref, Type } from 'shared/ReactType';
import { REACT_ELEMENT_TYPE } from 'shared/RreactSymbols';

const ReactElement = function (
	type: Type,
	key: Key,
	ref: Ref,
	props: Props
): ReactElementType {
	const element = {
		$$typeof: REACT_ELEMENT_TYPE,
		type: type,
		key: key,
		ref: ref,
		props: props,
		_owner: 'blade sun'
	};
	return element;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
function jsx(type: Type, config: any, ...children: any[]): ReactElementType {
	let key: Key = null;
	let ref: Ref = null;
	const props: Props = {};

	// 从 config 中提取 key 和 ref，将其他属性复制到 props
	if (config != null) {
		if (config.key !== undefined) {
			key = config.key;
		}
		if (config.ref !== undefined) {
			ref = config.ref;
		}
		for (const propName in config) {
			if (propName === 'key' || propName === 'ref') {
				continue;
			}
			if (Object.prototype.hasOwnProperty.call(config, propName)) {
				props[propName] = config[propName];
			}
		}
	}

	// 处理子元素：单个子元素直接赋值，多个则作为数组
	if (children.length > 0) {
		if (children.length === 1) {
			props.children = children[0];
		} else {
			props.children = children;
		}
	}

	return ReactElement(type, key, ref, props);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function jsxDEV(type: Type, config: any): ReactElementType {
	let key: Key = null;
	let ref: Ref = null;
	const props: Props = {};

	// 从 config 中提取 key 和 ref，将其他属性复制到 props
	if (config != null) {
		if (config.key !== undefined) {
			key = config.key;
		}
		if (config.ref !== undefined) {
			ref = config.ref;
		}
		for (const propName in config) {
			if (propName === 'key' || propName === 'ref') {
				continue;
			}
			if (Object.prototype.hasOwnProperty.call(config, propName)) {
				props[propName] = config[propName];
			}
		}
	}

	return ReactElement(type, key, ref, props);
}

export { ReactElement, jsx, jsxDEV };
