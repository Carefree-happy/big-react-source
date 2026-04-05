// 1. 全局声明 __DEV__（给 rollup、react-reconciler 用）
declare const __DEV__: boolean;

// 2. 给 React 补充私有内部属性
declare module 'react' {
	export const __SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED: Record<string, unknown>;
}
