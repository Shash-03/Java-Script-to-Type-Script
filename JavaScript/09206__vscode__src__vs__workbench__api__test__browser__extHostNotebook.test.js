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
const extHostDocumentsAndEditors_js_1 = require("../../common/extHostDocumentsAndEditors.js");
const testRPCProtocol_js_1 = require("../common/testRPCProtocol.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const mock_js_1 = require("../../../../base/test/common/mock.js");
const extHost_protocol_js_1 = require("../../common/extHost.protocol.js");
const extHostNotebook_js_1 = require("../../common/extHostNotebook.js");
const notebookCommon_js_1 = require("../../../contrib/notebook/common/notebookCommon.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const extHostDocuments_js_1 = require("../../common/extHostDocuments.js");
const extHostCommands_js_1 = require("../../common/extHostCommands.js");
const extensions_js_1 = require("../../../services/extensions/common/extensions.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const event_js_1 = require("../../../../base/common/event.js");
const extHostNotebookDocuments_js_1 = require("../../common/extHostNotebookDocuments.js");
const proxyIdentifier_js_1 = require("../../../services/extensions/common/proxyIdentifier.js");
const buffer_js_1 = require("../../../../base/common/buffer.js");
const extHostFileSystemConsumer_js_1 = require("../../common/extHostFileSystemConsumer.js");
const extHostFileSystemInfo_js_1 = require("../../common/extHostFileSystemInfo.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const extHostSearch_js_1 = require("../../common/extHostSearch.js");
const extHostUriTransformerService_js_1 = require("../../common/extHostUriTransformerService.js");
suite('NotebookCell#Document', function () {
    let rpcProtocol;
    let notebook;
    let extHostDocumentsAndEditors;
    let extHostDocuments;
    let extHostNotebooks;
    let extHostNotebookDocuments;
    let extHostConsumerFileSystem;
    let extHostSearch;
    const notebookUri = uri_js_1.URI.parse('test:///notebook.file');
    const disposables = new lifecycle_js_1.DisposableStore();
    teardown(function () {
        disposables.clear();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(async function () {
        rpcProtocol = new testRPCProtocol_js_1.TestRPCProtocol();
        rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadCommands, new class extends (0, mock_js_1.mock)() {
            $registerCommand() { }
        });
        rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadNotebook, new class extends (0, mock_js_1.mock)() {
            async $registerNotebookSerializer() { }
            async $unregisterNotebookSerializer() { }
        });
        extHostDocumentsAndEditors = new extHostDocumentsAndEditors_js_1.ExtHostDocumentsAndEditors(rpcProtocol, new log_js_1.NullLogService());
        extHostDocuments = new extHostDocuments_js_1.ExtHostDocuments(rpcProtocol, extHostDocumentsAndEditors);
        extHostConsumerFileSystem = new extHostFileSystemConsumer_js_1.ExtHostConsumerFileSystem(rpcProtocol, new extHostFileSystemInfo_js_1.ExtHostFileSystemInfo());
        extHostSearch = new extHostSearch_js_1.ExtHostSearch(rpcProtocol, new extHostUriTransformerService_js_1.URITransformerService(null), new log_js_1.NullLogService());
        extHostNotebooks = new extHostNotebook_js_1.ExtHostNotebookController(rpcProtocol, new extHostCommands_js_1.ExtHostCommands(rpcProtocol, new log_js_1.NullLogService(), new class extends (0, mock_js_1.mock)() {
            onExtensionError() {
                return true;
            }
        }), extHostDocumentsAndEditors, extHostDocuments, extHostConsumerFileSystem, extHostSearch, new log_js_1.NullLogService());
        extHostNotebookDocuments = new extHostNotebookDocuments_js_1.ExtHostNotebookDocuments(extHostNotebooks);
        const reg = extHostNotebooks.registerNotebookSerializer(extensions_js_1.nullExtensionDescription, 'test', new class extends (0, mock_js_1.mock)() {
        });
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
                    viewType: 'test'
                }]
        }));
        extHostNotebooks.$acceptDocumentAndEditorsDelta(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ newActiveEditor: '_notebook_editor_0' }));
        notebook = extHostNotebooks.notebookDocuments[0];
        disposables.add(reg);
        disposables.add(notebook);
        disposables.add(extHostDocuments);
    });
    test('cell document is vscode.TextDocument', async function () {
        assert_1.default.strictEqual(notebook.apiNotebook.cellCount, 2);
        const [c1, c2] = notebook.apiNotebook.getCells();
        const d1 = extHostDocuments.getDocument(c1.document.uri);
        assert_1.default.ok(d1);
        assert_1.default.strictEqual(d1.languageId, c1.document.languageId);
        assert_1.default.strictEqual(d1.version, 1);
        const d2 = extHostDocuments.getDocument(c2.document.uri);
        assert_1.default.ok(d2);
        assert_1.default.strictEqual(d2.languageId, c2.document.languageId);
        assert_1.default.strictEqual(d2.version, 1);
    });
    test('cell document goes when notebook closes', async function () {
        const cellUris = [];
        for (const cell of notebook.apiNotebook.getCells()) {
            assert_1.default.ok(extHostDocuments.getDocument(cell.document.uri));
            cellUris.push(cell.document.uri.toString());
        }
        const removedCellUris = [];
        const reg = extHostDocuments.onDidRemoveDocument(doc => {
            removedCellUris.push(doc.uri.toString());
        });
        extHostNotebooks.$acceptDocumentAndEditorsDelta(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ removedDocuments: [notebook.uri] }));
        reg.dispose();
        assert_1.default.strictEqual(removedCellUris.length, 2);
        assert_1.default.deepStrictEqual(removedCellUris.sort(), cellUris.sort());
    });
    test('cell document is vscode.TextDocument after changing it', async function () {
        const p = new Promise((resolve, reject) => {
            disposables.add(extHostNotebookDocuments.onDidChangeNotebookDocument(e => {
                try {
                    assert_1.default.strictEqual(e.contentChanges.length, 1);
                    assert_1.default.strictEqual(e.contentChanges[0].addedCells.length, 2);
                    const [first, second] = e.contentChanges[0].addedCells;
                    const doc1 = extHostDocuments.getAllDocumentData().find(data => (0, resources_js_1.isEqual)(data.document.uri, first.document.uri));
                    assert_1.default.ok(doc1);
                    assert_1.default.strictEqual(doc1?.document === first.document, true);
                    const doc2 = extHostDocuments.getAllDocumentData().find(data => (0, resources_js_1.isEqual)(data.document.uri, second.document.uri));
                    assert_1.default.ok(doc2);
                    assert_1.default.strictEqual(doc2?.document === second.document, true);
                    resolve();
                }
                catch (err) {
                    reject(err);
                }
            }));
        });
        extHostNotebookDocuments.$acceptModelChanged(notebookUri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: notebook.apiNotebook.version + 1,
            rawEvents: [
                {
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ModelChange,
                    changes: [[0, 0, [{
                                    handle: 2,
                                    uri: notebookCommon_js_1.CellUri.generate(notebookUri, 2),
                                    source: ['Hello', 'World', 'Hello World!'],
                                    eol: '\n',
                                    language: 'test',
                                    cellKind: notebookCommon_js_1.CellKind.Code,
                                    outputs: [],
                                }, {
                                    handle: 3,
                                    uri: notebookCommon_js_1.CellUri.generate(notebookUri, 3),
                                    source: ['Hallo', 'Welt', 'Hallo Welt!'],
                                    eol: '\n',
                                    language: 'test',
                                    cellKind: notebookCommon_js_1.CellKind.Code,
                                    outputs: [],
                                }]]]
                }
            ]
        }), false);
        await p;
    });
    test('cell document stays open when notebook is still open', async function () {
        const docs = [];
        const addData = [];
        for (const cell of notebook.apiNotebook.getCells()) {
            const doc = extHostDocuments.getDocument(cell.document.uri);
            assert_1.default.ok(doc);
            assert_1.default.strictEqual(extHostDocuments.getDocument(cell.document.uri).isClosed, false);
            docs.push(doc);
            addData.push({
                EOL: '\n',
                isDirty: doc.isDirty,
                lines: doc.getText().split('\n'),
                languageId: doc.languageId,
                uri: doc.uri,
                versionId: doc.version,
                encoding: 'utf8'
            });
        }
        // this call happens when opening a document on the main side
        extHostDocumentsAndEditors.$acceptDocumentsAndEditorsDelta({ addedDocuments: addData });
        // this call happens when closing a document from the main side
        extHostDocumentsAndEditors.$acceptDocumentsAndEditorsDelta({ removedDocuments: docs.map(d => d.uri) });
        // notebook is still open -> cell documents stay open
        for (const cell of notebook.apiNotebook.getCells()) {
            assert_1.default.ok(extHostDocuments.getDocument(cell.document.uri));
            assert_1.default.strictEqual(extHostDocuments.getDocument(cell.document.uri).isClosed, false);
        }
        // close notebook -> docs are closed
        extHostNotebooks.$acceptDocumentAndEditorsDelta(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ removedDocuments: [notebook.uri] }));
        for (const cell of notebook.apiNotebook.getCells()) {
            assert_1.default.throws(() => extHostDocuments.getDocument(cell.document.uri));
        }
        for (const doc of docs) {
            assert_1.default.strictEqual(doc.isClosed, true);
        }
    });
    test('cell document goes when cell is removed', async function () {
        assert_1.default.strictEqual(notebook.apiNotebook.cellCount, 2);
        const [cell1, cell2] = notebook.apiNotebook.getCells();
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: 2,
            rawEvents: [
                {
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ModelChange,
                    changes: [[0, 1, []]]
                }
            ]
        }), false);
        assert_1.default.strictEqual(notebook.apiNotebook.cellCount, 1);
        assert_1.default.strictEqual(cell1.document.isClosed, true); // ref still alive!
        assert_1.default.strictEqual(cell2.document.isClosed, false);
        assert_1.default.throws(() => extHostDocuments.getDocument(cell1.document.uri));
    });
    test('cell#index', function () {
        assert_1.default.strictEqual(notebook.apiNotebook.cellCount, 2);
        const [first, second] = notebook.apiNotebook.getCells();
        assert_1.default.strictEqual(first.index, 0);
        assert_1.default.strictEqual(second.index, 1);
        // remove first cell
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: notebook.apiNotebook.version + 1,
            rawEvents: [{
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ModelChange,
                    changes: [[0, 1, []]]
                }]
        }), false);
        assert_1.default.strictEqual(notebook.apiNotebook.cellCount, 1);
        assert_1.default.strictEqual(second.index, 0);
        extHostNotebookDocuments.$acceptModelChanged(notebookUri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: notebook.apiNotebook.version + 1,
            rawEvents: [{
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ModelChange,
                    changes: [[0, 0, [{
                                    handle: 2,
                                    uri: notebookCommon_js_1.CellUri.generate(notebookUri, 2),
                                    source: ['Hello', 'World', 'Hello World!'],
                                    eol: '\n',
                                    language: 'test',
                                    cellKind: notebookCommon_js_1.CellKind.Code,
                                    outputs: [],
                                }, {
                                    handle: 3,
                                    uri: notebookCommon_js_1.CellUri.generate(notebookUri, 3),
                                    source: ['Hallo', 'Welt', 'Hallo Welt!'],
                                    eol: '\n',
                                    language: 'test',
                                    cellKind: notebookCommon_js_1.CellKind.Code,
                                    outputs: [],
                                }]]]
                }]
        }), false);
        assert_1.default.strictEqual(notebook.apiNotebook.cellCount, 3);
        assert_1.default.strictEqual(second.index, 2);
    });
    test('ERR MISSING extHostDocument for notebook cell: #116711', async function () {
        const p = event_js_1.Event.toPromise(extHostNotebookDocuments.onDidChangeNotebookDocument);
        // DON'T call this, make sure the cell-documents have not been created yet
        // assert.strictEqual(notebook.notebookDocument.cellCount, 2);
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: 100,
            rawEvents: [{
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ModelChange,
                    changes: [[0, 2, [{
                                    handle: 3,
                                    uri: notebookCommon_js_1.CellUri.generate(notebookUri, 3),
                                    source: ['### Heading'],
                                    eol: '\n',
                                    language: 'markdown',
                                    cellKind: notebookCommon_js_1.CellKind.Markup,
                                    outputs: [],
                                }, {
                                    handle: 4,
                                    uri: notebookCommon_js_1.CellUri.generate(notebookUri, 4),
                                    source: ['console.log("aaa")', 'console.log("bbb")'],
                                    eol: '\n',
                                    language: 'javascript',
                                    cellKind: notebookCommon_js_1.CellKind.Code,
                                    outputs: [],
                                }]]]
                }]
        }), false);
        assert_1.default.strictEqual(notebook.apiNotebook.cellCount, 2);
        const event = await p;
        assert_1.default.strictEqual(event.notebook === notebook.apiNotebook, true);
        assert_1.default.strictEqual(event.contentChanges.length, 1);
        assert_1.default.strictEqual(event.contentChanges[0].range.end - event.contentChanges[0].range.start, 2);
        assert_1.default.strictEqual(event.contentChanges[0].removedCells[0].document.isClosed, true);
        assert_1.default.strictEqual(event.contentChanges[0].removedCells[1].document.isClosed, true);
        assert_1.default.strictEqual(event.contentChanges[0].addedCells.length, 2);
        assert_1.default.strictEqual(event.contentChanges[0].addedCells[0].document.isClosed, false);
        assert_1.default.strictEqual(event.contentChanges[0].addedCells[1].document.isClosed, false);
    });
    test('Opening a notebook results in VS Code firing the event onDidChangeActiveNotebookEditor twice #118470', function () {
        let count = 0;
        disposables.add(extHostNotebooks.onDidChangeActiveNotebookEditor(() => count += 1));
        extHostNotebooks.$acceptDocumentAndEditorsDelta(new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            addedEditors: [{
                    documentUri: notebookUri,
                    id: '_notebook_editor_2',
                    selections: [{ start: 0, end: 1 }],
                    visibleRanges: [],
                    viewType: 'test'
                }]
        }));
        extHostNotebooks.$acceptDocumentAndEditorsDelta(new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            newActiveEditor: '_notebook_editor_2'
        }));
        assert_1.default.strictEqual(count, 1);
    });
    test('unset active notebook editor', function () {
        const editor = extHostNotebooks.activeNotebookEditor;
        assert_1.default.ok(editor !== undefined);
        extHostNotebooks.$acceptDocumentAndEditorsDelta(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ newActiveEditor: undefined }));
        assert_1.default.ok(extHostNotebooks.activeNotebookEditor === editor);
        extHostNotebooks.$acceptDocumentAndEditorsDelta(new proxyIdentifier_js_1.SerializableObjectWithBuffers({}));
        assert_1.default.ok(extHostNotebooks.activeNotebookEditor === editor);
        extHostNotebooks.$acceptDocumentAndEditorsDelta(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ newActiveEditor: null }));
        assert_1.default.ok(extHostNotebooks.activeNotebookEditor === undefined);
    });
    test('change cell language triggers onDidChange events', async function () {
        const first = notebook.apiNotebook.cellAt(0);
        assert_1.default.strictEqual(first.document.languageId, 'markdown');
        const removed = event_js_1.Event.toPromise(extHostDocuments.onDidRemoveDocument);
        const added = event_js_1.Event.toPromise(extHostDocuments.onDidAddDocument);
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: 12, rawEvents: [{
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ChangeCellLanguage,
                    index: 0,
                    language: 'fooLang'
                }]
        }), false);
        const removedDoc = await removed;
        const addedDoc = await added;
        assert_1.default.strictEqual(first.document.languageId, 'fooLang');
        assert_1.default.ok(removedDoc === addedDoc);
    });
    test('onDidChangeNotebook-event, cell changes', async function () {
        const p = event_js_1.Event.toPromise(extHostNotebookDocuments.onDidChangeNotebookDocument);
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: 12, rawEvents: [{
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ChangeCellMetadata,
                    index: 0,
                    metadata: { foo: 1 }
                }, {
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ChangeCellMetadata,
                    index: 1,
                    metadata: { foo: 2 },
                }, {
                    kind: notebookCommon_js_1.NotebookCellsChangeType.Output,
                    index: 1,
                    outputs: [
                        {
                            items: [{
                                    valueBytes: buffer_js_1.VSBuffer.fromByteArray([0, 2, 3]),
                                    mime: 'text/plain'
                                }],
                            outputId: '1'
                        }
                    ]
                }]
        }), false, undefined);
        const event = await p;
        assert_1.default.strictEqual(event.notebook === notebook.apiNotebook, true);
        assert_1.default.strictEqual(event.contentChanges.length, 0);
        assert_1.default.strictEqual(event.cellChanges.length, 2);
        const [first, second] = event.cellChanges;
        assert_1.default.deepStrictEqual(first.metadata, first.cell.metadata);
        assert_1.default.deepStrictEqual(first.executionSummary, undefined);
        assert_1.default.deepStrictEqual(first.outputs, undefined);
        assert_1.default.deepStrictEqual(first.document, undefined);
        assert_1.default.deepStrictEqual(second.outputs, second.cell.outputs);
        assert_1.default.deepStrictEqual(second.metadata, second.cell.metadata);
        assert_1.default.deepStrictEqual(second.executionSummary, undefined);
        assert_1.default.deepStrictEqual(second.document, undefined);
    });
    test('onDidChangeNotebook-event, notebook metadata', async function () {
        const p = event_js_1.Event.toPromise(extHostNotebookDocuments.onDidChangeNotebookDocument);
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({ versionId: 12, rawEvents: [] }), false, { foo: 2 });
        const event = await p;
        assert_1.default.strictEqual(event.notebook === notebook.apiNotebook, true);
        assert_1.default.strictEqual(event.contentChanges.length, 0);
        assert_1.default.strictEqual(event.cellChanges.length, 0);
        assert_1.default.deepStrictEqual(event.metadata, { foo: 2 });
    });
    test('onDidChangeNotebook-event, froozen data', async function () {
        const p = event_js_1.Event.toPromise(extHostNotebookDocuments.onDidChangeNotebookDocument);
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({ versionId: 12, rawEvents: [] }), false, { foo: 2 });
        const event = await p;
        assert_1.default.ok(Object.isFrozen(event));
        assert_1.default.ok(Object.isFrozen(event.cellChanges));
        assert_1.default.ok(Object.isFrozen(event.contentChanges));
        assert_1.default.ok(Object.isFrozen(event.notebook));
        assert_1.default.ok(!Object.isFrozen(event.metadata));
    });
    test('change cell language and onDidChangeNotebookDocument', async function () {
        const p = event_js_1.Event.toPromise(extHostNotebookDocuments.onDidChangeNotebookDocument);
        const first = notebook.apiNotebook.cellAt(0);
        assert_1.default.strictEqual(first.document.languageId, 'markdown');
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: 12,
            rawEvents: [{
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ChangeCellLanguage,
                    index: 0,
                    language: 'fooLang'
                }]
        }), false);
        const event = await p;
        assert_1.default.strictEqual(event.notebook === notebook.apiNotebook, true);
        assert_1.default.strictEqual(event.contentChanges.length, 0);
        assert_1.default.strictEqual(event.cellChanges.length, 1);
        const [cellChange] = event.cellChanges;
        assert_1.default.strictEqual(cellChange.cell === first, true);
        assert_1.default.ok(cellChange.document === first.document);
        assert_1.default.ok(cellChange.executionSummary === undefined);
        assert_1.default.ok(cellChange.metadata === undefined);
        assert_1.default.ok(cellChange.outputs === undefined);
    });
    test('change notebook cell document and onDidChangeNotebookDocument', async function () {
        const p = event_js_1.Event.toPromise(extHostNotebookDocuments.onDidChangeNotebookDocument);
        const first = notebook.apiNotebook.cellAt(0);
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: 12,
            rawEvents: [{
                    kind: notebookCommon_js_1.NotebookCellsChangeType.ChangeCellContent,
                    index: 0
                }]
        }), false);
        const event = await p;
        assert_1.default.strictEqual(event.notebook === notebook.apiNotebook, true);
        assert_1.default.strictEqual(event.contentChanges.length, 0);
        assert_1.default.strictEqual(event.cellChanges.length, 1);
        const [cellChange] = event.cellChanges;
        assert_1.default.strictEqual(cellChange.cell === first, true);
        assert_1.default.ok(cellChange.document === first.document);
        assert_1.default.ok(cellChange.executionSummary === undefined);
        assert_1.default.ok(cellChange.metadata === undefined);
        assert_1.default.ok(cellChange.outputs === undefined);
    });
    async function replaceOutputs(cellIndex, outputId, outputItems) {
        const changeEvent = event_js_1.Event.toPromise(extHostNotebookDocuments.onDidChangeNotebookDocument);
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: notebook.apiNotebook.version + 1,
            rawEvents: [{
                    kind: notebookCommon_js_1.NotebookCellsChangeType.Output,
                    index: cellIndex,
                    outputs: [{ outputId, items: outputItems }]
                }]
        }), false);
        await changeEvent;
    }
    async function appendOutputItem(cellIndex, outputId, outputItems) {
        const changeEvent = event_js_1.Event.toPromise(extHostNotebookDocuments.onDidChangeNotebookDocument);
        extHostNotebookDocuments.$acceptModelChanged(notebook.uri, new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            versionId: notebook.apiNotebook.version + 1,
            rawEvents: [{
                    kind: notebookCommon_js_1.NotebookCellsChangeType.OutputItem,
                    index: cellIndex,
                    append: true,
                    outputId,
                    outputItems
                }]
        }), false);
        await changeEvent;
    }
    test('Append multiple text/plain output items', async function () {
        await replaceOutputs(1, '1', [{ mime: 'text/plain', valueBytes: buffer_js_1.VSBuffer.fromString('foo') }]);
        await appendOutputItem(1, '1', [{ mime: 'text/plain', valueBytes: buffer_js_1.VSBuffer.fromString('bar') }]);
        await appendOutputItem(1, '1', [{ mime: 'text/plain', valueBytes: buffer_js_1.VSBuffer.fromString('baz') }]);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs.length, 1);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items.length, 3);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items[0].mime, 'text/plain');
        assert_1.default.strictEqual(buffer_js_1.VSBuffer.wrap(notebook.apiNotebook.cellAt(1).outputs[0].items[0].data).toString(), 'foo');
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items[1].mime, 'text/plain');
        assert_1.default.strictEqual(buffer_js_1.VSBuffer.wrap(notebook.apiNotebook.cellAt(1).outputs[0].items[1].data).toString(), 'bar');
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items[2].mime, 'text/plain');
        assert_1.default.strictEqual(buffer_js_1.VSBuffer.wrap(notebook.apiNotebook.cellAt(1).outputs[0].items[2].data).toString(), 'baz');
    });
    test('Append multiple stdout stream output items to an output with another mime', async function () {
        await replaceOutputs(1, '1', [{ mime: 'text/plain', valueBytes: buffer_js_1.VSBuffer.fromString('foo') }]);
        await appendOutputItem(1, '1', [{ mime: 'application/vnd.code.notebook.stdout', valueBytes: buffer_js_1.VSBuffer.fromString('bar') }]);
        await appendOutputItem(1, '1', [{ mime: 'application/vnd.code.notebook.stdout', valueBytes: buffer_js_1.VSBuffer.fromString('baz') }]);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs.length, 1);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items.length, 3);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items[0].mime, 'text/plain');
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items[1].mime, 'application/vnd.code.notebook.stdout');
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items[2].mime, 'application/vnd.code.notebook.stdout');
    });
    test('Compress multiple stdout stream output items', async function () {
        await replaceOutputs(1, '1', [{ mime: 'application/vnd.code.notebook.stdout', valueBytes: buffer_js_1.VSBuffer.fromString('foo') }]);
        await appendOutputItem(1, '1', [{ mime: 'application/vnd.code.notebook.stdout', valueBytes: buffer_js_1.VSBuffer.fromString('bar') }]);
        await appendOutputItem(1, '1', [{ mime: 'application/vnd.code.notebook.stdout', valueBytes: buffer_js_1.VSBuffer.fromString('baz') }]);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs.length, 1);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items.length, 1);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items[0].mime, 'application/vnd.code.notebook.stdout');
        assert_1.default.strictEqual(buffer_js_1.VSBuffer.wrap(notebook.apiNotebook.cellAt(1).outputs[0].items[0].data).toString(), 'foobarbaz');
    });
    test('Compress multiple stdout stream output items (with support for terminal escape code -> \u001b[A)', async function () {
        await replaceOutputs(1, '1', [{ mime: 'application/vnd.code.notebook.stdout', valueBytes: buffer_js_1.VSBuffer.fromString('\nfoo') }]);
        await appendOutputItem(1, '1', [{ mime: 'application/vnd.code.notebook.stdout', valueBytes: buffer_js_1.VSBuffer.fromString(`${String.fromCharCode(27)}[Abar`) }]);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs.length, 1);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items.length, 1);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items[0].mime, 'application/vnd.code.notebook.stdout');
        assert_1.default.strictEqual(buffer_js_1.VSBuffer.wrap(notebook.apiNotebook.cellAt(1).outputs[0].items[0].data).toString(), 'bar');
    });
    test('Compress multiple stdout stream output items (with support for terminal escape code -> \r character)', async function () {
        await replaceOutputs(1, '1', [{ mime: 'application/vnd.code.notebook.stdout', valueBytes: buffer_js_1.VSBuffer.fromString('foo') }]);
        await appendOutputItem(1, '1', [{ mime: 'application/vnd.code.notebook.stdout', valueBytes: buffer_js_1.VSBuffer.fromString(`\rbar`) }]);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs.length, 1);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items.length, 1);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items[0].mime, 'application/vnd.code.notebook.stdout');
        assert_1.default.strictEqual(buffer_js_1.VSBuffer.wrap(notebook.apiNotebook.cellAt(1).outputs[0].items[0].data).toString(), 'bar');
    });
    test('Compress multiple stderr stream output items', async function () {
        await replaceOutputs(1, '1', [{ mime: 'application/vnd.code.notebook.stderr', valueBytes: buffer_js_1.VSBuffer.fromString('foo') }]);
        await appendOutputItem(1, '1', [{ mime: 'application/vnd.code.notebook.stderr', valueBytes: buffer_js_1.VSBuffer.fromString('bar') }]);
        await appendOutputItem(1, '1', [{ mime: 'application/vnd.code.notebook.stderr', valueBytes: buffer_js_1.VSBuffer.fromString('baz') }]);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs.length, 1);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items.length, 1);
        assert_1.default.strictEqual(notebook.apiNotebook.cellAt(1).outputs[0].items[0].mime, 'application/vnd.code.notebook.stderr');
        assert_1.default.strictEqual(buffer_js_1.VSBuffer.wrap(notebook.apiNotebook.cellAt(1).outputs[0].items[0].data).toString(), 'foobarbaz');
    });
});
