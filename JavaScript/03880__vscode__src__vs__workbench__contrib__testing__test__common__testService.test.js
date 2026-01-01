"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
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
const assert = __importStar(require("assert"));
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const testId_js_1 = require("../../common/testId.js");
const testService_js_1 = require("../../common/testService.js");
const testStubs_js_1 = require("./testStubs.js");
suite('Workbench - Test Service', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suite('simplifyTestsToExecute', () => {
        const tree1 = {
            a: {
                b1: {
                    c1: {
                        d: undefined
                    },
                    c2: {
                        d: undefined
                    },
                },
                b2: undefined,
            }
        };
        test('noop on single item', async () => {
            const c = await (0, testStubs_js_1.getInitializedMainTestCollection)((0, testStubs_js_1.makeSimpleStubTree)(tree1));
            const t = (0, testService_js_1.simplifyTestsToExecute)(c, [
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b1']).toString())
            ]);
            assert.deepStrictEqual(t.map(t => t.item.extId.toString()), [
                new testId_js_1.TestId(['ctrlId', 'a', 'b1']).toString()
            ]);
        });
        test('goes to common root 1', async () => {
            const c = await (0, testStubs_js_1.getInitializedMainTestCollection)((0, testStubs_js_1.makeSimpleStubTree)(tree1));
            const t = (0, testService_js_1.simplifyTestsToExecute)(c, [
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b1', 'c1', 'd']).toString()),
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b1', 'c2']).toString()),
            ]);
            assert.deepStrictEqual(t.map(t => t.item.extId.toString()), [
                new testId_js_1.TestId(['ctrlId', 'a', 'b1']).toString()
            ]);
        });
        test('goes to common root 2', async () => {
            const c = await (0, testStubs_js_1.getInitializedMainTestCollection)((0, testStubs_js_1.makeSimpleStubTree)(tree1));
            const t = (0, testService_js_1.simplifyTestsToExecute)(c, [
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b1', 'c1']).toString()),
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b1']).toString()),
            ]);
            assert.deepStrictEqual(t.map(t => t.item.extId.toString()), [
                new testId_js_1.TestId(['ctrlId', 'a', 'b1']).toString()
            ]);
        });
        test('goes to common root 3', async () => {
            const c = await (0, testStubs_js_1.getInitializedMainTestCollection)((0, testStubs_js_1.makeSimpleStubTree)(tree1));
            const t = (0, testService_js_1.simplifyTestsToExecute)(c, [
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b1', 'c1', 'd']).toString()),
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b1', 'c2']).toString()),
            ]);
            assert.deepStrictEqual(t.map(t => t.item.extId.toString()), [
                new testId_js_1.TestId(['ctrlId', 'a', 'b1']).toString()
            ]);
        });
        test('goes to common root 4', async () => {
            const c = await (0, testStubs_js_1.getInitializedMainTestCollection)((0, testStubs_js_1.makeSimpleStubTree)(tree1));
            const t = (0, testService_js_1.simplifyTestsToExecute)(c, [
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b2']).toString()),
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b1']).toString()),
            ]);
            assert.deepStrictEqual(t.map(t => t.item.extId.toString()), [
                new testId_js_1.TestId(['ctrlId']).toString()
            ]);
        });
        test('no-op divergent trees', async () => {
            const c = await (0, testStubs_js_1.getInitializedMainTestCollection)((0, testStubs_js_1.makeSimpleStubTree)(tree1));
            const t = (0, testService_js_1.simplifyTestsToExecute)(c, [
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b1', 'c2']).toString()),
                c.getNodeById(new testId_js_1.TestId(['ctrlId', 'a', 'b2']).toString()),
            ]);
            assert.deepStrictEqual(t.map(t => t.item.extId.toString()), [
                new testId_js_1.TestId(['ctrlId', 'a', 'b1', 'c2']).toString(),
                new testId_js_1.TestId(['ctrlId', 'a', 'b2']).toString(),
            ]);
        });
    });
});
