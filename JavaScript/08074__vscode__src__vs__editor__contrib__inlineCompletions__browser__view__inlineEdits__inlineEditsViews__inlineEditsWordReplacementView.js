"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.InlineEditsWordReplacementView = exports.WordReplacementsViewData = void 0;
const dom_js_1 = require("../../../../../../../base/browser/dom.js");
const iconLabels_js_1 = require("../../../../../../../base/browser/ui/iconLabel/iconLabels.js");
const keybindingLabel_js_1 = require("../../../../../../../base/browser/ui/keybindingLabel/keybindingLabel.js");
const event_js_1 = require("../../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../../base/common/observable.js");
const platform_js_1 = require("../../../../../../../base/common/platform.js");
const nls_js_1 = require("../../../../../../../nls.js");
const colorRegistry_js_1 = require("../../../../../../../platform/theme/common/colorRegistry.js");
const baseColors_js_1 = require("../../../../../../../platform/theme/common/colors/baseColors.js");
const colorUtils_js_1 = require("../../../../../../../platform/theme/common/colorUtils.js");
const renderLines_js_1 = require("../../../../../../browser/widget/diffEditor/components/diffEditorViewZones/renderLines.js");
const editorOptions_js_1 = require("../../../../../../common/config/editorOptions.js");
const point_js_1 = require("../../../../../../common/core/2d/point.js");
const rect_js_1 = require("../../../../../../common/core/2d/rect.js");
const stringEdit_js_1 = require("../../../../../../common/core/edits/stringEdit.js");
const offsetRange_js_1 = require("../../../../../../common/core/ranges/offsetRange.js");
const lineTokens_js_1 = require("../../../../../../common/tokens/lineTokens.js");
const commandIds_js_1 = require("../../../controller/commandIds.js");
const inlineEditsViewInterface_js_1 = require("../inlineEditsViewInterface.js");
const theme_js_1 = require("../theme.js");
const utils_js_1 = require("../utils/utils.js");
class WordReplacementsViewData {
    constructor(edit, editorType, alternativeAction) {
        this.edit = edit;
        this.editorType = editorType;
        this.alternativeAction = alternativeAction;
    }
    equals(other) {
        return this.edit.equals(other.edit) && this.alternativeAction === other.alternativeAction;
    }
}
exports.WordReplacementsViewData = WordReplacementsViewData;
const BORDER_WIDTH = 1;
const DOM_ID_OVERLAY = 'word-replacement-view-overlay';
const DOM_ID_WIDGET = 'word-replacement-view-widget';
const DOM_ID_REPLACEMENT = 'word-replacement-view-replacement';
const DOM_ID_RENAME = 'word-replacement-view-rename';
class InlineEditsWordReplacementView extends lifecycle_js_1.Disposable {
    constructor(_editor, _viewData, _tabAction, _languageService, _themeService, _keybindingService, _hoverService) {
        super();
        this._editor = _editor;
        this._viewData = _viewData;
        this._tabAction = _tabAction;
        this._languageService = _languageService;
        this._themeService = _themeService;
        this._keybindingService = _keybindingService;
        this._hoverService = _hoverService;
        this._onDidClick = this._register(new event_js_1.Emitter());
        this.onDidClick = this._onDidClick.event;
        this._start = this._editor.observePosition((0, observable_js_1.constObservable)(this._viewData.edit.range.getStartPosition()), this._store);
        this._end = this._editor.observePosition((0, observable_js_1.constObservable)(this._viewData.edit.range.getEndPosition()), this._store);
        this._line = document.createElement('div');
        this._primaryElement = (0, observable_js_1.observableValue)(this, null);
        this._secondaryElement = (0, observable_js_1.observableValue)(this, null);
        this.isHovered = this._primaryElement.map((e, reader) => e?.didMouseMoveDuringHover.read(reader) ?? false);
        this._renderTextEffect = (0, observable_js_1.derived)(this, _reader => {
            const tm = this._editor.model.get();
            const origLine = tm.getLineContent(this._viewData.edit.range.startLineNumber);
            const edit = stringEdit_js_1.StringReplacement.replace(new offsetRange_js_1.OffsetRange(this._viewData.edit.range.startColumn - 1, this._viewData.edit.range.endColumn - 1), this._viewData.edit.text);
            const lineToTokenize = edit.replace(origLine);
            const t = tm.tokenization.tokenizeLinesAt(this._viewData.edit.range.startLineNumber, [lineToTokenize])?.[0];
            let tokens;
            if (t) {
                tokens = lineTokens_js_1.TokenArray.fromLineTokens(t).slice(edit.getRangeAfterReplace()).toLineTokens(this._viewData.edit.text, this._languageService.languageIdCodec);
            }
            else {
                tokens = lineTokens_js_1.LineTokens.createEmpty(this._viewData.edit.text, this._languageService.languageIdCodec);
            }
            const res = (0, renderLines_js_1.renderLines)(new renderLines_js_1.LineSource([tokens]), renderLines_js_1.RenderOptions.fromEditor(this._editor.editor).withSetWidth(false).withScrollBeyondLastColumn(0), [], this._line, true);
            this._line.style.width = `${res.minWidthInPx}px`;
        });
        const modifiedLineHeight = this._editor.observeLineHeightForPosition(this._viewData.edit.range.getStartPosition());
        const altCount = (0, observable_js_1.observableFromPromise)(this._viewData.alternativeAction?.count ?? new Promise(resolve => resolve(undefined))).map(c => c.value);
        const altModifierActive = (0, observable_js_1.observableFromEvent)(this, dom_js_1.ModifierKeyEmitter.getInstance().event, () => dom_js_1.ModifierKeyEmitter.getInstance().keyStatus.shiftKey);
        this._layout = (0, observable_js_1.derived)(this, reader => {
            this._renderTextEffect.read(reader);
            const widgetStart = this._start.read(reader);
            const widgetEnd = this._end.read(reader);
            // TODO@hediet better about widgetStart and widgetEnd in a single transaction!
            if (!widgetStart || !widgetEnd || widgetStart.x > widgetEnd.x || widgetStart.y > widgetEnd.y) {
                return undefined;
            }
            const lineHeight = modifiedLineHeight.read(reader);
            const scrollLeft = this._editor.scrollLeft.read(reader);
            const w = this._editor.getOption(editorOptions_js_1.EditorOption.fontInfo).read(reader).typicalHalfwidthCharacterWidth;
            const modifiedLeftOffset = 3 * w;
            const modifiedTopOffset = 4;
            const modifiedOffset = new point_js_1.Point(modifiedLeftOffset, modifiedTopOffset);
            let alternativeAction = undefined;
            if (this._viewData.alternativeAction) {
                const label = this._viewData.alternativeAction.label;
                const count = altCount.read(reader);
                const active = altModifierActive.read(reader);
                const occurrencesLabel = count !== undefined ? count === 1 ?
                    (0, nls_js_1.localize)('labelOccurence', "{0} 1 occurrence", label) :
                    (0, nls_js_1.localize)('labelOccurences', "{0} {1} occurrences", label, count)
                    : label;
                const keybindingTooltip = (0, nls_js_1.localize)('shiftToSeeOccurences', "{0} show occurrences", '[shift]');
                alternativeAction = {
                    label: count !== undefined ? (active ? occurrencesLabel : label) : label,
                    tooltip: occurrencesLabel ? `${occurrencesLabel}\n${keybindingTooltip}` : undefined,
                    icon: undefined, //this._viewData.alternativeAction.icon, Do not render icon fo the moment
                    count,
                    keybinding: this._keybindingService.lookupKeybinding(commandIds_js_1.inlineSuggestCommitAlternativeActionId),
                    active: altModifierActive,
                };
            }
            const originalLine = rect_js_1.Rect.fromPoints(widgetStart, widgetEnd).withHeight(lineHeight).translateX(-scrollLeft);
            const codeLine = rect_js_1.Rect.fromPointSize(originalLine.getLeftBottom().add(modifiedOffset), new point_js_1.Point(this._viewData.edit.text.length * w, originalLine.height));
            const modifiedLine = codeLine.withWidth(codeLine.width + (alternativeAction ? alternativeAction.label.length * w + 8 + 4 + 12 : 0));
            const lowerBackground = modifiedLine.withLeft(originalLine.left);
            // debugView(debugLogRects({ lowerBackground }, this._editor.editor.getContainerDomNode()), reader);
            return {
                alternativeAction,
                originalLine,
                codeLine,
                modifiedLine,
                lowerBackground,
                lineHeight,
            };
        });
        this.minEditorScrollHeight = (0, observable_js_1.derived)(this, reader => {
            const layout = (0, utils_js_1.mapOutFalsy)(this._layout).read(reader);
            if (!layout) {
                return 0;
            }
            return layout.read(reader).modifiedLine.bottom + BORDER_WIDTH + this._editor.editor.getScrollTop();
        });
        this._root = dom_js_1.n.div({
            class: 'word-replacement',
        }, [
            (0, observable_js_1.derived)(this, reader => {
                const layout = (0, utils_js_1.mapOutFalsy)(this._layout).read(reader);
                if (!layout) {
                    return [];
                }
                const originalBorderColor = (0, theme_js_1.getOriginalBorderColor)(this._tabAction).map(c => (0, colorUtils_js_1.asCssVariable)(c)).read(reader);
                const modifiedBorderColor = (0, theme_js_1.getModifiedBorderColor)(this._tabAction).map(c => (0, colorUtils_js_1.asCssVariable)(c)).read(reader);
                this._line.style.lineHeight = `${layout.read(reader).modifiedLine.height + 2 * BORDER_WIDTH}px`;
                const secondaryElementHovered = (0, observable_js_1.constObservable)(false); //this._secondaryElement.map((e, r) => e?.isHovered.read(r) ?? false);
                const alternativeAction = layout.map(l => l.alternativeAction);
                const alternativeActionActive = (0, observable_js_1.derived)(reader => (alternativeAction.read(reader)?.active.read(reader) ?? false) || secondaryElementHovered.read(reader));
                const isHighContrast = (0, observable_js_1.observableFromEvent)(this._themeService.onDidColorThemeChange, () => {
                    const theme = this._themeService.getColorTheme();
                    return theme.type === 'hcDark' || theme.type === 'hcLight';
                }).read(reader);
                const hcBorderColor = isHighContrast ? (0, theme_js_1.observeColor)(baseColors_js_1.contrastBorder, this._themeService).read(reader) : null;
                const primaryActiveStyles = {
                    borderColor: hcBorderColor ? hcBorderColor.toString() : modifiedBorderColor,
                    backgroundColor: (0, colorUtils_js_1.asCssVariable)(theme_js_1.modifiedChangedTextOverlayColor),
                    color: '',
                    opacity: '1',
                };
                const secondaryActiveStyles = {
                    borderColor: hcBorderColor ? hcBorderColor.toString() : (0, colorUtils_js_1.asCssVariable)(theme_js_1.inlineEditIndicatorPrimaryBorder),
                    backgroundColor: (0, colorUtils_js_1.asCssVariable)(theme_js_1.inlineEditIndicatorPrimaryBackground),
                    color: (0, colorUtils_js_1.asCssVariable)(theme_js_1.inlineEditIndicatorPrimaryForeground),
                    opacity: '1',
                };
                const passiveStyles = {
                    borderColor: hcBorderColor ? hcBorderColor.toString() : (0, theme_js_1.observeColor)(colorRegistry_js_1.editorHoverForeground, this._themeService).map(c => c.transparent(0.2).toString()).read(reader),
                    backgroundColor: (0, theme_js_1.getEditorBackgroundColor)(this._viewData.editorType),
                    color: '',
                    opacity: '0.7',
                };
                const editorBackground = (0, theme_js_1.getEditorBackgroundColor)(this._viewData.editorType);
                const primaryActionStyles = (0, observable_js_1.derived)(this, r => alternativeActionActive.read(r) ? primaryActiveStyles : primaryActiveStyles);
                const secondaryActionStyles = (0, observable_js_1.derived)(this, r => alternativeActionActive.read(r) ? secondaryActiveStyles : passiveStyles);
                // TODO@benibenj clicking the arrow does not accept suggestion anymore
                return [
                    dom_js_1.n.div({
                        id: DOM_ID_OVERLAY,
                        style: {
                            position: 'absolute',
                            ...(0, utils_js_1.rectToProps)((r) => (0, utils_js_1.getEditorValidOverlayRect)(this._editor).read(r)),
                            overflow: 'hidden',
                            pointerEvents: 'none',
                        }
                    }, [
                        dom_js_1.n.div({
                            style: {
                                position: 'absolute',
                                ...(0, utils_js_1.rectToProps)(reader => layout.read(reader).lowerBackground.withMargin(BORDER_WIDTH, 2 * BORDER_WIDTH, BORDER_WIDTH, 0)),
                                background: editorBackground,
                                cursor: 'pointer',
                                pointerEvents: 'auto',
                            },
                            onmousedown: (e) => this._mouseDown(e),
                        }),
                        dom_js_1.n.div({
                            id: DOM_ID_WIDGET,
                            style: {
                                position: 'absolute',
                                ...(0, utils_js_1.rectToProps)(reader => layout.read(reader).modifiedLine.withMargin(BORDER_WIDTH, 2 * BORDER_WIDTH)),
                                width: undefined,
                                pointerEvents: 'auto',
                                boxSizing: 'border-box',
                                borderRadius: `${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px`,
                                background: editorBackground,
                                display: 'flex',
                                justifyContent: 'left',
                                outline: `2px solid ${editorBackground}`,
                            },
                            onmousedown: (e) => this._mouseDown(e),
                        }, [
                            dom_js_1.n.div({
                                id: DOM_ID_REPLACEMENT,
                                style: {
                                    fontFamily: this._editor.getOption(editorOptions_js_1.EditorOption.fontFamily),
                                    fontSize: this._editor.getOption(editorOptions_js_1.EditorOption.fontSize),
                                    fontWeight: this._editor.getOption(editorOptions_js_1.EditorOption.fontWeight),
                                    width: (0, utils_js_1.rectToProps)(reader => layout.read(reader).codeLine.withMargin(BORDER_WIDTH, 2 * BORDER_WIDTH)).width,
                                    borderRadius: `${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px`,
                                    border: primaryActionStyles.map(s => `${BORDER_WIDTH}px solid ${s.borderColor}`),
                                    boxSizing: 'border-box',
                                    padding: `${BORDER_WIDTH}px`,
                                    opacity: primaryActionStyles.map(s => s.opacity),
                                    background: primaryActionStyles.map(s => s.backgroundColor),
                                    display: 'flex',
                                    justifyContent: 'left',
                                    alignItems: 'center',
                                    pointerEvents: 'auto',
                                    cursor: 'pointer',
                                },
                                obsRef: (elem) => {
                                    this._primaryElement.set(elem, undefined);
                                }
                            }, [this._line]),
                            (0, observable_js_1.derived)(this, reader => {
                                const altAction = alternativeAction.read(reader);
                                if (!altAction) {
                                    return undefined;
                                }
                                const keybinding = document.createElement('div');
                                const keybindingLabel = reader.store.add(new keybindingLabel_js_1.KeybindingLabel(keybinding, platform_js_1.OS, { ...keybindingLabel_js_1.unthemedKeybindingLabelOptions, disableTitle: true }));
                                keybindingLabel.set(altAction.keybinding);
                                return dom_js_1.n.div({
                                    id: DOM_ID_RENAME,
                                    style: {
                                        position: 'relative',
                                        borderRadius: `${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px`,
                                        borderTop: `${BORDER_WIDTH}px solid`,
                                        borderRight: `${BORDER_WIDTH}px solid`,
                                        borderBottom: `${BORDER_WIDTH}px solid`,
                                        borderLeft: `${BORDER_WIDTH}px solid`,
                                        borderColor: secondaryActionStyles.map(s => s.borderColor),
                                        opacity: secondaryActionStyles.map(s => s.opacity),
                                        color: secondaryActionStyles.map(s => s.color),
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        padding: '0 4px 0 1px',
                                        marginLeft: '4px',
                                        background: secondaryActionStyles.map(s => s.backgroundColor),
                                        cursor: 'pointer',
                                        textWrap: 'nowrap',
                                    },
                                    class: 'inline-edit-alternative-action-label',
                                    obsRef: (elem) => {
                                        this._secondaryElement.set(elem, undefined);
                                    },
                                    ref: (elem) => {
                                        if (altAction.tooltip) {
                                            reader.store.add(this._hoverService.setupDelayedHoverAtMouse(elem, { content: altAction.tooltip, appearance: { compact: true } }));
                                        }
                                    }
                                }, [
                                    keybinding,
                                    (0, dom_js_1.$)('div.inline-edit-alternative-action-label-separator'),
                                    altAction.icon ? (0, iconLabels_js_1.renderIcon)(altAction.icon) : undefined,
                                    altAction.label,
                                ]);
                            })
                        ]),
                        dom_js_1.n.div({
                            style: {
                                position: 'absolute',
                                ...(0, utils_js_1.rectToProps)(reader => layout.read(reader).originalLine.withMargin(BORDER_WIDTH)),
                                boxSizing: 'border-box',
                                borderRadius: `${theme_js_1.INLINE_EDITS_BORDER_RADIUS}px`,
                                border: `${BORDER_WIDTH}px solid ${originalBorderColor}`,
                                background: (0, colorUtils_js_1.asCssVariable)(theme_js_1.originalChangedTextOverlayColor),
                                pointerEvents: 'none',
                            }
                        }, []),
                        dom_js_1.n.svg({
                            width: 11,
                            height: 14,
                            viewBox: '0 0 11 14',
                            fill: 'none',
                            style: {
                                position: 'absolute',
                                left: layout.map(l => l.modifiedLine.left - 16),
                                top: layout.map(l => l.modifiedLine.top + Math.round((l.lineHeight - 14 - 5) / 2)),
                                pointerEvents: 'none',
                            },
                            onmousedown: (e) => this._mouseDown(e),
                        }, [
                            dom_js_1.n.svgElem('path', {
                                d: 'M1 0C1 2.98966 1 5.92087 1 8.49952C1 9.60409 1.89543 10.5 3 10.5H10.5',
                                stroke: (0, colorUtils_js_1.asCssVariable)(colorRegistry_js_1.editorHoverForeground),
                            }),
                            dom_js_1.n.svgElem('path', {
                                d: 'M6 7.5L9.99999 10.49998L6 13.5',
                                stroke: (0, colorUtils_js_1.asCssVariable)(colorRegistry_js_1.editorHoverForeground),
                            })
                        ]),
                    ])
                ];
            })
        ]).keepUpdated(this._store);
        this._register(this._editor.createOverlayWidget({
            domNode: this._root.element,
            minContentWidthInPx: (0, observable_js_1.constObservable)(0),
            position: (0, observable_js_1.constObservable)({ preference: { top: 0, left: 0 } }),
            allowEditorOverflow: false,
        }));
    }
    _mouseDown(e) {
        const target_id = traverseParentsUntilId(e.target, new Set([DOM_ID_WIDGET, DOM_ID_REPLACEMENT, DOM_ID_RENAME, DOM_ID_OVERLAY]));
        if (!target_id) {
            return;
        }
        e.preventDefault(); // This prevents that the editor loses focus
        this._onDidClick.fire(inlineEditsViewInterface_js_1.InlineEditClickEvent.create(e, target_id === DOM_ID_RENAME));
    }
}
exports.InlineEditsWordReplacementView = InlineEditsWordReplacementView;
InlineEditsWordReplacementView.MAX_LENGTH = 100;
function traverseParentsUntilId(element, ids) {
    let current = element;
    while (current) {
        if (ids.has(current.id)) {
            return current.id;
        }
        current = current.parentElement;
    }
    return null;
}
