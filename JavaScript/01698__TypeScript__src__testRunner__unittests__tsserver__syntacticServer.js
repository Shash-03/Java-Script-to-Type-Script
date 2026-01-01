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
const tsserver_js_1 = require("../helpers/tsserver.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
describe("unittests:: tsserver:: syntacticServer:: Semantic operations on Syntax server", () => {
    function setup() {
        const file1 = {
            path: `/user/username/projects/myproject/a.ts`,
            content: `import { y, cc } from "./b";
import { something } from "something";
class c { prop = "hello"; foo() { return this.prop; } }`,
        };
        const file2 = {
            path: `/user/username/projects/myproject/b.ts`,
            content: `export { cc } from "./c";
import { something } from "something";
                export const y = 10;`,
        };
        const file3 = {
            path: `/user/username/projects/myproject/c.ts`,
            content: `export const cc = 10;`,
        };
        const something = {
            path: `/user/username/projects/myproject/node_modules/something/index.d.ts`,
            content: "export const something = 10;",
        };
        const configFile = {
            path: `/user/username/projects/myproject/tsconfig.json`,
            content: "{}",
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([file1, file2, file3, something, configFile]);
        const session = new tsserver_js_1.TestSession({ host, serverMode: ts.LanguageServiceMode.Syntactic, useSingleInferredProject: true });
        return { host, session, file1, file2, file3, something, configFile };
    }
    function verifySessionException(session, request) {
        try {
            session.executeCommandSeq(request);
        }
        catch (e) {
            session.logger.info(e.message);
        }
    }
    it("open files are added to inferred project even if config file is present and semantic operations fail", () => {
        const { session, file1, file2, file3, something } = setup();
        (0, tsserver_js_1.openFilesForSession)([file1], session);
        verifyCompletions();
        verifyGoToDefToB();
        (0, tsserver_js_1.openFilesForSession)([file2], session);
        verifyCompletions();
        verifyGoToDefToB();
        verifyGoToDefToC();
        (0, tsserver_js_1.openFilesForSession)([file3], session);
        (0, tsserver_js_1.openFilesForSession)([something], session);
        // Close open files and verify resolutions
        (0, tsserver_js_1.closeFilesForSession)([file3], session);
        (0, tsserver_js_1.closeFilesForSession)([file2], session);
        (0, tsserver_js_1.baselineTsserverLogs)("syntacticServer", "files go to inferred project and semantic operations fail", session);
        function verifyCompletions() {
            verifySessionException(session, {
                command: ts.server.protocol.CommandTypes.CompletionInfo,
                arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(file1, "prop", { index: 1 }),
            });
        }
        function verifyGoToDefToB() {
            verifySessionException(session, {
                command: ts.server.protocol.CommandTypes.DefinitionAndBoundSpan,
                arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(file1, "y"),
            });
        }
        function verifyGoToDefToC() {
            verifySessionException(session, {
                command: ts.server.protocol.CommandTypes.DefinitionAndBoundSpan,
                arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(file1, "cc"),
            });
        }
    });
    it("throws on unsupported commands", () => {
        const { session, file1 } = setup();
        const service = session.getProjectService();
        (0, tsserver_js_1.openFilesForSession)([file1], session);
        verifySessionException(session, {
            command: ts.server.protocol.CommandTypes.SemanticDiagnosticsSync,
            arguments: { file: file1.path },
        });
        const project = service.inferredProjects[0];
        try {
            project.getLanguageService().getSemanticDiagnostics(file1.path);
        }
        catch (e) {
            session.logger.info(e.message);
        }
        (0, tsserver_js_1.baselineTsserverLogs)("syntacticServer", "throws on unsupported commands", session);
    });
    it("should not include auto type reference directives", () => {
        const { host, session, file1 } = setup();
        const atTypes = {
            path: `/user/username/projects/myproject/node_modules/@types/somemodule/index.d.ts`,
            content: "export const something = 10;",
        };
        host.ensureFileOrFolder(atTypes);
        (0, tsserver_js_1.openFilesForSession)([file1], session);
        (0, tsserver_js_1.baselineTsserverLogs)("syntacticServer", "should not include auto type reference directives", session);
    });
    it("should not include referenced files from unopened files", () => {
        const file1 = {
            path: `/user/username/projects/myproject/a.ts`,
            content: `///<reference path="b.ts"/>
///<reference path="/user/username/projects/myproject/node_modules/something/index.d.ts"/>
function fooA() { }`,
        };
        const file2 = {
            path: `/user/username/projects/myproject/b.ts`,
            content: `///<reference path="./c.ts"/>
///<reference path="/user/username/projects/myproject/node_modules/something/index.d.ts"/>
function fooB() { }`,
        };
        const file3 = {
            path: `/user/username/projects/myproject/c.ts`,
            content: `function fooC() { }`,
        };
        const something = {
            path: `/user/username/projects/myproject/node_modules/something/index.d.ts`,
            content: "function something() {}",
        };
        const configFile = {
            path: `/user/username/projects/myproject/tsconfig.json`,
            content: "{}",
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([file1, file2, file3, something, configFile]);
        const session = new tsserver_js_1.TestSession({ host, serverMode: ts.LanguageServiceMode.Syntactic, useSingleInferredProject: true });
        const service = session.getProjectService();
        (0, tsserver_js_1.openFilesForSession)([file1], session);
        const project = service.inferredProjects[0];
        (0, tsserver_js_1.openFilesForSession)([file2], session);
        assert.isFalse(project.dirty);
        project.updateGraph();
        (0, tsserver_js_1.closeFilesForSession)([file2], session);
        assert.isTrue(project.dirty);
        (0, tsserver_js_1.baselineTsserverLogs)("syntacticServer", "should not include referenced files from unopened files", session);
    });
});
