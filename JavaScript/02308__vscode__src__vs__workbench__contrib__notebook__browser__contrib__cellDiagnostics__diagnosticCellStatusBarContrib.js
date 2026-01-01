"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiagnosticCellStatusBarContrib = void 0;
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const nls_js_1 = require("../../../../../../nls.js");
const cellDiagnosticsActions_js_1 = require("./cellDiagnosticsActions.js");
const executionStatusBarItemController_js_1 = require("../cellStatusBar/executionStatusBarItemController.js");
const notebookEditorExtensions_js_1 = require("../../notebookEditorExtensions.js");
const codeCellViewModel_js_1 = require("../../viewModel/codeCellViewModel.js");
const notebookCommon_js_1 = require("../../../common/notebookCommon.js");
const constants_js_1 = require("../../../../chat/common/constants.js");
class DiagnosticCellStatusBarContrib extends lifecycle_js_1.Disposable {
    constructor(notebookEditor, instantiationService) {
        super();
        this._register(new executionStatusBarItemController_js_1.NotebookStatusBarController(notebookEditor, (vm, cell) => cell instanceof codeCellViewModel_js_1.CodeCellViewModel ?
            instantiationService.createInstance(DiagnosticCellStatusBarItem, vm, cell) :
            lifecycle_js_1.Disposable.None));
    }
}
exports.DiagnosticCellStatusBarContrib = DiagnosticCellStatusBarContrib;
DiagnosticCellStatusBarContrib.id = 'workbench.notebook.statusBar.diagtnostic';
(0, notebookEditorExtensions_js_1.registerNotebookContribution)(DiagnosticCellStatusBarContrib.id, DiagnosticCellStatusBarContrib);
class DiagnosticCellStatusBarItem extends lifecycle_js_1.Disposable {
    constructor(_notebookViewModel, cell, keybindingService, chatAgentService) {
        super();
        this._notebookViewModel = _notebookViewModel;
        this.cell = cell;
        this.keybindingService = keybindingService;
        this.chatAgentService = chatAgentService;
        this._currentItemIds = [];
        this._register((0, observable_js_1.autorun)((reader) => this.updateSparkleItem(reader.readObservable(cell.executionErrorDiagnostic))));
    }
    hasNotebookAgent() {
        const agents = this.chatAgentService.getAgents();
        return !!agents.find(agent => agent.locations.includes(constants_js_1.ChatAgentLocation.Notebook));
    }
    async updateSparkleItem(error) {
        let item;
        if (error?.location && this.hasNotebookAgent()) {
            const keybinding = this.keybindingService.lookupKeybinding(cellDiagnosticsActions_js_1.OPEN_CELL_FAILURE_ACTIONS_COMMAND_ID)?.getLabel();
            const tooltip = (0, nls_js_1.localize)('notebook.cell.status.diagnostic', "Quick Actions {0}", `(${keybinding})`);
            item = {
                text: `$(sparkle)`,
                tooltip,
                alignment: notebookCommon_js_1.CellStatusbarAlignment.Left,
                command: cellDiagnosticsActions_js_1.OPEN_CELL_FAILURE_ACTIONS_COMMAND_ID,
                priority: Number.MAX_SAFE_INTEGER - 1
            };
        }
        const items = item ? [item] : [];
        this._currentItemIds = this._notebookViewModel.deltaCellStatusBarItems(this._currentItemIds, [{ handle: this.cell.handle, items }]);
    }
    dispose() {
        super.dispose();
        this._notebookViewModel.deltaCellStatusBarItems(this._currentItemIds, [{ handle: this.cell.handle, items: [] }]);
    }
}
