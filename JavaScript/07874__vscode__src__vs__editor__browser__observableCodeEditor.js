"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ObservableCodeEditor = void 0;
exports.observableCodeEditor = observableCodeEditor;
const equals_js_1 = require("../../base/common/equals.js");
const lifecycle_js_1 = require("../../base/common/lifecycle.js");
const observable_js_1 = require("../../base/common/observable.js");
const editorOptions_js_1 = require("../common/config/editorOptions.js");
const lineRange_js_1 = require("../common/core/ranges/lineRange.js");
const offsetRange_js_1 = require("../common/core/ranges/offsetRange.js");
const position_js_1 = require("../common/core/position.js");
const selection_js_1 = require("../common/core/selection.js");
const editorBrowser_js_1 = require("./editorBrowser.js");
const point_js_1 = require("../common/core/2d/point.js");
/**
 * Returns a facade for the code editor that provides observables for various states/events.
*/
function observableCodeEditor(editor) {
    return ObservableCodeEditor.get(editor);
}
class ObservableCodeEditor extends lifecycle_js_1.Disposable {
    /**
     * Make sure that editor is not disposed yet!
    */
    static get(editor) {
        let result = ObservableCodeEditor._map.get(editor);
        if (!result) {
            result = new ObservableCodeEditor(editor);
            ObservableCodeEditor._map.set(editor, result);
            const d = editor.onDidDispose(() => {
                const item = ObservableCodeEditor._map.get(editor);
                if (item) {
                    ObservableCodeEditor._map.delete(editor);
                    item.dispose();
                    d.dispose();
                }
            });
        }
        return result;
    }
    _beginUpdate() {
        this._updateCounter++;
        if (this._updateCounter === 1) {
            this._currentTransaction = new observable_js_1.TransactionImpl(() => {
                /** @description Update editor state */
            });
        }
    }
    _endUpdate() {
        this._updateCounter--;
        if (this._updateCounter === 0) {
            const t = this._currentTransaction;
            this._currentTransaction = undefined;
            t.finish();
        }
    }
    constructor(editor) {
        super();
        this.editor = editor;
        this._updateCounter = 0;
        this._currentTransaction = undefined;
        this._model = (0, observable_js_1.observableValue)(this, this.editor.getModel());
        this.model = this._model;
        this.isReadonly = (0, observable_js_1.observableFromEventOpts)({ owner: this, getTransaction: () => this._currentTransaction }, this.editor.onDidChangeConfiguration, () => this.editor.getOption(editorOptions_js_1.EditorOption.readOnly));
        this._versionId = (0, observable_js_1.observableValueOpts)({ owner: this, lazy: true }, this.editor.getModel()?.getVersionId() ?? null);
        this.versionId = this._versionId;
        this._selections = (0, observable_js_1.observableValueOpts)({ owner: this, equalsFn: (0, equals_js_1.equalsIfDefinedC)((0, equals_js_1.arrayEqualsC)(selection_js_1.Selection.selectionsEqual)), lazy: true }, this.editor.getSelections() ?? null);
        this.selections = this._selections;
        this.positions = (0, observable_js_1.derivedOpts)({ owner: this, equalsFn: (0, equals_js_1.equalsIfDefinedC)((0, equals_js_1.arrayEqualsC)(position_js_1.Position.equals)) }, reader => this.selections.read(reader)?.map(s => s.getStartPosition()) ?? null);
        this.isFocused = (0, observable_js_1.observableFromEventOpts)({ owner: this, getTransaction: () => this._currentTransaction }, e => {
            const d1 = this.editor.onDidFocusEditorWidget(e);
            const d2 = this.editor.onDidBlurEditorWidget(e);
            return {
                dispose() {
                    d1.dispose();
                    d2.dispose();
                }
            };
        }, () => this.editor.hasWidgetFocus());
        this.isTextFocused = (0, observable_js_1.observableFromEventOpts)({ owner: this, getTransaction: () => this._currentTransaction }, e => {
            const d1 = this.editor.onDidFocusEditorText(e);
            const d2 = this.editor.onDidBlurEditorText(e);
            return {
                dispose() {
                    d1.dispose();
                    d2.dispose();
                }
            };
        }, () => this.editor.hasTextFocus());
        this.inComposition = (0, observable_js_1.observableFromEventOpts)({ owner: this, getTransaction: () => this._currentTransaction }, e => {
            const d1 = this.editor.onDidCompositionStart(() => {
                e(undefined);
            });
            const d2 = this.editor.onDidCompositionEnd(() => {
                e(undefined);
            });
            return {
                dispose() {
                    d1.dispose();
                    d2.dispose();
                }
            };
        }, () => this.editor.inComposition);
        this.value = (0, observable_js_1.derivedWithSetter)(this, reader => { this.versionId.read(reader); return this.model.read(reader)?.getValue() ?? ''; }, (value, tx) => {
            const model = this.model.get();
            if (model !== null) {
                if (value !== model.getValue()) {
                    model.setValue(value);
                }
            }
        });
        this.valueIsEmpty = (0, observable_js_1.derived)(this, reader => { this.versionId.read(reader); return this.editor.getModel()?.getValueLength() === 0; });
        this.cursorSelection = (0, observable_js_1.derivedOpts)({ owner: this, equalsFn: (0, equals_js_1.equalsIfDefinedC)(selection_js_1.Selection.selectionsEqual) }, reader => this.selections.read(reader)?.[0] ?? null);
        this.cursorPosition = (0, observable_js_1.derivedOpts)({ owner: this, equalsFn: position_js_1.Position.equals }, reader => this.selections.read(reader)?.[0]?.getPosition() ?? null);
        this.cursorLineNumber = (0, observable_js_1.derived)(this, reader => this.cursorPosition.read(reader)?.lineNumber ?? null);
        this.onDidType = (0, observable_js_1.observableSignal)(this);
        this.onDidPaste = (0, observable_js_1.observableSignal)(this);
        this.scrollTop = (0, observable_js_1.observableFromEventOpts)({ owner: this, getTransaction: () => this._currentTransaction }, this.editor.onDidScrollChange, () => this.editor.getScrollTop());
        this.scrollLeft = (0, observable_js_1.observableFromEventOpts)({ owner: this, getTransaction: () => this._currentTransaction }, this.editor.onDidScrollChange, () => this.editor.getScrollLeft());
        this.layoutInfo = (0, observable_js_1.observableFromEventOpts)({ owner: this, getTransaction: () => this._currentTransaction }, this.editor.onDidLayoutChange, () => this.editor.getLayoutInfo());
        this.layoutInfoContentLeft = this.layoutInfo.map(l => l.contentLeft);
        this.layoutInfoDecorationsLeft = this.layoutInfo.map(l => l.decorationsLeft);
        this.layoutInfoWidth = this.layoutInfo.map(l => l.width);
        this.layoutInfoHeight = this.layoutInfo.map(l => l.height);
        this.layoutInfoMinimap = this.layoutInfo.map(l => l.minimap);
        this.layoutInfoVerticalScrollbarWidth = this.layoutInfo.map(l => l.verticalScrollbarWidth);
        this.contentWidth = (0, observable_js_1.observableFromEventOpts)({ owner: this, getTransaction: () => this._currentTransaction }, this.editor.onDidContentSizeChange, () => this.editor.getContentWidth());
        this.contentHeight = (0, observable_js_1.observableFromEventOpts)({ owner: this, getTransaction: () => this._currentTransaction }, this.editor.onDidContentSizeChange, () => this.editor.getContentHeight());
        this._onDidChangeViewZones = (0, observable_js_1.observableSignalFromEvent)(this, this.editor.onDidChangeViewZones);
        this._onDidHiddenAreasChanged = (0, observable_js_1.observableSignalFromEvent)(this, this.editor.onDidChangeHiddenAreas);
        this._onDidLineHeightChanged = (0, observable_js_1.observableSignalFromEvent)(this, this.editor.onDidChangeLineHeight);
        this._widgetCounter = 0;
        this.openedPeekWidgets = (0, observable_js_1.observableValue)(this, 0);
        this._register(this.editor.onBeginUpdate(() => this._beginUpdate()));
        this._register(this.editor.onEndUpdate(() => this._endUpdate()));
        this._register(this.editor.onDidChangeModel(() => {
            this._beginUpdate();
            try {
                this._model.set(this.editor.getModel(), this._currentTransaction);
                this._forceUpdate();
            }
            finally {
                this._endUpdate();
            }
        }));
        this._register(this.editor.onDidType((e) => {
            this._beginUpdate();
            try {
                this._forceUpdate();
                this.onDidType.trigger(this._currentTransaction, e);
            }
            finally {
                this._endUpdate();
            }
        }));
        this._register(this.editor.onDidPaste((e) => {
            this._beginUpdate();
            try {
                this._forceUpdate();
                this.onDidPaste.trigger(this._currentTransaction, e);
            }
            finally {
                this._endUpdate();
            }
        }));
        this._register(this.editor.onDidChangeModelContent(e => {
            this._beginUpdate();
            try {
                this._versionId.set(this.editor.getModel()?.getVersionId() ?? null, this._currentTransaction, e);
                this._forceUpdate();
            }
            finally {
                this._endUpdate();
            }
        }));
        this._register(this.editor.onDidChangeCursorSelection(e => {
            this._beginUpdate();
            try {
                this._selections.set(this.editor.getSelections(), this._currentTransaction, e);
                this._forceUpdate();
            }
            finally {
                this._endUpdate();
            }
        }));
        this.domNode = (0, observable_js_1.derived)(reader => {
            this.model.read(reader);
            return this.editor.getDomNode();
        });
    }
    /**
     * Batches the transactions started by observableFromEvent.
     *
     * If the callback causes the editor to fire an event that updates
     * an observable value backed by observableFromEvent (such as scrollTop etc.),
     * then all such updates will be part of the same transaction.
    */
    transaction(cb) {
        this._beginUpdate();
        try {
            return cb(this._currentTransaction);
        }
        finally {
            this._endUpdate();
        }
    }
    forceUpdate(cb) {
        this._beginUpdate();
        try {
            this._forceUpdate();
            if (!cb) {
                return undefined;
            }
            return cb(this._currentTransaction);
        }
        finally {
            this._endUpdate();
        }
    }
    _forceUpdate() {
        this._beginUpdate();
        try {
            this._model.set(this.editor.getModel(), this._currentTransaction);
            this._versionId.set(this.editor.getModel()?.getVersionId() ?? null, this._currentTransaction, undefined);
            this._selections.set(this.editor.getSelections(), this._currentTransaction, undefined);
        }
        finally {
            this._endUpdate();
        }
    }
    getOption(id, debugLocation = observable_js_1.DebugLocation.ofCaller()) {
        return (0, observable_js_1.observableFromEvent)(this, cb => this.editor.onDidChangeConfiguration(e => {
            if (e.hasChanged(id)) {
                cb(undefined);
            }
        }), () => this.editor.getOption(id), debugLocation);
    }
    setDecorations(decorations) {
        const d = new lifecycle_js_1.DisposableStore();
        const decorationsCollection = this.editor.createDecorationsCollection();
        d.add((0, observable_js_1.autorunOpts)({ owner: this, debugName: () => `Apply decorations from ${decorations.debugName}` }, reader => {
            const d = decorations.read(reader);
            decorationsCollection.set(d);
        }));
        d.add({
            dispose: () => {
                decorationsCollection.clear();
            }
        });
        return d;
    }
    createOverlayWidget(widget) {
        const overlayWidgetId = 'observableOverlayWidget' + (this._widgetCounter++);
        const w = {
            getDomNode: () => widget.domNode,
            getPosition: () => widget.position.get(),
            getId: () => overlayWidgetId,
            allowEditorOverflow: widget.allowEditorOverflow,
            getMinContentWidthInPx: () => widget.minContentWidthInPx.get(),
        };
        this.editor.addOverlayWidget(w);
        const d = (0, observable_js_1.autorun)(reader => {
            widget.position.read(reader);
            widget.minContentWidthInPx.read(reader);
            this.editor.layoutOverlayWidget(w);
        });
        return (0, lifecycle_js_1.toDisposable)(() => {
            d.dispose();
            this.editor.removeOverlayWidget(w);
        });
    }
    createContentWidget(widget) {
        const contentWidgetId = 'observableContentWidget' + (this._widgetCounter++);
        const w = {
            getDomNode: () => widget.domNode,
            getPosition: () => widget.position.get(),
            getId: () => contentWidgetId,
            allowEditorOverflow: widget.allowEditorOverflow,
        };
        this.editor.addContentWidget(w);
        const d = (0, observable_js_1.autorun)(reader => {
            widget.position.read(reader);
            this.editor.layoutContentWidget(w);
        });
        return (0, lifecycle_js_1.toDisposable)(() => {
            d.dispose();
            this.editor.removeContentWidget(w);
        });
    }
    observeLineOffsetRange(lineRange, store) {
        const start = this.observePosition(lineRange.map(r => new position_js_1.Position(r.startLineNumber, 1)), store);
        const end = this.observePosition(lineRange.map(r => new position_js_1.Position(r.endLineNumberExclusive + 1, 1)), store);
        return (0, observable_js_1.derived)(reader => {
            start.read(reader);
            end.read(reader);
            const range = lineRange.read(reader);
            const lineCount = this.model.read(reader)?.getLineCount();
            const s = ((typeof lineCount !== 'undefined' && range.startLineNumber > lineCount
                ? this.editor.getBottomForLineNumber(lineCount)
                : this.editor.getTopForLineNumber(range.startLineNumber))
                - this.scrollTop.read(reader));
            const e = range.isEmpty ? s : (this.editor.getBottomForLineNumber(range.endLineNumberExclusive - 1) - this.scrollTop.read(reader));
            return new offsetRange_js_1.OffsetRange(s, e);
        });
    }
    /**
     * Uses an approximation if the exact position cannot be determined.
     */
    getLeftOfPosition(position, reader) {
        this.layoutInfo.read(reader);
        this.value.read(reader);
        let offset = this.editor.getOffsetForColumn(position.lineNumber, position.column);
        if (offset === -1) {
            // approximation
            const typicalHalfwidthCharacterWidth = this.editor.getOption(editorOptions_js_1.EditorOption.fontInfo).typicalHalfwidthCharacterWidth;
            const approximation = position.column * typicalHalfwidthCharacterWidth;
            offset = approximation;
        }
        return offset;
    }
    observePosition(position, store) {
        let pos = position.get();
        const result = (0, observable_js_1.observableValueOpts)({ owner: this, debugName: () => `topLeftOfPosition${pos?.toString()}`, equalsFn: (0, equals_js_1.equalsIfDefinedC)(point_js_1.Point.equals) }, new point_js_1.Point(0, 0));
        const contentWidgetId = `observablePositionWidget` + (this._widgetCounter++);
        const domNode = document.createElement('div');
        const w = {
            getDomNode: () => domNode,
            getPosition: () => {
                return pos ? { preference: [editorBrowser_js_1.ContentWidgetPositionPreference.EXACT], position: position.get() } : null;
            },
            getId: () => contentWidgetId,
            allowEditorOverflow: false,
            useDisplayNone: true,
            afterRender: (position, coordinate) => {
                const model = this._model.get();
                if (model && pos && pos.lineNumber > model.getLineCount()) {
                    // the position is after the last line
                    result.set(new point_js_1.Point(0, this.editor.getBottomForLineNumber(model.getLineCount()) - this.scrollTop.get()), undefined);
                }
                else {
                    result.set(coordinate ? new point_js_1.Point(coordinate.left, coordinate.top) : null, undefined);
                }
            },
        };
        this.editor.addContentWidget(w);
        store.add((0, observable_js_1.autorun)(reader => {
            pos = position.read(reader);
            this.editor.layoutContentWidget(w);
        }));
        store.add((0, lifecycle_js_1.toDisposable)(() => {
            this.editor.removeContentWidget(w);
        }));
        return result;
    }
    isTargetHovered(predicate, store) {
        const isHovered = (0, observable_js_1.observableValue)('isInjectedTextHovered', false);
        store.add(this.editor.onMouseMove(e => {
            const val = predicate(e);
            isHovered.set(val, undefined);
        }));
        store.add(this.editor.onMouseLeave(E => {
            isHovered.set(false, undefined);
        }));
        return isHovered;
    }
    observeLineHeightForPosition(position) {
        return (0, observable_js_1.derived)(reader => {
            const pos = position instanceof position_js_1.Position ? position : position.read(reader);
            if (pos === null) {
                return null;
            }
            this.getOption(editorOptions_js_1.EditorOption.lineHeight).read(reader);
            return this.editor.getLineHeightForPosition(pos);
        });
    }
    observeLineHeightForLine(lineNumber) {
        if (typeof lineNumber === 'number') {
            return this.observeLineHeightForPosition(new position_js_1.Position(lineNumber, 1));
        }
        return (0, observable_js_1.derived)(reader => {
            const line = lineNumber.read(reader);
            if (line === null) {
                return null;
            }
            return this.observeLineHeightForPosition(new position_js_1.Position(line, 1)).read(reader);
        });
    }
    observeLineHeightsForLineRange(lineNumber) {
        return (0, observable_js_1.derived)(reader => {
            const range = lineNumber instanceof lineRange_js_1.LineRange ? lineNumber : lineNumber.read(reader);
            const heights = [];
            for (let i = range.startLineNumber; i < range.endLineNumberExclusive; i++) {
                heights.push(this.observeLineHeightForLine(i).read(reader));
            }
            return heights;
        });
    }
    /**
     * Get the vertical position (top offset) for the line's bottom w.r.t. to the first line.
     */
    observeTopForLineNumber(lineNumber) {
        return (0, observable_js_1.derived)(reader => {
            this.layoutInfo.read(reader);
            this._onDidChangeViewZones.read(reader);
            this._onDidHiddenAreasChanged.read(reader);
            this._onDidLineHeightChanged.read(reader);
            this._versionId.read(reader);
            return this.editor.getTopForLineNumber(lineNumber);
        });
    }
    /**
     * Get the vertical position (top offset) for the line's bottom w.r.t. to the first line.
     */
    observeBottomForLineNumber(lineNumber) {
        return (0, observable_js_1.derived)(reader => {
            this.layoutInfo.read(reader);
            this._onDidChangeViewZones.read(reader);
            this._onDidHiddenAreasChanged.read(reader);
            this._onDidLineHeightChanged.read(reader);
            this._versionId.read(reader);
            return this.editor.getBottomForLineNumber(lineNumber);
        });
    }
}
exports.ObservableCodeEditor = ObservableCodeEditor;
ObservableCodeEditor._map = new Map();
