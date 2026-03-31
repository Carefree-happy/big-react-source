import generatePackageJson from "rollup-plugin-generate-package-json";
import { getBaseRollupPlugins, getPackageJSON, resolvePkgPath } from "./utils"

const { name, module, main } = getPackageJSON('react');
const pkgPath = resolvePkgPath(name);
const pkgDistPath = resolvePkgPath(name, true);

const entryFile = module || main;
if (!entryFile) {
    throw new Error(`Package ${name} must have a 'module' or 'main' field in package.json`);
}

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
                baseContents: ({name, description, version }) => ({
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
                name: 'jsx-runtime..js',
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
]