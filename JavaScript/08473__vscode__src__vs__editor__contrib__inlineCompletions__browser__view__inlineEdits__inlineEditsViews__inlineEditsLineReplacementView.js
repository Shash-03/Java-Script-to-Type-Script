"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.InlineEditsLineReplacementView = void 0;
const dom_js_1 = require("../../../../../../../base/browser/dom.js");
const event_js_1 = require("../../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../../base/common/observable.js");
const colorRegistry_js_1 = require("../../../../../../../platform/theme/common/colorRegistry.js");
const colorUtils_js_1 = require("../../../../../../../platform/theme/common/colorUtils.js");
const editorDom_js_1 = require("../../../../../../browser/editorDom.js");
const renderLines_js_1 = require("../../../../../../browser/widget/diffEditor/components/diffEditorViewZones/renderLines.js");
const editorOptions_js_1 = require("../../../../../../common/config/editorOptions.js");
const point_js_1 = require("../../../../../../common/core/2d/point.js");
const rect_js_1 = require("../../../../../../common/core/2d/rect.js");
const range_js_1 = require("../../../../../../common/core/range.js");
const offsetRange_js_1 = require("../../../../../../common/core/ranges/offsetRange.js");
const lineTokens_js_1 = require("../../../../../../common/tokens/lineTokens.js");
const inlineDecorations_js_1 = require("../../../../../../common/viewModel/inlineDecorations.js");
const provideInlineCompletions_js_1 = require("../../../model/provideInlineCompletions.js");
const inlineEditsViewInterface_js_1 = require("../inlineEditsViewInterface.js");
const theme_js_1 = require("../theme.js");
const utils_js_1 = require("../utils/utils.js");
class InlineEditsLineReplacementView extends lifecycle_js_1.Disposable {
    constructor(_editor, _edit, _editorType, _tabAction, _languageService, _themeService) {
        super();
        this._editor = _editor;
        this._edit = _edit;
        this._editorType = _editorType;
        this._tabAction = _tabAction;
        this._languageService = _languageService;
        this._themeService = _themeService;
        this._onDidClick = this._register(new event_js_1.Emitter());
        this.onDidClick = this._onDidClick.event;
        this._maxPrefixTrim = this._edit.map((e, reader) => e ? (0, utils_js_1.getPrefixTrim)(e.replacements.flatMap(r => [r.originalRange, r.modifiedRange]), e.originalRange, e.modifiedLines, this._editor.editor, reader) : undefined);
        this._modifiedLineElements = (0, observable_js_1.derived)(this, reader => {
            const lines = [];
            let requiredWidth = 0;
            const prefixTrim = this._maxPrefixTrim.read(reader);
            const edit = this._edit.read(reader);
            if (!edit || !prefixTrim) {
                return undefined;
            }
            const maxPrefixTrim = prefixTrim.prefixTrim;
            const modifiedBubbles = rangesToBubbleRanges(edit.replacements.map(r => r.modifiedRange)).map(r => new range_js_1.Range(r.startLineNumber, r.startColumn - maxPrefixTrim, r.endLineNumber, r.endColumn - maxPrefixTrim));
            const textModel = this._editor.model.get();
            const startLineNumber = edit.modifiedRange.startLineNumber;
            for (let i = 0; i < edit.modifiedRange.length; i++) {
                const line = document.createElement('div');
                const lineNumber = startLineNumber + i;
                const modLine = edit.modifiedLines[i].slice(maxPrefixTrim);
                const t = textModel.tokenization.tokenizeLinesAt(lineNumber, [modLine])?.[0];
                let tokens;
                if (t) {
                    tokens = lineTokens_js_1.TokenArray.fromLineTokens(t).toLineTokens(modLine, this._languageService.languageIdCodec);
                }
                else {
                    tokens = lineTokens_js_1.LineTokens.createEmpty(modLine, this._languageService.languageIdCodec);
                }
                const decorations = [];
                for (const modified of modifiedBubbles.filter(b => b.startLineNumber === lineNumber)) {
                    const validatedEndColumn = Math.min(modified.endColumn, modLine.length + 1);
                    decorations.push(new inlineDecorations_js_1.InlineDecoration(new range_js_1.Range(1, modified.startColumn, 1, validatedEndColumn), 'inlineCompletions-modified-bubble', inlineDecorations_js_1.InlineDecorationType.Regular));
                }
                // TODO: All lines should be rendered at once for one dom element
                const result = (0, renderLines_js_1.renderLines)(new renderLines_js_1.LineSource([tokens]), renderLines_js_1.RenderOptions.fromEditor(this._editor.editor).withSetWidth(false).withScrollBeyondLastColumn(0), decorations, line, true);
                this._editor.getOption(editorOptions_js_1.EditorOption.fontInfo).read(reader); // update when font info changes
                requiredWidth = Math.max(requiredWidth, result.minWidthInPx);
                lines.push(line);
            }
            return { lines, requiredWidth: requiredWidth };
        });
        this._layout = (0, observable_js_1.derived)(this, reader => {
            const modifiedLines = this._modifiedLineElements.read(reader);
            const maxPrefixTrim = this._maxPrefixTrim.read(reader);
            const edit = this._edit.read(reader);
            if (!modifiedLines || !maxPrefixTrim || !edit) {
                return undefined;
            }
            const { prefixLeftOffset } = maxPrefixTrim;
            const { requiredWidth } = modifiedLines;
            const originalLineHeights = this._editor.observeLineHeightsForLineRange(edit.originalRange).read(reader);
            const modifiedLineHeights = (() => {
                const lineHeights = originalLineHeights.slice(0, edit.modifiedRange.length);
                while (lineHeights.length < edit.modifiedRange.length) {
                    lineHeights.push(originalLineHeights[originalLineHeights.length - 1]);
                }
                return lineHeights;
            })();
            const contentLeft = this._editor.layoutInfoContentLeft.read(reader);
            const verticalScrollbarWidth = this._editor.layoutInfoVerticalScrollbarWidth.read(reader);
            const scrollLeft = this._editor.scrollLeft.read(reader);
            const scrollTop = this._editor.scrollTop.read(reader);
            const editorLeftOffset = contentLeft - scrollLeft;
            const textModel = this._editor.editor.getModel();
            const originalLineWidths = edit.originalRange.mapToLineArray(line => this._editor.editor.getOffsetForColumn(line, textModel.getLineMaxColumn(line)) - prefixLeftOffset);
            const maxLineWidth = Math.max(...originalLineWidths, requiredWidth);
            const startLineNumber = edit.originalRange.startLineNumber;
            const endLineNumber = edit.originalRange.endLineNumberExclusive - 1;
            const topOfOriginalLines = this._editor.editor.getTopForLineNumber(startLineNumber) - scrollTop;
            const bottomOfOriginalLines = this._editor.editor.getBottomForLineNumber(endLineNumber) - scrollTop;
            // Box Widget positioning
            const originalLinesOverlay = rect_js_1.Rect.fromLeftTopWidthHeight(editorLeftOffset + prefixLeftOffset, topOfOriginalLines, maxLineWidth, bottomOfOriginalLines - topOfOriginalLines);
            const modifiedLinesOverlay = rect_js_1.Rect.fromLeftTopWidthHeight(originalLinesOverlay.left, originalLinesOverlay.bottom, originalLinesOverlay.width, modifiedLineHeights.reduce((sum, h) => sum + h, 0));
            const background = rect_js_1.Rect.hull([originalLinesOverlay, modifiedLinesOverlay]);
            const lowerBackground = background.intersectVertical(new offsetRange_js_1.OffsetRange(originalLinesOverlay.bottom, Number.MAX_SAFE_INTEGER));
            const lowerText = new rect_js_1.Rect(lowerBackground.left, lowerBackground.top, lowerBackground.right, lowerBackground.bottom);
            return {
                originalLinesOverlay,
                modifiedLinesOverlay,
                background,
                lowerBackground,
                lowerText,
                modifiedLineHeights,
                minContentWidthRequired: prefixLeftOffset + maxLineWidth + verticalScrollbarWidth,
            };
        });
        this._viewZoneInfo = (0, observable_js_1.derived)(reader => {
            const shouldShowViewZone = this._editor.getOption(editorOptions_js_1.EditorOption.inlineSuggest).map(o => o.edits.allowCodeShifting === 'always').read(reader);
            if (!shouldShowViewZone) {
                return undefined;
            }
            const layout = this._layout.read(reader);
            const edit = this._edit.read(reader);
            if (!layout || !edit) {
                return undefined;
            }
            const viewZoneHeight = layout.lowerBackground.height;
            const viewZoneLineNumber = edit.originalRange.endLineNumberExclusive;
            return { height: viewZoneHeight, lineNumber: viewZoneLineNumber };
        });
        this.minEditorScrollHeight = (0, observable_js_1.derived)(this, reader => {
            const layout = (0, utils_js_1.mapOutFalsy)(this._layout).read(reader);
            if (!layout || this._viewZoneInfo.read(reader) !== undefined) {
                return 0;
            }
            return layout.read(reader).lowerText.bottom + this._editor.editor.getScrollTop();
        });
        this._div = dom_js_1.n.div({
            class: 'line-replacement',
        }, [
            (0, observable_js_1.derived)(this, reader => {
                const layout = (0, utils_js_1.mapOutFalsy)(this._layout).read(reader);
                const modifiedLineElements = this._modifiedLineElements.read(reader);
                if (!layout || !modifiedLineElements) {
                    return [];
                }
                const layoutProps = layout.read(reader);
                const contentLeft = this._editor.layoutInfoContentLeft.read(reader);
                const separatorWidth = this._editorType.read(reader) === provideInlineCompletions_js_1.InlineCompletionEditorType.DiffEditor ? 3 : 1;
                modifiedLineElements.lines.forEach((l, i) => {
                    l.style.width = `${layoutProps.lowerText.width}px`;
                    l.style.height = `${layoutProps.modifiedLineHeights[i]}px`;
                    l.style.position = 'relative';
                });
                const modifiedBorderColor = (0, theme_js_1.getModifiedBorderColor)(this._tabAction).read(reader);
                const originalBorderColor = (0, theme_js_1.getOriginalBorderColor)(this._tabAction).read(reader);
                const editorBackground = (0, theme_js_1.getEditorBackgroundColor)(this._editorType.read(reader));
                return [
                    dom_js_1.n.div({
                        style: {
                            position: 'absolute',
                            ...(0, utils_js_1.rectToProps)((r) => (0, utils_js_1.getEditorValidOverlayRect)(this._editor).read(r)),
                            overflow: 'hidden',
                            pointerEvents: 'none',
                        }
                    }, [
                        dom_js_1.n.div({
                            class: 'borderAroundLineReplacement',
                            style: {
                                position: 'absolute',
                                ...(0, utils_js_1.rectToProps)(reader => layout.read(reader).background.translateX(-contentLeft).withMargin(separatorWidth)),
                                borderRadius: `${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px`,
                                border: `${separatorWidth + 1}px solid ${editorBackground}`,
                                boxSizing: 'border-box',
                                pointerEvents: 'none',
                            }
                        }),
                        dom_js_1.n.div({
                            class: 'originalOverlayLineReplacement',
                            style: {
                                position: 'absolute',
                                ...(0, utils_js_1.rectToProps)(reader => layout.read(reader).background.translateX(-contentLeft)),
                                borderRadius: `${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px`,
                                border: (0, theme_js_1.getEditorBlendedColor)(originalBorderColor, this._themeService).map(c => `1px solid ${c.toString()}`),
                                pointerEvents: 'none',
                                boxSizing: 'border-box',
                                background: (0, colorUtils_js_1.asCssVariable)(theme_js_1.originalBackgroundColor),
                            }
                        }),
                        dom_js_1.n.div({
                            class: 'modifiedOverlayLineReplacement',
                            style: {
                                position: 'absolute',
                                ...(0, utils_js_1.rectToProps)(reader => layout.read(reader).lowerBackground.translateX(-contentLeft)),
                                borderRadius: `0 0 ${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px ${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px`,
                                background: editorBackground,
                                boxShadow: `${(0, colorUtils_js_1.asCssVariable)(colorRegistry_js_1.scrollbarShadow)} 0 6px 6px -6px`,
                                border: `1px solid ${(0, colorUtils_js_1.asCssVariable)(modifiedBorderColor)}`,
                                boxSizing: 'border-box',
                                overflow: 'hidden',
                                cursor: 'pointer',
                                pointerEvents: 'auto',
                            },
                            onmousedown: e => {
                                e.preventDefault(); // This prevents that the editor loses focus
                            },
                            onclick: (e) => this._onDidClick.fire(inlineEditsViewInterface_js_1.InlineEditClickEvent.create(e)),
                        }, [
                            dom_js_1.n.div({
                                style: {
                                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                                    background: (0, colorUtils_js_1.asCssVariable)(theme_js_1.modifiedChangedLineBackgroundColor),
                                },
                            })
                        ]),
                        dom_js_1.n.div({
                            class: 'modifiedLinesLineReplacement',
                            style: {
                                position: 'absolute',
                                boxSizing: 'border-box',
                                ...(0, utils_js_1.rectToProps)(reader => layout.read(reader).lowerText.translateX(-contentLeft)),
                                fontFamily: this._editor.getOption(editorOptions_js_1.EditorOption.fontFamily),
                                fontSize: this._editor.getOption(editorOptions_js_1.EditorOption.fontSize),
                                fontWeight: this._editor.getOption(editorOptions_js_1.EditorOption.fontWeight),
                                pointerEvents: 'none',
                                whiteSpace: 'nowrap',
                                borderRadius: `0 0 ${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px ${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px`,
                                overflow: 'hidden',
                            }
                        }, [...modifiedLineElements.lines]),
                    ])
                ];
            })
        ]).keepUpdated(this._store);
        this.isHovered = this._editor.isTargetHovered((e) => this._isMouseOverWidget(e), this._store);
        this._previousViewZoneInfo = undefined;
        this._register((0, lifecycle_js_1.toDisposable)(() => this._editor.editor.changeViewZones(accessor => this.removePreviousViewZone(accessor))));
        this._register((0, observable_js_1.autorunDelta)(this._viewZoneInfo, ({ lastValue, newValue }) => {
            if (lastValue === newValue || (lastValue?.height === newValue?.height && lastValue?.lineNumber === newValue?.lineNumber)) {
                return;
            }
            this._editor.editor.changeViewZones((changeAccessor) => {
                this.removePreviousViewZone(changeAccessor);
                if (!newValue) {
                    return;
                }
                this.addViewZone(newValue, changeAccessor);
            });
        }));
        this._register(this._editor.createOverlayWidget({
            domNode: this._div.element,
            minContentWidthInPx: (0, observable_js_1.derived)(this, reader => {
                return this._layout.read(reader)?.minContentWidthRequired ?? 0;
            }),
            position: (0, observable_js_1.constObservable)({ preference: { top: 0, left: 0 } }),
            allowEditorOverflow: false,
        }));
    }
    _isMouseOverWidget(e) {
        const layout = this._layout.get();
        if (!layout || !(e.event instanceof editorDom_js_1.EditorMouseEvent)) {
            return false;
        }
        return layout.lowerBackground.containsPoint(new point_js_1.Point(e.event.relativePos.x, e.event.relativePos.y));
    }
    removePreviousViewZone(changeAccessor) {
        if (!this._previousViewZoneInfo) {
            return;
        }
        changeAccessor.removeZone(this._previousViewZoneInfo.id);
        const cursorLineNumber = this._editor.cursorLineNumber.get();
        if (cursorLineNumber !== null && cursorLineNumber >= this._previousViewZoneInfo.lineNumber) {
            this._editor.editor.setScrollTop(this._editor.scrollTop.get() - this._previousViewZoneInfo.height);
        }
        this._previousViewZoneInfo = undefined;
    }
    addViewZone(viewZoneInfo, changeAccessor) {
        const activeViewZone = changeAccessor.addZone({
            afterLineNumber: viewZoneInfo.lineNumber - 1,
            heightInPx: viewZoneInfo.height, // move computation to layout?
            domNode: (0, dom_js_1.$)('div'),
        });
        this._previousViewZoneInfo = { height: viewZoneInfo.height, lineNumber: viewZoneInfo.lineNumber, id: activeViewZone };
        const cursorLineNumber = this._editor.cursorLineNumber.get();
        if (cursorLineNumber !== null && cursorLineNumber >= viewZoneInfo.lineNumber) {
            this._editor.editor.setScrollTop(this._editor.scrollTop.get() + viewZoneInfo.height);
        }
    }
}
exports.InlineEditsLineReplacementView = InlineEditsLineReplacementView;
function rangesToBubbleRanges(ranges) {
    const result = [];
    while (ranges.length) {
        let range = ranges.shift();
        if (range.startLineNumber !== range.endLineNumber) {
            ranges.push(new range_js_1.Range(range.startLineNumber + 1, 1, range.endLineNumber, range.endColumn));
            range = new range_js_1.Range(range.startLineNumber, range.startColumn, range.startLineNumber, Number.MAX_SAFE_INTEGER); // TODO: this is not correct
        }
        result.push(range);
    }
    return result;
}
