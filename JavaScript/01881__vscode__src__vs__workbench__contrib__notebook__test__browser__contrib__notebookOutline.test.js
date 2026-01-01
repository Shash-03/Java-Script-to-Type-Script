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
const testNotebookEditor_js_1 = require("../testNotebookEditor.js");
const outline_js_1 = require("../../../../../services/outline/browser/outline.js");
const themeService_js_1 = require("../../../../../../platform/theme/common/themeService.js");
const mock_js_1 = require("../../../../../../base/test/common/mock.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const editorService_js_1 = require("../../../../../services/editor/common/editorService.js");
const markers_js_1 = require("../../../../../../platform/markers/common/markers.js");
const markerService_js_1 = require("../../../../../../platform/markers/common/markerService.js");
const notebookCommon_js_1 = require("../../../common/notebookCommon.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const notebookOutline_js_1 = require("../../../browser/contrib/outline/notebookOutline.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const languageFeatures_js_1 = require("../../../../../../editor/common/services/languageFeatures.js");
const languageFeaturesService_js_1 = require("../../../../../../editor/common/services/languageFeaturesService.js");
const cancellation_js_1 = require("../../../../../../base/common/cancellation.js");
const notebookOutlineEntryFactory_js_1 = require("../../../browser/viewModel/notebookOutlineEntryFactory.js");
suite('Notebook Outline', function () {
    let disposables;
    let instantiationService;
    let symbolsCached;
    teardown(() => disposables.dispose());
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        symbolsCached = false;
        disposables = new lifecycle_js_1.DisposableStore();
        instantiationService = (0, testNotebookEditor_js_1.setupInstantiationService)(disposables);
        instantiationService.set(editorService_js_1.IEditorService, new class extends (0, mock_js_1.mock)() {
        });
        instantiationService.set(languageFeatures_js_1.ILanguageFeaturesService, new languageFeaturesService_js_1.LanguageFeaturesService());
        instantiationService.set(markers_js_1.IMarkerService, disposables.add(new markerService_js_1.MarkerService()));
        instantiationService.set(themeService_js_1.IThemeService, new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.onDidFileIconThemeChange = event_js_1.Event.None;
            }
            getFileIconTheme() {
                return { hasFileIcons: true, hasFolderIcons: true, hidesExplorerArrows: false };
            }
        });
    });
    async function withNotebookOutline(cells, target, callback) {
        return (0, testNotebookEditor_js_1.withTestNotebook)(cells, async (editor) => {
            if (!editor.hasModel()) {
                assert_1.default.ok(false, 'MUST have active text editor');
            }
            const notebookEditorPane = new class extends (0, mock_js_1.mock)() {
                constructor() {
                    super(...arguments);
                    this.onDidChangeModel = event_js_1.Event.None;
                    this.onDidChangeSelection = event_js_1.Event.None;
                }
                getControl() {
                    return editor;
                }
            };
            const testOutlineEntryFactory = instantiationService.createInstance(notebookOutlineEntryFactory_js_1.NotebookOutlineEntryFactory);
            testOutlineEntryFactory.cacheSymbols = async () => { symbolsCached = true; };
            instantiationService.stub(notebookOutlineEntryFactory_js_1.INotebookOutlineEntryFactory, testOutlineEntryFactory);
            const outline = await instantiationService.createInstance(notebookOutline_js_1.NotebookOutlineCreator).createOutline(notebookEditorPane, target, cancellation_js_1.CancellationToken.None);
            disposables.add(outline);
            return callback(outline, editor);
        });
    }
    test('basic', async function () {
        await withNotebookOutline([], outline_js_1.OutlineTarget.OutlinePane, outline => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements(), []);
        });
    });
    test('special characters in heading', async function () {
        await withNotebookOutline([
            ['# Hellö & Hällo', 'md', notebookCommon_js_1.CellKind.Markup]
        ], outline_js_1.OutlineTarget.OutlinePane, outline => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements().length, 1);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[0].label, 'Hellö & Hällo');
        });
        await withNotebookOutline([
            ['# bo<i>ld</i>', 'md', notebookCommon_js_1.CellKind.Markup]
        ], outline_js_1.OutlineTarget.OutlinePane, outline => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements().length, 1);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[0].label, 'bold');
        });
    });
    test('Notebook falsely detects "empty cells"', async function () {
        await withNotebookOutline([
            ['  的时代   ', 'md', notebookCommon_js_1.CellKind.Markup]
        ], outline_js_1.OutlineTarget.OutlinePane, (outline, notebookEditor) => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements().length, 1);
            assert_1.default.deepStrictEqual(outline.entries[0].label, '的时代', `cell content: ${notebookEditor.cellAt(0).model.getValue()} did not show up correctly in outline label. \n Cell text buffer line 1: ${outline.entries[0].cell.textBuffer.getLineContent(1)}`);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[0].label, '的时代', `cell content: ${notebookEditor.cellAt(0).model.getValue()} did not show up correctly in quickpick entry label. \n Cell text buffer line 1: ${outline.entries[0].cell.textBuffer.getLineContent(1)}`);
        });
        await withNotebookOutline([
            ['   ', 'md', notebookCommon_js_1.CellKind.Markup]
        ], outline_js_1.OutlineTarget.OutlinePane, (outline, notebookEditor) => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements().length, 1);
            assert_1.default.deepStrictEqual(outline.entries[0].label, 'empty cell', `cell content: ${notebookEditor.cellAt(0).model.getValue()} did not show up as an empty cell in outline label. \n Cell text buffer line 1: ${outline.entries[0].cell.textBuffer.getLineContent(1)}`);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[0].label, 'empty cell', `cell content: ${notebookEditor.cellAt(0).model.getValue()} did not show up as an empty cell in quickpick entry label. \n Cell text buffer line 1: ${outline.entries[0].cell.textBuffer.getLineContent(1)}`);
        });
        await withNotebookOutline([
            ['+++++[]{}--)(0  ', 'md', notebookCommon_js_1.CellKind.Markup]
        ], outline_js_1.OutlineTarget.OutlinePane, (outline, notebookEditor) => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements().length, 1);
            assert_1.default.deepStrictEqual(outline.entries[0].label, '+++++[]{}--)(0', `cell content: ${notebookEditor.cellAt(0).model.getValue()} did not show up correctly in outline label. \n Cell text buffer line 1: ${outline.entries[0].cell.textBuffer.getLineContent(1)}`);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[0].label, '+++++[]{}--)(0', `cell content: ${notebookEditor.cellAt(0).model.getValue()} did not show up correctly in quickpick entry label. \n Cell text buffer line 1: ${outline.entries[0].cell.textBuffer.getLineContent(1)}`);
        });
        await withNotebookOutline([
            ['+++++[]{}--)(0 Hello **&^ ', 'md', notebookCommon_js_1.CellKind.Markup]
        ], outline_js_1.OutlineTarget.OutlinePane, (outline, notebookEditor) => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements().length, 1);
            assert_1.default.deepStrictEqual(outline.entries[0].label, '+++++[]{}--)(0 Hello **&^', `cell content: ${notebookEditor.cellAt(0).model.getValue()} did not show up correctly in outline label. \n Cell text buffer line 1: ${outline.entries[0].cell.textBuffer.getLineContent(1)}`);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[0].label, '+++++[]{}--)(0 Hello **&^', `cell content: ${notebookEditor.cellAt(0).model.getValue()} did not show up correctly in quickpick entry label. \n Cell text buffer line 1: ${outline.entries[0].cell.textBuffer.getLineContent(1)}`);
        });
        await withNotebookOutline([
            ['!@#$\n Überschrïft', 'md', notebookCommon_js_1.CellKind.Markup]
        ], outline_js_1.OutlineTarget.OutlinePane, (outline, notebookEditor) => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements().length, 1);
            assert_1.default.deepStrictEqual(outline.entries[0].label, '!@#$', `cell content: ${notebookEditor.cellAt(0).model.getValue()} did not show up correctly in outline label. \n Cell text buffer line 1: ${outline.entries[0].cell.textBuffer.getLineContent(1)}`);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[0].label, '!@#$', `cell content: ${notebookEditor.cellAt(0).model.getValue()} did not show up correctly in quickpick entry label. \n Cell text buffer line 1: ${outline.entries[0].cell.textBuffer.getLineContent(1)}`);
        });
    });
    test('Heading text defines entry label', async function () {
        return await withNotebookOutline([
            ['foo\n # h1', 'md', notebookCommon_js_1.CellKind.Markup]
        ], outline_js_1.OutlineTarget.OutlinePane, outline => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements().length, 1);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[0].label, 'h1');
        });
    });
    test('Notebook outline ignores markdown headings #115200', async function () {
        await withNotebookOutline([
            ['## h2 \n# h1', 'md', notebookCommon_js_1.CellKind.Markup]
        ], outline_js_1.OutlineTarget.OutlinePane, outline => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements().length, 2);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[0].label, 'h2');
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[1].label, 'h1');
        });
        await withNotebookOutline([
            ['## h2', 'md', notebookCommon_js_1.CellKind.Markup],
            ['# h1', 'md', notebookCommon_js_1.CellKind.Markup]
        ], outline_js_1.OutlineTarget.OutlinePane, outline => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements().length, 2);
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[0].label, 'h2');
            assert_1.default.deepStrictEqual(outline.config.quickPickDataSource.getQuickPickElements()[1].label, 'h1');
        });
    });
    test('Symbols for goto quickpick are pre-cached', async function () {
        await withNotebookOutline([
            ['a = 1\nb = 2', 'python', notebookCommon_js_1.CellKind.Code]
        ], outline_js_1.OutlineTarget.QuickPick, outline => {
            assert_1.default.ok(outline instanceof notebookOutline_js_1.NotebookCellOutline);
            assert_1.default.strictEqual(symbolsCached, true);
        });
    });
});
