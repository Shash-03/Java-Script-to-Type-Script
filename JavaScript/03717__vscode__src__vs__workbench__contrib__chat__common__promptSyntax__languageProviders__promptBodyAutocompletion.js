"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptBodyAutocompletion = void 0;
const resources_js_1 = require("../../../../../../base/common/resources.js");
const promptTypes_js_1 = require("../promptTypes.js");
const languages_js_1 = require("../../../../../../editor/common/languages.js");
const range_js_1 = require("../../../../../../editor/common/core/range.js");
const charCode_js_1 = require("../../../../../../base/common/charCode.js");
const wordHelper_js_1 = require("../../../../../../editor/common/core/wordHelper.js");
const chatParserTypes_js_1 = require("../../requestParser/chatParserTypes.js");
/**
 * Provides autocompletion for the variables inside prompt bodies.
 * - #file: paths to files and folders in the workspace
 * - # tool names
 */
class PromptBodyAutocompletion {
    constructor(fileService, languageModelToolsService) {
        this.fileService = fileService;
        this.languageModelToolsService = languageModelToolsService;
        /**
         * Debug display name for this provider.
         */
        this._debugDisplayName = 'PromptBodyAutocompletion';
        /**
         * List of trigger characters handled by this provider.
         */
        this.triggerCharacters = [':', '.', '/', '\\'];
    }
    /**
     * The main function of this provider that calculates
     * completion items based on the provided arguments.
     */
    async provideCompletionItems(model, position, context, token) {
        const promptsType = (0, promptTypes_js_1.getPromptsTypeForLanguageId)(model.getLanguageId());
        if (!promptsType) {
            return undefined;
        }
        const reference = await this.findVariableReference(model, position, token);
        if (!reference) {
            return undefined;
        }
        const suggestions = [];
        switch (reference.type) {
            case 'file':
                if (reference.contentRange.containsPosition(position)) {
                    // inside the link range
                    await this.collectFilePathCompletions(model, position, reference.contentRange, suggestions);
                }
                else {
                    await this.collectDefaultCompletions(model, reference.range, promptsType, suggestions);
                }
                break;
            case 'tool':
                if (reference.contentRange.containsPosition(position)) {
                    if (promptsType === promptTypes_js_1.PromptsType.agent || promptsType === promptTypes_js_1.PromptsType.prompt) {
                        await this.collectToolCompletions(model, position, reference.contentRange, suggestions);
                    }
                }
                else {
                    await this.collectDefaultCompletions(model, reference.range, promptsType, suggestions);
                }
                break;
            default:
                await this.collectDefaultCompletions(model, reference.range, promptsType, suggestions);
        }
        return { suggestions };
    }
    async collectToolCompletions(model, position, toolRange, suggestions) {
        for (const toolName of this.languageModelToolsService.getFullReferenceNames()) {
            suggestions.push({
                label: toolName,
                kind: languages_js_1.CompletionItemKind.Value,
                filterText: toolName,
                insertText: toolName,
                range: toolRange,
            });
        }
    }
    async collectFilePathCompletions(model, position, pathRange, suggestions) {
        const pathUntilPosition = model.getValueInRange(pathRange.setEndPosition(position.lineNumber, position.column));
        const pathSeparator = pathUntilPosition.includes('/') || !pathUntilPosition.includes('\\') ? '/' : '\\';
        let parentFolderPath;
        if (pathUntilPosition.match(/[^\/]\.\.$/i)) { // ends with `..`
            parentFolderPath = pathUntilPosition + pathSeparator;
        }
        else {
            let i = pathUntilPosition.length - 1;
            while (i >= 0 && ![charCode_js_1.CharCode.Slash, charCode_js_1.CharCode.Backslash].includes(pathUntilPosition.charCodeAt(i))) {
                i--;
            }
            parentFolderPath = pathUntilPosition.substring(0, i + 1); // the segment up to the `/` or `\` before the position
        }
        const retriggerCommand = { id: 'editor.action.triggerSuggest', title: 'Suggest' };
        try {
            const currentFolder = resources_js_1.extUri.resolvePath((0, resources_js_1.dirname)(model.uri), parentFolderPath);
            const { children } = await this.fileService.resolve(currentFolder);
            if (children) {
                for (const child of children) {
                    const insertText = (parentFolderPath || ('.' + pathSeparator)) + child.name;
                    suggestions.push({
                        label: child.name + (child.isDirectory ? pathSeparator : ''),
                        kind: child.isDirectory ? languages_js_1.CompletionItemKind.Folder : languages_js_1.CompletionItemKind.File,
                        range: pathRange,
                        insertText: insertText + (child.isDirectory ? pathSeparator : ''),
                        filterText: insertText,
                        command: child.isDirectory ? retriggerCommand : undefined
                    });
                }
            }
        }
        catch (e) {
            // ignore errors accessing the folder location
        }
        suggestions.push({
            label: '..',
            kind: languages_js_1.CompletionItemKind.Folder,
            insertText: parentFolderPath + '..' + pathSeparator,
            range: pathRange,
            filterText: parentFolderPath + '..',
            command: retriggerCommand
        });
    }
    /**
     * Finds a file reference that suites the provided `position`.
     */
    async findVariableReference(model, position, token) {
        if (model.getLineContent(1).trimEnd() === '---') {
            let i = 2;
            while (i <= model.getLineCount() && model.getLineContent(i).trimEnd() !== '---') {
                i++;
            }
            if (i >= position.lineNumber) {
                // inside front matter
                return undefined;
            }
        }
        const reg = new RegExp(`${chatParserTypes_js_1.chatVariableLeader}[^\\s#]*`, 'g');
        const varWord = (0, wordHelper_js_1.getWordAtText)(position.column, reg, model.getLineContent(position.lineNumber), 0);
        if (!varWord) {
            return undefined;
        }
        const range = new range_js_1.Range(position.lineNumber, varWord.startColumn + 1, position.lineNumber, varWord.endColumn);
        const nameMatch = varWord.word.match(/^#(\w+:)?/);
        if (nameMatch) {
            const contentCol = varWord.startColumn + nameMatch[0].length;
            if (nameMatch[1] === 'file:') {
                return { type: 'file', contentRange: new range_js_1.Range(position.lineNumber, contentCol, position.lineNumber, varWord.endColumn), range };
            }
            else if (nameMatch[1] === 'tool:') {
                return { type: 'tool', contentRange: new range_js_1.Range(position.lineNumber, contentCol, position.lineNumber, varWord.endColumn), range };
            }
        }
        return { type: '', contentRange: range, range };
    }
    async collectDefaultCompletions(model, range, promptFileType, suggestions) {
        const labels = promptFileType === promptTypes_js_1.PromptsType.instructions ? ['file'] : ['file', 'tool'];
        labels.forEach(label => {
            suggestions.push({
                label: `${label}:`,
                kind: languages_js_1.CompletionItemKind.Keyword,
                insertText: `${label}:`,
                range: range,
                command: { id: 'editor.action.triggerSuggest', title: 'Suggest' }
            });
        });
    }
}
exports.PromptBodyAutocompletion = PromptBodyAutocompletion;
