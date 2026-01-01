"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const notebookCommon_js_1 = require("../../common/notebookCommon.js");
/**
 * Return a set of ranges for the cells matching the given predicate
 */
function getRanges(cells, included) {
    const ranges = [];
    let currentRange;
    cells.forEach((cell, idx) => {
        if (included(cell)) {
            if (!currentRange) {
                currentRange = { start: idx, end: idx + 1 };
                ranges.push(currentRange);
            }
            else {
                currentRange.end = idx + 1;
            }
        }
        else {
            currentRange = undefined;
        }
    });
    return ranges;
}
suite('notebookBrowser', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suite('getRanges', function () {
        const predicate = (cell) => cell.cellKind === notebookCommon_js_1.CellKind.Code;
        test('all code', function () {
            const cells = [
                { cellKind: notebookCommon_js_1.CellKind.Code },
                { cellKind: notebookCommon_js_1.CellKind.Code },
            ];
            assert_1.default.deepStrictEqual(getRanges(cells, predicate), [{ start: 0, end: 2 }]);
        });
        test('none code', function () {
            const cells = [
                { cellKind: notebookCommon_js_1.CellKind.Markup },
                { cellKind: notebookCommon_js_1.CellKind.Markup },
            ];
            assert_1.default.deepStrictEqual(getRanges(cells, predicate), []);
        });
        test('start code', function () {
            const cells = [
                { cellKind: notebookCommon_js_1.CellKind.Code },
                { cellKind: notebookCommon_js_1.CellKind.Markup },
            ];
            assert_1.default.deepStrictEqual(getRanges(cells, predicate), [{ start: 0, end: 1 }]);
        });
        test('random', function () {
            const cells = [
                { cellKind: notebookCommon_js_1.CellKind.Code },
                { cellKind: notebookCommon_js_1.CellKind.Code },
                { cellKind: notebookCommon_js_1.CellKind.Markup },
                { cellKind: notebookCommon_js_1.CellKind.Code },
                { cellKind: notebookCommon_js_1.CellKind.Markup },
                { cellKind: notebookCommon_js_1.CellKind.Markup },
                { cellKind: notebookCommon_js_1.CellKind.Code },
            ];
            assert_1.default.deepStrictEqual(getRanges(cells, predicate), [{ start: 0, end: 2 }, { start: 3, end: 4 }, { start: 6, end: 7 }]);
        });
    });
});
