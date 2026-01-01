"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.JumpToView = void 0;
const dom_js_1 = require("../../../../../../../base/browser/dom.js");
const keybindingLabel_js_1 = require("../../../../../../../base/browser/ui/keybindingLabel/keybindingLabel.js");
const async_js_1 = require("../../../../../../../base/common/async.js");
const lifecycle_js_1 = require("../../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../../base/common/observable.js");
const platform_js_1 = require("../../../../../../../base/common/platform.js");
const defaultStyles_js_1 = require("../../../../../../../platform/theme/browser/defaultStyles.js");
const colorUtils_js_1 = require("../../../../../../../platform/theme/common/colorUtils.js");
const rect_js_1 = require("../../../../../../common/core/2d/rect.js");
const range_js_1 = require("../../../../../../common/core/range.js");
const commandIds_js_1 = require("../../../controller/commandIds.js");
const theme_js_1 = require("../theme.js");
const utils_js_1 = require("../utils/utils.js");
class JumpToView extends lifecycle_js_1.Disposable {
    constructor(_editor, options, _data, _themeService, _keybindingService, _contextKeyService) {
        super();
        this._editor = _editor;
        this._data = _data;
        this._themeService = _themeService;
        this._keybindingService = _keybindingService;
        this._contextKeyService = _contextKeyService;
        this._styles = (0, observable_js_1.derived)(this, reader => ({
            background: (0, theme_js_1.getEditorBlendedColor)(theme_js_1.inlineEditIndicatorPrimaryBackground, this._themeService).read(reader).toString(),
            foreground: (0, theme_js_1.getEditorBlendedColor)(theme_js_1.inlineEditIndicatorPrimaryForeground, this._themeService).read(reader).toString(),
            border: (0, theme_js_1.getEditorBlendedColor)(theme_js_1.inlineEditIndicatorPrimaryBorder, this._themeService).read(reader).toString(),
        }));
        this._pos = (0, observable_js_1.derived)(this, reader => {
            return this._editor.observePosition((0, observable_js_1.derived)(reader => this._data.read(reader)?.jumpToPosition || null), reader.store);
        }).flatten();
        this._layout = (0, observable_js_1.derived)(this, reader => {
            const data = this._data.read(reader);
            if (!data) {
                return undefined;
            }
            const position = data.jumpToPosition;
            const lineHeight = this._editor.observeLineHeightForLine((0, observable_js_1.constObservable)(position.lineNumber)).read(reader);
            const scrollLeft = this._editor.scrollLeft.read(reader);
            const point = this._pos.read(reader);
            if (!point) {
                return undefined;
            }
            const layout = this._editor.layoutInfo.read(reader);
            const widgetRect = rect_js_1.Rect.fromLeftTopWidthHeight(point.x + layout.contentLeft + 2 - scrollLeft, point.y, 100, lineHeight);
            return {
                widgetRect,
            };
        });
        this._blink = animateFixedValues([
            { value: true, durationMs: 600 },
            { value: false, durationMs: 600 },
        ]);
        this._widget = dom_js_1.n.div({
            class: 'inline-edit-jump-to-widget',
            style: {
                position: 'absolute',
                display: this._layout.map(l => l ? 'flex' : 'none'),
                alignItems: 'center',
                cursor: 'pointer',
                userSelect: 'none',
                ...(0, utils_js_1.rectToProps)(reader => this._layout.read(reader)?.widgetRect),
            }
        }, (0, observable_js_1.derived)(reader => {
            if (this._data.read(reader) === undefined) {
                return [];
            }
            // Main content container with rounded border
            return dom_js_1.n.div({
                style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '0 4px',
                    height: '100%',
                    backgroundColor: this._styles.map(s => s.background),
                    ['--vscodeIconForeground']: this._styles.map(s => s.foreground),
                    border: this._styles.map(s => `1px solid ${s.border}`),
                    borderRadius: '3px',
                    boxSizing: 'border-box',
                    fontSize: '11px',
                    color: this._styles.map(s => s.foreground),
                }
            }, [
                this._style === 'cursor' ?
                    dom_js_1.n.elem('div', {
                        style: {
                            borderLeft: '2px solid',
                            height: 14,
                            opacity: this._blink.map(b => b ? '0' : '1'),
                        }
                    }) :
                    [
                        (0, observable_js_1.derived)(() => dom_js_1.n.elem('div', {}, keybindingLabel(this._keybinding))),
                        dom_js_1.n.elem('div', { style: { lineHeight: this._layout.map(l => l?.widgetRect.height), marginTop: '-2px' } }, ['to jump',])
                    ],
            ]);
        }));
        this._style = options.style;
        this._keybinding = this._getKeybinding(commandIds_js_1.inlineSuggestCommitId);
        const widget = this._widget.keepUpdated(this._store);
        this._register(this._editor.createOverlayWidget({
            domNode: widget.element,
            position: (0, observable_js_1.constObservable)(null),
            allowEditorOverflow: false,
            minContentWidthInPx: (0, observable_js_1.constObservable)(0),
        }));
        this._register(this._editor.setDecorations((0, observable_js_1.derived)(reader => {
            const data = this._data.read(reader);
            if (!data) {
                return [];
            }
            // use injected text at position
            return [{
                    range: range_js_1.Range.fromPositions(data.jumpToPosition, data.jumpToPosition),
                    options: {
                        description: 'inline-edit-jump-to-decoration',
                        inlineClassNameAffectsLetterSpacing: true,
                        showIfCollapsed: true,
                        after: {
                            content: this._style === 'label' ? '          ' : '  ',
                        }
                    },
                }];
        })));
    }
    _getKeybinding(commandId, debugLocation = observable_js_1.DebugLocation.ofCaller()) {
        if (!commandId) {
            return (0, observable_js_1.constObservable)(undefined);
        }
        return (0, observable_js_1.observableFromEvent)(this, this._contextKeyService.onDidChangeContext, () => this._keybindingService.lookupKeybinding(commandId), debugLocation);
        // TODO: use contextkeyservice to use different renderings
    }
}
exports.JumpToView = JumpToView;
function animateFixedValues(values, debugLocation = observable_js_1.DebugLocation.ofCaller()) {
    let idx = 0;
    return (0, observable_js_1.observableFromEvent)(undefined, (l) => {
        idx = 0;
        const timer = new async_js_1.RunOnceScheduler(() => {
            idx = (idx + 1) % values.length;
            l(null);
            timer.schedule(values[idx].durationMs);
        }, 0);
        timer.schedule(0);
        return timer;
    }, () => {
        return values[idx].value;
    }, debugLocation);
}
function keybindingLabel(keybinding) {
    return (0, observable_js_1.derived)(_reader => dom_js_1.n.div({
        style: {},
        ref: elem => {
            const keybindingLabel = _reader.store.add(new keybindingLabel_js_1.KeybindingLabel(elem, platform_js_1.OS, {
                disableTitle: true,
                ...defaultStyles_js_1.defaultKeybindingLabelStyles,
                keybindingLabelShadow: undefined,
                keybindingLabelForeground: (0, colorUtils_js_1.asCssVariable)(theme_js_1.inlineEditIndicatorPrimaryForeground),
                keybindingLabelBackground: 'transparent',
                keybindingLabelBorder: (0, colorUtils_js_1.asCssVariable)(theme_js_1.inlineEditIndicatorPrimaryForeground),
                keybindingLabelBottomBorder: undefined,
            }));
            _reader.store.add((0, observable_js_1.autorun)(reader => {
                keybindingLabel.set(keybinding.read(reader));
            }));
        }
    }));
}
