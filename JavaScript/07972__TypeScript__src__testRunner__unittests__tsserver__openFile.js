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
describe("unittests:: tsserver:: openfile::", () => {
    it("can be reloaded with empty content", () => {
        const f = {
            path: "/home/src/projects/project/a/b/app.ts",
            content: "let x = 1",
        };
        const projectFileName = "externalProject";
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([f]);
        const session = new tsserver_js_1.TestSession(host);
        // create a project
        (0, tsserver_js_1.openExternalProjectForSession)({
            projectFileName,
            rootFiles: [(0, tsserver_js_1.toExternalFile)(f.path)],
            options: {},
        }, session);
        // open project and replace its content with empty string
        (0, tsserver_js_1.openFilesForSession)([{ file: f, content: "" }], session);
        (0, tsserver_js_1.baselineTsserverLogs)("openfile", "realoaded with empty content", session);
    });
    function verifyOpenFileWorks(subScenario, useCaseSensitiveFileNames) {
        it(subScenario, () => {
            const file1 = {
                path: "/home/src/projects/project/a/b/src/app.ts",
                content: "let x = 10;",
            };
            const file2 = {
                path: "/home/src/projects/project/a/B/lib/module2.ts",
                content: "let z = 10;",
            };
            const configFile = {
                path: "/home/src/projects/project/a/b/tsconfig.json",
                content: "",
            };
            const configFile2 = {
                path: "/home/src/projects/project/a/tsconfig.json",
                content: "",
            };
            const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([file1, file2, configFile, configFile2], {
                useCaseSensitiveFileNames,
            });
            const session = new tsserver_js_1.TestSession(host);
            // Open file1 -> configFile
            verifyConfigFileName(file1, "/home/src/projects/project/a");
            verifyConfigFileName(file1, "/home/src/projects/project/a/b");
            verifyConfigFileName(file1, "/home/src/projects/project/a/B");
            // Open file2 use root "/home/src/projects/project/a/b"
            verifyConfigFileName(file2, "/home/src/projects/project/a");
            verifyConfigFileName(file2, "/home/src/projects/project/a/b");
            verifyConfigFileName(file2, "/home/src/projects/project/a/B");
            (0, tsserver_js_1.baselineTsserverLogs)("openfile", subScenario, session);
            function verifyConfigFileName(file, projectRootPath) {
                (0, tsserver_js_1.openFilesForSession)([{ file, projectRootPath }], session);
                (0, tsserver_js_1.closeFilesForSession)([file], session);
            }
        });
    }
    verifyOpenFileWorks("project root is used with case-sensitive system", /*useCaseSensitiveFileNames*/ true);
    verifyOpenFileWorks("project root is used with case-insensitive system", /*useCaseSensitiveFileNames*/ false);
    it("uses existing project even if project refresh is pending", () => {
        const projectRootPath = "/user/someuser/projects/myproject";
        const aFile = {
            path: `${projectRootPath}/src/a.ts`,
            content: "export const x = 0;",
        };
        const configFile = {
            path: `${projectRootPath}/tsconfig.json`,
            content: "{}",
        };
        const files = [aFile, configFile];
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost(files);
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([{ file: aFile, projectRootPath }], session);
        const bFile = {
            path: `${projectRootPath}/src/b.ts`,
            content: `export {}; declare module "./a" {  export const y: number; }`,
        };
        host.writeFile(bFile.path, bFile.content);
        (0, tsserver_js_1.openFilesForSession)([{ file: bFile, projectRootPath }], session);
        (0, tsserver_js_1.baselineTsserverLogs)("openfile", "uses existing project even if project refresh is pending", session);
    });
    it("can open same file again", () => {
        const projectRootPath = "/user/someuser/projects/myproject";
        const aFile = {
            path: `${projectRootPath}/src/a.ts`,
            content: "export const x = 0;",
        };
        const configFile = {
            path: `${projectRootPath}/tsconfig.json`,
            content: "{}",
        };
        const files = [aFile, configFile];
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost(files);
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([{ file: aFile, content: aFile.content, projectRootPath }], session);
        (0, tsserver_js_1.openFilesForSession)([{ file: aFile, content: `${aFile.content}export const y = 10;`, projectRootPath }], session);
        (0, tsserver_js_1.baselineTsserverLogs)("openfile", "can open same file again", session);
    });
    it("when file makes edits to add/remove comment directives, they are handled correcrly", () => {
        const file = {
            path: `/user/username/projects/myproject/file.ts`,
            content: `const x = 10;
function foo() {
    // @ts-ignore
    let y: string = x;
    return y;
}
function bar() {
    // @ts-ignore
    let z : string = x;
    return z;
}
foo();
bar();`,
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([file]);
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([file], session);
        (0, tsserver_js_1.verifyGetErrRequest)({ session, files: [file] });
        // Remove first ts-ignore and check only first error is reported
        const tsIgnoreComment = `// @ts-ignore`;
        const locationOfTsIgnore = (0, tsserver_js_1.protocolTextSpanFromSubstring)(file.content, tsIgnoreComment);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.UpdateOpen,
            arguments: {
                changedFiles: [{
                        fileName: file.path,
                        textChanges: [{
                                newText: "             ",
                                ...locationOfTsIgnore,
                            }],
                    }],
            },
        });
        (0, tsserver_js_1.verifyGetErrRequest)({ session, files: [file] });
        // Revert the change and no errors should be reported
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.UpdateOpen,
            arguments: {
                changedFiles: [{
                        fileName: file.path,
                        textChanges: [{
                                newText: tsIgnoreComment,
                                ...locationOfTsIgnore,
                            }],
                    }],
            },
        });
        (0, tsserver_js_1.verifyGetErrRequest)({ session, files: [file] });
        (0, tsserver_js_1.baselineTsserverLogs)("openfile", "when file makes edits to add/remove comment directives, they are handled correcrly", session);
    });
    describe("opening file and refreshing program", () => {
        function createHostAndSession() {
            const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost({
                "/home/src/projects/project/a.ts": "export const a = 10;",
                "/home/src/projects/project/b.ts": "export const b = 10;",
                "/home/src/projects/project/tsconfig.json": "{}",
            });
            const session = new tsserver_js_1.TestSession(host);
            return { host, session };
        }
        function applyEdit(fileName, session) {
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.ApplyChangedToOpenFiles,
                arguments: {
                    changedFiles: [{
                            fileName,
                            changes: [{
                                    span: { start: 0, length: 0 },
                                    newText: "export const y = 10;",
                                }],
                        }],
                },
            });
        }
        it("file opening does not refresh sourceFile", () => {
            const { host, session } = createHostAndSession();
            (0, tsserver_js_1.openFilesForSession)(["/home/src/projects/project/a.ts"], session);
            (0, tsserver_js_1.openFilesForSession)(["/home/src/projects/project/b.ts"], session);
            applyEdit("/home/src/projects/project/a.ts", session);
            session.getProjectService().configuredProjects.get("/home/src/projects/project/tsconfig.json").updateGraph();
            (0, tsserver_js_1.closeFilesForSession)(["/home/src/projects/project/b.ts"], session);
            session.getProjectService().configuredProjects.get("/home/src/projects/project/tsconfig.json").updateGraph();
            host.appendFile("/home/src/projects/project/b.ts", "export const x = 10;");
            host.runQueuedTimeoutCallbacks();
            (0, tsserver_js_1.baselineTsserverLogs)("openfile", "does not refresh sourceFile", session);
        });
        it("file opening with different content refreshes sourceFile", () => {
            const { host, session } = createHostAndSession();
            (0, tsserver_js_1.openFilesForSession)(["/home/src/projects/project/a.ts"], session);
            (0, tsserver_js_1.openFilesForSession)([{ file: "/home/src/projects/project/b.ts", content: "export const newB = 10;" }], session);
            applyEdit("/home/src/projects/project/a.ts", session);
            session.getProjectService().configuredProjects.get("/home/src/projects/project/tsconfig.json").updateGraph();
            (0, tsserver_js_1.closeFilesForSession)(["/home/src/projects/project/b.ts"], session);
            session.getProjectService().configuredProjects.get("/home/src/projects/project/tsconfig.json").updateGraph();
            host.appendFile("/home/src/projects/project/b.ts", "export const x = 10;");
            host.runQueuedTimeoutCallbacks();
            (0, tsserver_js_1.baselineTsserverLogs)("openfile", "different content refreshes sourceFile", session);
        });
        it("edits on file and then close refreshes sourceFile", () => {
            const { host, session } = createHostAndSession();
            (0, tsserver_js_1.openFilesForSession)(["/home/src/projects/project/a.ts"], session);
            (0, tsserver_js_1.openFilesForSession)(["/home/src/projects/project/b.ts"], session);
            applyEdit("/home/src/projects/project/a.ts", session);
            session.getProjectService().configuredProjects.get("/home/src/projects/project/tsconfig.json").updateGraph();
            applyEdit("/home/src/projects/project/b.ts", session);
            session.getProjectService().configuredProjects.get("/home/src/projects/project/tsconfig.json").updateGraph();
            (0, tsserver_js_1.closeFilesForSession)(["/home/src/projects/project/b.ts"], session);
            session.getProjectService().configuredProjects.get("/home/src/projects/project/tsconfig.json").updateGraph();
            host.appendFile("/home/src/projects/project/b.ts", "export const x = 10;");
            host.runQueuedTimeoutCallbacks();
            (0, tsserver_js_1.baselineTsserverLogs)("openfile", "edits on file and then close refreshes sourceFile", session);
        });
        it("edits on file and then close does not refresh sourceFile if contents match", () => {
            const { host, session } = createHostAndSession();
            (0, tsserver_js_1.openFilesForSession)(["/home/src/projects/project/a.ts"], session);
            (0, tsserver_js_1.openFilesForSession)(["/home/src/projects/project/b.ts"], session);
            applyEdit("/home/src/projects/project/a.ts", session);
            session.getProjectService().configuredProjects.get("/home/src/projects/project/tsconfig.json").updateGraph();
            applyEdit("/home/src/projects/project/b.ts", session);
            host.prependFile("/home/src/projects/project/b.ts", "export const y = 10;");
            session.getProjectService().configuredProjects.get("/home/src/projects/project/tsconfig.json").updateGraph();
            (0, tsserver_js_1.closeFilesForSession)(["/home/src/projects/project/b.ts"], session);
            session.getProjectService().configuredProjects.get("/home/src/projects/project/tsconfig.json").updateGraph();
            host.appendFile("/home/src/projects/project/b.ts", "export const x = 10;");
            host.runQueuedTimeoutCallbacks();
            (0, tsserver_js_1.baselineTsserverLogs)("openfile", "edits on file and then close does not refresh sourceFile if contents match", session);
        });
    });
});
