"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotebookVisibleCellObserver = void 0;
const collections_js_1 = require("../../../../../../base/common/collections.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const types_js_1 = require("../../../../../../base/common/types.js");
const notebookRange_js_1 = require("../../../common/notebookRange.js");
class NotebookVisibleCellObserver extends lifecycle_js_1.Disposable {
    get visibleCells() {
        return this._visibleCells;
    }
    constructor(_notebookEditor) {
        super();
        this._notebookEditor = _notebookEditor;
        this._onDidChangeVisibleCells = this._register(new event_js_1.Emitter());
        this.onDidChangeVisibleCells = this._onDidChangeVisibleCells.event;
        this._viewModelDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this._visibleCells = [];
        this._register(this._notebookEditor.onDidChangeVisibleRanges(this._updateVisibleCells, this));
        this._register(this._notebookEditor.onDidChangeModel(this._onModelChange, this));
        this._updateVisibleCells();
    }
    _onModelChange() {
        this._viewModelDisposables.clear();
        if (this._notebookEditor.hasModel()) {
            this._viewModelDisposables.add(this._notebookEditor.onDidChangeViewCells(() => this.updateEverything()));
        }
        this.updateEverything();
    }
    updateEverything() {
        this._onDidChangeVisibleCells.fire({ added: [], removed: Array.from(this._visibleCells) });
        this._visibleCells = [];
        this._updateVisibleCells();
    }
    _updateVisibleCells() {
        if (!this._notebookEditor.hasModel()) {
            return;
        }
        const newVisibleCells = (0, notebookRange_js_1.cellRangesToIndexes)(this._notebookEditor.visibleRanges)
            .map(index => this._notebookEditor.cellAt(index))
            .filter(types_js_1.isDefined);
        const newVisibleHandles = new Set(newVisibleCells.map(cell => cell.handle));
        const oldVisibleHandles = new Set(this._visibleCells.map(cell => cell.handle));
        const diff = (0, collections_js_1.diffSets)(oldVisibleHandles, newVisibleHandles);
        const added = diff.added
            .map(handle => this._notebookEditor.getCellByHandle(handle))
            .filter(types_js_1.isDefined);
        const removed = diff.removed
            .map(handle => this._notebookEditor.getCellByHandle(handle))
            .filter(types_js_1.isDefined);
        this._visibleCells = newVisibleCells;
        this._onDidChangeVisibleCells.fire({
            added,
            removed
        });
    }
}
exports.NotebookVisibleCellObserver = NotebookVisibleCellObserver;
