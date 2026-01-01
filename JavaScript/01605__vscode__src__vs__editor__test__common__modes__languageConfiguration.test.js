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
const encodedTokenAttributes_js_1 = require("../../../common/encodedTokenAttributes.js");
const languageConfiguration_js_1 = require("../../../common/languages/languageConfiguration.js");
const testLanguageConfigurationService_js_1 = require("./testLanguageConfigurationService.js");
suite('StandardAutoClosingPairConditional', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('Missing notIn', () => {
        const v = new languageConfiguration_js_1.StandardAutoClosingPairConditional({ open: '{', close: '}' });
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Other), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Comment), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.String), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.RegEx), true);
    });
    test('Empty notIn', () => {
        const v = new languageConfiguration_js_1.StandardAutoClosingPairConditional({ open: '{', close: '}', notIn: [] });
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Other), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Comment), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.String), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.RegEx), true);
    });
    test('Invalid notIn', () => {
        const v = new languageConfiguration_js_1.StandardAutoClosingPairConditional({ open: '{', close: '}', notIn: ['bla'] });
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Other), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Comment), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.String), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.RegEx), true);
    });
    test('notIn in strings', () => {
        const v = new languageConfiguration_js_1.StandardAutoClosingPairConditional({ open: '{', close: '}', notIn: ['string'] });
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Other), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Comment), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.String), false);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.RegEx), true);
    });
    test('notIn in comments', () => {
        const v = new languageConfiguration_js_1.StandardAutoClosingPairConditional({ open: '{', close: '}', notIn: ['comment'] });
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Other), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Comment), false);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.String), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.RegEx), true);
    });
    test('notIn in regex', () => {
        const v = new languageConfiguration_js_1.StandardAutoClosingPairConditional({ open: '{', close: '}', notIn: ['regex'] });
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Other), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Comment), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.String), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.RegEx), false);
    });
    test('notIn in strings nor comments', () => {
        const v = new languageConfiguration_js_1.StandardAutoClosingPairConditional({ open: '{', close: '}', notIn: ['string', 'comment'] });
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Other), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Comment), false);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.String), false);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.RegEx), true);
    });
    test('notIn in strings nor regex', () => {
        const v = new languageConfiguration_js_1.StandardAutoClosingPairConditional({ open: '{', close: '}', notIn: ['string', 'regex'] });
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Other), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Comment), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.String), false);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.RegEx), false);
    });
    test('notIn in comments nor regex', () => {
        const v = new languageConfiguration_js_1.StandardAutoClosingPairConditional({ open: '{', close: '}', notIn: ['comment', 'regex'] });
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Other), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Comment), false);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.String), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.RegEx), false);
    });
    test('notIn in strings, comments nor regex', () => {
        const v = new languageConfiguration_js_1.StandardAutoClosingPairConditional({ open: '{', close: '}', notIn: ['string', 'comment', 'regex'] });
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Other), true);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.Comment), false);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.String), false);
        assert_1.default.strictEqual(v.isOK(encodedTokenAttributes_js_1.StandardTokenType.RegEx), false);
    });
    test('language configurations priorities', () => {
        const languageConfigurationService = new testLanguageConfigurationService_js_1.TestLanguageConfigurationService();
        const id = 'testLang1';
        const d1 = languageConfigurationService.register(id, { comments: { lineComment: '1' } }, 100);
        const d2 = languageConfigurationService.register(id, { comments: { lineComment: '2' } }, 10);
        assert_1.default.strictEqual(languageConfigurationService.getLanguageConfiguration(id).comments?.lineCommentToken, '1');
        d1.dispose();
        d2.dispose();
        languageConfigurationService.dispose();
    });
});
