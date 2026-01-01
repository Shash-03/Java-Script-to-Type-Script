"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.MergeEditorResolverContribution = exports.MergeEditorOpenHandlerContribution = exports.MergeEditor = void 0;
const dom_js_1 = require("../../../../../base/browser/dom.js");
const grid_js_1 = require("../../../../../base/browser/ui/grid/grid.js");
const splitview_js_1 = require("../../../../../base/browser/ui/splitview/splitview.js");
const color_js_1 = require("../../../../../base/common/color.js");
const errors_js_1 = require("../../../../../base/common/errors.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const types_js_1 = require("../../../../../base/common/types.js");
require("./media/mergeEditor.css");
const editorCommon_js_1 = require("../../../../../editor/common/editorCommon.js");
const nls_js_1 = require("../../../../../nls.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const textEditor_js_1 = require("../../../../browser/parts/editor/textEditor.js");
const editor_js_1 = require("../../../../common/editor.js");
const editorOptions_js_1 = require("../../../../common/editor/editorOptions.js");
const toggleWordWrap_js_1 = require("../../../codeEditor/browser/toggleWordWrap.js");
const mergeEditorInput_js_1 = require("../mergeEditorInput.js");
const utils_js_1 = require("../utils.js");
const baseCodeEditorView_js_1 = require("./editors/baseCodeEditorView.js");
const scrollSynchronizer_js_1 = require("./scrollSynchronizer.js");
const viewModel_js_1 = require("./viewModel.js");
const viewZones_js_1 = require("./viewZones.js");
const mergeEditor_js_1 = require("../../common/mergeEditor.js");
const settingsEditorColorRegistry_js_1 = require("../../../preferences/common/settingsEditorColorRegistry.js");
const editorResolverService_js_1 = require("../../../../services/editor/common/editorResolverService.js");
require("./colors.js");
const inputCodeEditorView_js_1 = require("./editors/inputCodeEditorView.js");
const resultCodeEditorView_js_1 = require("./editors/resultCodeEditorView.js");
class MergeEditor extends textEditor_js_1.AbstractTextEditor {
    get viewModel() {
        return this._viewModel;
    }
    get inputModel() {
        return this._inputModel;
    }
    get model() {
        return this.inputModel.get()?.model;
    }
    constructor(group, instantiation, contextKeyService, telemetryService, storageService, themeService, textResourceConfigurationService, editorService, editorGroupService, fileService, _codeEditorService) {
        super(MergeEditor.ID, group, telemetryService, instantiation, storageService, textResourceConfigurationService, themeService, editorService, editorGroupService, fileService);
        this.contextKeyService = contextKeyService;
        this._codeEditorService = _codeEditorService;
        this._sessionDisposables = new lifecycle_js_1.DisposableStore();
        this._viewModel = (0, observable_js_1.observableValue)(this, undefined);
        this._grid = this._register(new lifecycle_js_1.MutableDisposable());
        this.input1View = this._register(this.instantiationService.createInstance(inputCodeEditorView_js_1.InputCodeEditorView, 1, this._viewModel));
        this.baseView = (0, observable_js_1.observableValue)(this, undefined);
        this.baseViewOptions = (0, observable_js_1.observableValue)(this, undefined);
        this.input2View = this._register(this.instantiationService.createInstance(inputCodeEditorView_js_1.InputCodeEditorView, 2, this._viewModel));
        this.inputResultView = this._register(this.instantiationService.createInstance(resultCodeEditorView_js_1.ResultCodeEditorView, this._viewModel));
        this._layoutMode = this.instantiationService.createInstance(MergeEditorLayoutStore);
        this._layoutModeObs = (0, observable_js_1.observableValue)(this, this._layoutMode.value);
        this._ctxIsMergeEditor = mergeEditor_js_1.ctxIsMergeEditor.bindTo(this.contextKeyService);
        this._ctxUsesColumnLayout = mergeEditor_js_1.ctxMergeEditorLayout.bindTo(this.contextKeyService);
        this._ctxShowBase = mergeEditor_js_1.ctxMergeEditorShowBase.bindTo(this.contextKeyService);
        this._ctxShowBaseAtTop = mergeEditor_js_1.ctxMergeEditorShowBaseAtTop.bindTo(this.contextKeyService);
        this._ctxResultUri = mergeEditor_js_1.ctxMergeResultUri.bindTo(this.contextKeyService);
        this._ctxBaseUri = mergeEditor_js_1.ctxMergeBaseUri.bindTo(this.contextKeyService);
        this._ctxShowNonConflictingChanges = mergeEditor_js_1.ctxMergeEditorShowNonConflictingChanges.bindTo(this.contextKeyService);
        this._inputModel = (0, observable_js_1.observableValue)(this, undefined);
        this.viewZoneComputer = new viewZones_js_1.ViewZoneComputer(this.input1View.editor, this.input2View.editor, this.inputResultView.editor);
        this.scrollSynchronizer = this._register(new scrollSynchronizer_js_1.ScrollSynchronizer(this._viewModel, this.input1View, this.input2View, this.baseView, this.inputResultView, this._layoutModeObs));
        this._onDidChangeSizeConstraints = new event_js_1.Emitter();
        this.onDidChangeSizeConstraints = this._onDidChangeSizeConstraints.event;
        this.baseViewDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.showNonConflictingChangesStore = this.instantiationService.createInstance((utils_js_1.PersistentStore), 'mergeEditor/showNonConflictingChanges');
        this.showNonConflictingChanges = (0, observable_js_1.observableValue)(this, this.showNonConflictingChangesStore.get() ?? false);
    }
    dispose() {
        this._sessionDisposables.dispose();
        this._ctxIsMergeEditor.reset();
        this._ctxUsesColumnLayout.reset();
        this._ctxShowNonConflictingChanges.reset();
        super.dispose();
    }
    get minimumWidth() {
        return this._layoutMode.value.kind === 'mixed'
            ? this.input1View.view.minimumWidth + this.input2View.view.minimumWidth
            : this.input1View.view.minimumWidth + this.input2View.view.minimumWidth + this.inputResultView.view.minimumWidth;
    }
    // #endregion
    getTitle() {
        if (this.input) {
            return this.input.getName();
        }
        return (0, nls_js_1.localize)('mergeEditor', "Text Merge Editor");
    }
    createEditorControl(parent, initialOptions) {
        this.rootHtmlElement = parent;
        parent.classList.add('merge-editor');
        this.applyLayout(this._layoutMode.value);
        this.applyOptions(initialOptions);
    }
    updateEditorControlOptions(options) {
        this.applyOptions(options);
    }
    applyOptions(options) {
        const inputOptions = (0, utils_js_1.deepMerge)(options, {
            minimap: { enabled: false },
            glyphMargin: false,
            lineNumbersMinChars: 2
        });
        const readOnlyInputOptions = (0, utils_js_1.deepMerge)(inputOptions, {
            readOnly: true,
            readOnlyMessage: undefined
        });
        this.input1View.updateOptions(readOnlyInputOptions);
        this.input2View.updateOptions(readOnlyInputOptions);
        this.baseViewOptions.set({ ...this.input2View.editor.getRawOptions() }, undefined);
        this.inputResultView.updateOptions(inputOptions);
    }
    getMainControl() {
        return this.inputResultView.editor;
    }
    layout(dimension) {
        this._grid.value?.layout(dimension.width, dimension.height);
    }
    async setInput(input, options, context, token) {
        if (!(input instanceof mergeEditorInput_js_1.MergeEditorInput)) {
            throw new errors_js_1.BugIndicatingError('ONLY MergeEditorInput is supported');
        }
        await super.setInput(input, options, context, token);
        this._sessionDisposables.clear();
        (0, observable_js_1.transaction)(tx => {
            this._viewModel.set(undefined, tx);
            this._inputModel.set(undefined, tx);
        });
        const inputModel = await input.resolve();
        const model = inputModel.model;
        const viewModel = this.instantiationService.createInstance(viewModel_js_1.MergeEditorViewModel, model, this.input1View, this.input2View, this.inputResultView, this.baseView, this.showNonConflictingChanges);
        model.telemetry.reportMergeEditorOpened({
            combinableConflictCount: model.combinableConflictCount,
            conflictCount: model.conflictCount,
            baseTop: this._layoutModeObs.get().showBaseAtTop,
            baseVisible: this._layoutModeObs.get().showBase,
            isColumnView: this._layoutModeObs.get().kind === 'columns',
        });
        (0, observable_js_1.transaction)(tx => {
            this._viewModel.set(viewModel, tx);
            this._inputModel.set(inputModel, tx);
        });
        this._sessionDisposables.add(viewModel);
        // Track focus changes to update the editor name
        this._sessionDisposables.add((0, observable_js_1.autorun)(reader => {
            /** @description Update focused editor name based on focus */
            const focusedType = viewModel.focusedEditorType.read(reader);
            if (!(input instanceof mergeEditorInput_js_1.MergeEditorInput)) {
                return;
            }
            input.updateFocusedEditor(focusedType || 'result');
        }));
        // Set/unset context keys based on input
        this._ctxResultUri.set(inputModel.resultUri.toString());
        this._ctxBaseUri.set(model.base.uri.toString());
        this._sessionDisposables.add((0, lifecycle_js_1.toDisposable)(() => {
            this._ctxBaseUri.reset();
            this._ctxResultUri.reset();
        }));
        const viewZoneRegistrationStore = new lifecycle_js_1.DisposableStore();
        this._sessionDisposables.add(viewZoneRegistrationStore);
        // Set the view zones before restoring view state!
        // Otherwise scrolling will be off
        this._sessionDisposables.add((0, observable_js_1.autorunWithStore)((reader) => {
            /** @description update alignment view zones */
            const baseView = this.baseView.read(reader);
            const resultScrollTop = this.inputResultView.editor.getScrollTop();
            this.scrollSynchronizer.stopSync();
            viewZoneRegistrationStore.clear();
            this.inputResultView.editor.changeViewZones(resultViewZoneAccessor => {
                const layout = this._layoutModeObs.read(reader);
                const shouldAlignResult = layout.kind === 'columns';
                const shouldAlignBase = layout.kind === 'mixed' && !layout.showBaseAtTop;
                this.input1View.editor.changeViewZones(input1ViewZoneAccessor => {
                    this.input2View.editor.changeViewZones(input2ViewZoneAccessor => {
                        if (baseView) {
                            baseView.editor.changeViewZones(baseViewZoneAccessor => {
                                viewZoneRegistrationStore.add(this.setViewZones(reader, viewModel, this.input1View.editor, input1ViewZoneAccessor, this.input2View.editor, input2ViewZoneAccessor, baseView.editor, baseViewZoneAccessor, shouldAlignBase, this.inputResultView.editor, resultViewZoneAccessor, shouldAlignResult));
                            });
                        }
                        else {
                            viewZoneRegistrationStore.add(this.setViewZones(reader, viewModel, this.input1View.editor, input1ViewZoneAccessor, this.input2View.editor, input2ViewZoneAccessor, undefined, undefined, false, this.inputResultView.editor, resultViewZoneAccessor, shouldAlignResult));
                        }
                    });
                });
            });
            this.inputResultView.editor.setScrollTop(resultScrollTop, editorCommon_js_1.ScrollType.Smooth);
            this.scrollSynchronizer.startSync();
            this.scrollSynchronizer.updateScrolling();
        }));
        const viewState = this.loadEditorViewState(input, context);
        if (viewState) {
            this._applyViewState(viewState);
        }
        else {
            this._sessionDisposables.add((0, lifecycle_js_1.thenIfNotDisposed)(model.onInitialized, () => {
                const firstConflict = model.modifiedBaseRanges.get().find(r => r.isConflicting);
                if (!firstConflict) {
                    return;
                }
                this.input1View.editor.revealLineInCenter(firstConflict.input1Range.startLineNumber);
                (0, observable_js_1.transaction)(tx => {
                    /** @description setActiveModifiedBaseRange */
                    viewModel.setActiveModifiedBaseRange(firstConflict, tx);
                });
            }));
        }
        // word wrap special case - sync transient state from result model to input[1|2] models
        const mirrorWordWrapTransientState = (candidate) => {
            const candidateState = (0, toggleWordWrap_js_1.readTransientState)(candidate, this._codeEditorService);
            (0, toggleWordWrap_js_1.writeTransientState)(model.input2.textModel, candidateState, this._codeEditorService);
            (0, toggleWordWrap_js_1.writeTransientState)(model.input1.textModel, candidateState, this._codeEditorService);
            (0, toggleWordWrap_js_1.writeTransientState)(model.resultTextModel, candidateState, this._codeEditorService);
            const baseTextModel = this.baseView.get()?.editor.getModel();
            if (baseTextModel) {
                (0, toggleWordWrap_js_1.writeTransientState)(baseTextModel, candidateState, this._codeEditorService);
            }
        };
        this._sessionDisposables.add(this._codeEditorService.onDidChangeTransientModelProperty(candidate => {
            mirrorWordWrapTransientState(candidate);
        }));
        mirrorWordWrapTransientState(this.inputResultView.editor.getModel());
        // detect when base, input1, and input2 become empty and replace THIS editor with its result editor
        // TODO@jrieken@hediet this needs a better/cleaner solution
        // https://github.com/microsoft/vscode/issues/155940
        const that = this;
        this._sessionDisposables.add(new class {
            constructor() {
                this._disposable = new lifecycle_js_1.DisposableStore();
                for (const model of this.baseInput1Input2()) {
                    this._disposable.add(model.onDidChangeContent(() => this._checkBaseInput1Input2AllEmpty()));
                }
            }
            dispose() {
                this._disposable.dispose();
            }
            *baseInput1Input2() {
                yield model.base;
                yield model.input1.textModel;
                yield model.input2.textModel;
            }
            _checkBaseInput1Input2AllEmpty() {
                for (const model of this.baseInput1Input2()) {
                    if (model.getValueLength() > 0) {
                        return;
                    }
                }
                // all empty -> replace this editor with a normal editor for result
                that.editorService.replaceEditors([{ editor: input, replacement: { resource: input.result, options: { preserveFocus: true } }, forceReplaceDirty: true }], that.group);
            }
        });
    }
    setViewZones(reader, viewModel, input1Editor, input1ViewZoneAccessor, input2Editor, input2ViewZoneAccessor, baseEditor, baseViewZoneAccessor, shouldAlignBase, resultEditor, resultViewZoneAccessor, shouldAlignResult) {
        const input1ViewZoneIds = [];
        const input2ViewZoneIds = [];
        const baseViewZoneIds = [];
        const resultViewZoneIds = [];
        const viewZones = this.viewZoneComputer.computeViewZones(reader, viewModel, {
            codeLensesVisible: true,
            showNonConflictingChanges: this.showNonConflictingChanges.read(reader),
            shouldAlignBase,
            shouldAlignResult,
        });
        const disposableStore = new lifecycle_js_1.DisposableStore();
        if (baseViewZoneAccessor) {
            for (const v of viewZones.baseViewZones) {
                v.create(baseViewZoneAccessor, baseViewZoneIds, disposableStore);
            }
        }
        for (const v of viewZones.resultViewZones) {
            v.create(resultViewZoneAccessor, resultViewZoneIds, disposableStore);
        }
        for (const v of viewZones.input1ViewZones) {
            v.create(input1ViewZoneAccessor, input1ViewZoneIds, disposableStore);
        }
        for (const v of viewZones.input2ViewZones) {
            v.create(input2ViewZoneAccessor, input2ViewZoneIds, disposableStore);
        }
        disposableStore.add({
            dispose: () => {
                input1Editor.changeViewZones(a => {
                    for (const zone of input1ViewZoneIds) {
                        a.removeZone(zone);
                    }
                });
                input2Editor.changeViewZones(a => {
                    for (const zone of input2ViewZoneIds) {
                        a.removeZone(zone);
                    }
                });
                baseEditor?.changeViewZones(a => {
                    for (const zone of baseViewZoneIds) {
                        a.removeZone(zone);
                    }
                });
                resultEditor.changeViewZones(a => {
                    for (const zone of resultViewZoneIds) {
                        a.removeZone(zone);
                    }
                });
            }
        });
        return disposableStore;
    }
    setOptions(options) {
        super.setOptions(options);
        if (options) {
            (0, editorOptions_js_1.applyTextEditorOptions)(options, this.inputResultView.editor, editorCommon_js_1.ScrollType.Smooth);
        }
    }
    clearInput() {
        super.clearInput();
        this._sessionDisposables.clear();
        for (const { editor } of [this.input1View, this.input2View, this.inputResultView]) {
            editor.setModel(null);
        }
    }
    focus() {
        super.focus();
        (this.getControl() ?? this.inputResultView.editor).focus();
    }
    hasFocus() {
        for (const { editor } of [this.input1View, this.input2View, this.inputResultView]) {
            if (editor.hasTextFocus()) {
                return true;
            }
        }
        return super.hasFocus();
    }
    setEditorVisible(visible) {
        super.setEditorVisible(visible);
        for (const { editor } of [this.input1View, this.input2View, this.inputResultView]) {
            if (visible) {
                editor.onVisible();
            }
            else {
                editor.onHide();
            }
        }
        this._ctxIsMergeEditor.set(visible);
    }
    // ---- interact with "outside world" via`getControl`, `scopedContextKeyService`: we only expose the result-editor keep the others internal
    getControl() {
        return this.inputResultView.editor;
    }
    get scopedContextKeyService() {
        const control = this.getControl();
        return control?.invokeWithinContext(accessor => accessor.get(contextkey_js_1.IContextKeyService));
    }
    // --- layout
    toggleBase() {
        this.setLayout({
            ...this._layoutMode.value,
            showBase: !this._layoutMode.value.showBase
        });
    }
    toggleShowBaseTop() {
        const showBaseTop = this._layoutMode.value.showBase && this._layoutMode.value.showBaseAtTop;
        this.setLayout({
            ...this._layoutMode.value,
            showBaseAtTop: true,
            showBase: !showBaseTop,
        });
    }
    toggleShowBaseCenter() {
        const showBaseCenter = this._layoutMode.value.showBase && !this._layoutMode.value.showBaseAtTop;
        this.setLayout({
            ...this._layoutMode.value,
            showBaseAtTop: false,
            showBase: !showBaseCenter,
        });
    }
    setLayoutKind(kind) {
        this.setLayout({
            ...this._layoutMode.value,
            kind
        });
    }
    setLayout(newLayout) {
        const value = this._layoutMode.value;
        if (JSON.stringify(value) === JSON.stringify(newLayout)) {
            return;
        }
        this.model?.telemetry.reportLayoutChange({
            baseTop: newLayout.showBaseAtTop,
            baseVisible: newLayout.showBase,
            isColumnView: newLayout.kind === 'columns',
        });
        this.applyLayout(newLayout);
    }
    applyLayout(layout) {
        (0, observable_js_1.transaction)(tx => {
            /** @description applyLayout */
            if (layout.showBase && !this.baseView.get()) {
                this.baseViewDisposables.clear();
                const baseView = this.baseViewDisposables.add(this.instantiationService.createInstance(baseCodeEditorView_js_1.BaseCodeEditorView, this.viewModel));
                this.baseViewDisposables.add((0, observable_js_1.autorun)(reader => {
                    /** @description Update base view options */
                    const options = this.baseViewOptions.read(reader);
                    if (options) {
                        baseView.updateOptions(options);
                    }
                }));
                this.baseView.set(baseView, tx);
            }
            else if (!layout.showBase && this.baseView.get()) {
                this.baseView.set(undefined, tx);
                this.baseViewDisposables.clear();
            }
            if (layout.kind === 'mixed') {
                this.setGrid([
                    layout.showBaseAtTop && layout.showBase ? {
                        size: 38,
                        data: this.baseView.get().view
                    } : undefined,
                    {
                        size: 38,
                        groups: [
                            { data: this.input1View.view },
                            !layout.showBaseAtTop && layout.showBase ? { data: this.baseView.get().view } : undefined,
                            { data: this.input2View.view }
                        ].filter(types_js_1.isDefined)
                    },
                    {
                        size: 62,
                        data: this.inputResultView.view
                    },
                ].filter(types_js_1.isDefined));
            }
            else if (layout.kind === 'columns') {
                this.setGrid([
                    layout.showBase ? {
                        size: 40,
                        data: this.baseView.get().view
                    } : undefined,
                    {
                        size: 60,
                        groups: [{ data: this.input1View.view }, { data: this.inputResultView.view }, { data: this.input2View.view }]
                    },
                ].filter(types_js_1.isDefined));
            }
            this._layoutMode.value = layout;
            this._ctxUsesColumnLayout.set(layout.kind);
            this._ctxShowBase.set(layout.showBase);
            this._ctxShowBaseAtTop.set(layout.showBaseAtTop);
            this._onDidChangeSizeConstraints.fire();
            this._layoutModeObs.set(layout, tx);
        });
    }
    setGrid(descriptor) {
        let width = -1;
        let height = -1;
        if (this._grid.value) {
            width = this._grid.value.width;
            height = this._grid.value.height;
        }
        this._grid.value = grid_js_1.SerializableGrid.from({
            orientation: splitview_js_1.Orientation.VERTICAL,
            size: 100,
            groups: descriptor,
        }, {
            styles: { separatorBorder: this.theme.getColor(settingsEditorColorRegistry_js_1.settingsSashBorder) ?? color_js_1.Color.transparent },
            proportionalLayout: true
        });
        (0, dom_js_1.reset)(this.rootHtmlElement, this._grid.value.element);
        // Only call layout after the elements have been added to the DOM,
        // so that they have a defined size.
        if (width !== -1) {
            this._grid.value.layout(width, height);
        }
    }
    _applyViewState(state) {
        if (!state) {
            return;
        }
        this.inputResultView.editor.restoreViewState(state);
        if (state.input1State) {
            this.input1View.editor.restoreViewState(state.input1State);
        }
        if (state.input2State) {
            this.input2View.editor.restoreViewState(state.input2State);
        }
        if (state.focusIndex >= 0) {
            [this.input1View.editor, this.input2View.editor, this.inputResultView.editor][state.focusIndex].focus();
        }
    }
    computeEditorViewState(resource) {
        if (!(0, resources_js_1.isEqual)(this.inputModel.get()?.resultUri, resource)) {
            return undefined;
        }
        const result = this.inputResultView.editor.saveViewState();
        if (!result) {
            return undefined;
        }
        const input1State = this.input1View.editor.saveViewState() ?? undefined;
        const input2State = this.input2View.editor.saveViewState() ?? undefined;
        const focusIndex = [this.input1View.editor, this.input2View.editor, this.inputResultView.editor].findIndex(editor => editor.hasWidgetFocus());
        return { ...result, input1State, input2State, focusIndex };
    }
    tracksEditorViewState(input) {
        return input instanceof mergeEditorInput_js_1.MergeEditorInput;
    }
    toggleShowNonConflictingChanges() {
        this.showNonConflictingChanges.set(!this.showNonConflictingChanges.get(), undefined);
        this.showNonConflictingChangesStore.set(this.showNonConflictingChanges.get());
        this._ctxShowNonConflictingChanges.set(this.showNonConflictingChanges.get());
    }
}
exports.MergeEditor = MergeEditor;
MergeEditor.ID = 'mergeEditor';
// TODO use PersistentStore
class MergeEditorLayoutStore {
    constructor(_storageService) {
        this._storageService = _storageService;
        this._value = { kind: 'mixed', showBase: false, showBaseAtTop: true };
        const value = _storageService.get(MergeEditorLayoutStore._key, storage_js_1.StorageScope.PROFILE, 'mixed');
        if (value === 'mixed' || value === 'columns') {
            this._value = { kind: value, showBase: false, showBaseAtTop: true };
        }
        else if (value) {
            try {
                this._value = JSON.parse(value);
            }
            catch (e) {
                (0, errors_js_1.onUnexpectedError)(e);
            }
        }
    }
    get value() {
        return this._value;
    }
    set value(value) {
        if (this._value !== value) {
            this._value = value;
            this._storageService.store(MergeEditorLayoutStore._key, JSON.stringify(this._value), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.USER);
        }
    }
}
MergeEditorLayoutStore._key = 'mergeEditor/layout';
class MergeEditorOpenHandlerContribution extends lifecycle_js_1.Disposable {
    constructor(_editorService, codeEditorService) {
        super();
        this._editorService = _editorService;
        this._store.add(codeEditorService.registerCodeEditorOpenHandler(this.openCodeEditorFromMergeEditor.bind(this)));
    }
    async openCodeEditorFromMergeEditor(input, _source, sideBySide) {
        const activePane = this._editorService.activeEditorPane;
        if (!sideBySide
            && input.options
            && activePane instanceof MergeEditor
            && activePane.getControl()
            && activePane.input instanceof mergeEditorInput_js_1.MergeEditorInput
            && (0, resources_js_1.isEqual)(input.resource, activePane.input.result)) {
            // Special: stay inside the merge editor when it is active and when the input
            // targets the result editor of the merge editor.
            const targetEditor = activePane.getControl();
            (0, editorOptions_js_1.applyTextEditorOptions)(input.options, targetEditor, editorCommon_js_1.ScrollType.Smooth);
            return targetEditor;
        }
        // cannot handle this
        return null;
    }
}
exports.MergeEditorOpenHandlerContribution = MergeEditorOpenHandlerContribution;
class MergeEditorResolverContribution extends lifecycle_js_1.Disposable {
    constructor(editorResolverService, instantiationService) {
        super();
        const mergeEditorInputFactory = (mergeEditor) => {
            return {
                editor: instantiationService.createInstance(mergeEditorInput_js_1.MergeEditorInput, mergeEditor.base.resource, {
                    uri: mergeEditor.input1.resource,
                    title: mergeEditor.input1.label ?? (0, resources_js_1.basename)(mergeEditor.input1.resource),
                    description: mergeEditor.input1.description ?? '',
                    detail: mergeEditor.input1.detail
                }, {
                    uri: mergeEditor.input2.resource,
                    title: mergeEditor.input2.label ?? (0, resources_js_1.basename)(mergeEditor.input2.resource),
                    description: mergeEditor.input2.description ?? '',
                    detail: mergeEditor.input2.detail
                }, mergeEditor.result.resource)
            };
        };
        this._register(editorResolverService.registerEditor(`*`, {
            id: editor_js_1.DEFAULT_EDITOR_ASSOCIATION.id,
            label: editor_js_1.DEFAULT_EDITOR_ASSOCIATION.displayName,
            detail: editor_js_1.DEFAULT_EDITOR_ASSOCIATION.providerDisplayName,
            priority: editorResolverService_js_1.RegisteredEditorPriority.builtin
        }, {}, {
            createMergeEditorInput: mergeEditorInputFactory
        }));
    }
}
exports.MergeEditorResolverContribution = MergeEditorResolverContribution;
MergeEditorResolverContribution.ID = 'workbench.contrib.mergeEditorResolver';
