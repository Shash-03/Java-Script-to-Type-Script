"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.DropIntoEditorController = exports.dropWidgetVisibleCtx = exports.changeDropTypeCommandId = exports.dropAsPreferenceConfig = void 0;
const arrays_js_1 = require("../../../../base/common/arrays.js");
const async_js_1 = require("../../../../base/common/async.js");
const dataTransfer_js_1 = require("../../../../base/common/dataTransfer.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const hierarchicalKind_js_1 = require("../../../../base/common/hierarchicalKind.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../nls.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const dnd_js_1 = require("../../../../platform/dnd/browser/dnd.js");
const dataTransfer_js_2 = require("../../../browser/dataTransfer.js");
const editorOptions_js_1 = require("../../../common/config/editorOptions.js");
const range_js_1 = require("../../../common/core/range.js");
const treeViewsDnd_js_1 = require("../../../common/services/treeViewsDnd.js");
const editorState_js_1 = require("../../editorState/browser/editorState.js");
const inlineProgress_js_1 = require("../../inlineProgress/browser/inlineProgress.js");
const edit_js_1 = require("./edit.js");
const postEditWidget_js_1 = require("./postEditWidget.js");
exports.dropAsPreferenceConfig = 'editor.dropIntoEditor.preferences';
exports.changeDropTypeCommandId = 'editor.changeDropType';
exports.dropWidgetVisibleCtx = new contextkey_js_1.RawContextKey('dropWidgetVisible', false, (0, nls_js_1.localize)('dropWidgetVisible', "Whether the drop widget is showing"));
class DropIntoEditorController extends lifecycle_js_1.Disposable {
    static get(editor) {
        return editor.getContribution(DropIntoEditorController.ID);
    }
    static setConfigureDefaultAction(action) {
        this._configureDefaultAction = action;
    }
    constructor(editor, instantiationService, _configService, _languageFeaturesService, _treeViewsDragAndDropService) {
        super();
        this._configService = _configService;
        this._languageFeaturesService = _languageFeaturesService;
        this._treeViewsDragAndDropService = _treeViewsDragAndDropService;
        this.treeItemsTransfer = dnd_js_1.LocalSelectionTransfer.getInstance();
        this._dropProgressManager = this._register(instantiationService.createInstance(inlineProgress_js_1.InlineProgressManager, 'dropIntoEditor', editor));
        this._postDropWidgetManager = this._register(instantiationService.createInstance(postEditWidget_js_1.PostEditWidgetManager, 'dropIntoEditor', editor, exports.dropWidgetVisibleCtx, { id: exports.changeDropTypeCommandId, label: (0, nls_js_1.localize)('postDropWidgetTitle', "Show drop options...") }, () => DropIntoEditorController._configureDefaultAction ? [DropIntoEditorController._configureDefaultAction] : []));
        this._register(editor.onDropIntoEditor(e => this.onDropIntoEditor(editor, e.position, e.event)));
    }
    clearWidgets() {
        this._postDropWidgetManager.clear();
    }
    changeDropType() {
        this._postDropWidgetManager.tryShowSelector();
    }
    async onDropIntoEditor(editor, position, dragEvent) {
        if (!dragEvent.dataTransfer || !editor.hasModel()) {
            return;
        }
        DropIntoEditorController._currentDropOperation?.cancel();
        editor.focus();
        editor.setPosition(position);
        const p = (0, async_js_1.createCancelablePromise)(async (token) => {
            const disposables = new lifecycle_js_1.DisposableStore();
            const tokenSource = disposables.add(new editorState_js_1.EditorStateCancellationTokenSource(editor, editorState_js_1.CodeEditorStateFlag.Value, undefined, token));
            try {
                const ourDataTransfer = await this.extractDataTransferData(dragEvent);
                if (ourDataTransfer.size === 0 || tokenSource.token.isCancellationRequested) {
                    return;
                }
                const model = editor.getModel();
                if (!model) {
                    return;
                }
                const providers = this._languageFeaturesService.documentDropEditProvider
                    .ordered(model)
                    .filter(provider => {
                    if (!provider.dropMimeTypes) {
                        // Keep all providers that don't specify mime types
                        return true;
                    }
                    return provider.dropMimeTypes.some(mime => ourDataTransfer.matches(mime));
                });
                const editSession = disposables.add(await this.getDropEdits(providers, model, position, ourDataTransfer, tokenSource.token));
                if (tokenSource.token.isCancellationRequested) {
                    return;
                }
                if (editSession.edits.length) {
                    const activeEditIndex = this.getInitialActiveEditIndex(model, editSession.edits);
                    const canShowWidget = editor.getOption(editorOptions_js_1.EditorOption.dropIntoEditor).showDropSelector === 'afterDrop';
                    // Pass in the parent token here as it tracks cancelling the entire drop operation
                    await this._postDropWidgetManager.applyEditAndShowIfNeeded([range_js_1.Range.fromPositions(position)], { activeEditIndex, allEdits: editSession.edits }, canShowWidget, async (edit) => edit, token);
                }
            }
            finally {
                disposables.dispose();
                if (DropIntoEditorController._currentDropOperation === p) {
                    DropIntoEditorController._currentDropOperation = undefined;
                }
            }
        });
        this._dropProgressManager.showWhile(position, (0, nls_js_1.localize)('dropIntoEditorProgress', "Running drop handlers. Click to cancel"), p, { cancel: () => p.cancel() });
        DropIntoEditorController._currentDropOperation = p;
    }
    async getDropEdits(providers, model, position, dataTransfer, token) {
        const disposables = new lifecycle_js_1.DisposableStore();
        const results = await (0, async_js_1.raceCancellation)(Promise.all(providers.map(async (provider) => {
            try {
                const edits = await provider.provideDocumentDropEdits(model, position, dataTransfer, token);
                if (edits) {
                    disposables.add(edits);
                }
                return edits?.edits.map(edit => ({ ...edit, providerId: provider.id }));
            }
            catch (err) {
                if (!(0, errors_js_1.isCancellationError)(err)) {
                    console.error(err);
                }
                console.error(err);
            }
            return undefined;
        })), token);
        const edits = (0, arrays_js_1.coalesce)(results ?? []).flat();
        return {
            edits: (0, edit_js_1.sortEditsByYieldTo)(edits),
            dispose: () => disposables.dispose()
        };
    }
    getInitialActiveEditIndex(model, edits) {
        const preferredProviders = this._configService.getValue(exports.dropAsPreferenceConfig, { resource: model.uri });
        for (const config of Array.isArray(preferredProviders) ? preferredProviders : []) {
            const desiredKind = new hierarchicalKind_js_1.HierarchicalKind(config);
            const editIndex = edits.findIndex(edit => edit.kind && desiredKind.contains(edit.kind));
            if (editIndex >= 0) {
                return editIndex;
            }
        }
        return 0;
    }
    async extractDataTransferData(dragEvent) {
        if (!dragEvent.dataTransfer) {
            return new dataTransfer_js_1.VSDataTransfer();
        }
        const dataTransfer = (0, dataTransfer_js_2.toExternalVSDataTransfer)(dragEvent.dataTransfer);
        if (this.treeItemsTransfer.hasData(treeViewsDnd_js_1.DraggedTreeItemsIdentifier.prototype)) {
            const data = this.treeItemsTransfer.getData(treeViewsDnd_js_1.DraggedTreeItemsIdentifier.prototype);
            if (Array.isArray(data)) {
                for (const id of data) {
                    const treeDataTransfer = await this._treeViewsDragAndDropService.removeDragOperationTransfer(id.identifier);
                    if (treeDataTransfer) {
                        for (const [type, value] of treeDataTransfer) {
                            dataTransfer.replace(type, value);
                        }
                    }
                }
            }
        }
        return dataTransfer;
    }
}
exports.DropIntoEditorController = DropIntoEditorController;
DropIntoEditorController.ID = 'editor.contrib.dropIntoEditorController';
