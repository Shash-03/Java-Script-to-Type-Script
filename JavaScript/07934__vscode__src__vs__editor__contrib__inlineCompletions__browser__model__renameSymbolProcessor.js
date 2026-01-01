"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.RenameSymbolProcessor = exports.RenameInferenceEngine = void 0;
const async_js_1 = require("../../../../../base/common/async.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const diff_js_1 = require("../../../../../base/common/diff/diff.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../../nls.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const textEdit_js_1 = require("../../../../common/core/edits/textEdit.js");
const position_js_1 = require("../../../../common/core/position.js");
const range_js_1 = require("../../../../common/core/range.js");
const encodedTokenAttributes_js_1 = require("../../../../common/encodedTokenAttributes.js");
const textModelEditSource_js_1 = require("../../../../common/textModelEditSource.js");
const rename_js_1 = require("../../../rename/browser/rename.js");
const commandIds_js_1 = require("../controller/commandIds.js");
const inlineSuggestionItem_js_1 = require("./inlineSuggestionItem.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
var RenameKind;
(function (RenameKind) {
    RenameKind["no"] = "no";
    RenameKind["yes"] = "yes";
    RenameKind["maybe"] = "maybe";
})(RenameKind || (RenameKind = {}));
(function (RenameKind) {
    function fromString(value) {
        switch (value) {
            case 'no': return RenameKind.no;
            case 'yes': return RenameKind.yes;
            case 'maybe': return RenameKind.maybe;
            default: return RenameKind.no;
        }
    }
    RenameKind.fromString = fromString;
})(RenameKind || (RenameKind = {}));
class RenameInferenceEngine {
    constructor() {
    }
    inferRename(textModel, editRange, insertText, wordDefinition) {
        // Extend the edit range to full lines to capture prefix/suffix renames
        const extendedRange = new range_js_1.Range(editRange.startLineNumber, 1, editRange.endLineNumber, textModel.getLineMaxColumn(editRange.endLineNumber));
        const startDiff = editRange.startColumn - extendedRange.startColumn;
        const endDiff = extendedRange.endColumn - editRange.endColumn;
        const originalText = textModel.getValueInRange(extendedRange);
        const modifiedText = textModel.getValueInRange(new range_js_1.Range(extendedRange.startLineNumber, extendedRange.startColumn, extendedRange.startLineNumber, extendedRange.startColumn + startDiff)) +
            insertText +
            textModel.getValueInRange(new range_js_1.Range(extendedRange.endLineNumber, extendedRange.endColumn - endDiff, extendedRange.endLineNumber, extendedRange.endColumn));
        // console.log(`Original: ${originalText} \nmodified: ${modifiedText}`);
        const others = [];
        const renames = [];
        let oldName = undefined;
        let newName = undefined;
        let position = undefined;
        const nesOffset = textModel.getOffsetAt(extendedRange.getStartPosition());
        const { changes: originalChanges } = (new diff_js_1.LcsDiff(new diff_js_1.StringDiffSequence(originalText), new diff_js_1.StringDiffSequence(modifiedText))).ComputeDiff(true);
        if (originalChanges.length === 0) {
            return undefined;
        }
        // Fold the changes to larger changes if the gap between two changes is a full word. This covers cases like renaming
        // `foo` to `abcfoobar`
        const changes = [];
        for (const change of originalChanges) {
            if (changes.length === 0) {
                changes.push(change);
                continue;
            }
            const lastChange = changes[changes.length - 1];
            const gapOriginalLength = change.originalStart - (lastChange.originalStart + lastChange.originalLength);
            if (gapOriginalLength > 0) {
                const gapStartOffset = nesOffset + lastChange.originalStart + lastChange.originalLength;
                const gapStartPos = textModel.getPositionAt(gapStartOffset);
                const wordRange = textModel.getWordAtPosition(gapStartPos);
                if (wordRange) {
                    const wordStartOffset = textModel.getOffsetAt(new position_js_1.Position(gapStartPos.lineNumber, wordRange.startColumn));
                    const wordEndOffset = textModel.getOffsetAt(new position_js_1.Position(gapStartPos.lineNumber, wordRange.endColumn));
                    const gapEndOffset = gapStartOffset + gapOriginalLength;
                    if (wordStartOffset <= gapStartOffset && gapEndOffset <= wordEndOffset && wordStartOffset <= gapEndOffset && gapEndOffset <= wordEndOffset) {
                        lastChange.originalLength = (change.originalStart + change.originalLength) - lastChange.originalStart;
                        lastChange.modifiedLength = (change.modifiedStart + change.modifiedLength) - lastChange.modifiedStart;
                        continue;
                    }
                }
            }
            changes.push(change);
        }
        let tokenDiff = 0;
        for (const change of changes) {
            const originalTextSegment = originalText.substring(change.originalStart, change.originalStart + change.originalLength);
            const insertedTextSegment = modifiedText.substring(change.modifiedStart, change.modifiedStart + change.modifiedLength);
            const startOffset = nesOffset + change.originalStart;
            const startPos = textModel.getPositionAt(startOffset);
            const endOffset = startOffset + change.originalLength;
            const endPos = textModel.getPositionAt(endOffset);
            const range = range_js_1.Range.fromPositions(startPos, endPos);
            const diff = insertedTextSegment.length - change.originalLength;
            // If the original text segment contains a whitespace character we don't consider this a rename since
            // identifiers in programming languages can't contain whitespace characters usually
            if (/\s/.test(originalTextSegment)) {
                others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                tokenDiff += diff;
                continue;
            }
            if (originalTextSegment.length > 0) {
                wordDefinition.lastIndex = 0;
                const match = wordDefinition.exec(originalTextSegment);
                if (match === null || match.index !== 0 || match[0].length !== originalTextSegment.length) {
                    others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                    tokenDiff += diff;
                    continue;
                }
            }
            // If the inserted text contains a whitespace character we don't consider this a rename since identifiers in
            // programming languages can't contain whitespace characters usually
            if (/\s/.test(insertedTextSegment)) {
                others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                tokenDiff += diff;
                continue;
            }
            if (insertedTextSegment.length > 0) {
                wordDefinition.lastIndex = 0;
                const match = wordDefinition.exec(insertedTextSegment);
                if (match === null || match.index !== 0 || match[0].length !== insertedTextSegment.length) {
                    others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                    tokenDiff += diff;
                    continue;
                }
            }
            const wordRange = textModel.getWordAtPosition(startPos);
            // If we don't have a word range at the start position of the current document then we
            // don't treat it as a rename assuming that the rename refactoring will fail as well since
            // there can't be an identifier at that position.
            if (wordRange === null) {
                others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                tokenDiff += diff;
                continue;
            }
            const originalStartColumn = change.originalStart + 1;
            const isInsertion = change.originalLength === 0 && change.modifiedLength > 0;
            let tokenInfo;
            // Word info is left aligned whereas token info is right aligned for insertions.
            // We prefer a suffix insertion for renames so we take the word range for the token info.
            if (isInsertion && originalStartColumn === wordRange.endColumn && wordRange.endColumn > wordRange.startColumn) {
                tokenInfo = this.getTokenAtPosition(textModel, new position_js_1.Position(startPos.lineNumber, wordRange.startColumn));
            }
            else {
                tokenInfo = this.getTokenAtPosition(textModel, startPos);
            }
            if (wordRange.startColumn !== tokenInfo.range.startColumn || wordRange.endColumn !== tokenInfo.range.endColumn) {
                others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                tokenDiff += diff;
                continue;
            }
            if (tokenInfo.type === encodedTokenAttributes_js_1.StandardTokenType.Other) {
                let identifier = textModel.getValueInRange(tokenInfo.range);
                if (identifier.length === 0) {
                    others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                    tokenDiff += diff;
                    continue;
                }
                if (oldName === undefined) {
                    oldName = identifier;
                }
                else if (oldName !== identifier) {
                    others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                    tokenDiff += diff;
                    continue;
                }
                // We assume that the new name starts at the same position as the old name from a token range perspective.
                const tokenStartPos = textModel.getOffsetAt(tokenInfo.range.getStartPosition()) - nesOffset + tokenDiff;
                const tokenEndPos = textModel.getOffsetAt(tokenInfo.range.getEndPosition()) - nesOffset + tokenDiff;
                identifier = modifiedText.substring(tokenStartPos, tokenEndPos + diff);
                if (identifier.length === 0) {
                    others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                    tokenDiff += diff;
                    continue;
                }
                if (newName === undefined) {
                    newName = identifier;
                }
                else if (newName !== identifier) {
                    others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                    tokenDiff += diff;
                    continue;
                }
                if (position === undefined) {
                    position = tokenInfo.range.getStartPosition();
                }
                if (oldName !== undefined && newName !== undefined && oldName.length > 0 && newName.length > 0 && oldName !== newName) {
                    renames.push(new textEdit_js_1.TextReplacement(tokenInfo.range, newName));
                }
                else {
                    renames.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                }
                tokenDiff += diff;
            }
            else {
                others.push(new textEdit_js_1.TextReplacement(range, insertedTextSegment));
                tokenDiff += insertedTextSegment.length - change.originalLength;
            }
        }
        if (oldName === undefined || newName === undefined || position === undefined || oldName.length === 0 || newName.length === 0 || oldName === newName) {
            return undefined;
        }
        wordDefinition.lastIndex = 0;
        let match = wordDefinition.exec(oldName);
        if (match === null || match.index !== 0 || match[0].length !== oldName.length) {
            return undefined;
        }
        wordDefinition.lastIndex = 0;
        match = wordDefinition.exec(newName);
        if (match === null || match.index !== 0 || match[0].length !== newName.length) {
            return undefined;
        }
        return {
            renames: { edits: renames, position, oldName, newName },
            others: { edits: others }
        };
    }
    getTokenAtPosition(textModel, position) {
        textModel.tokenization.tokenizeIfCheap(position.lineNumber);
        const tokens = textModel.tokenization.getLineTokens(position.lineNumber);
        const idx = tokens.findTokenIndexAtOffset(position.column - 1);
        return {
            type: tokens.getStandardTokenType(idx),
            range: new range_js_1.Range(position.lineNumber, 1 + tokens.getStartOffset(idx), position.lineNumber, 1 + tokens.getEndOffset(idx))
        };
    }
}
exports.RenameInferenceEngine = RenameInferenceEngine;
class RenameSymbolRunnable {
    constructor(languageFeaturesService, textModel, position, newName) {
        this._result = undefined;
        this._cancellationTokenSource = new cancellation_js_1.CancellationTokenSource();
        this._promise = (0, rename_js_1.rawRename)(languageFeaturesService.renameProvider, textModel, position, newName, this._cancellationTokenSource.token);
    }
    cancel() {
        this._cancellationTokenSource.cancel();
    }
    async getCount() {
        const result = await this.getResult();
        if (result === undefined) {
            return 0;
        }
        return result.edits.length;
    }
    async getWorkspaceEdit() {
        return this.getResult();
    }
    async getResult() {
        if (this._result === undefined) {
            this._result = await this._promise;
        }
        if (this._result.rejectReason) {
            return undefined;
        }
        return this._result;
    }
}
class RenameSymbolProcessor extends lifecycle_js_1.Disposable {
    constructor(_commandService, _languageFeaturesService, _languageConfigurationService, bulkEditService) {
        super();
        this._commandService = _commandService;
        this._languageFeaturesService = _languageFeaturesService;
        this._languageConfigurationService = _languageConfigurationService;
        this._renameInferenceEngine = new RenameInferenceEngine();
        const self = this;
        this._register(commands_js_1.CommandsRegistry.registerCommand(commandIds_js_1.renameSymbolCommandId, async (_, textModel, position, newName, source, id) => {
            if (self._renameRunnable === undefined) {
                return;
            }
            let workspaceEdit;
            if (self._renameRunnable.id !== id) {
                self._renameRunnable.runnable.cancel();
                self._renameRunnable = undefined;
                const runnable = new RenameSymbolRunnable(self._languageFeaturesService, textModel, position, newName);
                workspaceEdit = await runnable.getWorkspaceEdit();
            }
            else {
                workspaceEdit = await self._renameRunnable.runnable.getWorkspaceEdit();
                self._renameRunnable = undefined;
            }
            if (workspaceEdit === undefined) {
                return;
            }
            bulkEditService.apply(workspaceEdit, { reason: source });
        }));
    }
    async proposeRenameRefactoring(textModel, suggestItem, context) {
        if (!suggestItem.supportsRename || suggestItem.action?.kind !== 'edit' || context.selectedSuggestionInfo) {
            return suggestItem;
        }
        if (!(0, rename_js_1.hasProvider)(this._languageFeaturesService.renameProvider, textModel)) {
            return suggestItem;
        }
        const start = Date.now();
        const edit = suggestItem.action.textReplacement;
        const languageConfiguration = this._languageConfigurationService.getLanguageConfiguration(textModel.getLanguageId());
        // Check synchronously if a rename is possible
        const edits = this._renameInferenceEngine.inferRename(textModel, edit.range, edit.text, languageConfiguration.wordDefinition);
        if (edits === undefined || edits.renames.edits.length === 0) {
            return suggestItem;
        }
        const { oldName, newName, position, edits: renameEdits } = edits.renames;
        // Check asynchronously if a rename is possible
        let timedOut = false;
        const check = await (0, async_js_1.raceTimeout)(this.checkRenamePrecondition(suggestItem, textModel, position, oldName, newName), 100, () => { timedOut = true; });
        const renamePossible = check === RenameKind.yes || check === RenameKind.maybe;
        suggestItem.setRenameProcessingInfo({
            createdRename: renamePossible,
            duration: Date.now() - start,
            timedOut,
            droppedOtherEdits: renamePossible ? edits.others.edits.length : undefined,
            droppedRenameEdits: renamePossible ? renameEdits.length - 1 : undefined,
        });
        if (!renamePossible) {
            return suggestItem;
        }
        // Prepare the rename edits
        const id = suggestItem.identity.id;
        if (this._renameRunnable !== undefined) {
            this._renameRunnable.runnable.cancel();
            this._renameRunnable = undefined;
        }
        const runnable = new RenameSymbolRunnable(this._languageFeaturesService, textModel, position, newName);
        this._renameRunnable = { id, runnable };
        // Create alternative action
        const source = textModelEditSource_js_1.EditSources.inlineCompletionAccept({
            nes: suggestItem.isInlineEdit,
            requestUuid: suggestItem.requestUuid,
            providerId: suggestItem.source.provider.providerId,
            languageId: textModel.getLanguageId(),
            correlationId: suggestItem.getSourceCompletion().correlationId,
        });
        const command = {
            id: commandIds_js_1.renameSymbolCommandId,
            title: (0, nls_js_1.localize)('rename', "Rename"),
            arguments: [textModel, position, newName, source, id],
        };
        const alternativeAction = {
            label: (0, nls_js_1.localize)('rename', "Rename"),
            icon: codicons_js_1.Codicon.replaceAll,
            command,
            count: runnable.getCount(),
        };
        const renameAction = {
            kind: 'edit',
            range: renameEdits[0].range,
            insertText: renameEdits[0].text,
            snippetInfo: suggestItem.snippetInfo,
            alternativeAction,
            uri: textModel.uri
        };
        return inlineSuggestionItem_js_1.InlineSuggestionItem.create(suggestItem.withAction(renameAction), textModel, false);
    }
    async checkRenamePrecondition(suggestItem, textModel, position, oldName, newName) {
        // const result = await prepareRename(this._languageFeaturesService.renameProvider, textModel, position, CancellationToken.None);
        // if (result === undefined || result.rejectReason) {
        // 	return RenameKind.no;
        // }
        // return oldName === result.text ? RenameKind.yes : RenameKind.no;
        try {
            const result = await this._commandService.executeCommand('github.copilot.nes.prepareRename', textModel.uri, position, oldName, newName, suggestItem.requestUuid);
            if (result === undefined) {
                return RenameKind.no;
            }
            else {
                return RenameKind.fromString(result);
            }
        }
        catch (error) {
            return RenameKind.no;
        }
    }
}
exports.RenameSymbolProcessor = RenameSymbolProcessor;
