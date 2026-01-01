"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotebookContribution = void 0;
const network_js_1 = require("../../../../base/common/network.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const marshalling_js_1 = require("../../../../base/common/marshalling.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const types_js_1 = require("../../../../base/common/types.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const jsonFormatter_js_1 = require("../../../../base/common/jsonFormatter.js");
const nls = __importStar(require("../../../../nls.js"));
const configurationRegistry_js_1 = require("../../../../platform/configuration/common/configurationRegistry.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const lifecycle_js_2 = require("../../../services/lifecycle/common/lifecycle.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const editor_js_1 = require("../../../browser/editor.js");
const contributions_js_1 = require("../../../common/contributions.js");
const editor_js_2 = require("../../../common/editor.js");
const notebookEditor_js_1 = require("./notebookEditor.js");
const notebookEditorInput_js_1 = require("../common/notebookEditorInput.js");
const notebookService_js_1 = require("../common/notebookService.js");
const notebookServiceImpl_js_1 = require("./services/notebookServiceImpl.js");
const notebookCommon_js_1 = require("../common/notebookCommon.js");
const notebookEditorModelResolverService_js_1 = require("../common/notebookEditorModelResolverService.js");
const notebookDiffEditorInput_js_1 = require("../common/notebookDiffEditorInput.js");
const notebookDiffEditor_js_1 = require("./diff/notebookDiffEditor.js");
const notebookWorkerService_js_1 = require("../common/services/notebookWorkerService.js");
const notebookWorkerServiceImpl_js_1 = require("./services/notebookWorkerServiceImpl.js");
const notebookCellStatusBarService_js_1 = require("../common/notebookCellStatusBarService.js");
const notebookCellStatusBarServiceImpl_js_1 = require("./services/notebookCellStatusBarServiceImpl.js");
const notebookEditorService_js_1 = require("./services/notebookEditorService.js");
const notebookEditorServiceImpl_js_1 = require("./services/notebookEditorServiceImpl.js");
const jsonContributionRegistry_js_1 = require("../../../../platform/jsonschemas/common/jsonContributionRegistry.js");
const event_js_1 = require("../../../../base/common/event.js");
const diffElementViewModel_js_1 = require("./diff/diffElementViewModel.js");
const notebookEditorModelResolverServiceImpl_js_1 = require("../common/notebookEditorModelResolverServiceImpl.js");
const notebookKernelService_js_1 = require("../common/notebookKernelService.js");
const notebookKernelServiceImpl_js_1 = require("./services/notebookKernelServiceImpl.js");
const notebookRendererMessagingServiceImpl_js_1 = require("./services/notebookRendererMessagingServiceImpl.js");
const notebookRendererMessagingService_js_1 = require("../common/notebookRendererMessagingService.js");
const notebookOutlineDataSourceFactory_js_1 = require("./viewModel/notebookOutlineDataSourceFactory.js");
// Editor Controller
require("./controller/coreActions.js");
require("./controller/insertCellActions.js");
require("./controller/executeActions.js");
require("./controller/sectionActions.js");
require("./controller/layoutActions.js");
require("./controller/editActions.js");
require("./controller/cellOutputActions.js");
require("./controller/apiActions.js");
require("./controller/foldingController.js");
require("./controller/chat/notebook.chat.contribution.js");
require("./controller/variablesActions.js");
// Editor Contribution
require("./contrib/editorHint/emptyCellEditorHint.js");
require("./contrib/clipboard/notebookClipboard.js");
require("./contrib/find/notebookFind.js");
require("./contrib/format/formatting.js");
require("./contrib/saveParticipants/saveParticipants.js");
require("./contrib/gettingStarted/notebookGettingStarted.js");
require("./contrib/layout/layoutActions.js");
require("./contrib/marker/markerProvider.js");
require("./contrib/navigation/arrow.js");
require("./contrib/outline/notebookOutline.js");
require("./contrib/profile/notebookProfile.js");
require("./contrib/cellStatusBar/statusBarProviders.js");
require("./contrib/cellStatusBar/contributedStatusBarItemController.js");
require("./contrib/cellStatusBar/executionStatusBarItemController.js");
require("./contrib/editorStatusBar/editorStatusBar.js");
require("./contrib/undoRedo/notebookUndoRedo.js");
require("./contrib/cellCommands/cellCommands.js");
require("./contrib/viewportWarmup/viewportWarmup.js");
require("./contrib/troubleshoot/layout.js");
require("./contrib/debug/notebookBreakpoints.js");
require("./contrib/debug/notebookCellPausing.js");
require("./contrib/debug/notebookDebugDecorations.js");
require("./contrib/execute/executionEditorProgress.js");
require("./contrib/kernelDetection/notebookKernelDetection.js");
require("./contrib/cellDiagnostics/cellDiagnostics.js");
require("./contrib/multicursor/notebookMulticursor.js");
require("./contrib/multicursor/notebookSelectionHighlight.js");
require("./contrib/notebookVariables/notebookInlineVariables.js");
// Diff Editor Contribution
require("./diff/notebookDiffActions.js");
// Services
const editorOptions_js_1 = require("../../../../editor/common/config/editorOptions.js");
const notebookExecutionStateServiceImpl_js_1 = require("./services/notebookExecutionStateServiceImpl.js");
const notebookExecutionServiceImpl_js_1 = require("./services/notebookExecutionServiceImpl.js");
const notebookExecutionService_js_1 = require("../common/notebookExecutionService.js");
const notebookKeymapService_js_1 = require("../common/notebookKeymapService.js");
const notebookKeymapServiceImpl_js_1 = require("./services/notebookKeymapServiceImpl.js");
const modesRegistry_js_1 = require("../../../../editor/common/languages/modesRegistry.js");
const notebookExecutionStateService_js_1 = require("../common/notebookExecutionStateService.js");
const commentReply_js_1 = require("../../comments/browser/commentReply.js");
const notebookKernelHistoryServiceImpl_js_1 = require("./services/notebookKernelHistoryServiceImpl.js");
const notebookLoggingService_js_1 = require("../common/notebookLoggingService.js");
const notebookLoggingServiceImpl_js_1 = require("./services/notebookLoggingServiceImpl.js");
const product_js_1 = __importDefault(require("../../../../platform/product/common/product.js"));
const notebookVariables_js_1 = require("./contrib/notebookVariables/notebookVariables.js");
const accessibleViewRegistry_js_1 = require("../../../../platform/accessibility/browser/accessibleViewRegistry.js");
const notebookAccessibilityHelp_js_1 = require("./notebookAccessibilityHelp.js");
const notebookAccessibleView_js_1 = require("./notebookAccessibleView.js");
const formatActionsMultiple_js_1 = require("../../format/browser/formatActionsMultiple.js");
const notebookMultiDiffEditor_js_1 = require("./diff/notebookMultiDiffEditor.js");
const notebookMultiDiffEditorInput_js_1 = require("./diff/notebookMultiDiffEditorInput.js");
const notebookCellTextModel_js_1 = require("../common/model/notebookCellTextModel.js");
const notebookOutlineEntryFactory_js_1 = require("./viewModel/notebookOutlineEntryFactory.js");
const notebookMetadataTextModel_js_1 = require("../common/model/notebookMetadataTextModel.js");
const notebookOutputEditor_js_1 = require("./outputEditor/notebookOutputEditor.js");
const notebookOutputEditorInput_js_1 = require("./outputEditor/notebookOutputEditorInput.js");
/*--------------------------------------------------------------------------------------------- */
platform_js_1.Registry.as(editor_js_2.EditorExtensions.EditorPane).registerEditorPane(editor_js_1.EditorPaneDescriptor.create(notebookEditor_js_1.NotebookEditor, notebookEditor_js_1.NotebookEditor.ID, 'Notebook Editor'), [
    new descriptors_js_1.SyncDescriptor(notebookEditorInput_js_1.NotebookEditorInput)
]);
platform_js_1.Registry.as(editor_js_2.EditorExtensions.EditorPane).registerEditorPane(editor_js_1.EditorPaneDescriptor.create(notebookDiffEditor_js_1.NotebookTextDiffEditor, notebookDiffEditor_js_1.NotebookTextDiffEditor.ID, 'Notebook Diff Editor'), [
    new descriptors_js_1.SyncDescriptor(notebookDiffEditorInput_js_1.NotebookDiffEditorInput)
]);
platform_js_1.Registry.as(editor_js_2.EditorExtensions.EditorPane).registerEditorPane(editor_js_1.EditorPaneDescriptor.create(notebookOutputEditor_js_1.NotebookOutputEditor, notebookOutputEditor_js_1.NotebookOutputEditor.ID, 'Notebook Output Editor'), [
    new descriptors_js_1.SyncDescriptor(notebookOutputEditorInput_js_1.NotebookOutputEditorInput)
]);
platform_js_1.Registry.as(editor_js_2.EditorExtensions.EditorPane).registerEditorPane(editor_js_1.EditorPaneDescriptor.create(notebookMultiDiffEditor_js_1.NotebookMultiTextDiffEditor, notebookMultiDiffEditor_js_1.NotebookMultiTextDiffEditor.ID, 'Notebook Diff Editor'), [
    new descriptors_js_1.SyncDescriptor(notebookMultiDiffEditorInput_js_1.NotebookMultiDiffEditorInput)
]);
class NotebookDiffEditorSerializer {
    constructor(_configurationService) {
        this._configurationService = _configurationService;
    }
    canSerialize() {
        return true;
    }
    serialize(input) {
        (0, types_js_1.assertType)(input instanceof notebookDiffEditorInput_js_1.NotebookDiffEditorInput);
        return JSON.stringify({
            resource: input.resource,
            originalResource: input.original.resource,
            name: input.getName(),
            originalName: input.original.getName(),
            textDiffName: input.getName(),
            viewType: input.viewType,
        });
    }
    deserialize(instantiationService, raw) {
        const data = (0, marshalling_js_1.parse)(raw);
        if (!data) {
            return undefined;
        }
        const { resource, originalResource, name, viewType } = data;
        if (!data || !uri_js_1.URI.isUri(resource) || !uri_js_1.URI.isUri(originalResource) || typeof name !== 'string' || typeof viewType !== 'string') {
            return undefined;
        }
        if (this._configurationService.getValue('notebook.experimental.enableNewDiffEditor')) {
            return notebookMultiDiffEditorInput_js_1.NotebookMultiDiffEditorInput.create(instantiationService, resource, name, undefined, originalResource, viewType);
        }
        else {
            return notebookDiffEditorInput_js_1.NotebookDiffEditorInput.create(instantiationService, resource, name, undefined, originalResource, viewType);
        }
    }
    static canResolveBackup(editorInput, backupResource) {
        return false;
    }
}
class NotebookEditorSerializer {
    canSerialize(input) {
        return input.typeId === notebookEditorInput_js_1.NotebookEditorInput.ID;
    }
    serialize(input) {
        (0, types_js_1.assertType)(input instanceof notebookEditorInput_js_1.NotebookEditorInput);
        const data = {
            resource: input.resource,
            preferredResource: input.preferredResource,
            viewType: input.viewType,
            options: input.options
        };
        return JSON.stringify(data);
    }
    deserialize(instantiationService, raw) {
        const data = (0, marshalling_js_1.parse)(raw);
        if (!data) {
            return undefined;
        }
        const { resource, preferredResource, viewType, options } = data;
        if (!data || !uri_js_1.URI.isUri(resource) || typeof viewType !== 'string') {
            return undefined;
        }
        const input = notebookEditorInput_js_1.NotebookEditorInput.getOrCreate(instantiationService, resource, preferredResource, viewType, options);
        return input;
    }
}
class NotebookOutputEditorSerializer {
    canSerialize(input) {
        return input.typeId === notebookOutputEditorInput_js_1.NotebookOutputEditorInput.ID;
    }
    serialize(input) {
        (0, types_js_1.assertType)(input instanceof notebookOutputEditorInput_js_1.NotebookOutputEditorInput);
        const data = input.getSerializedData(); // in case of cell movement etc get latest indices
        if (!data) {
            return undefined;
        }
        return JSON.stringify(data);
    }
    deserialize(instantiationService, raw) {
        const data = (0, marshalling_js_1.parse)(raw);
        if (!data) {
            return undefined;
        }
        const input = instantiationService.createInstance(notebookOutputEditorInput_js_1.NotebookOutputEditorInput, data.notebookUri, data.cellIndex, undefined, data.outputIndex);
        return input;
    }
}
platform_js_1.Registry.as(editor_js_2.EditorExtensions.EditorFactory).registerEditorSerializer(notebookEditorInput_js_1.NotebookEditorInput.ID, NotebookEditorSerializer);
platform_js_1.Registry.as(editor_js_2.EditorExtensions.EditorFactory).registerEditorSerializer(notebookDiffEditorInput_js_1.NotebookDiffEditorInput.ID, NotebookDiffEditorSerializer);
platform_js_1.Registry.as(editor_js_2.EditorExtensions.EditorFactory).registerEditorSerializer(notebookOutputEditorInput_js_1.NotebookOutputEditorInput.ID, NotebookOutputEditorSerializer);
class NotebookContribution extends lifecycle_js_1.Disposable {
    constructor(undoRedoService, configurationService, codeEditorService) {
        super();
        this.codeEditorService = codeEditorService;
        this.updateCellUndoRedoComparisonKey(configurationService, undoRedoService);
        // Watch for changes to undoRedoPerCell setting
        this._register(configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(notebookCommon_js_1.NotebookSetting.undoRedoPerCell)) {
                this.updateCellUndoRedoComparisonKey(configurationService, undoRedoService);
            }
        }));
        // register comment decoration
        this._register(this.codeEditorService.registerDecorationType('comment-controller', commentReply_js_1.COMMENTEDITOR_DECORATION_KEY, {}));
    }
    // Add or remove the cell undo redo comparison key based on the user setting
    updateCellUndoRedoComparisonKey(configurationService, undoRedoService) {
        const undoRedoPerCell = configurationService.getValue(notebookCommon_js_1.NotebookSetting.undoRedoPerCell);
        if (!undoRedoPerCell) {
            // Add comparison key to map cell => main document
            if (!this._uriComparisonKeyComputer) {
                this._uriComparisonKeyComputer = undoRedoService.registerUriComparisonKeyComputer(notebookCommon_js_1.CellUri.scheme, {
                    getComparisonKey: (uri) => {
                        if (undoRedoPerCell) {
                            return uri.toString();
                        }
                        return NotebookContribution._getCellUndoRedoComparisonKey(uri);
                    }
                });
            }
        }
        else {
            // Dispose comparison key
            this._uriComparisonKeyComputer?.dispose();
            this._uriComparisonKeyComputer = undefined;
        }
    }
    static _getCellUndoRedoComparisonKey(uri) {
        const data = notebookCommon_js_1.CellUri.parse(uri);
        if (!data) {
            return uri.toString();
        }
        return data.notebook.toString();
    }
    dispose() {
        super.dispose();
        this._uriComparisonKeyComputer?.dispose();
    }
}
exports.NotebookContribution = NotebookContribution;
NotebookContribution.ID = 'workbench.contrib.notebook';
class CellContentProvider {
    constructor(textModelService, _modelService, _languageService, _notebookModelResolverService) {
        this._modelService = _modelService;
        this._languageService = _languageService;
        this._notebookModelResolverService = _notebookModelResolverService;
        this._registration = textModelService.registerTextModelContentProvider(notebookCommon_js_1.CellUri.scheme, this);
    }
    dispose() {
        this._registration.dispose();
    }
    async provideTextContent(resource) {
        const existing = this._modelService.getModel(resource);
        if (existing) {
            return existing;
        }
        const data = notebookCommon_js_1.CellUri.parse(resource);
        // const data = parseCellUri(resource);
        if (!data) {
            return null;
        }
        const ref = await this._notebookModelResolverService.resolve(data.notebook);
        let result = null;
        if (!ref.object.isResolved()) {
            return null;
        }
        for (const cell of ref.object.notebook.cells) {
            if (cell.uri.toString() === resource.toString()) {
                const bufferFactory = {
                    create: (defaultEOL) => {
                        return { textBuffer: cell.textBuffer, disposable: lifecycle_js_1.Disposable.None };
                    },
                    getFirstLineText: (limit) => {
                        return cell.textBuffer.getLineContent(1).substring(0, limit);
                    }
                };
                const languageId = this._languageService.getLanguageIdByLanguageName(cell.language);
                const languageSelection = languageId ? this._languageService.createById(languageId) : (cell.cellKind === notebookCommon_js_1.CellKind.Markup ? this._languageService.createById('markdown') : this._languageService.createByFilepathOrFirstLine(resource, cell.textBuffer.getLineContent(1)));
                result = this._modelService.createModel(bufferFactory, languageSelection, resource);
                break;
            }
        }
        if (!result) {
            ref.dispose();
            return null;
        }
        const once = event_js_1.Event.any(result.onWillDispose, ref.object.notebook.onWillDispose)(() => {
            once.dispose();
            ref.dispose();
        });
        return result;
    }
}
CellContentProvider.ID = 'workbench.contrib.cellContentProvider';
class CellInfoContentProvider {
    constructor(textModelService, _modelService, _languageService, _labelService, _notebookModelResolverService) {
        this._modelService = _modelService;
        this._languageService = _languageService;
        this._labelService = _labelService;
        this._notebookModelResolverService = _notebookModelResolverService;
        this._disposables = [];
        this._disposables.push(textModelService.registerTextModelContentProvider(network_js_1.Schemas.vscodeNotebookCellMetadata, {
            provideTextContent: this.provideMetadataTextContent.bind(this)
        }));
        this._disposables.push(textModelService.registerTextModelContentProvider(network_js_1.Schemas.vscodeNotebookCellOutput, {
            provideTextContent: this.provideOutputTextContent.bind(this)
        }));
        this._disposables.push(this._labelService.registerFormatter({
            scheme: network_js_1.Schemas.vscodeNotebookCellMetadata,
            formatting: {
                label: '${path} (metadata)',
                separator: '/'
            }
        }));
        this._disposables.push(this._labelService.registerFormatter({
            scheme: network_js_1.Schemas.vscodeNotebookCellOutput,
            formatting: {
                label: '${path} (output)',
                separator: '/'
            }
        }));
    }
    dispose() {
        (0, lifecycle_js_1.dispose)(this._disposables);
    }
    async provideMetadataTextContent(resource) {
        const existing = this._modelService.getModel(resource);
        if (existing) {
            return existing;
        }
        const data = notebookCommon_js_1.CellUri.parseCellPropertyUri(resource, network_js_1.Schemas.vscodeNotebookCellMetadata);
        if (!data) {
            return null;
        }
        const ref = await this._notebookModelResolverService.resolve(data.notebook);
        let result = null;
        const mode = this._languageService.createById('json');
        const disposables = new lifecycle_js_1.DisposableStore();
        for (const cell of ref.object.notebook.cells) {
            if (cell.handle === data.handle) {
                const cellIndex = ref.object.notebook.cells.indexOf(cell);
                const metadataSource = (0, notebookCellTextModel_js_1.getFormattedMetadataJSON)(ref.object.notebook.transientOptions.transientCellMetadata, cell.metadata, cell.language, true);
                result = this._modelService.createModel(metadataSource, mode, resource);
                this._disposables.push(disposables.add(ref.object.notebook.onDidChangeContent(e => {
                    if (result && e.rawEvents.some(event => (event.kind === notebookCommon_js_1.NotebookCellsChangeType.ChangeCellMetadata || event.kind === notebookCommon_js_1.NotebookCellsChangeType.ChangeCellLanguage) && event.index === cellIndex)) {
                        const value = (0, notebookCellTextModel_js_1.getFormattedMetadataJSON)(ref.object.notebook.transientOptions.transientCellMetadata, cell.metadata, cell.language, true);
                        if (result.getValue() !== value) {
                            result.setValue(value);
                        }
                    }
                })));
                break;
            }
        }
        if (!result) {
            ref.dispose();
            return null;
        }
        const once = result.onWillDispose(() => {
            disposables.dispose();
            once.dispose();
            ref.dispose();
        });
        return result;
    }
    parseStreamOutput(op) {
        if (!op) {
            return;
        }
        const streamOutputData = (0, diffElementViewModel_js_1.getStreamOutputData)(op.outputs);
        if (streamOutputData) {
            return {
                content: streamOutputData,
                mode: this._languageService.createById(modesRegistry_js_1.PLAINTEXT_LANGUAGE_ID)
            };
        }
        return;
    }
    _getResult(data, cell) {
        let result = undefined;
        const mode = this._languageService.createById('json');
        const op = cell.outputs.find(op => op.outputId === data.outputId || op.alternativeOutputId === data.outputId);
        const streamOutputData = this.parseStreamOutput(op);
        if (streamOutputData) {
            result = streamOutputData;
            return result;
        }
        const obj = cell.outputs.map(output => ({
            metadata: output.metadata,
            outputItems: output.outputs.map(opit => ({
                mimeType: opit.mime,
                data: opit.data.toString()
            }))
        }));
        const outputSource = (0, jsonFormatter_js_1.toFormattedString)(obj, {});
        result = {
            content: outputSource,
            mode
        };
        return result;
    }
    async provideOutputsTextContent(resource) {
        const existing = this._modelService.getModel(resource);
        if (existing) {
            return existing;
        }
        const data = notebookCommon_js_1.CellUri.parseCellPropertyUri(resource, network_js_1.Schemas.vscodeNotebookCellOutput);
        if (!data) {
            return null;
        }
        const ref = await this._notebookModelResolverService.resolve(data.notebook);
        const cell = ref.object.notebook.cells.find(cell => cell.handle === data.handle);
        if (!cell) {
            ref.dispose();
            return null;
        }
        const mode = this._languageService.createById('json');
        const model = this._modelService.createModel((0, diffElementViewModel_js_1.getFormattedOutputJSON)(cell.outputs || []), mode, resource, true);
        const cellModelListener = event_js_1.Event.any(cell.onDidChangeOutputs ?? event_js_1.Event.None, cell.onDidChangeOutputItems ?? event_js_1.Event.None)(() => {
            model.setValue((0, diffElementViewModel_js_1.getFormattedOutputJSON)(cell.outputs || []));
        });
        const once = model.onWillDispose(() => {
            once.dispose();
            cellModelListener.dispose();
            ref.dispose();
        });
        return model;
    }
    async provideOutputTextContent(resource) {
        const existing = this._modelService.getModel(resource);
        if (existing) {
            return existing;
        }
        const data = notebookCommon_js_1.CellUri.parseCellOutputUri(resource);
        if (!data) {
            return this.provideOutputsTextContent(resource);
        }
        const ref = await this._notebookModelResolverService.resolve(data.notebook);
        const cell = ref.object.notebook.cells.find(cell => !!cell.outputs.find(op => op.outputId === data.outputId || op.alternativeOutputId === data.outputId));
        if (!cell) {
            ref.dispose();
            return null;
        }
        const result = this._getResult(data, cell);
        if (!result) {
            ref.dispose();
            return null;
        }
        const model = this._modelService.createModel(result.content, result.mode, resource);
        const cellModelListener = event_js_1.Event.any(cell.onDidChangeOutputs ?? event_js_1.Event.None, cell.onDidChangeOutputItems ?? event_js_1.Event.None)(() => {
            const newResult = this._getResult(data, cell);
            if (!newResult) {
                return;
            }
            model.setValue(newResult.content);
            model.setLanguage(newResult.mode.languageId);
        });
        const once = model.onWillDispose(() => {
            once.dispose();
            cellModelListener.dispose();
            ref.dispose();
        });
        return model;
    }
}
CellInfoContentProvider.ID = 'workbench.contrib.cellInfoContentProvider';
class NotebookMetadataContentProvider {
    constructor(textModelService, _modelService, _languageService, _labelService, _notebookModelResolverService) {
        this._modelService = _modelService;
        this._languageService = _languageService;
        this._labelService = _labelService;
        this._notebookModelResolverService = _notebookModelResolverService;
        this._disposables = [];
        this._disposables.push(textModelService.registerTextModelContentProvider(network_js_1.Schemas.vscodeNotebookMetadata, {
            provideTextContent: this.provideMetadataTextContent.bind(this)
        }));
        this._disposables.push(this._labelService.registerFormatter({
            scheme: network_js_1.Schemas.vscodeNotebookMetadata,
            formatting: {
                label: '${path} (metadata)',
                separator: '/'
            }
        }));
    }
    dispose() {
        (0, lifecycle_js_1.dispose)(this._disposables);
    }
    async provideMetadataTextContent(resource) {
        const existing = this._modelService.getModel(resource);
        if (existing) {
            return existing;
        }
        const data = notebookCommon_js_1.NotebookMetadataUri.parse(resource);
        if (!data) {
            return null;
        }
        const ref = await this._notebookModelResolverService.resolve(data);
        let result = null;
        const mode = this._languageService.createById('json');
        const disposables = new lifecycle_js_1.DisposableStore();
        const metadataSource = (0, notebookMetadataTextModel_js_1.getFormattedNotebookMetadataJSON)(ref.object.notebook.transientOptions.transientDocumentMetadata, ref.object.notebook.metadata);
        result = this._modelService.createModel(metadataSource, mode, resource);
        if (!result) {
            ref.dispose();
            return null;
        }
        this._disposables.push(disposables.add(ref.object.notebook.onDidChangeContent(e => {
            if (result && e.rawEvents.some(event => (event.kind === notebookCommon_js_1.NotebookCellsChangeType.ChangeCellContent || event.kind === notebookCommon_js_1.NotebookCellsChangeType.ChangeDocumentMetadata || event.kind === notebookCommon_js_1.NotebookCellsChangeType.ModelChange))) {
                const value = (0, notebookMetadataTextModel_js_1.getFormattedNotebookMetadataJSON)(ref.object.notebook.transientOptions.transientDocumentMetadata, ref.object.notebook.metadata);
                if (result.getValue() !== value) {
                    result.setValue(value);
                }
            }
        })));
        const once = result.onWillDispose(() => {
            disposables.dispose();
            once.dispose();
            ref.dispose();
        });
        return result;
    }
}
NotebookMetadataContentProvider.ID = 'workbench.contrib.notebookMetadataContentProvider';
class RegisterSchemasContribution extends lifecycle_js_1.Disposable {
    constructor() {
        super();
        this.registerMetadataSchemas();
    }
    registerMetadataSchemas() {
        const jsonRegistry = platform_js_1.Registry.as(jsonContributionRegistry_js_1.Extensions.JSONContribution);
        const metadataSchema = {
            properties: {
                ['language']: {
                    type: 'string',
                    description: 'The language for the cell'
                }
            },
            // patternProperties: allSettings.patternProperties,
            additionalProperties: true,
            allowTrailingCommas: true,
            allowComments: true
        };
        jsonRegistry.registerSchema('vscode://schemas/notebook/cellmetadata', metadataSchema);
    }
}
RegisterSchemasContribution.ID = 'workbench.contrib.registerCellSchemas';
class NotebookEditorManager {
    constructor(_editorService, _notebookEditorModelService, editorGroups) {
        this._editorService = _editorService;
        this._notebookEditorModelService = _notebookEditorModelService;
        this._disposables = new lifecycle_js_1.DisposableStore();
        this._disposables.add(event_js_1.Event.debounce(this._notebookEditorModelService.onDidChangeDirty, (last, current) => !last ? [current] : [...last, current], 100)(this._openMissingDirtyNotebookEditors, this));
        // CLOSE editors when we are about to open conflicting notebooks
        this._disposables.add(_notebookEditorModelService.onWillFailWithConflict(e => {
            for (const group of editorGroups.groups) {
                const conflictInputs = group.editors.filter(input => input instanceof notebookEditorInput_js_1.NotebookEditorInput && input.viewType !== e.viewType && (0, resources_js_1.isEqual)(input.resource, e.resource));
                const p = group.closeEditors(conflictInputs);
                e.waitUntil(p);
            }
        }));
    }
    dispose() {
        this._disposables.dispose();
    }
    _openMissingDirtyNotebookEditors(models) {
        const result = [];
        for (const model of models) {
            if (model.isDirty() && !this._editorService.isOpened({ resource: model.resource, typeId: notebookEditorInput_js_1.NotebookEditorInput.ID, editorId: model.viewType }) && (0, resources_js_1.extname)(model.resource) !== '.interactive') {
                result.push({
                    resource: model.resource,
                    options: { inactive: true, preserveFocus: true, pinned: true, override: model.viewType }
                });
            }
        }
        if (result.length > 0) {
            this._editorService.openEditors(result);
        }
    }
}
NotebookEditorManager.ID = 'workbench.contrib.notebookEditorManager';
class SimpleNotebookWorkingCopyEditorHandler extends lifecycle_js_1.Disposable {
    constructor(_instantiationService, _workingCopyEditorService, _extensionService, _notebookService) {
        super();
        this._instantiationService = _instantiationService;
        this._workingCopyEditorService = _workingCopyEditorService;
        this._extensionService = _extensionService;
        this._notebookService = _notebookService;
        this._installHandler();
    }
    async handles(workingCopy) {
        const viewType = this.handlesSync(workingCopy);
        if (!viewType) {
            return false;
        }
        return this._notebookService.canResolve(viewType);
    }
    handlesSync(workingCopy) {
        const viewType = this._getViewType(workingCopy);
        if (!viewType || viewType === 'interactive') {
            return undefined;
        }
        return viewType;
    }
    isOpen(workingCopy, editor) {
        if (!this.handlesSync(workingCopy)) {
            return false;
        }
        return editor instanceof notebookEditorInput_js_1.NotebookEditorInput && editor.viewType === this._getViewType(workingCopy) && (0, resources_js_1.isEqual)(workingCopy.resource, editor.resource);
    }
    createEditor(workingCopy) {
        return notebookEditorInput_js_1.NotebookEditorInput.getOrCreate(this._instantiationService, workingCopy.resource, undefined, this._getViewType(workingCopy));
    }
    async _installHandler() {
        await this._extensionService.whenInstalledExtensionsRegistered();
        this._register(this._workingCopyEditorService.registerHandler(this));
    }
    _getViewType(workingCopy) {
        const notebookType = notebookCommon_js_1.NotebookWorkingCopyTypeIdentifier.parse(workingCopy.typeId);
        if (notebookType && notebookType.viewType === notebookType.notebookType) {
            return notebookType?.viewType;
        }
        return undefined;
    }
}
SimpleNotebookWorkingCopyEditorHandler.ID = 'workbench.contrib.simpleNotebookWorkingCopyEditorHandler';
class NotebookLanguageSelectorScoreRefine {
    constructor(_notebookService, languageFeaturesService) {
        this._notebookService = _notebookService;
        languageFeaturesService.setNotebookTypeResolver(this._getNotebookInfo.bind(this));
    }
    _getNotebookInfo(uri) {
        const cellUri = notebookCommon_js_1.CellUri.parse(uri);
        if (!cellUri) {
            return undefined;
        }
        const notebook = this._notebookService.getNotebookTextModel(cellUri.notebook);
        if (!notebook) {
            return undefined;
        }
        return {
            uri: notebook.uri,
            type: notebook.viewType
        };
    }
}
NotebookLanguageSelectorScoreRefine.ID = 'workbench.contrib.notebookLanguageSelectorScoreRefine';
const workbenchContributionsRegistry = platform_js_1.Registry.as(contributions_js_1.Extensions.Workbench);
(0, contributions_js_1.registerWorkbenchContribution2)(NotebookContribution.ID, NotebookContribution, contributions_js_1.WorkbenchPhase.BlockStartup);
(0, contributions_js_1.registerWorkbenchContribution2)(CellContentProvider.ID, CellContentProvider, contributions_js_1.WorkbenchPhase.BlockStartup);
(0, contributions_js_1.registerWorkbenchContribution2)(CellInfoContentProvider.ID, CellInfoContentProvider, contributions_js_1.WorkbenchPhase.BlockStartup);
(0, contributions_js_1.registerWorkbenchContribution2)(NotebookMetadataContentProvider.ID, NotebookMetadataContentProvider, contributions_js_1.WorkbenchPhase.BlockStartup);
(0, contributions_js_1.registerWorkbenchContribution2)(RegisterSchemasContribution.ID, RegisterSchemasContribution, contributions_js_1.WorkbenchPhase.BlockStartup);
(0, contributions_js_1.registerWorkbenchContribution2)(NotebookEditorManager.ID, NotebookEditorManager, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(NotebookLanguageSelectorScoreRefine.ID, NotebookLanguageSelectorScoreRefine, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(SimpleNotebookWorkingCopyEditorHandler.ID, SimpleNotebookWorkingCopyEditorHandler, contributions_js_1.WorkbenchPhase.BlockRestore);
workbenchContributionsRegistry.registerWorkbenchContribution(notebookVariables_js_1.NotebookVariables, lifecycle_js_2.LifecyclePhase.Eventually);
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new notebookAccessibleView_js_1.NotebookAccessibleView());
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new notebookAccessibilityHelp_js_1.NotebookAccessibilityHelp());
(0, extensions_js_1.registerSingleton)(notebookService_js_1.INotebookService, notebookServiceImpl_js_1.NotebookService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookWorkerService_js_1.INotebookEditorWorkerService, notebookWorkerServiceImpl_js_1.NotebookEditorWorkerServiceImpl, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookEditorModelResolverService_js_1.INotebookEditorModelResolverService, notebookEditorModelResolverServiceImpl_js_1.NotebookModelResolverServiceImpl, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookCellStatusBarService_js_1.INotebookCellStatusBarService, notebookCellStatusBarServiceImpl_js_1.NotebookCellStatusBarService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookEditorService_js_1.INotebookEditorService, notebookEditorServiceImpl_js_1.NotebookEditorWidgetService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookKernelService_js_1.INotebookKernelService, notebookKernelServiceImpl_js_1.NotebookKernelService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookKernelService_js_1.INotebookKernelHistoryService, notebookKernelHistoryServiceImpl_js_1.NotebookKernelHistoryService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookExecutionService_js_1.INotebookExecutionService, notebookExecutionServiceImpl_js_1.NotebookExecutionService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookExecutionStateService_js_1.INotebookExecutionStateService, notebookExecutionStateServiceImpl_js_1.NotebookExecutionStateService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookRendererMessagingService_js_1.INotebookRendererMessagingService, notebookRendererMessagingServiceImpl_js_1.NotebookRendererMessagingService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookKeymapService_js_1.INotebookKeymapService, notebookKeymapServiceImpl_js_1.NotebookKeymapService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookLoggingService_js_1.INotebookLoggingService, notebookLoggingServiceImpl_js_1.NotebookLoggingService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookOutlineDataSourceFactory_js_1.INotebookCellOutlineDataSourceFactory, notebookOutlineDataSourceFactory_js_1.NotebookCellOutlineDataSourceFactory, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(notebookOutlineEntryFactory_js_1.INotebookOutlineEntryFactory, notebookOutlineEntryFactory_js_1.NotebookOutlineEntryFactory, extensions_js_1.InstantiationType.Delayed);
const schemas = {};
function isConfigurationPropertySchema(x) {
    return (typeof x.type !== 'undefined' || typeof x.anyOf !== 'undefined');
}
for (const editorOption of editorOptions_js_1.editorOptionsRegistry) {
    const schema = editorOption.schema;
    if (schema) {
        if (isConfigurationPropertySchema(schema)) {
            schemas[`editor.${editorOption.name}`] = schema;
        }
        else {
            for (const key in schema) {
                if (Object.hasOwnProperty.call(schema, key)) {
                    schemas[key] = schema[key];
                }
            }
        }
    }
}
const editorOptionsCustomizationSchema = {
    description: nls.localize('notebook.editorOptions.experimentalCustomization', 'Settings for code editors used in notebooks. This can be used to customize most editor.* settings.'),
    default: {},
    allOf: [
        {
            properties: schemas,
        }
        // , {
        // 	patternProperties: {
        // 		'^\\[.*\\]$': {
        // 			type: 'object',
        // 			default: {},
        // 			properties: schemas
        // 		}
        // 	}
        // }
    ],
    tags: ['notebookLayout']
};
const configurationRegistry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
configurationRegistry.registerConfiguration({
    id: 'notebook',
    order: 100,
    title: nls.localize('notebookConfigurationTitle', "Notebook"),
    type: 'object',
    properties: {
        [notebookCommon_js_1.NotebookSetting.displayOrder]: {
            description: nls.localize('notebook.displayOrder.description', "Priority list for output mime types"),
            type: 'array',
            items: {
                type: 'string'
            },
            default: []
        },
        [notebookCommon_js_1.NotebookSetting.cellToolbarLocation]: {
            description: nls.localize('notebook.cellToolbarLocation.description', "Where the cell toolbar should be shown, or whether it should be hidden."),
            type: 'object',
            additionalProperties: {
                markdownDescription: nls.localize('notebook.cellToolbarLocation.viewType', "Configure the cell toolbar position for for specific file types"),
                type: 'string',
                enum: ['left', 'right', 'hidden']
            },
            default: {
                'default': 'right'
            },
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.showCellStatusBar]: {
            description: nls.localize('notebook.showCellStatusbar.description', "Whether the cell status bar should be shown."),
            type: 'string',
            enum: ['hidden', 'visible', 'visibleAfterExecute'],
            enumDescriptions: [
                nls.localize('notebook.showCellStatusbar.hidden.description', "The cell status bar is always hidden."),
                nls.localize('notebook.showCellStatusbar.visible.description', "The cell status bar is always visible."),
                nls.localize('notebook.showCellStatusbar.visibleAfterExecute.description', "The cell status bar is hidden until the cell has executed. Then it becomes visible to show the execution status.")
            ],
            default: 'visible',
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.cellExecutionTimeVerbosity]: {
            description: nls.localize('notebook.cellExecutionTimeVerbosity.description', "Controls the verbosity of the cell execution time in the cell status bar."),
            type: 'string',
            enum: ['default', 'verbose'],
            enumDescriptions: [
                nls.localize('notebook.cellExecutionTimeVerbosity.default.description', "The cell execution duration is visible, with advanced information in the hover tooltip."),
                nls.localize('notebook.cellExecutionTimeVerbosity.verbose.description', "The cell last execution timestamp and duration are visible, with advanced information in the hover tooltip.")
            ],
            default: 'default',
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.textDiffEditorPreview]: {
            description: nls.localize('notebook.diff.enablePreview.description', "Whether to use the enhanced text diff editor for notebook."),
            type: 'boolean',
            default: true,
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.diffOverviewRuler]: {
            description: nls.localize('notebook.diff.enableOverviewRuler.description', "Whether to render the overview ruler in the diff editor for notebook."),
            type: 'boolean',
            default: false,
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.cellToolbarVisibility]: {
            markdownDescription: nls.localize('notebook.cellToolbarVisibility.description', "Whether the cell toolbar should appear on hover or click."),
            type: 'string',
            enum: ['hover', 'click'],
            default: 'click',
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.undoRedoPerCell]: {
            description: nls.localize('notebook.undoRedoPerCell.description', "Whether to use separate undo/redo stack for each cell."),
            type: 'boolean',
            default: true,
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.compactView]: {
            description: nls.localize('notebook.compactView.description', "Control whether the notebook editor should be rendered in a compact form. For example, when turned on, it will decrease the left margin width."),
            type: 'boolean',
            default: true,
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.focusIndicator]: {
            description: nls.localize('notebook.focusIndicator.description', "Controls where the focus indicator is rendered, either along the cell borders or on the left gutter."),
            type: 'string',
            enum: ['border', 'gutter'],
            default: 'gutter',
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.insertToolbarLocation]: {
            description: nls.localize('notebook.insertToolbarPosition.description', "Control where the insert cell actions should appear."),
            type: 'string',
            enum: ['betweenCells', 'notebookToolbar', 'both', 'hidden'],
            enumDescriptions: [
                nls.localize('insertToolbarLocation.betweenCells', "A toolbar that appears on hover between cells."),
                nls.localize('insertToolbarLocation.notebookToolbar', "The toolbar at the top of the notebook editor."),
                nls.localize('insertToolbarLocation.both', "Both toolbars."),
                nls.localize('insertToolbarLocation.hidden', "The insert actions don't appear anywhere."),
            ],
            default: 'both',
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.globalToolbar]: {
            description: nls.localize('notebook.globalToolbar.description', "Control whether to render a global toolbar inside the notebook editor."),
            type: 'boolean',
            default: true,
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.stickyScrollEnabled]: {
            description: nls.localize('notebook.stickyScrollEnabled.description', "Experimental. Control whether to render notebook Sticky Scroll headers in the notebook editor."),
            type: 'boolean',
            default: false,
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.stickyScrollMode]: {
            description: nls.localize('notebook.stickyScrollMode.description', "Control whether nested sticky lines appear to stack flat or indented."),
            type: 'string',
            enum: ['flat', 'indented'],
            enumDescriptions: [
                nls.localize('notebook.stickyScrollMode.flat', "Nested sticky lines appear flat."),
                nls.localize('notebook.stickyScrollMode.indented', "Nested sticky lines appear indented."),
            ],
            default: 'indented',
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.consolidatedOutputButton]: {
            description: nls.localize('notebook.consolidatedOutputButton.description', "Control whether outputs action should be rendered in the output toolbar."),
            type: 'boolean',
            default: true,
            tags: ['notebookLayout']
        },
        // [NotebookSetting.openOutputInPreviewEditor]: {
        // 	description: nls.localize('notebook.output.openInPreviewEditor.description', "Controls whether or not the action to open a cell output in a preview editor is enabled. This action can be used via the cell output menu."),
        // 	type: 'boolean',
        // 	default: false,
        // 	tags: ['preview']
        // },
        [notebookCommon_js_1.NotebookSetting.showFoldingControls]: {
            description: nls.localize('notebook.showFoldingControls.description', "Controls when the Markdown header folding arrow is shown."),
            type: 'string',
            enum: ['always', 'never', 'mouseover'],
            enumDescriptions: [
                nls.localize('showFoldingControls.always', "The folding controls are always visible."),
                nls.localize('showFoldingControls.never', "Never show the folding controls and reduce the gutter size."),
                nls.localize('showFoldingControls.mouseover', "The folding controls are visible only on mouseover."),
            ],
            default: 'mouseover',
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.dragAndDropEnabled]: {
            description: nls.localize('notebook.dragAndDrop.description', "Control whether the notebook editor should allow moving cells through drag and drop."),
            type: 'boolean',
            default: true,
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.consolidatedRunButton]: {
            description: nls.localize('notebook.consolidatedRunButton.description', "Control whether extra actions are shown in a dropdown next to the run button."),
            type: 'boolean',
            default: false,
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.globalToolbarShowLabel]: {
            description: nls.localize('notebook.globalToolbarShowLabel', "Control whether the actions on the notebook toolbar should render label or not."),
            type: 'string',
            enum: ['always', 'never', 'dynamic'],
            default: 'always',
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.textOutputLineLimit]: {
            markdownDescription: nls.localize('notebook.textOutputLineLimit', "Controls how many lines of text are displayed in a text output. If {0} is enabled, this setting is used to determine the scroll height of the output.", '`#notebook.output.scrolling#`'),
            type: 'number',
            default: 30,
            tags: ['notebookLayout', 'notebookOutputLayout'],
            minimum: 1,
        },
        [notebookCommon_js_1.NotebookSetting.LinkifyOutputFilePaths]: {
            description: nls.localize('notebook.disableOutputFilePathLinks', "Control whether to disable filepath links in the output of notebook cells."),
            type: 'boolean',
            default: true,
            tags: ['notebookOutputLayout']
        },
        [notebookCommon_js_1.NotebookSetting.minimalErrorRendering]: {
            description: nls.localize('notebook.minimalErrorRendering', "Control whether to render error output in a minimal style."),
            type: 'boolean',
            default: false,
            tags: ['notebookOutputLayout']
        },
        [notebookCommon_js_1.NotebookSetting.markupFontSize]: {
            markdownDescription: nls.localize('notebook.markup.fontSize', "Controls the font size in pixels of rendered markup in notebooks. When set to {0}, 120% of {1} is used.", '`0`', '`#editor.fontSize#`'),
            type: 'number',
            default: 0,
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.markdownLineHeight]: {
            markdownDescription: nls.localize('notebook.markdown.lineHeight', "Controls the line height in pixels of markdown cells in notebooks. When set to {0}, {1} will be used", '`0`', '`normal`'),
            type: 'number',
            default: 0,
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.cellEditorOptionsCustomizations]: editorOptionsCustomizationSchema,
        [notebookCommon_js_1.NotebookSetting.interactiveWindowCollapseCodeCells]: {
            markdownDescription: nls.localize('notebook.interactiveWindow.collapseCodeCells', "Controls whether code cells in the interactive window are collapsed by default."),
            type: 'string',
            enum: ['always', 'never', 'fromEditor'],
            default: 'fromEditor'
        },
        [notebookCommon_js_1.NotebookSetting.outputLineHeight]: {
            markdownDescription: nls.localize('notebook.outputLineHeight', "Line height of the output text within notebook cells.\n - When set to 0, editor line height is used.\n - Values between 0 and 8 will be used as a multiplier with the font size.\n - Values greater than or equal to 8 will be used as effective values."),
            type: 'number',
            default: 0,
            tags: ['notebookLayout', 'notebookOutputLayout']
        },
        [notebookCommon_js_1.NotebookSetting.outputFontSize]: {
            markdownDescription: nls.localize('notebook.outputFontSize', "Font size for the output text within notebook cells. When set to 0, {0} is used.", '`#editor.fontSize#`'),
            type: 'number',
            default: 0,
            tags: ['notebookLayout', 'notebookOutputLayout']
        },
        [notebookCommon_js_1.NotebookSetting.outputFontFamily]: {
            markdownDescription: nls.localize('notebook.outputFontFamily', "The font family of the output text within notebook cells. When set to empty, the {0} is used.", '`#editor.fontFamily#`'),
            type: 'string',
            tags: ['notebookLayout', 'notebookOutputLayout']
        },
        [notebookCommon_js_1.NotebookSetting.outputScrolling]: {
            markdownDescription: nls.localize('notebook.outputScrolling', "Initially render notebook outputs in a scrollable region when longer than the limit."),
            type: 'boolean',
            tags: ['notebookLayout', 'notebookOutputLayout'],
            default: typeof product_js_1.default.quality === 'string' && product_js_1.default.quality !== 'stable' // only enable as default in insiders
        },
        [notebookCommon_js_1.NotebookSetting.outputWordWrap]: {
            markdownDescription: nls.localize('notebook.outputWordWrap', "Controls whether the lines in output should wrap."),
            type: 'boolean',
            tags: ['notebookLayout', 'notebookOutputLayout'],
            default: false
        },
        [notebookCommon_js_1.NotebookSetting.defaultFormatter]: {
            description: nls.localize('notebookFormatter.default', "Defines a default notebook formatter which takes precedence over all other formatter settings. Must be the identifier of an extension contributing a formatter."),
            type: ['string', 'null'],
            default: null,
            enum: formatActionsMultiple_js_1.DefaultFormatter.extensionIds,
            enumItemLabels: formatActionsMultiple_js_1.DefaultFormatter.extensionItemLabels,
            markdownEnumDescriptions: formatActionsMultiple_js_1.DefaultFormatter.extensionDescriptions
        },
        [notebookCommon_js_1.NotebookSetting.formatOnSave]: {
            markdownDescription: nls.localize('notebook.formatOnSave', "Format a notebook on save. A formatter must be available and the editor must not be shutting down. When {0} is set to `afterDelay`, the file will only be formatted when saved explicitly.", '`#files.autoSave#`'),
            type: 'boolean',
            tags: ['notebookLayout'],
            default: false
        },
        [notebookCommon_js_1.NotebookSetting.insertFinalNewline]: {
            markdownDescription: nls.localize('notebook.insertFinalNewline', "When enabled, insert a final new line into the end of code cells when saving a notebook."),
            type: 'boolean',
            tags: ['notebookLayout'],
            default: false
        },
        [notebookCommon_js_1.NotebookSetting.formatOnCellExecution]: {
            markdownDescription: nls.localize('notebook.formatOnCellExecution', "Format a notebook cell upon execution. A formatter must be available."),
            type: 'boolean',
            default: false
        },
        [notebookCommon_js_1.NotebookSetting.confirmDeleteRunningCell]: {
            markdownDescription: nls.localize('notebook.confirmDeleteRunningCell', "Control whether a confirmation prompt is required to delete a running cell."),
            type: 'boolean',
            default: true
        },
        [notebookCommon_js_1.NotebookSetting.findFilters]: {
            markdownDescription: nls.localize('notebook.findFilters', "Customize the Find Widget behavior for searching within notebook cells. When both markup source and markup preview are enabled, the Find Widget will search either the source code or preview based on the current state of the cell."),
            type: 'object',
            properties: {
                markupSource: {
                    type: 'boolean',
                    default: true
                },
                markupPreview: {
                    type: 'boolean',
                    default: true
                },
                codeSource: {
                    type: 'boolean',
                    default: true
                },
                codeOutput: {
                    type: 'boolean',
                    default: true
                }
            },
            default: {
                markupSource: true,
                markupPreview: true,
                codeSource: true,
                codeOutput: true
            },
            tags: ['notebookLayout']
        },
        [notebookCommon_js_1.NotebookSetting.remoteSaving]: {
            markdownDescription: nls.localize('notebook.remoteSaving', "Enables the incremental saving of notebooks between processes and across Remote connections. When enabled, only the changes to the notebook are sent to the extension host, improving performance for large notebooks and slow network connections."),
            type: 'boolean',
            default: typeof product_js_1.default.quality === 'string' && product_js_1.default.quality !== 'stable', // only enable as default in insiders
            tags: ['experimental']
        },
        [notebookCommon_js_1.NotebookSetting.scrollToRevealCell]: {
            markdownDescription: nls.localize('notebook.scrolling.revealNextCellOnExecute.description', "How far to scroll when revealing the next cell upon running {0}.", 'notebook.cell.executeAndSelectBelow'),
            type: 'string',
            enum: ['fullCell', 'firstLine', 'none'],
            markdownEnumDescriptions: [
                nls.localize('notebook.scrolling.revealNextCellOnExecute.fullCell.description', 'Scroll to fully reveal the next cell.'),
                nls.localize('notebook.scrolling.revealNextCellOnExecute.firstLine.description', 'Scroll to reveal the first line of the next cell.'),
                nls.localize('notebook.scrolling.revealNextCellOnExecute.none.description', 'Do not scroll.'),
            ],
            default: 'fullCell'
        },
        [notebookCommon_js_1.NotebookSetting.cellGenerate]: {
            markdownDescription: nls.localize('notebook.cellGenerate', "Enable experimental generate action to create code cell with inline chat enabled."),
            type: 'boolean',
            default: true
        },
        [notebookCommon_js_1.NotebookSetting.notebookVariablesView]: {
            markdownDescription: nls.localize('notebook.VariablesView.description', "Enable the experimental notebook variables view within the debug panel."),
            type: 'boolean',
            default: false
        },
        [notebookCommon_js_1.NotebookSetting.notebookInlineValues]: {
            markdownDescription: nls.localize('notebook.inlineValues.description', "Control whether to show inline values within notebook code cells after cell execution. Values will remain until the cell is edited, re-executed, or explicitly cleared via the Clear All Outputs toolbar button or the `Notebook: Clear Inline Values` command."),
            type: 'string',
            enum: ['on', 'auto', 'off'],
            enumDescriptions: [
                nls.localize('notebook.inlineValues.on', "Always show inline values, with a regex fallback if no inline value provider is registered. Note: There may be a performance impact in larger cells if the fallback is used."),
                nls.localize('notebook.inlineValues.auto', "Show inline values only when an inline value provider is registered."),
                nls.localize('notebook.inlineValues.off', "Never show inline values."),
            ],
            default: 'off'
        },
        [notebookCommon_js_1.NotebookSetting.cellFailureDiagnostics]: {
            markdownDescription: nls.localize('notebook.cellFailureDiagnostics', "Show available diagnostics for cell failures."),
            type: 'boolean',
            default: true
        },
        [notebookCommon_js_1.NotebookSetting.outputBackupSizeLimit]: {
            markdownDescription: nls.localize('notebook.backup.sizeLimit', "The limit of notebook output size in kilobytes (KB) where notebook files will no longer be backed up for hot reload. Use 0 for unlimited."),
            type: 'number',
            default: 10000
        },
        [notebookCommon_js_1.NotebookSetting.multiCursor]: {
            markdownDescription: nls.localize('notebook.multiCursor.enabled', "Experimental. Enables a limited set of multi cursor controls across multiple cells in the notebook editor. Currently supported are core editor actions (typing/cut/copy/paste/composition) and a limited subset of editor commands."),
            type: 'boolean',
            default: false
        },
        [notebookCommon_js_1.NotebookSetting.markupFontFamily]: {
            markdownDescription: nls.localize('notebook.markup.fontFamily', "Controls the font family of rendered markup in notebooks. When left blank, this will fall back to the default workbench font family."),
            type: 'string',
            default: '',
            tags: ['notebookLayout']
        }
    }
});
