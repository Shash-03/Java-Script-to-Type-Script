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
const evaluator = __importStar(require("../../_namespaces/evaluator.js"));
const ts = __importStar(require("../../_namespaces/ts.js"));
describe("unittests:: evaluation:: destructuring", () => {
    // https://github.com/microsoft/TypeScript/issues/39205
    describe("correct order for array destructuring evaluation and initializers", () => {
        it("when element is undefined", () => {
            const result = evaluator.evaluateTypeScript(`
                export const output: any[] = [];
                const order = (n: any): any => output.push(n);
                let [{ [order(1)]: x } = order(0)] = [];
            `, { target: ts.ScriptTarget.ES5 });
            assert.deepEqual(result.output, [0, 1]);
        });
        it("when element is defined", async () => {
            const result = evaluator.evaluateTypeScript(`
                export const output: any[] = [];
                const order = (n: any): any => output.push(n);
                let [{ [order(1)]: x } = order(0)] = [{}];
            `, { target: ts.ScriptTarget.ES5 });
            assert.deepEqual(result.output, [1]);
        });
    });
    describe("correct order for array destructuring evaluation and initializers with spread", () => {
        it("ES5", () => {
            const result = evaluator.evaluateTypeScript(`
                export const output: any[] = [];
                const order = (n: any): any => output.push(n);
                let { [order(0)]: { [order(2)]: z } = order(1), ...w } = {} as any;
                `, { target: ts.ScriptTarget.ES5 });
            assert.deepEqual(result.output, [0, 1, 2]);
        });
        it("ES2015", () => {
            const result = evaluator.evaluateTypeScript(`
                export const output: any[] = [];
                const order = (n: any): any => output.push(n);
                let { [order(0)]: { [order(2)]: z } = order(1), ...w } = {} as any;
                `, { target: ts.ScriptTarget.ES2015 });
            assert.deepEqual(result.output, [0, 1, 2]);
        });
    });
    describe("correct evaluation for nested rest assignment in destructured object", () => {
        it("ES5", () => {
            const result = evaluator.evaluateTypeScript(`
                let a: any, b: any, c: any = { x: { a: 1, y: 2 } }, d: any;
                ({ x: { a, ...b } = d } = c);
                export const output = { a, b };
            `, { target: ts.ScriptTarget.ES5 });
            assert.deepEqual(result.output, { a: 1, b: { y: 2 } });
        });
        it("ES2015", () => {
            const result = evaluator.evaluateTypeScript(`
                let a: any, b: any, c: any = { x: { a: 1, y: 2 } }, d: any;
                ({ x: { a, ...b } = d } = c);
                export const output = { a, b };
            `, { target: ts.ScriptTarget.ES2015 });
            assert.deepEqual(result.output, { a: 1, b: { y: 2 } });
        });
        it("ES2018", () => {
            const result = evaluator.evaluateTypeScript(`
                let a: any, b: any, c: any = { x: { a: 1, y: 2 } }, d: any;
                ({ x: { a, ...b } = d } = c);
                export const output = { a, b };
            `, { target: ts.ScriptTarget.ES2018 });
            assert.deepEqual(result.output, { a: 1, b: { y: 2 } });
        });
    });
});
