import generatePackageJson from 'rollup-plugin-generate-package-json';
import { getBaseRollupPlugins, getPackageJSON, resolvePkgPath } from './utils';

const { name, module, main } = getPackageJSON('react');
const pkgPath = resolvePkgPath(name);
const pkgDistPath = resolvePkgPath(name, true);

const entryFile = module || main;
if (!entryFile) {
	throw new Error(
		`Package ${name} must have a 'module' or 'main' field in package.json`
	);
}

/** {
  name: 'react',
  version: '1.0.0',
  description: 'react公用方法',
  module: 'index.ts',
  dependencies: { shared: 'workspace:*' },
  keywords: [],
  author: '',
  license: 'ISC'
} */
// pkgPath /Users/sun/developer/react/big-react-source/packages/react
// pkgDistPath /Users/sun/developer/react/big-react-source/dist/node_modules/react

export default [
	// react
	{
		input: `${pkgPath}/${entryFile}`,
		output: {
			file: `${pkgDistPath}/index.js`,
			name: 'index.js',
			format: 'umd'
		},
		plugins: [
			...getBaseRollupPlugins(),
			generatePackageJson({
				inputFolder: pkgPath,
				outputFolder: pkgDistPath,
				baseContents: ({ name, description, version }) => ({
					name,
					description,
					version,
					main: 'index.js'
				})
			})
		]
	},
	// jsx-runtime
	{
		input: `${pkgPath}/${entryFile}`,
		output: [
			// jsx-runtime
			{
				file: `${pkgDistPath}/jsx-runtime.js`,
				name: 'jsx-runtime.js',
				format: 'umd'
			},
			// jsx-dev-runtime
			{
				file: `${pkgDistPath}/jsx-dev-runtime.js`,
				name: 'jsx-dev-runtime.js',
				format: 'umd'
			}
		],
		plugins: getBaseRollupPlugins()
	}
];
