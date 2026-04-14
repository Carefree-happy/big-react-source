import { jsx, jsxDEV } from './src/jsx';
import currentDispatcher, { Dispatcher, resolveDispatcher } from './src/currentDispatcher';

const useState: Dispatcher['useState'] = (initialState) => {
	const dispatcher = resolveDispatcher();
	return dispatcher.useState(initialState);
};

export const __SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = currentDispatcher;

export const version = '2.0.0';
export const createElement = jsx;
export { jsxDEV, useState };
