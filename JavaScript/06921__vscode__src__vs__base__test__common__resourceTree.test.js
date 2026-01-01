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
const resourceTree_js_1 = require("../../common/resourceTree.js");
const uri_js_1 = require("../../common/uri.js");
const utils_js_1 = require("./utils.js");
suite('ResourceTree', function () {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('ctor', function () {
        const tree = new resourceTree_js_1.ResourceTree(null);
        assert_1.default.strictEqual(tree.root.childrenCount, 0);
    });
    test('simple', function () {
        const tree = new resourceTree_js_1.ResourceTree(null);
        tree.add(uri_js_1.URI.file('/foo/bar.txt'), 'bar contents');
        assert_1.default.strictEqual(tree.root.childrenCount, 1);
        const foo = tree.root.get('foo');
        (0, assert_1.default)(foo);
        assert_1.default.strictEqual(foo.childrenCount, 1);
        const bar = foo.get('bar.txt');
        (0, assert_1.default)(bar);
        assert_1.default.strictEqual(bar.element, 'bar contents');
        tree.add(uri_js_1.URI.file('/hello.txt'), 'hello contents');
        assert_1.default.strictEqual(tree.root.childrenCount, 2);
        let hello = tree.root.get('hello.txt');
        (0, assert_1.default)(hello);
        assert_1.default.strictEqual(hello.element, 'hello contents');
        tree.delete(uri_js_1.URI.file('/foo/bar.txt'));
        assert_1.default.strictEqual(tree.root.childrenCount, 1);
        hello = tree.root.get('hello.txt');
        (0, assert_1.default)(hello);
        assert_1.default.strictEqual(hello.element, 'hello contents');
    });
    test('folders with data', function () {
        const tree = new resourceTree_js_1.ResourceTree(null);
        assert_1.default.strictEqual(tree.root.childrenCount, 0);
        tree.add(uri_js_1.URI.file('/foo'), 'foo');
        assert_1.default.strictEqual(tree.root.childrenCount, 1);
        assert_1.default.strictEqual(tree.root.get('foo').element, 'foo');
        tree.add(uri_js_1.URI.file('/bar'), 'bar');
        assert_1.default.strictEqual(tree.root.childrenCount, 2);
        assert_1.default.strictEqual(tree.root.get('bar').element, 'bar');
        tree.add(uri_js_1.URI.file('/foo/file.txt'), 'file');
        assert_1.default.strictEqual(tree.root.childrenCount, 2);
        assert_1.default.strictEqual(tree.root.get('foo').element, 'foo');
        assert_1.default.strictEqual(tree.root.get('bar').element, 'bar');
        assert_1.default.strictEqual(tree.root.get('foo').get('file.txt').element, 'file');
        tree.delete(uri_js_1.URI.file('/foo'));
        assert_1.default.strictEqual(tree.root.childrenCount, 1);
        (0, assert_1.default)(!tree.root.get('foo'));
        assert_1.default.strictEqual(tree.root.get('bar').element, 'bar');
        tree.delete(uri_js_1.URI.file('/bar'));
        assert_1.default.strictEqual(tree.root.childrenCount, 0);
        (0, assert_1.default)(!tree.root.get('foo'));
        (0, assert_1.default)(!tree.root.get('bar'));
    });
});
