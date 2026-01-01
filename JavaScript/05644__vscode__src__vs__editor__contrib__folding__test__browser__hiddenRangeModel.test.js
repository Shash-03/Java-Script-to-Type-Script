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
const foldingModel_js_1 = require("../../browser/foldingModel.js");
const hiddenRangeModel_js_1 = require("../../browser/hiddenRangeModel.js");
const indentRangeProvider_js_1 = require("../../browser/indentRangeProvider.js");
const testTextModel_js_1 = require("../../../../test/common/testTextModel.js");
const foldingModel_test_js_1 = require("./foldingModel.test.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
suite('Hidden Range Model', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    function r(startLineNumber, endLineNumber) {
        return { startLineNumber, endLineNumber };
    }
    function assertRanges(actual, expectedRegions, message) {
        assert_1.default.deepStrictEqual(actual.map(r => ({ startLineNumber: r.startLineNumber, endLineNumber: r.endLineNumber })), expectedRegions, message);
    }
    test('hasRanges', () => {
        const lines = [
            /* 1*/ '/**',
            /* 2*/ ' * Comment',
            /* 3*/ ' */',
            /* 4*/ 'class A {',
            /* 5*/ '  void foo() {',
            /* 6*/ '    if (true) {',
            /* 7*/ '      //hello',
            /* 8*/ '    }',
            /* 9*/ '  }',
            /* 10*/ '}'
        ];
        const textModel = (0, testTextModel_js_1.createTextModel)(lines.join('\n'));
        const foldingModel = new foldingModel_js_1.FoldingModel(textModel, new foldingModel_test_js_1.TestDecorationProvider(textModel));
        const hiddenRangeModel = new hiddenRangeModel_js_1.HiddenRangeModel(foldingModel);
        try {
            assert_1.default.strictEqual(hiddenRangeModel.hasRanges(), false);
            const ranges = (0, indentRangeProvider_js_1.computeRanges)(textModel, false, undefined);
            foldingModel.update(ranges);
            foldingModel.toggleCollapseState([foldingModel.getRegionAtLine(1), foldingModel.getRegionAtLine(6)]);
            assertRanges(hiddenRangeModel.hiddenRanges, [r(2, 3), r(7, 7)]);
            assert_1.default.strictEqual(hiddenRangeModel.hasRanges(), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(1), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(2), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(3), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(4), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(5), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(6), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(7), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(8), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(9), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(10), false);
            foldingModel.toggleCollapseState([foldingModel.getRegionAtLine(4)]);
            assertRanges(hiddenRangeModel.hiddenRanges, [r(2, 3), r(5, 9)]);
            assert_1.default.strictEqual(hiddenRangeModel.hasRanges(), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(1), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(2), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(3), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(4), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(5), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(6), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(7), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(8), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(9), true);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(10), false);
            foldingModel.toggleCollapseState([foldingModel.getRegionAtLine(1), foldingModel.getRegionAtLine(6), foldingModel.getRegionAtLine(4)]);
            assertRanges(hiddenRangeModel.hiddenRanges, []);
            assert_1.default.strictEqual(hiddenRangeModel.hasRanges(), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(1), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(2), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(3), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(4), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(5), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(6), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(7), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(8), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(9), false);
            assert_1.default.strictEqual(hiddenRangeModel.isHidden(10), false);
        }
        finally {
            textModel.dispose();
            hiddenRangeModel.dispose();
        }
    });
});
