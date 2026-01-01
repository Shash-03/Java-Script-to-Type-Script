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
const uri_js_1 = require("../../../../../base/common/uri.js");
const position_js_1 = require("../../../../common/core/position.js");
const range_js_1 = require("../../../../common/core/range.js");
const languages_js_1 = require("../../../../common/languages.js");
const suggest_js_1 = require("../../browser/suggest.js");
const testTextModel_js_1 = require("../../../../test/common/testTextModel.js");
const languageFeatureRegistry_js_1 = require("../../../../common/languageFeatureRegistry.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
suite('Suggest', function () {
    let model;
    let registration;
    let registry;
    setup(function () {
        registry = new languageFeatureRegistry_js_1.LanguageFeatureRegistry();
        model = (0, testTextModel_js_1.createTextModel)('FOO\nbar\BAR\nfoo', undefined, undefined, uri_js_1.URI.parse('foo:bar/path'));
        registration = registry.register({ pattern: 'bar/path', scheme: 'foo' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(_doc, pos) {
                return {
                    incomplete: false,
                    suggestions: [{
                            label: 'aaa',
                            kind: languages_js_1.CompletionItemKind.Snippet,
                            insertText: 'aaa',
                            range: range_js_1.Range.fromPositions(pos)
                        }, {
                            label: 'zzz',
                            kind: languages_js_1.CompletionItemKind.Snippet,
                            insertText: 'zzz',
                            range: range_js_1.Range.fromPositions(pos)
                        }, {
                            label: 'fff',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'fff',
                            range: range_js_1.Range.fromPositions(pos)
                        }]
                };
            }
        });
    });
    teardown(() => {
        registration.dispose();
        model.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('sort - snippet inline', async function () {
        const { items, disposable } = await (0, suggest_js_1.provideSuggestionItems)(registry, model, new position_js_1.Position(1, 1), new suggest_js_1.CompletionOptions(suggest_js_1.SnippetSortOrder.Inline));
        assert_1.default.strictEqual(items.length, 3);
        assert_1.default.strictEqual(items[0].completion.label, 'aaa');
        assert_1.default.strictEqual(items[1].completion.label, 'fff');
        assert_1.default.strictEqual(items[2].completion.label, 'zzz');
        disposable.dispose();
    });
    test('sort - snippet top', async function () {
        const { items, disposable } = await (0, suggest_js_1.provideSuggestionItems)(registry, model, new position_js_1.Position(1, 1), new suggest_js_1.CompletionOptions(suggest_js_1.SnippetSortOrder.Top));
        assert_1.default.strictEqual(items.length, 3);
        assert_1.default.strictEqual(items[0].completion.label, 'aaa');
        assert_1.default.strictEqual(items[1].completion.label, 'zzz');
        assert_1.default.strictEqual(items[2].completion.label, 'fff');
        disposable.dispose();
    });
    test('sort - snippet bottom', async function () {
        const { items, disposable } = await (0, suggest_js_1.provideSuggestionItems)(registry, model, new position_js_1.Position(1, 1), new suggest_js_1.CompletionOptions(suggest_js_1.SnippetSortOrder.Bottom));
        assert_1.default.strictEqual(items.length, 3);
        assert_1.default.strictEqual(items[0].completion.label, 'fff');
        assert_1.default.strictEqual(items[1].completion.label, 'aaa');
        assert_1.default.strictEqual(items[2].completion.label, 'zzz');
        disposable.dispose();
    });
    test('sort - snippet none', async function () {
        const { items, disposable } = await (0, suggest_js_1.provideSuggestionItems)(registry, model, new position_js_1.Position(1, 1), new suggest_js_1.CompletionOptions(undefined, new Set().add(languages_js_1.CompletionItemKind.Snippet)));
        assert_1.default.strictEqual(items.length, 1);
        assert_1.default.strictEqual(items[0].completion.label, 'fff');
        disposable.dispose();
    });
    test('only from', function (callback) {
        const foo = {
            triggerCharacters: [],
            provideCompletionItems() {
                return {
                    currentWord: '',
                    incomplete: false,
                    suggestions: [{
                            label: 'jjj',
                            type: 'property',
                            insertText: 'jjj'
                        }]
                };
            }
        };
        const registration = registry.register({ pattern: 'bar/path', scheme: 'foo' }, foo);
        (0, suggest_js_1.provideSuggestionItems)(registry, model, new position_js_1.Position(1, 1), new suggest_js_1.CompletionOptions(undefined, undefined, new Set().add(foo))).then(({ items, disposable }) => {
            registration.dispose();
            assert_1.default.strictEqual(items.length, 1);
            assert_1.default.ok(items[0].provider === foo);
            disposable.dispose();
            callback();
        });
    });
    test('Ctrl+space completions stopped working with the latest Insiders, #97650', async function () {
        const foo = new class {
            constructor() {
                this._debugDisplayName = 'test';
                this.triggerCharacters = [];
            }
            provideCompletionItems() {
                return {
                    suggestions: [{
                            label: 'one',
                            kind: languages_js_1.CompletionItemKind.Class,
                            insertText: 'one',
                            range: {
                                insert: new range_js_1.Range(0, 0, 0, 0),
                                replace: new range_js_1.Range(0, 0, 0, 10)
                            }
                        }, {
                            label: 'two',
                            kind: languages_js_1.CompletionItemKind.Class,
                            insertText: 'two',
                            range: {
                                insert: new range_js_1.Range(0, 0, 0, 0),
                                replace: new range_js_1.Range(0, 1, 0, 10)
                            }
                        }]
                };
            }
        };
        const registration = registry.register({ pattern: 'bar/path', scheme: 'foo' }, foo);
        const { items, disposable } = await (0, suggest_js_1.provideSuggestionItems)(registry, model, new position_js_1.Position(0, 0), new suggest_js_1.CompletionOptions(undefined, undefined, new Set().add(foo)));
        registration.dispose();
        assert_1.default.strictEqual(items.length, 2);
        const [a, b] = items;
        assert_1.default.strictEqual(a.completion.label, 'one');
        assert_1.default.strictEqual(a.isInvalid, false);
        assert_1.default.strictEqual(b.completion.label, 'two');
        assert_1.default.strictEqual(b.isInvalid, true);
        disposable.dispose();
    });
});
