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
const Utils_js_1 = require("../../_namespaces/Utils.js");
const helpers_js_1 = require("../helpers.js");
const tsserver_js_1 = require("../helpers/tsserver.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
describe("unittests:: tsserver:: auxiliaryProject::", () => {
    it("AuxiliaryProject does not remove scrips from InferredProject", () => {
        const aTs = {
            path: "/user/username/projects/project/a.ts",
            content: `import { B } from "./b";`,
        };
        const bDts = {
            path: "/user/username/projects/project/b.d.ts",
            content: `export declare class B {}`,
        };
        const bJs = {
            path: "/user/username/projects/project/b.js",
            content: `export class B {}`,
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([aTs, bDts, bJs]);
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([aTs], session);
        // Open file is in inferred project
        const inferredProject = session.getProjectService().inferredProjects[0];
        // getNoDtsResolutionProject will create an AuxiliaryProject with a.ts and b.js
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.FindSourceDefinition,
            arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(aTs, "B"),
        });
        const auxProject = inferredProject.getNoDtsResolutionProject(aTs.path);
        // b.js ScriptInfo is now available because it's contained by the AuxiliaryProject.
        // The AuxiliaryProject should never be the default project for anything, so
        // the ScriptInfo should still report being an orphan, and getting its default
        // project should throw.
        const bJsScriptInfo = ts.Debug.checkDefined(session.getProjectService().getScriptInfo(bJs.path));
        assert(bJsScriptInfo.isOrphan());
        assert(ts.server.scriptInfoIsContainedByBackgroundProject(bJsScriptInfo));
        assert.deepEqual(bJsScriptInfo.containingProjects, [auxProject]);
        assert.throws(() => bJsScriptInfo.getDefaultProject());
        // When b.js is opened in the editor, it should be put into an InferredProject
        // even though it's still contained by the AuxiliaryProject.
        (0, tsserver_js_1.openFilesForSession)([bJs], session);
        assert(!bJsScriptInfo.isOrphan());
        assert(ts.server.scriptInfoIsContainedByBackgroundProject(bJsScriptInfo));
        assert.equal(bJsScriptInfo.getDefaultProject().projectKind, ts.server.ProjectKind.Inferred);
        (0, tsserver_js_1.baselineTsserverLogs)("auxiliaryProject", "does not remove scrips from InferredProject", session);
    });
    it("file is added later through finding definition", () => {
        const indexFile = {
            path: "/user/users/projects/myproject/index.ts",
            content: (0, Utils_js_1.dedent) `
                import { command } from "yargs";
                command("foo", yargs => {
                    yargs.positional();
                });
            `,
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost({
            "/user/users/projects/myproject/node_modules/@types/yargs/package.json": (0, helpers_js_1.jsonToReadableText)({
                name: "@types/yargs",
                version: "1.0.0",
                types: "./index.d.ts",
            }),
            "/user/users/projects/myproject/node_modules/@types/yargs/callback.d.ts": (0, Utils_js_1.dedent) `
                export declare class Yargs { positional(): Yargs; }
            `,
            "/user/users/projects/myproject/node_modules/@types/yargs/index.d.ts": (0, Utils_js_1.dedent) ` 
                import { Yargs } from "./callback";
                export declare function command(command: string, cb: (yargs: Yargs) => void): void;
            `,
            "/user/users/projects/myproject/node_modules/yargs/package.json": (0, helpers_js_1.jsonToReadableText)({
                name: "yargs",
                version: "1.0.0",
                main: "index.js",
            }),
            "/user/users/projects/myproject/node_modules/yargs/callback.js": (0, Utils_js_1.dedent) `
                export class Yargs { positional() { } }
            `,
            "/user/users/projects/myproject/node_modules/yargs/index.js": (0, Utils_js_1.dedent) `
                // Specifically didnt have ./callback import to ensure that resolving module sepcifier adds the file to project at later stage
                export function command(cmd, cb) { cb(Yargs) }
            `,
            [indexFile.path]: indexFile.content,
        });
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([indexFile], session);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.FindSourceDefinition,
            arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(indexFile, "positional"),
        });
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.FindSourceDefinition,
            arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(indexFile, "positional"),
        });
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.FindSourceDefinition,
            arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(indexFile, "command", { index: 1 }),
        });
        (0, tsserver_js_1.baselineTsserverLogs)("auxiliaryProject", "file is added later through finding definition", session);
    });
    it("resolution is reused from different folder", () => {
        const indexFile = {
            path: "/user/users/projects/myproject/some/index.ts",
            content: (0, Utils_js_1.dedent) `
                import { random } from "../folder/random";
                import { command } from "yargs";
                command("foo", yargs => {
                    yargs.positional();
                });
            `,
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost({
            "/user/users/projects/myproject/node_modules/@types/yargs/package.json": (0, helpers_js_1.jsonToReadableText)({
                name: "@types/yargs",
                version: "1.0.0",
                types: "./index.d.ts",
            }),
            "/user/users/projects/myproject/node_modules/@types/yargs/callback.d.ts": (0, Utils_js_1.dedent) `
                export declare class Yargs { positional(): Yargs; }
            `,
            "/user/users/projects/myproject/node_modules/@types/yargs/index.d.ts": (0, Utils_js_1.dedent) ` 
                import { Yargs } from "./callback";
                export declare function command(command: string, cb: (yargs: Yargs) => void): void;
            `,
            "/user/users/projects/myproject/node_modules/yargs/package.json": (0, helpers_js_1.jsonToReadableText)({
                name: "yargs",
                version: "1.0.0",
                main: "index.js",
            }),
            "/user/users/projects/myproject/node_modules/yargs/callback.js": (0, Utils_js_1.dedent) `
                export class Yargs { positional() { } }
            `,
            "/user/users/projects/myproject/node_modules/yargs/index.js": (0, Utils_js_1.dedent) `
                // Specifically didnt have ./callback import to ensure that resolving module sepcifier adds the file to project at later stage
                export function command(cmd, cb) { cb(Yargs) }
            `,
            "/user/users/projects/myproject/folder/random.ts": (0, Utils_js_1.dedent) `
                import { Yargs } from "yargs/callback";
            `,
            [indexFile.path]: indexFile.content,
        });
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([indexFile], session);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.FindSourceDefinition,
            arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(indexFile, "positional"),
        });
        (0, tsserver_js_1.baselineTsserverLogs)("auxiliaryProject", "resolution is reused from different folder", session);
    });
});
