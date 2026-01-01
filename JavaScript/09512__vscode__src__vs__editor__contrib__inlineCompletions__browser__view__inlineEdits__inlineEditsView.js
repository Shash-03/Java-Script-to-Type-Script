"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.InlineEditsView = void 0;
const dom_js_1 = require("../../../../../../base/browser/dom.js");
const equals_js_1 = require("../../../../../../base/common/equals.js");
const errors_js_1 = require("../../../../../../base/common/errors.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const observableCodeEditor_js_1 = require("../../../../../browser/observableCodeEditor.js");
const editorOptions_js_1 = require("../../../../../common/config/editorOptions.js");
const textEdit_js_1 = require("../../../../../common/core/edits/textEdit.js");
const range_js_1 = require("../../../../../common/core/range.js");
const lineRange_js_1 = require("../../../../../common/core/ranges/lineRange.js");
const abstractText_js_1 = require("../../../../../common/core/text/abstractText.js");
const textLength_js_1 = require("../../../../../common/core/text/textLength.js");
const rangeMapping_js_1 = require("../../../../../common/diff/rangeMapping.js");
const textModel_js_1 = require("../../../../../common/model/textModel.js");
const inlineEditsViewInterface_js_1 = require("./inlineEditsViewInterface.js");
const inlineEditsCollapsedView_js_1 = require("./inlineEditsViews/inlineEditsCollapsedView.js");
const inlineEditsCustomView_js_1 = require("./inlineEditsViews/inlineEditsCustomView.js");
const inlineEditsDeletionView_js_1 = require("./inlineEditsViews/inlineEditsDeletionView.js");
const inlineEditsInsertionView_js_1 = require("./inlineEditsViews/inlineEditsInsertionView.js");
const inlineEditsLineReplacementView_js_1 = require("./inlineEditsViews/inlineEditsLineReplacementView.js");
const inlineEditsLongDistanceHint_js_1 = require("./inlineEditsViews/longDistanceHint/inlineEditsLongDistanceHint.js");
const inlineEditsSideBySideView_js_1 = require("./inlineEditsViews/inlineEditsSideBySideView.js");
const inlineEditsWordReplacementView_js_1 = require("./inlineEditsViews/inlineEditsWordReplacementView.js");
const originalEditorInlineDiffView_js_1 = require("./inlineEditsViews/originalEditorInlineDiffView.js");
const utils_js_1 = require("./utils/utils.js");
require("./view.css");
const jumpToView_js_1 = require("./inlineEditsViews/jumpToView.js");
const stringEdit_js_1 = require("../../../../../common/core/edits/stringEdit.js");
const offsetRange_js_1 = require("../../../../../common/core/ranges/offsetRange.js");
const getPositionOffsetTransformerFromTextModel_js_1 = require("../../../../../common/core/text/getPositionOffsetTransformerFromTextModel.js");
const provideInlineCompletions_js_1 = require("../../model/provideInlineCompletions.js");
class InlineEditsView extends lifecycle_js_1.Disposable {
    constructor(_editor, _model, _simpleModel, _inlineSuggestInfo, _showCollapsed, _instantiationService) {
        super();
        this._editor = _editor;
        this._model = _model;
        this._simpleModel = _simpleModel;
        this._inlineSuggestInfo = _inlineSuggestInfo;
        this._showCollapsed = _showCollapsed;
        this._instantiationService = _instantiationService;
        this._tabAction = (0, observable_js_1.derived)(reader => this._model.read(reader)?.tabAction.read(reader) ?? inlineEditsViewInterface_js_1.InlineEditTabAction.Inactive);
        this.displayRange = (0, observable_js_1.derived)(this, reader => {
            const state = this._uiState.read(reader);
            if (!state) {
                return undefined;
            }
            if (state.state?.kind === 'custom') {
                const range = state.state.displayLocation?.range;
                if (!range) {
                    throw new errors_js_1.BugIndicatingError('custom view should have a range');
                }
                return new lineRange_js_1.LineRange(range.startLineNumber, range.endLineNumber);
            }
            if (state.state?.kind === 'insertionMultiLine') {
                return this._insertion.originalLines.read(reader);
            }
            return state.edit.displayRange;
        });
        this._currentInlineEditCache = undefined;
        this._uiState = (0, observable_js_1.derived)(this, reader => {
            const model = this._model.read(reader);
            const textModel = this._editorObs.model.read(reader);
            if (!model || !textModel || !this._constructorDone.read(reader)) {
                return undefined;
            }
            const inlineEdit = model.inlineEdit;
            let diff;
            let mappings;
            let newText = undefined;
            if (inlineEdit.edit) {
                mappings = rangeMapping_js_1.RangeMapping.fromEdit(inlineEdit.edit);
                newText = new abstractText_js_1.StringText(inlineEdit.edit.apply(inlineEdit.originalText));
                diff = (0, rangeMapping_js_1.lineRangeMappingFromRangeMappings)(mappings, inlineEdit.originalText, newText);
            }
            else {
                mappings = [];
                diff = [];
                newText = inlineEdit.originalText;
            }
            let state = this._determineRenderState(model, reader, diff, newText);
            if (!state) {
                (0, errors_js_1.onUnexpectedError)(new Error(`unable to determine view: tried to render ${this._previousView?.view}`));
                return undefined;
            }
            const longDistanceHint = this._getLongDistanceHintState(model, reader);
            if (longDistanceHint && longDistanceHint.isVisible) {
                state.viewData.setLongDistanceViewData(longDistanceHint.lineNumber, inlineEdit.lineEdit.lineRange.startLineNumber);
            }
            if (state.kind === inlineEditsViewInterface_js_1.InlineCompletionViewKind.SideBySide) {
                const indentationAdjustmentEdit = (0, utils_js_1.createReindentEdit)(newText.getValue(), inlineEdit.modifiedLineRange, textModel.getOptions().tabSize);
                newText = new abstractText_js_1.StringText(indentationAdjustmentEdit.applyToString(newText.getValue()));
                mappings = (0, utils_js_1.applyEditToModifiedRangeMappings)(mappings, indentationAdjustmentEdit);
                diff = (0, rangeMapping_js_1.lineRangeMappingFromRangeMappings)(mappings, inlineEdit.originalText, newText);
            }
            this._previewTextModel.setLanguage(textModel.getLanguageId());
            const previousNewText = this._previewTextModel.getValue();
            if (previousNewText !== newText.getValue()) {
                this._previewTextModel.setEOL(textModel.getEndOfLineSequence());
                const updateOldValueEdit = stringEdit_js_1.StringEdit.replace(new offsetRange_js_1.OffsetRange(0, previousNewText.length), newText.getValue());
                const updateOldValueEditSmall = updateOldValueEdit.removeCommonSuffixPrefix(previousNewText);
                const textEdit = (0, getPositionOffsetTransformerFromTextModel_js_1.getPositionOffsetTransformerFromTextModel)(this._previewTextModel).getTextEdit(updateOldValueEditSmall);
                this._previewTextModel.edit(textEdit);
            }
            if (this._showCollapsed.read(reader)) {
                state = { kind: inlineEditsViewInterface_js_1.InlineCompletionViewKind.Collapsed, viewData: state.viewData };
            }
            model.handleInlineEditShownNextFrame(state.kind, state.viewData);
            const nextCursorPosition = inlineEdit.action?.kind === 'jumpTo' ? inlineEdit.action.position : null;
            return {
                state,
                diff,
                edit: inlineEdit,
                newText: newText.getValue(),
                newTextLineCount: inlineEdit.modifiedLineRange.length,
                editorType: model.editorType,
                longDistanceHint,
                nextCursorPosition: nextCursorPosition,
            };
        });
        this.inlineEditsIsHovered = (0, observable_js_1.derived)(this, reader => {
            return this._sideBySide.isHovered.read(reader)
                || this._wordReplacementViews.read(reader).some(v => v.isHovered.read(reader))
                || this._deletion.isHovered.read(reader)
                || this._inlineDiffView.isHovered.read(reader)
                || this._lineReplacementView.isHovered.read(reader)
                || this._insertion.isHovered.read(reader)
                || this._customView.isHovered.read(reader)
                || this._longDistanceHint.map((v, r) => v?.isHovered.read(r) ?? false).read(reader);
        });
        this.gutterIndicatorOffset = (0, observable_js_1.derived)(this, reader => {
            // TODO: have a better way to tell the gutter indicator view where the edit is inside a viewzone
            if (this._uiState.read(reader)?.state?.kind === 'insertionMultiLine') {
                return this._insertion.startLineOffset.read(reader);
            }
            return 0;
        });
        this._editorObs = (0, observableCodeEditor_js_1.observableCodeEditor)(this._editor);
        this._constructorDone = (0, observable_js_1.observableValue)(this, false);
        this._previewTextModel = this._register(this._instantiationService.createInstance(textModel_js_1.TextModel, '', this._editor.getModel().getLanguageId(), { ...textModel_js_1.TextModel.DEFAULT_CREATION_OPTIONS, bracketPairColorizationOptions: { enabled: true, independentColorPoolPerBracketType: false } }, null));
        this._sideBySide = this._register(this._instantiationService.createInstance(inlineEditsSideBySideView_js_1.InlineEditsSideBySideView, this._editor, this._model.map(m => m?.inlineEdit), this._previewTextModel, this._uiState.map(s => s && s.state?.kind === inlineEditsViewInterface_js_1.InlineCompletionViewKind.SideBySide ? ({
            newTextLineCount: s.newTextLineCount,
            editorType: s.editorType,
        }) : undefined), this._tabAction));
        this._deletion = this._register(this._instantiationService.createInstance(inlineEditsDeletionView_js_1.InlineEditsDeletionView, this._editor, this._model.map(m => m?.inlineEdit), this._uiState.map(s => s && s.state?.kind === inlineEditsViewInterface_js_1.InlineCompletionViewKind.Deletion ? ({
            originalRange: s.state.originalRange,
            deletions: s.state.deletions,
            editorType: s.editorType,
        }) : undefined), this._tabAction));
        this._insertion = this._register(this._instantiationService.createInstance(inlineEditsInsertionView_js_1.InlineEditsInsertionView, this._editor, this._uiState.map(s => s && s.state?.kind === inlineEditsViewInterface_js_1.InlineCompletionViewKind.InsertionMultiLine ? ({
            lineNumber: s.state.lineNumber,
            startColumn: s.state.column,
            text: s.state.text,
            editorType: s.editorType,
        }) : undefined), this._tabAction));
        this._inlineCollapsedView = this._register(this._instantiationService.createInstance(inlineEditsCollapsedView_js_1.InlineEditsCollapsedView, this._editor, this._model.map((m, reader) => this._uiState.read(reader)?.state?.kind === inlineEditsViewInterface_js_1.InlineCompletionViewKind.Collapsed ? m?.inlineEdit : undefined)));
        this._customView = this._register(this._instantiationService.createInstance(inlineEditsCustomView_js_1.InlineEditsCustomView, this._editor, this._model.map((m, reader) => this._uiState.read(reader)?.state?.kind === inlineEditsViewInterface_js_1.InlineCompletionViewKind.Custom ? m?.displayLocation : undefined), this._tabAction, this._uiState.map(s => s?.editorType ?? provideInlineCompletions_js_1.InlineCompletionEditorType.TextEditor)));
        this._showLongDistanceHint = this._editorObs.getOption(editorOptions_js_1.EditorOption.inlineSuggest).map(this, s => s.edits.showLongDistanceHint);
        this._longDistanceHint = (0, observable_js_1.derived)(this, reader => {
            if (!this._showLongDistanceHint.read(reader)) {
                return undefined;
            }
            return reader.store.add(this._instantiationService.createInstance(inlineEditsLongDistanceHint_js_1.InlineEditsLongDistanceHint, this._editor, this._uiState.map((s, reader) => s?.longDistanceHint ? ({
                hint: s.longDistanceHint,
                newTextLineCount: s.newTextLineCount,
                edit: s.edit,
                diff: s.diff,
                editorType: s.editorType,
                model: this._simpleModel.read(reader),
                inlineSuggestInfo: this._inlineSuggestInfo.read(reader),
                nextCursorPosition: s.nextCursorPosition,
            }) : undefined), this._previewTextModel, this._tabAction));
        }).recomputeInitiallyAndOnChange(this._store);
        this._inlineDiffViewState = (0, observable_js_1.derived)(this, reader => {
            const e = this._uiState.read(reader);
            if (!e || !e.state) {
                return undefined;
            }
            if (e.state.kind === 'wordReplacements' || e.state.kind === 'insertionMultiLine' || e.state.kind === 'collapsed' || e.state.kind === 'custom' || e.state.kind === 'jumpTo') {
                return undefined;
            }
            return {
                modifiedText: new abstractText_js_1.StringText(e.newText),
                diff: e.diff,
                mode: e.state.kind,
                modifiedCodeEditor: this._sideBySide.previewEditor,
                editorType: e.editorType,
            };
        });
        this._inlineDiffView = this._register(new originalEditorInlineDiffView_js_1.OriginalEditorInlineDiffView(this._editor, this._inlineDiffViewState, this._previewTextModel));
        this._jumpToView = this._register(this._instantiationService.createInstance(jumpToView_js_1.JumpToView, this._editorObs, { style: 'label' }, (0, observable_js_1.derived)(reader => {
            const s = this._uiState.read(reader);
            if (s?.state?.kind === inlineEditsViewInterface_js_1.InlineCompletionViewKind.JumpTo) {
                return { jumpToPosition: s.state.position };
            }
            return undefined;
        })));
        const wordReplacements = (0, observable_js_1.derivedOpts)({
            equalsFn: equals_js_1.equals.arrayC(equals_js_1.equals.thisC())
        }, reader => {
            const s = this._uiState.read(reader);
            return s?.state?.kind === inlineEditsViewInterface_js_1.InlineCompletionViewKind.WordReplacements ? s.state.replacements.map(replacement => new inlineEditsWordReplacementView_js_1.WordReplacementsViewData(replacement, s.editorType, s.state?.alternativeAction)) : [];
        });
        this._wordReplacementViews = (0, observable_js_1.mapObservableArrayCached)(this, wordReplacements, (viewData, store) => {
            return store.add(this._instantiationService.createInstance(inlineEditsWordReplacementView_js_1.InlineEditsWordReplacementView, this._editorObs, viewData, this._tabAction));
        });
        this._lineReplacementView = this._register(this._instantiationService.createInstance(inlineEditsLineReplacementView_js_1.InlineEditsLineReplacementView, this._editorObs, this._uiState.map(s => s?.state?.kind === inlineEditsViewInterface_js_1.InlineCompletionViewKind.LineReplacement ? ({
            originalRange: s.state.originalRange,
            modifiedRange: s.state.modifiedRange,
            modifiedLines: s.state.modifiedLines,
            replacements: s.state.replacements,
        }) : undefined), this._uiState.map(s => s?.editorType ?? provideInlineCompletions_js_1.InlineCompletionEditorType.TextEditor), this._tabAction));
        this._useCodeShifting = this._editorObs.getOption(editorOptions_js_1.EditorOption.inlineSuggest).map(s => s.edits.allowCodeShifting);
        this._renderSideBySide = this._editorObs.getOption(editorOptions_js_1.EditorOption.inlineSuggest).map(s => s.edits.renderSideBySide);
        this._register((0, observable_js_1.autorun)((reader) => {
            const model = this._model.read(reader);
            if (!model) {
                return;
            }
            reader.store.add(event_js_1.Event.any(this._sideBySide.onDidClick, this._lineReplacementView.onDidClick, this._insertion.onDidClick, ...this._wordReplacementViews.read(reader).map(w => w.onDidClick), this._inlineDiffView.onDidClick, this._customView.onDidClick)(clickEvent => {
                if (this._viewHasBeenShownLongerThan(350)) {
                    clickEvent.event.preventDefault();
                    model.accept(clickEvent.alternativeAction);
                }
            }));
        }));
        this._wordReplacementViews.recomputeInitiallyAndOnChange(this._store);
        const minEditorScrollHeight = (0, observable_js_1.derived)(this, reader => {
            return Math.max(...this._wordReplacementViews.read(reader).map(v => v.minEditorScrollHeight.read(reader)), this._lineReplacementView.minEditorScrollHeight.read(reader), this._customView.minEditorScrollHeight.read(reader));
        }).recomputeInitiallyAndOnChange(this._store);
        let viewZoneId;
        this._register((0, observable_js_1.autorun)(reader => {
            const minScrollHeight = minEditorScrollHeight.read(reader);
            const textModel = this._editorObs.model.read(reader);
            if (!textModel) {
                return;
            }
            this._editor.changeViewZones(accessor => {
                const scrollHeight = this._editor.getScrollHeight();
                const viewZoneHeight = minScrollHeight - scrollHeight + 1 /* Add 1px so there is a small gap */;
                if (viewZoneHeight !== 0 && viewZoneId !== undefined) {
                    accessor.removeZone(viewZoneId);
                    viewZoneId = undefined;
                }
                if (viewZoneHeight <= 0) {
                    return;
                }
                viewZoneId = accessor.addZone({
                    afterLineNumber: textModel.getLineCount(),
                    heightInPx: viewZoneHeight,
                    domNode: (0, dom_js_1.$)('div.minScrollHeightViewZone'),
                });
            });
        }));
        this._constructorDone.set(true, undefined); // TODO: remove and use correct initialization order
    }
    _getLongDistanceHintState(model, reader) {
        if (model.inlineEdit.inlineCompletion.identity.jumpedTo.read(reader)) {
            return undefined;
        }
        if (model.inlineEdit.action === undefined) {
            return undefined;
        }
        if (this._currentInlineEditCache?.inlineSuggestionIdentity !== model.inlineEdit.inlineCompletion.identity) {
            this._currentInlineEditCache = {
                inlineSuggestionIdentity: model.inlineEdit.inlineCompletion.identity,
                firstCursorLineNumber: model.inlineEdit.cursorPosition.lineNumber,
            };
        }
        return {
            lineNumber: this._currentInlineEditCache.firstCursorLineNumber,
            isVisible: !model.inViewPort.read(reader),
        };
    }
    _getCacheId(model) {
        return model.inlineEdit.inlineCompletion.identity.id;
    }
    _determineView(model, reader, diff, newText) {
        // Check if we can use the previous view if it is the same InlineCompletion as previously shown
        const inlineEdit = model.inlineEdit;
        const canUseCache = this._previousView?.id === this._getCacheId(model);
        const reconsiderViewEditorWidthChange = this._previousView?.editorWidth !== this._editorObs.layoutInfoWidth.read(reader) &&
            (this._previousView?.view === inlineEditsViewInterface_js_1.InlineCompletionViewKind.SideBySide ||
                this._previousView?.view === inlineEditsViewInterface_js_1.InlineCompletionViewKind.LineReplacement);
        if (canUseCache && !reconsiderViewEditorWidthChange) {
            return this._previousView.view;
        }
        const action = model.inlineEdit.inlineCompletion.action;
        if (action?.kind === 'edit' && action.alternativeAction) {
            return inlineEditsViewInterface_js_1.InlineCompletionViewKind.WordReplacements;
        }
        const uri = action?.kind === 'edit' ? action.uri : undefined;
        if (uri !== undefined) {
            return inlineEditsViewInterface_js_1.InlineCompletionViewKind.Custom;
        }
        if (model.displayLocation && !model.inlineEdit.inlineCompletion.identity.jumpedTo.read(reader)) {
            return inlineEditsViewInterface_js_1.InlineCompletionViewKind.Custom;
        }
        // Determine the view based on the edit / diff
        const numOriginalLines = inlineEdit.originalLineRange.length;
        const numModifiedLines = inlineEdit.modifiedLineRange.length;
        const inner = diff.flatMap(d => d.innerChanges ?? []);
        const isSingleInnerEdit = inner.length === 1;
        if (model.editorType !== provideInlineCompletions_js_1.InlineCompletionEditorType.DiffEditor) {
            if (isSingleInnerEdit
                && this._useCodeShifting.read(reader) !== 'never'
                && isSingleLineInsertion(diff)) {
                if (isSingleLineInsertionAfterPosition(diff, inlineEdit.cursorPosition)) {
                    return inlineEditsViewInterface_js_1.InlineCompletionViewKind.InsertionInline;
                }
                // If we have a single line insertion before the cursor position, we do not want to move the cursor by inserting
                // the suggestion inline. Use a line replacement view instead. Do not use word replacement view.
                return inlineEditsViewInterface_js_1.InlineCompletionViewKind.LineReplacement;
            }
            if (isDeletion(inner, inlineEdit, newText)) {
                return inlineEditsViewInterface_js_1.InlineCompletionViewKind.Deletion;
            }
            if (isSingleMultiLineInsertion(diff) && this._useCodeShifting.read(reader) === 'always') {
                return inlineEditsViewInterface_js_1.InlineCompletionViewKind.InsertionMultiLine;
            }
            const allInnerChangesNotTooLong = inner.every(m => textLength_js_1.TextLength.ofRange(m.originalRange).columnCount < inlineEditsWordReplacementView_js_1.InlineEditsWordReplacementView.MAX_LENGTH && textLength_js_1.TextLength.ofRange(m.modifiedRange).columnCount < inlineEditsWordReplacementView_js_1.InlineEditsWordReplacementView.MAX_LENGTH);
            if (allInnerChangesNotTooLong && isSingleInnerEdit && numOriginalLines === 1 && numModifiedLines === 1) {
                // Do not show indentation changes with word replacement view
                const modifiedText = inner.map(m => newText.getValueOfRange(m.modifiedRange));
                const originalText = inner.map(m => model.inlineEdit.originalText.getValueOfRange(m.originalRange));
                if (!modifiedText.some(v => v.includes('\t')) && !originalText.some(v => v.includes('\t'))) {
                    // Make sure there is no insertion, even if we grow them
                    if (!inner.some(m => m.originalRange.isEmpty()) ||
                        !growEditsUntilWhitespace(inner.map(m => new textEdit_js_1.TextReplacement(m.originalRange, '')), inlineEdit.originalText).some(e => e.range.isEmpty() && textLength_js_1.TextLength.ofRange(e.range).columnCount < inlineEditsWordReplacementView_js_1.InlineEditsWordReplacementView.MAX_LENGTH)) {
                        return inlineEditsViewInterface_js_1.InlineCompletionViewKind.WordReplacements;
                    }
                }
            }
        }
        if (numOriginalLines > 0 && numModifiedLines > 0) {
            if (numOriginalLines === 1 && numModifiedLines === 1 && model.editorType !== provideInlineCompletions_js_1.InlineCompletionEditorType.DiffEditor /* prefer side by side in diff editor */) {
                return inlineEditsViewInterface_js_1.InlineCompletionViewKind.LineReplacement;
            }
            if (this._renderSideBySide.read(reader) !== 'never' && inlineEditsSideBySideView_js_1.InlineEditsSideBySideView.fitsInsideViewport(this._editor, this._previewTextModel, inlineEdit, reader)) {
                return inlineEditsViewInterface_js_1.InlineCompletionViewKind.SideBySide;
            }
            return inlineEditsViewInterface_js_1.InlineCompletionViewKind.LineReplacement;
        }
        if (model.editorType === provideInlineCompletions_js_1.InlineCompletionEditorType.DiffEditor) {
            if (isDeletion(inner, inlineEdit, newText)) {
                return inlineEditsViewInterface_js_1.InlineCompletionViewKind.Deletion;
            }
            if (isSingleMultiLineInsertion(diff) && this._useCodeShifting.read(reader) === 'always') {
                return inlineEditsViewInterface_js_1.InlineCompletionViewKind.InsertionMultiLine;
            }
        }
        return inlineEditsViewInterface_js_1.InlineCompletionViewKind.SideBySide;
    }
    _determineRenderState(model, reader, diff, newText) {
        if (model.inlineEdit.action?.kind === 'jumpTo') {
            return {
                kind: inlineEditsViewInterface_js_1.InlineCompletionViewKind.JumpTo,
                position: model.inlineEdit.action.position,
                viewData: emptyViewData,
            };
        }
        const inlineEdit = model.inlineEdit;
        let view = this._determineView(model, reader, diff, newText);
        if (this._willRenderAboveCursor(reader, inlineEdit, view)) {
            switch (view) {
                case inlineEditsViewInterface_js_1.InlineCompletionViewKind.LineReplacement:
                case inlineEditsViewInterface_js_1.InlineCompletionViewKind.WordReplacements:
                    view = inlineEditsViewInterface_js_1.InlineCompletionViewKind.SideBySide;
                    break;
            }
        }
        this._previousView = { id: this._getCacheId(model), view, editorWidth: this._editor.getLayoutInfo().width, timestamp: Date.now() };
        const inner = diff.flatMap(d => d.innerChanges ?? []);
        const textModel = this._editor.getModel();
        const stringChanges = inner.map(m => ({
            originalRange: m.originalRange,
            modifiedRange: m.modifiedRange,
            original: textModel.getValueInRange(m.originalRange),
            modified: newText.getValueOfRange(m.modifiedRange)
        }));
        const viewData = getViewData(inlineEdit, stringChanges, textModel);
        switch (view) {
            case inlineEditsViewInterface_js_1.InlineCompletionViewKind.InsertionInline: return { kind: inlineEditsViewInterface_js_1.InlineCompletionViewKind.InsertionInline, viewData };
            case inlineEditsViewInterface_js_1.InlineCompletionViewKind.SideBySide: return { kind: inlineEditsViewInterface_js_1.InlineCompletionViewKind.SideBySide, viewData };
            case inlineEditsViewInterface_js_1.InlineCompletionViewKind.Collapsed: return { kind: inlineEditsViewInterface_js_1.InlineCompletionViewKind.Collapsed, viewData };
            case inlineEditsViewInterface_js_1.InlineCompletionViewKind.Custom: return { kind: inlineEditsViewInterface_js_1.InlineCompletionViewKind.Custom, displayLocation: model.displayLocation, viewData };
        }
        if (view === inlineEditsViewInterface_js_1.InlineCompletionViewKind.Deletion) {
            return {
                kind: inlineEditsViewInterface_js_1.InlineCompletionViewKind.Deletion,
                originalRange: inlineEdit.originalLineRange,
                deletions: inner.map(m => m.originalRange),
                viewData,
            };
        }
        if (view === inlineEditsViewInterface_js_1.InlineCompletionViewKind.InsertionMultiLine) {
            const change = inner[0];
            return {
                kind: inlineEditsViewInterface_js_1.InlineCompletionViewKind.InsertionMultiLine,
                lineNumber: change.originalRange.startLineNumber,
                column: change.originalRange.startColumn,
                text: newText.getValueOfRange(change.modifiedRange),
                viewData,
            };
        }
        const replacements = stringChanges.map(m => new textEdit_js_1.TextReplacement(m.originalRange, m.modified));
        if (replacements.length === 0) {
            return undefined;
        }
        if (view === inlineEditsViewInterface_js_1.InlineCompletionViewKind.WordReplacements) {
            let grownEdits = growEditsToEntireWord(replacements, inlineEdit.originalText);
            if (grownEdits.some(e => e.range.isEmpty())) {
                grownEdits = growEditsUntilWhitespace(replacements, inlineEdit.originalText);
            }
            return {
                kind: inlineEditsViewInterface_js_1.InlineCompletionViewKind.WordReplacements,
                replacements: grownEdits,
                alternativeAction: model.inlineEdit.action?.alternativeAction,
                viewData,
            };
        }
        if (view === inlineEditsViewInterface_js_1.InlineCompletionViewKind.LineReplacement) {
            return {
                kind: inlineEditsViewInterface_js_1.InlineCompletionViewKind.LineReplacement,
                originalRange: inlineEdit.originalLineRange,
                modifiedRange: inlineEdit.modifiedLineRange,
                modifiedLines: inlineEdit.modifiedLineRange.mapToLineArray(line => newText.getLineAt(line)),
                replacements: inner.map(m => ({ originalRange: m.originalRange, modifiedRange: m.modifiedRange })),
                viewData,
            };
        }
        return undefined;
    }
    _willRenderAboveCursor(reader, inlineEdit, view) {
        const useCodeShifting = this._useCodeShifting.read(reader);
        if (useCodeShifting === 'always') {
            return false;
        }
        for (const cursorPosition of inlineEdit.multiCursorPositions) {
            if (view === inlineEditsViewInterface_js_1.InlineCompletionViewKind.WordReplacements &&
                cursorPosition.lineNumber === inlineEdit.originalLineRange.startLineNumber + 1) {
                return true;
            }
            if (view === inlineEditsViewInterface_js_1.InlineCompletionViewKind.LineReplacement &&
                cursorPosition.lineNumber >= inlineEdit.originalLineRange.endLineNumberExclusive &&
                cursorPosition.lineNumber < inlineEdit.modifiedLineRange.endLineNumberExclusive + inlineEdit.modifiedLineRange.length) {
                return true;
            }
        }
        return false;
    }
    _viewHasBeenShownLongerThan(durationMs) {
        const viewCreationTime = this._previousView?.timestamp;
        if (!viewCreationTime) {
            throw new errors_js_1.BugIndicatingError('viewHasBeenShownLongThan called before a view has been shown');
        }
        const currentTime = Date.now();
        return (currentTime - viewCreationTime) >= durationMs;
    }
}
exports.InlineEditsView = InlineEditsView;
const emptyViewData = new inlineEditsViewInterface_js_1.InlineCompletionViewData(-1, -1, -1, -1, -1, -1, -1, true);
function getViewData(inlineEdit, stringChanges, textModel) {
    if (!inlineEdit.edit) {
        return emptyViewData;
    }
    const cursorPosition = inlineEdit.cursorPosition;
    const startsWithEOL = stringChanges.length === 0 ? false : stringChanges[0].modified.startsWith(textModel.getEOL());
    const viewData = new inlineEditsViewInterface_js_1.InlineCompletionViewData(inlineEdit.edit.replacements.length === 0 ? 0 : inlineEdit.edit.replacements[0].range.getStartPosition().column - cursorPosition.column, inlineEdit.lineEdit.lineRange.startLineNumber - cursorPosition.lineNumber + (startsWithEOL && inlineEdit.lineEdit.lineRange.startLineNumber >= cursorPosition.lineNumber ? 1 : 0), inlineEdit.lineEdit.lineRange.length, inlineEdit.lineEdit.newLines.length, stringChanges.reduce((acc, r) => acc + r.original.length, 0), stringChanges.reduce((acc, r) => acc + r.modified.length, 0), stringChanges.length, stringChanges.every(r => r.original === stringChanges[0].original && r.modified === stringChanges[0].modified));
    return viewData;
}
function isSingleLineInsertion(diff) {
    return diff.every(m => m.innerChanges.every(r => isWordInsertion(r)));
    function isWordInsertion(r) {
        if (!r.originalRange.isEmpty()) {
            return false;
        }
        const isInsertionWithinLine = r.modifiedRange.startLineNumber === r.modifiedRange.endLineNumber;
        if (!isInsertionWithinLine) {
            return false;
        }
        return true;
    }
}
function isSingleLineInsertionAfterPosition(diff, position) {
    if (!position) {
        return false;
    }
    if (!isSingleLineInsertion(diff)) {
        return false;
    }
    const pos = position;
    return diff.every(m => m.innerChanges.every(r => isStableWordInsertion(r)));
    function isStableWordInsertion(r) {
        const insertPosition = r.originalRange.getStartPosition();
        if (pos.isBeforeOrEqual(insertPosition)) {
            return true;
        }
        if (insertPosition.lineNumber < pos.lineNumber) {
            return true;
        }
        return false;
    }
}
function isSingleMultiLineInsertion(diff) {
    const inner = diff.flatMap(d => d.innerChanges ?? []);
    if (inner.length !== 1) {
        return false;
    }
    const change = inner[0];
    if (!change.originalRange.isEmpty()) {
        return false;
    }
    if (change.modifiedRange.startLineNumber === change.modifiedRange.endLineNumber) {
        return false;
    }
    return true;
}
function isDeletion(inner, inlineEdit, newText) {
    const innerValues = inner.map(m => ({ original: inlineEdit.originalText.getValueOfRange(m.originalRange), modified: newText.getValueOfRange(m.modifiedRange) }));
    return innerValues.every(({ original, modified }) => modified.trim() === '' && original.length > 0 && (original.length > modified.length || original.trim() !== ''));
}
function growEditsToEntireWord(replacements, originalText) {
    return _growEdits(replacements, originalText, (char) => /^[a-zA-Z]$/.test(char));
}
function growEditsUntilWhitespace(replacements, originalText) {
    return _growEdits(replacements, originalText, (char) => !(/^\s$/.test(char)));
}
function _growEdits(replacements, originalText, fn) {
    const result = [];
    replacements.sort((a, b) => range_js_1.Range.compareRangesUsingStarts(a.range, b.range));
    for (const edit of replacements) {
        let startIndex = edit.range.startColumn - 1;
        let endIndex = edit.range.endColumn - 2;
        let prefix = '';
        let suffix = '';
        const startLineContent = originalText.getLineAt(edit.range.startLineNumber);
        const endLineContent = originalText.getLineAt(edit.range.endLineNumber);
        if (isIncluded(startLineContent[startIndex])) {
            // grow to the left
            while (isIncluded(startLineContent[startIndex - 1])) {
                prefix = startLineContent[startIndex - 1] + prefix;
                startIndex--;
            }
        }
        if (isIncluded(endLineContent[endIndex]) || endIndex < startIndex) {
            // grow to the right
            while (isIncluded(endLineContent[endIndex + 1])) {
                suffix += endLineContent[endIndex + 1];
                endIndex++;
            }
        }
        // create new edit and merge together if they are touching
        let newEdit = new textEdit_js_1.TextReplacement(new range_js_1.Range(edit.range.startLineNumber, startIndex + 1, edit.range.endLineNumber, endIndex + 2), prefix + edit.text + suffix);
        if (result.length > 0 && range_js_1.Range.areIntersectingOrTouching(result[result.length - 1].range, newEdit.range)) {
            newEdit = textEdit_js_1.TextReplacement.joinReplacements([result.pop(), newEdit], originalText);
        }
        result.push(newEdit);
    }
    function isIncluded(c) {
        if (c === undefined) {
            return false;
        }
        return fn(c);
    }
    return result;
}
