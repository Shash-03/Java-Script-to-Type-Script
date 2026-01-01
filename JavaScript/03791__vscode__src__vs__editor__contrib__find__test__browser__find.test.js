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
const position_js_1 = require("../../../../common/core/position.js");
const range_js_1 = require("../../../../common/core/range.js");
const findController_js_1 = require("../../browser/findController.js");
const testCodeEditor_js_1 = require("../../../../test/browser/testCodeEditor.js");
suite('Find', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('search string at position', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)([
            'ABC DEF',
            '0123 456'
        ], {}, (editor) => {
            // The cursor is at the very top, of the file, at the first ABC
            const searchStringAtTop = (0, findController_js_1.getSelectionSearchString)(editor);
            assert_1.default.strictEqual(searchStringAtTop, 'ABC');
            // Move cursor to the end of ABC
            editor.setPosition(new position_js_1.Position(1, 3));
            const searchStringAfterABC = (0, findController_js_1.getSelectionSearchString)(editor);
            assert_1.default.strictEqual(searchStringAfterABC, 'ABC');
            // Move cursor to DEF
            editor.setPosition(new position_js_1.Position(1, 5));
            const searchStringInsideDEF = (0, findController_js_1.getSelectionSearchString)(editor);
            assert_1.default.strictEqual(searchStringInsideDEF, 'DEF');
        });
    });
    test('search string with selection', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)([
            'ABC DEF',
            '0123 456'
        ], {}, (editor) => {
            // Select A of ABC
            editor.setSelection(new range_js_1.Range(1, 1, 1, 2));
            const searchStringSelectionA = (0, findController_js_1.getSelectionSearchString)(editor);
            assert_1.default.strictEqual(searchStringSelectionA, 'A');
            // Select BC of ABC
            editor.setSelection(new range_js_1.Range(1, 2, 1, 4));
            const searchStringSelectionBC = (0, findController_js_1.getSelectionSearchString)(editor);
            assert_1.default.strictEqual(searchStringSelectionBC, 'BC');
            // Select BC DE
            editor.setSelection(new range_js_1.Range(1, 2, 1, 7));
            const searchStringSelectionBCDE = (0, findController_js_1.getSelectionSearchString)(editor);
            assert_1.default.strictEqual(searchStringSelectionBCDE, 'BC DE');
        });
    });
    test('search string with multiline selection', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)([
            'ABC DEF',
            '0123 456'
        ], {}, (editor) => {
            // Select first line and newline
            editor.setSelection(new range_js_1.Range(1, 1, 2, 1));
            const searchStringSelectionWholeLine = (0, findController_js_1.getSelectionSearchString)(editor);
            assert_1.default.strictEqual(searchStringSelectionWholeLine, null);
            // Select first line and chunk of second
            editor.setSelection(new range_js_1.Range(1, 1, 2, 4));
            const searchStringSelectionTwoLines = (0, findController_js_1.getSelectionSearchString)(editor);
            assert_1.default.strictEqual(searchStringSelectionTwoLines, null);
            // Select end of first line newline and chunk of second
            editor.setSelection(new range_js_1.Range(1, 7, 2, 4));
            const searchStringSelectionSpanLines = (0, findController_js_1.getSelectionSearchString)(editor);
            assert_1.default.strictEqual(searchStringSelectionSpanLines, null);
        });
    });
});
