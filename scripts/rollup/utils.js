import path from 'path';
import fs from 'fs';
import cjs from '@rollup/plugin-commonjs';
import ts from 'rollup-plugin-typescript2';
import replace from '@rollup/plugin-replace';

const pkgPath = path.resolve(__dirname, '../../packages');
const distPath = path.resolve(__dirname, '../../dist/node_modules');
// pkgPath /Users/sun/developer/react/big-react-source/packages
// distPath /Users/sun/developer/react/big-react-source/dist/node_modules

export function resolvePkgPath(pkgName, isDist) {
	// 解析包名
	if (isDist) {
		return `${distPath}/${pkgName}`;
	}
	return `${pkgPath}/${pkgName}`;
}

export function getPackageJSON(pkgName) {
	// 包路径
	const path = `${resolvePkgPath(pkgName)}/package.json`;
	const str = fs.readFileSync(path, { encoding: 'utf-8' });

	return JSON.parse(str);
}

export function getBaseRollupPlugins({
	alias = {
		__DEV__: true
	},
	typescript = {}
} = {}) {
	const tsConfig = {
		jsx: 'preserve',
		...typescript
	};
	return [
		replace({
			preventAssignment: true,
			...alias
		}),
		cjs(),
		ts(tsConfig)
	];
}
