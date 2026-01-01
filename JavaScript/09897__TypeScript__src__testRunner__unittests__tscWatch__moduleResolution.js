"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_js_1 = require("../../_namespaces/ts.js");
const Utils_js_1 = require("../../_namespaces/Utils.js");
const helpers_js_1 = require("../helpers.js");
const alternateResult_js_1 = require("../helpers/alternateResult.js");
const contents_js_1 = require("../helpers/contents.js");
const tscWatch_js_1 = require("../helpers/tscWatch.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
describe("unittests:: tscWatch:: moduleResolution::", () => {
    (0, tscWatch_js_1.verifyTscWatch)({
        scenario: "moduleResolution",
        subScenario: `watches for changes to package-json main fields`,
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem([
            {
                path: `/user/username/projects/myproject/packages/pkg1/package.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    name: "pkg1",
                    version: "1.0.0",
                    main: "build/index.js",
                }),
            },
            {
                path: `/user/username/projects/myproject/packages/pkg1/index.ts`,
                content: (0, Utils_js_1.dedent) `
            import type { TheNum } from 'pkg2'
            export const theNum: TheNum = 42;`,
            },
            {
                path: `/user/username/projects/myproject/packages/pkg1/tsconfig.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    compilerOptions: {
                        outDir: "build",
                    },
                }),
            },
            {
                path: `/user/username/projects/myproject/packages/pkg2/build/const.d.ts`,
                content: `export type TheNum = 42;`,
            },
            {
                path: `/user/username/projects/myproject/packages/pkg2/build/index.d.ts`,
                content: `export type { TheNum } from './const.js';`,
            },
            {
                path: `/user/username/projects/myproject/packages/pkg2/build/other.d.ts`,
                content: `export type TheStr = string;`,
            },
            {
                path: `/user/username/projects/myproject/packages/pkg2/package.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    name: "pkg2",
                    version: "1.0.0",
                    main: "build/index.js",
                }),
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg2`,
                symLink: `/user/username/projects/myproject/packages/pkg2`,
            },
        ], { currentDirectory: "/user/username/projects/myproject" }),
        commandLineArgs: ["--project", "./packages/pkg1/tsconfig.json", "-w", "--traceResolution"],
        edits: [
            {
                caption: "reports import errors after change to package file",
                edit: sys => sys.replaceFileText(`/user/username/projects/myproject/packages/pkg2/package.json`, `index.js`, `other.js`),
                timeouts: sys => {
                    sys.runQueuedTimeoutCallbacks(); // invalidates failed lookups
                    sys.runQueuedTimeoutCallbacks(); // actual update
                },
            },
            {
                caption: "removes those errors when a package file is changed back",
                edit: sys => sys.replaceFileText(`/user/username/projects/myproject/packages/pkg2/package.json`, `other.js`, `index.js`),
                timeouts: sys => {
                    sys.runQueuedTimeoutCallbacks(); // invalidates failed lookups
                    sys.runQueuedTimeoutCallbacks(); // actual update
                },
            },
        ],
    });
    (0, tscWatch_js_1.verifyTscWatch)({
        scenario: "moduleResolution",
        subScenario: "diagnostics from cache",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem([
            {
                path: `/user/username/projects/myproject/tsconfig.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    compilerOptions: {
                        moduleResolution: "nodenext",
                        outDir: "./dist",
                        declaration: true,
                        declarationDir: "./types",
                    },
                }),
            },
            {
                path: `/user/username/projects/myproject/package.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    name: "@this/package",
                    type: "module",
                    exports: {
                        ".": {
                            default: "./dist/index.js",
                            types: "./types/index.d.ts",
                        },
                    },
                }),
            },
            {
                path: `/user/username/projects/myproject/index.ts`,
                content: (0, Utils_js_1.dedent) `
                        import * as me from "@this/package";
                        me.thing()
                        export function thing(): void {}
                    `,
            },
            {
                path: `/user/username/projects/myproject/index2.ts`,
                content: (0, Utils_js_1.dedent) `
                        export function thing(): void {}
                    `,
            },
        ], { currentDirectory: "/user/username/projects/myproject" }),
        commandLineArgs: ["-w", "--traceResolution"],
        edits: [{
                caption: "Add import to index2",
                edit: sys => sys.prependFile(`/user/username/projects/myproject/index2.ts`, `import * as me from "./index.js";`),
                timeouts: sys => sys.runQueuedTimeoutCallbacks(),
            }],
    });
    describe("package json file is edited", () => {
        function getSys(packageFileContents) {
            const configFile = {
                path: `/user/username/projects/myproject/src/tsconfig.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    compilerOptions: {
                        target: "es2016",
                        module: "Node16",
                        outDir: "../out",
                    },
                }),
            };
            const packageFile = {
                path: `/user/username/projects/myproject/package.json`,
                content: packageFileContents,
            };
            const fileA = {
                path: `/user/username/projects/myproject/src/fileA.ts`,
                content: (0, Utils_js_1.dedent) `
                        import { foo } from "./fileB.mjs";
                        foo();
                    `,
            };
            const fileB = {
                path: `/user/username/projects/myproject/project/src/fileB.mts`,
                content: (0, Utils_js_1.dedent) `
                        export function foo() {
                        }
                    `,
            };
            return virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem([configFile, fileA, fileB, packageFile], { currentDirectory: "/user/username/projects/myproject" });
        }
        (0, tscWatch_js_1.verifyTscWatch)({
            scenario: "moduleResolution",
            subScenario: "package json file is edited",
            commandLineArgs: ["--w", "--p", "src", "--extendedDiagnostics", "-traceResolution", "--explainFiles"],
            sys: () => getSys((0, helpers_js_1.jsonToReadableText)({ name: "app", version: "1.0.0" })),
            edits: [
                {
                    caption: "Modify package json file to add type module",
                    edit: sys => sys.writeFile(`/user/username/projects/myproject/package.json`, (0, helpers_js_1.jsonToReadableText)({
                        name: "app",
                        version: "1.0.0",
                        type: "module",
                    })),
                    timeouts: host => {
                        host.runQueuedTimeoutCallbacks(); // Failed lookup updates
                        host.runQueuedTimeoutCallbacks(); // Actual update
                    },
                },
                {
                    caption: "Modify package.json file to remove type module",
                    edit: sys => sys.writeFile(`/user/username/projects/myproject/package.json`, (0, helpers_js_1.jsonToReadableText)({ name: "app", version: "1.0.0" })),
                    timeouts: host => {
                        host.runQueuedTimeoutCallbacks(); // Failed lookup updates
                        host.runQueuedTimeoutCallbacks(); // Actual update
                    },
                },
                {
                    caption: "Delete package.json",
                    edit: sys => sys.deleteFile(`/user/username/projects/myproject/package.json`),
                    timeouts: host => {
                        host.runQueuedTimeoutCallbacks(); // Failed lookup updates
                        host.runQueuedTimeoutCallbacks(); // Actual update
                    },
                },
                {
                    caption: "Modify package json file to add type module",
                    edit: sys => sys.writeFile(`/user/username/projects/myproject/package.json`, (0, helpers_js_1.jsonToReadableText)({
                        name: "app",
                        version: "1.0.0",
                        type: "module",
                    })),
                    timeouts: host => {
                        host.runQueuedTimeoutCallbacks(); // Failed lookup updates
                        host.runQueuedTimeoutCallbacks(); // Actual update
                    },
                },
                {
                    caption: "Delete package.json",
                    edit: sys => sys.deleteFile(`/user/username/projects/myproject/package.json`),
                    timeouts: host => {
                        host.runQueuedTimeoutCallbacks(); // Failed lookup updates
                        host.runQueuedTimeoutCallbacks(); // Actual update
                    },
                },
            ],
        });
        (0, tscWatch_js_1.verifyTscWatch)({
            scenario: "moduleResolution",
            subScenario: "package json file is edited when package json with type module exists",
            commandLineArgs: ["--w", "--p", "src", "--extendedDiagnostics", "-traceResolution", "--explainFiles"],
            sys: () => getSys((0, helpers_js_1.jsonToReadableText)({
                name: "app",
                version: "1.0.0",
                type: "module",
            })),
            edits: [
                {
                    caption: "Modify package.json file to remove type module",
                    edit: sys => sys.writeFile(`/user/username/projects/myproject/package.json`, (0, helpers_js_1.jsonToReadableText)({ name: "app", version: "1.0.0" })),
                    timeouts: host => {
                        host.runQueuedTimeoutCallbacks(); // Failed lookup updates
                        host.runQueuedTimeoutCallbacks(); // Actual update
                    },
                },
                {
                    caption: "Modify package json file to add type module",
                    edit: sys => sys.writeFile(`/user/username/projects/myproject/package.json`, (0, helpers_js_1.jsonToReadableText)({
                        name: "app",
                        version: "1.0.0",
                        type: "module",
                    })),
                    timeouts: host => {
                        host.runQueuedTimeoutCallbacks(); // Failed lookup updates
                        host.runQueuedTimeoutCallbacks(); // Actual update
                    },
                },
                {
                    caption: "Delete package.json",
                    edit: sys => sys.deleteFile(`/user/username/projects/myproject/package.json`),
                    timeouts: host => {
                        host.runQueuedTimeoutCallbacks(); // Failed lookup updates
                        host.runQueuedTimeoutCallbacks(); // Actual update
                    },
                },
                {
                    caption: "Modify package json file to without type module",
                    edit: sys => sys.writeFile(`/user/username/projects/myproject/package.json`, (0, helpers_js_1.jsonToReadableText)({ name: "app", version: "1.0.0" })),
                    timeouts: host => {
                        host.runQueuedTimeoutCallbacks(); // Failed lookup updates
                        host.runQueuedTimeoutCallbacks(); // Actual update
                    },
                },
                {
                    caption: "Delete package.json",
                    edit: sys => sys.deleteFile(`/user/username/projects/myproject/package.json`),
                    timeouts: host => {
                        host.runQueuedTimeoutCallbacks(); // Failed lookup updates
                        host.runQueuedTimeoutCallbacks(); // Actual update
                    },
                },
            ],
        });
    });
    (0, tscWatch_js_1.verifyTscWatch)({
        scenario: "moduleResolution",
        subScenario: "module resolutions from file are partially used",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem([
            {
                path: `/user/username/projects/myproject/tsconfig.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    compilerOptions: { moduleResolution: "node16" },
                }),
            },
            {
                path: `/user/username/projects/myproject/index.ts`,
                content: (0, Utils_js_1.dedent) `
                        import type { ImportInterface } from "pkg" assert { "resolution-mode": "import" };
                        import type { RequireInterface } from "pkg1" assert { "resolution-mode": "require" };
                        import {x} from "./a";
                    `,
            },
            {
                path: `/user/username/projects/myproject/a.ts`,
                content: (0, Utils_js_1.dedent) `
                        export const x = 10;
                    `,
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg/package.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    name: "pkg",
                    version: "0.0.1",
                    exports: {
                        import: "./import.js",
                        require: "./require.js",
                    },
                }),
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg/import.d.ts`,
                content: `export interface ImportInterface {}`,
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg/require.d.ts`,
                content: `export interface RequireInterface {}`,
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg1/package.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    name: "pkg1",
                    version: "0.0.1",
                    exports: {
                        import: "./import.js",
                        require: "./require.js",
                    },
                }),
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg1/import.d.ts`,
                content: `export interface ImportInterface {}`,
            },
        ], { currentDirectory: "/user/username/projects/myproject" }),
        commandLineArgs: ["-w", "--traceResolution"],
        edits: [
            {
                caption: "modify aFile by adding import",
                edit: sys => sys.appendFile(`/user/username/projects/myproject/a.ts`, `import type { ImportInterface } from "pkg" assert { "resolution-mode": "import" }`),
                timeouts: sys => sys.runQueuedTimeoutCallbacks(),
            },
        ],
    });
    (0, tscWatch_js_1.verifyTscWatch)({
        scenario: "moduleResolution",
        subScenario: "module resolutions from files with partially used import attributes",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem([
            {
                path: `/user/username/projects/myproject/tsconfig.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    compilerOptions: { moduleResolution: "node16" },
                }),
            },
            {
                path: `/user/username/projects/myproject/index.ts`,
                content: (0, Utils_js_1.dedent) `
                        import type { ImportInterface } from "pkg" with { "resolution-mode": "import" };
                        import type { RequireInterface } from "pkg1" with { "resolution-mode": "require" };
                        import {x} from "./a";
                    `,
            },
            {
                path: `/user/username/projects/myproject/a.ts`,
                content: (0, Utils_js_1.dedent) `
                        export const x = 10;
                    `,
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg/package.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    name: "pkg",
                    version: "0.0.1",
                    exports: {
                        import: "./import.js",
                        require: "./require.js",
                    },
                }),
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg/import.d.ts`,
                content: `export interface ImportInterface {}`,
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg/require.d.ts`,
                content: `export interface RequireInterface {}`,
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg1/package.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    name: "pkg1",
                    version: "0.0.1",
                    exports: {
                        import: "./import.js",
                        require: "./require.js",
                    },
                }),
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg1/import.d.ts`,
                content: `export interface ImportInterface {}`,
            },
        ], { currentDirectory: "/user/username/projects/myproject" }),
        commandLineArgs: ["-w", "--traceResolution"],
        edits: [
            {
                caption: "modify aFile by adding import",
                edit: sys => sys.appendFile(`/user/username/projects/myproject/a.ts`, `import type { ImportInterface } from "pkg" with { "resolution-mode": "import" }`),
                timeouts: sys => sys.runQueuedTimeoutCallbacks(),
            },
        ],
    });
    (0, tscWatch_js_1.verifyTscWatch)({
        scenario: "moduleResolution",
        subScenario: "type reference resolutions reuse",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem([
            {
                path: `/user/username/projects/myproject/tsconfig.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    compilerOptions: { moduleResolution: "node16" },
                }),
            },
            {
                path: `/user/username/projects/myproject/index.ts`,
                content: (0, Utils_js_1.dedent) `
                    /// <reference types="pkg" resolution-mode="import"/>
                    /// <reference types="pkg1" resolution-mode="require"/>
                    export interface LocalInterface extends RequireInterface {}
                `,
            },
            {
                path: `/user/username/projects/myproject/a.ts`,
                content: (0, Utils_js_1.dedent) `
                    export const x = 10;
                `,
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg/package.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    name: "pkg",
                    version: "0.0.1",
                    exports: {
                        import: "./import.js",
                        require: "./require.js",
                    },
                }),
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg/import.d.ts`,
                content: (0, Utils_js_1.dedent) `
                    export {};
                    declare global {
                        interface ImportInterface {}
                    }
                `,
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg/require.d.ts`,
                content: (0, Utils_js_1.dedent) `
                    export {};
                    declare global {
                        interface RequireInterface {}
                    }
                `,
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg1/package.json`,
                content: (0, helpers_js_1.jsonToReadableText)({
                    name: "pkg1",
                    version: "0.0.1",
                    exports: {
                        import: "./import.js",
                        require: "./require.js",
                    },
                }),
            },
            {
                path: `/user/username/projects/myproject/node_modules/pkg1/import.d.ts`,
                content: (0, Utils_js_1.dedent) `
                    export {};
                    declare global {
                        interface ImportInterface {}
                    }
                `,
            },
            {
                path: `/user/username/projects/myproject/node_modules/@types/pkg2/index.d.ts`,
                content: `export const x = 10;`,
            },
        ], { currentDirectory: "/user/username/projects/myproject" }),
        commandLineArgs: ["-w", "--traceResolution"],
        edits: [
            {
                caption: "modify aFile by adding import",
                edit: sys => sys.prependFile(`/user/username/projects/myproject/a.ts`, `/// <reference types="pkg" resolution-mode="import"/>\n`),
                timeouts: sys => sys.runQueuedTimeoutCallbacks(),
            },
        ],
    });
    (0, alternateResult_js_1.verifyAlternateResultScenario)(
    /*forTsserver*/ false, (subScenario, sys, edits) => (0, tscWatch_js_1.verifyTscWatch)({
        scenario: "moduleResolution",
        subScenario,
        sys,
        commandLineArgs: ["-w", "--extendedDiagnostics"],
        edits: edits(),
    }));
    (0, tscWatch_js_1.verifyTscWatch)({
        scenario: "moduleResolution",
        subScenario: "ambient module names are resolved correctly",
        commandLineArgs: ["-w", "--extendedDiagnostics", "--explainFiles"],
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspaces/project/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    noEmit: true,
                    traceResolution: true,
                },
                include: ["**/*.ts"],
            }),
            "/home/src/workspaces/project/witha/node_modules/mymodule/index.d.ts": (0, Utils_js_1.dedent) `
                    declare module 'mymodule' {
                        export function readFile(): void;
                    }
                    declare module 'mymoduleutils' {
                        export function promisify(): void;
                    }
                `,
            "/home/src/workspaces/project/witha/a.ts": (0, Utils_js_1.dedent) `
                    import { readFile } from 'mymodule';
                    import { promisify, promisify2 } from 'mymoduleutils';
                    readFile();
                    promisify();
                    promisify2();
                `,
            "/home/src/workspaces/project/withb/node_modules/mymodule/index.d.ts": (0, Utils_js_1.dedent) `
                    declare module 'mymodule' {
                        export function readFile(): void;
                    }
                    declare module 'mymoduleutils' {
                        export function promisify2(): void;
                    }
                `,
            "/home/src/workspaces/project/withb/b.ts": (0, Utils_js_1.dedent) `
                    import { readFile } from 'mymodule';
                    import { promisify, promisify2 } from 'mymoduleutils';
                    readFile();
                    promisify();
                    promisify2();
                `,
        }),
        edits: [
            {
                caption: "remove a file that will remove module augmentation",
                edit: sys => {
                    sys.replaceFileText("/home/src/workspaces/project/withb/b.ts", `import { readFile } from 'mymodule';`, "");
                    sys.deleteFile("/home/src/workspaces/project/withb/node_modules/mymodule/index.d.ts");
                },
                timeouts: sys => sys.runQueuedTimeoutCallbacks(),
            },
            {
                caption: "write a file that will add augmentation",
                edit: sys => {
                    sys.ensureFileOrFolder({
                        path: "/home/src/workspaces/project/withb/node_modules/mymoduleutils/index.d.ts",
                        content: (0, Utils_js_1.dedent) `
                            declare module 'mymoduleutils' {
                                export function promisify2(): void;
                            }
                        `,
                    });
                    sys.replaceFileText("/home/src/workspaces/project/withb/b.ts", `readFile();`, "");
                },
                timeouts: sys => sys.runQueuedTimeoutCallbacks(),
            },
        ],
    });
    (0, tscWatch_js_1.verifyTscWatch)({
        scenario: "moduleResolution",
        subScenario: "type reference resolutions with impliedMode",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/user/username/projects/myproject/package.json": (0, helpers_js_1.jsonToReadableText)({
                name: "myproject",
                version: "1.0.0",
                type: "module",
            }),
            "/user/username/projects/myproject/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: (0, contents_js_1.compilerOptionsToConfigJson)({
                    moduleResolution: ts_js_1.ModuleResolutionKind.Node16,
                    module: ts_js_1.ModuleKind.Node16,
                    moduleDetection: ts_js_1.ModuleDetectionKind.Legacy,
                    types: [],
                }),
            }),
            "/user/username/projects/myproject/index.ts": (0, Utils_js_1.dedent) `
                    /// <reference types="pkg"/>
                    interface LocalInterface extends RequireInterface {}
                `,
            "/user/username/projects/myproject/node_modules/@types/pkg/package.json": (0, helpers_js_1.jsonToReadableText)({
                name: "pkg",
                version: "0.0.1",
                exports: {
                    import: "./import.js",
                    require: "./require.js",
                },
            }),
            "/user/username/projects/myproject/node_modules/@types/pkg/import.d.ts": (0, Utils_js_1.dedent) `
                    export {};
                    declare global {
                        interface ImportInterface {}
                    }
                `,
            "/user/username/projects/myproject/node_modules/@types/pkg/require.d.ts": (0, Utils_js_1.dedent) `
                    export {};
                    declare global {
                        interface RequireInterface {}
                    }
                `,
        }, { currentDirectory: "/user/username/projects/myproject" }),
        commandLineArgs: ["-w", "--traceResolution", "--explainFiles"],
        edits: [
            {
                caption: "Modify package json",
                edit: sys => sys.prependFile("/user/username/projects/myproject/package.json", (0, helpers_js_1.jsonToReadableText)({
                    name: "myproject",
                    version: "1.0.0",
                })),
                timeouts: sys => {
                    sys.runQueuedTimeoutCallbacks();
                    sys.runQueuedTimeoutCallbacks();
                },
            },
        ],
    });
    (0, tscWatch_js_1.verifyTscWatch)({
        scenario: "moduleResolution",
        subScenario: "late discovered dependency symlink",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspace/packageA/index.d.ts": (0, Utils_js_1.dedent) `
                    export declare class Foo {
                        private f: any;
                    }
                `,
            "/home/src/workspace/packageB/package.json": (0, helpers_js_1.jsonToReadableText)({
                private: true,
                dependencies: {
                    "package-a": "file:../packageA",
                },
            }),
            "/home/src/workspace/packageB/index.d.ts": (0, Utils_js_1.dedent) `
                    import { Foo } from "package-a";
                    export declare function invoke(): Foo;
                `,
            "/home/src/workspace/packageC/package.json": (0, helpers_js_1.jsonToReadableText)({
                private: true,
                dependencies: {
                    "package-b": "file:../packageB",
                    "package-a": "file:../packageA",
                },
            }),
            "/home/src/workspace/packageC/index.ts": (0, Utils_js_1.dedent) `
                    import * as pkg from "package-b";

                    export const a = pkg.invoke();
                `,
            "/home/src/workspace/packageC/node_modules/package-a": { symLink: "/home/src/workspace/packageA" },
            "/home/src/workspace/packageB/node_modules/package-a": { symLink: "/home/src/workspace/packageA" },
            "/home/src/workspace/packageC/node_modules/package-b": { symLink: "/home/src/workspace/packageB" },
            "/home/src/workspace/packageC/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    declaration: true,
                },
            }),
        }, { currentDirectory: "/home/src/workspace/packageC" }),
        commandLineArgs: ["--traceResolution", "--explainFiles", "--watch"],
        edits: [
            {
                caption: "change index.ts",
                edit: fs => fs.writeFile("/home/src/workspace/packageC/index.ts", (0, Utils_js_1.dedent) `
                            import * as pkg from "package-b";
                
                            export const aa = pkg.invoke();`),
                timeouts: sys => sys.runQueuedTimeoutCallbacks(),
            },
        ],
    });
});
