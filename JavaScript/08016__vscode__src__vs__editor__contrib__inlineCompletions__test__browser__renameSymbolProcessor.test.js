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
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const range_js_1 = require("../../../../common/core/range.js");
const renameSymbolProcessor_js_1 = require("../../browser/model/renameSymbolProcessor.js");
const testTextModel_js_1 = require("../../../../test/common/testTextModel.js");
const encodedTokenAttributes_js_1 = require("../../../../common/encodedTokenAttributes.js");
class TestRenameInferenceEngine extends renameSymbolProcessor_js_1.RenameInferenceEngine {
    constructor(identifiers) {
        super();
        this.identifiers = identifiers;
    }
    getTokenAtPosition(textModel, position) {
        for (const id of this.identifiers) {
            if (id.range.containsPosition(position)) {
                return { type: id.type, range: id.range };
            }
        }
        throw new Error('No token found at position');
    }
}
function assertDefined(value) {
    assert_1.default.ok(value !== undefined && value !== null);
}
suite('renameSymbolProcessor', () => {
    // This got copied from the TypeScript language configuration.
    const wordPattern = /(-?\d*\.\d\w*)|([^\`\@\~\!\%\^\&\*\(\)\-\=\+\[\{\]\}\\\|\;\:\'\"\,\.\<\>/\?\s]+)/;
    let disposables;
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
    });
    teardown(() => {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('Full identifier rename', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const foo = 1;',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 7, 1, 10) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 7, 1, 10), 'bar', wordPattern);
        assertDefined(result);
        assert_1.default.strictEqual(result.renames.edits.length, 1);
        assert_1.default.strictEqual(result.renames.oldName, 'foo');
        assert_1.default.strictEqual(result.renames.newName, 'bar');
        const edit = result.renames.edits[0];
        assert_1.default.strictEqual(edit.range.startLineNumber, 1);
        assert_1.default.strictEqual(edit.range.startColumn, 7);
        assert_1.default.strictEqual(edit.range.endLineNumber, 1);
        assert_1.default.strictEqual(edit.range.endColumn, 10);
        assert_1.default.strictEqual(edit.text, 'bar');
    });
    test('Prefix rename - replacement', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const fooABC = 1;',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 7, 1, 13) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 7, 1, 10), 'bazz', wordPattern);
        assertDefined(result);
        assert_1.default.strictEqual(result.renames.edits.length, 1);
        assert_1.default.strictEqual(result.renames.oldName, 'fooABC');
        assert_1.default.strictEqual(result.renames.newName, 'bazzABC');
        const edit = result.renames.edits[0];
        assert_1.default.strictEqual(edit.range.startLineNumber, 1);
        assert_1.default.strictEqual(edit.range.startColumn, 7);
        assert_1.default.strictEqual(edit.range.endLineNumber, 1);
        assert_1.default.strictEqual(edit.range.endColumn, 13);
        assert_1.default.strictEqual(edit.text, 'bazzABC');
    });
    test('Prefix rename - full line', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const fooABC = 1;',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 7, 1, 13) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 1, 1, 18), 'const bazzABC = 1;', wordPattern);
        assertDefined(result);
        assert_1.default.strictEqual(result.renames.edits.length, 1);
        assert_1.default.strictEqual(result.renames.oldName, 'fooABC');
        assert_1.default.strictEqual(result.renames.newName, 'bazzABC');
        const edit = result.renames.edits[0];
        assert_1.default.strictEqual(edit.range.startLineNumber, 1);
        assert_1.default.strictEqual(edit.range.startColumn, 7);
        assert_1.default.strictEqual(edit.range.endLineNumber, 1);
        assert_1.default.strictEqual(edit.range.endColumn, 13);
        assert_1.default.strictEqual(edit.text, 'bazzABC');
    });
    test('Insertion - with whitespace', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'foo',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 1, 1, 4) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 4, 1, 4), '.map(x => x);', wordPattern);
        assert_1.default.ok(result === undefined);
    });
    test('Insertion - with whitespace - full line', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'foo',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 1, 1, 4) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 1, 1, 4), 'foo.map(x => x);', wordPattern);
        assert_1.default.ok(result === undefined);
    });
    test('Insertion - no word', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'foo',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 1, 1, 4) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 4, 1, 4), '.map(x=>x);', wordPattern);
        assert_1.default.ok(result === undefined);
    });
    test('Insertion - no word - full line', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'foo',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 1, 1, 4) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 1, 1, 4), '.map(x=>x);', wordPattern);
        assert_1.default.ok(result === undefined);
    });
    test('Suffix rename - replacement', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const ABCfoo = 1;',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 7, 1, 13) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 10, 1, 13), 'bazz', wordPattern);
        assertDefined(result);
        assert_1.default.strictEqual(result.renames.edits.length, 1);
        assert_1.default.strictEqual(result.renames.oldName, 'ABCfoo');
        assert_1.default.strictEqual(result.renames.newName, 'ABCbazz');
        const edit = result.renames.edits[0];
        assert_1.default.strictEqual(edit.range.startLineNumber, 1);
        assert_1.default.strictEqual(edit.range.startColumn, 7);
        assert_1.default.strictEqual(edit.range.endLineNumber, 1);
        assert_1.default.strictEqual(edit.range.endColumn, 13);
        assert_1.default.strictEqual(edit.text, 'ABCbazz');
    });
    test('Suffix rename - full line', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const ABCfoo = 1;',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 7, 1, 13) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 1, 1, 18), 'const ABCbazz = 1;', wordPattern);
        assertDefined(result);
        assert_1.default.strictEqual(result.renames.oldName, 'ABCfoo');
        assert_1.default.strictEqual(result.renames.newName, 'ABCbazz');
        assert_1.default.strictEqual(result.renames.edits.length, 1);
        const edit = result.renames.edits[0];
        assert_1.default.strictEqual(edit.range.startLineNumber, 1);
        assert_1.default.strictEqual(edit.range.startColumn, 7);
        assert_1.default.strictEqual(edit.range.endLineNumber, 1);
        assert_1.default.strictEqual(edit.range.endColumn, 13);
        assert_1.default.strictEqual(edit.text, 'ABCbazz');
    });
    test('Prefix and suffix rename - full line', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const abcfooxyz = 1;',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 7, 1, 16) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 1, 1, 21), 'const ABCfooXYZ = 1;', wordPattern);
        assertDefined(result);
        assert_1.default.strictEqual(result.renames.edits.length, 1);
        assert_1.default.strictEqual(result.renames.oldName, 'abcfooxyz');
        assert_1.default.strictEqual(result.renames.newName, 'ABCfooXYZ');
        const edit = result.renames.edits[0];
        assert_1.default.strictEqual(edit.range.startLineNumber, 1);
        assert_1.default.strictEqual(edit.range.startColumn, 7);
        assert_1.default.strictEqual(edit.range.endLineNumber, 1);
        assert_1.default.strictEqual(edit.range.endColumn, 16);
        assert_1.default.strictEqual(edit.text, 'ABCfooXYZ');
    });
    test('Prefix and suffix rename - replacement', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const abcfooxyz = 1;',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 7, 1, 16) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 7, 1, 16), 'ABCfooXYZ', wordPattern);
        assertDefined(result);
        assert_1.default.strictEqual(result.renames.edits.length, 1);
        assert_1.default.strictEqual(result.renames.oldName, 'abcfooxyz');
        assert_1.default.strictEqual(result.renames.newName, 'ABCfooXYZ');
        const edit = result.renames.edits[0];
        assert_1.default.strictEqual(edit.range.startLineNumber, 1);
        assert_1.default.strictEqual(edit.range.startColumn, 7);
        assert_1.default.strictEqual(edit.range.endLineNumber, 1);
        assert_1.default.strictEqual(edit.range.endColumn, 16);
        assert_1.default.strictEqual(edit.text, 'ABCfooXYZ');
    });
    test('No rename - different identifiers - replacement', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const foo bar = 1;',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 7, 1, 15) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 7, 1, 15), 'faz baz', wordPattern);
        assert_1.default.ok(result === undefined);
    });
    test('No rename - different identifiers - full line', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const foo bar = 1;',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 7, 1, 15) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 1, 1, 18), 'const faz baz = 1;', wordPattern);
        assert_1.default.ok(result === undefined);
    });
    test('Suffix insertion', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const w = 1;',
        ].join('\n'), 'typescript', {});
        disposables.add(model);
        const renameInferenceEngine = new TestRenameInferenceEngine([{ type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 7, 1, 8) }, { type: encodedTokenAttributes_js_1.StandardTokenType.Other, range: new range_js_1.Range(1, 8, 1, 9) }]);
        const result = renameInferenceEngine.inferRename(model, new range_js_1.Range(1, 8, 1, 8), 'idth', wordPattern);
        assertDefined(result);
        assert_1.default.strictEqual(result.renames.edits.length, 1);
        assert_1.default.strictEqual(result.renames.oldName, 'w');
        assert_1.default.strictEqual(result.renames.newName, 'width');
        const edit = result.renames.edits[0];
        assert_1.default.strictEqual(edit.range.startLineNumber, 1);
        assert_1.default.strictEqual(edit.range.startColumn, 7);
        assert_1.default.strictEqual(edit.range.endLineNumber, 1);
        assert_1.default.strictEqual(edit.range.endColumn, 8);
        assert_1.default.strictEqual(edit.text, 'width');
    });
});
