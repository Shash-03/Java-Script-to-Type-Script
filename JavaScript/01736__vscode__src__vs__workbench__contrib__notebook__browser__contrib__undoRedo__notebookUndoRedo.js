"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const contributions_js_1 = require("../../../../../common/contributions.js");
const notebookCommon_js_1 = require("../../../common/notebookCommon.js");
const notebookBrowser_js_1 = require("../../notebookBrowser.js");
const editorExtensions_js_1 = require("../../../../../../editor/browser/editorExtensions.js");
class NotebookUndoRedoContribution extends lifecycle_js_1.Disposable {
    constructor(_editorService) {
        super();
        this._editorService = _editorService;
        const PRIORITY = 105;
        this._register(editorExtensions_js_1.UndoCommand.addImplementation(PRIORITY, 'notebook-undo-redo', () => {
            const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(this._editorService.activeEditorPane);
            const viewModel = editor?.getViewModel();
            if (editor && editor.hasEditorFocus() && editor.hasModel() && viewModel) {
                return viewModel.undo().then(cellResources => {
                    if (cellResources?.length) {
                        for (let i = 0; i < editor.getLength(); i++) {
                            const cell = editor.cellAt(i);
                            if (cell.cellKind === notebookCommon_js_1.CellKind.Markup && cellResources.find(resource => resource.fragment === cell.model.uri.fragment)) {
                                cell.updateEditState(notebookBrowser_js_1.CellEditState.Editing, 'undo');
                            }
                        }
                        editor?.setOptions({ cellOptions: { resource: cellResources[0] }, preserveFocus: true });
                    }
                });
            }
            return false;
        }));
        this._register(editorExtensions_js_1.RedoCommand.addImplementation(PRIORITY, 'notebook-undo-redo', () => {
            const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(this._editorService.activeEditorPane);
            const viewModel = editor?.getViewModel();
            if (editor && editor.hasEditorFocus() && editor.hasModel() && viewModel) {
                return viewModel.redo().then(cellResources => {
                    if (cellResources?.length) {
                        for (let i = 0; i < editor.getLength(); i++) {
                            const cell = editor.cellAt(i);
                            if (cell.cellKind === notebookCommon_js_1.CellKind.Markup && cellResources.find(resource => resource.fragment === cell.model.uri.fragment)) {
                                cell.updateEditState(notebookBrowser_js_1.CellEditState.Editing, 'redo');
                            }
                        }
                        editor?.setOptions({ cellOptions: { resource: cellResources[0] }, preserveFocus: true });
                    }
                });
            }
            return false;
        }));
    }
}
NotebookUndoRedoContribution.ID = 'workbench.contrib.notebookUndoRedo';
(0, contributions_js_1.registerWorkbenchContribution2)(NotebookUndoRedoContribution.ID, NotebookUndoRedoContribution, contributions_js_1.WorkbenchPhase.BlockRestore);
