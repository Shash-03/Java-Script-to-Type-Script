"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoldingController = void 0;
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const notebookContextKeys_js_1 = require("../../common/notebookContextKeys.js");
const notebookBrowser_js_1 = require("../notebookBrowser.js");
const foldingModel_js_1 = require("../viewModel/foldingModel.js");
const notebookCommon_js_1 = require("../../common/notebookCommon.js");
const notebookEditorExtensions_js_1 = require("../notebookEditorExtensions.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const contextkeys_js_1 = require("../../../../../platform/contextkey/common/contextkeys.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
const coreActions_js_1 = require("./coreActions.js");
const nls_js_1 = require("../../../../../nls.js");
class FoldingController extends lifecycle_js_1.Disposable {
    constructor(_notebookEditor) {
        super();
        this._notebookEditor = _notebookEditor;
        this._foldingModel = null;
        this._localStore = this._register(new lifecycle_js_1.DisposableStore());
        this._register(this._notebookEditor.onMouseUp(e => { this.onMouseUp(e); }));
        this._register(this._notebookEditor.onDidChangeModel(() => {
            this._localStore.clear();
            if (!this._notebookEditor.hasModel()) {
                return;
            }
            this._localStore.add(this._notebookEditor.onDidChangeCellState(e => {
                if (e.source.editStateChanged && e.cell.cellKind === notebookCommon_js_1.CellKind.Markup) {
                    this._foldingModel?.recompute();
                }
            }));
            this._foldingModel = new foldingModel_js_1.FoldingModel();
            this._localStore.add(this._foldingModel);
            this._foldingModel.attachViewModel(this._notebookEditor.getViewModel());
            this._localStore.add(this._foldingModel.onDidFoldingRegionChanged(() => {
                this._updateEditorFoldingRanges();
            }));
        }));
    }
    saveViewState() {
        return this._foldingModel?.getMemento() || [];
    }
    restoreViewState(state) {
        this._foldingModel?.applyMemento(state || []);
        this._updateEditorFoldingRanges();
    }
    setFoldingStateDown(index, state, levels) {
        const doCollapse = state === notebookBrowser_js_1.CellFoldingState.Collapsed;
        const region = this._foldingModel.getRegionAtLine(index + 1);
        const regions = [];
        if (region) {
            if (region.isCollapsed !== doCollapse) {
                regions.push(region);
            }
            if (levels > 1) {
                const regionsInside = this._foldingModel.getRegionsInside(region, (r, level) => r.isCollapsed !== doCollapse && level < levels);
                regions.push(...regionsInside);
            }
        }
        regions.forEach(r => this._foldingModel.setCollapsed(r.regionIndex, state === notebookBrowser_js_1.CellFoldingState.Collapsed));
        this._updateEditorFoldingRanges();
    }
    setFoldingStateUp(index, state, levels) {
        if (!this._foldingModel) {
            return;
        }
        const regions = this._foldingModel.getAllRegionsAtLine(index + 1, (region, level) => region.isCollapsed !== (state === notebookBrowser_js_1.CellFoldingState.Collapsed) && level <= levels);
        regions.forEach(r => this._foldingModel.setCollapsed(r.regionIndex, state === notebookBrowser_js_1.CellFoldingState.Collapsed));
        this._updateEditorFoldingRanges();
    }
    _updateEditorFoldingRanges() {
        if (!this._foldingModel) {
            return;
        }
        if (!this._notebookEditor.hasModel()) {
            return;
        }
        const vm = this._notebookEditor.getViewModel();
        vm.updateFoldingRanges(this._foldingModel.regions);
        const hiddenRanges = vm.getHiddenRanges();
        this._notebookEditor.setHiddenAreas(hiddenRanges);
    }
    onMouseUp(e) {
        if (!e.event.target) {
            return;
        }
        if (!this._notebookEditor.hasModel()) {
            return;
        }
        const viewModel = this._notebookEditor.getViewModel();
        const target = e.event.target;
        if (target.classList.contains('codicon-notebook-collapsed') || target.classList.contains('codicon-notebook-expanded')) {
            const parent = target.parentElement;
            if (!parent.classList.contains('notebook-folding-indicator')) {
                return;
            }
            // folding icon
            const cellViewModel = e.target;
            const modelIndex = viewModel.getCellIndex(cellViewModel);
            const state = viewModel.getFoldingState(modelIndex);
            if (state === notebookBrowser_js_1.CellFoldingState.None) {
                return;
            }
            this.setFoldingStateUp(modelIndex, state === notebookBrowser_js_1.CellFoldingState.Collapsed ? notebookBrowser_js_1.CellFoldingState.Expanded : notebookBrowser_js_1.CellFoldingState.Collapsed, 1);
            this._notebookEditor.focusElement(cellViewModel);
        }
        return;
    }
    recompute() {
        this._foldingModel?.recompute();
    }
}
exports.FoldingController = FoldingController;
FoldingController.id = 'workbench.notebook.foldingController';
(0, notebookEditorExtensions_js_1.registerNotebookContribution)(FoldingController.id, FoldingController);
const NOTEBOOK_FOLD_COMMAND_LABEL = (0, nls_js_1.localize)('fold.cell', "Fold Cell");
const NOTEBOOK_UNFOLD_COMMAND_LABEL = (0, nls_js_1.localize2)('unfold.cell', "Unfold Cell");
const FOLDING_COMMAND_ARGS = {
    args: [{
            isOptional: true,
            name: 'index',
            description: 'The cell index',
            schema: {
                'type': 'object',
                'required': ['index', 'direction'],
                'properties': {
                    'index': {
                        'type': 'number'
                    },
                    'direction': {
                        'type': 'string',
                        'enum': ['up', 'down'],
                        'default': 'down'
                    },
                    'levels': {
                        'type': 'number',
                        'default': 1
                    },
                }
            }
        }]
};
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'notebook.fold',
            title: (0, nls_js_1.localize2)('fold.cell', "Fold Cell"),
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, contextkey_js_1.ContextKeyExpr.not(contextkeys_js_1.InputFocusedContextKey)),
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.BracketLeft,
                mac: {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.BracketLeft,
                    secondary: [keyCodes_js_1.KeyCode.LeftArrow],
                },
                secondary: [keyCodes_js_1.KeyCode.LeftArrow],
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
            },
            metadata: {
                description: NOTEBOOK_FOLD_COMMAND_LABEL,
                args: FOLDING_COMMAND_ARGS.args
            },
            precondition: notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR,
            f1: true
        });
    }
    async run(accessor, args) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editorService.activeEditorPane);
        if (!editor) {
            return;
        }
        if (!editor.hasModel()) {
            return;
        }
        const levels = args && args.levels || 1;
        const direction = args && args.direction === 'up' ? 'up' : 'down';
        let index = undefined;
        if (args) {
            index = args.index;
        }
        else {
            const activeCell = editor.getActiveCell();
            if (!activeCell) {
                return;
            }
            index = editor.getCellIndex(activeCell);
        }
        const controller = editor.getContribution(FoldingController.id);
        if (index !== undefined) {
            const targetCell = (index < 0 || index >= editor.getLength()) ? undefined : editor.cellAt(index);
            if (targetCell?.cellKind === notebookCommon_js_1.CellKind.Code && direction === 'down') {
                return;
            }
            if (direction === 'up') {
                controller.setFoldingStateUp(index, notebookBrowser_js_1.CellFoldingState.Collapsed, levels);
            }
            else {
                controller.setFoldingStateDown(index, notebookBrowser_js_1.CellFoldingState.Collapsed, levels);
            }
            const viewIndex = editor.getViewModel().getNearestVisibleCellIndexUpwards(index);
            editor.focusElement(editor.cellAt(viewIndex));
        }
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'notebook.unfold',
            title: NOTEBOOK_UNFOLD_COMMAND_LABEL,
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED, contextkey_js_1.ContextKeyExpr.not(contextkeys_js_1.InputFocusedContextKey)),
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.BracketRight,
                mac: {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.BracketRight,
                    secondary: [keyCodes_js_1.KeyCode.RightArrow],
                },
                secondary: [keyCodes_js_1.KeyCode.RightArrow],
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
            },
            metadata: {
                description: NOTEBOOK_UNFOLD_COMMAND_LABEL,
                args: FOLDING_COMMAND_ARGS.args
            },
            precondition: notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR,
            f1: true
        });
    }
    async run(accessor, args) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editorService.activeEditorPane);
        if (!editor) {
            return;
        }
        const levels = args && args.levels || 1;
        const direction = args && args.direction === 'up' ? 'up' : 'down';
        let index = undefined;
        if (args) {
            index = args.index;
        }
        else {
            const activeCell = editor.getActiveCell();
            if (!activeCell) {
                return;
            }
            index = editor.getCellIndex(activeCell);
        }
        const controller = editor.getContribution(FoldingController.id);
        if (index !== undefined) {
            if (direction === 'up') {
                controller.setFoldingStateUp(index, notebookBrowser_js_1.CellFoldingState.Expanded, levels);
            }
            else {
                controller.setFoldingStateDown(index, notebookBrowser_js_1.CellFoldingState.Expanded, levels);
            }
        }
    }
});
