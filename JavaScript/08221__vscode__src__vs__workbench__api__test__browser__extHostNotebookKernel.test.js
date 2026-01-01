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
const async_js_1 = require("../../../../base/common/async.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const extensions_js_1 = require("../../../../platform/extensions/common/extensions.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const extHost_protocol_js_1 = require("../../common/extHost.protocol.js");
const extHostCommands_js_1 = require("../../common/extHostCommands.js");
const extHostDocuments_js_1 = require("../../common/extHostDocuments.js");
const extHostDocumentsAndEditors_js_1 = require("../../common/extHostDocumentsAndEditors.js");
const extHostNotebook_js_1 = require("../../common/extHostNotebook.js");
const extHostNotebookDocuments_js_1 = require("../../common/extHostNotebookDocuments.js");
const extHostNotebookKernels_js_1 = require("../../common/extHostNotebookKernels.js");
const extHostTypes_js_1 = require("../../common/extHostTypes.js");
const notebookCommon_js_1 = require("../../../contrib/notebook/common/notebookCommon.js");
const notebookExecutionService_js_1 = require("../../../contrib/notebook/common/notebookExecutionService.js");
const extensions_js_2 = require("../../../services/extensions/common/extensions.js");
const proxyIdentifier_js_1 = require("../../../services/extensions/common/proxyIdentifier.js");
const testRPCProtocol_js_1 = require("../common/testRPCProtocol.js");
const workbenchTestServices_js_1 = require("../../../test/common/workbenchTestServices.js");
const extHostFileSystemConsumer_js_1 = require("../../common/extHostFileSystemConsumer.js");
const extHostFileSystemInfo_js_1 = require("../../common/extHostFileSystemInfo.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const extHostSearch_js_1 = require("../../common/extHostSearch.js");
const extHostUriTransformerService_js_1 = require("../../common/extHostUriTransformerService.js");
suite('NotebookKernel', function () {
    let rpcProtocol;
    let extHostNotebookKernels;
    let notebook;
    let extHostDocumentsAndEditors;
    let extHostDocuments;
    let extHostNotebooks;
    let extHostNotebookDocuments;
    let extHostCommands;
    let extHostConsumerFileSystem;
    let extHostSearch;
    const notebookUri = uri_js_1.URI.parse('test:///notebook.file');
    const kernelData = new Map();
    const disposables = new lifecycle_js_1.DisposableStore();
    const cellExecuteCreate = [];
    const cellExecuteUpdates = [];
    const cellExecuteComplete = [];
    teardown(function () {
        disposables.clear();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(async function () {
        cellExecuteCreate.length = 0;
        cellExecuteUpdates.length = 0;
        cellExecuteComplete.length = 0;
        kernelData.clear();
        rpcProtocol = new testRPCProtocol_js_1.TestRPCProtocol();
        rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadCommands, new class extends (0, workbenchTestServices_js_1.mock)() {
            $registerCommand() { }
        });
        rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadNotebookKernels, new class extends (0, workbenchTestServices_js_1.mock)() {
            async $addKernel(handle, data) {
                kernelData.set(handle, data);
            }
            $removeKernel(handle) {
                kernelData.delete(handle);
            }
            $updateKernel(handle, data) {
                assert_1.default.strictEqual(kernelData.has(handle), true);
                kernelData.set(handle, { ...kernelData.get(handle), ...data, });
            }
            $createExecution(handle, controllerId, uri, cellHandle) {
                cellExecuteCreate.push({ notebook: uri, cell: cellHandle });
            }
            $updateExecution(handle, data) {
                cellExecuteUpdates.push(...data.value);
            }
            $completeExecution(handle, data) {
                cellExecuteComplete.push(data.value);
            }
        });
        rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadNotebookDocuments, new class extends (0, workbenchTestServices_js_1.mock)() {
        });
        rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadNotebook, new class extends (0, workbenchTestServices_js_1.mock)() {
            async $registerNotebookSerializer() { }
            async $unregisterNotebookSerializer() { }
        });
        extHostDocumentsAndEditors = new extHostDocumentsAndEditors_js_1.ExtHostDocumentsAndEditors(rpcProtocol, new log_js_1.NullLogService());
        extHostDocuments = disposables.add(new extHostDocuments_js_1.ExtHostDocuments(rpcProtocol, extHostDocumentsAndEditors));
        extHostCommands = new extHostCommands_js_1.ExtHostCommands(rpcProtocol, new log_js_1.NullLogService(), new class extends (0, workbenchTestServices_js_1.mock)() {
            onExtensionError() {
                return true;
            }
        });
        extHostConsumerFileSystem = new extHostFileSystemConsumer_js_1.ExtHostConsumerFileSystem(rpcProtocol, new extHostFileSystemInfo_js_1.ExtHostFileSystemInfo());
        extHostSearch = new extHostSearch_js_1.ExtHostSearch(rpcProtocol, new extHostUriTransformerService_js_1.URITransformerService(null), new log_js_1.NullLogService());
        extHostNotebooks = new extHostNotebook_js_1.ExtHostNotebookController(rpcProtocol, extHostCommands, extHostDocumentsAndEditors, extHostDocuments, extHostConsumerFileSystem, extHostSearch, new log_js_1.NullLogService());
        extHostNotebookDocuments = new extHostNotebookDocuments_js_1.ExtHostNotebookDocuments(extHostNotebooks);
        extHostNotebooks.$acceptDocumentAndEditorsDelta(new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            addedDocuments: [{
                    uri: notebookUri,
                    viewType: 'test',
                    versionId: 0,
                    cells: [{
                            handle: 0,
                            uri: notebookCommon_js_1.CellUri.generate(notebookUri, 0),
                            source: ['### Heading'],
                            eol: '\n',
                            language: 'markdown',
                            cellKind: notebookCommon_js_1.CellKind.Markup,
                            outputs: [],
                        }, {
                            handle: 1,
                            uri: notebookCommon_js_1.CellUri.generate(notebookUri, 1),
                            source: ['console.log("aaa")', 'console.log("bbb")'],
                            eol: '\n',
                            language: 'javascript',
                            cellKind: notebookCommon_js_1.CellKind.Code,
                            outputs: [],
                        }],
                }],
            addedEditors: [{
                    documentUri: notebookUri,
                    id: '_notebook_editor_0',
                    selections: [{ start: 0, end: 1 }],
                    visibleRanges: [],
                    viewType: 'test',
                }]
        }));
        extHostNotebooks.$acceptDocumentAndEditorsDelta(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ newActiveEditor: '_notebook_editor_0' }));
        notebook = extHostNotebooks.notebookDocuments[0];
        disposables.add(notebook);
        disposables.add(extHostDocuments);
        extHostNotebookKernels = new extHostNotebookKernels_js_1.ExtHostNotebookKernels(rpcProtocol, new class extends (0, workbenchTestServices_js_1.mock)() {
        }, extHostNotebooks, extHostCommands, new log_js_1.NullLogService());
    });
    test('create/dispose kernel', async function () {
        const kernel = extHostNotebookKernels.createNotebookController(extensions_js_2.nullExtensionDescription, 'foo', '*', 'Foo');
        // eslint-disable-next-line local/code-no-any-casts
        assert_1.default.throws(() => kernel.id = 'dd');
        // eslint-disable-next-line local/code-no-any-casts
        assert_1.default.throws(() => kernel.notebookType = 'dd');
        assert_1.default.ok(kernel);
        assert_1.default.strictEqual(kernel.id, 'foo');
        assert_1.default.strictEqual(kernel.label, 'Foo');
        assert_1.default.strictEqual(kernel.notebookType, '*');
        await rpcProtocol.sync();
        assert_1.default.strictEqual(kernelData.size, 1);
        const [first] = kernelData.values();
        assert_1.default.strictEqual(first.id, 'nullExtensionDescription/foo');
        assert_1.default.strictEqual(extensions_js_1.ExtensionIdentifier.equals(first.extensionId, extensions_js_2.nullExtensionDescription.identifier), true);
        assert_1.default.strictEqual(first.label, 'Foo');
        assert_1.default.strictEqual(first.notebookType, '*');
        kernel.dispose();
        await rpcProtocol.sync();
        assert_1.default.strictEqual(kernelData.size, 0);
    });
    test('update kernel', async function () {
        const kernel = disposables.add(extHostNotebookKernels.createNotebookController(extensions_js_2.nullExtensionDescription, 'foo', '*', 'Foo'));
        await rpcProtocol.sync();
        assert_1.default.ok(kernel);
        let [first] = kernelData.values();
        assert_1.default.strictEqual(first.id, 'nullExtensionDescription/foo');
        assert_1.default.strictEqual(first.label, 'Foo');
        kernel.label = 'Far';
        assert_1.default.strictEqual(kernel.label, 'Far');
        await rpcProtocol.sync();
        [first] = kernelData.values();
        assert_1.default.strictEqual(first.id, 'nullExtensionDescription/foo');
        assert_1.default.strictEqual(first.label, 'Far');
    });
    test('execute - simple createNotebookCellExecution', function () {
        const kernel = disposables.add(extHostNotebookKernels.createNotebookController(extensions_js_2.nullExtensionDescription, 'foo', '*', 'Foo'));
        extHostNotebookKernels.$acceptNotebookAssociation(0, notebook.uri, true);
        const cell1 = notebook.apiNotebook.cellAt(0);
        const task = kernel.createNotebookCellExecution(cell1);
        task.start();
        task.end(undefined);
    });
    test('createNotebookCellExecution, must be selected/associated', function () {
        const kernel = disposables.add(extHostNotebookKernels.createNotebookController(extensions_js_2.nullExtensionDescription, 'foo', '*', 'Foo'));
        assert_1.default.throws(() => {
            kernel.createNotebookCellExecution(notebook.apiNotebook.cellAt(0));
        });
        extHostNotebookKernels.$acceptNotebookAssociation(0, notebook.uri, true);
        const execution = kernel.createNotebookCellExecution(notebook.apiNotebook.cellAt(0));
        execution.end(true);
    });
    test('createNotebookCellExecution, cell must be alive', function () {
        const kernel = disposables.add(extHostNotebookKernels.createNotebookController(extensions_js_2.nullExtensionDescription, 'foo', '*', 'Foo'));
        const cell1 = notebook.apiNotebook.cellAt(0);
        extHostNotebookKernels.$acceptNotebookAssociation(0, notebook.uri, true);
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: 12,
            rawEvents: [{
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ModelChange,
                    changes: [[0, notebook.apiNotebook.cellCount, []]]
                }]
        }), true);
        assert_1.default.strictEqual(cell1.index, -1);
        assert_1.default.throws(() => {
            kernel.createNotebookCellExecution(cell1);
        });
    });
    test('interrupt handler, cancellation', async function () {
        let interruptCallCount = 0;
        let tokenCancelCount = 0;
        const kernel = disposables.add(extHostNotebookKernels.createNotebookController(extensions_js_2.nullExtensionDescription, 'foo', '*', 'Foo'));
        kernel.interruptHandler = () => { interruptCallCount += 1; };
        extHostNotebookKernels.$acceptNotebookAssociation(0, notebook.uri, true);
        const cell1 = notebook.apiNotebook.cellAt(0);
        const task = kernel.createNotebookCellExecution(cell1);
        disposables.add(task.token.onCancellationRequested(() => tokenCancelCount += 1));
        await extHostNotebookKernels.$cancelCells(0, notebook.uri, [0]);
        assert_1.default.strictEqual(interruptCallCount, 1);
        assert_1.default.strictEqual(tokenCancelCount, 0);
        await extHostNotebookKernels.$cancelCells(0, notebook.uri, [0]);
        assert_1.default.strictEqual(interruptCallCount, 2);
        assert_1.default.strictEqual(tokenCancelCount, 0);
        // should cancelling the cells end the execution task?
        task.end(false);
    });
    test('set outputs on cancel', async function () {
        const kernel = disposables.add(extHostNotebookKernels.createNotebookController(extensions_js_2.nullExtensionDescription, 'foo', '*', 'Foo'));
        extHostNotebookKernels.$acceptNotebookAssociation(0, notebook.uri, true);
        const cell1 = notebook.apiNotebook.cellAt(0);
        const task = kernel.createNotebookCellExecution(cell1);
        task.start();
        const b = new async_js_1.Barrier();
        disposables.add(task.token.onCancellationRequested(async () => {
            await task.replaceOutput(new extHostTypes_js_1.NotebookCellOutput([extHostTypes_js_1.NotebookCellOutputItem.text('canceled')]));
            task.end(true);
            b.open(); // use barrier to signal that cancellation has happened
        }));
        cellExecuteUpdates.length = 0;
        await extHostNotebookKernels.$cancelCells(0, notebook.uri, [0]);
        await b.wait();
        assert_1.default.strictEqual(cellExecuteUpdates.length > 0, true);
        let found = false;
        for (const edit of cellExecuteUpdates) {
            if (edit.editType === notebookExecutionService_js_1.CellExecutionUpdateType.Output) {
                assert_1.default.strictEqual(edit.append, false);
                assert_1.default.strictEqual(edit.outputs.length, 1);
                assert_1.default.strictEqual(edit.outputs[0].items.length, 1);
                assert_1.default.deepStrictEqual(Array.from(edit.outputs[0].items[0].valueBytes.buffer), Array.from(new TextEncoder().encode('canceled')));
                found = true;
            }
        }
        assert_1.default.ok(found);
    });
    test('set outputs on interrupt', async function () {
        const kernel = extHostNotebookKernels.createNotebookController(extensions_js_2.nullExtensionDescription, 'foo', '*', 'Foo');
        extHostNotebookKernels.$acceptNotebookAssociation(0, notebook.uri, true);
        const cell1 = notebook.apiNotebook.cellAt(0);
        const task = kernel.createNotebookCellExecution(cell1);
        task.start();
        kernel.interruptHandler = async (_notebook) => {
            assert_1.default.ok(notebook.apiNotebook === _notebook);
            await task.replaceOutput(new extHostTypes_js_1.NotebookCellOutput([extHostTypes_js_1.NotebookCellOutputItem.text('interrupted')]));
            task.end(true);
        };
        cellExecuteUpdates.length = 0;
        await extHostNotebookKernels.$cancelCells(0, notebook.uri, [0]);
        assert_1.default.strictEqual(cellExecuteUpdates.length > 0, true);
        let found = false;
        for (const edit of cellExecuteUpdates) {
            if (edit.editType === notebookExecutionService_js_1.CellExecutionUpdateType.Output) {
                assert_1.default.strictEqual(edit.append, false);
                assert_1.default.strictEqual(edit.outputs.length, 1);
                assert_1.default.strictEqual(edit.outputs[0].items.length, 1);
                assert_1.default.deepStrictEqual(Array.from(edit.outputs[0].items[0].valueBytes.buffer), Array.from(new TextEncoder().encode('interrupted')));
                found = true;
            }
        }
        assert_1.default.ok(found);
    });
});
