"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.SelectionAnchorSet = void 0;
const aria_js_1 = require("../../../../base/browser/ui/aria/aria.js");
const htmlContent_js_1 = require("../../../../base/common/htmlContent.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
require("./anchorSelect.css");
const editorExtensions_js_1 = require("../../../browser/editorExtensions.js");
const selection_js_1 = require("../../../common/core/selection.js");
const editorContextKeys_js_1 = require("../../../common/editorContextKeys.js");
const model_js_1 = require("../../../common/model.js");
const nls_js_1 = require("../../../../nls.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
exports.SelectionAnchorSet = new contextkey_js_1.RawContextKey('selectionAnchorSet', false);
class SelectionAnchorController {
    static get(editor) {
        return editor.getContribution(SelectionAnchorController.ID);
    }
    constructor(editor, contextKeyService) {
        this.editor = editor;
        this.selectionAnchorSetContextKey = exports.SelectionAnchorSet.bindTo(contextKeyService);
        this.modelChangeListener = editor.onDidChangeModel(() => this.selectionAnchorSetContextKey.reset());
    }
    setSelectionAnchor() {
        if (this.editor.hasModel()) {
            const position = this.editor.getPosition();
            this.editor.changeDecorations((accessor) => {
                if (this.decorationId) {
                    accessor.removeDecoration(this.decorationId);
                }
                this.decorationId = accessor.addDecoration(selection_js_1.Selection.fromPositions(position, position), {
                    description: 'selection-anchor',
                    stickiness: model_js_1.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
                    hoverMessage: new htmlContent_js_1.MarkdownString().appendText((0, nls_js_1.localize)('selectionAnchor', "Selection Anchor")),
                    className: 'selection-anchor'
                });
            });
            this.selectionAnchorSetContextKey.set(!!this.decorationId);
            (0, aria_js_1.alert)((0, nls_js_1.localize)('anchorSet', "Anchor set at {0}:{1}", position.lineNumber, position.column));
        }
    }
    goToSelectionAnchor() {
        if (this.editor.hasModel() && this.decorationId) {
            const anchorPosition = this.editor.getModel().getDecorationRange(this.decorationId);
            if (anchorPosition) {
                this.editor.setPosition(anchorPosition.getStartPosition());
            }
        }
    }
    selectFromAnchorToCursor() {
        if (this.editor.hasModel() && this.decorationId) {
            const start = this.editor.getModel().getDecorationRange(this.decorationId);
            if (start) {
                const end = this.editor.getPosition();
                this.editor.setSelection(selection_js_1.Selection.fromPositions(start.getStartPosition(), end));
                this.cancelSelectionAnchor();
            }
        }
    }
    cancelSelectionAnchor() {
        if (this.decorationId) {
            const decorationId = this.decorationId;
            this.editor.changeDecorations((accessor) => {
                accessor.removeDecoration(decorationId);
                this.decorationId = undefined;
            });
            this.selectionAnchorSetContextKey.set(false);
        }
    }
    dispose() {
        this.cancelSelectionAnchor();
        this.modelChangeListener.dispose();
    }
}
SelectionAnchorController.ID = 'editor.contrib.selectionAnchorController';
class SetSelectionAnchor extends editorExtensions_js_1.EditorAction {
    constructor() {
        super({
            id: 'editor.action.setSelectionAnchor',
            label: (0, nls_js_1.localize2)('setSelectionAnchor', "Set Selection Anchor"),
            precondition: undefined,
            kbOpts: {
                kbExpr: editorContextKeys_js_1.EditorContextKeys.editorTextFocus,
                primary: (0, keyCodes_js_1.KeyChord)(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyK, keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyB),
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            }
        });
    }
    async run(_accessor, editor) {
        SelectionAnchorController.get(editor)?.setSelectionAnchor();
    }
}
class GoToSelectionAnchor extends editorExtensions_js_1.EditorAction {
    constructor() {
        super({
            id: 'editor.action.goToSelectionAnchor',
            label: (0, nls_js_1.localize2)('goToSelectionAnchor', "Go to Selection Anchor"),
            precondition: exports.SelectionAnchorSet,
        });
    }
    async run(_accessor, editor) {
        SelectionAnchorController.get(editor)?.goToSelectionAnchor();
    }
}
class SelectFromAnchorToCursor extends editorExtensions_js_1.EditorAction {
    constructor() {
        super({
            id: 'editor.action.selectFromAnchorToCursor',
            label: (0, nls_js_1.localize2)('selectFromAnchorToCursor', "Select from Anchor to Cursor"),
            precondition: exports.SelectionAnchorSet,
            kbOpts: {
                kbExpr: editorContextKeys_js_1.EditorContextKeys.editorTextFocus,
                primary: (0, keyCodes_js_1.KeyChord)(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyK, keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyK),
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            }
        });
    }
    async run(_accessor, editor) {
        SelectionAnchorController.get(editor)?.selectFromAnchorToCursor();
    }
}
class CancelSelectionAnchor extends editorExtensions_js_1.EditorAction {
    constructor() {
        super({
            id: 'editor.action.cancelSelectionAnchor',
            label: (0, nls_js_1.localize2)('cancelSelectionAnchor', "Cancel Selection Anchor"),
            precondition: exports.SelectionAnchorSet,
            kbOpts: {
                kbExpr: editorContextKeys_js_1.EditorContextKeys.editorTextFocus,
                primary: keyCodes_js_1.KeyCode.Escape,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            }
        });
    }
    async run(_accessor, editor) {
        SelectionAnchorController.get(editor)?.cancelSelectionAnchor();
    }
}
(0, editorExtensions_js_1.registerEditorContribution)(SelectionAnchorController.ID, SelectionAnchorController, editorExtensions_js_1.EditorContributionInstantiation.Lazy);
(0, editorExtensions_js_1.registerEditorAction)(SetSelectionAnchor);
(0, editorExtensions_js_1.registerEditorAction)(GoToSelectionAnchor);
(0, editorExtensions_js_1.registerEditorAction)(SelectFromAnchorToCursor);
(0, editorExtensions_js_1.registerEditorAction)(CancelSelectionAnchor);
