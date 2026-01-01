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
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const coreCommands_js_1 = require("../../../../browser/coreCommands.js");
const editOperation_js_1 = require("../../../../common/core/editOperation.js");
const range_js_1 = require("../../../../common/core/range.js");
const selection_js_1 = require("../../../../common/core/selection.js");
const editorCommon_js_1 = require("../../../../common/editorCommon.js");
const languages_js_1 = require("../../../../common/languages.js");
const encodedTokenAttributes_js_1 = require("../../../../common/encodedTokenAttributes.js");
const nullTokenize_js_1 = require("../../../../common/languages/nullTokenize.js");
const snippetController2_js_1 = require("../../../snippet/browser/snippetController2.js");
const suggestController_js_1 = require("../../browser/suggestController.js");
const suggestMemory_js_1 = require("../../browser/suggestMemory.js");
const suggestModel_js_1 = require("../../browser/suggestModel.js");
const testCodeEditor_js_1 = require("../../../../test/browser/testCodeEditor.js");
const testTextModel_js_1 = require("../../../../test/common/testTextModel.js");
const serviceCollection_js_1 = require("../../../../../platform/instantiation/common/serviceCollection.js");
const keybinding_js_1 = require("../../../../../platform/keybinding/common/keybinding.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const label_js_1 = require("../../../../../platform/label/common/label.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const telemetry_js_1 = require("../../../../../platform/telemetry/common/telemetry.js");
const telemetryUtils_js_1 = require("../../../../../platform/telemetry/common/telemetryUtils.js");
const workspace_js_1 = require("../../../../../platform/workspace/common/workspace.js");
const languageFeaturesService_js_1 = require("../../../../common/services/languageFeaturesService.js");
const languageFeatures_js_1 = require("../../../../common/services/languageFeatures.js");
const instantiation_js_1 = require("../../../../../platform/instantiation/common/instantiation.js");
const suggest_js_1 = require("../../browser/suggest.js");
const environment_js_1 = require("../../../../../platform/environment/common/environment.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
function createMockEditor(model, languageFeaturesService) {
    const storeService = new storage_js_1.InMemoryStorageService();
    const editor = (0, testCodeEditor_js_1.createTestCodeEditor)(model, {
        serviceCollection: new serviceCollection_js_1.ServiceCollection([languageFeatures_js_1.ILanguageFeaturesService, languageFeaturesService], [telemetry_js_1.ITelemetryService, telemetryUtils_js_1.NullTelemetryService], [storage_js_1.IStorageService, storeService], [keybinding_js_1.IKeybindingService, new mockKeybindingService_js_1.MockKeybindingService()], [suggestMemory_js_1.ISuggestMemoryService, new class {
                memorize() {
                }
                select() {
                    return -1;
                }
            }], [label_js_1.ILabelService, new class extends (0, mock_js_1.mock)() {
            }], [workspace_js_1.IWorkspaceContextService, new class extends (0, mock_js_1.mock)() {
            }], [environment_js_1.IEnvironmentService, new class extends (0, mock_js_1.mock)() {
                constructor() {
                    super(...arguments);
                    this.isBuilt = true;
                    this.isExtensionDevelopment = false;
                }
            }]),
    });
    const ctrl = editor.registerAndInstantiateContribution(snippetController2_js_1.SnippetController2.ID, snippetController2_js_1.SnippetController2);
    editor.hasWidgetFocus = () => true;
    editor.registerDisposable(ctrl);
    editor.registerDisposable(storeService);
    return editor;
}
suite('SuggestModel - Context', function () {
    const OUTER_LANGUAGE_ID = 'outerMode';
    const INNER_LANGUAGE_ID = 'innerMode';
    class OuterMode extends lifecycle_js_1.Disposable {
        constructor(languageService, languageConfigurationService) {
            super();
            this.languageId = OUTER_LANGUAGE_ID;
            this._register(languageService.registerLanguage({ id: this.languageId }));
            this._register(languageConfigurationService.register(this.languageId, {}));
            this._register(languages_js_1.TokenizationRegistry.register(this.languageId, {
                getInitialState: () => nullTokenize_js_1.NullState,
                tokenize: undefined,
                tokenizeEncoded: (line, hasEOL, state) => {
                    const tokensArr = [];
                    let prevLanguageId = undefined;
                    for (let i = 0; i < line.length; i++) {
                        const languageId = (line.charAt(i) === 'x' ? INNER_LANGUAGE_ID : OUTER_LANGUAGE_ID);
                        const encodedLanguageId = languageService.languageIdCodec.encodeLanguageId(languageId);
                        if (prevLanguageId !== languageId) {
                            tokensArr.push(i);
                            tokensArr.push((encodedLanguageId << encodedTokenAttributes_js_1.MetadataConsts.LANGUAGEID_OFFSET));
                        }
                        prevLanguageId = languageId;
                    }
                    const tokens = new Uint32Array(tokensArr.length);
                    for (let i = 0; i < tokens.length; i++) {
                        tokens[i] = tokensArr[i];
                    }
                    return new languages_js_1.EncodedTokenizationResult(tokens, [], state);
                }
            }));
        }
    }
    class InnerMode extends lifecycle_js_1.Disposable {
        constructor(languageService, languageConfigurationService) {
            super();
            this.languageId = INNER_LANGUAGE_ID;
            this._register(languageService.registerLanguage({ id: this.languageId }));
            this._register(languageConfigurationService.register(this.languageId, {}));
        }
    }
    const assertAutoTrigger = (model, offset, expected, message) => {
        const pos = model.getPositionAt(offset);
        const editor = createMockEditor(model, new languageFeaturesService_js_1.LanguageFeaturesService());
        editor.setPosition(pos);
        assert_1.default.strictEqual(suggestModel_js_1.LineContext.shouldAutoTrigger(editor), expected, message);
        editor.dispose();
    };
    let disposables;
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
    });
    teardown(function () {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('Context - shouldAutoTrigger', function () {
        const model = (0, testTextModel_js_1.createTextModel)('Das Pferd frisst keinen Gurkensalat - Philipp Reis 1861.\nWer hat\'s erfunden?');
        disposables.add(model);
        assertAutoTrigger(model, 3, true, 'end of word, Das|');
        assertAutoTrigger(model, 4, false, 'no word Das |');
        assertAutoTrigger(model, 1, true, 'typing a single character before a word: D|as');
        assertAutoTrigger(model, 55, false, 'number, 1861|');
        model.dispose();
    });
    test('shouldAutoTrigger at embedded language boundaries', () => {
        const disposables = new lifecycle_js_1.DisposableStore();
        const instantiationService = (0, testTextModel_js_1.createModelServices)(disposables);
        const outerMode = disposables.add(instantiationService.createInstance(OuterMode));
        disposables.add(instantiationService.createInstance(InnerMode));
        const model = disposables.add((0, testTextModel_js_1.instantiateTextModel)(instantiationService, 'a<xx>a<x>', outerMode.languageId));
        assertAutoTrigger(model, 1, true, 'a|<x — should trigger at end of word');
        assertAutoTrigger(model, 2, false, 'a<|x — should NOT trigger at start of word');
        assertAutoTrigger(model, 3, true, 'a<x|x —  should trigger after typing a single character before a word');
        assertAutoTrigger(model, 4, true, 'a<xx|> — should trigger at boundary between languages');
        assertAutoTrigger(model, 5, false, 'a<xx>|a — should NOT trigger at start of word');
        assertAutoTrigger(model, 6, true, 'a<xx>a|< — should trigger at end of word');
        assertAutoTrigger(model, 8, true, 'a<xx>a<x|> — should trigger at end of word at boundary');
        disposables.dispose();
    });
});
suite('SuggestModel - TriggerAndCancelOracle', function () {
    function getDefaultSuggestRange(model, position) {
        const wordUntil = model.getWordUntilPosition(position);
        return new range_js_1.Range(position.lineNumber, wordUntil.startColumn, position.lineNumber, wordUntil.endColumn);
    }
    const alwaysEmptySupport = {
        _debugDisplayName: 'test',
        provideCompletionItems(doc, pos) {
            return {
                incomplete: false,
                suggestions: []
            };
        }
    };
    const alwaysSomethingSupport = {
        _debugDisplayName: 'test',
        provideCompletionItems(doc, pos) {
            return {
                incomplete: false,
                suggestions: [{
                        label: doc.getWordUntilPosition(pos).word,
                        kind: languages_js_1.CompletionItemKind.Property,
                        insertText: 'foofoo',
                        range: getDefaultSuggestRange(doc, pos)
                    }]
            };
        }
    };
    let disposables;
    let model;
    const languageFeaturesService = new languageFeaturesService_js_1.LanguageFeaturesService();
    const registry = languageFeaturesService.completionProvider;
    setup(function () {
        disposables = new lifecycle_js_1.DisposableStore();
        model = (0, testTextModel_js_1.createTextModel)('abc def', undefined, undefined, uri_js_1.URI.parse('test:somefile.ttt'));
        disposables.add(model);
    });
    teardown(() => {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    function withOracle(callback) {
        return new Promise((resolve, reject) => {
            const editor = createMockEditor(model, languageFeaturesService);
            const oracle = editor.invokeWithinContext(accessor => accessor.get(instantiation_js_1.IInstantiationService).createInstance(suggestModel_js_1.SuggestModel, editor));
            disposables.add(oracle);
            disposables.add(editor);
            try {
                resolve(callback(oracle, editor));
            }
            catch (err) {
                reject(err);
            }
        });
    }
    function assertEvent(event, action, assert) {
        return new Promise((resolve, reject) => {
            const sub = event(e => {
                sub.dispose();
                try {
                    resolve(assert(e));
                }
                catch (err) {
                    reject(err);
                }
            });
            try {
                action();
            }
            catch (err) {
                sub.dispose();
                reject(err);
            }
        });
    }
    test('events - cancel/trigger', function () {
        return withOracle(model => {
            return Promise.all([
                assertEvent(model.onDidTrigger, function () {
                    model.trigger({ auto: true });
                }, function (event) {
                    assert_1.default.strictEqual(event.auto, true);
                    return assertEvent(model.onDidCancel, function () {
                        model.cancel();
                    }, function (event) {
                        assert_1.default.strictEqual(event.retrigger, false);
                    });
                }),
                assertEvent(model.onDidTrigger, function () {
                    model.trigger({ auto: true });
                }, function (event) {
                    assert_1.default.strictEqual(event.auto, true);
                }),
                assertEvent(model.onDidTrigger, function () {
                    model.trigger({ auto: false });
                }, function (event) {
                    assert_1.default.strictEqual(event.auto, false);
                })
            ]);
        });
    });
    test('events - suggest/empty', function () {
        disposables.add(registry.register({ scheme: 'test' }, alwaysEmptySupport));
        return withOracle(model => {
            return Promise.all([
                assertEvent(model.onDidCancel, function () {
                    model.trigger({ auto: true });
                }, function (event) {
                    assert_1.default.strictEqual(event.retrigger, false);
                }),
                assertEvent(model.onDidSuggest, function () {
                    model.trigger({ auto: false });
                }, function (event) {
                    assert_1.default.strictEqual(event.triggerOptions.auto, false);
                    assert_1.default.strictEqual(event.isFrozen, false);
                    assert_1.default.strictEqual(event.completionModel.items.length, 0);
                })
            ]);
        });
    });
    test('trigger - on type', function () {
        disposables.add(registry.register({ scheme: 'test' }, alwaysSomethingSupport));
        return withOracle((model, editor) => {
            return assertEvent(model.onDidSuggest, () => {
                editor.setPosition({ lineNumber: 1, column: 4 });
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'd' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                const [first] = event.completionModel.items;
                assert_1.default.strictEqual(first.provider, alwaysSomethingSupport);
            });
        });
    });
    test('#17400: Keep filtering suggestModel.ts after space', function () {
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                return {
                    incomplete: false,
                    suggestions: [{
                            label: 'My Table',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'My Table',
                            range: getDefaultSuggestRange(doc, pos)
                        }]
                };
            }
        }));
        model.setValue('');
        return withOracle((model, editor) => {
            return assertEvent(model.onDidSuggest, () => {
                // make sure completionModel starts here!
                model.trigger({ auto: true });
            }, event => {
                return assertEvent(model.onDidSuggest, () => {
                    editor.setPosition({ lineNumber: 1, column: 1 });
                    editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'My' });
                }, event => {
                    assert_1.default.strictEqual(event.triggerOptions.auto, true);
                    assert_1.default.strictEqual(event.completionModel.items.length, 1);
                    const [first] = event.completionModel.items;
                    assert_1.default.strictEqual(first.completion.label, 'My Table');
                    return assertEvent(model.onDidSuggest, () => {
                        editor.setPosition({ lineNumber: 1, column: 3 });
                        editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: ' ' });
                    }, event => {
                        assert_1.default.strictEqual(event.triggerOptions.auto, true);
                        assert_1.default.strictEqual(event.completionModel.items.length, 1);
                        const [first] = event.completionModel.items;
                        assert_1.default.strictEqual(first.completion.label, 'My Table');
                    });
                });
            });
        });
    });
    test('#21484: Trigger character always force a new completion session', function () {
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                return {
                    incomplete: false,
                    suggestions: [{
                            label: 'foo.bar',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'foo.bar',
                            range: range_js_1.Range.fromPositions(pos.with(undefined, 1), pos)
                        }]
                };
            }
        }));
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            triggerCharacters: ['.'],
            provideCompletionItems(doc, pos) {
                return {
                    incomplete: false,
                    suggestions: [{
                            label: 'boom',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'boom',
                            range: range_js_1.Range.fromPositions(pos.delta(0, doc.getLineContent(pos.lineNumber)[pos.column - 2] === '.' ? 0 : -1), pos)
                        }]
                };
            }
        }));
        model.setValue('');
        return withOracle(async (model, editor) => {
            await assertEvent(model.onDidSuggest, () => {
                editor.setPosition({ lineNumber: 1, column: 1 });
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'foo' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                const [first] = event.completionModel.items;
                assert_1.default.strictEqual(first.completion.label, 'foo.bar');
            });
            await assertEvent(model.onDidSuggest, () => {
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: '.' });
            }, event => {
                // SYNC
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                const [first] = event.completionModel.items;
                assert_1.default.strictEqual(first.completion.label, 'foo.bar');
            });
            await assertEvent(model.onDidSuggest, () => {
                // nothing -> triggered by the trigger character typing (see above)
            }, event => {
                // ASYNC
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 2);
                const [first, second] = event.completionModel.items;
                assert_1.default.strictEqual(first.completion.label, 'foo.bar');
                assert_1.default.strictEqual(second.completion.label, 'boom');
            });
        });
    });
    test('Intellisense Completion doesn\'t respect space after equal sign (.html file), #29353 [1/2]', function () {
        disposables.add(registry.register({ scheme: 'test' }, alwaysSomethingSupport));
        return withOracle((model, editor) => {
            editor.getModel().setValue('fo');
            editor.setPosition({ lineNumber: 1, column: 3 });
            return assertEvent(model.onDidSuggest, () => {
                model.trigger({ auto: false });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, false);
                assert_1.default.strictEqual(event.isFrozen, false);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                return assertEvent(model.onDidCancel, () => {
                    editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: '+' });
                }, event => {
                    assert_1.default.strictEqual(event.retrigger, false);
                });
            });
        });
    });
    test('Intellisense Completion doesn\'t respect space after equal sign (.html file), #29353 [2/2]', function () {
        disposables.add(registry.register({ scheme: 'test' }, alwaysSomethingSupport));
        return withOracle((model, editor) => {
            editor.getModel().setValue('fo');
            editor.setPosition({ lineNumber: 1, column: 3 });
            return assertEvent(model.onDidSuggest, () => {
                model.trigger({ auto: false });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, false);
                assert_1.default.strictEqual(event.isFrozen, false);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                return assertEvent(model.onDidCancel, () => {
                    editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: ' ' });
                }, event => {
                    assert_1.default.strictEqual(event.retrigger, false);
                });
            });
        });
    });
    test('Incomplete suggestion results cause re-triggering when typing w/o further context, #28400 (1/2)', function () {
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                return {
                    incomplete: true,
                    suggestions: [{
                            label: 'foo',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'foo',
                            range: range_js_1.Range.fromPositions(pos.with(undefined, 1), pos)
                        }]
                };
            }
        }));
        return withOracle((model, editor) => {
            editor.getModel().setValue('foo');
            editor.setPosition({ lineNumber: 1, column: 4 });
            return assertEvent(model.onDidSuggest, () => {
                model.trigger({ auto: false });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, false);
                assert_1.default.strictEqual(event.completionModel.getIncompleteProvider().size, 1);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                return assertEvent(model.onDidCancel, () => {
                    editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: ';' });
                }, event => {
                    assert_1.default.strictEqual(event.retrigger, false);
                });
            });
        });
    });
    test('Incomplete suggestion results cause re-triggering when typing w/o further context, #28400 (2/2)', function () {
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                return {
                    incomplete: true,
                    suggestions: [{
                            label: 'foo;',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'foo',
                            range: range_js_1.Range.fromPositions(pos.with(undefined, 1), pos)
                        }]
                };
            }
        }));
        return withOracle((model, editor) => {
            editor.getModel().setValue('foo');
            editor.setPosition({ lineNumber: 1, column: 4 });
            return assertEvent(model.onDidSuggest, () => {
                model.trigger({ auto: false });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, false);
                assert_1.default.strictEqual(event.completionModel.getIncompleteProvider().size, 1);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                return assertEvent(model.onDidSuggest, () => {
                    // while we cancel incrementally enriching the set of
                    // completions we still filter against those that we have
                    // until now
                    editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: ';' });
                }, event => {
                    assert_1.default.strictEqual(event.triggerOptions.auto, false);
                    assert_1.default.strictEqual(event.completionModel.getIncompleteProvider().size, 1);
                    assert_1.default.strictEqual(event.completionModel.items.length, 1);
                });
            });
        });
    });
    test('Trigger character is provided in suggest context', function () {
        let triggerCharacter = '';
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            triggerCharacters: ['.'],
            provideCompletionItems(doc, pos, context) {
                assert_1.default.strictEqual(context.triggerKind, languages_js_1.CompletionTriggerKind.TriggerCharacter);
                triggerCharacter = context.triggerCharacter;
                return {
                    incomplete: false,
                    suggestions: [
                        {
                            label: 'foo.bar',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'foo.bar',
                            range: range_js_1.Range.fromPositions(pos.with(undefined, 1), pos)
                        }
                    ]
                };
            }
        }));
        model.setValue('');
        return withOracle((model, editor) => {
            return assertEvent(model.onDidSuggest, () => {
                editor.setPosition({ lineNumber: 1, column: 1 });
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'foo.' });
            }, event => {
                assert_1.default.strictEqual(triggerCharacter, '.');
            });
        });
    });
    test('Mac press and hold accent character insertion does not update suggestions, #35269', function () {
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                return {
                    incomplete: true,
                    suggestions: [{
                            label: 'abc',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'abc',
                            range: range_js_1.Range.fromPositions(pos.with(undefined, 1), pos)
                        }, {
                            label: 'äbc',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'äbc',
                            range: range_js_1.Range.fromPositions(pos.with(undefined, 1), pos)
                        }]
                };
            }
        }));
        model.setValue('');
        return withOracle((model, editor) => {
            return assertEvent(model.onDidSuggest, () => {
                editor.setPosition({ lineNumber: 1, column: 1 });
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'a' });
            }, event => {
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                assert_1.default.strictEqual(event.completionModel.items[0].completion.label, 'abc');
                return assertEvent(model.onDidSuggest, () => {
                    editor.executeEdits('test', [editOperation_js_1.EditOperation.replace(new range_js_1.Range(1, 1, 1, 2), 'ä')]);
                }, event => {
                    // suggest model changed to äbc
                    assert_1.default.strictEqual(event.completionModel.items.length, 1);
                    assert_1.default.strictEqual(event.completionModel.items[0].completion.label, 'äbc');
                });
            });
        });
    });
    test('Backspace should not always cancel code completion, #36491', function () {
        disposables.add(registry.register({ scheme: 'test' }, alwaysSomethingSupport));
        return withOracle(async (model, editor) => {
            await assertEvent(model.onDidSuggest, () => {
                editor.setPosition({ lineNumber: 1, column: 4 });
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'd' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                const [first] = event.completionModel.items;
                assert_1.default.strictEqual(first.provider, alwaysSomethingSupport);
            });
            await assertEvent(model.onDidSuggest, () => {
                editor.runCommand(coreCommands_js_1.CoreEditingCommands.DeleteLeft, null);
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                const [first] = event.completionModel.items;
                assert_1.default.strictEqual(first.provider, alwaysSomethingSupport);
            });
        });
    });
    test('Text changes for completion CodeAction are affected by the completion #39893', function () {
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                return {
                    incomplete: true,
                    suggestions: [{
                            label: 'bar',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'bar',
                            range: range_js_1.Range.fromPositions(pos.delta(0, -2), pos),
                            additionalTextEdits: [{
                                    text: ', bar',
                                    range: { startLineNumber: 1, endLineNumber: 1, startColumn: 17, endColumn: 17 }
                                }]
                        }]
                };
            }
        }));
        model.setValue('ba; import { foo } from "./b"');
        return withOracle(async (sugget, editor) => {
            class TestCtrl extends suggestController_js_1.SuggestController {
                _insertSuggestion_publicForTest(item, flags = 0) {
                    super._insertSuggestion(item, flags);
                }
            }
            const ctrl = editor.registerAndInstantiateContribution(TestCtrl.ID, TestCtrl);
            editor.registerAndInstantiateContribution(snippetController2_js_1.SnippetController2.ID, snippetController2_js_1.SnippetController2);
            await assertEvent(sugget.onDidSuggest, () => {
                editor.setPosition({ lineNumber: 1, column: 3 });
                sugget.trigger({ auto: false });
            }, event => {
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                const [first] = event.completionModel.items;
                assert_1.default.strictEqual(first.completion.label, 'bar');
                ctrl._insertSuggestion_publicForTest({ item: first, index: 0, model: event.completionModel });
            });
            assert_1.default.strictEqual(model.getValue(), 'bar; import { foo, bar } from "./b"');
        });
    });
    test('Completion unexpectedly triggers on second keypress of an edit group in a snippet #43523', function () {
        disposables.add(registry.register({ scheme: 'test' }, alwaysSomethingSupport));
        return withOracle((model, editor) => {
            return assertEvent(model.onDidSuggest, () => {
                editor.setValue('d');
                editor.setSelection(new selection_js_1.Selection(1, 1, 1, 2));
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'e' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                const [first] = event.completionModel.items;
                assert_1.default.strictEqual(first.provider, alwaysSomethingSupport);
            });
        });
    });
    test('Fails to render completion details #47988', function () {
        let disposeA = 0;
        let disposeB = 0;
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                return {
                    incomplete: true,
                    suggestions: [{
                            kind: languages_js_1.CompletionItemKind.Folder,
                            label: 'CompleteNot',
                            insertText: 'Incomplete',
                            sortText: 'a',
                            range: getDefaultSuggestRange(doc, pos)
                        }],
                    dispose() { disposeA += 1; }
                };
            }
        }));
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                return {
                    incomplete: false,
                    suggestions: [{
                            kind: languages_js_1.CompletionItemKind.Folder,
                            label: 'Complete',
                            insertText: 'Complete',
                            sortText: 'z',
                            range: getDefaultSuggestRange(doc, pos)
                        }],
                    dispose() { disposeB += 1; }
                };
            },
            resolveCompletionItem(item) {
                return item;
            },
        }));
        return withOracle(async (model, editor) => {
            await assertEvent(model.onDidSuggest, () => {
                editor.setValue('');
                editor.setSelection(new selection_js_1.Selection(1, 1, 1, 1));
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'c' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 2);
                assert_1.default.strictEqual(disposeA, 0);
                assert_1.default.strictEqual(disposeB, 0);
            });
            await assertEvent(model.onDidSuggest, () => {
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'o' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 2);
                // clean up
                model.clear();
                assert_1.default.strictEqual(disposeA, 2); // provide got called two times!
                assert_1.default.strictEqual(disposeB, 1);
            });
        });
    });
    test('Trigger (full) completions when (incomplete) completions are already active #99504', function () {
        let countA = 0;
        let countB = 0;
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                countA += 1;
                return {
                    incomplete: false, // doesn't matter if incomplete or not
                    suggestions: [{
                            kind: languages_js_1.CompletionItemKind.Class,
                            label: 'Z aaa',
                            insertText: 'Z aaa',
                            range: new range_js_1.Range(1, 1, pos.lineNumber, pos.column)
                        }],
                };
            }
        }));
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                countB += 1;
                if (!doc.getWordUntilPosition(pos).word.startsWith('a')) {
                    return;
                }
                return {
                    incomplete: false,
                    suggestions: [{
                            kind: languages_js_1.CompletionItemKind.Folder,
                            label: 'aaa',
                            insertText: 'aaa',
                            range: getDefaultSuggestRange(doc, pos)
                        }],
                };
            },
        }));
        return withOracle(async (model, editor) => {
            await assertEvent(model.onDidSuggest, () => {
                editor.setValue('');
                editor.setSelection(new selection_js_1.Selection(1, 1, 1, 1));
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'Z' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                assert_1.default.strictEqual(event.completionModel.items[0].textLabel, 'Z aaa');
            });
            await assertEvent(model.onDidSuggest, () => {
                // started another word: Z a|
                // item should be: Z aaa, aaa
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: ' a' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 2);
                assert_1.default.strictEqual(event.completionModel.items[0].textLabel, 'Z aaa');
                assert_1.default.strictEqual(event.completionModel.items[1].textLabel, 'aaa');
                assert_1.default.strictEqual(countA, 1); // should we keep the suggestions from the "active" provider?, Yes! See: #106573
                assert_1.default.strictEqual(countB, 2);
            });
        });
    });
    test('registerCompletionItemProvider with letters as trigger characters block other completion items to show up #127815', async function () {
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                return {
                    suggestions: [{
                            kind: languages_js_1.CompletionItemKind.Class,
                            label: 'AAAA',
                            insertText: 'WordTriggerA',
                            range: new range_js_1.Range(pos.lineNumber, pos.column, pos.lineNumber, pos.column)
                        }],
                };
            }
        }));
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            triggerCharacters: ['a', '.'],
            provideCompletionItems(doc, pos) {
                return {
                    suggestions: [{
                            kind: languages_js_1.CompletionItemKind.Class,
                            label: 'AAAA',
                            insertText: 'AutoTriggerA',
                            range: new range_js_1.Range(pos.lineNumber, pos.column, pos.lineNumber, pos.column)
                        }],
                };
            },
        }));
        return withOracle(async (model, editor) => {
            await assertEvent(model.onDidSuggest, () => {
                editor.setValue('');
                editor.setSelection(new selection_js_1.Selection(1, 1, 1, 1));
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: '.' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
            });
            editor.getModel().setValue('');
            await assertEvent(model.onDidSuggest, () => {
                editor.setValue('');
                editor.setSelection(new selection_js_1.Selection(1, 1, 1, 1));
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'a' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 2);
            });
        });
    });
    test('Unexpected suggest scoring #167242', async function () {
        disposables.add(registry.register('*', {
            // word-based
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                const word = doc.getWordUntilPosition(pos);
                return {
                    suggestions: [{
                            kind: languages_js_1.CompletionItemKind.Text,
                            label: 'pull',
                            insertText: 'pull',
                            range: new range_js_1.Range(pos.lineNumber, word.startColumn, pos.lineNumber, word.endColumn)
                        }],
                };
            }
        }));
        disposables.add(registry.register({ scheme: 'test' }, {
            // JSON-based
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                return {
                    suggestions: [{
                            kind: languages_js_1.CompletionItemKind.Class,
                            label: 'git.pull',
                            insertText: 'git.pull',
                            range: new range_js_1.Range(pos.lineNumber, 1, pos.lineNumber, pos.column)
                        }],
                };
            },
        }));
        return withOracle(async function (model, editor) {
            await assertEvent(model.onDidSuggest, () => {
                editor.setValue('gi');
                editor.setSelection(new selection_js_1.Selection(1, 3, 1, 3));
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 't' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                assert_1.default.strictEqual(event.completionModel.items[0].textLabel, 'git.pull');
            });
            editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: '.' });
            await assertEvent(model.onDidSuggest, () => {
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'p' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
                assert_1.default.strictEqual(event.completionModel.items[0].textLabel, 'git.pull');
            });
        });
    });
    test('Completion list closes unexpectedly when typing a digit after a word separator #169390', function () {
        const requestCounts = [0, 0];
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos) {
                requestCounts[0] += 1;
                return {
                    suggestions: [{
                            kind: languages_js_1.CompletionItemKind.Text,
                            label: 'foo-20',
                            insertText: 'foo-20',
                            range: new range_js_1.Range(pos.lineNumber, 1, pos.lineNumber, pos.column)
                        }, {
                            kind: languages_js_1.CompletionItemKind.Text,
                            label: 'foo-hello',
                            insertText: 'foo-hello',
                            range: new range_js_1.Range(pos.lineNumber, 1, pos.lineNumber, pos.column)
                        }],
                };
            }
        }));
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            triggerCharacters: ['2'],
            provideCompletionItems(doc, pos, ctx) {
                requestCounts[1] += 1;
                if (ctx.triggerKind !== languages_js_1.CompletionTriggerKind.TriggerCharacter) {
                    return;
                }
                return {
                    suggestions: [{
                            kind: languages_js_1.CompletionItemKind.Class,
                            label: 'foo-210',
                            insertText: 'foo-210',
                            range: new range_js_1.Range(pos.lineNumber, 1, pos.lineNumber, pos.column)
                        }],
                };
            },
        }));
        return withOracle(async function (model, editor) {
            await assertEvent(model.onDidSuggest, () => {
                editor.setValue('foo');
                editor.setSelection(new selection_js_1.Selection(1, 4, 1, 4));
                model.trigger({ auto: false });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, false);
                assert_1.default.strictEqual(event.completionModel.items.length, 2);
                assert_1.default.strictEqual(event.completionModel.items[0].textLabel, 'foo-20');
                assert_1.default.strictEqual(event.completionModel.items[1].textLabel, 'foo-hello');
            });
            editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: '-' });
            await assertEvent(model.onDidSuggest, () => {
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: '2' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 2);
                assert_1.default.strictEqual(event.completionModel.items[0].textLabel, 'foo-20');
                assert_1.default.strictEqual(event.completionModel.items[1].textLabel, 'foo-210');
                assert_1.default.deepStrictEqual(requestCounts, [1, 2]);
            });
        });
    });
    test('Set refilter-flag, keep triggerKind', function () {
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            triggerCharacters: ['.'],
            provideCompletionItems(doc, pos, ctx) {
                return {
                    suggestions: [{
                            label: doc.getWordUntilPosition(pos).word || 'hello',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'foofoo',
                            range: getDefaultSuggestRange(doc, pos)
                        }]
                };
            },
        }));
        return withOracle(async function (model, editor) {
            await assertEvent(model.onDidSuggest, () => {
                editor.setValue('foo');
                editor.setSelection(new selection_js_1.Selection(1, 4, 1, 4));
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'o' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.triggerOptions.triggerCharacter, undefined);
                assert_1.default.strictEqual(event.triggerOptions.triggerKind, undefined);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
            });
            await assertEvent(model.onDidSuggest, () => {
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: '.' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.triggerOptions.refilter, undefined);
                assert_1.default.strictEqual(event.triggerOptions.triggerCharacter, '.');
                assert_1.default.strictEqual(event.triggerOptions.triggerKind, languages_js_1.CompletionTriggerKind.TriggerCharacter);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
            });
            await assertEvent(model.onDidSuggest, () => {
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'h' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.triggerOptions.refilter, true);
                assert_1.default.strictEqual(event.triggerOptions.triggerCharacter, '.');
                assert_1.default.strictEqual(event.triggerOptions.triggerKind, languages_js_1.CompletionTriggerKind.TriggerCharacter);
                assert_1.default.strictEqual(event.completionModel.items.length, 1);
            });
        });
    });
    test('Snippets gone from IntelliSense #173244', function () {
        const snippetProvider = {
            _debugDisplayName: 'test',
            provideCompletionItems(doc, pos, ctx) {
                return {
                    suggestions: [{
                            label: 'log',
                            kind: languages_js_1.CompletionItemKind.Snippet,
                            insertText: 'log',
                            range: getDefaultSuggestRange(doc, pos)
                        }]
                };
            }
        };
        const old = (0, suggest_js_1.setSnippetSuggestSupport)(snippetProvider);
        disposables.add((0, lifecycle_js_1.toDisposable)(() => {
            if ((0, suggest_js_1.getSnippetSuggestSupport)() === snippetProvider) {
                (0, suggest_js_1.setSnippetSuggestSupport)(old);
            }
        }));
        disposables.add(registry.register({ scheme: 'test' }, {
            _debugDisplayName: 'test',
            triggerCharacters: ['.'],
            provideCompletionItems(doc, pos, ctx) {
                return {
                    suggestions: [{
                            label: 'locals',
                            kind: languages_js_1.CompletionItemKind.Property,
                            insertText: 'locals',
                            range: getDefaultSuggestRange(doc, pos)
                        }],
                    incomplete: true
                };
            },
        }));
        return withOracle(async function (model, editor) {
            await assertEvent(model.onDidSuggest, () => {
                editor.setValue('');
                editor.setSelection(new selection_js_1.Selection(1, 1, 1, 1));
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'l' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.triggerOptions.triggerCharacter, undefined);
                assert_1.default.strictEqual(event.triggerOptions.triggerKind, undefined);
                assert_1.default.strictEqual(event.completionModel.items.length, 2);
                assert_1.default.strictEqual(event.completionModel.items[0].textLabel, 'locals');
                assert_1.default.strictEqual(event.completionModel.items[1].textLabel, 'log');
            });
            await assertEvent(model.onDidSuggest, () => {
                editor.trigger('keyboard', editorCommon_js_1.Handler.Type, { text: 'o' });
            }, event => {
                assert_1.default.strictEqual(event.triggerOptions.triggerKind, languages_js_1.CompletionTriggerKind.TriggerForIncompleteCompletions);
                assert_1.default.strictEqual(event.triggerOptions.auto, true);
                assert_1.default.strictEqual(event.completionModel.items.length, 2);
                assert_1.default.strictEqual(event.completionModel.items[0].textLabel, 'locals');
                assert_1.default.strictEqual(event.completionModel.items[1].textLabel, 'log');
            });
        });
    });
});
