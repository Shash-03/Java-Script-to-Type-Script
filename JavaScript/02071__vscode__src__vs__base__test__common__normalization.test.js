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
const normalization_js_1 = require("../../common/normalization.js");
const utils_js_1 = require("./utils.js");
suite('Normalization', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('tryNormalizeToBase', function () {
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('joào'), 'joao');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('joáo'), 'joao');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('joâo'), 'joao');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('joäo'), 'joao');
        // assert.strictEqual(strings.tryNormalizeToBase('joæo'), 'joao'); // not an accent
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('joão'), 'joao');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('joåo'), 'joao');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('joåo'), 'joao');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('joāo'), 'joao');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('fôo'), 'foo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('föo'), 'foo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('fòo'), 'foo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('fóo'), 'foo');
        // assert.strictEqual(strings.tryNormalizeToBase('fœo'), 'foo');
        // assert.strictEqual(strings.tryNormalizeToBase('føo'), 'foo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('fōo'), 'foo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('fõo'), 'foo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('andrè'), 'andre');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('andré'), 'andre');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('andrê'), 'andre');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('andrë'), 'andre');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('andrē'), 'andre');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('andrė'), 'andre');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('andrę'), 'andre');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('hvîc'), 'hvic');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('hvïc'), 'hvic');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('hvíc'), 'hvic');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('hvīc'), 'hvic');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('hvįc'), 'hvic');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('hvìc'), 'hvic');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('ûdo'), 'udo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('üdo'), 'udo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('ùdo'), 'udo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('údo'), 'udo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('ūdo'), 'udo');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('heÿ'), 'hey');
        // assert.strictEqual(strings.tryNormalizeToBase('gruß'), 'grus');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('gruś'), 'grus');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('gruš'), 'grus');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('çool'), 'cool');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('ćool'), 'cool');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('čool'), 'cool');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('ñice'), 'nice');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('ńice'), 'nice');
        // Different cases
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('CAFÉ'), 'cafe');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('Café'), 'cafe');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('café'), 'cafe');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('JOÃO'), 'joao');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('João'), 'joao');
        // Mixed cases with accents
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('CaFé'), 'cafe');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('JoÃo'), 'joao');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('AnDrÉ'), 'andre');
        // Precomposed accents
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('\u00E9'), 'e');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('\u00E0'), 'a');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('caf\u00E9'), 'cafe');
        // Base + combining accents - lower only
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('\u0065\u0301'), '\u0065\u0301');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('Ã\u0061\u0300'), 'ã\u0061\u0300');
        assert_1.default.strictEqual((0, normalization_js_1.tryNormalizeToBase)('CaF\u0065\u0301'), 'caf\u0065\u0301');
    });
});
