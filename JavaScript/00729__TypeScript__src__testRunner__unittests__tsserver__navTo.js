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
describe("unittests:: tsserver:: navTo:: navigate-to for javascript project", () => {
    it("should not include type symbols", () => {
        const file1 = {
            path: "/home/src/projects/project/a/b/file1.js",
            content: "function foo() {}",
        };
        const configFile = {
            path: "/home/src/projects/project/a/b/jsconfig.json",
            content: "{}",
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([file1, configFile]);
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([file1], session);
        // Try to find some interface type defined in lib.d.ts
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Navto,
            arguments: { searchValue: "Document", file: file1.path, projectFileName: configFile.path },
        });
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Navto,
            arguments: { searchValue: "foo", file: file1.path, projectFileName: configFile.path },
        });
        (0, tsserver_js_1.baselineTsserverLogs)("navTo", "should not include type symbols", session);
    });
    it("should de-duplicate symbols", () => {
        const configFile1 = {
            path: "/home/src/projects/project/a/tsconfig.json",
            content: `{
    "compilerOptions": {
        "composite": true
    }
}`,
        };
        const file1 = {
            path: "/home/src/projects/project/a/index.ts",
            content: "export const abcdef = 1;",
        };
        const configFile2 = {
            path: "/home/src/projects/project/b/tsconfig.json",
            content: `{
    "compilerOptions": {
        "composite": true
    },
    "references": [
        { "path": "../a" }
    ]
}`,
        };
        const file2 = {
            path: "/home/src/projects/project/b/index.ts",
            content: `import a = require("../a");
export const ghijkl = a.abcdef;`,
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([configFile1, file1, configFile2, file2]);
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([file1, file2], session);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Navto,
            arguments: { searchValue: "abcdef", file: file1.path },
        });
        (0, tsserver_js_1.baselineTsserverLogs)("navTo", "should de-duplicate symbols", session);
    });
    it("should de-duplicate symbols when searching all projects", () => {
        const solutionConfig = {
            path: "/home/src/projects/project/tsconfig.json",
            content: (0, helpers_js_1.jsonToReadableText)({
                references: [{ path: "./a" }, { path: "./b" }],
                files: [],
            }),
        };
        const configFile1 = {
            path: "/home/src/projects/project/a/tsconfig.json",
            content: `{
    "compilerOptions": {
        "composite": true
    }
}`,
        };
        const file1 = {
            path: "/home/src/projects/project/a/index.ts",
            content: "export const abcdef = 1;",
        };
        const configFile2 = {
            path: "/home/src/projects/project/b/tsconfig.json",
            content: `{
    "compilerOptions": {
        "composite": true
    },
    "references": [
        { "path": "../a" }
    ]
}`,
        };
        const file2 = {
            path: "/home/src/projects/project/b/index.ts",
            content: `import a = require("../a");
export const ghijkl = a.abcdef;`,
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([configFile1, file1, configFile2, file2, solutionConfig]);
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([file1], session);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Navto,
            arguments: { searchValue: "abcdef" },
        });
        (0, tsserver_js_1.baselineTsserverLogs)("navTo", "should de-duplicate symbols when searching all projects", session);
    });
    it("should work with Deprecated", () => {
        const file1 = {
            path: "/home/src/projects/project/a/b/file1.js",
            content: "/home/src/projects/project/** @deprecated */\nfunction foo () {}",
        };
        const configFile = {
            path: "/home/src/projects/project/a/b/jsconfig.json",
            content: "{}",
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([file1, configFile]);
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([file1], session);
        // Try to find some interface type defined in lib.d.ts
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Navto,
            arguments: { searchValue: "foo", file: file1.path, projectFileName: configFile.path },
        });
        (0, tsserver_js_1.baselineTsserverLogs)("navTo", "should work with Deprecated", session);
    });
});
