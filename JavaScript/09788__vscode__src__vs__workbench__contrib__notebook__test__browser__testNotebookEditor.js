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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestNotebookExecutionStateService = exports.NotebookEditorTestModel = exports.TestCell = void 0;
exports.setupInstantiationService = setupInstantiationService;
exports.createTestNotebookEditor = createTestNotebookEditor;
exports.withTestNotebookDiffModel = withTestNotebookDiffModel;
exports.withTestNotebook = withTestNotebook;
exports.createNotebookCellList = createNotebookCellList;
exports.valueBytesFromString = valueBytesFromString;
const DOM = __importStar(require("../../../../../base/browser/dom.js"));
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const errors_js_1 = require("../../../../../base/common/errors.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const map_js_1 = require("../../../../../base/common/map.js");
const mime_js_1 = require("../../../../../base/common/mime.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const timeTravelScheduler_js_1 = require("../../../../../base/test/common/timeTravelScheduler.js");
const language_js_1 = require("../../../../../editor/common/languages/language.js");
const languageConfigurationRegistry_js_1 = require("../../../../../editor/common/languages/languageConfigurationRegistry.js");
const languageService_js_1 = require("../../../../../editor/common/services/languageService.js");
const model_js_1 = require("../../../../../editor/common/services/model.js");
const modelService_js_1 = require("../../../../../editor/common/services/modelService.js");
const resolverService_js_1 = require("../../../../../editor/common/services/resolverService.js");
const testLanguageConfigurationService_js_1 = require("../../../../../editor/test/common/modes/testLanguageConfigurationService.js");
const clipboardService_js_1 = require("../../../../../platform/clipboard/common/clipboardService.js");
const testClipboardService_js_1 = require("../../../../../platform/clipboard/test/common/testClipboardService.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const contextKeyService_js_1 = require("../../../../../platform/contextkey/browser/contextKeyService.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const keybinding_js_1 = require("../../../../../platform/keybinding/common/keybinding.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const layoutService_js_1 = require("../../../../../platform/layout/browser/layoutService.js");
const listService_js_1 = require("../../../../../platform/list/browser/listService.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const themeService_js_1 = require("../../../../../platform/theme/common/themeService.js");
const testThemeService_js_1 = require("../../../../../platform/theme/test/common/testThemeService.js");
const undoRedo_js_1 = require("../../../../../platform/undoRedo/common/undoRedo.js");
const undoRedoService_js_1 = require("../../../../../platform/undoRedo/common/undoRedoService.js");
const workspaceTrust_js_1 = require("../../../../../platform/workspace/common/workspaceTrust.js");
const editorModel_js_1 = require("../../../../common/editor/editorModel.js");
const notebookBrowser_js_1 = require("../../browser/notebookBrowser.js");
const notebookCellStatusBarServiceImpl_js_1 = require("../../browser/services/notebookCellStatusBarServiceImpl.js");
const notebookCellList_js_1 = require("../../browser/view/notebookCellList.js");
const eventDispatcher_js_1 = require("../../browser/viewModel/eventDispatcher.js");
const notebookViewModelImpl_js_1 = require("../../browser/viewModel/notebookViewModelImpl.js");
const viewContext_js_1 = require("../../browser/viewModel/viewContext.js");
const notebookCellTextModel_js_1 = require("../../common/model/notebookCellTextModel.js");
const notebookTextModel_js_1 = require("../../common/model/notebookTextModel.js");
const notebookCellStatusBarService_js_1 = require("../../common/notebookCellStatusBarService.js");
const notebookCommon_js_1 = require("../../common/notebookCommon.js");
const notebookExecutionStateService_js_1 = require("../../common/notebookExecutionStateService.js");
const notebookOptions_js_1 = require("../../browser/notebookOptions.js");
const textModelResolverService_js_1 = require("../../../../services/textmodelResolver/common/textModelResolverService.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const workbenchTestServices_js_2 = require("../../../../test/common/workbenchTestServices.js");
const fontInfo_js_1 = require("../../../../../editor/common/config/fontInfo.js");
const editorOptions_js_1 = require("../../../../../editor/common/config/editorOptions.js");
const codeEditorService_js_1 = require("../../../../../editor/browser/services/codeEditorService.js");
const window_js_1 = require("../../../../../base/browser/window.js");
const editorTestServices_js_1 = require("../../../../../editor/test/browser/editorTestServices.js");
const notebookOutlineDataSourceFactory_js_1 = require("../../browser/viewModel/notebookOutlineDataSourceFactory.js");
const languageDetectionWorkerService_js_1 = require("../../../../services/languageDetection/common/languageDetectionWorkerService.js");
const notebookOutlineEntryFactory_js_1 = require("../../browser/viewModel/notebookOutlineEntryFactory.js");
const outline_js_1 = require("../../../../services/outline/browser/outline.js");
const model_js_2 = require("../../../../../editor/common/model.js");
const textResourceConfiguration_js_1 = require("../../../../../editor/common/services/textResourceConfiguration.js");
const notebookLoggingService_js_1 = require("../../common/notebookLoggingService.js");
class NullNotebookLoggingService {
    info(category, output) { }
    warn(category, output) { }
    error(category, output) { }
    debug(category, output) { }
    trace(category, message) { }
}
class TestCell extends notebookCellTextModel_js_1.NotebookCellTextModel {
    constructor(viewType, handle, source, language, cellKind, outputs, languageService) {
        super(notebookCommon_js_1.CellUri.generate(uri_js_1.URI.parse('test:///fake/notebook'), handle), handle, {
            source,
            language,
            mime: mime_js_1.Mimes.text,
            cellKind,
            outputs,
            metadata: undefined,
            internalMetadata: undefined,
            collapseState: undefined
        }, { transientCellMetadata: {}, transientDocumentMetadata: {}, transientOutputs: false, cellContentMetadata: {} }, languageService, model_js_2.DefaultEndOfLine.LF, undefined, // defaultCollapseConfig
        undefined, // languageDetectionService
        new NullNotebookLoggingService());
        this.viewType = viewType;
        this.source = source;
    }
}
exports.TestCell = TestCell;
class NotebookEditorTestModel extends editorModel_js_1.EditorModel {
    get viewType() {
        return this._notebook.viewType;
    }
    get resource() {
        return this._notebook.uri;
    }
    get notebook() {
        return this._notebook;
    }
    constructor(_notebook) {
        super();
        this._notebook = _notebook;
        this._dirty = false;
        this._onDidSave = this._register(new event_js_1.Emitter());
        this.onDidSave = this._onDidSave.event;
        this._onDidChangeDirty = this._register(new event_js_1.Emitter());
        this.onDidChangeDirty = this._onDidChangeDirty.event;
        this.onDidChangeOrphaned = event_js_1.Event.None;
        this.onDidChangeReadonly = event_js_1.Event.None;
        this.onDidRevertUntitled = event_js_1.Event.None;
        this._onDidChangeContent = this._register(new event_js_1.Emitter());
        this.onDidChangeContent = this._onDidChangeContent.event;
        if (_notebook && _notebook.onDidChangeContent) {
            this._register(_notebook.onDidChangeContent(() => {
                this._dirty = true;
                this._onDidChangeDirty.fire();
                this._onDidChangeContent.fire();
            }));
        }
    }
    isReadonly() {
        return false;
    }
    isOrphaned() {
        return false;
    }
    hasAssociatedFilePath() {
        return false;
    }
    isDirty() {
        return this._dirty;
    }
    get hasErrorState() {
        return false;
    }
    isModified() {
        return this._dirty;
    }
    getNotebook() {
        return this._notebook;
    }
    async load() {
        return this;
    }
    async save() {
        if (this._notebook) {
            this._dirty = false;
            this._onDidChangeDirty.fire();
            this._onDidSave.fire({});
            // todo, flush all states
            return true;
        }
        return false;
    }
    saveAs() {
        throw new errors_js_1.NotImplementedError();
    }
    revert() {
        throw new errors_js_1.NotImplementedError();
    }
}
exports.NotebookEditorTestModel = NotebookEditorTestModel;
function setupInstantiationService(disposables) {
    const instantiationService = disposables.add(new instantiationServiceMock_js_1.TestInstantiationService());
    const testThemeService = new testThemeService_js_1.TestThemeService();
    instantiationService.stub(language_js_1.ILanguageService, disposables.add(new languageService_js_1.LanguageService()));
    instantiationService.stub(undoRedo_js_1.IUndoRedoService, instantiationService.createInstance(undoRedoService_js_1.UndoRedoService));
    instantiationService.stub(configuration_js_1.IConfigurationService, new testConfigurationService_js_1.TestConfigurationService());
    instantiationService.stub(themeService_js_1.IThemeService, testThemeService);
    instantiationService.stub(languageConfigurationRegistry_js_1.ILanguageConfigurationService, disposables.add(new testLanguageConfigurationService_js_1.TestLanguageConfigurationService()));
    instantiationService.stub(textResourceConfiguration_js_1.ITextResourcePropertiesService, instantiationService.createInstance(workbenchTestServices_js_2.TestTextResourcePropertiesService));
    instantiationService.stub(model_js_1.IModelService, disposables.add(instantiationService.createInstance(modelService_js_1.ModelService)));
    instantiationService.stub(resolverService_js_1.ITextModelService, disposables.add(instantiationService.createInstance(textModelResolverService_js_1.TextModelResolverService)));
    instantiationService.stub(contextkey_js_1.IContextKeyService, disposables.add(instantiationService.createInstance(contextKeyService_js_1.ContextKeyService)));
    instantiationService.stub(listService_js_1.IListService, disposables.add(instantiationService.createInstance(listService_js_1.ListService)));
    instantiationService.stub(layoutService_js_1.ILayoutService, new workbenchTestServices_js_1.TestLayoutService());
    instantiationService.stub(log_js_1.ILogService, new log_js_1.NullLogService());
    instantiationService.stub(clipboardService_js_1.IClipboardService, testClipboardService_js_1.TestClipboardService);
    instantiationService.stub(storage_js_1.IStorageService, disposables.add(new workbenchTestServices_js_2.TestStorageService()));
    instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustRequestService, disposables.add(new workbenchTestServices_js_2.TestWorkspaceTrustRequestService(true)));
    instantiationService.stub(notebookExecutionStateService_js_1.INotebookExecutionStateService, new TestNotebookExecutionStateService());
    instantiationService.stub(keybinding_js_1.IKeybindingService, new mockKeybindingService_js_1.MockKeybindingService());
    instantiationService.stub(notebookCellStatusBarService_js_1.INotebookCellStatusBarService, disposables.add(new notebookCellStatusBarServiceImpl_js_1.NotebookCellStatusBarService()));
    instantiationService.stub(codeEditorService_js_1.ICodeEditorService, disposables.add(new editorTestServices_js_1.TestCodeEditorService(testThemeService)));
    instantiationService.stub(outline_js_1.IOutlineService, new class extends (0, mock_js_1.mock)() {
        registerOutlineCreator() { return { dispose() { } }; }
    });
    instantiationService.stub(notebookOutlineDataSourceFactory_js_1.INotebookCellOutlineDataSourceFactory, instantiationService.createInstance(notebookOutlineDataSourceFactory_js_1.NotebookCellOutlineDataSourceFactory));
    instantiationService.stub(notebookOutlineEntryFactory_js_1.INotebookOutlineEntryFactory, instantiationService.createInstance(notebookOutlineEntryFactory_js_1.NotebookOutlineEntryFactory));
    instantiationService.stub(notebookLoggingService_js_1.INotebookLoggingService, new NullNotebookLoggingService());
    instantiationService.stub(languageDetectionWorkerService_js_1.ILanguageDetectionService, new class MockLanguageDetectionService {
        isEnabledForLanguage(languageId) {
            return false;
        }
        async detectLanguage(resource, supportedLangs) {
            return undefined;
        }
    });
    return instantiationService;
}
function _createTestNotebookEditor(instantiationService, disposables, cells) {
    const viewType = 'notebook';
    const notebook = disposables.add(instantiationService.createInstance(notebookTextModel_js_1.NotebookTextModel, viewType, uri_js_1.URI.parse('test://test'), cells.map((cell) => {
        return {
            source: cell[0],
            mime: undefined,
            language: cell[1],
            cellKind: cell[2],
            outputs: cell[3] ?? [],
            metadata: cell[4]
        };
    }), {}, { transientCellMetadata: {}, transientDocumentMetadata: {}, cellContentMetadata: {}, transientOutputs: false }));
    const model = disposables.add(new NotebookEditorTestModel(notebook));
    const notebookOptions = disposables.add(new notebookOptions_js_1.NotebookOptions(window_js_1.mainWindow, false, undefined, instantiationService.get(configuration_js_1.IConfigurationService), instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService), instantiationService.get(codeEditorService_js_1.ICodeEditorService)));
    const baseCellEditorOptions = new class extends (0, mock_js_1.mock)() {
    };
    const viewContext = new viewContext_js_1.ViewContext(notebookOptions, disposables.add(new eventDispatcher_js_1.NotebookEventDispatcher()), () => baseCellEditorOptions);
    const viewModel = disposables.add(instantiationService.createInstance(notebookViewModelImpl_js_1.NotebookViewModel, viewType, model.notebook, viewContext, null, { isReadOnly: false }));
    const cellList = disposables.add(createNotebookCellList(instantiationService, disposables, viewContext));
    cellList.attachViewModel(viewModel);
    const listViewInfoAccessor = disposables.add(new notebookCellList_js_1.ListViewInfoAccessor(cellList));
    let visibleRanges = [{ start: 0, end: 100 }];
    const id = Date.now().toString();
    const notebookEditor = new class extends (0, mock_js_1.mock)() {
        constructor() {
            super(...arguments);
            this.notebookOptions = notebookOptions;
            this.onDidChangeModel = new event_js_1.Emitter().event;
            this.onDidChangeCellState = new event_js_1.Emitter().event;
            this.textModel = viewModel.notebookDocument;
            this.onDidChangeVisibleRanges = event_js_1.Event.None;
        }
        // eslint-disable-next-line local/code-must-use-super-dispose
        dispose() {
            viewModel.dispose();
        }
        getViewModel() {
            return viewModel;
        }
        hasModel() {
            return !!viewModel;
        }
        getLength() { return viewModel.length; }
        getFocus() { return viewModel.getFocus(); }
        getSelections() { return viewModel.getSelections(); }
        setFocus(focus) {
            viewModel.updateSelectionsState({
                kind: notebookCommon_js_1.SelectionStateType.Index,
                focus: focus,
                selections: viewModel.getSelections()
            });
        }
        setSelections(selections) {
            viewModel.updateSelectionsState({
                kind: notebookCommon_js_1.SelectionStateType.Index,
                focus: viewModel.getFocus(),
                selections: selections
            });
        }
        getViewIndexByModelIndex(index) { return listViewInfoAccessor.getViewIndex(viewModel.viewCells[index]); }
        getCellRangeFromViewRange(startIndex, endIndex) { return listViewInfoAccessor.getCellRangeFromViewRange(startIndex, endIndex); }
        revealCellRangeInView() { }
        async revealInView() { }
        setHiddenAreas(_ranges) {
            return cellList.setHiddenAreas(_ranges, true);
        }
        getActiveCell() {
            const elements = cellList.getFocusedElements();
            if (elements && elements.length) {
                return elements[0];
            }
            return undefined;
        }
        hasOutputTextSelection() {
            return false;
        }
        changeModelDecorations() { return null; }
        focusElement() { }
        setCellEditorSelection() { }
        async revealRangeInCenterIfOutsideViewportAsync() { }
        async layoutNotebookCell() { }
        async createOutput() { }
        async removeInset() { }
        async focusNotebookCell(cell, focusItem) {
            cell.focusMode = focusItem === 'editor' ? notebookBrowser_js_1.CellFocusMode.Editor
                : focusItem === 'output' ? notebookBrowser_js_1.CellFocusMode.Output
                    : notebookBrowser_js_1.CellFocusMode.Container;
        }
        cellAt(index) { return viewModel.cellAt(index); }
        getCellIndex(cell) { return viewModel.getCellIndex(cell); }
        getCellsInRange(range) { return viewModel.getCellsInRange(range); }
        getCellByHandle(handle) { return viewModel.getCellByHandle(handle); }
        getNextVisibleCellIndex(index) { return viewModel.getNextVisibleCellIndex(index); }
        getControl() { return this; }
        get onDidChangeSelection() { return viewModel.onDidChangeSelection; }
        get onDidChangeOptions() { return viewModel.onDidChangeOptions; }
        get onDidChangeViewCells() { return viewModel.onDidChangeViewCells; }
        async find(query, options) {
            const findMatches = viewModel.find(query, options).filter(match => match.length > 0);
            return findMatches;
        }
        deltaCellDecorations() { return []; }
        get visibleRanges() {
            return visibleRanges;
        }
        set visibleRanges(_ranges) {
            visibleRanges = _ranges;
        }
        getId() { return id; }
        setScrollTop(scrollTop) {
            cellList.scrollTop = scrollTop;
        }
        get scrollTop() {
            return cellList.scrollTop;
        }
        getLayoutInfo() {
            return {
                width: 0,
                height: 0,
                scrollHeight: cellList.getScrollHeight(),
                fontInfo: new fontInfo_js_1.FontInfo({
                    pixelRatio: 1,
                    fontFamily: 'mockFont',
                    fontWeight: 'normal',
                    fontSize: 14,
                    fontFeatureSettings: editorOptions_js_1.EditorFontLigatures.OFF,
                    fontVariationSettings: editorOptions_js_1.EditorFontVariations.OFF,
                    lineHeight: 19,
                    letterSpacing: 1.5,
                    isMonospace: true,
                    typicalHalfwidthCharacterWidth: 10,
                    typicalFullwidthCharacterWidth: 20,
                    canUseHalfwidthRightwardsArrow: true,
                    spaceWidth: 10,
                    middotWidth: 10,
                    wsmiddotWidth: 10,
                    maxDigitWidth: 10,
                }, true),
                stickyHeight: 0,
                listViewOffsetTop: 0,
            };
        }
    };
    return { editor: notebookEditor, viewModel };
}
function createTestNotebookEditor(instantiationService, disposables, cells) {
    return _createTestNotebookEditor(instantiationService, disposables, cells);
}
async function withTestNotebookDiffModel(originalCells, modifiedCells, callback) {
    const disposables = new lifecycle_js_1.DisposableStore();
    const instantiationService = setupInstantiationService(disposables);
    const originalNotebook = createTestNotebookEditor(instantiationService, disposables, originalCells);
    const modifiedNotebook = createTestNotebookEditor(instantiationService, disposables, modifiedCells);
    const originalResource = new class extends (0, mock_js_1.mock)() {
        get notebook() {
            return originalNotebook.viewModel.notebookDocument;
        }
        get resource() {
            return originalNotebook.viewModel.notebookDocument.uri;
        }
    };
    const modifiedResource = new class extends (0, mock_js_1.mock)() {
        get notebook() {
            return modifiedNotebook.viewModel.notebookDocument;
        }
        get resource() {
            return modifiedNotebook.viewModel.notebookDocument.uri;
        }
    };
    const model = new class extends (0, mock_js_1.mock)() {
        get original() {
            return originalResource;
        }
        get modified() {
            return modifiedResource;
        }
    };
    const res = await callback(model, disposables, instantiationService);
    if (res instanceof Promise) {
        res.finally(() => {
            originalNotebook.editor.dispose();
            originalNotebook.viewModel.notebookDocument.dispose();
            originalNotebook.viewModel.dispose();
            modifiedNotebook.editor.dispose();
            modifiedNotebook.viewModel.notebookDocument.dispose();
            modifiedNotebook.viewModel.dispose();
            disposables.dispose();
        });
    }
    else {
        originalNotebook.editor.dispose();
        originalNotebook.viewModel.notebookDocument.dispose();
        originalNotebook.viewModel.dispose();
        modifiedNotebook.editor.dispose();
        modifiedNotebook.viewModel.notebookDocument.dispose();
        modifiedNotebook.viewModel.dispose();
        disposables.dispose();
    }
    return res;
}
async function withTestNotebook(cells, callback, accessor) {
    const disposables = new lifecycle_js_1.DisposableStore();
    const instantiationService = accessor ?? setupInstantiationService(disposables);
    const notebookEditor = _createTestNotebookEditor(instantiationService, disposables, cells);
    return (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        const res = await callback(notebookEditor.editor, notebookEditor.viewModel, disposables, instantiationService);
        if (res instanceof Promise) {
            res.finally(() => {
                notebookEditor.editor.dispose();
                notebookEditor.viewModel.dispose();
                notebookEditor.editor.textModel.dispose();
                disposables.dispose();
            });
        }
        else {
            notebookEditor.editor.dispose();
            notebookEditor.viewModel.dispose();
            notebookEditor.editor.textModel.dispose();
            disposables.dispose();
        }
        return res;
    });
}
function createNotebookCellList(instantiationService, disposables, viewContext) {
    const delegate = {
        getHeight(element) { return element.getHeight(17); },
        getTemplateId() { return 'template'; }
    };
    const baseCellRenderTemplate = new class extends (0, mock_js_1.mock)() {
    };
    const renderer = {
        templateId: 'template',
        renderTemplate() { return baseCellRenderTemplate; },
        renderElement() { },
        disposeTemplate() { }
    };
    const notebookOptions = !!viewContext ? viewContext.notebookOptions
        : disposables.add(new notebookOptions_js_1.NotebookOptions(window_js_1.mainWindow, false, undefined, instantiationService.get(configuration_js_1.IConfigurationService), instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService), instantiationService.get(codeEditorService_js_1.ICodeEditorService)));
    const cellList = disposables.add(instantiationService.createInstance(notebookCellList_js_1.NotebookCellList, 'NotebookCellList', DOM.$('container'), notebookOptions, delegate, [renderer], instantiationService.get(contextkey_js_1.IContextKeyService), {
        supportDynamicHeights: true,
        multipleSelectionSupport: true,
    }));
    return cellList;
}
function valueBytesFromString(value) {
    return buffer_js_1.VSBuffer.fromString(value);
}
class TestCellExecution {
    constructor(notebook, cellHandle, onComplete) {
        this.notebook = notebook;
        this.cellHandle = cellHandle;
        this.onComplete = onComplete;
        this.state = notebookCommon_js_1.NotebookCellExecutionState.Unconfirmed;
        this.didPause = false;
        this.isPaused = false;
    }
    confirm() {
    }
    update(updates) {
    }
    complete(complete) {
        this.onComplete();
    }
}
class TestNotebookExecutionStateService {
    constructor() {
        this._executions = new map_js_1.ResourceMap();
        this.onDidChangeExecution = new event_js_1.Emitter().event;
        this.onDidChangeLastRunFailState = new event_js_1.Emitter().event;
    }
    forceCancelNotebookExecutions(notebookUri) {
    }
    getCellExecutionsForNotebook(notebook) {
        return [];
    }
    getCellExecution(cellUri) {
        return this._executions.get(cellUri);
    }
    createCellExecution(notebook, cellHandle) {
        const onComplete = () => this._executions.delete(notebookCommon_js_1.CellUri.generate(notebook, cellHandle));
        const exe = new TestCellExecution(notebook, cellHandle, onComplete);
        this._executions.set(notebookCommon_js_1.CellUri.generate(notebook, cellHandle), exe);
        return exe;
    }
    getCellExecutionsByHandleForNotebook(notebook) {
        return;
    }
    getLastFailedCellForNotebook(notebook) {
        return;
    }
    getLastCompletedCellForNotebook(notebook) {
        return;
    }
    getExecution(notebook) {
        return;
    }
    createExecution(notebook) {
        throw new Error('Method not implemented.');
    }
}
exports.TestNotebookExecutionStateService = TestNotebookExecutionStateService;
