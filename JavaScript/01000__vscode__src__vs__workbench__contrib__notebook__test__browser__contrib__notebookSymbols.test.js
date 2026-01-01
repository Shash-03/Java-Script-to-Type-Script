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
const cancellation_js_1 = require("../../../../../../base/common/cancellation.js");
const mock_js_1 = require("../../../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const notebookOutlineEntryFactory_js_1 = require("../../../browser/viewModel/notebookOutlineEntryFactory.js");
suite('Notebook Symbols', function () {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    const symbolsPerTextModel = {};
    function setSymbolsForTextModel(symbols, textmodelId = 'textId') {
        symbolsPerTextModel[textmodelId] = symbols;
    }
    const executionService = new class extends (0, mock_js_1.mock)() {
        getCellExecution() { return undefined; }
    };
    class OutlineModelStub {
        constructor(textId) {
            this.textId = textId;
        }
        getTopLevelSymbols() {
            return symbolsPerTextModel[this.textId];
        }
    }
    const outlineModelService = new class extends (0, mock_js_1.mock)() {
        getOrCreate(model, arg1) {
            const outline = new OutlineModelStub(model.id);
            return Promise.resolve(outline);
        }
        getDebounceValue(arg0) {
            return 0;
        }
    };
    const textModelService = new class extends (0, mock_js_1.mock)() {
        createModelReference(uri) {
            return Promise.resolve({
                object: {
                    textEditorModel: {
                        id: uri.toString(),
                        getVersionId() { return 1; }
                    }
                },
                dispose() { }
            });
        }
    };
    function createCellViewModel(version = 1, textmodelId = 'textId') {
        return {
            id: textmodelId,
            uri: { toString() { return textmodelId; } },
            textBuffer: {
                getLineCount() { return 0; }
            },
            getText() {
                return '# code';
            },
            model: {
                textModel: {
                    id: textmodelId,
                    getVersionId() { return version; }
                }
            },
            resolveTextModel() {
                return this.model.textModel;
            },
        };
    }
    test('Cell without symbols cache', function () {
        setSymbolsForTextModel([{ name: 'var', range: {} }]);
        const entryFactory = new notebookOutlineEntryFactory_js_1.NotebookOutlineEntryFactory(executionService, outlineModelService, textModelService);
        const entries = entryFactory.getOutlineEntries(createCellViewModel(), 0);
        assert_1.default.equal(entries.length, 1, 'no entries created');
        assert_1.default.equal(entries[0].label, '# code', 'entry should fall back to first line of cell');
    });
    test('Cell with simple symbols', async function () {
        setSymbolsForTextModel([{ name: 'var1', range: {} }, { name: 'var2', range: {} }]);
        const entryFactory = new notebookOutlineEntryFactory_js_1.NotebookOutlineEntryFactory(executionService, outlineModelService, textModelService);
        const cell = createCellViewModel();
        await entryFactory.cacheSymbols(cell, cancellation_js_1.CancellationToken.None);
        const entries = entryFactory.getOutlineEntries(cell, 0);
        assert_1.default.equal(entries.length, 3, 'wrong number of outline entries');
        assert_1.default.equal(entries[0].label, '# code');
        assert_1.default.equal(entries[1].label, 'var1');
        // 6 levels for markdown, all code symbols are greater than the max markdown level
        assert_1.default.equal(entries[1].level, 8);
        assert_1.default.equal(entries[1].index, 1);
        assert_1.default.equal(entries[2].label, 'var2');
        assert_1.default.equal(entries[2].level, 8);
        assert_1.default.equal(entries[2].index, 2);
    });
    test('Cell with nested symbols', async function () {
        setSymbolsForTextModel([
            { name: 'root1', range: {}, children: [{ name: 'nested1', range: {} }, { name: 'nested2', range: {} }] },
            { name: 'root2', range: {}, children: [{ name: 'nested1', range: {} }] }
        ]);
        const entryFactory = new notebookOutlineEntryFactory_js_1.NotebookOutlineEntryFactory(executionService, outlineModelService, textModelService);
        const cell = createCellViewModel();
        await entryFactory.cacheSymbols(cell, cancellation_js_1.CancellationToken.None);
        const entries = entryFactory.getOutlineEntries(createCellViewModel(), 0);
        assert_1.default.equal(entries.length, 6, 'wrong number of outline entries');
        assert_1.default.equal(entries[0].label, '# code');
        assert_1.default.equal(entries[1].label, 'root1');
        assert_1.default.equal(entries[1].level, 8);
        assert_1.default.equal(entries[2].label, 'nested1');
        assert_1.default.equal(entries[2].level, 9);
        assert_1.default.equal(entries[3].label, 'nested2');
        assert_1.default.equal(entries[3].level, 9);
        assert_1.default.equal(entries[4].label, 'root2');
        assert_1.default.equal(entries[4].level, 8);
        assert_1.default.equal(entries[5].label, 'nested1');
        assert_1.default.equal(entries[5].level, 9);
    });
    test('Multiple Cells with symbols', async function () {
        setSymbolsForTextModel([{ name: 'var1', range: {} }], '$1');
        setSymbolsForTextModel([{ name: 'var2', range: {} }], '$2');
        const entryFactory = new notebookOutlineEntryFactory_js_1.NotebookOutlineEntryFactory(executionService, outlineModelService, textModelService);
        const cell1 = createCellViewModel(1, '$1');
        const cell2 = createCellViewModel(1, '$2');
        await entryFactory.cacheSymbols(cell1, cancellation_js_1.CancellationToken.None);
        await entryFactory.cacheSymbols(cell2, cancellation_js_1.CancellationToken.None);
        const entries1 = entryFactory.getOutlineEntries(createCellViewModel(1, '$1'), 0);
        const entries2 = entryFactory.getOutlineEntries(createCellViewModel(1, '$2'), 0);
        assert_1.default.equal(entries1.length, 2, 'wrong number of outline entries');
        assert_1.default.equal(entries1[0].label, '# code');
        assert_1.default.equal(entries1[1].label, 'var1');
        assert_1.default.equal(entries2.length, 2, 'wrong number of outline entries');
        assert_1.default.equal(entries2[0].label, '# code');
        assert_1.default.equal(entries2[1].label, 'var2');
    });
});
