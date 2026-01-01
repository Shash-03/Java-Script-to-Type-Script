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
const hash_js_1 = require("../../common/hash.js");
const utils_js_1 = require("../common/utils.js");
suite('Hash', () => {
    test('string', () => {
        assert_1.default.strictEqual((0, hash_js_1.hash)('hello'), (0, hash_js_1.hash)('hello'));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)('hello'), (0, hash_js_1.hash)('world'));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)('hello'), (0, hash_js_1.hash)('olleh'));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)('hello'), (0, hash_js_1.hash)('Hello'));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)('hello'), (0, hash_js_1.hash)('Hello '));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)('h'), (0, hash_js_1.hash)('H'));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)('-'), (0, hash_js_1.hash)('_'));
    });
    test('number', () => {
        assert_1.default.strictEqual((0, hash_js_1.hash)(1), (0, hash_js_1.hash)(1));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)(0), (0, hash_js_1.hash)(1));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)(1), (0, hash_js_1.hash)(-1));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)(0x12345678), (0, hash_js_1.hash)(0x123456789));
    });
    test('boolean', () => {
        assert_1.default.strictEqual((0, hash_js_1.hash)(true), (0, hash_js_1.hash)(true));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)(true), (0, hash_js_1.hash)(false));
    });
    test('array', () => {
        assert_1.default.strictEqual((0, hash_js_1.hash)([1, 2, 3]), (0, hash_js_1.hash)([1, 2, 3]));
        assert_1.default.strictEqual((0, hash_js_1.hash)(['foo', 'bar']), (0, hash_js_1.hash)(['foo', 'bar']));
        assert_1.default.strictEqual((0, hash_js_1.hash)([]), (0, hash_js_1.hash)([]));
        assert_1.default.strictEqual((0, hash_js_1.hash)([]), (0, hash_js_1.hash)(new Array()));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)(['foo', 'bar']), (0, hash_js_1.hash)(['bar', 'foo']));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)(['foo', 'bar']), (0, hash_js_1.hash)(['bar', 'foo', null]));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)(['foo', 'bar', null]), (0, hash_js_1.hash)(['bar', 'foo', null]));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)(['foo', 'bar']), (0, hash_js_1.hash)(['bar', 'foo', undefined]));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)(['foo', 'bar', undefined]), (0, hash_js_1.hash)(['bar', 'foo', undefined]));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)(['foo', 'bar', null]), (0, hash_js_1.hash)(['foo', 'bar', undefined]));
    });
    test('object', () => {
        assert_1.default.strictEqual((0, hash_js_1.hash)({}), (0, hash_js_1.hash)({}));
        assert_1.default.strictEqual((0, hash_js_1.hash)({}), (0, hash_js_1.hash)(Object.create(null)));
        assert_1.default.strictEqual((0, hash_js_1.hash)({ 'foo': 'bar' }), (0, hash_js_1.hash)({ 'foo': 'bar' }));
        assert_1.default.strictEqual((0, hash_js_1.hash)({ 'foo': 'bar', 'foo2': undefined }), (0, hash_js_1.hash)({ 'foo2': undefined, 'foo': 'bar' }));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)({ 'foo': 'bar' }), (0, hash_js_1.hash)({ 'foo': 'bar2' }));
        assert_1.default.notStrictEqual((0, hash_js_1.hash)({}), (0, hash_js_1.hash)([]));
    });
    test('array - unexpected collision', function () {
        const a = (0, hash_js_1.hash)([undefined, undefined, undefined, undefined, undefined]);
        const b = (0, hash_js_1.hash)([undefined, undefined, 'HHHHHH', [{ line: 0, character: 0 }, { line: 0, character: 0 }], undefined]);
        assert_1.default.notStrictEqual(a, b);
    });
    test('all different', () => {
        const candidates = [
            null, undefined, {}, [], 0, false, true, '', ' ', [null], [undefined], [undefined, undefined], { '': undefined }, { [' ']: undefined },
            'ab', 'ba', ['ab']
        ];
        const hashes = candidates.map(hash_js_1.hash);
        for (let i = 0; i < hashes.length; i++) {
            assert_1.default.strictEqual(hashes[i], (0, hash_js_1.hash)(candidates[i])); // verify that repeated invocation returns the same hash
            for (let k = i + 1; k < hashes.length; k++) {
                assert_1.default.notStrictEqual(hashes[i], hashes[k], `Same hash ${hashes[i]} for ${JSON.stringify(candidates[i])} and ${JSON.stringify(candidates[k])}`);
            }
        }
    });
    async function checkSHA1(str, expected) {
        // Test with StringSHA1
        const hash = new hash_js_1.StringSHA1();
        hash.update(str);
        let actual = hash.digest();
        assert_1.default.strictEqual(actual, expected);
        // Test with crypto.subtle
        actual = await (0, hash_js_1.hashAsync)(str);
        assert_1.default.strictEqual(actual, expected);
    }
    test('sha1-1', () => {
        return checkSHA1('\udd56', '9bdb77276c1852e1fb067820472812fcf6084024');
    });
    test('sha1-2', () => {
        return checkSHA1('\udb52', '9bdb77276c1852e1fb067820472812fcf6084024');
    });
    test('sha1-3', () => {
        return checkSHA1('\uda02ꑍ', '9b483a471f22fe7e09d83f221871a987244bbd3f');
    });
    test('sha1-4', () => {
        return checkSHA1('hello', 'aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d');
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
