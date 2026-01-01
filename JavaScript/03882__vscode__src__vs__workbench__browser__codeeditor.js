"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.FloatingEditorClickMenu = exports.FloatingEditorClickWidget = exports.RangeHighlightDecorations = void 0;
const event_js_1 = require("../../base/common/event.js");
const lifecycle_js_1 = require("../../base/common/lifecycle.js");
const resources_js_1 = require("../../base/common/resources.js");
const editorBrowser_js_1 = require("../../editor/browser/editorBrowser.js");
const embeddedCodeEditorWidget_js_1 = require("../../editor/browser/widget/codeEditor/embeddedCodeEditorWidget.js");
const editorOptions_js_1 = require("../../editor/common/config/editorOptions.js");
const cursorEvents_js_1 = require("../../editor/common/cursorEvents.js");
const model_js_1 = require("../../editor/common/model.js");
const textModel_js_1 = require("../../editor/common/model/textModel.js");
const floatingMenu_js_1 = require("../../platform/actions/browser/floatingMenu.js");
const actions_js_1 = require("../../platform/actions/common/actions.js");
class RangeHighlightDecorations extends lifecycle_js_1.Disposable {
    constructor(editorService) {
        super();
        this.editorService = editorService;
        this._onHighlightRemoved = this._register(new event_js_1.Emitter());
        this.onHighlightRemoved = this._onHighlightRemoved.event;
        this.rangeHighlightDecorationId = null;
        this.editor = null;
        this.editorDisposables = this._register(new lifecycle_js_1.DisposableStore());
    }
    removeHighlightRange() {
        if (this.editor && this.rangeHighlightDecorationId) {
            const decorationId = this.rangeHighlightDecorationId;
            this.editor.changeDecorations((accessor) => {
                accessor.removeDecoration(decorationId);
            });
            this._onHighlightRemoved.fire();
        }
        this.rangeHighlightDecorationId = null;
    }
    highlightRange(range, editor) {
        editor = editor ?? this.getEditor(range);
        if ((0, editorBrowser_js_1.isCodeEditor)(editor)) {
            this.doHighlightRange(editor, range);
        }
        else if ((0, editorBrowser_js_1.isCompositeEditor)(editor) && (0, editorBrowser_js_1.isCodeEditor)(editor.activeCodeEditor)) {
            this.doHighlightRange(editor.activeCodeEditor, range);
        }
    }
    doHighlightRange(editor, selectionRange) {
        this.removeHighlightRange();
        editor.changeDecorations((changeAccessor) => {
            this.rangeHighlightDecorationId = changeAccessor.addDecoration(selectionRange.range, this.createRangeHighlightDecoration(selectionRange.isWholeLine));
        });
        this.setEditor(editor);
    }
    getEditor(resourceRange) {
        const resource = this.editorService.activeEditor?.resource;
        if (resource && (0, resources_js_1.isEqual)(resource, resourceRange.resource) && (0, editorBrowser_js_1.isCodeEditor)(this.editorService.activeTextEditorControl)) {
            return this.editorService.activeTextEditorControl;
        }
        return undefined;
    }
    setEditor(editor) {
        if (this.editor !== editor) {
            this.editorDisposables.clear();
            this.editor = editor;
            this.editorDisposables.add(this.editor.onDidChangeCursorPosition((e) => {
                if (e.reason === cursorEvents_js_1.CursorChangeReason.NotSet
                    || e.reason === cursorEvents_js_1.CursorChangeReason.Explicit
                    || e.reason === cursorEvents_js_1.CursorChangeReason.Undo
                    || e.reason === cursorEvents_js_1.CursorChangeReason.Redo) {
                    this.removeHighlightRange();
                }
            }));
            this.editorDisposables.add(this.editor.onDidChangeModel(() => { this.removeHighlightRange(); }));
            this.editorDisposables.add(this.editor.onDidDispose(() => {
                this.removeHighlightRange();
                this.editor = null;
            }));
        }
    }
    createRangeHighlightDecoration(isWholeLine = true) {
        return (isWholeLine ? RangeHighlightDecorations._WHOLE_LINE_RANGE_HIGHLIGHT : RangeHighlightDecorations._RANGE_HIGHLIGHT);
    }
    dispose() {
        super.dispose();
        if (this.editor?.getModel()) {
            this.removeHighlightRange();
            this.editor = null;
        }
    }
}
exports.RangeHighlightDecorations = RangeHighlightDecorations;
RangeHighlightDecorations._WHOLE_LINE_RANGE_HIGHLIGHT = textModel_js_1.ModelDecorationOptions.register({
    description: 'codeeditor-range-highlight-whole',
    stickiness: model_js_1.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
    className: 'rangeHighlight',
    isWholeLine: true
});
RangeHighlightDecorations._RANGE_HIGHLIGHT = textModel_js_1.ModelDecorationOptions.register({
    description: 'codeeditor-range-highlight',
    stickiness: model_js_1.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
    className: 'rangeHighlight'
});
class FloatingEditorClickWidget extends floatingMenu_js_1.FloatingClickWidget {
    constructor(editor, label, keyBindingAction, keybindingService) {
        super(keyBindingAction && keybindingService.lookupKeybinding(keyBindingAction)
            ? `${label} (${keybindingService.lookupKeybinding(keyBindingAction).getLabel()})`
            : label);
        this.editor = editor;
    }
    getId() {
        return 'editor.overlayWidget.floatingClickWidget';
    }
    getPosition() {
        return {
            preference: editorBrowser_js_1.OverlayWidgetPositionPreference.BOTTOM_RIGHT_CORNER
        };
    }
    render() {
        super.render();
        this.editor.addOverlayWidget(this);
    }
    dispose() {
        this.editor.removeOverlayWidget(this);
        super.dispose();
    }
}
exports.FloatingEditorClickWidget = FloatingEditorClickWidget;
class FloatingEditorClickMenu extends floatingMenu_js_1.AbstractFloatingClickMenu {
    constructor(editor, instantiationService, menuService, contextKeyService) {
        super(actions_js_1.MenuId.EditorContent, menuService, contextKeyService);
        this.editor = editor;
        this.instantiationService = instantiationService;
        this.render();
    }
    createWidget(action) {
        return this.instantiationService.createInstance(FloatingEditorClickWidget, this.editor, action.label, action.id);
    }
    isVisible() {
        return !(this.editor instanceof embeddedCodeEditorWidget_js_1.EmbeddedCodeEditorWidget) && this.editor?.hasModel() && !this.editor.getOption(editorOptions_js_1.EditorOption.inDiffEditor);
    }
    getActionArg() {
        return this.editor.getModel()?.uri;
    }
}
exports.FloatingEditorClickMenu = FloatingEditorClickMenu;
FloatingEditorClickMenu.ID = 'editor.contrib.floatingClickMenu';
