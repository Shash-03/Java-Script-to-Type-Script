"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatEditingCodeEditorIntegration = void 0;
require("./media/chatEditorController.css");
const dom_js_1 = require("../../../../../base/browser/dom.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const editorBrowser_js_1 = require("../../../../../editor/browser/editorBrowser.js");
const observableCodeEditor_js_1 = require("../../../../../editor/browser/observableCodeEditor.js");
const accessibleDiffViewer_js_1 = require("../../../../../editor/browser/widget/diffEditor/components/accessibleDiffViewer.js");
const renderLines_js_1 = require("../../../../../editor/browser/widget/diffEditor/components/diffEditorViewZones/renderLines.js");
const registrations_contribution_js_1 = require("../../../../../editor/browser/widget/diffEditor/registrations.contribution.js");
const editorOptions_js_1 = require("../../../../../editor/common/config/editorOptions.js");
const position_js_1 = require("../../../../../editor/common/core/position.js");
const range_js_1 = require("../../../../../editor/common/core/range.js");
const lineRange_js_1 = require("../../../../../editor/common/core/ranges/lineRange.js");
const selection_js_1 = require("../../../../../editor/common/core/selection.js");
const model_js_1 = require("../../../../../editor/common/model.js");
const textModel_js_1 = require("../../../../../editor/common/model/textModel.js");
const inlineDecorations_js_1 = require("../../../../../editor/common/viewModel/inlineDecorations.js");
const nls_js_1 = require("../../../../../nls.js");
const accessibilitySignalService_js_1 = require("../../../../../platform/accessibilitySignal/browser/accessibilitySignalService.js");
const toolbar_js_1 = require("../../../../../platform/actions/browser/toolbar.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const editor_js_1 = require("../../../../../platform/editor/common/editor.js");
const instantiation_js_1 = require("../../../../../platform/instantiation/common/instantiation.js");
const editor_js_2 = require("../../../../common/editor.js");
const quickDiff_js_1 = require("../../../scm/common/quickDiff.js");
const chatEditingService_js_1 = require("../../common/editing/chatEditingService.js");
const chatEditing_js_1 = require("./chatEditing.js");
const actionViewItems_js_1 = require("../../../../../base/browser/ui/actionbar/actionViewItems.js");
const chatEditingEditorContextKeys_js_1 = require("./chatEditingEditorContextKeys.js");
const linkedList_js_1 = require("../../../../../base/common/linkedList.js");
class ObjectPool {
    constructor() {
        this._free = new linkedList_js_1.LinkedList();
    }
    dispose() {
        (0, lifecycle_js_1.dispose)(this._free);
    }
    get() {
        return this._free.shift();
    }
    putBack(obj) {
        this._free.push(obj);
    }
    get free() {
        return this._free;
    }
}
class ChatEditingCodeEditorIntegration {
    constructor(_entry, _editor, documentDiffInfo, renderDiffImmediately, _editorService, _accessibilitySignalsService, contextKeyService, instantiationService) {
        this._entry = _entry;
        this._editor = _editor;
        this._editorService = _editorService;
        this._accessibilitySignalsService = _accessibilitySignalsService;
        this._currentIndex = (0, observable_js_1.observableValue)(this, -1);
        this.currentIndex = this._currentIndex;
        this._store = new lifecycle_js_1.DisposableStore();
        this._diffHunksRenderStore = this._store.add(new lifecycle_js_1.DisposableStore());
        this._diffHunkWidgetPool = this._store.add(new ObjectPool());
        this._diffHunkWidgets = [];
        this._viewZones = [];
        this._accessibleDiffViewVisible = (0, observable_js_1.observableValue)(this, false);
        this._diffLineDecorations = _editor.createDecorationsCollection();
        const codeEditorObs = (0, observableCodeEditor_js_1.observableCodeEditor)(_editor);
        this._diffLineDecorations = this._editor.createDecorationsCollection(); // tracks the line range w/o visuals (used for navigate)
        this._diffVisualDecorations = this._editor.createDecorationsCollection(); // tracks the real diff with character level inserts
        const enabledObs = (0, observable_js_1.derived)(r => {
            if (!(0, resources_js_1.isEqual)(codeEditorObs.model.read(r)?.uri, documentDiffInfo.read(r).modifiedModel.uri)) {
                return false;
            }
            if (this._editor.getOption(editorOptions_js_1.EditorOption.inDiffEditor) && !instantiationService.invokeFunction(chatEditing_js_1.isTextDiffEditorForEntry, _entry, this._editor)) {
                return false;
            }
            return true;
        });
        // update decorations
        this._store.add((0, observable_js_1.autorun)(r => {
            if (!enabledObs.read(r)) {
                this._diffLineDecorations.clear();
                return;
            }
            const data = [];
            const diff = documentDiffInfo.read(r);
            for (const diffEntry of diff.changes) {
                data.push({
                    range: diffEntry.modified.toInclusiveRange() ?? new range_js_1.Range(diffEntry.modified.startLineNumber, 1, diffEntry.modified.startLineNumber, Number.MAX_SAFE_INTEGER),
                    options: ChatEditingCodeEditorIntegration._diffLineDecorationData
                });
            }
            this._diffLineDecorations.set(data);
        }));
        // INIT current index when: enabled, not streaming anymore, once per request, and when having changes
        let lastModifyingRequestId;
        this._store.add((0, observable_js_1.autorun)(r => {
            if (enabledObs.read(r)
                && !_entry.isCurrentlyBeingModifiedBy.read(r)
                && lastModifyingRequestId !== _entry.lastModifyingRequestId
                && !documentDiffInfo.read(r).identical) {
                lastModifyingRequestId = _entry.lastModifyingRequestId;
                const position = _editor.getPosition() ?? new position_js_1.Position(1, 1);
                const ranges = this._diffLineDecorations.getRanges();
                let initialIndex = ranges.findIndex(r => r.containsPosition(position));
                if (initialIndex < 0) {
                    initialIndex = 0;
                    for (; initialIndex < ranges.length - 1; initialIndex++) {
                        const range = ranges[initialIndex];
                        if (range.endLineNumber >= position.lineNumber) {
                            break;
                        }
                    }
                }
                this._currentIndex.set(initialIndex, undefined);
                _editor.revealRange(ranges[initialIndex]);
            }
        }));
        // render diff decorations
        this._store.add((0, observable_js_1.autorun)(r => {
            if (!enabledObs.read(r)) {
                this._clearDiffRendering();
                return;
            }
            // done: render diff
            if (!_entry.isCurrentlyBeingModifiedBy.read(r) || renderDiffImmediately) {
                const isDiffEditor = this._editor.getOption(editorOptions_js_1.EditorOption.inDiffEditor);
                codeEditorObs.getOption(editorOptions_js_1.EditorOption.fontInfo).read(r);
                codeEditorObs.getOption(editorOptions_js_1.EditorOption.lineHeight).read(r);
                const reviewMode = _entry.reviewMode.read(r);
                const diff = documentDiffInfo.read(r);
                this._updateDiffRendering(diff, reviewMode, isDiffEditor);
            }
        }));
        const _ctxCursorInChangeRange = chatEditingEditorContextKeys_js_1.ctxCursorInChangeRange.bindTo(contextKeyService);
        // accessibility: signals while cursor changes
        // ctx: cursor in change range
        this._store.add((0, observable_js_1.autorun)(r => {
            const position = codeEditorObs.positions.read(r)?.at(0);
            if (!position || !enabledObs.read(r)) {
                _ctxCursorInChangeRange.reset();
                return;
            }
            const diff = documentDiffInfo.read(r);
            const changeAtCursor = diff.changes.find(m => m.modified.contains(position.lineNumber) || m.modified.isEmpty && m.modified.startLineNumber === position.lineNumber);
            _ctxCursorInChangeRange.set(!!changeAtCursor);
            if (changeAtCursor) {
                let signal;
                if (changeAtCursor.modified.isEmpty) {
                    signal = accessibilitySignalService_js_1.AccessibilitySignal.diffLineDeleted;
                }
                else if (changeAtCursor.original.isEmpty) {
                    signal = accessibilitySignalService_js_1.AccessibilitySignal.diffLineInserted;
                }
                else {
                    signal = accessibilitySignalService_js_1.AccessibilitySignal.diffLineModified;
                }
                this._accessibilitySignalsService.playSignal(signal, { source: 'chatEditingEditor.cursorPositionChanged' });
            }
        }));
        // accessibility: diff view
        this._store.add((0, observable_js_1.autorun)(r => {
            const visible = this._accessibleDiffViewVisible.read(r);
            if (!visible || !enabledObs.read(r)) {
                return;
            }
            const accessibleDiffWidget = new AccessibleDiffViewContainer();
            _editor.addOverlayWidget(accessibleDiffWidget);
            r.store.add((0, lifecycle_js_1.toDisposable)(() => _editor.removeOverlayWidget(accessibleDiffWidget)));
            r.store.add(instantiationService.createInstance(accessibleDiffViewer_js_1.AccessibleDiffViewer, accessibleDiffWidget.getDomNode(), enabledObs, (visible, tx) => this._accessibleDiffViewVisible.set(visible, tx), (0, observable_js_1.constObservable)(true), codeEditorObs.layoutInfo.map((v, r) => v.width), codeEditorObs.layoutInfo.map((v, r) => v.height), documentDiffInfo.map(diff => diff.changes.slice()), instantiationService.createInstance(AccessibleDiffViewerModel, documentDiffInfo, _editor)));
        }));
        // ---- readonly while streaming
        let actualOptions;
        const restoreActualOptions = () => {
            if (actualOptions !== undefined) {
                this._editor.updateOptions(actualOptions);
                actualOptions = undefined;
            }
        };
        this._store.add((0, lifecycle_js_1.toDisposable)(restoreActualOptions));
        const renderAsBeingModified = (0, observable_js_1.derived)(this, r => {
            return enabledObs.read(r) && Boolean(_entry.isCurrentlyBeingModifiedBy.read(r));
        });
        this._store.add((0, observable_js_1.autorun)(r => {
            const value = renderAsBeingModified.read(r);
            if (value) {
                actualOptions ?? (actualOptions = {
                    readOnly: this._editor.getOption(editorOptions_js_1.EditorOption.readOnly),
                    stickyScroll: this._editor.getOption(editorOptions_js_1.EditorOption.stickyScroll),
                    codeLens: this._editor.getOption(editorOptions_js_1.EditorOption.codeLens),
                    guides: this._editor.getOption(editorOptions_js_1.EditorOption.guides)
                });
                this._editor.updateOptions({
                    readOnly: true,
                    stickyScroll: { enabled: false },
                    codeLens: false,
                    guides: { indentation: false, bracketPairs: false }
                });
            }
            else {
                restoreActualOptions();
            }
        }));
    }
    dispose() {
        this._clear();
        this._store.dispose();
    }
    _clear() {
        this._diffLineDecorations.clear();
        this._clearDiffRendering();
        this._currentIndex.set(-1, undefined);
    }
    // ---- diff rendering logic
    _clearDiffRendering() {
        this._editor.changeViewZones((viewZoneChangeAccessor) => {
            for (const id of this._viewZones) {
                viewZoneChangeAccessor.removeZone(id);
            }
        });
        this._viewZones = [];
        this._diffHunksRenderStore.clear();
        for (const widget of this._diffHunkWidgetPool.free) {
            widget.remove();
        }
        this._diffVisualDecorations.clear();
    }
    _updateDiffRendering(diff, reviewMode, diffMode) {
        const chatDiffAddDecoration = textModel_js_1.ModelDecorationOptions.createDynamic({
            ...registrations_contribution_js_1.diffAddDecoration,
            stickiness: model_js_1.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges
        });
        const chatDiffWholeLineAddDecoration = textModel_js_1.ModelDecorationOptions.createDynamic({
            ...registrations_contribution_js_1.diffWholeLineAddDecoration,
            stickiness: model_js_1.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
        });
        const createOverviewDecoration = (overviewRulerColor, minimapColor) => {
            return textModel_js_1.ModelDecorationOptions.createDynamic({
                description: 'chat-editing-decoration',
                overviewRuler: { color: (0, themables_js_1.themeColorFromId)(overviewRulerColor), position: model_js_1.OverviewRulerLane.Left },
                minimap: { color: (0, themables_js_1.themeColorFromId)(minimapColor), position: model_js_1.MinimapPosition.Gutter },
            });
        };
        const modifiedDecoration = createOverviewDecoration(quickDiff_js_1.overviewRulerModifiedForeground, quickDiff_js_1.minimapGutterModifiedBackground);
        const addedDecoration = createOverviewDecoration(quickDiff_js_1.overviewRulerAddedForeground, quickDiff_js_1.minimapGutterAddedBackground);
        const deletedDecoration = createOverviewDecoration(quickDiff_js_1.overviewRulerDeletedForeground, quickDiff_js_1.minimapGutterDeletedBackground);
        this._diffHunksRenderStore.clear();
        this._diffHunkWidgets.length = 0;
        const diffHunkDecorations = [];
        this._editor.changeViewZones((viewZoneChangeAccessor) => {
            for (const id of this._viewZones) {
                viewZoneChangeAccessor.removeZone(id);
            }
            this._viewZones = [];
            const modifiedVisualDecorations = [];
            const mightContainNonBasicASCII = diff.originalModel.mightContainNonBasicASCII();
            const mightContainRTL = diff.originalModel.mightContainRTL();
            const renderOptions = renderLines_js_1.RenderOptions.fromEditor(this._editor);
            const editorLineCount = this._editor.getModel()?.getLineCount();
            for (const diffEntry of diff.changes) {
                const originalRange = diffEntry.original;
                diff.originalModel.tokenization.forceTokenization(Math.max(1, originalRange.endLineNumberExclusive - 1));
                const source = new renderLines_js_1.LineSource(originalRange.mapToLineArray(l => diff.originalModel.tokenization.getLineTokens(l)), [], mightContainNonBasicASCII, mightContainRTL);
                const decorations = [];
                if (reviewMode) {
                    for (const i of diffEntry.innerChanges || []) {
                        decorations.push(new inlineDecorations_js_1.InlineDecoration(i.originalRange.delta(-(diffEntry.original.startLineNumber - 1)), registrations_contribution_js_1.diffDeleteDecoration.className, inlineDecorations_js_1.InlineDecorationType.Regular));
                        // If the original range is empty, the start line number is 1 and the new range spans the entire file, don't draw an Added decoration
                        if (!(i.originalRange.isEmpty() && i.originalRange.startLineNumber === 1 && i.modifiedRange.endLineNumber === editorLineCount) && !i.modifiedRange.isEmpty()) {
                            modifiedVisualDecorations.push({
                                range: i.modifiedRange, options: chatDiffAddDecoration
                            });
                        }
                    }
                }
                // Render an added decoration but don't also render a deleted decoration for newly inserted content at the start of the file
                // Note, this is a workaround for the `LineRange.isEmpty()` in diffEntry.original being `false` for newly inserted content
                const isCreatedContent = decorations.length === 1 && decorations[0].range.isEmpty() && diffEntry.original.startLineNumber === 1;
                if (!diffEntry.modified.isEmpty) {
                    modifiedVisualDecorations.push({
                        range: diffEntry.modified.toInclusiveRange(),
                        options: chatDiffWholeLineAddDecoration
                    });
                }
                if (diffEntry.original.isEmpty) {
                    // insertion
                    modifiedVisualDecorations.push({
                        range: diffEntry.modified.toInclusiveRange(),
                        options: addedDecoration
                    });
                }
                else if (diffEntry.modified.isEmpty) {
                    // deletion
                    modifiedVisualDecorations.push({
                        range: new range_js_1.Range(diffEntry.modified.startLineNumber - 1, 1, diffEntry.modified.startLineNumber, 1),
                        options: deletedDecoration
                    });
                }
                else {
                    // modification
                    modifiedVisualDecorations.push({
                        range: diffEntry.modified.toInclusiveRange(),
                        options: modifiedDecoration
                    });
                }
                let extraLines = 0;
                if (reviewMode && !diffMode) {
                    const domNode = document.createElement('div');
                    domNode.className = 'chat-editing-original-zone view-lines line-delete monaco-mouse-cursor-text';
                    const result = (0, renderLines_js_1.renderLines)(source, renderOptions, decorations, domNode);
                    extraLines = result.heightInLines;
                    if (!isCreatedContent) {
                        const viewZoneData = {
                            afterLineNumber: diffEntry.modified.startLineNumber - 1,
                            heightInLines: result.heightInLines,
                            domNode,
                            ordinal: 50000 + 2 // more than https://github.com/microsoft/vscode/blob/bf52a5cfb2c75a7327c9adeaefbddc06d529dcad/src/vs/workbench/contrib/inlineChat/browser/inlineChatZoneWidget.ts#L42
                        };
                        this._viewZones.push(viewZoneChangeAccessor.addZone(viewZoneData));
                    }
                }
                if (reviewMode || diffMode) {
                    // Add content widget for each diff change
                    let widget = this._diffHunkWidgetPool.get();
                    if (!widget) {
                        // make a new one
                        widget = this._editor.invokeWithinContext(accessor => {
                            const instaService = accessor.get(instantiation_js_1.IInstantiationService);
                            return instaService.createInstance(DiffHunkWidget, this._editor, diff, diffEntry, this._editor.getModel().getVersionId(), isCreatedContent ? 0 : extraLines);
                        });
                    }
                    else {
                        widget.update(diff, diffEntry, this._editor.getModel().getVersionId(), isCreatedContent ? 0 : extraLines);
                    }
                    this._diffHunksRenderStore.add((0, lifecycle_js_1.toDisposable)(() => {
                        this._diffHunkWidgetPool.putBack(widget);
                    }));
                    widget.layout(diffEntry.modified.startLineNumber);
                    this._diffHunkWidgets.push(widget);
                    diffHunkDecorations.push({
                        range: diffEntry.modified.toInclusiveRange() ?? new range_js_1.Range(diffEntry.modified.startLineNumber, 1, diffEntry.modified.startLineNumber, Number.MAX_SAFE_INTEGER),
                        options: {
                            description: 'diff-hunk-widget',
                            stickiness: model_js_1.TrackedRangeStickiness.AlwaysGrowsWhenTypingAtEdges
                        }
                    });
                }
            }
            this._diffVisualDecorations.set(!diffMode ? modifiedVisualDecorations : []);
        });
        const diffHunkDecoCollection = this._editor.createDecorationsCollection(diffHunkDecorations);
        this._diffHunksRenderStore.add((0, lifecycle_js_1.toDisposable)(() => {
            diffHunkDecoCollection.clear();
        }));
        // HIDE pooled widgets that are not used
        for (const extraWidget of this._diffHunkWidgetPool.free) {
            extraWidget.remove();
        }
        const positionObs = (0, observable_js_1.observableFromEvent)(this._editor.onDidChangeCursorPosition, _ => this._editor.getPosition());
        const activeWidgetIdx = (0, observable_js_1.derived)(r => {
            const position = positionObs.read(r);
            if (!position) {
                return -1;
            }
            const idx = diffHunkDecoCollection.getRanges().findIndex(r => r.containsPosition(position));
            return idx;
        });
        const toggleWidget = (activeWidget) => {
            const positionIdx = activeWidgetIdx.get();
            for (let i = 0; i < this._diffHunkWidgets.length; i++) {
                const widget = this._diffHunkWidgets[i];
                widget.toggle(widget === activeWidget || i === positionIdx);
            }
        };
        this._diffHunksRenderStore.add((0, observable_js_1.autorun)(r => {
            // reveal when cursor inside
            const idx = activeWidgetIdx.read(r);
            const widget = this._diffHunkWidgets[idx];
            toggleWidget(widget);
        }));
        this._diffHunksRenderStore.add(this._editor.onMouseUp(e => {
            // set approximate position when clicking on view zone
            if (e.target.type === editorBrowser_js_1.MouseTargetType.CONTENT_VIEW_ZONE) {
                const zone = e.target.detail;
                const idx = this._viewZones.findIndex(id => id === zone.viewZoneId);
                if (idx >= 0) {
                    this._editor.setPosition(e.target.position);
                    this._editor.focus();
                }
            }
        }));
        this._diffHunksRenderStore.add(this._editor.onMouseMove(e => {
            // reveal when hovering over
            if (e.target.type === editorBrowser_js_1.MouseTargetType.OVERLAY_WIDGET) {
                const id = e.target.detail;
                const widget = this._diffHunkWidgets.find(w => w.getId() === id);
                toggleWidget(widget);
            }
            else if (e.target.type === editorBrowser_js_1.MouseTargetType.CONTENT_VIEW_ZONE) {
                const zone = e.target.detail;
                const idx = this._viewZones.findIndex(id => id === zone.viewZoneId);
                toggleWidget(this._diffHunkWidgets[idx]);
            }
            else if (e.target.position) {
                const { position } = e.target;
                const idx = diffHunkDecoCollection.getRanges().findIndex(r => r.containsPosition(position));
                toggleWidget(this._diffHunkWidgets[idx]);
            }
            else {
                toggleWidget(undefined);
            }
        }));
        this._diffHunksRenderStore.add(event_js_1.Event.any(this._editor.onDidScrollChange, this._editor.onDidLayoutChange)(() => {
            for (let i = 0; i < this._diffHunkWidgets.length; i++) {
                const widget = this._diffHunkWidgets[i];
                const range = diffHunkDecoCollection.getRange(i);
                if (range) {
                    widget.layout(range?.startLineNumber);
                }
                else {
                    widget.dispose();
                }
            }
        }));
    }
    enableAccessibleDiffView() {
        this._accessibleDiffViewVisible.set(true, undefined);
    }
    // ---- navigation logic
    reveal(firstOrLast, preserveFocus) {
        const decorations = this._diffLineDecorations
            .getRanges()
            .sort((a, b) => range_js_1.Range.compareRangesUsingStarts(a, b));
        const index = firstOrLast ? 0 : decorations.length - 1;
        const range = decorations.at(index);
        if (range) {
            this._editor.setPosition(range.getStartPosition());
            this._editor.revealRange(range);
            if (!preserveFocus) {
                this._editor.focus();
            }
            this._currentIndex.set(index, undefined);
        }
    }
    next(wrap) {
        return this._reveal(true, !wrap);
    }
    previous(wrap) {
        return this._reveal(false, !wrap);
    }
    _reveal(next, strict) {
        const position = this._editor.getPosition();
        if (!position) {
            this._currentIndex.set(-1, undefined);
            return false;
        }
        const decorations = this._diffLineDecorations
            .getRanges()
            .sort((a, b) => range_js_1.Range.compareRangesUsingStarts(a, b));
        if (decorations.length === 0) {
            this._currentIndex.set(-1, undefined);
            return false;
        }
        let newIndex = -1;
        for (let i = 0; i < decorations.length; i++) {
            const range = decorations[i];
            if (range.containsPosition(position)) {
                newIndex = i + (next ? 1 : -1);
                break;
            }
            else if (position_js_1.Position.isBefore(position, range.getStartPosition())) {
                newIndex = next ? i : i - 1;
                break;
            }
        }
        if (strict && (newIndex < 0 || newIndex >= decorations.length)) {
            // NO change
            return false;
        }
        newIndex = (newIndex + decorations.length) % decorations.length;
        this._currentIndex.set(newIndex, undefined);
        const targetRange = decorations[newIndex];
        const targetPosition = next ? targetRange.getStartPosition() : targetRange.getEndPosition();
        this._editor.setPosition(targetPosition);
        this._editor.revealPositionInCenter(targetRange.getStartPosition().delta(-1));
        this._editor.focus();
        return true;
    }
    // --- hunks
    _findClosestWidget() {
        if (!this._editor.hasModel()) {
            return undefined;
        }
        const lineRelativeTop = this._editor.getTopForLineNumber(this._editor.getPosition().lineNumber) - this._editor.getScrollTop();
        let closestWidget;
        let closestDistance = Number.MAX_VALUE;
        for (const widget of this._diffHunkWidgets) {
            const widgetTop = widget.getPosition()?.preference?.top;
            if (widgetTop !== undefined) {
                const distance = Math.abs(widgetTop - lineRelativeTop);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestWidget = widget;
                }
            }
        }
        return closestWidget;
    }
    async rejectNearestChange(closestWidget) {
        closestWidget = closestWidget ?? this._findClosestWidget();
        if (closestWidget instanceof DiffHunkWidget) {
            await closestWidget.reject();
            this.next(true);
        }
    }
    async acceptNearestChange(closestWidget) {
        closestWidget = closestWidget ?? this._findClosestWidget();
        if (closestWidget instanceof DiffHunkWidget) {
            await closestWidget.accept();
            this.next(true);
        }
    }
    async toggleDiff(widget, show) {
        if (!this._editor.hasModel()) {
            return;
        }
        let selection = this._editor.getSelection();
        if (widget instanceof DiffHunkWidget) {
            const lineNumber = widget.getStartLineNumber();
            const position = lineNumber ? new position_js_1.Position(lineNumber, 1) : undefined;
            if (position && !selection.containsPosition(position)) {
                selection = selection_js_1.Selection.fromPositions(position);
            }
        }
        const isDiffEditor = this._editor.getOption(editorOptions_js_1.EditorOption.inDiffEditor);
        // Use the 'show' argument to control the diff state if provided
        if (show !== undefined ? show : !isDiffEditor) {
            // Open DIFF editor
            const diffEditor = await this._editorService.openEditor({
                original: { resource: this._entry.originalURI },
                modified: { resource: this._entry.modifiedURI },
                options: { selection },
                label: (0, nls_js_1.localize)('diff.generic', '{0} (changes from chat)', (0, resources_js_1.basename)(this._entry.modifiedURI))
            });
            if (diffEditor && diffEditor.input) {
                diffEditor.getControl()?.setSelection(selection);
                const d = (0, observable_js_1.autorun)(r => {
                    const state = this._entry.state.read(r);
                    if (state === chatEditingService_js_1.ModifiedFileEntryState.Accepted || state === chatEditingService_js_1.ModifiedFileEntryState.Rejected) {
                        d.dispose();
                        const editorIdents = [];
                        for (const candidate of this._editorService.getEditors(editor_js_2.EditorsOrder.MOST_RECENTLY_ACTIVE)) {
                            if ((0, editor_js_2.isDiffEditorInput)(candidate.editor)
                                && (0, resources_js_1.isEqual)(candidate.editor.original.resource, this._entry.originalURI)
                                && (0, resources_js_1.isEqual)(candidate.editor.modified.resource, this._entry.modifiedURI)) {
                                editorIdents.push(candidate);
                            }
                        }
                        this._editorService.closeEditors(editorIdents);
                    }
                });
            }
        }
        else {
            // Open normal editor
            await this._editorService.openEditor({
                resource: this._entry.modifiedURI,
                options: {
                    selection,
                    selectionRevealType: editor_js_1.TextEditorSelectionRevealType.NearTopIfOutsideViewport
                }
            });
        }
    }
}
exports.ChatEditingCodeEditorIntegration = ChatEditingCodeEditorIntegration;
ChatEditingCodeEditorIntegration._diffLineDecorationData = textModel_js_1.ModelDecorationOptions.register({ description: 'diff-line-decoration' });
class DiffHunkWidget {
    constructor(_editor, _diffInfo, _change, _versionId, _lineDelta, instaService) {
        this._editor = _editor;
        this._diffInfo = _diffInfo;
        this._change = _change;
        this._versionId = _versionId;
        this._lineDelta = _lineDelta;
        this._id = `diff-change-widget-${DiffHunkWidget._idPool++}`;
        this._store = new lifecycle_js_1.DisposableStore();
        this._removed = false;
        this._domNode = document.createElement('div');
        this._domNode.className = 'chat-diff-change-content-widget';
        const toolbar = instaService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, this._domNode, actions_js_1.MenuId.ChatEditingEditorHunk, {
            telemetrySource: 'chatEditingEditorHunk',
            hiddenItemStrategy: toolbar_js_1.HiddenItemStrategy.NoHide,
            toolbarOptions: { primaryGroup: () => true, },
            menuOptions: {
                renderShortTitle: true,
                arg: this,
            },
            actionViewItemProvider: (action, options) => {
                if (!action.class) {
                    return new class extends actionViewItems_js_1.ActionViewItem {
                        constructor() {
                            super(undefined, action, { ...options, keybindingNotRenderedWithLabel: true /* hide keybinding for actions without icon */, icon: false, label: true });
                        }
                    };
                }
                return undefined;
            }
        });
        this._store.add(toolbar);
        this._store.add(toolbar.actionRunner.onWillRun(_ => _editor.focus()));
        this._editor.addOverlayWidget(this);
    }
    update(diffInfo, change, versionId, lineDelta) {
        this._diffInfo = diffInfo;
        this._change = change;
        this._versionId = versionId;
        this._lineDelta = lineDelta;
    }
    dispose() {
        this._store.dispose();
        this._editor.removeOverlayWidget(this);
        this._removed = true;
    }
    getId() {
        return this._id;
    }
    layout(startLineNumber) {
        const lineHeight = this._editor.getOption(editorOptions_js_1.EditorOption.lineHeight);
        const { contentLeft, contentWidth, verticalScrollbarWidth } = this._editor.getLayoutInfo();
        const scrollTop = this._editor.getScrollTop();
        this._position = {
            stackOrdinal: 1,
            preference: {
                top: this._editor.getTopForLineNumber(startLineNumber) - scrollTop - (lineHeight * this._lineDelta),
                left: contentLeft + contentWidth - (2 * verticalScrollbarWidth + (0, dom_js_1.getTotalWidth)(this._domNode))
            }
        };
        if (this._removed) {
            this._removed = false;
            this._editor.addOverlayWidget(this);
        }
        else {
            this._editor.layoutOverlayWidget(this);
        }
        this._lastStartLineNumber = startLineNumber;
    }
    remove() {
        this._editor.removeOverlayWidget(this);
        this._removed = true;
    }
    toggle(show) {
        this._domNode.classList.toggle('hover', show);
        if (this._lastStartLineNumber) {
            this.layout(this._lastStartLineNumber);
        }
    }
    getDomNode() {
        return this._domNode;
    }
    getPosition() {
        return this._position ?? null;
    }
    getStartLineNumber() {
        return this._lastStartLineNumber;
    }
    // ---
    async reject() {
        if (this._versionId !== this._editor.getModel()?.getVersionId()) {
            return false;
        }
        return await this._diffInfo.undo(this._change);
    }
    async accept() {
        if (this._versionId !== this._editor.getModel()?.getVersionId()) {
            return false;
        }
        return this._diffInfo.keep(this._change);
    }
}
DiffHunkWidget._idPool = 0;
class AccessibleDiffViewContainer {
    constructor() {
        this._domNode = document.createElement('div');
        this._domNode.className = 'accessible-diff-view';
        this._domNode.style.width = '100%';
        this._domNode.style.position = 'absolute';
    }
    getId() {
        return 'chatEdits.accessibleDiffView';
    }
    getDomNode() {
        return this._domNode;
    }
    getPosition() {
        return {
            preference: { top: 0, left: 0 },
            stackOrdinal: 1
        };
    }
}
class AccessibleDiffViewerModel {
    constructor(_documentDiffInfo, _editor) {
        this._documentDiffInfo = _documentDiffInfo;
        this._editor = _editor;
    }
    getOriginalModel() {
        return this._documentDiffInfo.get().originalModel;
    }
    getOriginalOptions() {
        return this._editor.getOptions();
    }
    originalReveal(range) {
        const changes = this._documentDiffInfo.get().changes;
        const idx = changes.findIndex(value => value.original.intersect(lineRange_js_1.LineRange.fromRange(range)));
        if (idx >= 0) {
            range = changes[idx].modified.toInclusiveRange() ?? range;
        }
        this.modifiedReveal(range);
    }
    getModifiedModel() {
        return this._editor.getModel();
    }
    getModifiedOptions() {
        return this._editor.getOptions();
    }
    modifiedReveal(range) {
        if (range) {
            this._editor.revealRange(range);
            this._editor.setSelection(range);
        }
        this._editor.focus();
    }
    modifiedSetSelection(range) {
        this._editor.setSelection(range);
    }
    modifiedFocus() {
        this._editor.focus();
    }
    getModifiedPosition() {
        return this._editor.getPosition() ?? undefined;
    }
}
