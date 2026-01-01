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
const baseline_js_1 = require("../helpers/baseline.js");
const tscWatch_js_1 = require("../helpers/tscWatch.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
it("unittests:: tsbuildWatch:: watchMode:: publicAPI:: Public API with custom transformers", () => {
    const solution = {
        path: `/user/username/projects/myproject/tsconfig.json`,
        content: (0, helpers_js_1.jsonToReadableText)({
            references: [
                { path: "./shared/tsconfig.json" },
                { path: "./webpack/tsconfig.json" },
            ],
            files: [],
        }),
    };
    const sharedConfig = {
        path: `/user/username/projects/myproject/shared/tsconfig.json`,
        content: (0, helpers_js_1.jsonToReadableText)({
            compilerOptions: { composite: true },
        }),
    };
    const sharedIndex = {
        path: `/user/username/projects/myproject/shared/index.ts`,
        content: `export function f1() { }
export class c { }
export enum e { }
// leading
export function f2() { } // trailing`,
    };
    const webpackConfig = {
        path: `/user/username/projects/myproject/webpack/tsconfig.json`,
        content: (0, helpers_js_1.jsonToReadableText)({
            compilerOptions: { composite: true },
            references: [{ path: "../shared/tsconfig.json" }],
        }),
    };
    const webpackIndex = {
        path: `/user/username/projects/myproject/webpack/index.ts`,
        content: `export function f2() { }
export class c2 { }
export enum e2 { }
// leading
export function f22() { } // trailing`,
    };
    const commandLineArgs = ["--b", "--w"];
    const { sys, baseline, cb, getPrograms } = (0, baseline_js_1.createBaseline)(virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem([solution, sharedConfig, sharedIndex, webpackConfig, webpackIndex], { currentDirectory: "/user/username/projects/myproject" }));
    const buildHost = (0, tscWatch_js_1.createSolutionBuilderWithWatchHostForBaseline)(sys, cb);
    buildHost.getCustomTransformers = getCustomTransformers;
    const builder = ts.createSolutionBuilderWithWatch(buildHost, [solution.path], { verbose: true });
    builder.build();
    (0, tscWatch_js_1.runWatchBaseline)({
        scenario: "publicApi",
        subScenario: "with custom transformers",
        commandLineArgs,
        sys,
        baseline,
        getPrograms,
        edits: [
            {
                caption: "change to shared",
                edit: sys => sys.prependFile(sharedIndex.path, "export function fooBar() {}"),
                timeouts: sys => {
                    sys.runQueuedTimeoutCallbacks(); // Shared
                    sys.runQueuedTimeoutCallbacks(); // webpack and solution
                },
            },
        ],
        watchOrSolution: builder,
    });
    function getCustomTransformers(project) {
        const before = context => {
            return file => ts.visitEachChild(file, visit, context);
            function visit(node) {
                switch (node.kind) {
                    case ts.SyntaxKind.FunctionDeclaration:
                        return visitFunction(node);
                    default:
                        return ts.visitEachChild(node, visit, context);
                }
            }
            function visitFunction(node) {
                ts.addSyntheticLeadingComment(node, ts.SyntaxKind.MultiLineCommentTrivia, `@before${project}`, /*hasTrailingNewLine*/ true);
                return node;
            }
        };
        const after = context => {
            return file => ts.visitEachChild(file, visit, context);
            function visit(node) {
                switch (node.kind) {
                    case ts.SyntaxKind.VariableStatement:
                        return visitVariableStatement(node);
                    default:
                        return ts.visitEachChild(node, visit, context);
                }
            }
            function visitVariableStatement(node) {
                ts.addSyntheticLeadingComment(node, ts.SyntaxKind.SingleLineCommentTrivia, `@after${project}`);
                return node;
            }
        };
        return { before: [before], after: [after] };
    }
});
