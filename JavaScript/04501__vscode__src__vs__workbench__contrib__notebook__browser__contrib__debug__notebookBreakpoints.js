"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const map_js_1 = require("../../../../../../base/common/map.js");
const network_js_1 = require("../../../../../../base/common/network.js");
const resources_js_1 = require("../../../../../../base/common/resources.js");
const platform_js_1 = require("../../../../../../platform/registry/common/platform.js");
const contributions_js_1 = require("../../../../../common/contributions.js");
const notebookBrowser_js_1 = require("../../notebookBrowser.js");
const notebookCommon_js_1 = require("../../../common/notebookCommon.js");
const lifecycle_js_2 = require("../../../../../services/lifecycle/common/lifecycle.js");
const types_js_1 = require("../../../../../../base/common/types.js");
class NotebookBreakpoints extends lifecycle_js_1.Disposable {
    constructor(_debugService, _notebookService, _editorService) {
        super();
        this._debugService = _debugService;
        this._editorService = _editorService;
        const listeners = new map_js_1.ResourceMap();
        this._register(_notebookService.onWillAddNotebookDocument(model => {
            listeners.set(model.uri, model.onWillAddRemoveCells(e => {
                // When deleting a cell, remove its breakpoints
                const debugModel = this._debugService.getModel();
                if (!debugModel.getBreakpoints().length) {
                    return;
                }
                if (e.rawEvent.kind !== notebookCommon_js_1.NotebookCellsChangeType.ModelChange) {
                    return;
                }
                for (const change of e.rawEvent.changes) {
                    const [start, deleteCount] = change;
                    if (deleteCount > 0) {
                        const deleted = model.cells.slice(start, start + deleteCount);
                        for (const deletedCell of deleted) {
                            const cellBps = debugModel.getBreakpoints({ uri: deletedCell.uri });
                            cellBps.forEach(cellBp => this._debugService.removeBreakpoints(cellBp.getId()));
                        }
                    }
                }
            }));
        }));
        this._register(_notebookService.onWillRemoveNotebookDocument(model => {
            this.updateBreakpoints(model);
            listeners.get(model.uri)?.dispose();
            listeners.delete(model.uri);
        }));
        this._register(this._debugService.getModel().onDidChangeBreakpoints(e => {
            const newCellBp = e?.added?.find(bp => (0, types_js_1.hasKey)(bp, { uri: true }) && bp.uri.scheme === network_js_1.Schemas.vscodeNotebookCell);
            if (newCellBp) {
                const parsed = notebookCommon_js_1.CellUri.parse(newCellBp.uri);
                if (!parsed) {
                    return;
                }
                const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(this._editorService.activeEditorPane);
                if (!editor || !editor.hasModel() || editor.textModel.uri.toString() !== parsed.notebook.toString()) {
                    return;
                }
                const cell = editor.getCellByHandle(parsed.handle);
                if (!cell) {
                    return;
                }
                editor.focusElement(cell);
            }
        }));
    }
    updateBreakpoints(model) {
        const bps = this._debugService.getModel().getBreakpoints();
        if (!bps.length || !model.cells.length) {
            return;
        }
        const idxMap = new map_js_1.ResourceMap();
        model.cells.forEach((cell, i) => {
            idxMap.set(cell.uri, i);
        });
        bps.forEach(bp => {
            const idx = idxMap.get(bp.uri);
            if (typeof idx !== 'number') {
                return;
            }
            const notebook = notebookCommon_js_1.CellUri.parse(bp.uri)?.notebook;
            if (!notebook) {
                return;
            }
            const newUri = notebookCommon_js_1.CellUri.generate(notebook, idx);
            if ((0, resources_js_1.isEqual)(newUri, bp.uri)) {
                return;
            }
            this._debugService.removeBreakpoints(bp.getId());
            this._debugService.addBreakpoints(newUri, [
                {
                    column: bp.column,
                    condition: bp.condition,
                    enabled: bp.enabled,
                    hitCondition: bp.hitCondition,
                    logMessage: bp.logMessage,
                    lineNumber: bp.lineNumber
                }
            ]);
        });
    }
}
platform_js_1.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(NotebookBreakpoints, lifecycle_js_2.LifecyclePhase.Restored);
