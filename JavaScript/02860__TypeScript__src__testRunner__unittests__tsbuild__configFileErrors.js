"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Utils_js_1 = require("../../_namespaces/Utils.js");
const helpers_js_1 = require("../helpers.js");
const tsc_js_1 = require("../helpers/tsc.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
describe("unittests:: tsbuild:: configFileErrors:: when tsconfig extends the missing file", () => {
    (0, tsc_js_1.verifyTsc)({
        scenario: "configFileErrors",
        subScenario: "when tsconfig extends the missing file",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspaces/project/tsconfig.first.json": (0, helpers_js_1.jsonToReadableText)({
                extends: "./foobar.json",
                compilerOptions: {
                    composite: true,
                },
            }),
            "/home/src/workspaces/project/tsconfig.second.json": (0, helpers_js_1.jsonToReadableText)({
                extends: "./foobar.json",
                compilerOptions: {
                    composite: true,
                },
            }),
            "/home/src/workspaces/project/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    composite: true,
                },
                references: [
                    { path: "./tsconfig.first.json" },
                    { path: "./tsconfig.second.json" },
                ],
            }),
        }),
        commandLineArgs: ["--b"],
    });
});
describe("unittests:: tsbuild:: configFileErrors:: reports syntax errors in config file", () => {
    function verify(outFile) {
        (0, tsc_js_1.verifyTsc)({
            scenario: "configFileErrors",
            subScenario: `${outFile ? "outFile" : "multiFile"}/reports syntax errors in config file`,
            sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
                "/home/src/workspaces/project/a.ts": "export function foo() { }",
                "/home/src/workspaces/project/b.ts": "export function bar() { }",
                "/home/src/workspaces/project/tsconfig.json": (0, Utils_js_1.dedent) `
{
    "compilerOptions": {
        "composite": true,${outFile ? (0, helpers_js_1.jsonToReadableText)(outFile).replace(/[{}]/g, "") : ""}
    },
    "files": [
        "a.ts"
        "b.ts"
    ]
}`,
            }),
            commandLineArgs: ["--b"],
            edits: [
                {
                    edit: sys => sys.replaceFileText("/home/src/workspaces/project/tsconfig.json", ",", `,
        "declaration": true,`),
                    caption: "reports syntax errors after change to config file",
                    discrepancyExplanation: () => [
                        "During incremental build, tsbuildinfo is not emitted, so declaration option is not present",
                        "Clean build has declaration option in tsbuildinfo",
                    ],
                },
                {
                    edit: sys => sys.appendFile("/home/src/workspaces/project/a.ts", "export function fooBar() { }"),
                    caption: "reports syntax errors after change to ts file",
                },
                tsc_js_1.noChangeRun,
                {
                    edit: sys => sys.writeFile("/home/src/workspaces/project/tsconfig.json", (0, helpers_js_1.jsonToReadableText)({
                        compilerOptions: { composite: true, declaration: true, ...outFile },
                        files: ["a.ts", "b.ts"],
                    })),
                    caption: "builds after fixing config file errors",
                },
            ],
        });
    }
    verify();
    verify({ outFile: "../outFile.js", module: "amd" });
});
