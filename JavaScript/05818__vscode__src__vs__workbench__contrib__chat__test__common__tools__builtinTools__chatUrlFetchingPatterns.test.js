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
const uri_js_1 = require("../../../../../../../base/common/uri.js");
const utils_js_1 = require("../../../../../../../base/test/common/utils.js");
const chatUrlFetchingPatterns_js_1 = require("../../../../common/tools/builtinTools/chatUrlFetchingPatterns.js");
suite('ChatUrlFetchingPatterns', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suite('extractUrlPatterns', () => {
        test('simple domain', () => {
            const url = uri_js_1.URI.parse('https://example.com');
            const patterns = (0, chatUrlFetchingPatterns_js_1.extractUrlPatterns)(url);
            assert_1.default.deepStrictEqual(patterns, [
                'https://example.com',
            ]);
        });
        test('subdomain', () => {
            const url = uri_js_1.URI.parse('https://api.example.com');
            const patterns = (0, chatUrlFetchingPatterns_js_1.extractUrlPatterns)(url);
            assert_1.default.deepStrictEqual(patterns, [
                'https://api.example.com',
                'https://*.example.com'
            ]);
        });
        test('multiple subdomains', () => {
            const url = uri_js_1.URI.parse('https://foo.bar.example.com/path');
            const patterns = (0, chatUrlFetchingPatterns_js_1.extractUrlPatterns)(url);
            assert_1.default.deepStrictEqual(patterns, [
                'https://foo.bar.example.com/path',
                'https://foo.bar.example.com',
                'https://*.bar.example.com',
                'https://*.example.com',
            ]);
        });
        test('with path', () => {
            const url = uri_js_1.URI.parse('https://example.com/api/v1/users');
            const patterns = (0, chatUrlFetchingPatterns_js_1.extractUrlPatterns)(url);
            assert_1.default.deepStrictEqual(patterns, [
                'https://example.com/api/v1/users',
                'https://example.com',
                'https://example.com/api/v1',
                'https://example.com/api',
            ]);
        });
        test('IP address - no wildcard subdomain', () => {
            const url = uri_js_1.URI.parse('https://192.168.1.1');
            const patterns = (0, chatUrlFetchingPatterns_js_1.extractUrlPatterns)(url);
            assert_1.default.strictEqual(patterns.filter(p => p.includes('*')).length, 0);
        });
        test('with query and fragment', () => {
            const url = uri_js_1.URI.parse('https://example.com/path?query=1#fragment');
            const patterns = (0, chatUrlFetchingPatterns_js_1.extractUrlPatterns)(url);
            assert_1.default.deepStrictEqual(patterns, [
                'https://example.com/path?query=1#fragment',
                'https://example.com',
            ]);
        });
    });
    suite('getPatternLabel', () => {
        test('removes https protocol', () => {
            const url = uri_js_1.URI.parse('https://example.com');
            const label = (0, chatUrlFetchingPatterns_js_1.getPatternLabel)(url, 'https://example.com');
            assert_1.default.strictEqual(label, 'example.com');
        });
        test('removes http protocol', () => {
            const url = uri_js_1.URI.parse('http://example.com');
            const label = (0, chatUrlFetchingPatterns_js_1.getPatternLabel)(url, 'http://example.com');
            assert_1.default.strictEqual(label, 'example.com');
        });
        test('removes trailing slashes', () => {
            const url = uri_js_1.URI.parse('https://example.com/');
            const label = (0, chatUrlFetchingPatterns_js_1.getPatternLabel)(url, 'https://example.com/');
            assert_1.default.strictEqual(label, 'example.com');
        });
        test('preserves path', () => {
            const url = uri_js_1.URI.parse('https://example.com/api/v1');
            const label = (0, chatUrlFetchingPatterns_js_1.getPatternLabel)(url, 'https://example.com/api/v1');
            assert_1.default.strictEqual(label, 'example.com/api/v1');
        });
    });
    suite('isUrlApproved', () => {
        test('exact match with boolean', () => {
            const url = uri_js_1.URI.parse('https://example.com');
            const approved = { 'https://example.com': true };
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, true), true);
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, false), true);
        });
        test('no match returns false', () => {
            const url = uri_js_1.URI.parse('https://example.com');
            const approved = { 'https://other.com': true };
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, true), false);
        });
        test('wildcard subdomain match', () => {
            const url = uri_js_1.URI.parse('https://api.example.com');
            const approved = { 'https://*.example.com': true };
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, true), true);
        });
        test('path wildcard match', () => {
            const url = uri_js_1.URI.parse('https://example.com/api/users');
            const approved = { 'https://example.com/api/*': true };
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, true), true);
        });
        test('granular settings - request approved', () => {
            const url = uri_js_1.URI.parse('https://example.com');
            const approved = {
                'https://example.com': { approveRequest: true, approveResponse: false }
            };
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, true), true);
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, false), false);
        });
        test('granular settings - response approved', () => {
            const url = uri_js_1.URI.parse('https://example.com');
            const approved = {
                'https://example.com': { approveRequest: false, approveResponse: true }
            };
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, true), false);
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, false), true);
        });
        test('granular settings - both approved', () => {
            const url = uri_js_1.URI.parse('https://example.com');
            const approved = {
                'https://example.com': { approveRequest: true, approveResponse: true }
            };
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, true), true);
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, false), true);
        });
        test('granular settings - missing property defaults to false', () => {
            const url = uri_js_1.URI.parse('https://example.com');
            const approved = {
                'https://example.com': { approveRequest: true }
            };
            assert_1.default.strictEqual((0, chatUrlFetchingPatterns_js_1.isUrlApproved)(url, approved, false), false);
        });
    });
    suite('getMatchingPattern', () => {
        test('exact match', () => {
            const url = uri_js_1.URI.parse('https://example.com/path');
            const approved = { 'https://example.com/path': true };
            const pattern = (0, chatUrlFetchingPatterns_js_1.getMatchingPattern)(url, approved);
            assert_1.default.strictEqual(pattern, 'https://example.com/path');
        });
        test('wildcard match', () => {
            const url = uri_js_1.URI.parse('https://api.example.com');
            const approved = { 'https://*.example.com': true };
            const pattern = (0, chatUrlFetchingPatterns_js_1.getMatchingPattern)(url, approved);
            assert_1.default.strictEqual(pattern, 'https://*.example.com');
        });
        test('no match returns undefined', () => {
            const url = uri_js_1.URI.parse('https://example.com');
            const approved = { 'https://other.com': true };
            const pattern = (0, chatUrlFetchingPatterns_js_1.getMatchingPattern)(url, approved);
            assert_1.default.strictEqual(pattern, undefined);
        });
        test('most specific match', () => {
            const url = uri_js_1.URI.parse('https://api.example.com/v1/users');
            const approved = {
                'https://*.example.com': true,
                'https://api.example.com': true,
                'https://api.example.com/v1/*': true
            };
            const pattern = (0, chatUrlFetchingPatterns_js_1.getMatchingPattern)(url, approved);
            assert_1.default.ok(pattern !== undefined);
        });
    });
});
