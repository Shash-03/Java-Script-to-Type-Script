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
const scmHistory_js_1 = require("../../browser/scmHistory.js");
const history_js_1 = require("../../common/history.js");
function toSCMHistoryItem(id, parentIds, references) {
    return { id, parentIds, subject: '', message: '', references };
}
suite('toISCMHistoryItemViewModelArray', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('empty graph', () => {
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)([]);
        assert.strictEqual(viewModels.length, 0);
    });
    /**
     *	* a
     */
    test('single commit', () => {
        const models = [
            toSCMHistoryItem('a', []),
        ];
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)(models);
        assert.strictEqual(viewModels.length, 1);
        assert.strictEqual(viewModels[0].inputSwimlanes.length, 0);
        assert.strictEqual(viewModels[0].outputSwimlanes.length, 0);
    });
    /**
     *	* a(b)
     *	* b(c)
     *	* c(d)
     *	* d(e)
     *	* e
     */
    test('linear graph', () => {
        const models = [
            toSCMHistoryItem('a', ['b']),
            toSCMHistoryItem('b', ['c']),
            toSCMHistoryItem('c', ['d']),
            toSCMHistoryItem('d', ['e']),
            toSCMHistoryItem('e', []),
        ];
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)(models);
        assert.strictEqual(viewModels.length, 5);
        // node a
        assert.strictEqual(viewModels[0].inputSwimlanes.length, 0);
        assert.strictEqual(viewModels[0].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[0].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[0].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        // node b
        assert.strictEqual(viewModels[1].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[1].inputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[1].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[1].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[1].outputSwimlanes[0].id, 'c');
        assert.strictEqual(viewModels[1].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        // node c
        assert.strictEqual(viewModels[2].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[2].inputSwimlanes[0].id, 'c');
        assert.strictEqual(viewModels[2].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[2].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[2].outputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[2].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        // node d
        assert.strictEqual(viewModels[3].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[3].inputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[3].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[3].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[3].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        // node e
        assert.strictEqual(viewModels[4].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[4].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[4].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[4].outputSwimlanes.length, 0);
    });
    /**
     *	* a(b)
     *	*   b(c,d)
     *	|\
     *	| * d(c)
     *	|/
     *	* c(e)
     *	* e(f)
     */
    test('merge commit (single commit in topic branch)', () => {
        const models = [
            toSCMHistoryItem('a', ['b']),
            toSCMHistoryItem('b', ['c', 'd']),
            toSCMHistoryItem('d', ['c']),
            toSCMHistoryItem('c', ['e']),
            toSCMHistoryItem('e', ['f']),
        ];
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)(models);
        assert.strictEqual(viewModels.length, 5);
        // node a
        assert.strictEqual(viewModels[0].inputSwimlanes.length, 0);
        assert.strictEqual(viewModels[0].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[0].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[0].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        // node b
        assert.strictEqual(viewModels[1].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[1].inputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[1].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[1].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[1].outputSwimlanes[0].id, 'c');
        assert.strictEqual(viewModels[1].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[1].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[1].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node d
        assert.strictEqual(viewModels[2].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[2].inputSwimlanes[0].id, 'c');
        assert.strictEqual(viewModels[2].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[2].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[2].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[2].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[2].outputSwimlanes[0].id, 'c');
        assert.strictEqual(viewModels[2].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[2].outputSwimlanes[1].id, 'c');
        assert.strictEqual(viewModels[2].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node c
        assert.strictEqual(viewModels[3].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[3].inputSwimlanes[0].id, 'c');
        assert.strictEqual(viewModels[3].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[3].inputSwimlanes[1].id, 'c');
        assert.strictEqual(viewModels[3].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[3].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[3].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        // node e
        assert.strictEqual(viewModels[4].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[4].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[4].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[4].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[4].outputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[4].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
    });
    /**
     *	* a(b,c)
     *	|\
     *	| * c(d)
     *	* | b(e)
     *	* | e(f)
     *	* | f(d)
     *	|/
     *	* d(g)
     */
    test('merge commit (multiple commits in topic branch)', () => {
        const models = [
            toSCMHistoryItem('a', ['b', 'c']),
            toSCMHistoryItem('c', ['d']),
            toSCMHistoryItem('b', ['e']),
            toSCMHistoryItem('e', ['f']),
            toSCMHistoryItem('f', ['d']),
            toSCMHistoryItem('d', ['g']),
        ];
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)(models);
        assert.strictEqual(viewModels.length, 6);
        // node a
        assert.strictEqual(viewModels[0].inputSwimlanes.length, 0);
        assert.strictEqual(viewModels[0].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[0].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[0].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[0].outputSwimlanes[1].id, 'c');
        assert.strictEqual(viewModels[0].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node c
        assert.strictEqual(viewModels[1].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[1].inputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[1].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[1].inputSwimlanes[1].id, 'c');
        assert.strictEqual(viewModels[1].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[1].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[1].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[1].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[1].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[1].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node b
        assert.strictEqual(viewModels[2].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[2].inputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[2].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[2].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[2].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[2].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[2].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[2].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[2].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[2].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node e
        assert.strictEqual(viewModels[3].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[3].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[3].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[3].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[3].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[3].outputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[3].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[3].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[3].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node f
        assert.strictEqual(viewModels[4].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[4].inputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[4].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[4].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[4].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[4].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[4].outputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[4].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[4].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[4].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node d
        assert.strictEqual(viewModels[5].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[5].inputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[5].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[5].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[5].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[5].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[5].outputSwimlanes[0].id, 'g');
        assert.strictEqual(viewModels[5].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
    });
    /**
     * 	* a(b,c)
     * 	|\
     * 	| * c(b)
     * 	|/
     * 	* b(d,e)
     * 	|\
     * 	| * e(f)
     * 	| * f(g)
     * 	* | d(h)
     */
    test('create brach from merge commit', () => {
        const models = [
            toSCMHistoryItem('a', ['b', 'c']),
            toSCMHistoryItem('c', ['b']),
            toSCMHistoryItem('b', ['d', 'e']),
            toSCMHistoryItem('e', ['f']),
            toSCMHistoryItem('f', ['g']),
            toSCMHistoryItem('d', ['h']),
        ];
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)(models);
        assert.strictEqual(viewModels.length, 6);
        // node a
        assert.strictEqual(viewModels[0].inputSwimlanes.length, 0);
        assert.strictEqual(viewModels[0].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[0].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[0].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[0].outputSwimlanes[1].id, 'c');
        assert.strictEqual(viewModels[0].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node c
        assert.strictEqual(viewModels[1].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[1].inputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[1].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[1].inputSwimlanes[1].id, 'c');
        assert.strictEqual(viewModels[1].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[1].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[1].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[1].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[1].outputSwimlanes[1].id, 'b');
        assert.strictEqual(viewModels[1].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node b
        assert.strictEqual(viewModels[2].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[2].inputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[2].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[2].inputSwimlanes[1].id, 'b');
        assert.strictEqual(viewModels[2].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[2].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[2].outputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[2].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[2].outputSwimlanes[1].id, 'e');
        assert.strictEqual(viewModels[2].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[2]);
        // node e
        assert.strictEqual(viewModels[3].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[3].inputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[3].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[3].inputSwimlanes[1].id, 'e');
        assert.strictEqual(viewModels[3].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[2]);
        assert.strictEqual(viewModels[3].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[3].outputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[3].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[3].outputSwimlanes[1].id, 'f');
        assert.strictEqual(viewModels[3].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[2]);
        // node f
        assert.strictEqual(viewModels[4].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[4].inputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[4].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[4].inputSwimlanes[1].id, 'f');
        assert.strictEqual(viewModels[4].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[2]);
        assert.strictEqual(viewModels[4].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[4].outputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[4].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[4].outputSwimlanes[1].id, 'g');
        assert.strictEqual(viewModels[4].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[2]);
        // node d
        assert.strictEqual(viewModels[5].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[5].inputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[5].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[5].inputSwimlanes[1].id, 'g');
        assert.strictEqual(viewModels[5].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[2]);
        assert.strictEqual(viewModels[5].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[5].outputSwimlanes[0].id, 'h');
        assert.strictEqual(viewModels[5].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[5].outputSwimlanes[1].id, 'g');
        assert.strictEqual(viewModels[5].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[2]);
    });
    /**
     * 	* a(b,c)
     * 	|\
     * 	| * c(d)
     * 	* | b(e,f)
     * 	|\|
     * 	| |\
     * 	| | * f(g)
     * 	* | | e(g)
     * 	| * | d(g)
     * 	|/ /
     * 	| /
     * 	|/
     * 	* g(h)
     */
    test('create multiple branches from a commit', () => {
        const models = [
            toSCMHistoryItem('a', ['b', 'c']),
            toSCMHistoryItem('c', ['d']),
            toSCMHistoryItem('b', ['e', 'f']),
            toSCMHistoryItem('f', ['g']),
            toSCMHistoryItem('e', ['g']),
            toSCMHistoryItem('d', ['g']),
            toSCMHistoryItem('g', ['h']),
        ];
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)(models);
        assert.strictEqual(viewModels.length, 7);
        // node a
        assert.strictEqual(viewModels[0].inputSwimlanes.length, 0);
        assert.strictEqual(viewModels[0].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[0].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[0].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[0].outputSwimlanes[1].id, 'c');
        assert.strictEqual(viewModels[0].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node c
        assert.strictEqual(viewModels[1].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[1].inputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[1].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[1].inputSwimlanes[1].id, 'c');
        assert.strictEqual(viewModels[1].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[1].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[1].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[1].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[1].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[1].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        // node b
        assert.strictEqual(viewModels[2].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[2].inputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[2].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[2].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[2].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[2].outputSwimlanes.length, 3);
        assert.strictEqual(viewModels[2].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[2].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[2].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[2].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[2].outputSwimlanes[2].id, 'f');
        assert.strictEqual(viewModels[2].outputSwimlanes[2].color, scmHistory_js_1.colorRegistry[2]);
        // node f
        assert.strictEqual(viewModels[3].inputSwimlanes.length, 3);
        assert.strictEqual(viewModels[3].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[3].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[3].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[3].inputSwimlanes[2].id, 'f');
        assert.strictEqual(viewModels[3].inputSwimlanes[2].color, scmHistory_js_1.colorRegistry[2]);
        assert.strictEqual(viewModels[3].outputSwimlanes.length, 3);
        assert.strictEqual(viewModels[3].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[3].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[3].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[3].outputSwimlanes[2].id, 'g');
        assert.strictEqual(viewModels[3].outputSwimlanes[2].color, scmHistory_js_1.colorRegistry[2]);
        // node e
        assert.strictEqual(viewModels[4].inputSwimlanes.length, 3);
        assert.strictEqual(viewModels[4].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[4].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[4].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[4].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[4].inputSwimlanes[2].id, 'g');
        assert.strictEqual(viewModels[4].inputSwimlanes[2].color, scmHistory_js_1.colorRegistry[2]);
        assert.strictEqual(viewModels[4].outputSwimlanes.length, 3);
        assert.strictEqual(viewModels[4].outputSwimlanes[0].id, 'g');
        assert.strictEqual(viewModels[4].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[4].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[4].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[4].outputSwimlanes[2].id, 'g');
        assert.strictEqual(viewModels[4].outputSwimlanes[2].color, scmHistory_js_1.colorRegistry[2]);
        // node d
        assert.strictEqual(viewModels[5].inputSwimlanes.length, 3);
        assert.strictEqual(viewModels[5].inputSwimlanes[0].id, 'g');
        assert.strictEqual(viewModels[5].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[5].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[5].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[5].inputSwimlanes[2].id, 'g');
        assert.strictEqual(viewModels[5].inputSwimlanes[2].color, scmHistory_js_1.colorRegistry[2]);
        assert.strictEqual(viewModels[5].outputSwimlanes.length, 3);
        assert.strictEqual(viewModels[5].outputSwimlanes[0].id, 'g');
        assert.strictEqual(viewModels[5].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[5].outputSwimlanes[1].id, 'g');
        assert.strictEqual(viewModels[5].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[5].outputSwimlanes[2].id, 'g');
        assert.strictEqual(viewModels[5].outputSwimlanes[2].color, scmHistory_js_1.colorRegistry[2]);
        // node g
        assert.strictEqual(viewModels[6].inputSwimlanes.length, 3);
        assert.strictEqual(viewModels[6].inputSwimlanes[0].id, 'g');
        assert.strictEqual(viewModels[6].inputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[6].inputSwimlanes[1].id, 'g');
        assert.strictEqual(viewModels[6].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[1]);
        assert.strictEqual(viewModels[6].inputSwimlanes[2].id, 'g');
        assert.strictEqual(viewModels[6].inputSwimlanes[2].color, scmHistory_js_1.colorRegistry[2]);
        assert.strictEqual(viewModels[6].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[6].outputSwimlanes[0].id, 'h');
        assert.strictEqual(viewModels[6].outputSwimlanes[0].color, scmHistory_js_1.colorRegistry[0]);
    });
    /**
     * 	* a(b) [topic]
     * 	* b(c)
     * 	* c(d) [origin/topic]
     * 	* d(e)
     * 	* e(f,g)
     * 	|\
     * 	| * g(h) [origin/main]
     */
    test('graph with color map', () => {
        const models = [
            toSCMHistoryItem('a', ['b'], [{ id: 'topic', name: 'topic' }]),
            toSCMHistoryItem('b', ['c']),
            toSCMHistoryItem('c', ['d'], [{ id: 'origin/topic', name: 'origin/topic' }]),
            toSCMHistoryItem('d', ['e']),
            toSCMHistoryItem('e', ['f', 'g']),
            toSCMHistoryItem('g', ['h'], [{ id: 'origin/main', name: 'origin/main' }])
        ];
        const colorMap = new Map([
            ['topic', scmHistory_js_1.historyItemRefColor],
            ['origin/topic', scmHistory_js_1.historyItemRemoteRefColor],
            ['origin/main', scmHistory_js_1.historyItemBaseRefColor],
        ]);
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)(models, colorMap);
        assert.strictEqual(viewModels.length, 6);
        // node a
        assert.strictEqual(viewModels[0].inputSwimlanes.length, 0);
        assert.strictEqual(viewModels[0].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[0].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[0].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        // node b
        assert.strictEqual(viewModels[1].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[1].inputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[1].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[1].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[1].outputSwimlanes[0].id, 'c');
        assert.strictEqual(viewModels[1].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        // node c
        assert.strictEqual(viewModels[2].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[2].inputSwimlanes[0].id, 'c');
        assert.strictEqual(viewModels[2].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[2].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[2].outputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[2].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        // node d
        assert.strictEqual(viewModels[3].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[3].inputSwimlanes[0].id, 'd');
        assert.strictEqual(viewModels[3].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[3].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[3].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        // node e
        assert.strictEqual(viewModels[4].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[4].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[4].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[4].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[4].outputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[4].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[4].outputSwimlanes[1].id, 'g');
        assert.strictEqual(viewModels[4].outputSwimlanes[1].color, scmHistory_js_1.historyItemBaseRefColor);
        // node g
        assert.strictEqual(viewModels[5].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[5].inputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[5].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[5].inputSwimlanes[1].id, 'g');
        assert.strictEqual(viewModels[5].inputSwimlanes[1].color, scmHistory_js_1.historyItemBaseRefColor);
        assert.strictEqual(viewModels[5].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[5].outputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[5].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[5].outputSwimlanes[1].id, 'h');
        assert.strictEqual(viewModels[5].outputSwimlanes[1].color, scmHistory_js_1.historyItemBaseRefColor);
    });
    /**
     * 	* a(b) [origin/main]
     * 	* b(e)
     * 	| * c(d) [main]
     * 	| * d(e)
     * 	|/
     * 	* e(f)
     * 	* f(g)
    */
    test('graph with incoming/outgoing changes (remote ref first)', () => {
        const models = [
            toSCMHistoryItem('a', ['b'], [{ id: 'origin/main', name: 'origin/main' }]),
            toSCMHistoryItem('b', ['e']),
            toSCMHistoryItem('c', ['d'], [{ id: 'main', name: 'main' }]),
            toSCMHistoryItem('d', ['e']),
            toSCMHistoryItem('e', ['f']),
            toSCMHistoryItem('f', ['g']),
        ];
        const colorMap = new Map([
            ['origin/main', scmHistory_js_1.historyItemRemoteRefColor],
            ['main', scmHistory_js_1.historyItemRefColor]
        ]);
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)(models, colorMap, { id: 'main', name: 'main', revision: 'c' }, { id: 'origin/main', name: 'origin/main', revision: 'a' }, undefined, true, true, 'e');
        assert.strictEqual(viewModels.length, 8);
        // node a
        assert.strictEqual(viewModels[0].kind, 'node');
        assert.strictEqual(viewModels[0].inputSwimlanes.length, 0);
        assert.strictEqual(viewModels[0].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[0].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[0].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        // node b
        assert.strictEqual(viewModels[1].kind, 'node');
        assert.strictEqual(viewModels[1].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[1].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[1].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[1].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[1].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        // outgoing changes node
        assert.strictEqual(viewModels[2].kind, 'outgoing-changes');
        assert.strictEqual(viewModels[2].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[2].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[2].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[2].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[2].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[2].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[2].outputSwimlanes[1].id, 'c');
        assert.strictEqual(viewModels[2].outputSwimlanes[1].color, scmHistory_js_1.historyItemRefColor);
        // node c
        assert.strictEqual(viewModels[3].kind, 'HEAD');
        assert.strictEqual(viewModels[3].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[3].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[3].inputSwimlanes[1].id, 'c');
        assert.strictEqual(viewModels[3].inputSwimlanes[1].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[3].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[3].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[3].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[3].outputSwimlanes[1].color, scmHistory_js_1.historyItemRefColor);
        // node d
        assert.strictEqual(viewModels[4].kind, 'node');
        assert.strictEqual(viewModels[4].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[4].inputSwimlanes[0].id, history_js_1.SCMIncomingHistoryItemId);
        assert.strictEqual(viewModels[4].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[4].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[4].inputSwimlanes[1].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[4].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[4].outputSwimlanes[0].id, history_js_1.SCMIncomingHistoryItemId);
        assert.strictEqual(viewModels[4].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[4].outputSwimlanes[1].id, 'e');
        assert.strictEqual(viewModels[4].outputSwimlanes[1].color, scmHistory_js_1.historyItemRefColor);
        // incoming changes node
        assert.strictEqual(viewModels[5].kind, 'incoming-changes');
        assert.strictEqual(viewModels[5].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[5].inputSwimlanes[0].id, history_js_1.SCMIncomingHistoryItemId);
        assert.strictEqual(viewModels[5].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[5].inputSwimlanes[1].id, 'e');
        assert.strictEqual(viewModels[5].inputSwimlanes[1].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[5].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[5].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[5].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[5].outputSwimlanes[1].id, 'e');
        assert.strictEqual(viewModels[5].outputSwimlanes[1].color, scmHistory_js_1.historyItemRefColor);
        // node e
        assert.strictEqual(viewModels[6].kind, 'node');
        assert.strictEqual(viewModels[6].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[6].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[6].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[6].inputSwimlanes[1].id, 'e');
        assert.strictEqual(viewModels[6].inputSwimlanes[1].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[6].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[6].outputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[6].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        // node f
        assert.strictEqual(viewModels[7].kind, 'node');
        assert.strictEqual(viewModels[7].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[7].inputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[7].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[7].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[7].outputSwimlanes[0].id, 'g');
        assert.strictEqual(viewModels[7].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
    });
    /**
     * 	* a(b) [main]
     * 	* b(e)
     * 	| * c(d) [origin/main]
     * 	| * d(e)
     * 	|/
     * 	* e(f)
     * 	* f(g)
    */
    test('graph with incoming/outgoing changes (local ref first)', () => {
        const models = [
            toSCMHistoryItem('a', ['b'], [{ id: 'main', name: 'main' }]),
            toSCMHistoryItem('b', ['e']),
            toSCMHistoryItem('c', ['d'], [{ id: 'origin/main', name: 'origin/main' }]),
            toSCMHistoryItem('d', ['e']),
            toSCMHistoryItem('e', ['f']),
            toSCMHistoryItem('f', ['g']),
        ];
        const colorMap = new Map([
            ['origin/main', scmHistory_js_1.historyItemRemoteRefColor],
            ['main', scmHistory_js_1.historyItemRefColor]
        ]);
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)(models, colorMap, { id: 'main', name: 'main', revision: 'a' }, { id: 'origin/main', name: 'origin/main', revision: 'c' }, undefined, true, true, 'e');
        assert.strictEqual(viewModels.length, 8);
        // outgoing changes node
        assert.strictEqual(viewModels[0].kind, 'outgoing-changes');
        assert.strictEqual(viewModels[0].inputSwimlanes.length, 0);
        assert.strictEqual(viewModels[0].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[0].outputSwimlanes[0].id, 'a');
        assert.strictEqual(viewModels[0].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        // node a
        assert.strictEqual(viewModels[1].kind, 'HEAD');
        assert.strictEqual(viewModels[1].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[1].inputSwimlanes[0].id, 'a');
        assert.strictEqual(viewModels[1].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[1].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[1].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[1].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        // node b
        assert.strictEqual(viewModels[2].kind, 'node');
        assert.strictEqual(viewModels[2].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[2].inputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[2].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[2].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[2].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[2].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        // node c
        assert.strictEqual(viewModels[3].kind, 'node');
        assert.strictEqual(viewModels[3].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[3].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[3].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[3].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[3].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[3].outputSwimlanes[1].color, scmHistory_js_1.historyItemRemoteRefColor);
        // node d
        assert.strictEqual(viewModels[4].kind, 'node');
        assert.strictEqual(viewModels[4].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[4].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[4].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[4].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[4].inputSwimlanes[1].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[4].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[4].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[4].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[4].outputSwimlanes[1].id, history_js_1.SCMIncomingHistoryItemId);
        assert.strictEqual(viewModels[4].outputSwimlanes[1].color, scmHistory_js_1.historyItemRemoteRefColor);
        // incoming changes node
        assert.strictEqual(viewModels[5].kind, 'incoming-changes');
        assert.strictEqual(viewModels[5].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[5].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[5].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[5].inputSwimlanes[1].id, history_js_1.SCMIncomingHistoryItemId);
        assert.strictEqual(viewModels[5].inputSwimlanes[1].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[5].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[5].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[5].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[5].outputSwimlanes[1].id, 'e');
        assert.strictEqual(viewModels[5].outputSwimlanes[1].color, scmHistory_js_1.historyItemRemoteRefColor);
        // node e
        assert.strictEqual(viewModels[6].kind, 'node');
        assert.strictEqual(viewModels[6].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[6].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[6].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[6].inputSwimlanes[1].id, 'e');
        assert.strictEqual(viewModels[6].inputSwimlanes[1].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[6].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[6].outputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[6].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        // node f
        assert.strictEqual(viewModels[7].kind, 'node');
        assert.strictEqual(viewModels[7].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[7].inputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[7].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[7].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[7].outputSwimlanes[0].id, 'g');
        assert.strictEqual(viewModels[7].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
    });
    /**
     * 	* a(b) [origin/main]
     * 	* b(c,d)
     * 	|\
     * 	| * c(e) [main]
     * 	* | d(e)
     *  |/
     * 	* e(f)
     * 	* f(g)
    */
    test('graph with merged incoming changes', () => {
        const models = [
            toSCMHistoryItem('a', ['b'], [{ id: 'origin/main', name: 'origin/main' }]),
            toSCMHistoryItem('b', ['c', 'd']),
            toSCMHistoryItem('c', ['e'], [{ id: 'main', name: 'main' }]),
            toSCMHistoryItem('d', ['e']),
            toSCMHistoryItem('e', ['f']),
            toSCMHistoryItem('f', ['g']),
        ];
        const colorMap = new Map([
            ['origin/main', scmHistory_js_1.historyItemRemoteRefColor],
            ['main', scmHistory_js_1.historyItemRefColor]
        ]);
        const viewModels = (0, scmHistory_js_1.toISCMHistoryItemViewModelArray)(models, colorMap, { id: 'main', name: 'main', revision: 'c' }, { id: 'origin/main', name: 'origin/main', revision: 'a' }, undefined, true, true, 'c');
        assert.strictEqual(viewModels.length, 6);
        // node a
        assert.strictEqual(viewModels[0].kind, 'node');
        assert.strictEqual(viewModels[0].inputSwimlanes.length, 0);
        assert.strictEqual(viewModels[0].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[0].outputSwimlanes[0].id, 'b');
        assert.strictEqual(viewModels[0].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        // node b
        assert.strictEqual(viewModels[1].kind, 'node');
        assert.strictEqual(viewModels[1].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[1].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[1].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[1].outputSwimlanes[0].id, 'c');
        assert.strictEqual(viewModels[1].outputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[1].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[1].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[0]);
        // node c
        assert.strictEqual(viewModels[2].kind, 'HEAD');
        assert.strictEqual(viewModels[2].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[2].inputSwimlanes[0].id, 'c');
        assert.strictEqual(viewModels[2].inputSwimlanes[0].color, scmHistory_js_1.historyItemRemoteRefColor);
        assert.strictEqual(viewModels[2].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[2].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[2].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[2].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[2].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[2].outputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[2].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[0]);
        // node d
        assert.strictEqual(viewModels[3].kind, 'node');
        assert.strictEqual(viewModels[3].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[3].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[3].inputSwimlanes[1].id, 'd');
        assert.strictEqual(viewModels[3].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[3].outputSwimlanes.length, 2);
        assert.strictEqual(viewModels[3].outputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[3].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[3].outputSwimlanes[1].id, 'e');
        assert.strictEqual(viewModels[3].outputSwimlanes[1].color, scmHistory_js_1.colorRegistry[0]);
        // node e
        assert.strictEqual(viewModels[4].kind, 'node');
        assert.strictEqual(viewModels[4].inputSwimlanes.length, 2);
        assert.strictEqual(viewModels[4].inputSwimlanes[0].id, 'e');
        assert.strictEqual(viewModels[4].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[4].inputSwimlanes[1].id, 'e');
        assert.strictEqual(viewModels[4].inputSwimlanes[1].color, scmHistory_js_1.colorRegistry[0]);
        assert.strictEqual(viewModels[4].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[4].outputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[4].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        // node f
        assert.strictEqual(viewModels[5].kind, 'node');
        assert.strictEqual(viewModels[5].inputSwimlanes.length, 1);
        assert.strictEqual(viewModels[5].inputSwimlanes[0].id, 'f');
        assert.strictEqual(viewModels[5].inputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
        assert.strictEqual(viewModels[5].outputSwimlanes.length, 1);
        assert.strictEqual(viewModels[5].outputSwimlanes[0].id, 'g');
        assert.strictEqual(viewModels[5].outputSwimlanes[0].color, scmHistory_js_1.historyItemRefColor);
    });
});
