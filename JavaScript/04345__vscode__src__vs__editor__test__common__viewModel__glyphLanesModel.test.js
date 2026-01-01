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
const utils_js_1 = require("../../../../base/test/common/utils.js");
const glyphLanesModel_js_1 = require("../../../common/viewModel/glyphLanesModel.js");
const range_js_1 = require("../../../common/core/range.js");
const model_js_1 = require("../../../common/model.js");
suite('GlyphLanesModel', () => {
    let model;
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    const lineRange = (startLineNumber, endLineNumber) => new range_js_1.Range(startLineNumber, 1, endLineNumber, 1);
    const assertLines = (fromLine, n, expected) => {
        const result = [];
        for (let i = 0; i < n; i++) {
            result.push(model.getLanesAtLine(fromLine + i));
        }
        assert_1.default.deepStrictEqual(result, expected, `fromLine: ${fromLine}, n: ${n}`);
    };
    setup(() => {
        model = new glyphLanesModel_js_1.GlyphMarginLanesModel(10);
    });
    test('handles empty', () => {
        assert_1.default.equal(model.requiredLanes, 1);
        assertLines(1, 1, [
            [model_js_1.GlyphMarginLane.Center],
        ]);
    });
    test('works with a single line range', () => {
        model.push(model_js_1.GlyphMarginLane.Left, lineRange(2, 3));
        assert_1.default.equal(model.requiredLanes, 1);
        assertLines(1, 5, [
            [model_js_1.GlyphMarginLane.Center], // 1
            [model_js_1.GlyphMarginLane.Left], // 2
            [model_js_1.GlyphMarginLane.Left], // 3
            [model_js_1.GlyphMarginLane.Center], // 4
            [model_js_1.GlyphMarginLane.Center], // 5
        ]);
    });
    test('persists ranges', () => {
        model.push(model_js_1.GlyphMarginLane.Left, lineRange(2, 3), true);
        assert_1.default.equal(model.requiredLanes, 1);
        assertLines(1, 5, [
            [model_js_1.GlyphMarginLane.Left], // 1
            [model_js_1.GlyphMarginLane.Left], // 2
            [model_js_1.GlyphMarginLane.Left], // 3
            [model_js_1.GlyphMarginLane.Left], // 4
            [model_js_1.GlyphMarginLane.Left], // 5
        ]);
    });
    test('handles overlaps', () => {
        model.push(model_js_1.GlyphMarginLane.Left, lineRange(6, 9));
        model.push(model_js_1.GlyphMarginLane.Right, lineRange(5, 7));
        model.push(model_js_1.GlyphMarginLane.Center, lineRange(7, 8));
        assert_1.default.equal(model.requiredLanes, 3);
        assertLines(5, 6, [
            [model_js_1.GlyphMarginLane.Right], // 5
            [model_js_1.GlyphMarginLane.Left, model_js_1.GlyphMarginLane.Right], // 6
            [model_js_1.GlyphMarginLane.Left, model_js_1.GlyphMarginLane.Center, model_js_1.GlyphMarginLane.Right], // 7
            [model_js_1.GlyphMarginLane.Left, model_js_1.GlyphMarginLane.Center], // 8
            [model_js_1.GlyphMarginLane.Left], // 9
            [model_js_1.GlyphMarginLane.Center], // 10
        ]);
    });
});
