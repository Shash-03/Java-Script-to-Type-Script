"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importDefault(require("assert"));
const utils_js_1 = require("../../../../base/test/common/utils.js");
const position_js_1 = require("../../../common/core/position.js");
const range_js_1 = require("../../../common/core/range.js");
suite('Editor Core - Range', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('empty range', () => {
        const s = new range_js_1.Range(1, 1, 1, 1);
        assert_1.default.strictEqual(s.startLineNumber, 1);
        assert_1.default.strictEqual(s.startColumn, 1);
        assert_1.default.strictEqual(s.endLineNumber, 1);
        assert_1.default.strictEqual(s.endColumn, 1);
        assert_1.default.strictEqual(s.isEmpty(), true);
    });
    test('swap start and stop same line', () => {
        const s = new range_js_1.Range(1, 2, 1, 1);
        assert_1.default.strictEqual(s.startLineNumber, 1);
        assert_1.default.strictEqual(s.startColumn, 1);
        assert_1.default.strictEqual(s.endLineNumber, 1);
        assert_1.default.strictEqual(s.endColumn, 2);
        assert_1.default.strictEqual(s.isEmpty(), false);
    });
    test('swap start and stop', () => {
        const s = new range_js_1.Range(2, 1, 1, 2);
        assert_1.default.strictEqual(s.startLineNumber, 1);
        assert_1.default.strictEqual(s.startColumn, 2);
        assert_1.default.strictEqual(s.endLineNumber, 2);
        assert_1.default.strictEqual(s.endColumn, 1);
        assert_1.default.strictEqual(s.isEmpty(), false);
    });
    test('no swap same line', () => {
        const s = new range_js_1.Range(1, 1, 1, 2);
        assert_1.default.strictEqual(s.startLineNumber, 1);
        assert_1.default.strictEqual(s.startColumn, 1);
        assert_1.default.strictEqual(s.endLineNumber, 1);
        assert_1.default.strictEqual(s.endColumn, 2);
        assert_1.default.strictEqual(s.isEmpty(), false);
    });
    test('no swap', () => {
        const s = new range_js_1.Range(1, 1, 2, 1);
        assert_1.default.strictEqual(s.startLineNumber, 1);
        assert_1.default.strictEqual(s.startColumn, 1);
        assert_1.default.strictEqual(s.endLineNumber, 2);
        assert_1.default.strictEqual(s.endColumn, 1);
        assert_1.default.strictEqual(s.isEmpty(), false);
    });
    test('compareRangesUsingEnds', () => {
        let a, b;
        a = new range_js_1.Range(1, 1, 1, 3);
        b = new range_js_1.Range(1, 2, 1, 4);
        assert_1.default.ok(range_js_1.Range.compareRangesUsingEnds(a, b) < 0, 'a.start < b.start, a.end < b.end');
        a = new range_js_1.Range(1, 1, 1, 3);
        b = new range_js_1.Range(1, 1, 1, 4);
        assert_1.default.ok(range_js_1.Range.compareRangesUsingEnds(a, b) < 0, 'a.start = b.start, a.end < b.end');
        a = new range_js_1.Range(1, 2, 1, 3);
        b = new range_js_1.Range(1, 1, 1, 4);
        assert_1.default.ok(range_js_1.Range.compareRangesUsingEnds(a, b) < 0, 'a.start > b.start, a.end < b.end');
        a = new range_js_1.Range(1, 1, 1, 4);
        b = new range_js_1.Range(1, 2, 1, 4);
        assert_1.default.ok(range_js_1.Range.compareRangesUsingEnds(a, b) < 0, 'a.start < b.start, a.end = b.end');
        a = new range_js_1.Range(1, 1, 1, 4);
        b = new range_js_1.Range(1, 1, 1, 4);
        assert_1.default.ok(range_js_1.Range.compareRangesUsingEnds(a, b) === 0, 'a.start = b.start, a.end = b.end');
        a = new range_js_1.Range(1, 2, 1, 4);
        b = new range_js_1.Range(1, 1, 1, 4);
        assert_1.default.ok(range_js_1.Range.compareRangesUsingEnds(a, b) > 0, 'a.start > b.start, a.end = b.end');
        a = new range_js_1.Range(1, 1, 1, 5);
        b = new range_js_1.Range(1, 2, 1, 4);
        assert_1.default.ok(range_js_1.Range.compareRangesUsingEnds(a, b) > 0, 'a.start < b.start, a.end > b.end');
        a = new range_js_1.Range(1, 1, 2, 4);
        b = new range_js_1.Range(1, 1, 1, 4);
        assert_1.default.ok(range_js_1.Range.compareRangesUsingEnds(a, b) > 0, 'a.start = b.start, a.end > b.end');
        a = new range_js_1.Range(1, 2, 5, 1);
        b = new range_js_1.Range(1, 1, 1, 4);
        assert_1.default.ok(range_js_1.Range.compareRangesUsingEnds(a, b) > 0, 'a.start > b.start, a.end > b.end');
    });
    test('containsPosition', () => {
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsPosition(new position_js_1.Position(1, 3)), false);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsPosition(new position_js_1.Position(2, 1)), false);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsPosition(new position_js_1.Position(2, 2)), true);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsPosition(new position_js_1.Position(2, 3)), true);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsPosition(new position_js_1.Position(3, 1)), true);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsPosition(new position_js_1.Position(5, 9)), true);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsPosition(new position_js_1.Position(5, 10)), true);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsPosition(new position_js_1.Position(5, 11)), false);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsPosition(new position_js_1.Position(6, 1)), false);
    });
    test('containsRange', () => {
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsRange(new range_js_1.Range(1, 3, 2, 2)), false);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsRange(new range_js_1.Range(2, 1, 2, 2)), false);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsRange(new range_js_1.Range(2, 2, 5, 11)), false);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsRange(new range_js_1.Range(2, 2, 6, 1)), false);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsRange(new range_js_1.Range(5, 9, 6, 1)), false);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsRange(new range_js_1.Range(5, 10, 6, 1)), false);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsRange(new range_js_1.Range(2, 2, 5, 10)), true);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsRange(new range_js_1.Range(2, 3, 5, 9)), true);
        assert_1.default.strictEqual(new range_js_1.Range(2, 2, 5, 10).containsRange(new range_js_1.Range(3, 100, 4, 100)), true);
    });
    test('areIntersecting', () => {
        assert_1.default.strictEqual(range_js_1.Range.areIntersecting(new range_js_1.Range(2, 2, 3, 2), new range_js_1.Range(4, 2, 5, 2)), false);
        assert_1.default.strictEqual(range_js_1.Range.areIntersecting(new range_js_1.Range(4, 2, 5, 2), new range_js_1.Range(2, 2, 3, 2)), false);
        assert_1.default.strictEqual(range_js_1.Range.areIntersecting(new range_js_1.Range(4, 2, 5, 2), new range_js_1.Range(5, 2, 6, 2)), false);
        assert_1.default.strictEqual(range_js_1.Range.areIntersecting(new range_js_1.Range(5, 2, 6, 2), new range_js_1.Range(4, 2, 5, 2)), false);
        assert_1.default.strictEqual(range_js_1.Range.areIntersecting(new range_js_1.Range(2, 2, 2, 7), new range_js_1.Range(2, 4, 2, 6)), true);
        assert_1.default.strictEqual(range_js_1.Range.areIntersecting(new range_js_1.Range(2, 2, 2, 7), new range_js_1.Range(2, 4, 2, 9)), true);
        assert_1.default.strictEqual(range_js_1.Range.areIntersecting(new range_js_1.Range(2, 4, 2, 9), new range_js_1.Range(2, 2, 2, 7)), true);
    });
});
