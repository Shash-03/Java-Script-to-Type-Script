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
const utils_js_1 = require("../../../../base/test/common/utils.js");
const extHostTypeConverters_js_1 = require("../../common/extHostTypeConverters.js");
const extHostTypes_js_1 = require("../../common/extHostTypes.js");
suite('extHostTypeConverters', function () {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suite('IconPath', function () {
        suite('from', function () {
            test('undefined', function () {
                assert_1.default.strictEqual(extHostTypeConverters_js_1.IconPath.from(undefined), undefined);
            });
            test('ThemeIcon', function () {
                const themeIcon = new extHostTypes_js_1.ThemeIcon('account', new extHostTypes_js_1.ThemeColor('testing.iconForeground'));
                assert_1.default.strictEqual(extHostTypeConverters_js_1.IconPath.from(themeIcon), themeIcon);
            });
            test('URI', function () {
                const uri = uri_js_1.URI.parse('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
                assert_1.default.strictEqual(extHostTypeConverters_js_1.IconPath.from(uri), uri);
            });
            test('string', function () {
                const str = '/path/to/icon.png';
                // eslint-disable-next-line local/code-no-any-casts
                const r1 = extHostTypeConverters_js_1.IconPath.from(str);
                assert_1.default.ok(uri_js_1.URI.isUri(r1));
                assert_1.default.strictEqual(r1.scheme, 'file');
                assert_1.default.strictEqual(r1.path, str);
            });
            test('dark only', function () {
                const input = { dark: uri_js_1.URI.file('/path/to/dark.png') };
                // eslint-disable-next-line local/code-no-any-casts
                const result = extHostTypeConverters_js_1.IconPath.from(input);
                assert_1.default.strictEqual(typeof result, 'object');
                assert_1.default.ok('light' in result && 'dark' in result);
                assert_1.default.ok(uri_js_1.URI.isUri(result.light));
                assert_1.default.ok(uri_js_1.URI.isUri(result.dark));
                assert_1.default.strictEqual(result.dark.toString(), input.dark.toString());
                assert_1.default.strictEqual(result.light.toString(), input.dark.toString());
            });
            test('dark/light', function () {
                const input = { light: uri_js_1.URI.file('/path/to/light.png'), dark: uri_js_1.URI.file('/path/to/dark.png') };
                const result = extHostTypeConverters_js_1.IconPath.from(input);
                assert_1.default.strictEqual(typeof result, 'object');
                assert_1.default.ok('light' in result && 'dark' in result);
                assert_1.default.ok(uri_js_1.URI.isUri(result.light));
                assert_1.default.ok(uri_js_1.URI.isUri(result.dark));
                assert_1.default.strictEqual(result.dark.toString(), input.dark.toString());
                assert_1.default.strictEqual(result.light.toString(), input.light.toString());
            });
            test('dark/light strings', function () {
                const input = { light: '/path/to/light.png', dark: '/path/to/dark.png' };
                // eslint-disable-next-line local/code-no-any-casts
                const result = extHostTypeConverters_js_1.IconPath.from(input);
                assert_1.default.strictEqual(typeof result, 'object');
                assert_1.default.ok('light' in result && 'dark' in result);
                assert_1.default.ok(uri_js_1.URI.isUri(result.light));
                assert_1.default.ok(uri_js_1.URI.isUri(result.dark));
                assert_1.default.strictEqual(result.dark.path, input.dark);
                assert_1.default.strictEqual(result.light.path, input.light);
            });
            test('invalid object', function () {
                const invalidObject = { foo: 'bar' };
                // eslint-disable-next-line local/code-no-any-casts
                const result = extHostTypeConverters_js_1.IconPath.from(invalidObject);
                assert_1.default.strictEqual(result, undefined);
            });
            test('light only', function () {
                const input = { light: uri_js_1.URI.file('/path/to/light.png') };
                // eslint-disable-next-line local/code-no-any-casts
                const result = extHostTypeConverters_js_1.IconPath.from(input);
                assert_1.default.strictEqual(result, undefined);
            });
        });
        suite('to', function () {
            test('undefined', function () {
                assert_1.default.strictEqual(extHostTypeConverters_js_1.IconPath.to(undefined), undefined);
            });
            test('ThemeIcon', function () {
                const themeIcon = new extHostTypes_js_1.ThemeIcon('account');
                assert_1.default.strictEqual(extHostTypeConverters_js_1.IconPath.to(themeIcon), themeIcon);
            });
            test('URI', function () {
                const uri = { scheme: 'data', path: 'image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==' };
                const result = extHostTypeConverters_js_1.IconPath.to(uri);
                assert_1.default.ok(uri_js_1.URI.isUri(result));
                assert_1.default.strictEqual(result.toString(), uri_js_1.URI.revive(uri).toString());
            });
            test('dark/light', function () {
                const input = {
                    light: { scheme: 'file', path: '/path/to/light.png' },
                    dark: { scheme: 'file', path: '/path/to/dark.png' }
                };
                const result = extHostTypeConverters_js_1.IconPath.to(input);
                assert_1.default.strictEqual(typeof result, 'object');
                assert_1.default.ok('light' in result && 'dark' in result);
                assert_1.default.ok(uri_js_1.URI.isUri(result.light));
                assert_1.default.ok(uri_js_1.URI.isUri(result.dark));
                assert_1.default.strictEqual(result.dark.toString(), uri_js_1.URI.revive(input.dark).toString());
                assert_1.default.strictEqual(result.light.toString(), uri_js_1.URI.revive(input.light).toString());
            });
        });
    });
});
