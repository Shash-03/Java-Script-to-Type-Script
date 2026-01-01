"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const arrays_js_1 = require("../../../../base/common/arrays.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const hideUnchangedRegionsFeature_js_1 = require("../../../browser/widget/diffEditor/features/hideUnchangedRegionsFeature.js");
const utils_js_1 = require("../../../browser/widget/diffEditor/utils.js");
const lineRange_js_1 = require("../../../common/core/ranges/lineRange.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const event_js_1 = require("../../../../base/common/event.js");
class DiffEditorBreadcrumbsSource extends lifecycle_js_1.Disposable {
    constructor(_textModel, _languageFeaturesService, _outlineModelService) {
        super();
        this._textModel = _textModel;
        this._languageFeaturesService = _languageFeaturesService;
        this._outlineModelService = _outlineModelService;
        this._currentModel = (0, observable_js_1.observableValue)(this, undefined);
        const documentSymbolProviderChanged = (0, observable_js_1.observableSignalFromEvent)('documentSymbolProvider.onDidChange', this._languageFeaturesService.documentSymbolProvider.onDidChange);
        const textModelChanged = (0, observable_js_1.observableSignalFromEvent)('_textModel.onDidChangeContent', event_js_1.Event.debounce(e => this._textModel.onDidChangeContent(e), () => undefined, 100));
        this._register((0, observable_js_1.autorunWithStore)(async (reader, store) => {
            documentSymbolProviderChanged.read(reader);
            textModelChanged.read(reader);
            const src = store.add(new utils_js_1.DisposableCancellationTokenSource());
            const model = await this._outlineModelService.getOrCreate(this._textModel, src.token);
            if (store.isDisposed) {
                return;
            }
            this._currentModel.set(model, undefined);
        }));
    }
    getBreadcrumbItems(startRange, reader) {
        const m = this._currentModel.read(reader);
        if (!m) {
            return [];
        }
        const symbols = m.asListOfDocumentSymbols()
            .filter(s => startRange.contains(s.range.startLineNumber) && !startRange.contains(s.range.endLineNumber));
        symbols.sort((0, arrays_js_1.reverseOrder)((0, arrays_js_1.compareBy)(s => s.range.endLineNumber - s.range.startLineNumber, arrays_js_1.numberComparator)));
        return symbols.map(s => ({ name: s.name, kind: s.kind, startLineNumber: s.range.startLineNumber }));
    }
    getAt(lineNumber, reader) {
        const m = this._currentModel.read(reader);
        if (!m) {
            return [];
        }
        const symbols = m.asListOfDocumentSymbols()
            .filter(s => new lineRange_js_1.LineRange(s.range.startLineNumber, s.range.endLineNumber).contains(lineNumber));
        if (symbols.length === 0) {
            return [];
        }
        symbols.sort((0, arrays_js_1.reverseOrder)((0, arrays_js_1.compareBy)(s => s.range.endLineNumber - s.range.startLineNumber, arrays_js_1.numberComparator)));
        return symbols.map(s => ({ name: s.name, kind: s.kind, startLineNumber: s.range.startLineNumber }));
    }
}
hideUnchangedRegionsFeature_js_1.HideUnchangedRegionsFeature.setBreadcrumbsSourceFactory((textModel, instantiationService) => {
    return instantiationService.createInstance(DiffEditorBreadcrumbsSource, textModel);
});
