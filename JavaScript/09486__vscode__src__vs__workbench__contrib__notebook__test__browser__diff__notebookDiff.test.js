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
const buffer_js_1 = require("../../../../../../base/common/buffer.js");
const cancellation_js_1 = require("../../../../../../base/common/cancellation.js");
const diff_js_1 = require("../../../../../../base/common/diff/diff.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const mime_js_1 = require("../../../../../../base/common/mime.js");
const mock_js_1 = require("../../../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const testConfigurationService_js_1 = require("../../../../../../platform/configuration/test/common/testConfigurationService.js");
const eventDispatcher_js_1 = require("../../../browser/diff/eventDispatcher.js");
const notebookDiffViewModel_js_1 = require("../../../browser/diff/notebookDiffViewModel.js");
const notebookCommon_js_1 = require("../../../common/notebookCommon.js");
const notebookService_js_1 = require("../../../common/notebookService.js");
const testNotebookEditor_js_1 = require("../testNotebookEditor.js");
class CellSequence {
    constructor(textModel) {
        this.textModel = textModel;
    }
    getElements() {
        const hashValue = new Int32Array(this.textModel.cells.length);
        for (let i = 0; i < this.textModel.cells.length; i++) {
            hashValue[i] = this.textModel.cells[i].getHashValue();
        }
        return hashValue;
    }
}
suite('NotebookDiff', () => {
    let disposables;
    let token;
    let eventDispatcher;
    let diffViewModel;
    let diffResult;
    let notebookEditorWorkerService;
    let heightCalculator;
    teardown(() => disposables.dispose());
    const configurationService = new testConfigurationService_js_1.TestConfigurationService({ notebook: { diff: { ignoreMetadata: true } } });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
        const cancellation = disposables.add(new cancellation_js_1.CancellationTokenSource());
        eventDispatcher = disposables.add(new eventDispatcher_js_1.NotebookDiffEditorEventDispatcher());
        token = cancellation.token;
        notebookEditorWorkerService = new class extends (0, mock_js_1.mock)() {
            computeDiff() { return Promise.resolve({ cellsDiff: diffResult, metadataChanged: false }); }
        };
        heightCalculator = new class extends (0, mock_js_1.mock)() {
            diffAndComputeHeight() { return Promise.resolve(0); }
            computeHeightFromLines(_lineCount) {
                return 0;
            }
        };
    });
    async function verifyChangeEventIsNotFired(diffViewModel) {
        let eventArgs = undefined;
        disposables.add(diffViewModel.onDidChangeItems(e => eventArgs = e));
        await diffViewModel.computeDiff(token);
        assert_1.default.strictEqual(eventArgs, undefined);
    }
    test('diff different source', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
        ], [
            ['y', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
        ], async (model, disposables, accessor) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            diffResult = diff.ComputeDiff(false);
            assert_1.default.strictEqual(diffResult.changes.length, 1);
            assert_1.default.deepStrictEqual(diffResult.changes.map(change => ({
                originalStart: change.originalStart,
                originalLength: change.originalLength,
                modifiedStart: change.modifiedStart,
                modifiedLength: change.modifiedLength
            })), [{
                    originalStart: 0,
                    originalLength: 1,
                    modifiedStart: 0,
                    modifiedLength: 1
                }]);
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(diffViewModel.items.length, 1);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'modified');
        });
    });
    test('No changes when re-computing diff with the same source', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
        ], [
            ['y', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
        ], async (model, disposables, accessor) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            diffResult = diff.ComputeDiff(false);
            assert_1.default.strictEqual(diffResult.changes.length, 1);
            assert_1.default.deepStrictEqual(diffResult.changes.map(change => ({
                originalStart: change.originalStart,
                originalLength: change.originalLength,
                modifiedStart: change.modifiedStart,
                modifiedLength: change.modifiedLength
            })), [{
                    originalStart: 0,
                    originalLength: 1,
                    modifiedStart: 0,
                    modifiedLength: 1
                }]);
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            await diffViewModel.computeDiff(token);
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
    test('diff different output', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([5])) }] }], { metadata: { collapsed: false }, executionOrder: 5 }],
            ['', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}]
        ], [
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
            ['', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}]
        ], async (model, disposables, accessor) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            diffResult = diff.ComputeDiff(false);
            assert_1.default.strictEqual(diffResult.changes.length, 1);
            assert_1.default.deepStrictEqual(diffResult.changes.map(change => ({
                originalStart: change.originalStart,
                originalLength: change.originalLength,
                modifiedStart: change.modifiedStart,
                modifiedLength: change.modifiedLength
            })), [{
                    originalStart: 0,
                    originalLength: 1,
                    modifiedStart: 0,
                    modifiedLength: 1
                }]);
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            let eventArgs = undefined;
            disposables.add(diffViewModel.onDidChangeItems(e => eventArgs = e));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(diffViewModel.items.length, 2);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'modified');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'placeholder');
            diffViewModel.items[1].showHiddenCells();
            assert_1.default.strictEqual(diffViewModel.items.length, 2);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'modified');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'unchanged');
            assert_1.default.deepStrictEqual(eventArgs, { start: 1, deleteCount: 1, elements: [diffViewModel.items[1]] });
            diffViewModel.items[1].hideUnchangedCells();
            assert_1.default.strictEqual(diffViewModel.items.length, 2);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'modified');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'placeholder');
            assert_1.default.deepStrictEqual(eventArgs, { start: 1, deleteCount: 1, elements: [diffViewModel.items[1]] });
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
    test('diff test small source', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['123456789', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}]
        ], [
            ['987654321', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
        ], async (model, disposables, accessor) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            diffResult = diff.ComputeDiff(false);
            assert_1.default.strictEqual(diffResult.changes.length, 1);
            assert_1.default.deepStrictEqual(diffResult.changes.map(change => ({
                originalStart: change.originalStart,
                originalLength: change.originalLength,
                modifiedStart: change.modifiedStart,
                modifiedLength: change.modifiedLength
            })), [{
                    originalStart: 0,
                    originalLength: 1,
                    modifiedStart: 0,
                    modifiedLength: 1
                }]);
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(diffViewModel.items.length, 1);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'modified');
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
    test('diff test data single cell', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            [[
                    '# This version has a bug\n',
                    'def mult(a, b):\n',
                    '    return a / b'
                ].join(''), 'javascript', notebookCommon_js_1.CellKind.Code, [], {}]
        ], [
            [[
                    'def mult(a, b):\n',
                    '    \'This version is debugged.\'\n',
                    '    return a * b'
                ].join(''), 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
        ], async (model, disposables, accessor) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            diffResult = diff.ComputeDiff(false);
            assert_1.default.strictEqual(diffResult.changes.length, 1);
            assert_1.default.deepStrictEqual(diffResult.changes.map(change => ({
                originalStart: change.originalStart,
                originalLength: change.originalLength,
                modifiedStart: change.modifiedStart,
                modifiedLength: change.modifiedLength
            })), [{
                    originalStart: 0,
                    originalLength: 1,
                    modifiedStart: 0,
                    modifiedLength: 1
                }]);
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(diffViewModel.items.length, 1);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'modified');
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
    test('diff foo/foe', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            [['def foe(x, y):\n', '    return x + y\n', 'foe(3, 2)'].join(''), 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([6])) }] }], { metadata: { collapsed: false }, executionOrder: 5 }],
            [['def foo(x, y):\n', '    return x * y\n', 'foo(1, 2)'].join(''), 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([2])) }] }], { metadata: { collapsed: false }, executionOrder: 6 }],
            ['', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}]
        ], [
            [['def foo(x, y):\n', '    return x * y\n', 'foo(1, 2)'].join(''), 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([6])) }] }], { metadata: { collapsed: false }, executionOrder: 5 }],
            [['def foe(x, y):\n', '    return x + y\n', 'foe(3, 2)'].join(''), 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([2])) }] }], { metadata: { collapsed: false }, executionOrder: 6 }],
            ['', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}]
        ], async (model, disposables, accessor) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            diffResult = diff.ComputeDiff(false);
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            let eventArgs = undefined;
            disposables.add(diffViewModel.onDidChangeItems(e => eventArgs = e));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(diffViewModel.items.length, 3);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'modified');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'modified');
            assert_1.default.strictEqual(diffViewModel.items[2].type, 'placeholder');
            diffViewModel.items[2].showHiddenCells();
            assert_1.default.strictEqual(diffViewModel.items[2].type, 'unchanged');
            assert_1.default.deepStrictEqual(eventArgs, { start: 2, deleteCount: 1, elements: [diffViewModel.items[2]] });
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
    test('diff markdown', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['This is a test notebook with only markdown cells', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['Lorem ipsum dolor sit amet', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['In other news', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], [
            ['This is a test notebook with markdown cells only', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['Lorem ipsum dolor sit amet', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['In the news', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], async (model, disposables, accessor) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            diffResult = diff.ComputeDiff(false);
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            let eventArgs = undefined;
            disposables.add(diffViewModel.onDidChangeItems(e => eventArgs = e));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(diffViewModel.items.length, 3);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'modified');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'placeholder');
            assert_1.default.strictEqual(diffViewModel.items[2].type, 'modified');
            diffViewModel.items[1].showHiddenCells();
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'unchanged');
            assert_1.default.deepStrictEqual(eventArgs, { start: 1, deleteCount: 1, elements: [diffViewModel.items[1]] });
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
    test('diff insert', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['var a = 1;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var b = 2;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}]
        ], [
            ['var h = 8;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var a = 1;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var b = 2;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}]
        ], async (model, disposables, accessor) => {
            diffResult = {
                changes: [{
                        originalStart: 0,
                        originalLength: 0,
                        modifiedStart: 0,
                        modifiedLength: 1
                    }],
                quitEarly: false
            };
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            let eventArgs;
            disposables.add(diffViewModel.onDidChangeItems(e => eventArgs = e));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(eventArgs?.firstChangeIndex, 0);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'insert');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'placeholder');
            diffViewModel.items[1].showHiddenCells();
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[2].type, 'unchanged');
            assert_1.default.deepStrictEqual(eventArgs, { start: 1, deleteCount: 1, elements: [diffViewModel.items[1], diffViewModel.items[2]] });
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
    test('diff insert 2', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['var a = 1;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var b = 2;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var c = 3;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var d = 4;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var e = 5;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var f = 6;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var g = 7;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
        ], [
            ['var h = 8;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var a = 1;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var b = 2;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var c = 3;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var d = 4;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var e = 5;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var f = 6;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var g = 7;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
        ], async (model, disposables, accessor) => {
            const eventDispatcher = disposables.add(new eventDispatcher_js_1.NotebookDiffEditorEventDispatcher());
            diffResult = {
                changes: [{
                        originalStart: 0,
                        originalLength: 0,
                        modifiedStart: 0,
                        modifiedLength: 1
                    }, {
                        originalStart: 0,
                        originalLength: 6,
                        modifiedStart: 1,
                        modifiedLength: 6
                    }],
                quitEarly: false
            };
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            let eventArgs;
            disposables.add(diffViewModel.onDidChangeItems(e => eventArgs = e));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(eventArgs?.firstChangeIndex, 0);
            assert_1.default.strictEqual(diffViewModel.items.length, 2);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'insert');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'placeholder');
            diffViewModel.items[1].showHiddenCells();
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[2].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[3].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[4].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[5].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[6].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[7].type, 'unchanged');
            assert_1.default.deepStrictEqual(eventArgs, { start: 1, deleteCount: 1, elements: diffViewModel.items.slice(1) });
            diffViewModel.items[1].hideUnchangedCells();
            assert_1.default.strictEqual(diffViewModel.items.length, 2);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'insert');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'placeholder');
            assert_1.default.deepStrictEqual(eventArgs, { start: 1, deleteCount: 7, elements: [diffViewModel.items[1]] });
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
    test('diff insert 3', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['var a = 1;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var b = 2;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var c = 3;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var d = 4;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var e = 5;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var f = 6;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var g = 7;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
        ], [
            ['var a = 1;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var b = 2;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var c = 3;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var d = 4;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var h = 8;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var e = 5;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var f = 6;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var g = 7;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
        ], async (model, disposables, accessor) => {
            diffResult = {
                changes: [{
                        originalStart: 4,
                        originalLength: 0,
                        modifiedStart: 4,
                        modifiedLength: 1
                    }],
                quitEarly: false
            };
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            let eventArgs = undefined;
            disposables.add(diffViewModel.onDidChangeItems(e => eventArgs = e));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'placeholder');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'insert');
            assert_1.default.strictEqual(diffViewModel.items[2].type, 'placeholder');
            diffViewModel.items[0].showHiddenCells();
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[2].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[3].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[4].type, 'insert');
            assert_1.default.strictEqual(diffViewModel.items[5].type, 'placeholder');
            assert_1.default.deepStrictEqual(eventArgs, { start: 0, deleteCount: 1, elements: diffViewModel.items.slice(0, 4) });
            diffViewModel.items[5].showHiddenCells();
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[2].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[3].type, 'unchanged');
            assert_1.default.strictEqual(diffViewModel.items[4].type, 'insert');
            assert_1.default.strictEqual(diffViewModel.items[5].type, 'unchanged');
            assert_1.default.deepStrictEqual(eventArgs, { start: 5, deleteCount: 1, elements: diffViewModel.items.slice(5) });
            diffViewModel.items[0].hideUnchangedCells();
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'placeholder');
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'insert');
            assert_1.default.strictEqual(diffViewModel.items[2].type, 'unchanged');
            assert_1.default.deepStrictEqual(eventArgs, { start: 0, deleteCount: 4, elements: diffViewModel.items.slice(0, 1) });
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
    test('LCS', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['# Description', 'markdown', notebookCommon_js_1.CellKind.Markup, [], { metadata: {} }],
            ['x = 3', 'javascript', notebookCommon_js_1.CellKind.Code, [], { metadata: { collapsed: true }, executionOrder: 1 }],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 1 }],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [], { metadata: { collapsed: false } }]
        ], [
            ['# Description', 'markdown', notebookCommon_js_1.CellKind.Markup, [], { metadata: {} }],
            ['x = 3', 'javascript', notebookCommon_js_1.CellKind.Code, [], { metadata: { collapsed: true }, executionOrder: 1 }],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [], { metadata: { collapsed: false } }],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 1 }]
        ], async (model) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            const diffResult = diff.ComputeDiff(false);
            assert_1.default.deepStrictEqual(diffResult.changes.map(change => ({
                originalStart: change.originalStart,
                originalLength: change.originalLength,
                modifiedStart: change.modifiedStart,
                modifiedLength: change.modifiedLength
            })), [{
                    originalStart: 2,
                    originalLength: 0,
                    modifiedStart: 2,
                    modifiedLength: 1
                }, {
                    originalStart: 3,
                    originalLength: 1,
                    modifiedStart: 4,
                    modifiedLength: 0
                }]);
        });
    });
    test('LCS 2', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['# Description', 'markdown', notebookCommon_js_1.CellKind.Markup, [], { metadata: {} }],
            ['x = 3', 'javascript', notebookCommon_js_1.CellKind.Code, [], { metadata: { collapsed: true }, executionOrder: 1 }],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 1 }],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [], { metadata: { collapsed: false } }],
            ['x = 5', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([5])) }] }], {}],
        ], [
            ['# Description', 'markdown', notebookCommon_js_1.CellKind.Markup, [], { metadata: {} }],
            ['x = 3', 'javascript', notebookCommon_js_1.CellKind.Code, [], { metadata: { collapsed: true }, executionOrder: 1 }],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [], { metadata: { collapsed: false } }],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 1 }],
            ['x = 5', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([5])) }] }], {}],
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
        ], async (model) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            const diffResult = diff.ComputeDiff(false);
            (0, notebookDiffViewModel_js_1.prettyChanges)(model.original.notebook, model.modified.notebook, diffResult);
            assert_1.default.deepStrictEqual(diffResult.changes.map(change => ({
                originalStart: change.originalStart,
                originalLength: change.originalLength,
                modifiedStart: change.modifiedStart,
                modifiedLength: change.modifiedLength
            })), [{
                    originalStart: 2,
                    originalLength: 0,
                    modifiedStart: 2,
                    modifiedLength: 1
                }, {
                    originalStart: 3,
                    originalLength: 1,
                    modifiedStart: 4,
                    modifiedLength: 0
                }, {
                    originalStart: 5,
                    originalLength: 0,
                    modifiedStart: 5,
                    modifiedLength: 1
                }, {
                    originalStart: 6,
                    originalLength: 1,
                    modifiedStart: 7,
                    modifiedLength: 0
                }]);
        });
    });
    test('LCS 3', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['var a = 1;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var b = 2;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var c = 3;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var d = 4;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var e = 5;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var f = 6;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var g = 7;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
        ], [
            ['var a = 1;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var b = 2;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var c = 3;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var d = 4;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var h = 8;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var e = 5;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var f = 6;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
            ['var g = 7;', 'javascript', notebookCommon_js_1.CellKind.Code, [], {}],
        ], async (model) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            const diffResult = diff.ComputeDiff(false);
            (0, notebookDiffViewModel_js_1.prettyChanges)(model.original.notebook, model.modified.notebook, diffResult);
            assert_1.default.deepStrictEqual(diffResult.changes.map(change => ({
                originalStart: change.originalStart,
                originalLength: change.originalLength,
                modifiedStart: change.modifiedStart,
                modifiedLength: change.modifiedLength
            })), [{
                    originalStart: 4,
                    originalLength: 0,
                    modifiedStart: 4,
                    modifiedLength: 1
                }]);
        });
    });
    test('diff output', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
            ['y', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([4])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
        ], [
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
            ['y', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([5])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
        ], async (model, disposables, accessor) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            diffResult = diff.ComputeDiff(false);
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(diffViewModel.items.length, 2);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'placeholder');
            diffViewModel.items[0].showHiddenCells();
            assert_1.default.strictEqual(diffViewModel.items[0].checkIfOutputsModified(), false);
            assert_1.default.strictEqual(diffViewModel.items[1].type, 'modified');
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
    test('diff output fast check', async () => {
        await (0, testNotebookEditor_js_1.withTestNotebookDiffModel)([
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
            ['y', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([4])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
        ], [
            ['x', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([3])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
            ['y', 'javascript', notebookCommon_js_1.CellKind.Code, [{ outputId: 'someOtherId', outputs: [{ mime: mime_js_1.Mimes.text, data: buffer_js_1.VSBuffer.wrap(new Uint8Array([5])) }] }], { metadata: { collapsed: false }, executionOrder: 3 }],
        ], async (model, disposables, accessor) => {
            const diff = new diff_js_1.LcsDiff(new CellSequence(model.original.notebook), new CellSequence(model.modified.notebook));
            diffResult = diff.ComputeDiff(false);
            diffViewModel = disposables.add(new notebookDiffViewModel_js_1.NotebookDiffViewModel(model, notebookEditorWorkerService, configurationService, eventDispatcher, accessor.get(notebookService_js_1.INotebookService), heightCalculator, undefined));
            await diffViewModel.computeDiff(token);
            assert_1.default.strictEqual(diffViewModel.items.length, 2);
            assert_1.default.strictEqual(diffViewModel.items[0].type, 'placeholder');
            diffViewModel.items[0].showHiddenCells();
            assert_1.default.strictEqual(diffViewModel.items[0].original.textModel.equal(diffViewModel.items[0].modified.textModel), true);
            assert_1.default.strictEqual(diffViewModel.items[1].original.textModel.equal(diffViewModel.items[1].modified.textModel), false);
            await verifyChangeEventIsNotFired(diffViewModel);
        });
    });
});
