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
describe("unittests:: services:: hostNewLineSupport", () => {
    function testLSWithFiles(settings, files) {
        function snapFor(path) {
            if (path === "lib.d.ts") {
                return ts.ScriptSnapshot.fromString("");
            }
            const result = ts.find(files, f => f.unitName === path);
            return result && ts.ScriptSnapshot.fromString(result.content);
        }
        const lshost = {
            getCompilationSettings: () => settings,
            getScriptFileNames: () => ts.map(files, f => f.unitName),
            getScriptVersion: () => "1",
            getScriptSnapshot: name => snapFor(name),
            getDefaultLibFileName: () => "lib.d.ts",
            getCurrentDirectory: () => "",
            readFile: name => {
                const snap = snapFor(name);
                if (!snap)
                    return undefined;
                return snap.getText(0, snap.getLength());
            },
            fileExists: name => !!snapFor(name),
        };
        return ts.createLanguageService(lshost);
    }
    function verifyNewLines(content, options) {
        const ls = testLSWithFiles(options, [{
                content,
                fileOptions: {},
                unitName: "input.ts",
            }]);
        const result = ls.getEmitOutput("input.ts");
        assert(!result.emitSkipped, "emit was skipped");
        assert(result.outputFiles.length === 1, "a number of files other than 1 was output");
        assert(result.outputFiles[0].name === "input.js", `Expected output file name input.js, but got ${result.outputFiles[0].name}`);
        assert(result.outputFiles[0].text.match(options.newLine === ts.NewLineKind.CarriageReturnLineFeed ? /\r\n/ : /[^\r]\n/), "expected to find appropriate newlines");
        assert(!result.outputFiles[0].text.match(options.newLine === ts.NewLineKind.CarriageReturnLineFeed ? /[^\r]\n/ : /\r\n/), "expected not to find inappropriate newlines");
    }
    function verifyBothNewLines(content) {
        verifyNewLines(content, { newLine: ts.NewLineKind.CarriageReturnLineFeed });
        verifyNewLines(content, { newLine: ts.NewLineKind.LineFeed });
    }
    function verifyOutliningSpanNewLines(content, options) {
        const ls = testLSWithFiles(options, [{
                content,
                fileOptions: {},
                unitName: "input.ts",
            }]);
        const span = ls.getOutliningSpans("input.ts")[0];
        const textAfterSpanCollapse = content.substring(span.textSpan.start + span.textSpan.length);
        assert(textAfterSpanCollapse.match(options.newLine === ts.NewLineKind.CarriageReturnLineFeed ? /\r\n/ : /[^\r]\n/), "expected to find appropriate newlines");
        assert(!textAfterSpanCollapse.match(options.newLine === ts.NewLineKind.CarriageReturnLineFeed ? /[^\r]\n/ : /\r\n/), "expected not to find inappropriate newlines");
    }
    it("should exist and respect provided compiler options", () => {
        verifyBothNewLines(`
                function foo() {
                    return 2 + 2;
                }
            `);
    });
    it("should respect CRLF line endings around outlining spans", () => {
        verifyOutliningSpanNewLines('// comment not included\r\n// #region name\r\nlet x: string = "x";\r\n// #endregion name\r\n', { newLine: ts.NewLineKind.CarriageReturnLineFeed });
    });
    it("should respect LF line endings around outlining spans", () => {
        verifyOutliningSpanNewLines('// comment not included\n// #region name\nlet x: string = "x";\n// #endregion name\n\n', { newLine: ts.NewLineKind.LineFeed });
    });
});
