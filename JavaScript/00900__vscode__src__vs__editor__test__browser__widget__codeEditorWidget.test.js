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
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const range_js_1 = require("../../../common/core/range.js");
const selection_js_1 = require("../../../common/core/selection.js");
const language_js_1 = require("../../../common/languages/language.js");
const languageConfigurationRegistry_js_1 = require("../../../common/languages/languageConfigurationRegistry.js");
const testCodeEditor_js_1 = require("../testCodeEditor.js");
suite('CodeEditorWidget', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('onDidChangeModelDecorations', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)('', {}, (editor, viewModel) => {
            const disposables = new lifecycle_js_1.DisposableStore();
            let invoked = false;
            disposables.add(editor.onDidChangeModelDecorations((e) => {
                invoked = true;
            }));
            viewModel.model.deltaDecorations([], [{ range: new range_js_1.Range(1, 1, 1, 1), options: { description: 'test' } }]);
            assert_1.default.deepStrictEqual(invoked, true);
            disposables.dispose();
        });
    });
    test('onDidChangeModelLanguage', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)('', {}, (editor, viewModel, instantiationService) => {
            const languageService = instantiationService.get(language_js_1.ILanguageService);
            const disposables = new lifecycle_js_1.DisposableStore();
            disposables.add(languageService.registerLanguage({ id: 'testMode' }));
            let invoked = false;
            disposables.add(editor.onDidChangeModelLanguage((e) => {
                invoked = true;
            }));
            viewModel.model.setLanguage('testMode');
            assert_1.default.deepStrictEqual(invoked, true);
            disposables.dispose();
        });
    });
    test('onDidChangeModelLanguageConfiguration', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)('', {}, (editor, viewModel, instantiationService) => {
            const languageConfigurationService = instantiationService.get(languageConfigurationRegistry_js_1.ILanguageConfigurationService);
            const languageService = instantiationService.get(language_js_1.ILanguageService);
            const disposables = new lifecycle_js_1.DisposableStore();
            disposables.add(languageService.registerLanguage({ id: 'testMode' }));
            viewModel.model.setLanguage('testMode');
            let invoked = false;
            disposables.add(editor.onDidChangeModelLanguageConfiguration((e) => {
                invoked = true;
            }));
            disposables.add(languageConfigurationService.register('testMode', {
                brackets: [['(', ')']]
            }));
            assert_1.default.deepStrictEqual(invoked, true);
            disposables.dispose();
        });
    });
    test('onDidChangeModelContent', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)('', {}, (editor, viewModel) => {
            const disposables = new lifecycle_js_1.DisposableStore();
            let invoked = false;
            disposables.add(editor.onDidChangeModelContent((e) => {
                invoked = true;
            }));
            viewModel.type('hello', 'test');
            assert_1.default.deepStrictEqual(invoked, true);
            disposables.dispose();
        });
    });
    test('onDidChangeModelOptions', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)('', {}, (editor, viewModel) => {
            const disposables = new lifecycle_js_1.DisposableStore();
            let invoked = false;
            disposables.add(editor.onDidChangeModelOptions((e) => {
                invoked = true;
            }));
            viewModel.model.updateOptions({
                tabSize: 3
            });
            assert_1.default.deepStrictEqual(invoked, true);
            disposables.dispose();
        });
    });
    test('issue #145872 - Model change events are emitted before the selection updates', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)('', {}, (editor, viewModel) => {
            const disposables = new lifecycle_js_1.DisposableStore();
            let observedSelection = null;
            disposables.add(editor.onDidChangeModelContent((e) => {
                observedSelection = editor.getSelection();
            }));
            viewModel.type('hello', 'test');
            assert_1.default.deepStrictEqual(observedSelection, new selection_js_1.Selection(1, 6, 1, 6));
            disposables.dispose();
        });
    });
    test('monaco-editor issue #2774 - Wrong order of events onDidChangeModelContent and onDidChangeCursorSelection on redo', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)('', {}, (editor, viewModel) => {
            const disposables = new lifecycle_js_1.DisposableStore();
            const calls = [];
            disposables.add(editor.onDidChangeModelContent((e) => {
                calls.push(`contentchange(${e.changes.reduce((aggr, c) => [...aggr, c.text, c.rangeOffset, c.rangeLength], []).join(', ')})`);
            }));
            disposables.add(editor.onDidChangeCursorSelection((e) => {
                calls.push(`cursorchange(${e.selection.positionLineNumber}, ${e.selection.positionColumn})`);
            }));
            viewModel.type('a', 'test');
            viewModel.model.undo();
            viewModel.model.redo();
            assert_1.default.deepStrictEqual(calls, [
                'contentchange(a, 0, 0)',
                'cursorchange(1, 2)',
                'contentchange(, 0, 1)',
                'cursorchange(1, 1)',
                'contentchange(a, 0, 0)',
                'cursorchange(1, 2)'
            ]);
            disposables.dispose();
        });
    });
    test('issue #146174: Events delivered out of order when adding decorations in content change listener (1 of 2)', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)('', {}, (editor, viewModel) => {
            const disposables = new lifecycle_js_1.DisposableStore();
            const calls = [];
            disposables.add(editor.onDidChangeModelContent((e) => {
                calls.push(`listener1 - contentchange(${e.changes.reduce((aggr, c) => [...aggr, c.text, c.rangeOffset, c.rangeLength], []).join(', ')})`);
            }));
            disposables.add(editor.onDidChangeCursorSelection((e) => {
                calls.push(`listener1 - cursorchange(${e.selection.positionLineNumber}, ${e.selection.positionColumn})`);
            }));
            disposables.add(editor.onDidChangeModelContent((e) => {
                calls.push(`listener2 - contentchange(${e.changes.reduce((aggr, c) => [...aggr, c.text, c.rangeOffset, c.rangeLength], []).join(', ')})`);
            }));
            disposables.add(editor.onDidChangeCursorSelection((e) => {
                calls.push(`listener2 - cursorchange(${e.selection.positionLineNumber}, ${e.selection.positionColumn})`);
            }));
            viewModel.type('a', 'test');
            assert_1.default.deepStrictEqual(calls, ([
                'listener1 - contentchange(a, 0, 0)',
                'listener2 - contentchange(a, 0, 0)',
                'listener1 - cursorchange(1, 2)',
                'listener2 - cursorchange(1, 2)',
            ]));
            disposables.dispose();
        });
    });
    test('issue #146174: Events delivered out of order when adding decorations in content change listener (2 of 2)', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)('', {}, (editor, viewModel) => {
            const disposables = new lifecycle_js_1.DisposableStore();
            const calls = [];
            disposables.add(editor.onDidChangeModelContent((e) => {
                calls.push(`listener1 - contentchange(${e.changes.reduce((aggr, c) => [...aggr, c.text, c.rangeOffset, c.rangeLength], []).join(', ')})`);
                editor.changeDecorations((changeAccessor) => {
                    changeAccessor.deltaDecorations([], [{ range: new range_js_1.Range(1, 1, 1, 1), options: { description: 'test' } }]);
                });
            }));
            disposables.add(editor.onDidChangeCursorSelection((e) => {
                calls.push(`listener1 - cursorchange(${e.selection.positionLineNumber}, ${e.selection.positionColumn})`);
            }));
            disposables.add(editor.onDidChangeModelContent((e) => {
                calls.push(`listener2 - contentchange(${e.changes.reduce((aggr, c) => [...aggr, c.text, c.rangeOffset, c.rangeLength], []).join(', ')})`);
            }));
            disposables.add(editor.onDidChangeCursorSelection((e) => {
                calls.push(`listener2 - cursorchange(${e.selection.positionLineNumber}, ${e.selection.positionColumn})`);
            }));
            viewModel.type('a', 'test');
            assert_1.default.deepStrictEqual(calls, ([
                'listener1 - contentchange(a, 0, 0)',
                'listener2 - contentchange(a, 0, 0)',
                'listener1 - cursorchange(1, 2)',
                'listener2 - cursorchange(1, 2)',
            ]));
            disposables.dispose();
        });
    });
    test('getBottomForLineNumber should handle invalid line numbers gracefully', () => {
        (0, testCodeEditor_js_1.withTestCodeEditor)('line1\nline2\nline3', {}, (editor, viewModel) => {
            // Test with lineNumber greater than line count
            const result1 = editor.getBottomForLineNumber(100);
            assert_1.default.ok(result1 >= 0, 'Should return a valid position for out-of-bounds line number');
            // Test with lineNumber less than 1
            const result2 = editor.getBottomForLineNumber(0);
            assert_1.default.ok(result2 >= 0, 'Should return a valid position for line number 0');
            // Test with negative lineNumber
            const result3 = editor.getBottomForLineNumber(-5);
            assert_1.default.ok(result3 >= 0, 'Should return a valid position for negative line number');
            // Test with valid lineNumber should still work
            const result4 = editor.getBottomForLineNumber(2);
            assert_1.default.ok(result4 > 0, 'Should return a valid position for valid line number');
        });
    });
});
