"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.SurroundWithSnippetEditorAction = void 0;
exports.getSurroundableSnippets = getSurroundableSnippets;
const editorContextKeys_js_1 = require("../../../../../editor/common/editorContextKeys.js");
const snippetController2_js_1 = require("../../../../../editor/contrib/snippet/browser/snippetController2.js");
const clipboardService_js_1 = require("../../../../../platform/clipboard/common/clipboardService.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const instantiation_js_1 = require("../../../../../platform/instantiation/common/instantiation.js");
const abstractSnippetsActions_js_1 = require("./abstractSnippetsActions.js");
const snippetPicker_js_1 = require("../snippetPicker.js");
const snippets_js_1 = require("../snippets.js");
const nls_js_1 = require("../../../../../nls.js");
async function getSurroundableSnippets(snippetsService, model, position, includeDisabledSnippets) {
    const { lineNumber, column } = position;
    model.tokenization.tokenizeIfCheap(lineNumber);
    const languageId = model.getLanguageIdAtPosition(lineNumber, column);
    const allSnippets = await snippetsService.getSnippets(languageId, { includeNoPrefixSnippets: true, includeDisabledSnippets });
    return allSnippets.filter(snippet => snippet.usesSelection);
}
class SurroundWithSnippetEditorAction extends abstractSnippetsActions_js_1.SnippetEditorAction {
    constructor() {
        super({
            ...SurroundWithSnippetEditorAction.options,
            precondition: contextkey_js_1.ContextKeyExpr.and(editorContextKeys_js_1.EditorContextKeys.writable, editorContextKeys_js_1.EditorContextKeys.hasNonEmptySelection),
            f1: true,
        });
    }
    async runEditorCommand(accessor, editor) {
        if (!editor.hasModel()) {
            return;
        }
        const instaService = accessor.get(instantiation_js_1.IInstantiationService);
        const snippetsService = accessor.get(snippets_js_1.ISnippetsService);
        const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
        const snippets = await getSurroundableSnippets(snippetsService, editor.getModel(), editor.getPosition(), true);
        if (!snippets.length) {
            return;
        }
        const snippet = await instaService.invokeFunction(snippetPicker_js_1.pickSnippet, snippets);
        if (!snippet) {
            return;
        }
        let clipboardText;
        if (snippet.needsClipboard) {
            clipboardText = await clipboardService.readText();
        }
        editor.focus();
        snippetController2_js_1.SnippetController2.get(editor)?.insert(snippet.codeSnippet, { clipboardText });
        snippetsService.updateUsageTimestamp(snippet);
    }
}
exports.SurroundWithSnippetEditorAction = SurroundWithSnippetEditorAction;
SurroundWithSnippetEditorAction.options = {
    id: 'editor.action.surroundWithSnippet',
    title: (0, nls_js_1.localize2)('label', "Surround with Snippet...")
};
