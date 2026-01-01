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
const Harness = __importStar(require("../../../_namespaces/Harness.js"));
const ts = __importStar(require("../../../_namespaces/ts.js"));
describe("unittests:: services:: extract:: Symbol Walker", () => {
    function test(description, source, verifier) {
        it(description, () => {
            const result = Harness.Compiler.compileFiles([{
                    unitName: "main.ts",
                    content: source,
                }], [], {}, {}, "/");
            const file = result.program.getSourceFile("main.ts");
            const checker = result.program.getTypeChecker();
            verifier(file, checker, result.program);
        });
    }
    test("can be created", `
interface Bar {
    x: number;
    y: number;
    history: Bar[];
}
export default function foo(a: number, b: Bar): void {}`, (file, checker, program) => {
        let foundCount = 0;
        let stdLibRefSymbols = 0;
        const expectedSymbols = ["default", "a", "b", "Bar", "x", "y", "history"];
        const walker = checker.getSymbolWalker(symbol => {
            const isStdLibSymbol = ts.forEach(symbol.declarations, d => {
                return program.isSourceFileDefaultLibrary(ts.getSourceFileOfNode(d));
            });
            if (isStdLibSymbol) {
                stdLibRefSymbols++;
                return false; // Don't traverse into the stdlib. That's unnecessary for this test.
            }
            assert.equal(symbol.name, expectedSymbols[foundCount]);
            foundCount++;
            return true;
        });
        const symbols = checker.getExportsOfModule(file.symbol);
        for (const symbol of symbols) {
            walker.walkSymbol(symbol);
        }
        assert.equal(foundCount, expectedSymbols.length);
        assert.equal(stdLibRefSymbols, 1); // Expect 1 stdlib entry symbol - the implicit Array referenced by Bar.history
    });
});
