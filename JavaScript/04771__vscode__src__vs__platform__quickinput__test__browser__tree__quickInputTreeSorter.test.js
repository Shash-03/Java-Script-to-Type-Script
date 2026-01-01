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
const quickInputTreeSorter_js_1 = require("../../../browser/tree/quickInputTreeSorter.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
suite('QuickInputTreeSorter', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('sortByLabel property defaults to true', () => {
        const sorter = store.add(new quickInputTreeSorter_js_1.QuickInputTreeSorter());
        assert.strictEqual(sorter.sortByLabel, true);
    });
    test('sortByLabel property can be set to false', () => {
        const sorter = store.add(new quickInputTreeSorter_js_1.QuickInputTreeSorter());
        sorter.sortByLabel = false;
        assert.strictEqual(sorter.sortByLabel, false);
    });
    test('compare returns 0 when sortByLabel is false', () => {
        const sorter = store.add(new quickInputTreeSorter_js_1.QuickInputTreeSorter());
        sorter.sortByLabel = false;
        const item1 = { label: 'a' };
        const item2 = { label: 'b' };
        assert.strictEqual(sorter.compare(item1, item2), 0);
        assert.strictEqual(sorter.compare(item2, item1), 0);
        assert.strictEqual(sorter.compare(item1, item1), 0);
    });
    test('compare sorts by label alphabetically', () => {
        const sorter = store.add(new quickInputTreeSorter_js_1.QuickInputTreeSorter());
        const item1 = { label: 'a' };
        const item2 = { label: 'b' };
        const item3 = { label: 'c' };
        assert.strictEqual(sorter.compare(item1, item2), -1);
        assert.strictEqual(sorter.compare(item2, item1), 1);
        assert.strictEqual(sorter.compare(item1, item1), 0);
        assert.strictEqual(sorter.compare(item2, item3), -1);
        assert.strictEqual(sorter.compare(item3, item2), 1);
    });
    test('compare sorts by description when labels are equal', () => {
        const sorter = store.add(new quickInputTreeSorter_js_1.QuickInputTreeSorter());
        const item1 = { label: 'a', description: 'x' };
        const item2 = { label: 'a', description: 'y' };
        const item3 = { label: 'a', description: 'z' };
        const item4 = { label: 'a' };
        assert.strictEqual(sorter.compare(item1, item2), -1);
        assert.strictEqual(sorter.compare(item2, item1), 1);
        assert.strictEqual(sorter.compare(item2, item3), -1);
        assert.strictEqual(sorter.compare(item3, item2), 1);
        assert.strictEqual(sorter.compare(item1, item4), -1);
        assert.strictEqual(sorter.compare(item4, item1), 1);
        assert.strictEqual(sorter.compare(item4, item4), 0);
    });
    test('compare handles items with no description', () => {
        const sorter = store.add(new quickInputTreeSorter_js_1.QuickInputTreeSorter());
        const item1 = { label: 'a', description: 'desc' };
        const item2 = { label: 'b' };
        assert.strictEqual(sorter.compare(item1, item2), -1);
        assert.strictEqual(sorter.compare(item2, item1), 1);
    });
    test('compare handles empty labels', () => {
        const sorter = store.add(new quickInputTreeSorter_js_1.QuickInputTreeSorter());
        const item1 = { label: '' };
        const item2 = { label: 'a' };
        const item3 = { label: '' };
        assert.strictEqual(sorter.compare(item1, item2), -1);
        assert.strictEqual(sorter.compare(item2, item1), 1);
        assert.strictEqual(sorter.compare(item1, item3), 0);
    });
});
