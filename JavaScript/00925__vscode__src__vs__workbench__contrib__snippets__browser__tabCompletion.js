"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TabCompletionController = void 0;
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const snippetsService_js_1 = require("./snippetsService.js");
const range_js_1 = require("../../../../editor/common/core/range.js");
const editorExtensions_js_1 = require("../../../../editor/browser/editorExtensions.js");
const snippetController2_js_1 = require("../../../../editor/contrib/snippet/browser/snippetController2.js");
const suggest_js_1 = require("../../../../editor/contrib/suggest/browser/suggest.js");
const editorContextKeys_js_1 = require("../../../../editor/common/editorContextKeys.js");
const snippetCompletionProvider_js_1 = require("./snippetCompletionProvider.js");
const editorOptions_js_1 = require("../../../../editor/common/config/editorOptions.js");
const editorState_js_1 = require("../../../../editor/contrib/editorState/browser/editorState.js");
class TabCompletionController {
    static get(editor) {
        return editor.getContribution(TabCompletionController.ID);
    }
    constructor(_editor, _snippetService, _clipboardService, _languageFeaturesService, contextKeyService) {
        this._editor = _editor;
        this._snippetService = _snippetService;
        this._clipboardService = _clipboardService;
        this._languageFeaturesService = _languageFeaturesService;
        this._activeSnippets = [];
        this._hasSnippets = TabCompletionController.ContextKey.bindTo(contextKeyService);
        this._configListener = this._editor.onDidChangeConfiguration(e => {
            if (e.hasChanged(editorOptions_js_1.EditorOption.tabCompletion)) {
                this._update();
            }
        });
        this._update();
    }
    dispose() {
        this._configListener.dispose();
        this._selectionListener?.dispose();
    }
    _update() {
        const enabled = this._editor.getOption(editorOptions_js_1.EditorOption.tabCompletion) === 'onlySnippets';
        if (this._enabled !== enabled) {
            this._enabled = enabled;
            if (!this._enabled) {
                this._selectionListener?.dispose();
            }
            else {
                this._selectionListener = this._editor.onDidChangeCursorSelection(e => this._updateSnippets());
                if (this._editor.getModel()) {
                    this._updateSnippets();
                }
            }
        }
    }
    _updateSnippets() {
        // reset first
        this._activeSnippets = [];
        this._completionProvider?.dispose();
        if (!this._editor.hasModel()) {
            return;
        }
        // lots of dance for getting the
        const selection = this._editor.getSelection();
        const model = this._editor.getModel();
        model.tokenization.tokenizeIfCheap(selection.positionLineNumber);
        const id = model.getLanguageIdAtPosition(selection.positionLineNumber, selection.positionColumn);
        const snippets = this._snippetService.getSnippetsSync(id);
        if (!snippets) {
            // nothing for this language
            this._hasSnippets.set(false);
            return;
        }
        if (range_js_1.Range.isEmpty(selection)) {
            // empty selection -> real text (no whitespace) left of cursor
            const prefix = (0, snippetsService_js_1.getNonWhitespacePrefix)(model, selection.getPosition());
            if (prefix) {
                for (const snippet of snippets) {
                    if (prefix.endsWith(snippet.prefix)) {
                        this._activeSnippets.push(snippet);
                    }
                }
            }
        }
        else if (!range_js_1.Range.spansMultipleLines(selection) && model.getValueLengthInRange(selection) <= 100) {
            // actual selection -> snippet must be a full match
            const selected = model.getValueInRange(selection);
            if (selected) {
                for (const snippet of snippets) {
                    if (selected === snippet.prefix) {
                        this._activeSnippets.push(snippet);
                    }
                }
            }
        }
        const len = this._activeSnippets.length;
        if (len === 0) {
            this._hasSnippets.set(false);
        }
        else if (len === 1) {
            this._hasSnippets.set(true);
        }
        else {
            this._hasSnippets.set(true);
            this._completionProvider = {
                _debugDisplayName: 'tabCompletion',
                dispose: () => {
                    registration.dispose();
                },
                provideCompletionItems: (_model, position) => {
                    if (_model !== model || !selection.containsPosition(position)) {
                        return;
                    }
                    const suggestions = this._activeSnippets.map(snippet => {
                        const range = range_js_1.Range.fromPositions(position.delta(0, -snippet.prefix.length), position);
                        return new snippetCompletionProvider_js_1.SnippetCompletion(snippet, range);
                    });
                    return { suggestions };
                }
            };
            const registration = this._languageFeaturesService.completionProvider.register({ language: model.getLanguageId(), pattern: model.uri.fsPath, scheme: model.uri.scheme }, this._completionProvider);
        }
    }
    async performSnippetCompletions() {
        if (!this._editor.hasModel()) {
            return;
        }
        if (this._activeSnippets.length === 1) {
            // one -> just insert
            const [snippet] = this._activeSnippets;
            // async clipboard access might be required and in that case
            // we need to check if the editor has changed in flight and then
            // bail out (or be smarter than that)
            let clipboardText;
            if (snippet.needsClipboard) {
                const state = new editorState_js_1.EditorState(this._editor, editorState_js_1.CodeEditorStateFlag.Value | editorState_js_1.CodeEditorStateFlag.Position);
                clipboardText = await this._clipboardService.readText();
                if (!state.validate(this._editor)) {
                    return;
                }
            }
            snippetController2_js_1.SnippetController2.get(this._editor)?.insert(snippet.codeSnippet, {
                overwriteBefore: snippet.prefix.length, overwriteAfter: 0,
                clipboardText
            });
        }
        else if (this._activeSnippets.length > 1) {
            // two or more -> show IntelliSense box
            if (this._completionProvider) {
                (0, suggest_js_1.showSimpleSuggestions)(this._editor, this._completionProvider);
            }
        }
    }
}
exports.TabCompletionController = TabCompletionController;
TabCompletionController.ID = 'editor.tabCompletionController';
TabCompletionController.ContextKey = new contextkey_js_1.RawContextKey('hasSnippetCompletions', undefined);
(0, editorExtensions_js_1.registerEditorContribution)(TabCompletionController.ID, TabCompletionController, editorExtensions_js_1.EditorContributionInstantiation.Eager); // eager because it needs to define a context key
const TabCompletionCommand = editorExtensions_js_1.EditorCommand.bindToContribution(TabCompletionController.get);
(0, editorExtensions_js_1.registerEditorCommand)(new TabCompletionCommand({
    id: 'insertSnippet',
    precondition: TabCompletionController.ContextKey,
    handler: x => x.performSnippetCompletions(),
    kbOpts: {
        weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib,
        kbExpr: contextkey_js_1.ContextKeyExpr.and(editorContextKeys_js_1.EditorContextKeys.editorTextFocus, editorContextKeys_js_1.EditorContextKeys.tabDoesNotMoveFocus, snippetController2_js_1.SnippetController2.InSnippetMode.toNegated()),
        primary: keyCodes_js_1.KeyCode.Tab
    }
}));
