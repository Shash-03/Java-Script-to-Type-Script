"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFsContentsForSampleProjectReferencesLogicConfig = getFsContentsForSampleProjectReferencesLogicConfig;
exports.getSysForSampleProjectReferences = getSysForSampleProjectReferences;
exports.getSysForSampleProjectReferencesBuilt = getSysForSampleProjectReferencesBuilt;
const Utils_js_1 = require("../../_namespaces/Utils.js");
const helpers_js_1 = require("../helpers.js");
const contents_js_1 = require("./contents.js");
const solutionBuilder_js_1 = require("./solutionBuilder.js");
const virtualFileSystemWithWatch_js_1 = require("./virtualFileSystemWithWatch.js");
function getFsContentsForSampleProjectReferencesLogicConfig(withNodeNext) {
    return (0, helpers_js_1.jsonToReadableText)({
        compilerOptions: {
            ...(0, contents_js_1.getProjectConfigWithNodeNext)(withNodeNext),
            composite: true,
            declaration: true,
            sourceMap: true,
            forceConsistentCasingInFileNames: true,
            skipDefaultLibCheck: true,
        },
        references: [
            { path: "../core" },
        ],
    });
}
function getSysForSampleProjectReferences(withNodeNext, skipReferenceCoreFromTest, forTsserver) {
    return virtualFileSystemWithWatch_js_1.TestServerHost.getCreateWatchedSystem(forTsserver)({
        "/user/username/projects/sample1/core/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
            compilerOptions: {
                ...(0, contents_js_1.getProjectConfigWithNodeNext)(withNodeNext),
                composite: true,
                declaration: true,
                declarationMap: true,
                skipDefaultLibCheck: true,
            },
        }),
        "/user/username/projects/sample1/core/index.ts": (0, Utils_js_1.dedent) `
            export const someString: string = "HELLO WORLD";
            export function leftPad(s: string, n: number) { return s + n; }
            export function multiply(a: number, b: number) { return a * b; }
        `,
        "/user/username/projects/sample1/core/some_decl.d.ts": `declare const dts: any;`,
        "/user/username/projects/sample1/core/anotherModule.ts": `export const World = "hello";`,
        "/user/username/projects/sample1/logic/tsconfig.json": getFsContentsForSampleProjectReferencesLogicConfig(withNodeNext),
        "/user/username/projects/sample1/logic/index.ts": (0, Utils_js_1.dedent) `
            import * as c from '../core/index';
            export function getSecondsInDay() {
                return c.multiply(10, 15);
            }
            import * as mod from '../core/anotherModule';
            export const m = mod;
        `,
        "/user/username/projects/sample1/tests/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
            references: !skipReferenceCoreFromTest ?
                [
                    { path: "../core" },
                    { path: "../logic" },
                ] :
                [
                    { path: "../logic" },
                ],
            files: ["index.ts"],
            compilerOptions: {
                ...(0, contents_js_1.getProjectConfigWithNodeNext)(withNodeNext),
                composite: true,
                declaration: true,
                forceConsistentCasingInFileNames: true,
                skipDefaultLibCheck: true,
            },
        }),
        "/user/username/projects/sample1/tests/index.ts": (0, Utils_js_1.dedent) `
            import * as c from '../core/index';
            import * as logic from '../logic/index';

            c.leftPad("", 10);
            logic.getSecondsInDay();

            import * as mod from '../core/anotherModule';
            export const m = mod;
        `,
    }, { currentDirectory: "/user/username/projects/sample1" });
}
function getSysForSampleProjectReferencesBuilt(withNodeNext) {
    return (0, solutionBuilder_js_1.solutionBuildWithBaseline)(getSysForSampleProjectReferences(withNodeNext), ["tests"]);
}
