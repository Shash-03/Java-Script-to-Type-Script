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
describe("unittests:: tsserver:: getExportReferences::", () => {
    function makeSampleSession() {
        const mainTs = {
            path: "/home/src/projects/project/main.ts",
            content: 'import { value, valueA, valueB, valueC, renamedD, valueE, valueF } from "./mod";',
        };
        const modTs = {
            path: "/home/src/projects/project/mod.ts",
            content: `export const value = 0;
export const [valueA, valueB] = [0, 1];
export const { valueC, valueD: renamedD } = { valueC: 0, valueD: 1 };
export const { nest: [valueE, { valueF }] } = { nest: [0, { valueF: 1 }] };
`,
        };
        const tsconfig = {
            path: "/home/src/projects/project/tsconfig.json",
            content: "{}",
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([mainTs, modTs, tsconfig]);
        const session = new tsserver_js_1.TestSession(host);
        (0, tsserver_js_1.openFilesForSession)([mainTs, modTs], session);
        return { session, modTs };
    }
    it("should get const variable declaration references", () => {
        const { session, modTs } = makeSampleSession();
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.References,
            arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(modTs, "value"),
        });
        (0, tsserver_js_1.baselineTsserverLogs)("getExportReferences", "const variable declaration", session);
    });
    it("should get array destructuring declaration references", () => {
        const { session, modTs } = makeSampleSession();
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.References,
            arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(modTs, "valueA"),
        });
        (0, tsserver_js_1.baselineTsserverLogs)("getExportReferences", "array destructuring declaration", session);
    });
    it("should get object destructuring declaration references", () => {
        const { session, modTs } = makeSampleSession();
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.References,
            arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(modTs, "valueC"),
        });
        (0, tsserver_js_1.baselineTsserverLogs)("getExportReferences", "object destructuring declaration", session);
    });
    it("should get object declaration references that renames destructured property", () => {
        const { session, modTs } = makeSampleSession();
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.References,
            arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(modTs, "renamedD"),
        });
        (0, tsserver_js_1.baselineTsserverLogs)("getExportReferences", "object declaration references that renames destructured property", session);
    });
    it("should get nested object declaration references", () => {
        const { session, modTs } = makeSampleSession();
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.References,
            arguments: (0, tsserver_js_1.protocolFileLocationFromSubstring)(modTs, "valueF"),
        });
        (0, tsserver_js_1.baselineTsserverLogs)("getExportReferences", "nested object declaration", session);
    });
});
