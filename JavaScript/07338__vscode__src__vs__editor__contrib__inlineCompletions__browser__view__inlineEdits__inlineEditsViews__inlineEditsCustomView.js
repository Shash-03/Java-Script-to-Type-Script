"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InlineEditsCustomView = void 0;
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const dom_js_1 = require("../../../../../../../base/browser/dom.js");
const event_js_1 = require("../../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../../base/common/observable.js");
const observableCodeEditor_js_1 = require("../../../../../../browser/observableCodeEditor.js");
const renderLines_js_1 = require("../../../../../../browser/widget/diffEditor/components/diffEditorViewZones/renderLines.js");
const editorOptions_js_1 = require("../../../../../../common/config/editorOptions.js");
const rect_js_1 = require("../../../../../../common/core/2d/rect.js");
const lineRange_js_1 = require("../../../../../../common/core/ranges/lineRange.js");
const languages_js_1 = require("../../../../../../common/languages.js");
const lineTokens_js_1 = require("../../../../../../common/tokens/lineTokens.js");
const inlineEditsViewInterface_js_1 = require("../inlineEditsViewInterface.js");
const theme_js_1 = require("../theme.js");
const utils_js_1 = require("../utils/utils.js");
const MIN_END_OF_LINE_PADDING = 14;
const PADDING_VERTICALLY = 0;
const PADDING_HORIZONTALLY = 4;
const HORIZONTAL_OFFSET_WHEN_ABOVE_BELOW = 4;
const VERTICAL_OFFSET_WHEN_ABOVE_BELOW = 2;
// !! minEndOfLinePadding should always be larger than paddingHorizontally + horizontalOffsetWhenAboveBelow
class InlineEditsCustomView extends lifecycle_js_1.Disposable {
    constructor(_editor, displayLocation, tabAction, editorType, themeService, _languageService) {
        super();
        this._editor = _editor;
        this._languageService = _languageService;
        this._onDidClick = this._register(new event_js_1.Emitter());
        this.onDidClick = this._onDidClick.event;
        this._isHovered = (0, observable_js_1.observableValue)(this, false);
        this.isHovered = this._isHovered;
        this._viewRef = dom_js_1.n.ref();
        this._editorObs = (0, observableCodeEditor_js_1.observableCodeEditor)(this._editor);
        const styles = tabAction.map((v, reader) => {
            let border;
            switch (v) {
                case inlineEditsViewInterface_js_1.InlineEditTabAction.Inactive:
                    border = theme_js_1.inlineEditIndicatorSecondaryBackground;
                    break;
                case inlineEditsViewInterface_js_1.InlineEditTabAction.Jump:
                    border = theme_js_1.inlineEditIndicatorPrimaryBackground;
                    break;
                case inlineEditsViewInterface_js_1.InlineEditTabAction.Accept:
                    border = theme_js_1.inlineEditIndicatorSuccessfulBackground;
                    break;
            }
            return {
                border: (0, theme_js_1.getEditorBlendedColor)(border, themeService).read(reader).toString(),
                background: (0, theme_js_1.getEditorBackgroundColor)(editorType.read(reader))
            };
        });
        const state = displayLocation.map(dl => dl ? this.getState(dl) : undefined);
        const view = state.map(s => s ? this.getRendering(s, styles) : undefined);
        this.minEditorScrollHeight = (0, observable_js_1.derived)(this, reader => {
            const s = state.read(reader);
            if (!s) {
                return 0;
            }
            return s.rect.read(reader).bottom + this._editor.getScrollTop();
        });
        const overlay = dom_js_1.n.div({
            class: 'inline-edits-custom-view',
            style: {
                position: 'absolute',
                overflow: 'visible',
                top: '0px',
                left: '0px',
                display: 'block',
            },
        }, [view]).keepUpdated(this._store);
        this._register(this._editorObs.createOverlayWidget({
            domNode: overlay.element,
            position: (0, observable_js_1.constObservable)(null),
            allowEditorOverflow: false,
            minContentWidthInPx: (0, observable_js_1.derivedObservableWithCache)(this, (reader, prev) => {
                const s = state.read(reader);
                if (!s) {
                    return prev ?? 0;
                }
                const current = s.rect.map(rect => rect.right).read(reader)
                    + this._editorObs.layoutInfoVerticalScrollbarWidth.read(reader)
                    + PADDING_HORIZONTALLY
                    - this._editorObs.layoutInfoContentLeft.read(reader);
                return Math.max(prev ?? 0, current); // will run into infinite loop otherwise TODO: fix this
            }).recomputeInitiallyAndOnChange(this._store),
        }));
        this._register((0, observable_js_1.autorun)((reader) => {
            const v = view.read(reader);
            if (!v) {
                this._isHovered.set(false, undefined);
                return;
            }
            this._isHovered.set(overlay.isHovered.read(reader), undefined);
        }));
    }
    // TODO: this is very similar to side by side `fitsInsideViewport`, try to use the same function
    fitsInsideViewport(range, displayLabel, reader) {
        const editorWidth = this._editorObs.layoutInfoWidth.read(reader);
        const editorContentLeft = this._editorObs.layoutInfoContentLeft.read(reader);
        const editorVerticalScrollbar = this._editor.getLayoutInfo().verticalScrollbarWidth;
        const minimapWidth = this._editorObs.layoutInfoMinimap.read(reader).minimapLeft !== 0 ? this._editorObs.layoutInfoMinimap.read(reader).minimapWidth : 0;
        const maxOriginalContent = (0, utils_js_1.maxContentWidthInRange)(this._editorObs, range, undefined);
        const maxModifiedContent = (0, utils_js_1.getContentRenderWidth)(displayLabel, this._editor, this._editor.getModel());
        const padding = PADDING_HORIZONTALLY + MIN_END_OF_LINE_PADDING;
        return maxOriginalContent + maxModifiedContent + padding < editorWidth - editorContentLeft - editorVerticalScrollbar - minimapWidth;
    }
    getState(displayLocation) {
        const contentState = (0, observable_js_1.derived)(this, (reader) => {
            const startLineNumber = displayLocation.range.startLineNumber;
            const endLineNumber = displayLocation.range.endLineNumber;
            const startColumn = displayLocation.range.startColumn;
            const endColumn = displayLocation.range.endColumn;
            const lineCount = this._editor.getModel()?.getLineCount() ?? 0;
            const lineWidth = (0, utils_js_1.maxContentWidthInRange)(this._editorObs, new lineRange_js_1.LineRange(startLineNumber, startLineNumber + 1), reader);
            const lineWidthBelow = startLineNumber + 1 <= lineCount ? (0, utils_js_1.maxContentWidthInRange)(this._editorObs, new lineRange_js_1.LineRange(startLineNumber + 1, startLineNumber + 2), reader) : undefined;
            const lineWidthAbove = startLineNumber - 1 >= 1 ? (0, utils_js_1.maxContentWidthInRange)(this._editorObs, new lineRange_js_1.LineRange(startLineNumber - 1, startLineNumber), reader) : undefined;
            const startContentLeftOffset = this._editor.getOffsetForColumn(startLineNumber, startColumn);
            const endContentLeftOffset = this._editor.getOffsetForColumn(endLineNumber, endColumn);
            return {
                lineWidth,
                lineWidthBelow,
                lineWidthAbove,
                startContentLeftOffset,
                endContentLeftOffset
            };
        });
        const startLineNumber = displayLocation.range.startLineNumber;
        const endLineNumber = displayLocation.range.endLineNumber;
        // only check viewport once in the beginning when rendering the view
        const fitsInsideViewport = this.fitsInsideViewport(new lineRange_js_1.LineRange(startLineNumber, endLineNumber + 1), displayLocation.content, undefined);
        const rect = (0, observable_js_1.derived)(this, reader => {
            const w = this._editorObs.getOption(editorOptions_js_1.EditorOption.fontInfo).read(reader).typicalHalfwidthCharacterWidth;
            const { lineWidth, lineWidthBelow, lineWidthAbove, startContentLeftOffset, endContentLeftOffset } = contentState.read(reader);
            const contentLeft = this._editorObs.layoutInfoContentLeft.read(reader);
            const lineHeight = this._editorObs.observeLineHeightForLine(startLineNumber).recomputeInitiallyAndOnChange(reader.store).read(reader);
            const scrollTop = this._editorObs.scrollTop.read(reader);
            const scrollLeft = this._editorObs.scrollLeft.read(reader);
            let position;
            if (startLineNumber === endLineNumber && endContentLeftOffset + 5 * w >= lineWidth && fitsInsideViewport) {
                position = 'end'; // Render at the end of the line if the range ends almost at the end of the line
            }
            else if (lineWidthBelow !== undefined && lineWidthBelow + MIN_END_OF_LINE_PADDING - HORIZONTAL_OFFSET_WHEN_ABOVE_BELOW - PADDING_HORIZONTALLY < startContentLeftOffset) {
                position = 'below'; // Render Below if possible
            }
            else if (lineWidthAbove !== undefined && lineWidthAbove + MIN_END_OF_LINE_PADDING - HORIZONTAL_OFFSET_WHEN_ABOVE_BELOW - PADDING_HORIZONTALLY < startContentLeftOffset) {
                position = 'above'; // Render Above if possible
            }
            else {
                position = 'end'; // Render at the end of the line otherwise
            }
            let topOfLine;
            let contentStartOffset;
            let deltaX = 0;
            let deltaY = 0;
            switch (position) {
                case 'end': {
                    topOfLine = this._editorObs.editor.getTopForLineNumber(startLineNumber);
                    contentStartOffset = lineWidth;
                    deltaX = PADDING_HORIZONTALLY + MIN_END_OF_LINE_PADDING;
                    break;
                }
                case 'below': {
                    topOfLine = this._editorObs.editor.getTopForLineNumber(startLineNumber + 1);
                    contentStartOffset = startContentLeftOffset;
                    deltaX = PADDING_HORIZONTALLY + HORIZONTAL_OFFSET_WHEN_ABOVE_BELOW;
                    deltaY = PADDING_VERTICALLY + VERTICAL_OFFSET_WHEN_ABOVE_BELOW;
                    break;
                }
                case 'above': {
                    topOfLine = this._editorObs.editor.getTopForLineNumber(startLineNumber - 1);
                    contentStartOffset = startContentLeftOffset;
                    deltaX = PADDING_HORIZONTALLY + HORIZONTAL_OFFSET_WHEN_ABOVE_BELOW;
                    deltaY = -PADDING_VERTICALLY + VERTICAL_OFFSET_WHEN_ABOVE_BELOW;
                    break;
                }
            }
            const textRect = rect_js_1.Rect.fromLeftTopWidthHeight(contentLeft + contentStartOffset - scrollLeft, topOfLine - scrollTop, w * displayLocation.content.length, lineHeight);
            return textRect.withMargin(PADDING_VERTICALLY, PADDING_HORIZONTALLY).translateX(deltaX).translateY(deltaY);
        });
        return {
            rect,
            label: displayLocation.content,
            kind: displayLocation.style
        };
    }
    getRendering(state, styles) {
        const line = document.createElement('div');
        const t = this._editor.getModel().tokenization.tokenizeLinesAt(1, [state.label])?.[0];
        let tokens;
        if (t && state.kind === languages_js_1.InlineCompletionHintStyle.Code) {
            tokens = lineTokens_js_1.TokenArray.fromLineTokens(t).toLineTokens(state.label, this._languageService.languageIdCodec);
        }
        else {
            tokens = lineTokens_js_1.LineTokens.createEmpty(state.label, this._languageService.languageIdCodec);
        }
        const result = (0, renderLines_js_1.renderLines)(new renderLines_js_1.LineSource([tokens]), renderLines_js_1.RenderOptions.fromEditor(this._editor).withSetWidth(false).withScrollBeyondLastColumn(0), [], line, true);
        line.style.width = `${result.minWidthInPx}px`;
        const rect = state.rect.map(r => r.withMargin(0, PADDING_HORIZONTALLY));
        return dom_js_1.n.div({
            class: 'collapsedView',
            ref: this._viewRef,
            style: {
                position: 'absolute',
                ...(0, utils_js_1.rectToProps)(reader => rect.read(reader)),
                overflow: 'hidden',
                boxSizing: 'border-box',
                cursor: 'pointer',
                border: styles.map(s => `1px solid ${s.border}`),
                borderRadius: `${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px`,
                backgroundColor: styles.map(s => s.background),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                whiteSpace: 'nowrap',
            },
            onmousedown: e => {
                e.preventDefault(); // This prevents that the editor loses focus
            },
            onclick: (e) => { this._onDidClick.fire(inlineEditsViewInterface_js_1.InlineEditClickEvent.create(e)); }
        }, [
            line
        ]);
    }
}
exports.InlineEditsCustomView = InlineEditsCustomView;
