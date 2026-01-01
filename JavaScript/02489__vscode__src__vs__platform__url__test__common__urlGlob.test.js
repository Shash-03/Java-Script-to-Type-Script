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
const uri_js_1 = require("../../../../base/common/uri.js");
const urlGlob_js_1 = require("../../common/urlGlob.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
suite('urlGlob', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suite('testUrlMatchesGlob', () => {
        test('exact match', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', 'https://example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('http://example.com', 'http://example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com/path', 'https://example.com/path'), true);
        });
        test('trailing slashes are ignored', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com/', 'https://example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', 'https://example.com/'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com//', 'https://example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com/path/', 'https://example.com/path'), true);
        });
        test('query and fragment are ignored', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com?query=value', 'https://example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com#fragment', 'https://example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com?query=value#fragment', 'https://example.com'), true);
        });
        test('scheme matching', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', 'https://example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('http://example.com', 'https://example.com'), false);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('ftp://example.com', 'https://example.com'), false);
        });
        test('glob without scheme assumes http/https', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', 'example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('http://example.com', 'example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('ftp://example.com', 'example.com'), false);
        });
        test('wildcard matching in path', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com/anything', 'https://example.com/*'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com/path/to/resource', 'https://example.com/*'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com/path/to/resource', 'https://example.com/path/*'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com/path/to/resource', 'https://example.com/path/*/resource'), true);
        });
        test('subdomain wildcard matching', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://sub.example.com', 'https://*.example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://sub.domain.example.com', 'https://*.example.com'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', 'https://*.example.com'), true);
            // *. matches any number of characters before the domain, including other domains
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://notexample.com', 'https://*.example.com'), true);
        });
        test('port matching', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com:8080', 'https://example.com:8080'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com:8080', 'https://example.com:9090'), false);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', 'https://example.com:8080'), false);
        });
        test('wildcard port matching', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com:8080', 'https://example.com:*'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com:9090', 'https://example.com:*'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', 'https://example.com:*'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com:8080/path', 'https://example.com:*/path'), true);
        });
        test('root path glob', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', 'https://example.com/'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com/', 'https://example.com/'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com/path', 'https://example.com/'), true);
        });
        test('mismatch cases', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com/path', 'https://example.com/other'), false);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', 'https://other.com'), false);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://sub.example.com', 'https://example.com'), false);
        });
        test('URI object input', () => {
            const uri = uri_js_1.URI.parse('https://example.com/path');
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)(uri, 'https://example.com/path'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)(uri, 'https://example.com/*'), true);
        });
        test('complex patterns', () => {
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://api.github.com/repos/microsoft/vscode', 'https://*.github.com/repos/*/*'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://github.com/microsoft/vscode', 'https://*.github.com/repos/*/*'), false);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://api.github.com:443/repos/microsoft/vscode', 'https://*.github.com:*/repos/*/*'), true);
        });
        test('edge cases', () => {
            // Wildcard after authority doesn't match without additional path
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', 'https://example.com*'), false);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com.extra', 'https://example.com*'), true);
            assert_1.default.strictEqual((0, urlGlob_js_1.testUrlMatchesGlob)('https://example.com', '*'), true);
        });
    });
});
