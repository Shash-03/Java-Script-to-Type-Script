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
describe("unittests:: tsserver:: inconsistentErrorInEditor::", () => {
    it("should not error", () => {
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([]);
        const session = new tsserver_js_1.TestSession(host);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.UpdateOpen,
            arguments: {
                changedFiles: [],
                closedFiles: [],
                openFiles: [
                    {
                        file: "^/untitled/ts-nul-authority/Untitled-1",
                        fileContent: "export function foo<U>() {\r\n    /*$*/return bar<U>;\r\n}\r\n\r\nexport function bar<T>(x: T) {\r\n    return x;\r\n}\r\n\r\nlet x = foo()(42);",
                        scriptKindName: "TS",
                    },
                ],
            },
        });
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.EncodedSemanticClassificationsFull,
            arguments: {
                file: "^/untitled/ts-nul-authority/Untitled-1",
                start: 0,
                length: 128,
                format: "2020",
            },
        });
        (0, tsserver_js_1.verifyGetErrRequest)({ session, files: ["^/untitled/ts-nul-authority/Untitled-1"] });
        (0, tsserver_js_1.baselineTsserverLogs)("inconsistentErrorInEditor", "should not error", session);
    });
    it("should not error 2", () => {
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([]);
        const session = new tsserver_js_1.TestSession(host);
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.UpdateOpen,
            arguments: {
                changedFiles: [],
                closedFiles: [],
                openFiles: [
                    {
                        file: "^/untitled/ts-nul-authority/Untitled-1",
                        fileContent: "function fn(Foo: number) {\r\n     type Foo = typeof Foo;\r\n    return 0 as any as {x: Foo};\r\n}",
                        scriptKindName: "TS",
                    },
                ],
            },
        });
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.EncodedSemanticClassificationsFull,
            arguments: {
                file: "^/untitled/ts-nul-authority/Untitled-1",
                start: 0,
                length: 128,
                format: "2020",
            },
        });
        (0, tsserver_js_1.verifyGetErrRequest)({ session, files: ["^/untitled/ts-nul-authority/Untitled-1"] });
        (0, tsserver_js_1.baselineTsserverLogs)("inconsistentErrorInEditor", "should not error 2", session);
    });
});
