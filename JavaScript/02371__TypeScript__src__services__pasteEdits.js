"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pasteEditsProvider = pasteEditsProvider;
const ts_js_1 = require("./_namespaces/ts.js");
const helpers_js_1 = require("./refactors/helpers.js");
const moveToFile_js_1 = require("./refactors/moveToFile.js");
const fixId = "providePostPasteEdits";
/** @internal */
function pasteEditsProvider(targetFile, pastedText, pasteLocations, copiedFrom, host, preferences, formatContext, cancellationToken) {
    const changes = ts_js_1.textChanges.ChangeTracker.with({ host, formatContext, preferences }, changeTracker => pasteEdits(targetFile, pastedText, pasteLocations, copiedFrom, host, preferences, formatContext, cancellationToken, changeTracker));
    return { edits: changes, fixId };
}
function pasteEdits(targetFile, pastedText, pasteLocations, copiedFrom, host, preferences, formatContext, cancellationToken, changes) {
    let actualPastedText;
    if (pastedText.length !== pasteLocations.length) {
        actualPastedText = pastedText.length === 1 ? pastedText[0] : pastedText.join((0, ts_js_1.getNewLineOrDefaultFromHost)(formatContext.host, formatContext.options));
    }
    const statements = [];
    let newText = targetFile.text;
    for (let i = pasteLocations.length - 1; i >= 0; i--) {
        const { pos, end } = pasteLocations[i];
        newText = actualPastedText ? newText.slice(0, pos) + actualPastedText + newText.slice(end) : newText.slice(0, pos) + pastedText[i] + newText.slice(end);
    }
    let importAdder;
    ts_js_1.Debug.checkDefined(host.runWithTemporaryFileUpdate).call(host, targetFile.fileName, newText, (updatedProgram, originalProgram, updatedFile) => {
        importAdder = ts_js_1.codefix.createImportAdder(updatedFile, updatedProgram, preferences, host);
        if (copiedFrom?.range) {
            ts_js_1.Debug.assert(copiedFrom.range.length === pastedText.length);
            copiedFrom.range.forEach(copy => {
                const statementsInSourceFile = copiedFrom.file.statements;
                const startNodeIndex = (0, ts_js_1.findIndex)(statementsInSourceFile, s => s.end > copy.pos);
                if (startNodeIndex === -1)
                    return undefined;
                let endNodeIndex = (0, ts_js_1.findIndex)(statementsInSourceFile, s => s.end >= copy.end, startNodeIndex);
                /**
                 * [|console.log(a);
                 * |]
                 * console.log(b);
                 */
                if (endNodeIndex !== -1 && copy.end <= statementsInSourceFile[endNodeIndex].getStart()) {
                    endNodeIndex--;
                }
                statements.push(...statementsInSourceFile.slice(startNodeIndex, endNodeIndex === -1 ? statementsInSourceFile.length : endNodeIndex + 1));
            });
            ts_js_1.Debug.assertIsDefined(originalProgram, "no original program found");
            const originalProgramTypeChecker = originalProgram.getTypeChecker();
            const usageInfoRange = getUsageInfoRangeForPasteEdits(copiedFrom);
            const usage = (0, moveToFile_js_1.getUsageInfo)(copiedFrom.file, statements, originalProgramTypeChecker, (0, moveToFile_js_1.getExistingLocals)(updatedFile, statements, originalProgramTypeChecker), usageInfoRange);
            const useEsModuleSyntax = !(0, ts_js_1.fileShouldUseJavaScriptRequire)(targetFile.fileName, originalProgram, host, !!copiedFrom.file.commonJsModuleIndicator);
            (0, moveToFile_js_1.addExportsInOldFile)(copiedFrom.file, usage.targetFileImportsFromOldFile, changes, useEsModuleSyntax);
            (0, helpers_js_1.addTargetFileImports)(copiedFrom.file, usage.oldImportsNeededByTargetFile, usage.targetFileImportsFromOldFile, originalProgramTypeChecker, updatedProgram, importAdder);
        }
        else {
            const context = {
                sourceFile: updatedFile,
                program: originalProgram,
                cancellationToken,
                host,
                preferences,
                formatContext,
            };
            // `updatedRanges` represent the new ranges that account for the offset changes caused by pasting new text and
            // `offset` represents by how much the starting position of `pasteLocations` needs to be changed.
            //
            // We iterate over each updated range to get the node that wholly encloses the updated range.
            // For each child of that node, we checked for unresolved identifiers
            // within the updated range and try importing it.
            let offset = 0;
            pasteLocations.forEach((location, i) => {
                const oldTextLength = location.end - location.pos;
                const textToBePasted = actualPastedText ?? pastedText[i];
                const startPos = location.pos + offset;
                const endPos = startPos + textToBePasted.length;
                const range = { pos: startPos, end: endPos };
                offset += textToBePasted.length - oldTextLength;
                const enclosingNode = (0, ts_js_1.findAncestor)((0, ts_js_1.getTokenAtPosition)(context.sourceFile, range.pos), ancestorNode => (0, ts_js_1.rangeContainsRange)(ancestorNode, range));
                if (!enclosingNode)
                    return;
                (0, ts_js_1.forEachChild)(enclosingNode, function importUnresolvedIdentifiers(node) {
                    const isImportCandidate = (0, ts_js_1.isIdentifier)(node) &&
                        (0, ts_js_1.rangeContainsPosition)(range, node.getStart(updatedFile)) &&
                        !updatedProgram?.getTypeChecker().resolveName(node.text, node, ts_js_1.SymbolFlags.All, 
                        /*excludeGlobals*/ false);
                    if (isImportCandidate) {
                        return importAdder.addImportForUnresolvedIdentifier(context, node, 
                        /*useAutoImportProvider*/ true);
                    }
                    node.forEachChild(importUnresolvedIdentifiers);
                });
            });
        }
        importAdder.writeFixes(changes, (0, ts_js_1.getQuotePreference)(copiedFrom ? copiedFrom.file : targetFile, preferences));
    });
    /**
     * If there are no import fixes, getPasteEdits should return without making any changes to the file.
     */
    if (!importAdder.hasFixes()) {
        return;
    }
    pasteLocations.forEach((paste, i) => {
        changes.replaceRangeWithText(targetFile, { pos: paste.pos, end: paste.end }, actualPastedText ?? pastedText[i]);
    });
}
/**
 * Adjusts the range for `getUsageInfo` to correctly include identifiers at the edges of the copied text.
 */
function getUsageInfoRangeForPasteEdits({ file: sourceFile, range }) {
    const pos = range[0].pos;
    const end = range[range.length - 1].end;
    const startToken = (0, ts_js_1.getTokenAtPosition)(sourceFile, pos);
    const endToken = (0, ts_js_1.findTokenOnLeftOfPosition)(sourceFile, pos) ?? (0, ts_js_1.getTokenAtPosition)(sourceFile, end);
    // Since the range is only used to check identifiers, we do not need to adjust range when the tokens at the edges are not identifiers.
    return {
        pos: (0, ts_js_1.isIdentifier)(startToken) && pos <= startToken.getStart(sourceFile) ? startToken.getFullStart() : pos,
        end: (0, ts_js_1.isIdentifier)(endToken) && end === endToken.getEnd() ? ts_js_1.textChanges.getAdjustedEndPosition(sourceFile, endToken, {}) : end,
    };
}
