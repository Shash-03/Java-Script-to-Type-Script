"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.CellProgressBar = void 0;
const progressbar_js_1 = require("../../../../../../base/browser/ui/progressbar/progressbar.js");
const defaultStyles_js_1 = require("../../../../../../platform/theme/browser/defaultStyles.js");
const cellPart_js_1 = require("../cellPart.js");
const notebookCommon_js_1 = require("../../../common/notebookCommon.js");
class CellProgressBar extends cellPart_js_1.CellContentPart {
    constructor(editorContainer, collapsedInputContainer, _notebookExecutionStateService) {
        super();
        this._notebookExecutionStateService = _notebookExecutionStateService;
        this._progressBar = this._register(new progressbar_js_1.ProgressBar(editorContainer, defaultStyles_js_1.defaultProgressBarStyles));
        this._progressBar.hide();
        this._collapsedProgressBar = this._register(new progressbar_js_1.ProgressBar(collapsedInputContainer, defaultStyles_js_1.defaultProgressBarStyles));
        this._collapsedProgressBar.hide();
    }
    didRenderCell(element) {
        this._updateForExecutionState(element);
    }
    updateForExecutionState(element, e) {
        this._updateForExecutionState(element, e);
    }
    updateState(element, e) {
        if (e.metadataChanged || e.internalMetadataChanged) {
            this._updateForExecutionState(element);
        }
        if (e.inputCollapsedChanged) {
            const exeState = this._notebookExecutionStateService.getCellExecution(element.uri);
            if (element.isInputCollapsed) {
                this._progressBar.hide();
                if (exeState?.state === notebookCommon_js_1.NotebookCellExecutionState.Executing) {
                    this._updateForExecutionState(element);
                }
            }
            else {
                this._collapsedProgressBar.hide();
                if (exeState?.state === notebookCommon_js_1.NotebookCellExecutionState.Executing) {
                    this._updateForExecutionState(element);
                }
            }
        }
    }
    _updateForExecutionState(element, e) {
        const exeState = e?.changed ?? this._notebookExecutionStateService.getCellExecution(element.uri);
        const progressBar = element.isInputCollapsed ? this._collapsedProgressBar : this._progressBar;
        if (exeState?.state === notebookCommon_js_1.NotebookCellExecutionState.Executing && (!exeState.didPause || element.isInputCollapsed)) {
            showProgressBar(progressBar);
        }
        else {
            progressBar.hide();
        }
    }
}
exports.CellProgressBar = CellProgressBar;
function showProgressBar(progressBar) {
    progressBar.infinite().show(500);
}
