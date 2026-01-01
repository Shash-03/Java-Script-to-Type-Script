"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_js_1 = require("../../_namespaces/ts.js");
const Utils_js_1 = require("../../_namespaces/Utils.js");
const helpers_js_1 = require("../helpers.js");
const tsc_js_1 = require("../helpers/tsc.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
describe("unittests:: tsc:: composite::", () => {
    (0, tsc_js_1.verifyTsc)({
        scenario: "composite",
        subScenario: "when setting composite false on command line",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspaces/project/src/main.ts": "export const x = 10;",
            "/home/src/workspaces/project/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    target: "es5",
                    module: "commonjs",
                    composite: true,
                },
                include: [
                    "src/**/*.ts",
                ],
            }),
        }),
        commandLineArgs: ["--composite", "false"],
    });
    (0, tsc_js_1.verifyTsc)({
        scenario: "composite",
        subScenario: "when setting composite null on command line",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspaces/project/src/main.ts": "export const x = 10;",
            "/home/src/workspaces/project/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    target: "es5",
                    module: "commonjs",
                    composite: true,
                },
                include: [
                    "src/**/*.ts",
                ],
            }),
        }),
        commandLineArgs: ["--composite", "null"],
    });
    (0, tsc_js_1.verifyTsc)({
        scenario: "composite",
        subScenario: "when setting composite false on command line but has tsbuild info in config",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspaces/project/src/main.ts": "export const x = 10;",
            "/home/src/workspaces/project/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    target: "es5",
                    module: "commonjs",
                    composite: true,
                    tsBuildInfoFile: "tsconfig.json.tsbuildinfo",
                },
                include: [
                    "src/**/*.ts",
                ],
            }),
        }),
        commandLineArgs: ["--composite", "false"],
    });
    (0, tsc_js_1.verifyTsc)({
        scenario: "composite",
        subScenario: "when setting composite false and tsbuildinfo as null on command line but has tsbuild info in config",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspaces/project/src/main.ts": "export const x = 10;",
            "/home/src/workspaces/project/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    target: "es5",
                    module: "commonjs",
                    composite: true,
                    tsBuildInfoFile: "tsconfig.json.tsbuildinfo",
                },
                include: [
                    "src/**/*.ts",
                ],
            }),
        }),
        commandLineArgs: ["--composite", "false", "--tsBuildInfoFile", "null"],
    });
    (0, tsc_js_1.verifyTsc)({
        scenario: "composite",
        subScenario: "converting to modules",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspaces/project/src/main.ts": "const x = 10;",
            "/home/src/workspaces/project/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    module: "none",
                    composite: true,
                },
            }),
        }),
        commandLineArgs: [],
        edits: [
            {
                caption: "convert to modules",
                edit: sys => sys.replaceFileText("/home/src/workspaces/project/tsconfig.json", "none", "es2015"),
            },
        ],
    });
    (0, tsc_js_1.verifyTsc)({
        scenario: "composite",
        subScenario: "synthetic jsx import of ESM module from CJS module no crash no jsx element",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/projects/project/src/main.ts": "export default 42;",
            "/home/src/projects/project/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    composite: true,
                    module: "Node16",
                    jsx: "react-jsx",
                    jsxImportSource: "solid-js",
                },
            }),
            "/home/src/projects/project/node_modules/solid-js/package.json": (0, helpers_js_1.jsonToReadableText)({
                name: "solid-js",
                type: "module",
            }),
            "/home/src/projects/project/node_modules/solid-js/jsx-runtime.d.ts": (0, Utils_js_1.dedent) `
                    export namespace JSX {
                        type IntrinsicElements = { div: {}; };
                    }
                `,
        }, { currentDirectory: "/home/src/projects/project" }),
        commandLineArgs: ts_js_1.emptyArray,
    });
    (0, tsc_js_1.verifyTsc)({
        scenario: "composite",
        subScenario: "synthetic jsx import of ESM module from CJS module error on jsx element",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/projects/project/src/main.tsx": "export default <div/>;",
            "/home/src/projects/project/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    composite: true,
                    module: "Node16",
                    jsx: "react-jsx",
                    jsxImportSource: "solid-js",
                },
            }),
            "/home/src/projects/project/node_modules/solid-js/package.json": (0, helpers_js_1.jsonToReadableText)({
                name: "solid-js",
                type: "module",
            }),
            "/home/src/projects/project/node_modules/solid-js/jsx-runtime.d.ts": (0, Utils_js_1.dedent) `
                    export namespace JSX {
                        type IntrinsicElements = { div: {}; };
                    }
                `,
        }, { currentDirectory: "/home/src/projects/project" }),
        commandLineArgs: ts_js_1.emptyArray,
    });
});
