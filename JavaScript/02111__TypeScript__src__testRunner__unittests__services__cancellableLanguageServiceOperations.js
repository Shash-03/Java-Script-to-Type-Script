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
const Harness = __importStar(require("../../_namespaces/Harness.js"));
const ts = __importStar(require("../../_namespaces/ts.js"));
describe("unittests:: services:: cancellableLanguageServiceOperations", () => {
    const file = `
        function foo(): void;
        function foo<T>(x: T): T;
        function foo<T>(x?: T): T | void {}
        foo(f);
        `;
    it("can cancel signature help mid-request", () => {
        verifyOperationCancelledAfter(file, 4, service => 
        // Two calls are top-level in services, one is the root type, and the second should be for the parameter type
        service.getSignatureHelpItems("file.ts", file.lastIndexOf("f"), ts.emptyOptions), r => assert.exists(r.items[0]));
    });
    it("can cancel find all references mid-request", () => {
        verifyOperationCancelledAfter(file, 3, service => 
        // Two calls are top-level in services, one is the root type
        service.findReferences("file.ts", file.lastIndexOf("o")), r => assert.exists(r[0].definition));
    });
    it("can cancel quick info mid-request", () => {
        verifyOperationCancelledAfter(file, 1, service => 
        // The LS doesn't do any top-level checks on the token for quickinfo, so the first check is within the checker
        service.getQuickInfoAtPosition("file.ts", file.lastIndexOf("o")), r => assert.exists(r.displayParts));
    });
    it("can cancel completion entry details mid-request", () => {
        const options = {
            indentSize: 4,
            tabSize: 4,
            newLineCharacter: "\n",
            convertTabsToSpaces: true,
            indentStyle: ts.IndentStyle.Smart,
            insertSpaceAfterConstructor: false,
            insertSpaceAfterCommaDelimiter: true,
            insertSpaceAfterSemicolonInForStatements: true,
            insertSpaceBeforeAndAfterBinaryOperators: true,
            insertSpaceAfterKeywordsInControlFlowStatements: true,
            insertSpaceAfterFunctionKeywordForAnonymousFunctions: false,
            insertSpaceAfterOpeningAndBeforeClosingNonemptyParenthesis: false,
            insertSpaceAfterOpeningAndBeforeClosingNonemptyBrackets: false,
            insertSpaceAfterOpeningAndBeforeClosingNonemptyBraces: true,
            insertSpaceAfterOpeningAndBeforeClosingTemplateStringBraces: false,
            insertSpaceAfterOpeningAndBeforeClosingJsxExpressionBraces: false,
            insertSpaceBeforeFunctionParenthesis: false,
            placeOpenBraceOnNewLineForFunctions: false,
            placeOpenBraceOnNewLineForControlBlocks: false,
        };
        verifyOperationCancelledAfter(file, 1, service => 
        // The LS doesn't do any top-level checks on the token for completion entry details, so the first check is within the checker
        service.getCompletionEntryDetails("file.ts", file.lastIndexOf("f"), "foo", options, /*source*/ undefined, {}, /*data*/ undefined), r => assert.exists(r.displayParts));
    });
    it("can cancel suggestion diagnostics mid-request", () => {
        verifyOperationCancelledAfter(file, 1, service => 
        // The LS doesn't do any top-level checks on the token for suggestion diagnostics, so the first check is within the checker
        service.getSuggestionDiagnostics("file.js"), r => assert.notEqual(r.length, 0), "file.js", "function foo() { let a = 10; }", { allowJs: true });
    });
});
function verifyOperationCancelledAfter(content, cancelAfter, operation, validator, fileName, fileContent, options) {
    let checks = 0;
    const token = {
        isCancellationRequested() {
            checks++;
            const result = checks >= cancelAfter;
            if (result) {
                checks = -Infinity; // Cancel just once, then disable cancellation, effectively
            }
            return result;
        },
    };
    const adapter = new Harness.LanguageService.NativeLanguageServiceAdapter(token, options);
    const host = adapter.getHost();
    host.addScript(fileName || "file.ts", fileContent || content, /*isRootFile*/ true);
    const service = adapter.getLanguageService();
    assertCancelled(() => operation(service));
    validator(operation(service));
}
/**
 * We don't just use `assert.throws` because it doesn't validate instances for thrown objects which do not inherit from `Error`
 */
function assertCancelled(cb) {
    let caught;
    try {
        cb();
    }
    catch (e) {
        caught = e;
    }
    assert.exists(caught, "Expected operation to be cancelled, but was not");
    assert.instanceOf(caught, ts.OperationCanceledException);
}
