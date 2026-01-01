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
const platform_js_1 = require("../../common/platform.js");
const uri_js_1 = require("../../common/uri.js");
const utils_js_1 = require("./utils.js");
suite('URI', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('file#toString', () => {
        assert_1.default.strictEqual(uri_js_1.URI.file('c:/win/path').toString(), 'file:///c%3A/win/path');
        assert_1.default.strictEqual(uri_js_1.URI.file('C:/win/path').toString(), 'file:///c%3A/win/path');
        assert_1.default.strictEqual(uri_js_1.URI.file('c:/win/path/').toString(), 'file:///c%3A/win/path/');
        assert_1.default.strictEqual(uri_js_1.URI.file('/c:/win/path').toString(), 'file:///c%3A/win/path');
    });
    test('URI.file (win-special)', () => {
        if (platform_js_1.isWindows) {
            assert_1.default.strictEqual(uri_js_1.URI.file('c:\\win\\path').toString(), 'file:///c%3A/win/path');
            assert_1.default.strictEqual(uri_js_1.URI.file('c:\\win/path').toString(), 'file:///c%3A/win/path');
        }
        else {
            assert_1.default.strictEqual(uri_js_1.URI.file('c:\\win\\path').toString(), 'file:///c%3A%5Cwin%5Cpath');
            assert_1.default.strictEqual(uri_js_1.URI.file('c:\\win/path').toString(), 'file:///c%3A%5Cwin/path');
        }
    });
    test('file#fsPath (win-special)', () => {
        if (platform_js_1.isWindows) {
            assert_1.default.strictEqual(uri_js_1.URI.file('c:\\win\\path').fsPath, 'c:\\win\\path');
            assert_1.default.strictEqual(uri_js_1.URI.file('c:\\win/path').fsPath, 'c:\\win\\path');
            assert_1.default.strictEqual(uri_js_1.URI.file('c:/win/path').fsPath, 'c:\\win\\path');
            assert_1.default.strictEqual(uri_js_1.URI.file('c:/win/path/').fsPath, 'c:\\win\\path\\');
            assert_1.default.strictEqual(uri_js_1.URI.file('C:/win/path').fsPath, 'c:\\win\\path');
            assert_1.default.strictEqual(uri_js_1.URI.file('/c:/win/path').fsPath, 'c:\\win\\path');
            assert_1.default.strictEqual(uri_js_1.URI.file('./c/win/path').fsPath, '\\.\\c\\win\\path');
        }
        else {
            assert_1.default.strictEqual(uri_js_1.URI.file('c:/win/path').fsPath, 'c:/win/path');
            assert_1.default.strictEqual(uri_js_1.URI.file('c:/win/path/').fsPath, 'c:/win/path/');
            assert_1.default.strictEqual(uri_js_1.URI.file('C:/win/path').fsPath, 'c:/win/path');
            assert_1.default.strictEqual(uri_js_1.URI.file('/c:/win/path').fsPath, 'c:/win/path');
            assert_1.default.strictEqual(uri_js_1.URI.file('./c/win/path').fsPath, '/./c/win/path');
        }
    });
    test('URI#fsPath - no `fsPath` when no `path`', () => {
        const value = uri_js_1.URI.parse('file://%2Fhome%2Fticino%2Fdesktop%2Fcpluscplus%2Ftest.cpp');
        assert_1.default.strictEqual(value.authority, '/home/ticino/desktop/cpluscplus/test.cpp');
        assert_1.default.strictEqual(value.path, '/');
        if (platform_js_1.isWindows) {
            assert_1.default.strictEqual(value.fsPath, '\\');
        }
        else {
            assert_1.default.strictEqual(value.fsPath, '/');
        }
    });
    test('http#toString', () => {
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 'http', authority: 'www.example.com', path: '/my/path' }).toString(), 'http://www.example.com/my/path');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 'http', authority: 'www.example.com', path: '/my/path' }).toString(), 'http://www.example.com/my/path');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 'http', authority: 'www.EXAMPLE.com', path: '/my/path' }).toString(), 'http://www.example.com/my/path');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 'http', authority: '', path: 'my/path' }).toString(), 'http:/my/path');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 'http', authority: '', path: '/my/path' }).toString(), 'http:/my/path');
        //http://example.com/#test=true
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 'http', authority: 'example.com', path: '/', query: 'test=true' }).toString(), 'http://example.com/?test%3Dtrue');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 'http', authority: 'example.com', path: '/', query: '', fragment: 'test=true' }).toString(), 'http://example.com/#test%3Dtrue');
    });
    test('http#toString, encode=FALSE', () => {
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 'http', authority: 'example.com', path: '/', query: 'test=true' }).toString(true), 'http://example.com/?test=true');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 'http', authority: 'example.com', path: '/', query: '', fragment: 'test=true' }).toString(true), 'http://example.com/#test=true');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 'http', path: '/api/files/test.me', query: 't=1234' }).toString(true), 'http:/api/files/test.me?t=1234');
        const value = uri_js_1.URI.parse('file://shares/pröjects/c%23/#l12');
        assert_1.default.strictEqual(value.authority, 'shares');
        assert_1.default.strictEqual(value.path, '/pröjects/c#/');
        assert_1.default.strictEqual(value.fragment, 'l12');
        assert_1.default.strictEqual(value.toString(), 'file://shares/pr%C3%B6jects/c%23/#l12');
        assert_1.default.strictEqual(value.toString(true), 'file://shares/pröjects/c%23/#l12');
        const uri2 = uri_js_1.URI.parse(value.toString(true));
        const uri3 = uri_js_1.URI.parse(value.toString());
        assert_1.default.strictEqual(uri2.authority, uri3.authority);
        assert_1.default.strictEqual(uri2.path, uri3.path);
        assert_1.default.strictEqual(uri2.query, uri3.query);
        assert_1.default.strictEqual(uri2.fragment, uri3.fragment);
    });
    test('with, identity', () => {
        const uri = uri_js_1.URI.parse('foo:bar/path');
        let uri2 = uri.with(null);
        assert_1.default.ok(uri === uri2);
        uri2 = uri.with(undefined);
        assert_1.default.ok(uri === uri2);
        uri2 = uri.with({});
        assert_1.default.ok(uri === uri2);
        uri2 = uri.with({ scheme: 'foo', path: 'bar/path' });
        assert_1.default.ok(uri === uri2);
    });
    test('with, changes', () => {
        assert_1.default.strictEqual(uri_js_1.URI.parse('before:some/file/path').with({ scheme: 'after' }).toString(), 'after:some/file/path');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 's' }).with({ scheme: 'http', path: '/api/files/test.me', query: 't=1234' }).toString(), 'http:/api/files/test.me?t%3D1234');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 's' }).with({ scheme: 'http', authority: '', path: '/api/files/test.me', query: 't=1234', fragment: '' }).toString(), 'http:/api/files/test.me?t%3D1234');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 's' }).with({ scheme: 'https', authority: '', path: '/api/files/test.me', query: 't=1234', fragment: '' }).toString(), 'https:/api/files/test.me?t%3D1234');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 's' }).with({ scheme: 'HTTP', authority: '', path: '/api/files/test.me', query: 't=1234', fragment: '' }).toString(), 'HTTP:/api/files/test.me?t%3D1234');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 's' }).with({ scheme: 'HTTPS', authority: '', path: '/api/files/test.me', query: 't=1234', fragment: '' }).toString(), 'HTTPS:/api/files/test.me?t%3D1234');
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: 's' }).with({ scheme: 'boo', authority: '', path: '/api/files/test.me', query: 't=1234', fragment: '' }).toString(), 'boo:/api/files/test.me?t%3D1234');
    });
    test('with, remove components #8465', () => {
        assert_1.default.strictEqual(uri_js_1.URI.parse('scheme://authority/path').with({ authority: '' }).toString(), 'scheme:/path');
        assert_1.default.strictEqual(uri_js_1.URI.parse('scheme:/path').with({ authority: 'authority' }).with({ authority: '' }).toString(), 'scheme:/path');
        assert_1.default.strictEqual(uri_js_1.URI.parse('scheme:/path').with({ authority: 'authority' }).with({ authority: null }).toString(), 'scheme:/path');
        assert_1.default.strictEqual(uri_js_1.URI.parse('scheme:/path').with({ authority: 'authority' }).with({ path: '' }).toString(), 'scheme://authority');
        assert_1.default.strictEqual(uri_js_1.URI.parse('scheme:/path').with({ authority: 'authority' }).with({ path: null }).toString(), 'scheme://authority');
        assert_1.default.strictEqual(uri_js_1.URI.parse('scheme:/path').with({ authority: '' }).toString(), 'scheme:/path');
        assert_1.default.strictEqual(uri_js_1.URI.parse('scheme:/path').with({ authority: null }).toString(), 'scheme:/path');
    });
    test('with, validation', () => {
        const uri = uri_js_1.URI.parse('foo:bar/path');
        assert_1.default.throws(() => uri.with({ scheme: 'fai:l' }));
        assert_1.default.throws(() => uri.with({ scheme: 'fäil' }));
        assert_1.default.throws(() => uri.with({ authority: 'fail' }));
        assert_1.default.throws(() => uri.with({ path: '//fail' }));
    });
    test('parse', () => {
        let value = uri_js_1.URI.parse('http:/api/files/test.me?t=1234');
        assert_1.default.strictEqual(value.scheme, 'http');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '/api/files/test.me');
        assert_1.default.strictEqual(value.query, 't=1234');
        assert_1.default.strictEqual(value.fragment, '');
        value = uri_js_1.URI.parse('http://api/files/test.me?t=1234');
        assert_1.default.strictEqual(value.scheme, 'http');
        assert_1.default.strictEqual(value.authority, 'api');
        assert_1.default.strictEqual(value.path, '/files/test.me');
        assert_1.default.strictEqual(value.query, 't=1234');
        assert_1.default.strictEqual(value.fragment, '');
        value = uri_js_1.URI.parse('file:///c:/test/me');
        assert_1.default.strictEqual(value.scheme, 'file');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '/c:/test/me');
        assert_1.default.strictEqual(value.fragment, '');
        assert_1.default.strictEqual(value.query, '');
        assert_1.default.strictEqual(value.fsPath, platform_js_1.isWindows ? 'c:\\test\\me' : 'c:/test/me');
        value = uri_js_1.URI.parse('file://shares/files/c%23/p.cs');
        assert_1.default.strictEqual(value.scheme, 'file');
        assert_1.default.strictEqual(value.authority, 'shares');
        assert_1.default.strictEqual(value.path, '/files/c#/p.cs');
        assert_1.default.strictEqual(value.fragment, '');
        assert_1.default.strictEqual(value.query, '');
        assert_1.default.strictEqual(value.fsPath, platform_js_1.isWindows ? '\\\\shares\\files\\c#\\p.cs' : '//shares/files/c#/p.cs');
        value = uri_js_1.URI.parse('file:///c:/Source/Z%C3%BCrich%20or%20Zurich%20(%CB%88zj%CA%8A%C9%99r%C9%AAk,/Code/resources/app/plugins/c%23/plugin.json');
        assert_1.default.strictEqual(value.scheme, 'file');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '/c:/Source/Zürich or Zurich (ˈzjʊərɪk,/Code/resources/app/plugins/c#/plugin.json');
        assert_1.default.strictEqual(value.fragment, '');
        assert_1.default.strictEqual(value.query, '');
        value = uri_js_1.URI.parse('file:///c:/test %25/path');
        assert_1.default.strictEqual(value.scheme, 'file');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '/c:/test %/path');
        assert_1.default.strictEqual(value.fragment, '');
        assert_1.default.strictEqual(value.query, '');
        value = uri_js_1.URI.parse('inmemory:');
        assert_1.default.strictEqual(value.scheme, 'inmemory');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '');
        assert_1.default.strictEqual(value.query, '');
        assert_1.default.strictEqual(value.fragment, '');
        value = uri_js_1.URI.parse('foo:api/files/test');
        assert_1.default.strictEqual(value.scheme, 'foo');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, 'api/files/test');
        assert_1.default.strictEqual(value.query, '');
        assert_1.default.strictEqual(value.fragment, '');
        value = uri_js_1.URI.parse('file:?q');
        assert_1.default.strictEqual(value.scheme, 'file');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '/');
        assert_1.default.strictEqual(value.query, 'q');
        assert_1.default.strictEqual(value.fragment, '');
        value = uri_js_1.URI.parse('file:#d');
        assert_1.default.strictEqual(value.scheme, 'file');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '/');
        assert_1.default.strictEqual(value.query, '');
        assert_1.default.strictEqual(value.fragment, 'd');
        value = uri_js_1.URI.parse('f3ile:#d');
        assert_1.default.strictEqual(value.scheme, 'f3ile');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '');
        assert_1.default.strictEqual(value.query, '');
        assert_1.default.strictEqual(value.fragment, 'd');
        value = uri_js_1.URI.parse('foo+bar:path');
        assert_1.default.strictEqual(value.scheme, 'foo+bar');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, 'path');
        assert_1.default.strictEqual(value.query, '');
        assert_1.default.strictEqual(value.fragment, '');
        value = uri_js_1.URI.parse('foo-bar:path');
        assert_1.default.strictEqual(value.scheme, 'foo-bar');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, 'path');
        assert_1.default.strictEqual(value.query, '');
        assert_1.default.strictEqual(value.fragment, '');
        value = uri_js_1.URI.parse('foo.bar:path');
        assert_1.default.strictEqual(value.scheme, 'foo.bar');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, 'path');
        assert_1.default.strictEqual(value.query, '');
        assert_1.default.strictEqual(value.fragment, '');
    });
    test('parse, disallow //path when no authority', () => {
        assert_1.default.throws(() => uri_js_1.URI.parse('file:////shares/files/p.cs'));
    });
    test('URI#file, win-speciale', () => {
        if (platform_js_1.isWindows) {
            let value = uri_js_1.URI.file('c:\\test\\drive');
            assert_1.default.strictEqual(value.path, '/c:/test/drive');
            assert_1.default.strictEqual(value.toString(), 'file:///c%3A/test/drive');
            value = uri_js_1.URI.file('\\\\shäres\\path\\c#\\plugin.json');
            assert_1.default.strictEqual(value.scheme, 'file');
            assert_1.default.strictEqual(value.authority, 'shäres');
            assert_1.default.strictEqual(value.path, '/path/c#/plugin.json');
            assert_1.default.strictEqual(value.fragment, '');
            assert_1.default.strictEqual(value.query, '');
            assert_1.default.strictEqual(value.toString(), 'file://sh%C3%A4res/path/c%23/plugin.json');
            value = uri_js_1.URI.file('\\\\localhost\\c$\\GitDevelopment\\express');
            assert_1.default.strictEqual(value.scheme, 'file');
            assert_1.default.strictEqual(value.path, '/c$/GitDevelopment/express');
            assert_1.default.strictEqual(value.fsPath, '\\\\localhost\\c$\\GitDevelopment\\express');
            assert_1.default.strictEqual(value.query, '');
            assert_1.default.strictEqual(value.fragment, '');
            assert_1.default.strictEqual(value.toString(), 'file://localhost/c%24/GitDevelopment/express');
            value = uri_js_1.URI.file('c:\\test with %\\path');
            assert_1.default.strictEqual(value.path, '/c:/test with %/path');
            assert_1.default.strictEqual(value.toString(), 'file:///c%3A/test%20with%20%25/path');
            value = uri_js_1.URI.file('c:\\test with %25\\path');
            assert_1.default.strictEqual(value.path, '/c:/test with %25/path');
            assert_1.default.strictEqual(value.toString(), 'file:///c%3A/test%20with%20%2525/path');
            value = uri_js_1.URI.file('c:\\test with %25\\c#code');
            assert_1.default.strictEqual(value.path, '/c:/test with %25/c#code');
            assert_1.default.strictEqual(value.toString(), 'file:///c%3A/test%20with%20%2525/c%23code');
            value = uri_js_1.URI.file('\\\\shares');
            assert_1.default.strictEqual(value.scheme, 'file');
            assert_1.default.strictEqual(value.authority, 'shares');
            assert_1.default.strictEqual(value.path, '/'); // slash is always there
            value = uri_js_1.URI.file('\\\\shares\\');
            assert_1.default.strictEqual(value.scheme, 'file');
            assert_1.default.strictEqual(value.authority, 'shares');
            assert_1.default.strictEqual(value.path, '/');
        }
    });
    test('VSCode URI module\'s driveLetterPath regex is incorrect, #32961', function () {
        const uri = uri_js_1.URI.parse('file:///_:/path');
        assert_1.default.strictEqual(uri.fsPath, platform_js_1.isWindows ? '\\_:\\path' : '/_:/path');
    });
    test('URI#file, no path-is-uri check', () => {
        // we don't complain here
        const value = uri_js_1.URI.file('file://path/to/file');
        assert_1.default.strictEqual(value.scheme, 'file');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '/file://path/to/file');
    });
    test('URI#file, always slash', () => {
        let value = uri_js_1.URI.file('a.file');
        assert_1.default.strictEqual(value.scheme, 'file');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '/a.file');
        assert_1.default.strictEqual(value.toString(), 'file:///a.file');
        value = uri_js_1.URI.parse(value.toString());
        assert_1.default.strictEqual(value.scheme, 'file');
        assert_1.default.strictEqual(value.authority, '');
        assert_1.default.strictEqual(value.path, '/a.file');
        assert_1.default.strictEqual(value.toString(), 'file:///a.file');
    });
    test('URI.toString, only scheme and query', () => {
        const value = uri_js_1.URI.parse('stuff:?qüery');
        assert_1.default.strictEqual(value.toString(), 'stuff:?q%C3%BCery');
    });
    test('URI#toString, upper-case percent espaces', () => {
        const value = uri_js_1.URI.parse('file://sh%c3%a4res/path');
        assert_1.default.strictEqual(value.toString(), 'file://sh%C3%A4res/path');
    });
    test('URI#toString, lower-case windows drive letter', () => {
        assert_1.default.strictEqual(uri_js_1.URI.parse('untitled:c:/Users/jrieken/Code/abc.txt').toString(), 'untitled:c%3A/Users/jrieken/Code/abc.txt');
        assert_1.default.strictEqual(uri_js_1.URI.parse('untitled:C:/Users/jrieken/Code/abc.txt').toString(), 'untitled:c%3A/Users/jrieken/Code/abc.txt');
    });
    test('URI#toString, escape all the bits', () => {
        const value = uri_js_1.URI.file('/Users/jrieken/Code/_samples/18500/Mödel + Other Thîngß/model.js');
        assert_1.default.strictEqual(value.toString(), 'file:///Users/jrieken/Code/_samples/18500/M%C3%B6del%20%2B%20Other%20Th%C3%AEng%C3%9F/model.js');
    });
    test('URI#toString, don\'t encode port', () => {
        let value = uri_js_1.URI.parse('http://localhost:8080/far');
        assert_1.default.strictEqual(value.toString(), 'http://localhost:8080/far');
        value = uri_js_1.URI.from({ scheme: 'http', authority: 'löcalhost:8080', path: '/far', query: undefined, fragment: undefined });
        assert_1.default.strictEqual(value.toString(), 'http://l%C3%B6calhost:8080/far');
    });
    test('URI#toString, user information in authority', () => {
        let value = uri_js_1.URI.parse('http://foo:bar@localhost/far');
        assert_1.default.strictEqual(value.toString(), 'http://foo:bar@localhost/far');
        value = uri_js_1.URI.parse('http://foo@localhost/far');
        assert_1.default.strictEqual(value.toString(), 'http://foo@localhost/far');
        value = uri_js_1.URI.parse('http://foo:bAr@localhost:8080/far');
        assert_1.default.strictEqual(value.toString(), 'http://foo:bAr@localhost:8080/far');
        value = uri_js_1.URI.parse('http://foo@localhost:8080/far');
        assert_1.default.strictEqual(value.toString(), 'http://foo@localhost:8080/far');
        value = uri_js_1.URI.from({ scheme: 'http', authority: 'föö:bör@löcalhost:8080', path: '/far', query: undefined, fragment: undefined });
        assert_1.default.strictEqual(value.toString(), 'http://f%C3%B6%C3%B6:b%C3%B6r@l%C3%B6calhost:8080/far');
    });
    test('correctFileUriToFilePath2', () => {
        const test = (input, expected) => {
            const value = uri_js_1.URI.parse(input);
            assert_1.default.strictEqual(value.fsPath, expected, 'Result for ' + input);
            const value2 = uri_js_1.URI.file(value.fsPath);
            assert_1.default.strictEqual(value2.fsPath, expected, 'Result for ' + input);
            assert_1.default.strictEqual(value.toString(), value2.toString());
        };
        test('file:///c:/alex.txt', platform_js_1.isWindows ? 'c:\\alex.txt' : 'c:/alex.txt');
        test('file:///c:/Source/Z%C3%BCrich%20or%20Zurich%20(%CB%88zj%CA%8A%C9%99r%C9%AAk,/Code/resources/app/plugins', platform_js_1.isWindows ? 'c:\\Source\\Zürich or Zurich (ˈzjʊərɪk,\\Code\\resources\\app\\plugins' : 'c:/Source/Zürich or Zurich (ˈzjʊərɪk,/Code/resources/app/plugins');
        test('file://monacotools/folder/isi.txt', platform_js_1.isWindows ? '\\\\monacotools\\folder\\isi.txt' : '//monacotools/folder/isi.txt');
        test('file://monacotools1/certificates/SSL/', platform_js_1.isWindows ? '\\\\monacotools1\\certificates\\SSL\\' : '//monacotools1/certificates/SSL/');
    });
    test('URI - http, query & toString', function () {
        let uri = uri_js_1.URI.parse('https://go.microsoft.com/fwlink/?LinkId=518008');
        assert_1.default.strictEqual(uri.query, 'LinkId=518008');
        assert_1.default.strictEqual(uri.toString(true), 'https://go.microsoft.com/fwlink/?LinkId=518008');
        assert_1.default.strictEqual(uri.toString(), 'https://go.microsoft.com/fwlink/?LinkId%3D518008');
        let uri2 = uri_js_1.URI.parse(uri.toString());
        assert_1.default.strictEqual(uri2.query, 'LinkId=518008');
        assert_1.default.strictEqual(uri2.query, uri.query);
        uri = uri_js_1.URI.parse('https://go.microsoft.com/fwlink/?LinkId=518008&foö&ké¥=üü');
        assert_1.default.strictEqual(uri.query, 'LinkId=518008&foö&ké¥=üü');
        assert_1.default.strictEqual(uri.toString(true), 'https://go.microsoft.com/fwlink/?LinkId=518008&foö&ké¥=üü');
        assert_1.default.strictEqual(uri.toString(), 'https://go.microsoft.com/fwlink/?LinkId%3D518008%26fo%C3%B6%26k%C3%A9%C2%A5%3D%C3%BC%C3%BC');
        uri2 = uri_js_1.URI.parse(uri.toString());
        assert_1.default.strictEqual(uri2.query, 'LinkId=518008&foö&ké¥=üü');
        assert_1.default.strictEqual(uri2.query, uri.query);
        // #24849
        uri = uri_js_1.URI.parse('https://twitter.com/search?src=typd&q=%23tag');
        assert_1.default.strictEqual(uri.toString(true), 'https://twitter.com/search?src=typd&q=%23tag');
    });
    test('class URI cannot represent relative file paths #34449', function () {
        let path = '/foo/bar';
        assert_1.default.strictEqual(uri_js_1.URI.file(path).path, path);
        path = 'foo/bar';
        assert_1.default.strictEqual(uri_js_1.URI.file(path).path, '/foo/bar');
        path = './foo/bar';
        assert_1.default.strictEqual(uri_js_1.URI.file(path).path, '/./foo/bar'); // missing normalization
        const fileUri1 = uri_js_1.URI.parse(`file:foo/bar`);
        assert_1.default.strictEqual(fileUri1.path, '/foo/bar');
        assert_1.default.strictEqual(fileUri1.authority, '');
        const uri = fileUri1.toString();
        assert_1.default.strictEqual(uri, 'file:///foo/bar');
        const fileUri2 = uri_js_1.URI.parse(uri);
        assert_1.default.strictEqual(fileUri2.path, '/foo/bar');
        assert_1.default.strictEqual(fileUri2.authority, '');
    });
    test('Ctrl click to follow hash query param url gets urlencoded #49628', function () {
        let input = 'http://localhost:3000/#/foo?bar=baz';
        let uri = uri_js_1.URI.parse(input);
        assert_1.default.strictEqual(uri.toString(true), input);
        input = 'http://localhost:3000/foo?bar=baz';
        uri = uri_js_1.URI.parse(input);
        assert_1.default.strictEqual(uri.toString(true), input);
    });
    test('Unable to open \'%A0.txt\': URI malformed #76506', function () {
        let uri = uri_js_1.URI.file('/foo/%A0.txt');
        let uri2 = uri_js_1.URI.parse(uri.toString());
        assert_1.default.strictEqual(uri.scheme, uri2.scheme);
        assert_1.default.strictEqual(uri.path, uri2.path);
        uri = uri_js_1.URI.file('/foo/%2e.txt');
        uri2 = uri_js_1.URI.parse(uri.toString());
        assert_1.default.strictEqual(uri.scheme, uri2.scheme);
        assert_1.default.strictEqual(uri.path, uri2.path);
    });
    test('Bug in URI.isUri() that fails `thing` type comparison #114971', function () {
        const uri = uri_js_1.URI.file('/foo/bazz.txt');
        assert_1.default.strictEqual(uri_js_1.URI.isUri(uri), true);
        assert_1.default.strictEqual(uri_js_1.URI.isUri(uri.toJSON()), false);
        // fsPath -> getter
        assert_1.default.strictEqual(uri_js_1.URI.isUri({
            scheme: 'file',
            authority: '',
            path: '/foo/bazz.txt',
            get fsPath() { return '/foo/bazz.txt'; },
            query: '',
            fragment: '',
            with() { return this; },
            toString() { return ''; }
        }), true);
        // fsPath -> property
        assert_1.default.strictEqual(uri_js_1.URI.isUri({
            scheme: 'file',
            authority: '',
            path: '/foo/bazz.txt',
            fsPath: '/foo/bazz.txt',
            query: '',
            fragment: '',
            with() { return this; },
            toString() { return ''; }
        }), true);
        assert_1.default.strictEqual(uri_js_1.URI.isUri(1), false);
        assert_1.default.strictEqual(uri_js_1.URI.isUri('1'), false);
        assert_1.default.strictEqual(uri_js_1.URI.isUri('http://sample.com'), false);
        assert_1.default.strictEqual(uri_js_1.URI.isUri(null), false);
        assert_1.default.strictEqual(uri_js_1.URI.isUri(undefined), false);
    });
    test('isUriComponents', function () {
        assert_1.default.ok((0, uri_js_1.isUriComponents)(uri_js_1.URI.file('a')));
        assert_1.default.ok((0, uri_js_1.isUriComponents)(uri_js_1.URI.file('a').toJSON()));
        assert_1.default.ok((0, uri_js_1.isUriComponents)(uri_js_1.URI.file('')));
        assert_1.default.ok((0, uri_js_1.isUriComponents)(uri_js_1.URI.file('').toJSON()));
        assert_1.default.strictEqual((0, uri_js_1.isUriComponents)(1), false);
        assert_1.default.strictEqual((0, uri_js_1.isUriComponents)(true), false);
        assert_1.default.strictEqual((0, uri_js_1.isUriComponents)('true'), false);
        assert_1.default.strictEqual((0, uri_js_1.isUriComponents)({}), false);
        assert_1.default.strictEqual((0, uri_js_1.isUriComponents)({ scheme: '' }), true); // valid components but INVALID uri
        assert_1.default.strictEqual((0, uri_js_1.isUriComponents)({ scheme: 'fo' }), true);
        assert_1.default.strictEqual((0, uri_js_1.isUriComponents)({ scheme: 'fo', path: '/p' }), true);
        assert_1.default.strictEqual((0, uri_js_1.isUriComponents)({ path: '/p' }), false);
    });
    test('from, from(strict), revive', function () {
        assert_1.default.throws(() => uri_js_1.URI.from({ scheme: '' }, true));
        assert_1.default.strictEqual(uri_js_1.URI.from({ scheme: '' }).scheme, 'file');
        assert_1.default.strictEqual(uri_js_1.URI.revive({ scheme: '' }).scheme, '');
    });
    test('Unable to open \'%A0.txt\': URI malformed #76506, part 2', function () {
        assert_1.default.strictEqual(uri_js_1.URI.parse('file://some/%.txt').toString(), 'file://some/%25.txt');
        assert_1.default.strictEqual(uri_js_1.URI.parse('file://some/%A0.txt').toString(), 'file://some/%25A0.txt');
    });
    test.skip('Links in markdown are broken if url contains encoded parameters #79474', function () {
        const strIn = 'https://myhost.com/Redirect?url=http%3A%2F%2Fwww.bing.com%3Fsearch%3Dtom';
        const uri1 = uri_js_1.URI.parse(strIn);
        const strOut = uri1.toString();
        const uri2 = uri_js_1.URI.parse(strOut);
        assert_1.default.strictEqual(uri1.scheme, uri2.scheme);
        assert_1.default.strictEqual(uri1.authority, uri2.authority);
        assert_1.default.strictEqual(uri1.path, uri2.path);
        assert_1.default.strictEqual(uri1.query, uri2.query);
        assert_1.default.strictEqual(uri1.fragment, uri2.fragment);
        assert_1.default.strictEqual(strIn, strOut); // fails here!!
    });
    test.skip('Uri#parse can break path-component #45515', function () {
        const strIn = 'https://firebasestorage.googleapis.com/v0/b/brewlangerie.appspot.com/o/products%2FzVNZkudXJyq8bPGTXUxx%2FBetterave-Sesame.jpg?alt=media&token=0b2310c4-3ea6-4207-bbde-9c3710ba0437';
        const uri1 = uri_js_1.URI.parse(strIn);
        const strOut = uri1.toString();
        const uri2 = uri_js_1.URI.parse(strOut);
        assert_1.default.strictEqual(uri1.scheme, uri2.scheme);
        assert_1.default.strictEqual(uri1.authority, uri2.authority);
        assert_1.default.strictEqual(uri1.path, uri2.path);
        assert_1.default.strictEqual(uri1.query, uri2.query);
        assert_1.default.strictEqual(uri1.fragment, uri2.fragment);
        assert_1.default.strictEqual(strIn, strOut); // fails here!!
    });
    test('URI - (de)serialize', function () {
        const values = [
            uri_js_1.URI.parse('http://localhost:8080/far'),
            uri_js_1.URI.file('c:\\test with %25\\c#code'),
            uri_js_1.URI.file('\\\\shäres\\path\\c#\\plugin.json'),
            uri_js_1.URI.parse('http://api/files/test.me?t=1234'),
            uri_js_1.URI.parse('http://api/files/test.me?t=1234#fff'),
            uri_js_1.URI.parse('http://api/files/test.me#fff'),
        ];
        // console.profile();
        // let c = 100000;
        // while (c-- > 0) {
        for (const value of values) {
            const data = value.toJSON();
            const clone = uri_js_1.URI.revive(data);
            assert_1.default.strictEqual(clone.scheme, value.scheme);
            assert_1.default.strictEqual(clone.authority, value.authority);
            assert_1.default.strictEqual(clone.path, value.path);
            assert_1.default.strictEqual(clone.query, value.query);
            assert_1.default.strictEqual(clone.fragment, value.fragment);
            assert_1.default.strictEqual(clone.fsPath, value.fsPath);
            assert_1.default.strictEqual(clone.toString(), value.toString());
        }
        // }
        // console.profileEnd();
    });
    function assertJoined(base, fragment, expected, checkWithUrl = true) {
        const baseUri = uri_js_1.URI.parse(base);
        const newUri = uri_js_1.URI.joinPath(baseUri, fragment);
        const actual = newUri.toString(true);
        assert_1.default.strictEqual(actual, expected);
        if (checkWithUrl) {
            const actualUrl = new URL(fragment, base).href;
            assert_1.default.strictEqual(actualUrl, expected, 'DIFFERENT from URL');
        }
    }
    test('URI#joinPath', function () {
        assertJoined(('file:///foo/'), '../../bazz', 'file:///bazz');
        assertJoined(('file:///foo'), '../../bazz', 'file:///bazz');
        assertJoined(('file:///foo'), '../../bazz', 'file:///bazz');
        assertJoined(('file:///foo/bar/'), './bazz', 'file:///foo/bar/bazz');
        assertJoined(('file:///foo/bar'), './bazz', 'file:///foo/bar/bazz', false);
        assertJoined(('file:///foo/bar'), 'bazz', 'file:///foo/bar/bazz', false);
        // "auto-path" scheme
        assertJoined(('file:'), 'bazz', 'file:///bazz');
        assertJoined(('http://domain'), 'bazz', 'http://domain/bazz');
        assertJoined(('https://domain'), 'bazz', 'https://domain/bazz');
        assertJoined(('http:'), 'bazz', 'http:/bazz', false);
        assertJoined(('https:'), 'bazz', 'https:/bazz', false);
        // no "auto-path" scheme with and w/o paths
        assertJoined(('foo:/'), 'bazz', 'foo:/bazz');
        assertJoined(('foo://bar/'), 'bazz', 'foo://bar/bazz');
        // no "auto-path" + no path -> error
        assert_1.default.throws(() => assertJoined(('foo:'), 'bazz', ''));
        assert_1.default.throws(() => new URL('bazz', 'foo:'));
        assert_1.default.throws(() => assertJoined(('foo://bar'), 'bazz', ''));
        // assert.throws(() => new URL('bazz', 'foo://bar')); Edge, Chrome => THROW, Firefox, Safari => foo://bar/bazz
    });
    test('URI#joinPath (posix)', function () {
        if (platform_js_1.isWindows) {
            this.skip();
        }
        assertJoined(('file:///c:/foo/'), '../../bazz', 'file:///bazz', false);
        assertJoined(('file://server/share/c:/'), '../../bazz', 'file://server/bazz', false);
        assertJoined(('file://server/share/c:'), '../../bazz', 'file://server/bazz', false);
        assertJoined(('file://ser/foo/'), '../../bazz', 'file://ser/bazz', false); // Firefox -> Different, Edge, Chrome, Safar -> OK
        assertJoined(('file://ser/foo'), '../../bazz', 'file://ser/bazz', false); // Firefox -> Different, Edge, Chrome, Safar -> OK
    });
    test('URI#joinPath (windows)', function () {
        if (!platform_js_1.isWindows) {
            this.skip();
        }
        assertJoined(('file:///c:/foo/'), '../../bazz', 'file:///c:/bazz', false);
        assertJoined(('file://server/share/c:/'), '../../bazz', 'file://server/share/bazz', false);
        assertJoined(('file://server/share/c:'), '../../bazz', 'file://server/share/bazz', false);
        assertJoined(('file://ser/foo/'), '../../bazz', 'file://ser/foo/bazz', false);
        assertJoined(('file://ser/foo'), '../../bazz', 'file://ser/foo/bazz', false);
        //https://github.com/microsoft/vscode/issues/93831
        assertJoined('file:///c:/foo/bar', './other/foo.img', 'file:///c:/foo/bar/other/foo.img', false);
    });
    test('vscode-uri: URI.toString() wrongly encode IPv6 literals #154048', function () {
        assert_1.default.strictEqual(uri_js_1.URI.parse('http://[FEDC:BA98:7654:3210:FEDC:BA98:7654:3210]:80/index.html').toString(), 'http://[fedc:ba98:7654:3210:fedc:ba98:7654:3210]:80/index.html');
        assert_1.default.strictEqual(uri_js_1.URI.parse('http://user@[FEDC:BA98:7654:3210:FEDC:BA98:7654:3210]:80/index.html').toString(), 'http://user@[fedc:ba98:7654:3210:fedc:ba98:7654:3210]:80/index.html');
        assert_1.default.strictEqual(uri_js_1.URI.parse('http://us[er@[FEDC:BA98:7654:3210:FEDC:BA98:7654:3210]:80/index.html').toString(), 'http://us%5Ber@[fedc:ba98:7654:3210:fedc:ba98:7654:3210]:80/index.html');
    });
    test('File paths containing apostrophes break URI parsing and cannot be opened #276075', function () {
        if (platform_js_1.isWindows) {
            const filePath = 'C:\\Users\\Abd-al-Haseeb\'s_Dell\\Studio\\w3mage\\wp-content\\database.ht.sqlite';
            const uri = uri_js_1.URI.file(filePath);
            assert_1.default.strictEqual(uri.path, '/C:/Users/Abd-al-Haseeb\'s_Dell/Studio/w3mage/wp-content/database.ht.sqlite');
            assert_1.default.strictEqual(uri.fsPath, 'c:\\Users\\Abd-al-Haseeb\'s_Dell\\Studio\\w3mage\\wp-content\\database.ht.sqlite');
        }
    });
});
