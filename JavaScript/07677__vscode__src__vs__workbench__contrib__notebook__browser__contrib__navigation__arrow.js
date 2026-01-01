"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.CENTER_ACTIVE_CELL = void 0;
const async_js_1 = require("../../../../../../base/common/async.js");
const keyCodes_js_1 = require("../../../../../../base/common/keyCodes.js");
const editorExtensions_js_1 = require("../../../../../../editor/browser/editorExtensions.js");
const editorContextKeys_js_1 = require("../../../../../../editor/common/editorContextKeys.js");
const nls_js_1 = require("../../../../../../nls.js");
const accessibility_js_1 = require("../../../../../../platform/accessibility/common/accessibility.js");
const actions_js_1 = require("../../../../../../platform/actions/common/actions.js");
const configurationRegistry_js_1 = require("../../../../../../platform/configuration/common/configurationRegistry.js");
const contextkey_js_1 = require("../../../../../../platform/contextkey/common/contextkey.js");
const contextkeys_js_1 = require("../../../../../../platform/contextkey/common/contextkeys.js");
const keybindingsRegistry_js_1 = require("../../../../../../platform/keybinding/common/keybindingsRegistry.js");
const platform_js_1 = require("../../../../../../platform/registry/common/platform.js");
const inlineChatController_js_1 = require("../../../../inlineChat/browser/inlineChatController.js");
const coreActions_js_1 = require("../../controller/coreActions.js");
const notebookBrowser_js_1 = require("../../notebookBrowser.js");
const notebookCommon_js_1 = require("../../../common/notebookCommon.js");
const notebookContextKeys_js_1 = require("../../../common/notebookContextKeys.js");
const NOTEBOOK_FOCUS_TOP = 'notebook.focusTop';
const NOTEBOOK_FOCUS_BOTTOM = 'notebook.focusBottom';
const NOTEBOOK_FOCUS_PREVIOUS_EDITOR = 'notebook.focusPreviousEditor';
const NOTEBOOK_FOCUS_NEXT_EDITOR = 'notebook.focusNextEditor';
const FOCUS_IN_OUTPUT_COMMAND_ID = 'notebook.cell.focusInOutput';
const FOCUS_OUT_OUTPUT_COMMAND_ID = 'notebook.cell.focusOutOutput';
exports.CENTER_ACTIVE_CELL = 'notebook.centerActiveCell';
const NOTEBOOK_CURSOR_PAGEUP_COMMAND_ID = 'notebook.cell.cursorPageUp';
const NOTEBOOK_CURSOR_PAGEUP_SELECT_COMMAND_ID = 'notebook.cell.cursorPageUpSelect';
const NOTEBOOK_CURSOR_PAGEDOWN_COMMAND_ID = 'notebook.cell.cursorPageDown';
const NOTEBOOK_CURSOR_PAGEDOWN_SELECT_COMMAND_ID = 'notebook.cell.cursorPageDownSelect';
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'notebook.cell.nullAction',
            title: (0, nls_js_1.localize)('notebook.cell.webviewHandledEvents', "Keypresses that should be handled by the focused element in the cell output."),
            keybinding: [{
                    when: notebookContextKeys_js_1.NOTEBOOK_OUTPUT_INPUT_FOCUSED,
                    primary: keyCodes_js_1.KeyCode.DownArrow,
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
                }, {
                    when: notebookContextKeys_js_1.NOTEBOOK_OUTPUT_INPUT_FOCUSED,
                    primary: keyCodes_js_1.KeyCode.UpArrow,
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
                }],
            f1: false
        });
    }
    run() {
        // noop, these are handled by the output webview
        return;
    }
});
(0, actions_js_1.registerAction2)(class FocusNextCellAction extends coreActions_js_1.NotebookCellAction {
    constructor() {
        super({
            id: NOTEBOOK_FOCUS_NEXT_EDITOR,
            title: (0, nls_js_1.localize)('cursorMoveDown', 'Focus Next Cell Editor'),
            keybinding: [
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED.negate(), contextkey_js_1.ContextKeyExpr.equals('config.notebook.navigation.allowNavigateToSurroundingCells', true), contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.has(contextkeys_js_1.InputFocusedContextKey), editorContextKeys_js_1.EditorContextKeys.editorTextFocus, notebookCommon_js_1.NOTEBOOK_EDITOR_CURSOR_BOUNDARY.notEqualsTo('top'), notebookCommon_js_1.NOTEBOOK_EDITOR_CURSOR_BOUNDARY.notEqualsTo('none'), contextkey_js_1.ContextKeyExpr.or(notebookCommon_js_1.NOTEBOOK_EDITOR_CURSOR_LINE_BOUNDARY.isEqualTo('end'), notebookCommon_js_1.NOTEBOOK_EDITOR_CURSOR_LINE_BOUNDARY.isEqualTo('both'))), editorContextKeys_js_1.EditorContextKeys.isEmbeddedDiffEditor.negate()),
                    primary: keyCodes_js_1.KeyCode.DownArrow,
                    weight: coreActions_js_1.NOTEBOOK_EDITOR_WIDGET_ACTION_WEIGHT, // code cell keybinding, focus inside editor: lower weight to not override suggest widget
                },
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED.negate(), contextkey_js_1.ContextKeyExpr.equals('config.notebook.navigation.allowNavigateToSurroundingCells', true), contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_CELL_TYPE.isEqualTo('markup'), notebookContextKeys_js_1.NOTEBOOK_CELL_MARKDOWN_EDIT_MODE.isEqualTo(false), notebookContextKeys_js_1.NOTEBOOK_CURSOR_NAVIGATION_MODE), editorContextKeys_js_1.EditorContextKeys.isEmbeddedDiffEditor.negate()),
                    primary: keyCodes_js_1.KeyCode.DownArrow,
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib, // markdown keybinding, focus on list: higher weight to override list.focusDown
                },
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, notebookContextKeys_js_1.NOTEBOOK_OUTPUT_FOCUSED),
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow,
                    mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow, },
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
                },
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_CELL_EDITOR_FOCUSED, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED),
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.PageDown,
                    mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.PageUp, },
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
                },
            ]
        });
    }
    async runWithContext(accessor, context) {
        const editor = context.notebookEditor;
        const activeCell = context.cell;
        const idx = editor.getCellIndex(activeCell);
        if (typeof idx !== 'number') {
            return;
        }
        if (idx >= editor.getLength() - 1) {
            // last one
            return;
        }
        const focusEditorLine = activeCell.textBuffer.getLineCount();
        const targetCell = (context.cell ?? context.selectedCells?.[0]);
        const foundEditor = targetCell ? (0, coreActions_js_1.findTargetCellEditor)(context, targetCell) : undefined;
        if (foundEditor && foundEditor.hasTextFocus() && inlineChatController_js_1.InlineChatController.get(foundEditor)?.getWidgetPosition()?.lineNumber === focusEditorLine) {
            inlineChatController_js_1.InlineChatController.get(foundEditor)?.focus();
        }
        else {
            const newCell = editor.cellAt(idx + 1);
            const newFocusMode = newCell.cellKind === notebookCommon_js_1.CellKind.Markup && newCell.getEditState() === notebookBrowser_js_1.CellEditState.Preview ? 'container' : 'editor';
            await editor.focusNotebookCell(newCell, newFocusMode, { focusEditorLine: 1 });
        }
    }
});
(0, actions_js_1.registerAction2)(class FocusPreviousCellAction extends coreActions_js_1.NotebookCellAction {
    constructor() {
        super({
            id: NOTEBOOK_FOCUS_PREVIOUS_EDITOR,
            title: (0, nls_js_1.localize)('cursorMoveUp', 'Focus Previous Cell Editor'),
            keybinding: [
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED.negate(), contextkey_js_1.ContextKeyExpr.equals('config.notebook.navigation.allowNavigateToSurroundingCells', true), contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.has(contextkeys_js_1.InputFocusedContextKey), editorContextKeys_js_1.EditorContextKeys.editorTextFocus, notebookCommon_js_1.NOTEBOOK_EDITOR_CURSOR_BOUNDARY.notEqualsTo('bottom'), notebookCommon_js_1.NOTEBOOK_EDITOR_CURSOR_BOUNDARY.notEqualsTo('none'), contextkey_js_1.ContextKeyExpr.or(notebookCommon_js_1.NOTEBOOK_EDITOR_CURSOR_LINE_BOUNDARY.isEqualTo('start'), notebookCommon_js_1.NOTEBOOK_EDITOR_CURSOR_LINE_BOUNDARY.isEqualTo('both'))), editorContextKeys_js_1.EditorContextKeys.isEmbeddedDiffEditor.negate()),
                    primary: keyCodes_js_1.KeyCode.UpArrow,
                    weight: coreActions_js_1.NOTEBOOK_EDITOR_WIDGET_ACTION_WEIGHT, // code cell keybinding, focus inside editor: lower weight to not override suggest widget
                },
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED.negate(), contextkey_js_1.ContextKeyExpr.equals('config.notebook.navigation.allowNavigateToSurroundingCells', true), contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_CELL_TYPE.isEqualTo('markup'), notebookContextKeys_js_1.NOTEBOOK_CELL_MARKDOWN_EDIT_MODE.isEqualTo(false), notebookContextKeys_js_1.NOTEBOOK_CURSOR_NAVIGATION_MODE), editorContextKeys_js_1.EditorContextKeys.isEmbeddedDiffEditor.negate()),
                    primary: keyCodes_js_1.KeyCode.UpArrow,
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib, // markdown keybinding, focus on list: higher weight to override list.focusDown
                },
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_CELL_EDITOR_FOCUSED, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED),
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.PageUp,
                    mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.PageUp, },
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
                },
            ],
        });
    }
    async runWithContext(accessor, context) {
        const editor = context.notebookEditor;
        const activeCell = context.cell;
        const idx = editor.getCellIndex(activeCell);
        if (typeof idx !== 'number') {
            return;
        }
        if (idx < 1 || editor.getLength() === 0) {
            // we don't do loop
            return;
        }
        const newCell = editor.cellAt(idx - 1);
        const newFocusMode = newCell.cellKind === notebookCommon_js_1.CellKind.Markup && newCell.getEditState() === notebookBrowser_js_1.CellEditState.Preview ? 'container' : 'editor';
        const focusEditorLine = newCell.textBuffer.getLineCount();
        await editor.focusNotebookCell(newCell, newFocusMode, { focusEditorLine: focusEditorLine });
        const foundEditor = (0, coreActions_js_1.findTargetCellEditor)(context, newCell);
        if (foundEditor && inlineChatController_js_1.InlineChatController.get(foundEditor)?.getWidgetPosition()?.lineNumber === focusEditorLine) {
            inlineChatController_js_1.InlineChatController.get(foundEditor)?.focus();
        }
    }
});
(0, actions_js_1.registerAction2)(class extends coreActions_js_1.NotebookAction {
    constructor() {
        super({
            id: NOTEBOOK_FOCUS_TOP,
            title: (0, nls_js_1.localize)('focusFirstCell', 'Focus First Cell'),
            keybinding: [
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, contextkey_js_1.ContextKeyExpr.not(contextkeys_js_1.InputFocusedContextKey)),
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Home,
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
                },
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, contextkey_js_1.ContextKeyExpr.not(contextkeys_js_1.InputFocusedContextKey)),
                    mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.UpArrow },
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
                }
            ],
        });
    }
    async runWithContext(accessor, context) {
        const editor = context.notebookEditor;
        if (editor.getLength() === 0) {
            return;
        }
        const firstCell = editor.cellAt(0);
        await editor.focusNotebookCell(firstCell, 'container');
    }
});
(0, actions_js_1.registerAction2)(class extends coreActions_js_1.NotebookAction {
    constructor() {
        super({
            id: NOTEBOOK_FOCUS_BOTTOM,
            title: (0, nls_js_1.localize)('focusLastCell', 'Focus Last Cell'),
            keybinding: [
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, contextkey_js_1.ContextKeyExpr.not(contextkeys_js_1.InputFocusedContextKey)),
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.End,
                    mac: undefined,
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
                },
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, contextkey_js_1.ContextKeyExpr.not(contextkeys_js_1.InputFocusedContextKey)),
                    mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow },
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
                }
            ],
        });
    }
    async runWithContext(accessor, context) {
        const editor = context.notebookEditor;
        if (!editor.hasModel() || editor.getLength() === 0) {
            return;
        }
        const lastIdx = editor.getLength() - 1;
        const lastVisibleIdx = editor.getPreviousVisibleCellIndex(lastIdx);
        if (lastVisibleIdx) {
            const cell = editor.cellAt(lastVisibleIdx);
            await editor.focusNotebookCell(cell, 'container');
        }
    }
});
(0, actions_js_1.registerAction2)(class extends coreActions_js_1.NotebookCellAction {
    constructor() {
        super({
            id: FOCUS_IN_OUTPUT_COMMAND_ID,
            title: (0, nls_js_1.localize2)('focusOutput', 'Focus In Active Cell Output'),
            f1: true,
            keybinding: [{
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.IS_COMPOSITE_NOTEBOOK.negate(), contextkeys_js_1.IsWindowsContext, notebookContextKeys_js_1.NOTEBOOK_CELL_HAS_OUTPUTS),
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow,
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
                }, {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.DownArrow,
                    mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow, },
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
                }],
            precondition: notebookContextKeys_js_1.NOTEBOOK_OR_COMPOSITE_IS_ACTIVE_EDITOR
        });
    }
    async runWithContext(accessor, context) {
        const editor = context.notebookEditor;
        const activeCell = context.cell;
        return (0, async_js_1.timeout)(0).then(() => editor.focusNotebookCell(activeCell, 'output'));
    }
});
(0, actions_js_1.registerAction2)(class extends coreActions_js_1.NotebookCellAction {
    constructor() {
        super({
            id: FOCUS_OUT_OUTPUT_COMMAND_ID,
            title: (0, nls_js_1.localize)('focusOutputOut', 'Focus Out Active Cell Output'),
            keybinding: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.UpArrow,
                mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.UpArrow, },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
            },
            precondition: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, notebookContextKeys_js_1.NOTEBOOK_OUTPUT_FOCUSED),
        });
    }
    async runWithContext(accessor, context) {
        const editor = context.notebookEditor;
        const activeCell = context.cell;
        await editor.focusNotebookCell(activeCell, 'editor');
    }
});
(0, actions_js_1.registerAction2)(class CenterActiveCellAction extends coreActions_js_1.NotebookCellAction {
    constructor() {
        super({
            id: exports.CENTER_ACTIVE_CELL,
            title: (0, nls_js_1.localize)('notebookActions.centerActiveCell', "Center Active Cell"),
            keybinding: {
                when: notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyL,
                mac: {
                    primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyL,
                },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
            },
        });
    }
    async runWithContext(accessor, context) {
        return context.notebookEditor.revealInCenter(context.cell);
    }
});
(0, actions_js_1.registerAction2)(class extends coreActions_js_1.NotebookCellAction {
    constructor() {
        super({
            id: NOTEBOOK_CURSOR_PAGEUP_COMMAND_ID,
            title: (0, nls_js_1.localize)('cursorPageUp', "Cell Cursor Page Up"),
            keybinding: [
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, contextkey_js_1.ContextKeyExpr.has(contextkeys_js_1.InputFocusedContextKey), editorContextKeys_js_1.EditorContextKeys.editorTextFocus),
                    primary: keyCodes_js_1.KeyCode.PageUp,
                    weight: coreActions_js_1.NOTEBOOK_EDITOR_WIDGET_ACTION_WEIGHT
                }
            ]
        });
    }
    async runWithContext(accessor, context) {
        editorExtensions_js_1.EditorExtensionsRegistry.getEditorCommand('cursorPageUp').runCommand(accessor, { pageSize: getPageSize(context) });
    }
});
(0, actions_js_1.registerAction2)(class extends coreActions_js_1.NotebookCellAction {
    constructor() {
        super({
            id: NOTEBOOK_CURSOR_PAGEUP_SELECT_COMMAND_ID,
            title: (0, nls_js_1.localize)('cursorPageUpSelect', "Cell Cursor Page Up Select"),
            keybinding: [
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, contextkey_js_1.ContextKeyExpr.has(contextkeys_js_1.InputFocusedContextKey), editorContextKeys_js_1.EditorContextKeys.editorTextFocus, notebookContextKeys_js_1.NOTEBOOK_OUTPUT_FOCUSED.negate()),
                    primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.PageUp,
                    weight: coreActions_js_1.NOTEBOOK_EDITOR_WIDGET_ACTION_WEIGHT
                }
            ]
        });
    }
    async runWithContext(accessor, context) {
        editorExtensions_js_1.EditorExtensionsRegistry.getEditorCommand('cursorPageUpSelect').runCommand(accessor, { pageSize: getPageSize(context) });
    }
});
(0, actions_js_1.registerAction2)(class extends coreActions_js_1.NotebookCellAction {
    constructor() {
        super({
            id: NOTEBOOK_CURSOR_PAGEDOWN_COMMAND_ID,
            title: (0, nls_js_1.localize)('cursorPageDown', "Cell Cursor Page Down"),
            keybinding: [
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, contextkey_js_1.ContextKeyExpr.has(contextkeys_js_1.InputFocusedContextKey), editorContextKeys_js_1.EditorContextKeys.editorTextFocus),
                    primary: keyCodes_js_1.KeyCode.PageDown,
                    weight: coreActions_js_1.NOTEBOOK_EDITOR_WIDGET_ACTION_WEIGHT
                }
            ]
        });
    }
    async runWithContext(accessor, context) {
        editorExtensions_js_1.EditorExtensionsRegistry.getEditorCommand('cursorPageDown').runCommand(accessor, { pageSize: getPageSize(context) });
    }
});
(0, actions_js_1.registerAction2)(class extends coreActions_js_1.NotebookCellAction {
    constructor() {
        super({
            id: NOTEBOOK_CURSOR_PAGEDOWN_SELECT_COMMAND_ID,
            title: (0, nls_js_1.localize)('cursorPageDownSelect', "Cell Cursor Page Down Select"),
            keybinding: [
                {
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, contextkey_js_1.ContextKeyExpr.has(contextkeys_js_1.InputFocusedContextKey), editorContextKeys_js_1.EditorContextKeys.editorTextFocus, notebookContextKeys_js_1.NOTEBOOK_OUTPUT_FOCUSED.negate()),
                    primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.PageDown,
                    weight: coreActions_js_1.NOTEBOOK_EDITOR_WIDGET_ACTION_WEIGHT
                }
            ]
        });
    }
    async runWithContext(accessor, context) {
        editorExtensions_js_1.EditorExtensionsRegistry.getEditorCommand('cursorPageDownSelect').runCommand(accessor, { pageSize: getPageSize(context) });
    }
});
function getPageSize(context) {
    const editor = context.notebookEditor;
    const layoutInfo = editor.getViewModel().layoutInfo;
    const lineHeight = layoutInfo?.fontInfo.lineHeight || 17;
    return Math.max(1, Math.floor((layoutInfo?.height || 0) / lineHeight) - 2);
}
platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration).registerConfiguration({
    id: 'notebook',
    order: 100,
    type: 'object',
    'properties': {
        'notebook.navigation.allowNavigateToSurroundingCells': {
            type: 'boolean',
            default: true,
            markdownDescription: (0, nls_js_1.localize)('notebook.navigation.allowNavigateToSurroundingCells', "When enabled cursor can navigate to the next/previous cell when the current cursor in the cell editor is at the first/last line.")
        }
    }
});
