"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const async_js_1 = require("../../../../../base/common/async.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const modesRegistry_js_1 = require("../../../../../editor/common/languages/modesRegistry.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const extensions_js_1 = require("../../../../../platform/extensions/common/extensions.js");
const cellOperations_js_1 = require("../../browser/controller/cellOperations.js");
const notebookExecutionServiceImpl_js_1 = require("../../browser/services/notebookExecutionServiceImpl.js");
const notebookExecutionStateServiceImpl_js_1 = require("../../browser/services/notebookExecutionStateServiceImpl.js");
const notebookKernelServiceImpl_js_1 = require("../../browser/services/notebookKernelServiceImpl.js");
const notebookCommon_js_1 = require("../../common/notebookCommon.js");
const notebookExecutionService_js_1 = require("../../common/notebookExecutionService.js");
const notebookExecutionStateService_js_1 = require("../../common/notebookExecutionStateService.js");
const notebookKernelService_js_1 = require("../../common/notebookKernelService.js");
const notebookLoggingService_js_1 = require("../../common/notebookLoggingService.js");
const notebookService_js_1 = require("../../common/notebookService.js");
const testNotebookEditor_js_1 = require("./testNotebookEditor.js");
suite('NotebookExecutionStateService', () => {
    let instantiationService;
    let kernelService;
    let disposables;
    let testNotebookModel;
    teardown(() => {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(function () {
        disposables = new lifecycle_js_1.DisposableStore();
        instantiationService = (0, testNotebookEditor_js_1.setupInstantiationService)(disposables);
        instantiationService.stub(notebookService_js_1.INotebookService, new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.onDidAddNotebookDocument = event_js_1.Event.None;
                this.onWillRemoveNotebookDocument = event_js_1.Event.None;
            }
            getNotebookTextModels() { return []; }
            getNotebookTextModel(uri) {
                return testNotebookModel;
            }
        });
        instantiationService.stub(actions_js_1.IMenuService, new class extends (0, mock_js_1.mock)() {
            createMenu() {
                return new class extends (0, mock_js_1.mock)() {
                    constructor() {
                        super(...arguments);
                        this.onDidChange = event_js_1.Event.None;
                    }
                    getActions() { return []; }
                    dispose() { }
                };
            }
        });
        instantiationService.stub(notebookLoggingService_js_1.INotebookLoggingService, new class extends (0, mock_js_1.mock)() {
            debug(category, output) {
                //
            }
        });
        kernelService = disposables.add(instantiationService.createInstance(notebookKernelServiceImpl_js_1.NotebookKernelService));
        instantiationService.set(notebookKernelService_js_1.INotebookKernelService, kernelService);
        instantiationService.set(notebookExecutionService_js_1.INotebookExecutionService, disposables.add(instantiationService.createInstance(notebookExecutionServiceImpl_js_1.NotebookExecutionService)));
        instantiationService.set(notebookExecutionStateService_js_1.INotebookExecutionStateService, disposables.add(instantiationService.createInstance(notebookExecutionStateServiceImpl_js_1.NotebookExecutionStateService)));
    });
    async function withTestNotebook(cells, callback) {
        return (0, testNotebookEditor_js_1.withTestNotebook)(cells, (editor, viewModel) => callback(viewModel, viewModel.notebookDocument, disposables));
    }
    function testCancelOnDelete(expectedCancels, implementsInterrupt) {
        return withTestNotebook([], async (viewModel, _document, disposables) => {
            testNotebookModel = viewModel.notebookDocument;
            let cancels = 0;
            const kernel = new class extends TestNotebookKernel {
                constructor() {
                    super({ languages: ['javascript'] });
                    this.implementsInterrupt = implementsInterrupt;
                }
                async executeNotebookCellsRequest() { }
                async cancelNotebookCellExecution(_uri, handles) {
                    cancels += handles.length;
                }
            };
            disposables.add(kernelService.registerKernel(kernel));
            kernelService.selectKernelForNotebook(kernel, viewModel.notebookDocument);
            const executionStateService = instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService);
            // Should cancel executing and pending cells, when kernel does not implement interrupt
            const cell = disposables.add((0, cellOperations_js_1.insertCellAtIndex)(viewModel, 0, 'var c = 3', 'javascript', notebookCommon_js_1.CellKind.Code, {}, [], true, true));
            const cell2 = disposables.add((0, cellOperations_js_1.insertCellAtIndex)(viewModel, 1, 'var c = 3', 'javascript', notebookCommon_js_1.CellKind.Code, {}, [], true, true));
            const cell3 = disposables.add((0, cellOperations_js_1.insertCellAtIndex)(viewModel, 2, 'var c = 3', 'javascript', notebookCommon_js_1.CellKind.Code, {}, [], true, true));
            (0, cellOperations_js_1.insertCellAtIndex)(viewModel, 3, 'var c = 3', 'javascript', notebookCommon_js_1.CellKind.Code, {}, [], true, true); // Not deleted
            const exe = executionStateService.createCellExecution(viewModel.uri, cell.handle); // Executing
            exe.confirm();
            exe.update([{ editType: notebookExecutionService_js_1.CellExecutionUpdateType.ExecutionState, executionOrder: 1 }]);
            const exe2 = executionStateService.createCellExecution(viewModel.uri, cell2.handle); // Pending
            exe2.confirm();
            executionStateService.createCellExecution(viewModel.uri, cell3.handle); // Unconfirmed
            assert_1.default.strictEqual(cancels, 0);
            viewModel.notebookDocument.applyEdits([{
                    editType: notebookCommon_js_1.CellEditType.Replace, index: 0, count: 3, cells: []
                }], true, undefined, () => undefined, undefined, false);
            assert_1.default.strictEqual(cancels, expectedCancels);
        });
    }
    // TODO@roblou Could be a test just for NotebookExecutionListeners, which can be a standalone contribution
    test('cancel execution when cell is deleted', async function () {
        return testCancelOnDelete(3, false);
    });
    test('cancel execution when cell is deleted in interrupt-type kernel', async function () {
        return testCancelOnDelete(1, true);
    });
    test('fires onDidChangeCellExecution when cell is completed while deleted', async function () {
        return withTestNotebook([], async (viewModel, _document, disposables) => {
            testNotebookModel = viewModel.notebookDocument;
            const kernel = new TestNotebookKernel();
            disposables.add(kernelService.registerKernel(kernel));
            kernelService.selectKernelForNotebook(kernel, viewModel.notebookDocument);
            const executionStateService = instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService);
            const cell = (0, cellOperations_js_1.insertCellAtIndex)(viewModel, 0, 'var c = 3', 'javascript', notebookCommon_js_1.CellKind.Code, {}, [], true, true);
            const exe = executionStateService.createCellExecution(viewModel.uri, cell.handle);
            let didFire = false;
            disposables.add(executionStateService.onDidChangeExecution(e => {
                if (e.type === notebookExecutionStateService_js_1.NotebookExecutionType.cell) {
                    didFire = !e.changed;
                }
            }));
            viewModel.notebookDocument.applyEdits([{
                    editType: notebookCommon_js_1.CellEditType.Replace, index: 0, count: 1, cells: []
                }], true, undefined, () => undefined, undefined, false);
            exe.complete({});
            assert_1.default.strictEqual(didFire, true);
        });
    });
    test('does not fire onDidChangeCellExecution for output updates', async function () {
        return withTestNotebook([], async (viewModel, _document, disposables) => {
            testNotebookModel = viewModel.notebookDocument;
            const kernel = new TestNotebookKernel();
            disposables.add(kernelService.registerKernel(kernel));
            kernelService.selectKernelForNotebook(kernel, viewModel.notebookDocument);
            const executionStateService = instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService);
            const cell = disposables.add((0, cellOperations_js_1.insertCellAtIndex)(viewModel, 0, 'var c = 3', 'javascript', notebookCommon_js_1.CellKind.Code, {}, [], true, true));
            const exe = executionStateService.createCellExecution(viewModel.uri, cell.handle);
            let didFire = false;
            disposables.add(executionStateService.onDidChangeExecution(e => {
                if (e.type === notebookExecutionStateService_js_1.NotebookExecutionType.cell) {
                    didFire = true;
                }
            }));
            exe.update([{ editType: notebookExecutionService_js_1.CellExecutionUpdateType.OutputItems, items: [], outputId: '1' }]);
            assert_1.default.strictEqual(didFire, false);
            exe.update([{ editType: notebookExecutionService_js_1.CellExecutionUpdateType.ExecutionState, executionOrder: 123 }]);
            assert_1.default.strictEqual(didFire, true);
            exe.complete({});
        });
    });
    // #142466
    test('getCellExecution and onDidChangeCellExecution', async function () {
        return withTestNotebook([], async (viewModel, _document, disposables) => {
            testNotebookModel = viewModel.notebookDocument;
            const kernel = new TestNotebookKernel();
            disposables.add(kernelService.registerKernel(kernel));
            kernelService.selectKernelForNotebook(kernel, viewModel.notebookDocument);
            const executionStateService = instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService);
            const cell = disposables.add((0, cellOperations_js_1.insertCellAtIndex)(viewModel, 0, 'var c = 3', 'javascript', notebookCommon_js_1.CellKind.Code, {}, [], true, true));
            const deferred = new async_js_1.DeferredPromise();
            disposables.add(executionStateService.onDidChangeExecution(e => {
                if (e.type === notebookExecutionStateService_js_1.NotebookExecutionType.cell) {
                    const cellUri = notebookCommon_js_1.CellUri.generate(e.notebook, e.cellHandle);
                    const exe = executionStateService.getCellExecution(cellUri);
                    assert_1.default.ok(exe);
                    assert_1.default.strictEqual(e.notebook.toString(), exe.notebook.toString());
                    assert_1.default.strictEqual(e.cellHandle, exe.cellHandle);
                    assert_1.default.strictEqual(exe.notebook.toString(), e.changed?.notebook.toString());
                    assert_1.default.strictEqual(exe.cellHandle, e.changed?.cellHandle);
                    deferred.complete();
                }
            }));
            executionStateService.createCellExecution(viewModel.uri, cell.handle);
            return deferred.p;
        });
    });
    test('getExecution and onDidChangeExecution', async function () {
        return withTestNotebook([], async (viewModel, _document, disposables) => {
            testNotebookModel = viewModel.notebookDocument;
            const kernel = new TestNotebookKernel();
            disposables.add(kernelService.registerKernel(kernel));
            kernelService.selectKernelForNotebook(kernel, viewModel.notebookDocument);
            const eventRaisedWithExecution = [];
            const executionStateService = instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService);
            executionStateService.onDidChangeExecution(e => eventRaisedWithExecution.push(e.type === notebookExecutionStateService_js_1.NotebookExecutionType.notebook && !!e.changed), this, disposables);
            const deferred = new async_js_1.DeferredPromise();
            disposables.add(executionStateService.onDidChangeExecution(e => {
                if (e.type === notebookExecutionStateService_js_1.NotebookExecutionType.notebook) {
                    const exe = executionStateService.getExecution(viewModel.uri);
                    assert_1.default.ok(exe);
                    assert_1.default.strictEqual(e.notebook.toString(), exe.notebook.toString());
                    assert_1.default.ok(e.affectsNotebook(viewModel.uri));
                    assert_1.default.deepStrictEqual(eventRaisedWithExecution, [true]);
                    deferred.complete();
                }
            }));
            executionStateService.createExecution(viewModel.uri);
            return deferred.p;
        });
    });
    test('getExecution and onDidChangeExecution 2', async function () {
        return withTestNotebook([], async (viewModel, _document, disposables) => {
            testNotebookModel = viewModel.notebookDocument;
            const kernel = new TestNotebookKernel();
            disposables.add(kernelService.registerKernel(kernel));
            kernelService.selectKernelForNotebook(kernel, viewModel.notebookDocument);
            const executionStateService = instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService);
            const deferred = new async_js_1.DeferredPromise();
            const expectedNotebookEventStates = [notebookCommon_js_1.NotebookExecutionState.Unconfirmed, notebookCommon_js_1.NotebookExecutionState.Pending, notebookCommon_js_1.NotebookExecutionState.Executing, undefined];
            executionStateService.onDidChangeExecution(e => {
                if (e.type === notebookExecutionStateService_js_1.NotebookExecutionType.notebook) {
                    const expectedState = expectedNotebookEventStates.shift();
                    if (typeof expectedState === 'number') {
                        const exe = executionStateService.getExecution(viewModel.uri);
                        assert_1.default.ok(exe);
                        assert_1.default.strictEqual(e.notebook.toString(), exe.notebook.toString());
                        assert_1.default.strictEqual(e.changed?.state, expectedState);
                    }
                    else {
                        assert_1.default.ok(e.changed === undefined);
                    }
                    assert_1.default.ok(e.affectsNotebook(viewModel.uri));
                    if (expectedNotebookEventStates.length === 0) {
                        deferred.complete();
                    }
                }
            }, this, disposables);
            const execution = executionStateService.createExecution(viewModel.uri);
            execution.confirm();
            execution.begin();
            execution.complete();
            return deferred.p;
        });
    });
    test('force-cancel works for Cell Execution', async function () {
        return withTestNotebook([], async (viewModel, _document, disposables) => {
            testNotebookModel = viewModel.notebookDocument;
            const kernel = new TestNotebookKernel();
            disposables.add(kernelService.registerKernel(kernel));
            kernelService.selectKernelForNotebook(kernel, viewModel.notebookDocument);
            const executionStateService = instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService);
            const cell = disposables.add((0, cellOperations_js_1.insertCellAtIndex)(viewModel, 0, 'var c = 3', 'javascript', notebookCommon_js_1.CellKind.Code, {}, [], true, true));
            executionStateService.createCellExecution(viewModel.uri, cell.handle);
            const exe = executionStateService.getCellExecution(cell.uri);
            assert_1.default.ok(exe);
            executionStateService.forceCancelNotebookExecutions(viewModel.uri);
            const exe2 = executionStateService.getCellExecution(cell.uri);
            assert_1.default.strictEqual(exe2, undefined);
        });
    });
    test('force-cancel works for Notebook Execution', async function () {
        return withTestNotebook([], async (viewModel, _document, disposables) => {
            testNotebookModel = viewModel.notebookDocument;
            const kernel = new TestNotebookKernel();
            disposables.add(kernelService.registerKernel(kernel));
            kernelService.selectKernelForNotebook(kernel, viewModel.notebookDocument);
            const eventRaisedWithExecution = [];
            const executionStateService = instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService);
            executionStateService.onDidChangeExecution(e => eventRaisedWithExecution.push(e.type === notebookExecutionStateService_js_1.NotebookExecutionType.notebook && !!e.changed), this, disposables);
            executionStateService.createExecution(viewModel.uri);
            const exe = executionStateService.getExecution(viewModel.uri);
            assert_1.default.ok(exe);
            assert_1.default.deepStrictEqual(eventRaisedWithExecution, [true]);
            executionStateService.forceCancelNotebookExecutions(viewModel.uri);
            const exe2 = executionStateService.getExecution(viewModel.uri);
            assert_1.default.deepStrictEqual(eventRaisedWithExecution, [true, false]);
            assert_1.default.strictEqual(exe2, undefined);
        });
    });
    test('force-cancel works for Cell and Notebook Execution', async function () {
        return withTestNotebook([], async (viewModel, _document, disposables) => {
            testNotebookModel = viewModel.notebookDocument;
            const kernel = new TestNotebookKernel();
            disposables.add(kernelService.registerKernel(kernel));
            kernelService.selectKernelForNotebook(kernel, viewModel.notebookDocument);
            const executionStateService = instantiationService.get(notebookExecutionStateService_js_1.INotebookExecutionStateService);
            executionStateService.createExecution(viewModel.uri);
            executionStateService.createExecution(viewModel.uri);
            const cellExe = executionStateService.getExecution(viewModel.uri);
            const exe = executionStateService.getExecution(viewModel.uri);
            assert_1.default.ok(cellExe);
            assert_1.default.ok(exe);
            executionStateService.forceCancelNotebookExecutions(viewModel.uri);
            const cellExe2 = executionStateService.getExecution(viewModel.uri);
            const exe2 = executionStateService.getExecution(viewModel.uri);
            assert_1.default.strictEqual(cellExe2, undefined);
            assert_1.default.strictEqual(exe2, undefined);
        });
    });
});
class TestNotebookKernel {
    async executeNotebookCellsRequest() { }
    async cancelNotebookCellExecution(uri, cellHandles) { }
    provideVariables(notebookUri, parentId, kind, start, token) {
        return async_js_1.AsyncIterableProducer.EMPTY;
    }
    constructor(opts) {
        this.id = 'test';
        this.label = '';
        this.viewType = '*';
        this.onDidChange = event_js_1.Event.None;
        this.extension = new extensions_js_1.ExtensionIdentifier('test');
        this.localResourceRoot = uri_js_1.URI.file('/test');
        this.preloadUris = [];
        this.preloadProvides = [];
        this.supportedLanguages = [];
        this.supportedLanguages = opts?.languages ?? [modesRegistry_js_1.PLAINTEXT_LANGUAGE_ID];
        if (opts?.id) {
            this.id = opts?.id;
        }
    }
}
