"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const ts = __importStar(require("../../_namespaces/ts.js"));
const helpers_js_1 = require("../helpers.js");
const tsserver_js_1 = require("../helpers/tsserver.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
describe("unittests:: tsserver:: completions::", () => {
    it("works", () => {
        const aTs = {
            path: "/home/src/project/project/a.ts",
            content: "export const foo = 0;",
        };
        const bTs = {
            path: "/home/src/project/project/b.ts",
            content: "foo",
        };
        const tsconfig = {
            path: "/home/src/project/project/tsconfig.json",
            content: "{}",
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([aTs, bTs, tsconfig]);
        const session = new tsserver_js_1.TestSession(host);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Configure,
            arguments: {
                preferences: {
                    includePackageJsonAutoImports: "auto",
                    includeCompletionsForModuleExports: true,
                },
            },
        });
        (0, tsserver_js_1.openFilesForSession)([aTs, bTs], session);
        const requestLocation = {
            file: bTs.path,
            line: 1,
            offset: 3,
        };
        const response = session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.CompletionInfo,
            arguments: {
                ...requestLocation,
                prefix: "foo",
            },
        }).response;
        const exportMapKey = response?.entries[0].data?.exportMapKey;
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.CompletionDetails,
            arguments: {
                ...requestLocation,
                entryNames: [{
                        name: "foo",
                        source: "/home/src/project/project/a",
                        data: {
                            exportName: "foo",
                            fileName: "/home/src/project/project/a.ts",
                            exportMapKey,
                        },
                    }],
            },
        });
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.CompletionDetailsFull,
            arguments: {
                ...requestLocation,
                entryNames: [{
                        name: "foo",
                        source: "/home/src/project/project/a",
                        data: {
                            exportName: "foo",
                            fileName: "/home/src/project/project/a.ts",
                            exportMapKey,
                        },
                    }],
            },
        });
        (0, tsserver_js_1.baselineTsserverLogs)("completions", "works", session);
    });
    it("works when files are included from two different drives of windows", () => {
        const projectRoot = "e:/solution/myproject";
        const appPackage = {
            path: `${projectRoot}/package.json`,
            content: (0, helpers_js_1.jsonToReadableText)({
                name: "test",
                version: "0.1.0",
                dependencies: {
                    "react": "^16.12.0",
                    "react-router-dom": "^5.1.2",
                },
            }),
        };
        const appFile = {
            path: `${projectRoot}/src/app.js`,
            content: `import React from 'react';
import {
  BrowserRouter as Router,
} from "react-router-dom";
`,
        };
        const localNodeModules = `${projectRoot}/node_modules`;
        const localAtTypes = `${localNodeModules}/@types`;
        const localReactPackage = {
            path: `${localAtTypes}/react/package.json`,
            content: (0, helpers_js_1.jsonToReadableText)({
                name: "@types/react",
                version: "16.9.14",
            }),
        };
        const localReact = {
            path: `${localAtTypes}/react/index.d.ts`,
            content: `import * as PropTypes from 'prop-types';
export class Component {}
`,
        };
        const localReactRouterDomPackage = {
            path: `${localNodeModules}/react-router-dom/package.json`,
            content: (0, helpers_js_1.jsonToReadableText)({
                name: "react-router-dom",
                version: "5.1.2",
            }),
        };
        const localReactRouterDom = {
            path: `${localNodeModules}/react-router-dom/index.js`,
            content: `export function foo() {}`,
        };
        const localPropTypesPackage = {
            path: `${localAtTypes}/prop-types/package.json`,
            content: (0, helpers_js_1.jsonToReadableText)({
                name: "@types/prop-types",
                version: "15.7.3",
            }),
        };
        const localPropTypes = {
            path: `${localAtTypes}/prop-types/index.d.ts`,
            content: `export type ReactComponentLike =
    | string
    | ((props: any, context?: any) => any)
    | (new (props: any, context?: any) => any);

export const PropTypes = {};
`,
        };
        const globalTypingsCacheLocation = `c:/typescript`;
        const globalAtTypes = `${globalTypingsCacheLocation}/node_modules/@types`;
        const globalReactRouterDomPackage = {
            path: `${globalAtTypes}/react-router-dom/package.json`,
            content: (0, helpers_js_1.jsonToReadableText)({
                name: "@types/react-router-dom",
                version: "5.1.2",
            }),
        };
        const globalReactRouterDom = {
            path: `${globalAtTypes}/react-router-dom/index.d.ts`,
            content: `import * as React from 'react';
export interface BrowserRouterProps {
    basename?: string;
    getUserConfirmation?: ((message: string, callback: (ok: boolean) => void) => void);
    forceRefresh?: boolean;
    keyLength?: number;
}`,
        };
        const globalReactPackage = {
            path: `${globalAtTypes}/react/package.json`,
            content: localReactPackage.content,
        };
        const globalReact = {
            path: `${globalAtTypes}/react/index.d.ts`,
            content: localReact.content,
        };
        const filesInProject = [
            appFile,
            localReact,
            localPropTypes,
            globalReactRouterDom,
            globalReact,
        ];
        const files = [
            ...filesInProject,
            appPackage,
            localReactPackage,
            localReactRouterDomPackage,
            localReactRouterDom,
            localPropTypesPackage,
            globalReactRouterDomPackage,
            globalReactPackage,
        ];
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost(files, { windowsStyleRoot: "c:/", typingsInstallerGlobalCacheLocation: globalTypingsCacheLocation });
        const session = new tsserver_js_1.TestSession(host);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Configure,
            arguments: {
                preferences: {
                    includePackageJsonAutoImports: "auto",
                    includeCompletionsForModuleExports: true,
                    includeCompletionsWithInsertText: true,
                },
            },
        });
        (0, tsserver_js_1.openFilesForSession)([appFile], session);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.CompletionInfo,
            arguments: {
                file: appFile.path,
                line: 5,
                offset: 1,
            },
        });
        (0, tsserver_js_1.baselineTsserverLogs)("completions", "works when files are included from two different drives of windows", session);
    });
    it("in project where there are no imports but has project references setup", () => {
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost({
            "/user/username/projects/app/src/index.ts": "",
            "/user/username/projects/app/tsconfig.json": JSON.stringify({
                compilerOptions: { outDir: "dist", rootDir: "src" },
                include: ["./src/**/*"],
                references: [
                    { path: "../shared" },
                ],
            }, undefined, " "),
            "/user/username/projects/app/package.json": JSON.stringify({
                name: "app",
                version: "1.0.0",
                main: "dist/index.js",
                dependencies: {
                    shared: "1.0.0",
                },
            }, undefined, " "),
            "/user/username/projects/shared/src/index.ts": "export class MyClass { }",
            "/user/username/projects/shared/tsconfig.json": JSON.stringify({
                compilerOptions: { composite: true, outDir: "dist", rootDir: "src" },
                include: ["./src/**/*"],
            }, undefined, " "),
            "/user/username/projects/shared/package.json": JSON.stringify({
                name: "shared",
                version: "1.0.0",
                main: "dist/index.js",
            }, undefined, " "),
            "/user/username/projects/app/node_modules/shared": { symLink: "/user/username/projects/shared" },
        });
        const session = new tsserver_js_1.TestSession(host);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Configure,
            arguments: {
                preferences: {
                    includePackageJsonAutoImports: "auto",
                    includeCompletionsForModuleExports: true,
                    includeCompletionsWithInsertText: true,
                },
            },
        });
        (0, tsserver_js_1.openFilesForSession)(["/user/username/projects/app/src/index.ts"], session);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.CompletionInfo,
            arguments: {
                file: "/user/username/projects/app/src/index.ts",
                line: 1,
                offset: 1,
            },
        });
        (0, tsserver_js_1.baselineTsserverLogs)("completions", "in project where there are no imports but has project references setup", session);
    });
    describe("in project reference setup with path mapping", () => {
        function completions(session, includeExternalModuleExports) {
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.CompletionInfo,
                arguments: {
                    file: "/user/username/projects/app/src/index.ts",
                    line: 1,
                    offset: 1,
                    includeExternalModuleExports: includeExternalModuleExports ? true : undefined,
                },
            });
        }
        function configure(session, includeCompletionsForModuleExports) {
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.Configure,
                arguments: {
                    preferences: {
                        includePackageJsonAutoImports: "auto",
                        includeCompletionsForModuleExports: includeCompletionsForModuleExports ? true : undefined,
                        includeCompletionsWithInsertText: true,
                    },
                },
            });
        }
        function verify(withExistingImport, includeCompletionsForModuleExports) {
            it(`in project reference setup with path mapping${withExistingImport ? " with existing import" : ""}${!includeCompletionsForModuleExports ? " without includeCompletionsForModuleExports" : ""}`, () => {
                const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost({
                    "/user/username/projects/app/src/index.ts": `

${withExistingImport ? "import { MyClass } from 'shared';" : ""}`,
                    "/user/username/projects/app/tsconfig.json": JSON.stringify({
                        compilerOptions: {
                            outDir: "dist",
                            rootDir: "src",
                            paths: {
                                "shared": ["./../shared/src/index.ts"],
                                "shared/*": ["./../shared/src/*.ts"],
                            },
                        },
                        include: ["./src/**/*"],
                        references: [
                            { path: "../shared" },
                        ],
                    }, undefined, " "),
                    "/user/username/projects/app/package.json": JSON.stringify({
                        name: "app",
                        version: "1.0.0",
                        main: "dist/index.js",
                        dependencies: {
                            shared: "1.0.0",
                        },
                    }, undefined, " "),
                    "/user/username/projects/shared/src/index.ts": "export class MyClass { }",
                    "/user/username/projects/shared/src/helper.ts": "export class MyHelper { }",
                    "/user/username/projects/shared/tsconfig.json": JSON.stringify({
                        compilerOptions: { composite: true, outDir: "dist", rootDir: "src" },
                        include: ["./src/**/*"],
                        references: [
                            { path: "../mylib" },
                        ],
                    }, undefined, " "),
                    "/user/username/projects/shared/package.json": JSON.stringify({
                        name: "shared",
                        version: "1.0.0",
                        main: "dist/index.js",
                    }, undefined, " "),
                    // Indirect ones should not be offered through auto import
                    "/user/username/projects/mylib/src/index.ts": "export class MyLibClass { }",
                    "/user/username/projects/mylib/tsconfig.json": JSON.stringify({
                        compilerOptions: { composite: true, outDir: "dist", rootDir: "src" },
                        include: ["./src/**/*"],
                    }, undefined, " "),
                    "/user/username/projects/mylib/package.json": JSON.stringify({
                        name: "mylib",
                        version: "1.0.0",
                        main: "dist/index.js",
                    }, undefined, " "),
                });
                const session = new tsserver_js_1.TestSession(host);
                configure(session, includeCompletionsForModuleExports);
                (0, tsserver_js_1.openFilesForSession)(["/user/username/projects/app/src/index.ts"], session);
                completions(session, !includeCompletionsForModuleExports);
                host.writeFile("/user/username/projects/shared/src/other.ts", "export class OtherClass { }");
                completions(session, !includeCompletionsForModuleExports);
                host.writeFile("/user/username/projects/mylib/src/otherlib.ts", "export class OtherLibClass { }");
                completions(session, !includeCompletionsForModuleExports);
                configure(session, !includeCompletionsForModuleExports);
                completions(session, includeCompletionsForModuleExports);
                (0, tsserver_js_1.baselineTsserverLogs)("completions", `in project reference setup with path mapping${withExistingImport ? " with existing import" : ""}${!includeCompletionsForModuleExports ? " without includeCompletionsForModuleExports" : ""}`, session);
            });
        }
        verify(/*withExistingImport*/ true, /*includeCompletionsForModuleExports*/ true);
        verify(/*withExistingImport*/ false, /*includeCompletionsForModuleExports*/ true);
        verify(/*withExistingImport*/ true, /*includeCompletionsForModuleExports*/ false);
        verify(/*withExistingImport*/ false, /*includeCompletionsForModuleExports*/ false);
    });
});
