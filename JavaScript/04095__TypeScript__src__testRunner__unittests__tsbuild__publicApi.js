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
const tsc_js_1 = require("../helpers/tsc.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
describe("unittests:: tsbuild:: PublicAPI:: with custom transformers when passed to build", () => {
    (0, tsc_js_1.verifyTsc)({
        scenario: "publicAPI",
        subScenario: "build with custom transformers",
        sys: () => virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
            "/home/src/workspaces/solution/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                references: [
                    { path: "./shared/tsconfig.json" },
                    { path: "./webpack/tsconfig.json" },
                ],
                files: [],
            }),
            "/home/src/workspaces/solution/shared/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: { composite: true },
            }),
            "/home/src/workspaces/solution/shared/index.ts": `export function f1() { }
export class c { }
export enum e { }
// leading
export function f2() { } // trailing`,
            "/home/src/workspaces/solution/webpack/tsconfig.json": (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {
                    composite: true,
                },
                references: [{ path: "../shared/tsconfig.json" }],
            }),
            "/home/src/workspaces/solution/webpack/index.ts": `export function f2() { }
export class c2 { }
export enum e2 { }
// leading
export function f22() { } // trailing`,
        }, { currentDirectory: "/home/src/workspaces/solution" }),
        commandLineArgs: ["--b"],
        compile: sys => {
            const { cb, getPrograms } = (0, baseline_js_1.commandLineCallbacks)(sys, /*originalReadCall*/ undefined);
            const buildHost = ts.createSolutionBuilderHost(sys, 
            /*createProgram*/ undefined, ts.createDiagnosticReporter(sys, /*pretty*/ true), ts.createBuilderStatusReporter(sys, /*pretty*/ true), (errorCount, filesInError) => sys.write(ts.getErrorSummaryText(errorCount, filesInError, sys.newLine, sys)));
            buildHost.afterProgramEmitAndDiagnostics = cb;
            const builder = ts.createSolutionBuilder(buildHost, ["/home/src/workspaces/solution/tsconfig.json"], { verbose: true });
            const exitStatus = builder.build(
            /*project*/ undefined, 
            /*cancellationToken*/ undefined, 
            /*writeFile*/ undefined, project => {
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
            });
            sys.exit(exitStatus);
            return getPrograms;
        },
        baselinePrograms: true,
    });
});
