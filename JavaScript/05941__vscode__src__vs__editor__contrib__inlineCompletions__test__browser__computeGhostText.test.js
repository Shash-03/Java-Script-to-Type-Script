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
const range_js_1 = require("../../../../common/core/range.js");
const textEdit_js_1 = require("../../../../common/core/edits/textEdit.js");
const testTextModel_js_1 = require("../../../../test/common/testTextModel.js");
const computeGhostText_js_1 = require("../../browser/model/computeGhostText.js");
suite('computeGhostText', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    function getOutput(text, suggestion) {
        const rangeStartOffset = text.indexOf('[');
        const rangeEndOffset = text.indexOf(']') - 1;
        const cleanedText = text.replace('[', '').replace(']', '');
        const tempModel = (0, testTextModel_js_1.createTextModel)(cleanedText);
        const range = range_js_1.Range.fromPositions(tempModel.getPositionAt(rangeStartOffset), tempModel.getPositionAt(rangeEndOffset));
        const options = ['prefix', 'subword'];
        // eslint-disable-next-line local/code-no-any-casts
        const result = {};
        for (const option of options) {
            result[option] = (0, computeGhostText_js_1.computeGhostText)(new textEdit_js_1.TextReplacement(range, suggestion), tempModel, option)?.render(cleanedText, true);
        }
        tempModel.dispose();
        if (new Set(Object.values(result)).size === 1) {
            return Object.values(result)[0];
        }
        return result;
    }
    test('Basic', () => {
        assert_1.default.deepStrictEqual(getOutput('[foo]baz', 'foobar'), 'foo[bar]baz');
        assert_1.default.deepStrictEqual(getOutput('[aaa]aaa', 'aaaaaa'), 'aaa[aaa]aaa');
        assert_1.default.deepStrictEqual(getOutput('[foo]baz', 'boobar'), undefined);
        assert_1.default.deepStrictEqual(getOutput('[foo]foo', 'foofoo'), 'foo[foo]foo');
        assert_1.default.deepStrictEqual(getOutput('foo[]', 'bar\nhello'), 'foo[bar\nhello]');
    });
    test('Empty ghost text', () => {
        assert_1.default.deepStrictEqual(getOutput('[foo]', 'foo'), 'foo');
    });
    test('Whitespace (indentation)', () => {
        assert_1.default.deepStrictEqual(getOutput('[ foo]', 'foobar'), ' foo[bar]');
        assert_1.default.deepStrictEqual(getOutput('[\tfoo]', 'foobar'), '\tfoo[bar]');
        assert_1.default.deepStrictEqual(getOutput('[\t foo]', '\tfoobar'), '	 foo[bar]');
        assert_1.default.deepStrictEqual(getOutput('[\tfoo]', '\t\tfoobar'), { prefix: undefined, subword: '\t[\t]foo[bar]' });
        assert_1.default.deepStrictEqual(getOutput('[\t]', '\t\tfoobar'), '\t[\tfoobar]');
        assert_1.default.deepStrictEqual(getOutput('\t[]', '\t'), '\t[\t]');
        assert_1.default.deepStrictEqual(getOutput('\t[\t]', ''), '\t\t');
        assert_1.default.deepStrictEqual(getOutput('[ ]', 'return 1'), ' [return 1]');
    });
    test('Whitespace (outside of indentation)', () => {
        assert_1.default.deepStrictEqual(getOutput('bar[ foo]', 'foobar'), undefined);
        assert_1.default.deepStrictEqual(getOutput('bar[\tfoo]', 'foobar'), undefined);
    });
    test('Unsupported Case', () => {
        assert_1.default.deepStrictEqual(getOutput('fo[o\n]', 'x\nbar'), undefined);
    });
    test('New Line', () => {
        assert_1.default.deepStrictEqual(getOutput('fo[o\n]', 'o\nbar'), 'foo\n[bar]');
    });
    test('Multi Part Diffing', () => {
        assert_1.default.deepStrictEqual(getOutput('foo[()]', '(x);'), { prefix: undefined, subword: 'foo([x])[;]' });
        assert_1.default.deepStrictEqual(getOutput('[\tfoo]', '\t\tfoobar'), { prefix: undefined, subword: '\t[\t]foo[bar]' });
        assert_1.default.deepStrictEqual(getOutput('[(y ===)]', '(y === 1) { f(); }'), { prefix: undefined, subword: '(y ===[ 1])[ { f(); }]' });
        assert_1.default.deepStrictEqual(getOutput('[(y ==)]', '(y === 1) { f(); }'), { prefix: undefined, subword: '(y ==[= 1])[ { f(); }]' });
        assert_1.default.deepStrictEqual(getOutput('[(y ==)]', '(y === 1) { f(); }'), { prefix: undefined, subword: '(y ==[= 1])[ { f(); }]' });
    });
    test('Multi Part Diffing 1', () => {
        assert_1.default.deepStrictEqual(getOutput('[if () ()]', 'if (1 == f()) ()'), { prefix: undefined, subword: 'if ([1 == f()]) ()' });
    });
    test('Multi Part Diffing 2', () => {
        assert_1.default.deepStrictEqual(getOutput('[)]', '())'), ({ prefix: undefined, subword: '[(])[)]' }));
        assert_1.default.deepStrictEqual(getOutput('[))]', '(())'), ({ prefix: undefined, subword: '[((]))' }));
    });
    test('Parenthesis Matching', () => {
        assert_1.default.deepStrictEqual(getOutput('[console.log()]', 'console.log({ label: "(" })'), {
            prefix: undefined,
            subword: 'console.log([{ label: "(" }])'
        });
    });
});
