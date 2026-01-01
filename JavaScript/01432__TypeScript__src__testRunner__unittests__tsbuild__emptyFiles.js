"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const helpers_js_1 = require("../helpers.js");
const tsc_js_1 = require("../helpers/tsc.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
describe("unittests:: tsbuild:: emptyFiles:: option in tsconfig", () => {
    (0, tsc_js_1.verifyTsc)({
        scenario: "emptyFiles",
        subScenario: "has empty files diagnostic when files is empty and no references are provided",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspaces/solution/no-references/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                references: [],
                files: [],
                compilerOptions: {
                    composite: true,
                    declaration: true,
                    forceConsistentCasingInFileNames: true,
                    skipDefaultLibCheck: true,
                },
            }),
        }, { currentDirectory: "/home/src/workspaces/solution" }),
        commandLineArgs: ["--b", "no-references"],
    });
    (0, tsc_js_1.verifyTsc)({
        scenario: "emptyFiles",
        subScenario: "does not have empty files diagnostic when files is empty and references are provided",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspaces/solution/core/index.ts": "export function multiply(a: number, b: number) { return a * b; }",
            "/home/src/workspaces/solution/core/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    composite: true,
                    declaration: true,
                    declarationMap: true,
                    skipDefaultLibCheck: true,
                },
            }),
            "/home/src/workspaces/solution/with-references/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                references: [
                    { path: "../core" },
                ],
                files: [],
                compilerOptions: {
                    composite: true,
                    declaration: true,
                    forceConsistentCasingInFileNames: true,
                    skipDefaultLibCheck: true,
                },
            }),
        }, { currentDirectory: "/home/src/workspaces/solution" }),
        commandLineArgs: ["--b", "with-references"],
    });
});
