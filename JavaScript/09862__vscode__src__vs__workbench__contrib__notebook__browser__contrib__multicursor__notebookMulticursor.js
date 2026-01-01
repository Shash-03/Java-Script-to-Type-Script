"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotebookMultiCursorController = exports.NOTEBOOK_MULTI_CURSOR_CONTEXT = exports.NotebookMultiCursorState = void 0;
const nls_js_1 = require("../../../../../../nls.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const keyCodes_js_1 = require("../../../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const map_js_1 = require("../../../../../../base/common/map.js");
const editorConfiguration_js_1 = require("../../../../../../editor/browser/config/editorConfiguration.js");
const coreCommands_js_1 = require("../../../../../../editor/browser/coreCommands.js");
const editorExtensions_js_1 = require("../../../../../../editor/browser/editorExtensions.js");
const codeEditorWidget_js_1 = require("../../../../../../editor/browser/widget/codeEditor/codeEditorWidget.js");
const editorOptions_js_1 = require("../../../../../../editor/common/config/editorOptions.js");
const position_js_1 = require("../../../../../../editor/common/core/position.js");
const selection_js_1 = require("../../../../../../editor/common/core/selection.js");
const wordHelper_js_1 = require("../../../../../../editor/common/core/wordHelper.js");
const cursor_js_1 = require("../../../../../../editor/common/cursor/cursor.js");
const cursorDeleteOperations_js_1 = require("../../../../../../editor/common/cursor/cursorDeleteOperations.js");
const cursorCommon_js_1 = require("../../../../../../editor/common/cursorCommon.js");
const cursorEvents_js_1 = require("../../../../../../editor/common/cursorEvents.js");
const editorCommon_js_1 = require("../../../../../../editor/common/editorCommon.js");
const textModel_js_1 = require("../../../../../../editor/common/model/textModel.js");
const viewModelEventDispatcher_js_1 = require("../../../../../../editor/common/viewModelEventDispatcher.js");
const actions_js_1 = require("../../../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../../../platform/contextkey/common/contextkey.js");
const keybindingsRegistry_js_1 = require("../../../../../../platform/keybinding/common/keybindingsRegistry.js");
const undoRedo_js_1 = require("../../../../../../platform/undoRedo/common/undoRedo.js");
const contributions_js_1 = require("../../../../../common/contributions.js");
const editorService_js_1 = require("../../../../../services/editor/common/editorService.js");
const notebookContextKeys_js_1 = require("../../../common/notebookContextKeys.js");
const coreActions_js_1 = require("../../controller/coreActions.js");
const notebookBrowser_js_1 = require("../../notebookBrowser.js");
const notebookEditorExtensions_js_1 = require("../../notebookEditorExtensions.js");
const cellEditorOptions_js_1 = require("../../view/cellParts/cellEditorOptions.js");
const notebookFindWidget_js_1 = require("../find/notebookFindWidget.js");
const notebookCellTextModel_js_1 = require("../../../common/model/notebookCellTextModel.js");
const NOTEBOOK_ADD_FIND_MATCH_TO_SELECTION_ID = 'notebook.addFindMatchToSelection';
const NOTEBOOK_SELECT_ALL_FIND_MATCHES_ID = 'notebook.selectAllFindMatches';
var NotebookMultiCursorState;
(function (NotebookMultiCursorState) {
    NotebookMultiCursorState[NotebookMultiCursorState["Idle"] = 0] = "Idle";
    NotebookMultiCursorState[NotebookMultiCursorState["Selecting"] = 1] = "Selecting";
    NotebookMultiCursorState[NotebookMultiCursorState["Editing"] = 2] = "Editing";
})(NotebookMultiCursorState || (exports.NotebookMultiCursorState = NotebookMultiCursorState = {}));
exports.NOTEBOOK_MULTI_CURSOR_CONTEXT = {
    IsNotebookMultiCursor: new contextkey_js_1.RawContextKey('isNotebookMultiSelect', false),
    NotebookMultiSelectCursorState: new contextkey_js_1.RawContextKey('notebookMultiSelectCursorState', NotebookMultiCursorState.Idle),
};
class NotebookMultiCursorController extends lifecycle_js_1.Disposable {
    getState() {
        return this.state;
    }
    constructor(notebookEditor, contextKeyService, textModelService, languageConfigurationService, accessibilityService, configurationService, undoRedoService) {
        super();
        this.notebookEditor = notebookEditor;
        this.contextKeyService = contextKeyService;
        this.textModelService = textModelService;
        this.languageConfigurationService = languageConfigurationService;
        this.accessibilityService = accessibilityService;
        this.configurationService = configurationService;
        this.undoRedoService = undoRedoService;
        this.word = '';
        this.trackedCells = [];
        this.totalMatchesCount = 0;
        this._onDidChangeAnchorCell = this._register(new event_js_1.Emitter());
        this.onDidChangeAnchorCell = this._onDidChangeAnchorCell.event;
        this.anchorDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.cursorsDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.cursorsControllers = new map_js_1.ResourceMap();
        this.state = NotebookMultiCursorState.Idle;
        this._nbIsMultiSelectSession = exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.IsNotebookMultiCursor.bindTo(this.contextKeyService);
        this._nbMultiSelectState = exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.NotebookMultiSelectCursorState.bindTo(this.contextKeyService);
        this.anchorCell = this.notebookEditor.activeCellAndCodeEditor;
        // anchor cell will catch and relay all type, cut, paste events to the cursors controllers
        // need to create new controllers when the anchor cell changes, then update their listeners
        // ** cursor controllers need to happen first, because anchor listeners relay to them
        this._register(this.onDidChangeAnchorCell(async () => {
            await this.syncCursorsControllers();
            this.syncAnchorListeners();
        }));
    }
    syncAnchorListeners() {
        this.anchorDisposables.clear();
        if (!this.anchorCell) {
            throw new Error('Anchor cell is undefined');
        }
        // typing
        this.anchorDisposables.add(this.anchorCell[1].onWillType((input) => {
            const collector = new viewModelEventDispatcher_js_1.ViewModelEventsCollector();
            this.trackedCells.forEach(cell => {
                const controller = this.cursorsControllers.get(cell.cellViewModel.uri);
                if (!controller) {
                    // should not happen
                    return;
                }
                if (cell.cellViewModel.handle !== this.anchorCell?.[0].handle) { // don't relay to active cell, already has a controller for typing
                    controller.type(collector, input, 'keyboard');
                }
            });
        }));
        this.anchorDisposables.add(this.anchorCell[1].onDidType(() => {
            this.state = NotebookMultiCursorState.Editing; // typing will continue to work as normal across ranges, just preps for another cmd+d
            this._nbMultiSelectState.set(NotebookMultiCursorState.Editing);
            const anchorController = this.cursorsControllers.get(this.anchorCell[0].uri);
            if (!anchorController) {
                return;
            }
            const activeSelections = this.notebookEditor.activeCodeEditor?.getSelections();
            if (!activeSelections) {
                return;
            }
            // need to keep anchor cursor controller in sync manually (for delete usage), since we don't relay type event to it
            anchorController.setSelections(new viewModelEventDispatcher_js_1.ViewModelEventsCollector(), 'keyboard', activeSelections, cursorEvents_js_1.CursorChangeReason.Explicit);
            this.trackedCells.forEach(cell => {
                const controller = this.cursorsControllers.get(cell.cellViewModel.uri);
                if (!controller) {
                    return;
                }
                // this is used upon exiting the multicursor session to set the selections back to the correct cursor state
                cell.initialSelection = controller.getSelection();
                // clear tracked selection data as it is invalid once typing begins
                cell.matchSelections = [];
            });
            this.updateLazyDecorations();
        }));
        // arrow key navigation
        this.anchorDisposables.add(this.anchorCell[1].onDidChangeCursorSelection((e) => {
            if (e.source === 'mouse') {
                this.resetToIdleState();
                return;
            }
            // ignore this event if it was caused by a typing event or a delete (NotSet and RecoverFromMarkers respectively)
            if (!e.oldSelections || e.reason === cursorEvents_js_1.CursorChangeReason.NotSet || e.reason === cursorEvents_js_1.CursorChangeReason.RecoverFromMarkers) {
                return;
            }
            const translation = {
                deltaStartCol: e.selection.startColumn - e.oldSelections[0].startColumn,
                deltaStartLine: e.selection.startLineNumber - e.oldSelections[0].startLineNumber,
                deltaEndCol: e.selection.endColumn - e.oldSelections[0].endColumn,
                deltaEndLine: e.selection.endLineNumber - e.oldSelections[0].endLineNumber,
            };
            const translationDir = e.selection.getDirection();
            this.trackedCells.forEach(cell => {
                const controller = this.cursorsControllers.get(cell.cellViewModel.uri);
                if (!controller) {
                    return;
                }
                const newSelections = controller.getSelections().map(selection => {
                    const newStartCol = selection.startColumn + translation.deltaStartCol;
                    const newStartLine = selection.startLineNumber + translation.deltaStartLine;
                    const newEndCol = selection.endColumn + translation.deltaEndCol;
                    const newEndLine = selection.endLineNumber + translation.deltaEndLine;
                    return selection_js_1.Selection.createWithDirection(newStartLine, newStartCol, newEndLine, newEndCol, translationDir);
                });
                controller.setSelections(new viewModelEventDispatcher_js_1.ViewModelEventsCollector(), e.source, newSelections, cursorEvents_js_1.CursorChangeReason.Explicit);
            });
            this.updateLazyDecorations();
        }));
        // core actions
        this.anchorDisposables.add(this.anchorCell[1].onWillTriggerEditorOperationEvent((e) => {
            this.handleEditorOperationEvent(e);
        }));
        // exit mode
        this.anchorDisposables.add(this.anchorCell[1].onDidBlurEditorWidget(() => {
            if (this.state === NotebookMultiCursorState.Selecting || this.state === NotebookMultiCursorState.Editing) {
                this.resetToIdleState();
            }
        }));
    }
    async syncCursorsControllers() {
        this.cursorsDisposables.clear(); // TODO: dial this back for perf and just update the relevant controllers
        await Promise.all(this.trackedCells.map(async (cell) => {
            const controller = await this.createCursorController(cell);
            if (!controller) {
                return;
            }
            this.cursorsControllers.set(cell.cellViewModel.uri, controller);
            const selections = cell.matchSelections;
            controller.setSelections(new viewModelEventDispatcher_js_1.ViewModelEventsCollector(), undefined, selections, cursorEvents_js_1.CursorChangeReason.Explicit);
        }));
        this.updateLazyDecorations();
    }
    async createCursorController(cell) {
        const textModelRef = await this.textModelService.createModelReference(cell.cellViewModel.uri);
        const textModel = textModelRef.object.textEditorModel;
        if (!textModel) {
            return undefined;
        }
        const cursorSimpleModel = this.constructCursorSimpleModel(cell.cellViewModel);
        const converter = this.constructCoordinatesConverter();
        const editorConfig = cell.editorConfig;
        const controller = this.cursorsDisposables.add(new cursor_js_1.CursorsController(textModel, cursorSimpleModel, converter, new cursorCommon_js_1.CursorConfiguration(textModel.getLanguageId(), textModel.getOptions(), editorConfig, this.languageConfigurationService)));
        controller.setSelections(new viewModelEventDispatcher_js_1.ViewModelEventsCollector(), undefined, cell.matchSelections, cursorEvents_js_1.CursorChangeReason.Explicit);
        return controller;
    }
    constructCoordinatesConverter() {
        return {
            convertViewPositionToModelPosition(viewPosition) {
                return viewPosition;
            },
            convertViewRangeToModelRange(viewRange) {
                return viewRange;
            },
            validateViewPosition(viewPosition, expectedModelPosition) {
                return viewPosition;
            },
            validateViewRange(viewRange, expectedModelRange) {
                return viewRange;
            },
            convertModelPositionToViewPosition(modelPosition, affinity, allowZeroLineNumber, belowHiddenRanges) {
                return modelPosition;
            },
            convertModelRangeToViewRange(modelRange, affinity) {
                return modelRange;
            },
            modelPositionIsVisible(modelPosition) {
                return true;
            },
            getModelLineViewLineCount(modelLineNumber) {
                return 1;
            },
            getViewLineNumberOfModelPosition(modelLineNumber, modelColumn) {
                return modelLineNumber;
            }
        };
    }
    constructCursorSimpleModel(cell) {
        return {
            getLineCount() {
                return cell.textBuffer.getLineCount();
            },
            getLineContent(lineNumber) {
                return cell.textBuffer.getLineContent(lineNumber);
            },
            getLineMinColumn(lineNumber) {
                return cell.textBuffer.getLineMinColumn(lineNumber);
            },
            getLineMaxColumn(lineNumber) {
                return cell.textBuffer.getLineMaxColumn(lineNumber);
            },
            getLineFirstNonWhitespaceColumn(lineNumber) {
                return cell.textBuffer.getLineFirstNonWhitespaceColumn(lineNumber);
            },
            getLineLastNonWhitespaceColumn(lineNumber) {
                return cell.textBuffer.getLineLastNonWhitespaceColumn(lineNumber);
            },
            normalizePosition(position, affinity) {
                return position;
            },
            getLineIndentColumn(lineNumber) {
                return (0, textModel_js_1.indentOfLine)(cell.textBuffer.getLineContent(lineNumber)) + 1;
            }
        };
    }
    handleEditorOperationEvent(e) {
        this.trackedCells.forEach(cell => {
            if (cell.cellViewModel.handle === this.anchorCell?.[0].handle) {
                return;
            }
            const eventsCollector = new viewModelEventDispatcher_js_1.ViewModelEventsCollector();
            const controller = this.cursorsControllers.get(cell.cellViewModel.uri);
            if (!controller) {
                return;
            }
            this.executeEditorOperation(controller, eventsCollector, e);
        });
    }
    executeEditorOperation(controller, eventsCollector, e) {
        switch (e.handlerId) {
            case editorCommon_js_1.Handler.CompositionStart:
                controller.startComposition(eventsCollector);
                break;
            case editorCommon_js_1.Handler.CompositionEnd:
                controller.endComposition(eventsCollector, e.source);
                break;
            case editorCommon_js_1.Handler.ReplacePreviousChar: {
                const args = e.payload;
                controller.compositionType(eventsCollector, args.text || '', args.replaceCharCnt || 0, 0, 0, e.source);
                break;
            }
            case editorCommon_js_1.Handler.CompositionType: {
                const args = e.payload;
                controller.compositionType(eventsCollector, args.text || '', args.replacePrevCharCnt || 0, args.replaceNextCharCnt || 0, args.positionDelta || 0, e.source);
                break;
            }
            case editorCommon_js_1.Handler.Paste: {
                const args = e.payload;
                controller.paste(eventsCollector, args.text || '', args.pasteOnNewLine || false, args.multicursorText || null, e.source);
                break;
            }
            case editorCommon_js_1.Handler.Cut:
                controller.cut(eventsCollector, e.source);
                break;
        }
    }
    updateViewModelSelections() {
        for (const cell of this.trackedCells) {
            const controller = this.cursorsControllers.get(cell.cellViewModel.uri);
            if (!controller) {
                // should not happen
                return;
            }
            cell.cellViewModel.setSelections(controller.getSelections());
        }
    }
    updateFinalUndoRedo() {
        const anchorCellModel = this.anchorCell?.[1].getModel();
        if (!anchorCellModel) {
            // should not happen
            return;
        }
        const newElementsMap = new map_js_1.ResourceMap();
        const resources = [];
        this.trackedCells.forEach(trackedMatch => {
            const undoRedoState = trackedMatch.undoRedoHistory;
            if (!undoRedoState) {
                return;
            }
            resources.push(trackedMatch.cellViewModel.uri);
            const currentPastElements = this.undoRedoService.getElements(trackedMatch.cellViewModel.uri).past.slice();
            const oldPastElements = trackedMatch.undoRedoHistory.past.slice();
            const newElements = currentPastElements.slice(oldPastElements.length);
            if (newElements.length === 0) {
                return;
            }
            newElementsMap.set(trackedMatch.cellViewModel.uri, newElements);
            this.undoRedoService.removeElements(trackedMatch.cellViewModel.uri);
            oldPastElements.forEach(element => {
                this.undoRedoService.pushElement(element);
            });
        });
        this.undoRedoService.pushElement({
            type: undoRedo_js_1.UndoRedoElementType.Workspace,
            resources: resources,
            label: 'Multi Cursor Edit',
            code: 'multiCursorEdit',
            confirmBeforeUndo: false,
            undo: async () => {
                newElementsMap.forEach(async (value) => {
                    value.reverse().forEach(async (element) => {
                        await element.undo();
                    });
                });
            },
            redo: async () => {
                newElementsMap.forEach(async (value) => {
                    value.forEach(async (element) => {
                        await element.redo();
                    });
                });
            }
        });
    }
    resetToIdleState() {
        this.state = NotebookMultiCursorState.Idle;
        this._nbMultiSelectState.set(NotebookMultiCursorState.Idle);
        this._nbIsMultiSelectSession.set(false);
        this.updateFinalUndoRedo();
        this.trackedCells.forEach(cell => {
            this.clearDecorations(cell);
            cell.cellViewModel.setSelections([cell.initialSelection]); // correct cursor placement upon exiting cmd-d session
        });
        this.anchorDisposables.clear();
        this.anchorCell = undefined;
        this.cursorsDisposables.clear();
        this.cursorsControllers.clear();
        this.trackedCells = [];
        this.totalMatchesCount = 0;
        this.startPosition = undefined;
        this.word = '';
    }
    async findAndTrackNextSelection(focusedCell) {
        if (this.state === NotebookMultiCursorState.Idle) { // move cursor to end of the symbol + track it, transition to selecting state
            const textModel = focusedCell.textModel;
            if (!textModel) {
                return;
            }
            const inputSelection = focusedCell.getSelections()[0];
            const word = this.getWord(inputSelection, textModel);
            if (!word) {
                return;
            }
            this.word = word.word;
            // Record the total number of matches at the beginning of the selection process for performance
            const notebookTextModel = this.notebookEditor.textModel;
            if (notebookTextModel) {
                const allMatches = notebookTextModel.findMatches(this.word, false, true, wordHelper_js_1.USUAL_WORD_SEPARATORS);
                this.totalMatchesCount = allMatches.reduce((sum, cellMatch) => sum + cellMatch.matches.length, 0);
            }
            const index = this.notebookEditor.getCellIndex(focusedCell);
            if (index === undefined) {
                return;
            }
            this.startPosition = {
                cellIndex: index,
                position: new position_js_1.Position(inputSelection.startLineNumber, word.startColumn),
            };
            const newSelection = new selection_js_1.Selection(inputSelection.startLineNumber, word.startColumn, inputSelection.startLineNumber, word.endColumn);
            focusedCell.setSelections([newSelection]);
            this.anchorCell = this.notebookEditor.activeCellAndCodeEditor;
            if (!this.anchorCell || this.anchorCell[0].handle !== focusedCell.handle) {
                throw new Error('Active cell is not the same as the cell passed as context');
            }
            if (!(this.anchorCell[1] instanceof codeEditorWidget_js_1.CodeEditorWidget)) {
                throw new Error('Active cell is not an instance of CodeEditorWidget');
            }
            await this.updateTrackedCell(focusedCell, [newSelection]);
            this._nbIsMultiSelectSession.set(true);
            this.state = NotebookMultiCursorState.Selecting;
            this._nbMultiSelectState.set(NotebookMultiCursorState.Selecting);
            this._onDidChangeAnchorCell.fire();
        }
        else if (this.state === NotebookMultiCursorState.Selecting) { // use the word we stored from idle state transition to find next match, track it
            const notebookTextModel = this.notebookEditor.textModel;
            if (!notebookTextModel) {
                return; // should not happen
            }
            const index = this.notebookEditor.getCellIndex(focusedCell);
            if (index === undefined) {
                return; // should not happen
            }
            if (!this.startPosition) {
                return; // should not happen
            }
            // Check if all matches are already covered by selections to avoid infinite looping
            const totalSelections = this.trackedCells.reduce((sum, trackedCell) => sum + trackedCell.matchSelections.length, 0);
            if (totalSelections >= this.totalMatchesCount) {
                // All matches are already selected, make this a no-op like in regular editors
                return;
            }
            const findResult = notebookTextModel.findNextMatch(this.word, { cellIndex: index, position: focusedCell.getSelections()[focusedCell.getSelections().length - 1].getEndPosition() }, false, true, wordHelper_js_1.USUAL_WORD_SEPARATORS, this.startPosition);
            if (!findResult) {
                return;
            }
            const findResultCellViewModel = this.notebookEditor.getCellByHandle(findResult.cell.handle);
            if (!findResultCellViewModel) {
                return;
            }
            if (findResult.cell.handle === focusedCell.handle) { // match is in the same cell, find tracked entry, update and set selections in viewmodel and cursorController
                const selections = [...focusedCell.getSelections(), selection_js_1.Selection.fromRange(findResult.match.range, selection_js_1.SelectionDirection.LTR)];
                const trackedCell = await this.updateTrackedCell(focusedCell, selections);
                findResultCellViewModel.setSelections(trackedCell.matchSelections);
            }
            else if (findResult.cell.handle !== focusedCell.handle) { // result is in a different cell, move focus there and apply selection, then update anchor
                await this.notebookEditor.revealRangeInViewAsync(findResultCellViewModel, findResult.match.range);
                await this.notebookEditor.focusNotebookCell(findResultCellViewModel, 'editor');
                const trackedCell = await this.updateTrackedCell(findResultCellViewModel, [selection_js_1.Selection.fromRange(findResult.match.range, selection_js_1.SelectionDirection.LTR)]);
                findResultCellViewModel.setSelections(trackedCell.matchSelections);
                this.anchorCell = this.notebookEditor.activeCellAndCodeEditor;
                if (!this.anchorCell || !(this.anchorCell[1] instanceof codeEditorWidget_js_1.CodeEditorWidget)) {
                    throw new Error('Active cell is not an instance of CodeEditorWidget');
                }
                this._onDidChangeAnchorCell.fire();
                // we set the decorations manually for the cell we have just departed, since it blurs
                // we can find the match with the handle that the find and track request originated
                this.initializeMultiSelectDecorations(this.trackedCells.find(trackedCell => trackedCell.cellViewModel.handle === focusedCell.handle));
            }
        }
    }
    async selectAllMatches(focusedCell, matches) {
        const notebookTextModel = this.notebookEditor.textModel;
        if (!notebookTextModel) {
            return; // should not happen
        }
        if (matches) {
            await this.handleFindWidgetSelectAllMatches(matches);
        }
        else {
            await this.handleCellEditorSelectAllMatches(notebookTextModel, focusedCell);
        }
        await this.syncCursorsControllers();
        this.syncAnchorListeners();
        this.updateLazyDecorations();
    }
    async handleFindWidgetSelectAllMatches(matches) {
        // TODO: support selecting state maybe. UX could get confusing since selecting state could be hit via ctrl+d which would have different filters (case sensetive + whole word)
        if (this.state !== NotebookMultiCursorState.Idle) {
            return;
        }
        if (!matches.length) {
            return;
        }
        await this.notebookEditor.focusNotebookCell(matches[0].cell, 'editor');
        this.anchorCell = this.notebookEditor.activeCellAndCodeEditor;
        this.trackedCells = [];
        for (const match of matches) {
            this.updateTrackedCell(match.cell, match.contentMatches.map(match => selection_js_1.Selection.fromRange(match.range, selection_js_1.SelectionDirection.LTR)));
            if (this.anchorCell && match.cell.handle === this.anchorCell[0].handle) {
                // only explicitly set the focused cell's selections, the rest are handled by cursor controllers + decorations
                match.cell.setSelections(match.contentMatches.map(match => selection_js_1.Selection.fromRange(match.range, selection_js_1.SelectionDirection.LTR)));
            }
        }
        this._nbIsMultiSelectSession.set(true);
        this.state = NotebookMultiCursorState.Selecting;
        this._nbMultiSelectState.set(NotebookMultiCursorState.Selecting);
    }
    async handleCellEditorSelectAllMatches(notebookTextModel, focusedCell) {
        // can be triggered mid multiselect session, or from idle state
        if (this.state === NotebookMultiCursorState.Idle) {
            // get word from current selection + rest of notebook objects
            const textModel = focusedCell.textModel;
            if (!textModel) {
                return;
            }
            const inputSelection = focusedCell.getSelections()[0];
            const word = this.getWord(inputSelection, textModel);
            if (!word) {
                return;
            }
            this.word = word.word;
            const index = this.notebookEditor.getCellIndex(focusedCell);
            if (index === undefined) {
                return;
            }
            this.startPosition = {
                cellIndex: index,
                position: new position_js_1.Position(inputSelection.startLineNumber, word.startColumn),
            };
            this.anchorCell = this.notebookEditor.activeCellAndCodeEditor;
            if (!this.anchorCell || this.anchorCell[0].handle !== focusedCell.handle) {
                throw new Error('Active cell is not the same as the cell passed as context');
            }
            if (!(this.anchorCell[1] instanceof codeEditorWidget_js_1.CodeEditorWidget)) {
                throw new Error('Active cell is not an instance of CodeEditorWidget');
            }
            // get all matches in the notebook
            const findResults = notebookTextModel.findMatches(this.word, false, true, wordHelper_js_1.USUAL_WORD_SEPARATORS);
            // create the tracked matches for every result, needed for cursor controllers
            this.trackedCells = [];
            for (const res of findResults) {
                await this.updateTrackedCell(res.cell, res.matches.map(match => selection_js_1.Selection.fromRange(match.range, selection_js_1.SelectionDirection.LTR)));
                if (res.cell.handle === focusedCell.handle) {
                    const cellViewModel = this.notebookEditor.getCellByHandle(res.cell.handle);
                    if (cellViewModel) {
                        cellViewModel.setSelections(res.matches.map(match => selection_js_1.Selection.fromRange(match.range, selection_js_1.SelectionDirection.LTR)));
                    }
                }
            }
            this._nbIsMultiSelectSession.set(true);
            this.state = NotebookMultiCursorState.Selecting;
            this._nbMultiSelectState.set(NotebookMultiCursorState.Selecting);
        }
        else if (this.state === NotebookMultiCursorState.Selecting) {
            // we will already have a word + some number of tracked matches, need to update them with the rest given findAllMatches result
            const findResults = notebookTextModel.findMatches(this.word, false, true, wordHelper_js_1.USUAL_WORD_SEPARATORS);
            // update existing tracked matches with new selections and create new tracked matches for cells that aren't tracked yet
            for (const res of findResults) {
                await this.updateTrackedCell(res.cell, res.matches.map(match => selection_js_1.Selection.fromRange(match.range, selection_js_1.SelectionDirection.LTR)));
            }
        }
    }
    async updateTrackedCell(cell, selections) {
        const cellViewModel = cell instanceof notebookCellTextModel_js_1.NotebookCellTextModel ? this.notebookEditor.getCellByHandle(cell.handle) : cell;
        if (!cellViewModel) {
            throw new Error('Cell not found');
        }
        let trackedMatch = this.trackedCells.find(trackedCell => trackedCell.cellViewModel.handle === cellViewModel.handle);
        if (trackedMatch) {
            this.clearDecorations(trackedMatch); // need this to avoid leaking decorations -- TODO: just optimize the lazy decorations fn
            trackedMatch.matchSelections = selections;
        }
        else {
            const initialSelection = cellViewModel.getSelections()[0];
            const textModel = await cellViewModel.resolveTextModel();
            textModel.pushStackElement();
            const editorConfig = this.constructCellEditorOptions(cellViewModel);
            const rawEditorOptions = editorConfig.getRawOptions();
            const cursorConfig = {
                cursorStyle: (0, editorOptions_js_1.cursorStyleFromString)(rawEditorOptions.cursorStyle),
                cursorBlinking: (0, editorOptions_js_1.cursorBlinkingStyleFromString)(rawEditorOptions.cursorBlinking),
                cursorSmoothCaretAnimation: rawEditorOptions.cursorSmoothCaretAnimation
            };
            trackedMatch = {
                cellViewModel: cellViewModel,
                initialSelection: initialSelection,
                matchSelections: selections,
                editorConfig: editorConfig,
                cursorConfig: cursorConfig,
                decorationIds: [],
                undoRedoHistory: this.undoRedoService.getElements(cellViewModel.uri)
            };
            this.trackedCells.push(trackedMatch);
        }
        return trackedMatch;
    }
    async deleteLeft() {
        this.trackedCells.forEach(cell => {
            const controller = this.cursorsControllers.get(cell.cellViewModel.uri);
            if (!controller) {
                // should not happen
                return;
            }
            const [, commands] = cursorDeleteOperations_js_1.DeleteOperations.deleteLeft(controller.getPrevEditOperationType(), controller.context.cursorConfig, controller.context.model, controller.getSelections(), controller.getAutoClosedCharacters());
            const delSelections = cursor_js_1.CommandExecutor.executeCommands(controller.context.model, controller.getSelections(), commands);
            if (!delSelections) {
                return;
            }
            controller.setSelections(new viewModelEventDispatcher_js_1.ViewModelEventsCollector(), undefined, delSelections, cursorEvents_js_1.CursorChangeReason.Explicit);
        });
        this.updateLazyDecorations();
    }
    async deleteRight() {
        this.trackedCells.forEach(cell => {
            const controller = this.cursorsControllers.get(cell.cellViewModel.uri);
            if (!controller) {
                // should not happen
                return;
            }
            const [, commands] = cursorDeleteOperations_js_1.DeleteOperations.deleteRight(controller.getPrevEditOperationType(), controller.context.cursorConfig, controller.context.model, controller.getSelections());
            if (cell.cellViewModel.handle !== this.anchorCell?.[0].handle) {
                const delSelections = cursor_js_1.CommandExecutor.executeCommands(controller.context.model, controller.getSelections(), commands);
                if (!delSelections) {
                    return;
                }
                controller.setSelections(new viewModelEventDispatcher_js_1.ViewModelEventsCollector(), undefined, delSelections, cursorEvents_js_1.CursorChangeReason.Explicit);
            }
            else {
                // get the selections from the viewmodel since we run the command manually (for cursor decoration reasons)
                controller.setSelections(new viewModelEventDispatcher_js_1.ViewModelEventsCollector(), undefined, cell.cellViewModel.getSelections(), cursorEvents_js_1.CursorChangeReason.Explicit);
            }
        });
        this.updateLazyDecorations();
    }
    async undo() {
        const models = [];
        for (const cell of this.trackedCells) {
            const model = await cell.cellViewModel.resolveTextModel();
            if (model) {
                models.push(model);
            }
        }
        await Promise.all(models.map(model => model.undo()));
        this.updateViewModelSelections();
        this.updateLazyDecorations();
    }
    async redo() {
        const models = [];
        for (const cell of this.trackedCells) {
            const model = await cell.cellViewModel.resolveTextModel();
            if (model) {
                models.push(model);
            }
        }
        await Promise.all(models.map(model => model.redo()));
        this.updateViewModelSelections();
        this.updateLazyDecorations();
    }
    constructCellEditorOptions(cell) {
        const cellEditorOptions = new cellEditorOptions_js_1.CellEditorOptions(this.notebookEditor.getBaseCellEditorOptions(cell.language), this.notebookEditor.notebookOptions, this.configurationService);
        const options = cellEditorOptions.getUpdatedValue(cell.internalMetadata, cell.uri);
        cellEditorOptions.dispose();
        return new editorConfiguration_js_1.EditorConfiguration(false, actions_js_1.MenuId.EditorContent, options, null, this.accessibilityService);
    }
    /**
     * Updates the multicursor selection decorations for a specific matched cell
     *
     * @param cell -- match object containing the viewmodel + selections
     */
    initializeMultiSelectDecorations(cell) {
        if (!cell) {
            return;
        }
        const decorations = [];
        cell.matchSelections.forEach(selection => {
            // mock cursor at the end of the selection
            decorations.push({
                range: selection_js_1.Selection.fromPositions(selection.getEndPosition()),
                options: {
                    description: '',
                    className: this.getClassName(cell.cursorConfig, true),
                }
            });
        });
        cell.decorationIds = cell.cellViewModel.deltaModelDecorations(cell.decorationIds, decorations);
    }
    updateLazyDecorations() {
        this.trackedCells.forEach(cell => {
            if (cell.cellViewModel.handle === this.anchorCell?.[0].handle) {
                return;
            }
            const controller = this.cursorsControllers.get(cell.cellViewModel.uri);
            if (!controller) {
                // should not happen
                return;
            }
            const selections = controller.getSelections();
            const newDecorations = [];
            selections?.map(selection => {
                const isEmpty = selection.isEmpty();
                if (!isEmpty) {
                    // selection decoration (shift+arrow, etc)
                    newDecorations.push({
                        range: selection,
                        options: {
                            description: '',
                            className: this.getClassName(cell.cursorConfig, false),
                        }
                    });
                }
                // mock cursor at the end of the selection
                newDecorations.push({
                    range: selection_js_1.Selection.fromPositions(selection.getPosition()),
                    options: {
                        description: '',
                        zIndex: 10000,
                        className: this.getClassName(cell.cursorConfig, true),
                    }
                });
            });
            cell.decorationIds = cell.cellViewModel.deltaModelDecorations(cell.decorationIds, newDecorations);
        });
    }
    clearDecorations(cell) {
        cell.decorationIds = cell.cellViewModel.deltaModelDecorations(cell.decorationIds, []);
    }
    getWord(selection, model) {
        const lineNumber = selection.startLineNumber;
        const startColumn = selection.startColumn;
        if (model.isDisposed()) {
            return null;
        }
        return model.getWordAtPosition({
            lineNumber: lineNumber,
            column: startColumn
        });
    }
    getClassName(cursorConfig, isCursor) {
        let result = isCursor ? '.nb-multicursor-cursor' : '.nb-multicursor-selection';
        if (isCursor) {
            // handle base style
            switch (cursorConfig.cursorStyle) {
                case editorOptions_js_1.TextEditorCursorStyle.Line:
                    break; // default style, no additional class needed (handled by base css style)
                case editorOptions_js_1.TextEditorCursorStyle.Block:
                    result += '.nb-cursor-block-style';
                    break;
                case editorOptions_js_1.TextEditorCursorStyle.Underline:
                    result += '.nb-cursor-underline-style';
                    break;
                case editorOptions_js_1.TextEditorCursorStyle.LineThin:
                    result += '.nb-cursor-line-thin-style';
                    break;
                case editorOptions_js_1.TextEditorCursorStyle.BlockOutline:
                    result += '.nb-cursor-block-outline-style';
                    break;
                case editorOptions_js_1.TextEditorCursorStyle.UnderlineThin:
                    result += '.nb-cursor-underline-thin-style';
                    break;
                default:
                    break;
            }
            // handle animation style
            switch (cursorConfig.cursorBlinking) {
                case editorOptions_js_1.TextEditorCursorBlinkingStyle.Blink:
                    result += '.nb-blink';
                    break;
                case editorOptions_js_1.TextEditorCursorBlinkingStyle.Smooth:
                    result += '.nb-smooth';
                    break;
                case editorOptions_js_1.TextEditorCursorBlinkingStyle.Phase:
                    result += '.nb-phase';
                    break;
                case editorOptions_js_1.TextEditorCursorBlinkingStyle.Expand:
                    result += '.nb-expand';
                    break;
                case editorOptions_js_1.TextEditorCursorBlinkingStyle.Solid:
                    result += '.nb-solid';
                    break;
                default:
                    result += '.nb-solid';
                    break;
            }
            // handle caret animation style
            if (cursorConfig.cursorSmoothCaretAnimation === 'on' || cursorConfig.cursorSmoothCaretAnimation === 'explicit') {
                result += '.nb-smooth-caret-animation';
            }
        }
        return result;
    }
    dispose() {
        super.dispose();
        this.anchorDisposables.dispose();
        this.cursorsDisposables.dispose();
        this.trackedCells.forEach(cell => {
            this.clearDecorations(cell);
        });
        this.trackedCells = [];
    }
}
exports.NotebookMultiCursorController = NotebookMultiCursorController;
NotebookMultiCursorController.id = 'notebook.multiCursorController';
class NotebookSelectAllFindMatches extends coreActions_js_1.NotebookAction {
    constructor() {
        super({
            id: NOTEBOOK_SELECT_ALL_FIND_MATCHES_ID,
            title: (0, nls_js_1.localize)('selectAllFindMatches', "Select All Occurrences of Find Match"),
            precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true)),
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, notebookContextKeys_js_1.NOTEBOOK_CELL_EDITOR_FOCUSED), contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.KEYBINDING_CONTEXT_NOTEBOOK_FIND_WIDGET_FOCUSED)),
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyL,
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
            }
        });
    }
    async runWithContext(accessor, context) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editorService.activeEditorPane);
        if (!editor) {
            return;
        }
        if (!context.cell) {
            return;
        }
        const cursorController = editor.getContribution(NotebookMultiCursorController.id);
        const findController = editor.getContribution(notebookFindWidget_js_1.NotebookFindContrib.id);
        if (findController.widget.isFocused) {
            const findModel = findController.widget.findModel;
            cursorController.selectAllMatches(context.cell, findModel.findMatches);
        }
        else {
            cursorController.selectAllMatches(context.cell);
        }
    }
}
class NotebookAddMatchToMultiSelectionAction extends coreActions_js_1.NotebookAction {
    constructor() {
        super({
            id: NOTEBOOK_ADD_FIND_MATCH_TO_SELECTION_ID,
            title: (0, nls_js_1.localize)('addFindMatchToSelection', "Add Selection to Next Find Match"),
            precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, notebookContextKeys_js_1.NOTEBOOK_CELL_EDITOR_FOCUSED),
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, notebookContextKeys_js_1.NOTEBOOK_CELL_EDITOR_FOCUSED),
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyD,
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
            }
        });
    }
    async runWithContext(accessor, context) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editorService.activeEditorPane);
        if (!editor) {
            return;
        }
        if (!context.cell) {
            return;
        }
        const controller = editor.getContribution(NotebookMultiCursorController.id);
        controller.findAndTrackNextSelection(context.cell);
    }
}
class NotebookExitMultiSelectionAction extends coreActions_js_1.NotebookAction {
    constructor() {
        super({
            id: 'noteMultiCursor.exit',
            title: (0, nls_js_1.localize)('exitMultiSelection', "Exit Multi Cursor Mode"),
            precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.IsNotebookMultiCursor),
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.IsNotebookMultiCursor),
                primary: keyCodes_js_1.KeyCode.Escape,
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
            }
        });
    }
    async runWithContext(accessor, context) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editorService.activeEditorPane);
        if (!editor) {
            return;
        }
        const controller = editor.getContribution(NotebookMultiCursorController.id);
        controller.resetToIdleState();
    }
}
class NotebookDeleteLeftMultiSelectionAction extends coreActions_js_1.NotebookAction {
    constructor() {
        super({
            id: 'noteMultiCursor.deleteLeft',
            title: (0, nls_js_1.localize)('deleteLeftMultiSelection', "Delete Left"),
            precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.IsNotebookMultiCursor, contextkey_js_1.ContextKeyExpr.or(exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.NotebookMultiSelectCursorState.isEqualTo(NotebookMultiCursorState.Selecting), exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.NotebookMultiSelectCursorState.isEqualTo(NotebookMultiCursorState.Editing))),
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.IsNotebookMultiCursor, contextkey_js_1.ContextKeyExpr.or(exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.NotebookMultiSelectCursorState.isEqualTo(NotebookMultiCursorState.Selecting), exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.NotebookMultiSelectCursorState.isEqualTo(NotebookMultiCursorState.Editing))),
                primary: keyCodes_js_1.KeyCode.Backspace,
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
            }
        });
    }
    async runWithContext(accessor, context) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editorService.activeEditorPane);
        if (!editor) {
            return;
        }
        const controller = editor.getContribution(NotebookMultiCursorController.id);
        controller.deleteLeft();
    }
}
class NotebookDeleteRightMultiSelectionAction extends coreActions_js_1.NotebookAction {
    constructor() {
        super({
            id: 'noteMultiCursor.deleteRight',
            title: (0, nls_js_1.localize)('deleteRightMultiSelection', "Delete Right"),
            precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.IsNotebookMultiCursor, contextkey_js_1.ContextKeyExpr.or(exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.NotebookMultiSelectCursorState.isEqualTo(NotebookMultiCursorState.Selecting), exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.NotebookMultiSelectCursorState.isEqualTo(NotebookMultiCursorState.Editing))),
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.IsNotebookMultiCursor, contextkey_js_1.ContextKeyExpr.or(exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.NotebookMultiSelectCursorState.isEqualTo(NotebookMultiCursorState.Selecting), exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.NotebookMultiSelectCursorState.isEqualTo(NotebookMultiCursorState.Editing))),
                primary: keyCodes_js_1.KeyCode.Delete,
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
            }
        });
    }
    async runWithContext(accessor, context) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const nbEditor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editorService.activeEditorPane);
        if (!nbEditor) {
            return;
        }
        const cellEditor = nbEditor.activeCodeEditor;
        if (!cellEditor) {
            return;
        }
        // need to run the command manually since we are overriding the command, this ensures proper cursor animation behavior
        coreCommands_js_1.CoreEditingCommands.DeleteRight.runEditorCommand(accessor, cellEditor, null);
        const controller = nbEditor.getContribution(NotebookMultiCursorController.id);
        controller.deleteRight();
    }
}
class NotebookMultiCursorUndoRedoContribution extends lifecycle_js_1.Disposable {
    constructor(_editorService, configurationService) {
        super();
        this._editorService = _editorService;
        this.configurationService = configurationService;
        if (!this.configurationService.getValue('notebook.multiCursor.enabled')) {
            return;
        }
        const PRIORITY = 10005;
        this._register(editorExtensions_js_1.UndoCommand.addImplementation(PRIORITY, 'notebook-multicursor-undo-redo', () => {
            const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(this._editorService.activeEditorPane);
            if (!editor) {
                return false;
            }
            if (!editor.hasModel()) {
                return false;
            }
            const controller = editor.getContribution(NotebookMultiCursorController.id);
            return controller.undo();
        }, contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.IsNotebookMultiCursor)));
        this._register(editorExtensions_js_1.RedoCommand.addImplementation(PRIORITY, 'notebook-multicursor-undo-redo', () => {
            const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(this._editorService.activeEditorPane);
            if (!editor) {
                return false;
            }
            if (!editor.hasModel()) {
                return false;
            }
            const controller = editor.getContribution(NotebookMultiCursorController.id);
            return controller.redo();
        }, contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.multiCursor.enabled', true), notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, exports.NOTEBOOK_MULTI_CURSOR_CONTEXT.IsNotebookMultiCursor)));
    }
}
NotebookMultiCursorUndoRedoContribution.ID = 'workbench.contrib.notebook.multiCursorUndoRedo';
(0, notebookEditorExtensions_js_1.registerNotebookContribution)(NotebookMultiCursorController.id, NotebookMultiCursorController);
(0, contributions_js_1.registerWorkbenchContribution2)(NotebookMultiCursorUndoRedoContribution.ID, NotebookMultiCursorUndoRedoContribution, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, actions_js_1.registerAction2)(NotebookSelectAllFindMatches);
(0, actions_js_1.registerAction2)(NotebookAddMatchToMultiSelectionAction);
(0, actions_js_1.registerAction2)(NotebookExitMultiSelectionAction);
(0, actions_js_1.registerAction2)(NotebookDeleteLeftMultiSelectionAction);
(0, actions_js_1.registerAction2)(NotebookDeleteRightMultiSelectionAction);
