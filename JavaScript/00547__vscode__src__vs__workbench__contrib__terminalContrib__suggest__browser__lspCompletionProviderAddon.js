"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.LspCompletionProviderAddon = void 0;
exports.createCompletionItemPython = createCompletionItemPython;
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const terminalCompletionItem_js_1 = require("./terminalCompletionItem.js");
const position_js_1 = require("../../../../../editor/common/core/position.js");
const languages_js_1 = require("../../../../../editor/common/languages.js");
const terminal_js_1 = require("../../../../../platform/terminal/common/terminal.js");
class LspCompletionProviderAddon extends lifecycle_js_1.Disposable {
    constructor(provider, textVirtualModel, lspTerminalModelContentProvider) {
        super();
        this.id = 'lsp';
        this.isBuiltin = true;
        this.shellTypes = [terminal_js_1.GeneralShellType.Python];
        this._provider = provider;
        this._textVirtualModel = textVirtualModel;
        this._lspTerminalModelContentProvider = lspTerminalModelContentProvider;
        this.triggerCharacters = provider.triggerCharacters ? [...provider.triggerCharacters, ' ', '('] : [' ', '('];
    }
    activate(terminal) {
        // console.log('activate');
    }
    async provideCompletions(value, cursorPosition, token) {
        // Apply edit for non-executed current commandline --> Pretend we are typing in the real-document.
        this._lspTerminalModelContentProvider.trackPromptInputToVirtualFile(value);
        const textBeforeCursor = value.substring(0, cursorPosition);
        const lines = textBeforeCursor.split('\n');
        const column = lines[lines.length - 1].length + 1;
        // Get line from virtualDocument, not from terminal
        const lineNum = this._textVirtualModel.object.textEditorModel.getLineCount();
        const positionVirtualDocument = new position_js_1.Position(lineNum, column);
        const completions = [];
        if (this._provider && this._provider._debugDisplayName !== 'wordbasedCompletions') {
            const result = await this._provider.provideCompletionItems(this._textVirtualModel.object.textEditorModel, positionVirtualDocument, { triggerKind: languages_js_1.CompletionTriggerKind.TriggerCharacter }, token);
            for (const item of (result?.suggestions || [])) {
                // TODO: Support more terminalCompletionItemKind for [different LSP providers](https://github.com/microsoft/vscode/issues/249479)
                const convertedKind = item.kind ? (0, terminalCompletionItem_js_1.mapLspKindToTerminalKind)(item.kind) : terminalCompletionItem_js_1.TerminalCompletionItemKind.Method;
                const completionItemTemp = createCompletionItemPython(cursorPosition, textBeforeCursor, convertedKind, 'lspCompletionItem', undefined);
                const terminalCompletion = {
                    label: item.label,
                    provider: `lsp:${item.extensionId?.value}`,
                    detail: item.detail,
                    documentation: item.documentation,
                    kind: convertedKind,
                    replacementRange: completionItemTemp.replacementRange,
                };
                // Store unresolved item and provider for lazy resolution if needed
                if (this._provider.resolveCompletionItem && (!item.detail || !item.documentation)) {
                    terminalCompletion._unresolvedItem = item;
                    terminalCompletion._resolveProvider = this._provider;
                }
                completions.push(terminalCompletion);
            }
        }
        return completions;
    }
}
exports.LspCompletionProviderAddon = LspCompletionProviderAddon;
function createCompletionItemPython(cursorPosition, prefix, kind, label, detail) {
    const lastWord = getLastWord(prefix);
    return {
        label,
        detail: detail ?? '',
        replacementRange: [cursorPosition - lastWord.length, cursorPosition],
        kind: kind ?? terminalCompletionItem_js_1.TerminalCompletionItemKind.Method
    };
}
function getLastWord(prefix) {
    if (prefix.endsWith(' ')) {
        return '';
    }
    if (prefix.endsWith('.')) {
        return '';
    }
    const lastSpaceIndex = prefix.lastIndexOf(' ');
    const lastDotIndex = prefix.lastIndexOf('.');
    const lastParenIndex = prefix.lastIndexOf('(');
    // Get the maximum index (most recent delimiter)
    const lastDelimiterIndex = Math.max(lastSpaceIndex, lastDotIndex, lastParenIndex);
    // If no delimiter found, return the entire prefix
    if (lastDelimiterIndex === -1) {
        return prefix;
    }
    // Return the substring after the last delimiter
    return prefix.substring(lastDelimiterIndex + 1);
}
