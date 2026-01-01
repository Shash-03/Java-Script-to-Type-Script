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
const offsetRange_js_1 = require("../../../common/core/ranges/offsetRange.js");
const abstractText_js_1 = require("../../../common/core/text/abstractText.js");
const random_js_1 = require("./random.js");
suite('TextEdit', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suite('inverse', () => {
        function runTest(seed) {
            const rand = random_js_1.Random.create(seed);
            const source = new abstractText_js_1.StringText(rand.nextMultiLineString(10, new offsetRange_js_1.OffsetRange(0, 10)));
            const edit = rand.nextTextEdit(source, rand.nextIntRange(1, 5));
            const invEdit = edit.inverse(source);
            const s1 = edit.apply(source);
            const s2 = invEdit.applyToString(s1);
            assert_1.default.deepStrictEqual(s2, source.value);
        }
        test.skip('brute-force', () => {
            for (let i = 0; i < 100000; i++) {
                runTest(i);
            }
        });
        for (let seed = 0; seed < 20; seed++) {
            test(`test ${seed}`, () => runTest(seed));
        }
    });
    suite('compose', () => {
        function runTest(seed) {
            const rand = random_js_1.Random.create(seed);
            const s0 = new abstractText_js_1.StringText(rand.nextMultiLineString(10, new offsetRange_js_1.OffsetRange(0, 10)));
            const edits1 = rand.nextTextEdit(s0, rand.nextIntRange(1, 4));
            const s1 = edits1.applyToString(s0.value);
            const s1Text = new abstractText_js_1.StringText(s1);
            const edits2 = rand.nextTextEdit(s1Text, rand.nextIntRange(1, 4));
            const s2 = edits2.applyToString(s1);
            const combinedEdits = edits1.compose(edits2);
            const s2C = combinedEdits.applyToString(s0.value);
            assert_1.default.strictEqual(s2C, s2);
        }
        test.skip('fuzz', function () {
            this.timeout(0);
            for (let i = 0; i < 1000000; i++) {
                runTest(i);
            }
        });
        for (let seed = 0; seed < 100; seed++) {
            test(`case ${seed}`, () => runTest(seed));
        }
    });
});
