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
const notebookCommon_js_1 = require("../../common/notebookCommon.js");
const testNotebookEditor_js_1 = require("./testNotebookEditor.js");
const undoRedo_js_1 = require("../../../../../platform/undoRedo/common/undoRedo.js");
const foldingModel_js_1 = require("../../browser/viewModel/foldingModel.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
suite('Notebook Folding', () => {
    let disposables;
    let instantiationService;
    teardown(() => disposables.dispose());
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
        instantiationService = (0, testNotebookEditor_js_1.setupInstantiationService)(disposables);
        instantiationService.spy(undoRedo_js_1.IUndoRedoService, 'pushElement');
    });
    test('Folding based on markdown cells', async function () {
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingController = ds.add(new foldingModel_js_1.FoldingModel());
            foldingController.attachViewModel(viewModel);
            assert_1.default.strictEqual(foldingController.regions.findRange(1), 0);
            assert_1.default.strictEqual(foldingController.regions.findRange(2), 0);
            assert_1.default.strictEqual(foldingController.regions.findRange(3), 1);
            assert_1.default.strictEqual(foldingController.regions.findRange(4), 1);
            assert_1.default.strictEqual(foldingController.regions.findRange(5), 1);
            assert_1.default.strictEqual(foldingController.regions.findRange(6), 2);
            assert_1.default.strictEqual(foldingController.regions.findRange(7), 2);
        });
    });
    test('Folding not based on code cells', async function () {
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# comment 1', 'python', notebookCommon_js_1.CellKind.Code, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3\n```\n## comment 2\n```', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 4', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'python', notebookCommon_js_1.CellKind.Code, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingController = ds.add(new foldingModel_js_1.FoldingModel());
            foldingController.attachViewModel(viewModel);
            assert_1.default.strictEqual(foldingController.regions.findRange(1), 0);
            assert_1.default.strictEqual(foldingController.regions.findRange(2), 0);
            assert_1.default.strictEqual(foldingController.regions.findRange(3), 0);
            assert_1.default.strictEqual(foldingController.regions.findRange(4), 0);
            assert_1.default.strictEqual(foldingController.regions.findRange(5), 0);
            assert_1.default.strictEqual(foldingController.regions.findRange(6), 0);
            assert_1.default.strictEqual(foldingController.regions.findRange(7), 1);
            assert_1.default.strictEqual(foldingController.regions.findRange(8), 1);
        });
    });
    test('Top level header in a cell wins', async function () {
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.1\n# header3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingController = ds.add(new foldingModel_js_1.FoldingModel());
            foldingController.attachViewModel(viewModel);
            assert_1.default.strictEqual(foldingController.regions.findRange(1), 0);
            assert_1.default.strictEqual(foldingController.regions.findRange(2), 0);
            assert_1.default.strictEqual(foldingController.regions.getEndLineNumber(0), 2);
            assert_1.default.strictEqual(foldingController.regions.findRange(3), 1);
            assert_1.default.strictEqual(foldingController.regions.findRange(4), 1);
            assert_1.default.strictEqual(foldingController.regions.findRange(5), 1);
            assert_1.default.strictEqual(foldingController.regions.getEndLineNumber(1), 7);
            assert_1.default.strictEqual(foldingController.regions.findRange(6), 2);
            assert_1.default.strictEqual(foldingController.regions.findRange(7), 2);
            assert_1.default.strictEqual(foldingController.regions.getEndLineNumber(2), 7);
        });
    });
    test('Folding', async function () {
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingModel = ds.add(new foldingModel_js_1.FoldingModel());
            foldingModel.attachViewModel(viewModel);
            (0, foldingModel_js_1.updateFoldingStateAtIndex)(foldingModel, 0, true);
            viewModel.updateFoldingRanges(foldingModel.regions);
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 1, end: 6 }
            ]);
        });
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingModel = ds.add(new foldingModel_js_1.FoldingModel());
            foldingModel.attachViewModel(viewModel);
            (0, foldingModel_js_1.updateFoldingStateAtIndex)(foldingModel, 2, true);
            viewModel.updateFoldingRanges(foldingModel.regions);
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 3, end: 4 }
            ]);
        });
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingModel = ds.add(new foldingModel_js_1.FoldingModel());
            foldingModel.attachViewModel(viewModel);
            (0, foldingModel_js_1.updateFoldingStateAtIndex)(foldingModel, 2, true);
            viewModel.updateFoldingRanges(foldingModel.regions);
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 3, end: 6 }
            ]);
        });
    });
    test('Nested Folding', async function () {
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingModel = ds.add(new foldingModel_js_1.FoldingModel());
            foldingModel.attachViewModel(viewModel);
            (0, foldingModel_js_1.updateFoldingStateAtIndex)(foldingModel, 0, true);
            viewModel.updateFoldingRanges(foldingModel.regions);
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 1, end: 1 }
            ]);
            (0, foldingModel_js_1.updateFoldingStateAtIndex)(foldingModel, 5, true);
            (0, foldingModel_js_1.updateFoldingStateAtIndex)(foldingModel, 2, true);
            viewModel.updateFoldingRanges(foldingModel.regions);
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 1, end: 1 },
                { start: 3, end: 6 }
            ]);
            (0, foldingModel_js_1.updateFoldingStateAtIndex)(foldingModel, 2, false);
            viewModel.updateFoldingRanges(foldingModel.regions);
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 1, end: 1 },
                { start: 6, end: 6 }
            ]);
            // viewModel.insertCell(7, new TestCell(viewModel.viewType, 7, ['var c = 8;'], 'markdown', CellKind.Code, []), true);
            // assert.deepStrictEqual(viewModel.getHiddenRanges(), [
            // 	{ start: 1, end: 1 },
            // 	{ start: 6, end: 7 }
            // ]);
            // viewModel.insertCell(1, new TestCell(viewModel.viewType, 8, ['var c = 9;'], 'markdown', CellKind.Code, []), true);
            // assert.deepStrictEqual(viewModel.getHiddenRanges(), [
            // 	// the first collapsed range is now expanded as we insert content into it.
            // 	// { start: 1,},
            // 	{ start: 7, end: 8 }
            // ]);
        });
    });
    test('Folding Memento', async function () {
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingModel = ds.add(new foldingModel_js_1.FoldingModel());
            foldingModel.attachViewModel(viewModel);
            foldingModel.applyMemento([{ start: 2, end: 6 }]);
            viewModel.updateFoldingRanges(foldingModel.regions);
            // Note that hidden ranges !== folding ranges
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 3, end: 6 }
            ]);
        });
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingModel = ds.add(new foldingModel_js_1.FoldingModel());
            foldingModel.attachViewModel(viewModel);
            foldingModel.applyMemento([
                { start: 5, end: 6 },
                { start: 10, end: 11 },
            ]);
            viewModel.updateFoldingRanges(foldingModel.regions);
            // Note that hidden ranges !== folding ranges
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 6, end: 6 },
                { start: 11, end: 11 }
            ]);
        });
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingModel = ds.add(new foldingModel_js_1.FoldingModel());
            foldingModel.attachViewModel(viewModel);
            foldingModel.applyMemento([
                { start: 5, end: 6 },
                { start: 7, end: 11 },
            ]);
            viewModel.updateFoldingRanges(foldingModel.regions);
            // Note that hidden ranges !== folding ranges
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 6, end: 6 },
                { start: 8, end: 11 }
            ]);
        });
    });
    test('View Index', async function () {
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingModel = ds.add(new foldingModel_js_1.FoldingModel());
            foldingModel.attachViewModel(viewModel);
            foldingModel.applyMemento([{ start: 2, end: 6 }]);
            viewModel.updateFoldingRanges(foldingModel.regions);
            // Note that hidden ranges !== folding ranges
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 3, end: 6 }
            ]);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(1), 2);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(2), 7);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(3), 7);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(4), 7);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(5), 7);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(6), 7);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(7), 8);
        });
        await (0, testNotebookEditor_js_1.withTestNotebook)([
            ['# header 1', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['# header 2.1\n', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['body 3', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['## header 2.2', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
            ['var e = 7;', 'markdown', notebookCommon_js_1.CellKind.Markup, [], {}],
        ], (editor, viewModel, ds) => {
            const foldingModel = ds.add(new foldingModel_js_1.FoldingModel());
            foldingModel.attachViewModel(viewModel);
            foldingModel.applyMemento([
                { start: 5, end: 6 },
                { start: 10, end: 11 },
            ]);
            viewModel.updateFoldingRanges(foldingModel.regions);
            // Note that hidden ranges !== folding ranges
            assert_1.default.deepStrictEqual(viewModel.getHiddenRanges(), [
                { start: 6, end: 6 },
                { start: 11, end: 11 }
            ]);
            // folding ranges
            // [5, 6]
            // [10, 11]
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(4), 5);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(5), 7);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(6), 7);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(9), 10);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(10), 12);
            assert_1.default.strictEqual(viewModel.getNextVisibleCellIndex(11), 12);
        });
    });
});
