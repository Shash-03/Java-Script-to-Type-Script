"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const uri_js_1 = require("../../../../base/common/uri.js");
const types = __importStar(require("../../common/extHostTypes.js"));
const platform_js_1 = require("../../../../base/common/platform.js");
const types_js_1 = require("../../../../base/common/types.js");
const mime_js_1 = require("../../../../base/common/mime.js");
const marshallingIds_js_1 = require("../../../../base/common/marshallingIds.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
function assertToJSON(a, expected) {
    const raw = JSON.stringify(a);
    const actual = JSON.parse(raw);
    assert_1.default.deepStrictEqual(actual, expected);
}
suite('ExtHostTypes', function () {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('URI, toJSON', function () {
        const uri = uri_js_1.URI.parse('file:///path/test.file');
        assert_1.default.deepStrictEqual(uri.toJSON(), {
            $mid: marshallingIds_js_1.MarshalledId.Uri,
            scheme: 'file',
            path: '/path/test.file'
        });
        assert_1.default.ok(uri.fsPath);
        assert_1.default.deepStrictEqual(uri.toJSON(), {
            $mid: marshallingIds_js_1.MarshalledId.Uri,
            scheme: 'file',
            path: '/path/test.file',
            fsPath: '/path/test.file'.replace(/\//g, platform_js_1.isWindows ? '\\' : '/'),
            _sep: platform_js_1.isWindows ? 1 : undefined,
        });
        assert_1.default.ok(uri.toString());
        assert_1.default.deepStrictEqual(uri.toJSON(), {
            $mid: marshallingIds_js_1.MarshalledId.Uri,
            scheme: 'file',
            path: '/path/test.file',
            fsPath: '/path/test.file'.replace(/\//g, platform_js_1.isWindows ? '\\' : '/'),
            _sep: platform_js_1.isWindows ? 1 : undefined,
            external: 'file:///path/test.file'
        });
    });
    test('Disposable', () => {
        let count = 0;
        const d = new types.Disposable(() => {
            count += 1;
            return 12;
        });
        d.dispose();
        assert_1.default.strictEqual(count, 1);
        d.dispose();
        assert_1.default.strictEqual(count, 1);
        types.Disposable.from(undefined, { dispose() { count += 1; } }).dispose();
        assert_1.default.strictEqual(count, 2);
        assert_1.default.throws(() => {
            new types.Disposable(() => {
                throw new Error();
            }).dispose();
        });
        new types.Disposable(undefined).dispose();
    });
    test('Position', () => {
        assert_1.default.throws(() => new types.Position(-1, 0));
        assert_1.default.throws(() => new types.Position(0, -1));
        const pos = new types.Position(0, 0);
        // eslint-disable-next-line local/code-no-any-casts
        assert_1.default.throws(() => pos.line = -1);
        // eslint-disable-next-line local/code-no-any-casts
        assert_1.default.throws(() => pos.character = -1);
        // eslint-disable-next-line local/code-no-any-casts
        assert_1.default.throws(() => pos.line = 12);
        const { line, character } = pos.toJSON();
        assert_1.default.strictEqual(line, 0);
        assert_1.default.strictEqual(character, 0);
    });
    test('Position, toJSON', function () {
        const pos = new types.Position(4, 2);
        assertToJSON(pos, { line: 4, character: 2 });
    });
    test('Position, isBefore(OrEqual)?', function () {
        const p1 = new types.Position(1, 3);
        const p2 = new types.Position(1, 2);
        const p3 = new types.Position(0, 4);
        assert_1.default.ok(p1.isBeforeOrEqual(p1));
        assert_1.default.ok(!p1.isBefore(p1));
        assert_1.default.ok(p2.isBefore(p1));
        assert_1.default.ok(p3.isBefore(p2));
    });
    test('Position, isAfter(OrEqual)?', function () {
        const p1 = new types.Position(1, 3);
        const p2 = new types.Position(1, 2);
        const p3 = new types.Position(0, 4);
        assert_1.default.ok(p1.isAfterOrEqual(p1));
        assert_1.default.ok(!p1.isAfter(p1));
        assert_1.default.ok(p1.isAfter(p2));
        assert_1.default.ok(p2.isAfter(p3));
        assert_1.default.ok(p1.isAfter(p3));
    });
    test('Position, compareTo', function () {
        const p1 = new types.Position(1, 3);
        const p2 = new types.Position(1, 2);
        const p3 = new types.Position(0, 4);
        assert_1.default.strictEqual(p1.compareTo(p1), 0);
        assert_1.default.strictEqual(p2.compareTo(p1), -1);
        assert_1.default.strictEqual(p1.compareTo(p2), 1);
        assert_1.default.strictEqual(p2.compareTo(p3), 1);
        assert_1.default.strictEqual(p1.compareTo(p3), 1);
    });
    test('Position, translate', function () {
        const p1 = new types.Position(1, 3);
        assert_1.default.ok(p1.translate() === p1);
        assert_1.default.ok(p1.translate({}) === p1);
        assert_1.default.ok(p1.translate(0, 0) === p1);
        assert_1.default.ok(p1.translate(0) === p1);
        assert_1.default.ok(p1.translate(undefined, 0) === p1);
        assert_1.default.ok(p1.translate(undefined) === p1);
        let res = p1.translate(-1);
        assert_1.default.strictEqual(res.line, 0);
        assert_1.default.strictEqual(res.character, 3);
        res = p1.translate({ lineDelta: -1 });
        assert_1.default.strictEqual(res.line, 0);
        assert_1.default.strictEqual(res.character, 3);
        res = p1.translate(undefined, -1);
        assert_1.default.strictEqual(res.line, 1);
        assert_1.default.strictEqual(res.character, 2);
        res = p1.translate({ characterDelta: -1 });
        assert_1.default.strictEqual(res.line, 1);
        assert_1.default.strictEqual(res.character, 2);
        res = p1.translate(11);
        assert_1.default.strictEqual(res.line, 12);
        assert_1.default.strictEqual(res.character, 3);
        assert_1.default.throws(() => p1.translate(null));
        assert_1.default.throws(() => p1.translate(null, null));
        assert_1.default.throws(() => p1.translate(-2));
        assert_1.default.throws(() => p1.translate({ lineDelta: -2 }));
        assert_1.default.throws(() => p1.translate(-2, null));
        assert_1.default.throws(() => p1.translate(0, -4));
    });
    test('Position, with', function () {
        const p1 = new types.Position(1, 3);
        assert_1.default.ok(p1.with() === p1);
        assert_1.default.ok(p1.with(1) === p1);
        assert_1.default.ok(p1.with(undefined, 3) === p1);
        assert_1.default.ok(p1.with(1, 3) === p1);
        assert_1.default.ok(p1.with(undefined) === p1);
        assert_1.default.ok(p1.with({ line: 1 }) === p1);
        assert_1.default.ok(p1.with({ character: 3 }) === p1);
        assert_1.default.ok(p1.with({ line: 1, character: 3 }) === p1);
        const p2 = p1.with({ line: 0, character: 11 });
        assert_1.default.strictEqual(p2.line, 0);
        assert_1.default.strictEqual(p2.character, 11);
        assert_1.default.throws(() => p1.with(null));
        assert_1.default.throws(() => p1.with(-9));
        assert_1.default.throws(() => p1.with(0, -9));
        assert_1.default.throws(() => p1.with({ line: -1 }));
        assert_1.default.throws(() => p1.with({ character: -1 }));
    });
    test('Range', () => {
        assert_1.default.throws(() => new types.Range(-1, 0, 0, 0));
        assert_1.default.throws(() => new types.Range(0, -1, 0, 0));
        assert_1.default.throws(() => new types.Range(new types.Position(0, 0), undefined));
        assert_1.default.throws(() => new types.Range(new types.Position(0, 0), null));
        assert_1.default.throws(() => new types.Range(undefined, new types.Position(0, 0)));
        assert_1.default.throws(() => new types.Range(null, new types.Position(0, 0)));
        const range = new types.Range(1, 0, 0, 0);
        // eslint-disable-next-line local/code-no-any-casts
        assert_1.default.throws(() => { range.start = null; });
        // eslint-disable-next-line local/code-no-any-casts
        assert_1.default.throws(() => { range.start = new types.Position(0, 3); });
    });
    test('Range, toJSON', function () {
        const range = new types.Range(1, 2, 3, 4);
        assertToJSON(range, [{ line: 1, character: 2 }, { line: 3, character: 4 }]);
    });
    test('Range, sorting', function () {
        // sorts start/end
        let range = new types.Range(1, 0, 0, 0);
        assert_1.default.strictEqual(range.start.line, 0);
        assert_1.default.strictEqual(range.end.line, 1);
        range = new types.Range(0, 0, 1, 0);
        assert_1.default.strictEqual(range.start.line, 0);
        assert_1.default.strictEqual(range.end.line, 1);
    });
    test('Range, isEmpty|isSingleLine', function () {
        let range = new types.Range(1, 0, 0, 0);
        assert_1.default.ok(!range.isEmpty);
        assert_1.default.ok(!range.isSingleLine);
        range = new types.Range(1, 1, 1, 1);
        assert_1.default.ok(range.isEmpty);
        assert_1.default.ok(range.isSingleLine);
        range = new types.Range(0, 1, 0, 11);
        assert_1.default.ok(!range.isEmpty);
        assert_1.default.ok(range.isSingleLine);
        range = new types.Range(0, 0, 1, 1);
        assert_1.default.ok(!range.isEmpty);
        assert_1.default.ok(!range.isSingleLine);
    });
    test('Range, contains', function () {
        const range = new types.Range(1, 1, 2, 11);
        assert_1.default.ok(range.contains(range.start));
        assert_1.default.ok(range.contains(range.end));
        assert_1.default.ok(range.contains(range));
        assert_1.default.ok(!range.contains(new types.Range(1, 0, 2, 11)));
        assert_1.default.ok(!range.contains(new types.Range(0, 1, 2, 11)));
        assert_1.default.ok(!range.contains(new types.Range(1, 1, 2, 12)));
        assert_1.default.ok(!range.contains(new types.Range(1, 1, 3, 11)));
    });
    test('Range, contains (no instanceof)', function () {
        const range = new types.Range(1, 1, 2, 11);
        const startLike = { line: range.start.line, character: range.start.character };
        const endLike = { line: range.end.line, character: range.end.character };
        const rangeLike = { start: startLike, end: endLike };
        assert_1.default.ok(range.contains(startLike));
        assert_1.default.ok(range.contains(endLike));
        assert_1.default.ok(range.contains(rangeLike));
    });
    test('Range, intersection', function () {
        const range = new types.Range(1, 1, 2, 11);
        let res;
        res = range.intersection(range);
        assert_1.default.strictEqual(res.start.line, 1);
        assert_1.default.strictEqual(res.start.character, 1);
        assert_1.default.strictEqual(res.end.line, 2);
        assert_1.default.strictEqual(res.end.character, 11);
        res = range.intersection(new types.Range(2, 12, 4, 0));
        assert_1.default.strictEqual(res, undefined);
        res = range.intersection(new types.Range(0, 0, 1, 0));
        assert_1.default.strictEqual(res, undefined);
        res = range.intersection(new types.Range(0, 0, 1, 1));
        assert_1.default.ok(res.isEmpty);
        assert_1.default.strictEqual(res.start.line, 1);
        assert_1.default.strictEqual(res.start.character, 1);
        res = range.intersection(new types.Range(2, 11, 61, 1));
        assert_1.default.ok(res.isEmpty);
        assert_1.default.strictEqual(res.start.line, 2);
        assert_1.default.strictEqual(res.start.character, 11);
        assert_1.default.throws(() => range.intersection(null));
        assert_1.default.throws(() => range.intersection(undefined));
    });
    test('Range, union', function () {
        let ran1 = new types.Range(0, 0, 5, 5);
        assert_1.default.ok(ran1.union(new types.Range(0, 0, 1, 1)) === ran1);
        let res;
        res = ran1.union(new types.Range(2, 2, 9, 9));
        assert_1.default.ok(res.start === ran1.start);
        assert_1.default.strictEqual(res.end.line, 9);
        assert_1.default.strictEqual(res.end.character, 9);
        ran1 = new types.Range(2, 1, 5, 3);
        res = ran1.union(new types.Range(1, 0, 4, 2));
        assert_1.default.ok(res.end === ran1.end);
        assert_1.default.strictEqual(res.start.line, 1);
        assert_1.default.strictEqual(res.start.character, 0);
    });
    test('Range, with', function () {
        const range = new types.Range(1, 1, 2, 11);
        assert_1.default.ok(range.with(range.start) === range);
        assert_1.default.ok(range.with(undefined, range.end) === range);
        assert_1.default.ok(range.with(range.start, range.end) === range);
        assert_1.default.ok(range.with(new types.Position(1, 1)) === range);
        assert_1.default.ok(range.with(undefined, new types.Position(2, 11)) === range);
        assert_1.default.ok(range.with() === range);
        assert_1.default.ok(range.with({ start: range.start }) === range);
        assert_1.default.ok(range.with({ start: new types.Position(1, 1) }) === range);
        assert_1.default.ok(range.with({ end: range.end }) === range);
        assert_1.default.ok(range.with({ end: new types.Position(2, 11) }) === range);
        let res = range.with(undefined, new types.Position(9, 8));
        assert_1.default.strictEqual(res.end.line, 9);
        assert_1.default.strictEqual(res.end.character, 8);
        assert_1.default.strictEqual(res.start.line, 1);
        assert_1.default.strictEqual(res.start.character, 1);
        res = range.with({ end: new types.Position(9, 8) });
        assert_1.default.strictEqual(res.end.line, 9);
        assert_1.default.strictEqual(res.end.character, 8);
        assert_1.default.strictEqual(res.start.line, 1);
        assert_1.default.strictEqual(res.start.character, 1);
        res = range.with({ end: new types.Position(9, 8), start: new types.Position(2, 3) });
        assert_1.default.strictEqual(res.end.line, 9);
        assert_1.default.strictEqual(res.end.character, 8);
        assert_1.default.strictEqual(res.start.line, 2);
        assert_1.default.strictEqual(res.start.character, 3);
        assert_1.default.throws(() => range.with(null));
        assert_1.default.throws(() => range.with(undefined, null));
    });
    test('TextEdit', () => {
        const range = new types.Range(1, 1, 2, 11);
        let edit = new types.TextEdit(range, undefined);
        assert_1.default.strictEqual(edit.newText, '');
        assertToJSON(edit, { range: [{ line: 1, character: 1 }, { line: 2, character: 11 }], newText: '' });
        edit = new types.TextEdit(range, null);
        assert_1.default.strictEqual(edit.newText, '');
        edit = new types.TextEdit(range, '');
        assert_1.default.strictEqual(edit.newText, '');
    });
    test('WorkspaceEdit', () => {
        const a = uri_js_1.URI.file('a.ts');
        const b = uri_js_1.URI.file('b.ts');
        const edit = new types.WorkspaceEdit();
        assert_1.default.ok(!edit.has(a));
        edit.set(a, [types.TextEdit.insert(new types.Position(0, 0), 'fff')]);
        assert_1.default.ok(edit.has(a));
        assert_1.default.strictEqual(edit.size, 1);
        assertToJSON(edit, [[a.toJSON(), [{ range: [{ line: 0, character: 0 }, { line: 0, character: 0 }], newText: 'fff' }]]]);
        edit.insert(b, new types.Position(1, 1), 'fff');
        edit.delete(b, new types.Range(0, 0, 0, 0));
        assert_1.default.ok(edit.has(b));
        assert_1.default.strictEqual(edit.size, 2);
        assertToJSON(edit, [
            [a.toJSON(), [{ range: [{ line: 0, character: 0 }, { line: 0, character: 0 }], newText: 'fff' }]],
            [b.toJSON(), [{ range: [{ line: 1, character: 1 }, { line: 1, character: 1 }], newText: 'fff' }, { range: [{ line: 0, character: 0 }, { line: 0, character: 0 }], newText: '' }]]
        ]);
        edit.set(b, undefined);
        assert_1.default.ok(!edit.has(b));
        assert_1.default.strictEqual(edit.size, 1);
        edit.set(b, [types.TextEdit.insert(new types.Position(0, 0), 'ffff')]);
        assert_1.default.strictEqual(edit.get(b).length, 1);
    });
    test('WorkspaceEdit - keep order of text and file changes', function () {
        const edit = new types.WorkspaceEdit();
        edit.replace(uri_js_1.URI.parse('foo:a'), new types.Range(1, 1, 1, 1), 'foo');
        edit.renameFile(uri_js_1.URI.parse('foo:a'), uri_js_1.URI.parse('foo:b'));
        edit.replace(uri_js_1.URI.parse('foo:a'), new types.Range(2, 1, 2, 1), 'bar');
        edit.replace(uri_js_1.URI.parse('foo:b'), new types.Range(3, 1, 3, 1), 'bazz');
        const all = edit._allEntries();
        assert_1.default.strictEqual(all.length, 4);
        const [first, second, third, fourth] = all;
        (0, types_js_1.assertType)(first._type === types.FileEditType.Text);
        assert_1.default.strictEqual(first.uri.toString(), 'foo:a');
        (0, types_js_1.assertType)(second._type === types.FileEditType.File);
        assert_1.default.strictEqual(second.from.toString(), 'foo:a');
        assert_1.default.strictEqual(second.to.toString(), 'foo:b');
        (0, types_js_1.assertType)(third._type === types.FileEditType.Text);
        assert_1.default.strictEqual(third.uri.toString(), 'foo:a');
        (0, types_js_1.assertType)(fourth._type === types.FileEditType.Text);
        assert_1.default.strictEqual(fourth.uri.toString(), 'foo:b');
    });
    test('WorkspaceEdit - two edits for one resource', function () {
        const edit = new types.WorkspaceEdit();
        const uri = uri_js_1.URI.parse('foo:bar');
        edit.insert(uri, new types.Position(0, 0), 'Hello');
        edit.insert(uri, new types.Position(0, 0), 'Foo');
        assert_1.default.strictEqual(edit._allEntries().length, 2);
        const [first, second] = edit._allEntries();
        (0, types_js_1.assertType)(first._type === types.FileEditType.Text);
        (0, types_js_1.assertType)(second._type === types.FileEditType.Text);
        assert_1.default.strictEqual(first.edit.newText, 'Hello');
        assert_1.default.strictEqual(second.edit.newText, 'Foo');
    });
    test('WorkspaceEdit - set with metadata accepts undefined', function () {
        const edit = new types.WorkspaceEdit();
        const uri = uri_js_1.URI.parse('foo:bar');
        edit.set(uri, [
            [types.TextEdit.insert(new types.Position(0, 0), 'Hello'), { needsConfirmation: true, label: 'foo' }],
            [types.TextEdit.insert(new types.Position(0, 0), 'Hello'), undefined],
        ]);
        const all = edit._allEntries();
        assert_1.default.strictEqual(all.length, 2);
        const [first, second] = all;
        assert_1.default.ok(first.metadata);
        assert_1.default.ok(!second.metadata);
    });
    test('DocumentLink', () => {
        assert_1.default.throws(() => new types.DocumentLink(null, null));
        assert_1.default.throws(() => new types.DocumentLink(new types.Range(1, 1, 1, 1), null));
    });
    test('toJSON & stringify', function () {
        assertToJSON(new types.Selection(3, 4, 2, 1), { start: { line: 2, character: 1 }, end: { line: 3, character: 4 }, anchor: { line: 3, character: 4 }, active: { line: 2, character: 1 } });
        assertToJSON(new types.Location(uri_js_1.URI.file('u.ts'), new types.Position(3, 4)), { uri: uri_js_1.URI.parse('file:///u.ts').toJSON(), range: [{ line: 3, character: 4 }, { line: 3, character: 4 }] });
        assertToJSON(new types.Location(uri_js_1.URI.file('u.ts'), new types.Range(1, 2, 3, 4)), { uri: uri_js_1.URI.parse('file:///u.ts').toJSON(), range: [{ line: 1, character: 2 }, { line: 3, character: 4 }] });
        const diag = new types.Diagnostic(new types.Range(0, 1, 2, 3), 'hello');
        assertToJSON(diag, { severity: 'Error', message: 'hello', range: [{ line: 0, character: 1 }, { line: 2, character: 3 }] });
        diag.source = 'me';
        assertToJSON(diag, { severity: 'Error', message: 'hello', range: [{ line: 0, character: 1 }, { line: 2, character: 3 }], source: 'me' });
        assertToJSON(new types.DocumentHighlight(new types.Range(2, 3, 4, 5)), { range: [{ line: 2, character: 3 }, { line: 4, character: 5 }], kind: 'Text' });
        assertToJSON(new types.DocumentHighlight(new types.Range(2, 3, 4, 5), types.DocumentHighlightKind.Read), { range: [{ line: 2, character: 3 }, { line: 4, character: 5 }], kind: 'Read' });
        assertToJSON(new types.SymbolInformation('test', types.SymbolKind.Boolean, new types.Range(0, 1, 2, 3)), {
            name: 'test',
            kind: 'Boolean',
            location: {
                range: [{ line: 0, character: 1 }, { line: 2, character: 3 }]
            }
        });
        assertToJSON(new types.CodeLens(new types.Range(7, 8, 9, 10)), { range: [{ line: 7, character: 8 }, { line: 9, character: 10 }] });
        assertToJSON(new types.CodeLens(new types.Range(7, 8, 9, 10), { command: 'id', title: 'title' }), {
            range: [{ line: 7, character: 8 }, { line: 9, character: 10 }],
            command: { command: 'id', title: 'title' }
        });
        assertToJSON(new types.CompletionItem('complete'), { label: 'complete' });
        const item = new types.CompletionItem('complete');
        item.kind = types.CompletionItemKind.Interface;
        assertToJSON(item, { label: 'complete', kind: 'Interface' });
    });
    test('SymbolInformation, old ctor', function () {
        const info = new types.SymbolInformation('foo', types.SymbolKind.Array, new types.Range(1, 1, 2, 3));
        assert_1.default.ok(info.location instanceof types.Location);
        assert_1.default.strictEqual(info.location.uri, undefined);
    });
    test('SnippetString, builder-methods', function () {
        let string;
        string = new types.SnippetString();
        assert_1.default.strictEqual(string.appendText('I need $ and $').value, 'I need \\$ and \\$');
        string = new types.SnippetString();
        assert_1.default.strictEqual(string.appendText('I need \\$').value, 'I need \\\\\\$');
        string = new types.SnippetString();
        string.appendPlaceholder('fo$o}');
        assert_1.default.strictEqual(string.value, '${1:fo\\$o\\}}');
        string = new types.SnippetString();
        string.appendText('foo').appendTabstop(0).appendText('bar');
        assert_1.default.strictEqual(string.value, 'foo$0bar');
        string = new types.SnippetString();
        string.appendText('foo').appendTabstop().appendText('bar');
        assert_1.default.strictEqual(string.value, 'foo$1bar');
        string = new types.SnippetString();
        string.appendText('foo').appendTabstop(42).appendText('bar');
        assert_1.default.strictEqual(string.value, 'foo$42bar');
        string = new types.SnippetString();
        string.appendText('foo').appendPlaceholder('farboo').appendText('bar');
        assert_1.default.strictEqual(string.value, 'foo${1:farboo}bar');
        string = new types.SnippetString();
        string.appendText('foo').appendPlaceholder('far$boo').appendText('bar');
        assert_1.default.strictEqual(string.value, 'foo${1:far\\$boo}bar');
        string = new types.SnippetString();
        string.appendText('foo').appendPlaceholder(b => b.appendText('abc').appendPlaceholder('nested')).appendText('bar');
        assert_1.default.strictEqual(string.value, 'foo${1:abc${2:nested}}bar');
        string = new types.SnippetString();
        string.appendVariable('foo');
        assert_1.default.strictEqual(string.value, '${foo}');
        string = new types.SnippetString();
        string.appendText('foo').appendVariable('TM_SELECTED_TEXT').appendText('bar');
        assert_1.default.strictEqual(string.value, 'foo${TM_SELECTED_TEXT}bar');
        string = new types.SnippetString();
        string.appendVariable('BAR', b => b.appendPlaceholder('ops'));
        assert_1.default.strictEqual(string.value, '${BAR:${1:ops}}');
        string = new types.SnippetString();
        string.appendVariable('BAR', b => { });
        assert_1.default.strictEqual(string.value, '${BAR}');
        string = new types.SnippetString();
        string.appendChoice(['b', 'a', 'r']);
        assert_1.default.strictEqual(string.value, '${1|b,a,r|}');
        string = new types.SnippetString();
        string.appendChoice(['b,1', 'a,2', 'r,3']);
        assert_1.default.strictEqual(string.value, '${1|b\\,1,a\\,2,r\\,3|}');
        string = new types.SnippetString();
        string.appendChoice(['b', 'a', 'r'], 0);
        assert_1.default.strictEqual(string.value, '${0|b,a,r|}');
        string = new types.SnippetString();
        string.appendText('foo').appendChoice(['far', 'boo']).appendText('bar');
        assert_1.default.strictEqual(string.value, 'foo${1|far,boo|}bar');
        string = new types.SnippetString();
        string.appendText('foo').appendChoice(['far', '$boo']).appendText('bar');
        assert_1.default.strictEqual(string.value, 'foo${1|far,$boo|}bar');
        string = new types.SnippetString();
        string.appendText('foo').appendPlaceholder('farboo').appendChoice(['far', 'boo']).appendText('bar');
        assert_1.default.strictEqual(string.value, 'foo${1:farboo}${2|far,boo|}bar');
    });
    test('Snippet choices are incorrectly escaped/applied #180132', function () {
        {
            const s = new types.SnippetString();
            s.appendChoice(['aaa$aaa']);
            s.appendText('bbb$bbb');
            assert_1.default.strictEqual(s.value, '${1|aaa$aaa|}bbb\\$bbb');
        }
        {
            const s = new types.SnippetString();
            s.appendChoice(['aaa,aaa']);
            s.appendText('bbb$bbb');
            assert_1.default.strictEqual(s.value, '${1|aaa\\,aaa|}bbb\\$bbb');
        }
        {
            const s = new types.SnippetString();
            s.appendChoice(['aaa|aaa']);
            s.appendText('bbb$bbb');
            assert_1.default.strictEqual(s.value, '${1|aaa\\|aaa|}bbb\\$bbb');
        }
        {
            const s = new types.SnippetString();
            s.appendChoice(['aaa\\aaa']);
            s.appendText('bbb$bbb');
            assert_1.default.strictEqual(s.value, '${1|aaa\\\\aaa|}bbb\\$bbb');
        }
    });
    test('instanceof doesn\'t work for FileSystemError #49386', function () {
        const error = types.FileSystemError.Unavailable('foo');
        assert_1.default.ok(error instanceof Error);
        assert_1.default.ok(error instanceof types.FileSystemError);
    });
    test('CancellationError', function () {
        // The CancellationError-type is used internally and exported as API. Make sure that at
        // its name and message are `Canceled`
        const err = new errors_js_1.CancellationError();
        assert_1.default.strictEqual(err.name, 'Canceled');
        assert_1.default.strictEqual(err.message, 'Canceled');
    });
    test('CodeActionKind contains', () => {
        assert_1.default.ok(types.CodeActionKind.RefactorExtract.contains(types.CodeActionKind.RefactorExtract));
        assert_1.default.ok(types.CodeActionKind.RefactorExtract.contains(types.CodeActionKind.RefactorExtract.append('other')));
        assert_1.default.ok(!types.CodeActionKind.RefactorExtract.contains(types.CodeActionKind.Refactor));
        assert_1.default.ok(!types.CodeActionKind.RefactorExtract.contains(types.CodeActionKind.Refactor.append('other')));
        assert_1.default.ok(!types.CodeActionKind.RefactorExtract.contains(types.CodeActionKind.Empty.append('other').append('refactor')));
        assert_1.default.ok(!types.CodeActionKind.RefactorExtract.contains(types.CodeActionKind.Empty.append('refactory')));
    });
    test('CodeActionKind intersects', () => {
        assert_1.default.ok(types.CodeActionKind.RefactorExtract.intersects(types.CodeActionKind.RefactorExtract));
        assert_1.default.ok(types.CodeActionKind.RefactorExtract.intersects(types.CodeActionKind.Refactor));
        assert_1.default.ok(types.CodeActionKind.RefactorExtract.intersects(types.CodeActionKind.RefactorExtract.append('other')));
        assert_1.default.ok(!types.CodeActionKind.RefactorExtract.intersects(types.CodeActionKind.Refactor.append('other')));
        assert_1.default.ok(!types.CodeActionKind.RefactorExtract.intersects(types.CodeActionKind.Empty.append('other').append('refactor')));
        assert_1.default.ok(!types.CodeActionKind.RefactorExtract.intersects(types.CodeActionKind.Empty.append('refactory')));
    });
    function toArr(uint32Arr) {
        const r = [];
        for (let i = 0, len = uint32Arr.length; i < len; i++) {
            r[i] = uint32Arr[i];
        }
        return r;
    }
    test('SemanticTokensBuilder simple', () => {
        const builder = new types.SemanticTokensBuilder();
        builder.push(1, 0, 5, 1, 1);
        builder.push(1, 10, 4, 2, 2);
        builder.push(2, 2, 3, 2, 2);
        assert_1.default.deepStrictEqual(toArr(builder.build().data), [
            1, 0, 5, 1, 1,
            0, 10, 4, 2, 2,
            1, 2, 3, 2, 2
        ]);
    });
    test('SemanticTokensBuilder no modifier', () => {
        const builder = new types.SemanticTokensBuilder();
        builder.push(1, 0, 5, 1);
        builder.push(1, 10, 4, 2);
        builder.push(2, 2, 3, 2);
        assert_1.default.deepStrictEqual(toArr(builder.build().data), [
            1, 0, 5, 1, 0,
            0, 10, 4, 2, 0,
            1, 2, 3, 2, 0
        ]);
    });
    test('SemanticTokensBuilder out of order 1', () => {
        const builder = new types.SemanticTokensBuilder();
        builder.push(2, 0, 5, 1, 1);
        builder.push(2, 10, 1, 2, 2);
        builder.push(2, 15, 2, 3, 3);
        builder.push(1, 0, 4, 4, 4);
        assert_1.default.deepStrictEqual(toArr(builder.build().data), [
            1, 0, 4, 4, 4,
            1, 0, 5, 1, 1,
            0, 10, 1, 2, 2,
            0, 5, 2, 3, 3
        ]);
    });
    test('SemanticTokensBuilder out of order 2', () => {
        const builder = new types.SemanticTokensBuilder();
        builder.push(2, 10, 5, 1, 1);
        builder.push(2, 2, 4, 2, 2);
        assert_1.default.deepStrictEqual(toArr(builder.build().data), [
            2, 2, 4, 2, 2,
            0, 8, 5, 1, 1
        ]);
    });
    test('SemanticTokensBuilder with legend', () => {
        const legend = new types.SemanticTokensLegend(['aType', 'bType', 'cType', 'dType'], ['mod0', 'mod1', 'mod2', 'mod3', 'mod4', 'mod5']);
        const builder = new types.SemanticTokensBuilder(legend);
        builder.push(new types.Range(1, 0, 1, 5), 'bType');
        builder.push(new types.Range(2, 0, 2, 4), 'cType', ['mod0', 'mod5']);
        builder.push(new types.Range(3, 0, 3, 3), 'dType', ['mod2', 'mod4']);
        assert_1.default.deepStrictEqual(toArr(builder.build().data), [
            1, 0, 5, 1, 0,
            1, 0, 4, 2, 1 | (1 << 5),
            1, 0, 3, 3, (1 << 2) | (1 << 4)
        ]);
    });
    test('Markdown codeblock rendering is swapped #111604', function () {
        const md = new types.MarkdownString().appendCodeblock('<img src=0 onerror="alert(1)">', 'html');
        assert_1.default.deepStrictEqual(md.value, '\n```html\n<img src=0 onerror="alert(1)">\n```\n');
    });
    test('NotebookCellOutputItem - factories', function () {
        assert_1.default.throws(() => {
            // invalid mime type
            new types.NotebookCellOutputItem(new Uint8Array(), 'invalid');
        });
        // --- err
        let item = types.NotebookCellOutputItem.error(new Error());
        assert_1.default.strictEqual(item.mime, 'application/vnd.code.notebook.error');
        item = types.NotebookCellOutputItem.error({ name: 'Hello' });
        assert_1.default.strictEqual(item.mime, 'application/vnd.code.notebook.error');
        // --- JSON
        item = types.NotebookCellOutputItem.json(1);
        assert_1.default.strictEqual(item.mime, 'text/x-json');
        assert_1.default.deepStrictEqual(item.data, new TextEncoder().encode(JSON.stringify(1)));
        item = types.NotebookCellOutputItem.json(1, 'foo/bar');
        assert_1.default.strictEqual(item.mime, 'foo/bar');
        assert_1.default.deepStrictEqual(item.data, new TextEncoder().encode(JSON.stringify(1)));
        item = types.NotebookCellOutputItem.json(true);
        assert_1.default.strictEqual(item.mime, 'text/x-json');
        assert_1.default.deepStrictEqual(item.data, new TextEncoder().encode(JSON.stringify(true)));
        item = types.NotebookCellOutputItem.json([true, 1, 'ddd']);
        assert_1.default.strictEqual(item.mime, 'text/x-json');
        assert_1.default.deepStrictEqual(item.data, new TextEncoder().encode(JSON.stringify([true, 1, 'ddd'], undefined, '\t')));
        // --- text
        item = types.NotebookCellOutputItem.text('Hęłlö');
        assert_1.default.strictEqual(item.mime, mime_js_1.Mimes.text);
        assert_1.default.deepStrictEqual(item.data, new TextEncoder().encode('Hęłlö'));
        item = types.NotebookCellOutputItem.text('Hęłlö', 'foo/bar');
        assert_1.default.strictEqual(item.mime, 'foo/bar');
        assert_1.default.deepStrictEqual(item.data, new TextEncoder().encode('Hęłlö'));
    });
    test('FileDecoration#validate', function () {
        assert_1.default.ok(types.FileDecoration.validate({ badge: 'u' }));
        assert_1.default.ok(types.FileDecoration.validate({ badge: 'ü' }));
        assert_1.default.ok(types.FileDecoration.validate({ badge: '1' }));
        assert_1.default.ok(types.FileDecoration.validate({ badge: 'ãã' }));
        assert_1.default.ok(types.FileDecoration.validate({ badge: '👋' }));
        assert_1.default.ok(types.FileDecoration.validate({ badge: '👋👋' }));
        assert_1.default.ok(types.FileDecoration.validate({ badge: '👩‍👩‍👧‍👧' }));
        assert_1.default.ok(types.FileDecoration.validate({ badge: 'போ' }));
        assert_1.default.throws(() => types.FileDecoration.validate({ badge: 'hel' }));
        assert_1.default.throws(() => types.FileDecoration.validate({ badge: '👋👋👋' }));
        assert_1.default.throws(() => types.FileDecoration.validate({ badge: 'புன்சிரிப்போடு' }));
        assert_1.default.throws(() => types.FileDecoration.validate({ badge: 'ããã' }));
    });
    test('runtime stable, type-def changed', function () {
        // see https://github.com/microsoft/vscode/issues/231938
        const m = new types.LanguageModelChatMessage(types.LanguageModelChatMessageRole.User, []);
        assert_1.default.deepStrictEqual(m.content, []);
        m.content = 'Hello';
        assert_1.default.deepStrictEqual(m.content, [new types.LanguageModelTextPart('Hello')]);
    });
});
