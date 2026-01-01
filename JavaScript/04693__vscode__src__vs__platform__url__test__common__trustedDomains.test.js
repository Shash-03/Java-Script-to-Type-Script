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
const trustedDomains_js_1 = require("../../common/trustedDomains.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
suite('trustedDomains', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suite('isURLDomainTrusted', () => {
        test('localhost is always trusted', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('http://localhost:3000'), []), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('http://127.0.0.1:3000'), []), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('http://subdomain.localhost'), []), true);
        });
        test('wildcard (*) matches everything', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://example.com'), ['*']), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('http://anything.org'), ['*']), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://github.com/microsoft'), ['*']), true);
        });
        test('exact domain match', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://example.com'), ['https://example.com']), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://example.com/path'), ['https://example.com']), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('http://example.com'), ['https://example.com']), false);
        });
        test('subdomain wildcard matching', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://api.github.com'), ['https://*.github.com']), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://github.com'), ['https://*.github.com']), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://sub.api.github.com'), ['https://*.github.com']), true);
        });
        test('path matching', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://example.com/api/v1'), ['https://example.com/api/*']), true);
            // Path without trailing content doesn't match a wildcard pattern requiring more path segments
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://example.com/api'), ['https://example.com/api/*']), false);
        });
        test('scheme must match', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://example.com'), ['http://example.com']), false);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('http://example.com'), ['https://example.com']), false);
        });
        test('not trusted when no match', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://example.com'), ['https://other.com']), false);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://example.com'), []), false);
        });
        test('multiple trusted domains', () => {
            const trusted = ['https://github.com', 'https://microsoft.com'];
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://github.com'), trusted), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://microsoft.com'), trusted), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://google.com'), trusted), false);
        });
        test('case normalization for github', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://github.com/Microsoft/VSCode'), ['https://github.com/microsoft/vscode']), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isURLDomainTrusted)(uri_js_1.URI.parse('https://github.com/microsoft/vscode'), ['https://github.com/Microsoft/VSCode']), true);
        });
    });
    suite('normalizeURL', () => {
        test('normalizes github.com URLs to lowercase path', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.normalizeURL)('https://github.com/Microsoft/VSCode'), 'https://github.com/microsoft/vscode');
            assert_1.default.strictEqual((0, trustedDomains_js_1.normalizeURL)('https://github.com/OWNER/REPO'), 'https://github.com/owner/repo');
        });
        test('does not normalize non-github URLs', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.normalizeURL)('https://example.com/Path/To/Resource'), 'https://example.com/Path/To/Resource');
            assert_1.default.strictEqual((0, trustedDomains_js_1.normalizeURL)('https://microsoft.com/Products'), 'https://microsoft.com/Products');
        });
        test('handles URI objects', () => {
            const uri = uri_js_1.URI.parse('https://github.com/Microsoft/VSCode');
            assert_1.default.strictEqual((0, trustedDomains_js_1.normalizeURL)(uri), 'https://github.com/microsoft/vscode');
        });
        test('handles invalid URIs gracefully', () => {
            const result = (0, trustedDomains_js_1.normalizeURL)('not-a-valid-uri');
            assert_1.default.strictEqual(typeof result, 'string');
        });
    });
    suite('isLocalhostAuthority', () => {
        test('recognizes localhost', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('localhost'), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('localhost:3000'), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('localhost:8080'), true);
        });
        test('recognizes subdomains of localhost', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('subdomain.localhost'), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('api.localhost:3000'), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('a.b.c.localhost'), true);
        });
        test('recognizes 127.0.0.1', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('127.0.0.1'), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('127.0.0.1:3000'), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('127.0.0.1:8080'), true);
        });
        test('case insensitive for localhost', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('LOCALHOST'), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('LocalHost:3000'), true);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('SUB.LOCALHOST'), true);
        });
        test('does not match non-localhost authorities', () => {
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('example.com'), false);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('notlocalhost.com'), false);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('127.0.0.2'), false);
            assert_1.default.strictEqual((0, trustedDomains_js_1.isLocalhostAuthority)('192.168.1.1'), false);
        });
    });
});
