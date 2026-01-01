"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.StandaloneColorPickerParticipant = exports.StandaloneColorPickerRenderedParts = exports.StandaloneColorPickerHover = void 0;
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const color_js_1 = require("../color.js");
const colorDetector_js_1 = require("../colorDetector.js");
const colorPickerParticipantUtils_js_1 = require("../colorPickerParticipantUtils.js");
const colorPickerWidget_js_1 = require("../colorPickerWidget.js");
const range_js_1 = require("../../../../common/core/range.js");
const editorOptions_js_1 = require("../../../../common/config/editorOptions.js");
const dom_js_1 = require("../../../../../base/browser/dom.js");
class StandaloneColorPickerHover {
    constructor(owner, range, model, provider) {
        this.owner = owner;
        this.range = range;
        this.model = model;
        this.provider = provider;
    }
    static fromBaseColor(owner, color) {
        return new StandaloneColorPickerHover(owner, color.range, color.model, color.provider);
    }
}
exports.StandaloneColorPickerHover = StandaloneColorPickerHover;
class StandaloneColorPickerRenderedParts extends lifecycle_js_1.Disposable {
    constructor(editor, context, colorHover, themeService) {
        super();
        const editorModel = editor.getModel();
        const colorPickerModel = colorHover.model;
        this.color = colorHover.model.color;
        this.colorPicker = this._register(new colorPickerWidget_js_1.ColorPickerWidget(context.fragment, colorPickerModel, editor.getOption(editorOptions_js_1.EditorOption.pixelRatio), themeService, colorPickerParticipantUtils_js_1.ColorPickerWidgetType.Standalone));
        this._register(colorPickerModel.onColorFlushed((color) => {
            this.color = color;
        }));
        this._register(colorPickerModel.onDidChangeColor((color) => {
            (0, colorPickerParticipantUtils_js_1.updateColorPresentations)(editorModel, colorPickerModel, color, colorHover.range, colorHover);
        }));
        let editorUpdatedByColorPicker = false;
        this._register(editor.onDidChangeModelContent((e) => {
            if (editorUpdatedByColorPicker) {
                editorUpdatedByColorPicker = false;
            }
            else {
                context.hide();
                editor.focus();
            }
        }));
        (0, colorPickerParticipantUtils_js_1.updateColorPresentations)(editorModel, colorPickerModel, this.color, colorHover.range, colorHover);
    }
}
exports.StandaloneColorPickerRenderedParts = StandaloneColorPickerRenderedParts;
class StandaloneColorPickerParticipant {
    constructor(_editor, _themeService) {
        this._editor = _editor;
        this._themeService = _themeService;
        this.hoverOrdinal = 2;
    }
    async createColorHover(defaultColorInfo, defaultColorProvider, colorProviderRegistry) {
        if (!this._editor.hasModel()) {
            return null;
        }
        const colorDetector = colorDetector_js_1.ColorDetector.get(this._editor);
        if (!colorDetector) {
            return null;
        }
        const colors = await (0, color_js_1.getColors)(colorProviderRegistry, this._editor.getModel(), cancellation_js_1.CancellationToken.None);
        let foundColorInfo = null;
        let foundColorProvider = null;
        for (const colorData of colors) {
            const colorInfo = colorData.colorInfo;
            if (range_js_1.Range.containsRange(colorInfo.range, defaultColorInfo.range)) {
                foundColorInfo = colorInfo;
                foundColorProvider = colorData.provider;
            }
        }
        const colorInfo = foundColorInfo ?? defaultColorInfo;
        const colorProvider = foundColorProvider ?? defaultColorProvider;
        const foundInEditor = !!foundColorInfo;
        const colorHover = StandaloneColorPickerHover.fromBaseColor(this, await (0, colorPickerParticipantUtils_js_1.createColorHover)(this._editor.getModel(), colorInfo, colorProvider));
        return { colorHover, foundInEditor };
    }
    async updateEditorModel(colorHoverData) {
        if (!this._editor.hasModel()) {
            return;
        }
        const colorPickerModel = colorHoverData.model;
        let range = new range_js_1.Range(colorHoverData.range.startLineNumber, colorHoverData.range.startColumn, colorHoverData.range.endLineNumber, colorHoverData.range.endColumn);
        if (this._color) {
            await (0, colorPickerParticipantUtils_js_1.updateColorPresentations)(this._editor.getModel(), colorPickerModel, this._color, range, colorHoverData);
            range = (0, colorPickerParticipantUtils_js_1.updateEditorModel)(this._editor, range, colorPickerModel);
        }
    }
    renderHoverParts(context, hoverParts) {
        if (hoverParts.length === 0 || !this._editor.hasModel()) {
            return undefined;
        }
        this._setMinimumDimensions(context);
        this._renderedParts = new StandaloneColorPickerRenderedParts(this._editor, context, hoverParts[0], this._themeService);
        return this._renderedParts;
    }
    _setMinimumDimensions(context) {
        const minimumHeight = this._editor.getOption(editorOptions_js_1.EditorOption.lineHeight) + 8;
        context.setMinimumDimensions(new dom_js_1.Dimension(302, minimumHeight));
    }
    get _color() {
        return this._renderedParts?.color;
    }
}
exports.StandaloneColorPickerParticipant = StandaloneColorPickerParticipant;
