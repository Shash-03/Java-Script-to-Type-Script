"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChangeEncodingAction = exports.ChangeEOLAction = exports.ChangeLanguageAction = exports.ShowLanguageExtensionsAction = exports.EditorStatusContribution = void 0;
require("./media/editorstatus.css");
const nls_js_1 = require("../../../../nls.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const strings_js_1 = require("../../../../base/common/strings.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const types_js_1 = require("../../../../base/common/types.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const untitledTextEditorInput_js_1 = require("../../../services/untitled/common/untitledTextEditorInput.js");
const editor_js_1 = require("../../../common/editor.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const model_js_1 = require("../../../../editor/common/model.js");
const linesOperations_js_1 = require("../../../../editor/contrib/linesOperations/browser/linesOperations.js");
const indentation_js_1 = require("../../../../editor/contrib/indentation/browser/indentation.js");
const binaryEditor_js_1 = require("./binaryEditor.js");
const binaryDiffEditor_js_1 = require("./binaryDiffEditor.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const files_js_1 = require("../../../../platform/files/common/files.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const language_js_1 = require("../../../../editor/common/languages/language.js");
const range_js_1 = require("../../../../editor/common/core/range.js");
const selection_js_1 = require("../../../../editor/common/core/selection.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const textfiles_js_1 = require("../../../services/textfile/common/textfiles.js");
const encoding_js_1 = require("../../../services/textfile/common/encoding.js");
const editorOptions_js_1 = require("../../../../editor/common/config/editorOptions.js");
const textResourceConfiguration_js_1 = require("../../../../editor/common/services/textResourceConfiguration.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const objects_js_1 = require("../../../../base/common/objects.js");
const editorBrowser_js_1 = require("../../../../editor/browser/editorBrowser.js");
const network_js_1 = require("../../../../base/common/network.js");
const preferences_js_1 = require("../../../services/preferences/common/preferences.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const getIconClasses_js_1 = require("../../../../editor/common/services/getIconClasses.js");
const async_js_1 = require("../../../../base/common/async.js");
const event_js_1 = require("../../../../base/common/event.js");
const statusbar_js_1 = require("../../../services/statusbar/browser/statusbar.js");
const markers_js_1 = require("../../../../platform/markers/common/markers.js");
const telemetry_js_1 = require("../../../../platform/telemetry/common/telemetry.js");
const sideBySideEditorInput_js_1 = require("../../../common/editor/sideBySideEditorInput.js");
const languageDetectionWorkerService_js_1 = require("../../../services/languageDetection/common/languageDetectionWorkerService.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const actions_js_2 = require("../../../../platform/actions/common/actions.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const tabFocus_js_1 = require("../../../../editor/browser/config/tabFocus.js");
const inputMode_js_1 = require("../../../../editor/common/inputMode.js");
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
class SideBySideEditorEncodingSupport {
    constructor(primary, secondary) {
        this.primary = primary;
        this.secondary = secondary;
    }
    getEncoding() {
        return this.primary.getEncoding(); // always report from modified (right hand) side
    }
    async setEncoding(encoding, mode) {
        await async_js_1.Promises.settled([this.primary, this.secondary].map(editor => editor.setEncoding(encoding, mode)));
    }
}
class SideBySideEditorLanguageSupport {
    constructor(primary, secondary) {
        this.primary = primary;
        this.secondary = secondary;
    }
    setLanguageId(languageId, source) {
        [this.primary, this.secondary].forEach(editor => editor.setLanguageId(languageId, source));
    }
}
function toEditorWithEncodingSupport(input) {
    // Untitled Text Editor
    if (input instanceof untitledTextEditorInput_js_1.UntitledTextEditorInput) {
        return input;
    }
    // Side by Side (diff) Editor
    if (input instanceof sideBySideEditorInput_js_1.SideBySideEditorInput) {
        const primaryEncodingSupport = toEditorWithEncodingSupport(input.primary);
        const secondaryEncodingSupport = toEditorWithEncodingSupport(input.secondary);
        if (primaryEncodingSupport && secondaryEncodingSupport) {
            return new SideBySideEditorEncodingSupport(primaryEncodingSupport, secondaryEncodingSupport);
        }
        return primaryEncodingSupport;
    }
    // File or Resource Editor
    const encodingSupport = input;
    if ((0, types_js_1.areFunctions)(encodingSupport.setEncoding, encodingSupport.getEncoding)) {
        return encodingSupport;
    }
    // Unsupported for any other editor
    return null;
}
function toEditorWithLanguageSupport(input) {
    // Untitled Text Editor
    if (input instanceof untitledTextEditorInput_js_1.UntitledTextEditorInput) {
        return input;
    }
    // Side by Side (diff) Editor
    if (input instanceof sideBySideEditorInput_js_1.SideBySideEditorInput) {
        const primaryLanguageSupport = toEditorWithLanguageSupport(input.primary);
        const secondaryLanguageSupport = toEditorWithLanguageSupport(input.secondary);
        if (primaryLanguageSupport && secondaryLanguageSupport) {
            return new SideBySideEditorLanguageSupport(primaryLanguageSupport, secondaryLanguageSupport);
        }
        return primaryLanguageSupport;
    }
    // File or Resource Editor
    const languageSupport = input;
    if (typeof languageSupport.setLanguageId === 'function') {
        return languageSupport;
    }
    // Unsupported for any other editor
    return null;
}
class StateChange {
    constructor() {
        this.indentation = false;
        this.selectionStatus = false;
        this.languageId = false;
        this.languageStatus = false;
        this.encoding = false;
        this.EOL = false;
        this.tabFocusMode = false;
        this.inputMode = false;
        this.columnSelectionMode = false;
        this.metadata = false;
    }
    combine(other) {
        this.indentation = this.indentation || other.indentation;
        this.selectionStatus = this.selectionStatus || other.selectionStatus;
        this.languageId = this.languageId || other.languageId;
        this.languageStatus = this.languageStatus || other.languageStatus;
        this.encoding = this.encoding || other.encoding;
        this.EOL = this.EOL || other.EOL;
        this.tabFocusMode = this.tabFocusMode || other.tabFocusMode;
        this.inputMode = this.inputMode || other.inputMode;
        this.columnSelectionMode = this.columnSelectionMode || other.columnSelectionMode;
        this.metadata = this.metadata || other.metadata;
    }
    hasChanges() {
        return this.indentation
            || this.selectionStatus
            || this.languageId
            || this.languageStatus
            || this.encoding
            || this.EOL
            || this.tabFocusMode
            || this.inputMode
            || this.columnSelectionMode
            || this.metadata;
    }
}
class State {
    get selectionStatus() { return this._selectionStatus; }
    get languageId() { return this._languageId; }
    get encoding() { return this._encoding; }
    get EOL() { return this._EOL; }
    get indentation() { return this._indentation; }
    get tabFocusMode() { return this._tabFocusMode; }
    get inputMode() { return this._inputMode; }
    get columnSelectionMode() { return this._columnSelectionMode; }
    get metadata() { return this._metadata; }
    update(update) {
        const change = new StateChange();
        switch (update.type) {
            case 'selectionStatus':
                if (this._selectionStatus !== update.selectionStatus) {
                    this._selectionStatus = update.selectionStatus;
                    change.selectionStatus = true;
                }
                break;
            case 'indentation':
                if (this._indentation !== update.indentation) {
                    this._indentation = update.indentation;
                    change.indentation = true;
                }
                break;
            case 'languageId':
                if (this._languageId !== update.languageId) {
                    this._languageId = update.languageId;
                    change.languageId = true;
                }
                break;
            case 'encoding':
                if (this._encoding !== update.encoding) {
                    this._encoding = update.encoding;
                    change.encoding = true;
                }
                break;
            case 'EOL':
                if (this._EOL !== update.EOL) {
                    this._EOL = update.EOL;
                    change.EOL = true;
                }
                break;
            case 'tabFocusMode':
                if (this._tabFocusMode !== update.tabFocusMode) {
                    this._tabFocusMode = update.tabFocusMode;
                    change.tabFocusMode = true;
                }
                break;
            case 'inputMode':
                if (this._inputMode !== update.inputMode) {
                    this._inputMode = update.inputMode;
                    change.inputMode = true;
                }
                break;
            case 'columnSelectionMode':
                if (this._columnSelectionMode !== update.columnSelectionMode) {
                    this._columnSelectionMode = update.columnSelectionMode;
                    change.columnSelectionMode = true;
                }
                break;
            case 'metadata':
                if (this._metadata !== update.metadata) {
                    this._metadata = update.metadata;
                    change.metadata = true;
                }
                break;
        }
        return change;
    }
}
class TabFocusMode extends lifecycle_js_1.Disposable {
    constructor(configurationService) {
        super();
        this.configurationService = configurationService;
        this._onDidChange = this._register(new event_js_1.Emitter());
        this.onDidChange = this._onDidChange.event;
        this.registerListeners();
        const tabFocusModeConfig = configurationService.getValue('editor.tabFocusMode') === true;
        tabFocus_js_1.TabFocus.setTabFocusMode(tabFocusModeConfig);
    }
    registerListeners() {
        this._register(tabFocus_js_1.TabFocus.onDidChangeTabFocus(tabFocusMode => this._onDidChange.fire(tabFocusMode)));
        this._register(this.configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('editor.tabFocusMode')) {
                const tabFocusModeConfig = this.configurationService.getValue('editor.tabFocusMode') === true;
                tabFocus_js_1.TabFocus.setTabFocusMode(tabFocusModeConfig);
                this._onDidChange.fire(tabFocusModeConfig);
            }
        }));
    }
}
class StatusInputMode extends lifecycle_js_1.Disposable {
    constructor() {
        super();
        this._onDidChange = this._register(new event_js_1.Emitter());
        this.onDidChange = this._onDidChange.event;
        inputMode_js_1.InputMode.setInputMode('insert');
        this._register(inputMode_js_1.InputMode.onDidChangeInputMode(inputMode => this._onDidChange.fire(inputMode)));
    }
}
const nlsSingleSelectionRange = (0, nls_js_1.localize)('singleSelectionRange', "Ln {0}, Col {1} ({2} selected)");
const nlsSingleSelection = (0, nls_js_1.localize)('singleSelection', "Ln {0}, Col {1}");
const nlsMultiSelectionRange = (0, nls_js_1.localize)('multiSelectionRange', "{0} selections ({1} characters selected)");
const nlsMultiSelection = (0, nls_js_1.localize)('multiSelection', "{0} selections");
const nlsEOLLF = (0, nls_js_1.localize)('endOfLineLineFeed', "LF");
const nlsEOLCRLF = (0, nls_js_1.localize)('endOfLineCarriageReturnLineFeed', "CRLF");
class EditorStatus extends lifecycle_js_1.Disposable {
    constructor(targetWindowId, editorService, quickInputService, languageService, textFileService, statusbarService, instantiationService, configurationService) {
        super();
        this.targetWindowId = targetWindowId;
        this.editorService = editorService;
        this.quickInputService = quickInputService;
        this.languageService = languageService;
        this.textFileService = textFileService;
        this.statusbarService = statusbarService;
        this.configurationService = configurationService;
        this.tabFocusModeElement = this._register(new lifecycle_js_1.MutableDisposable());
        this.inputModeElement = this._register(new lifecycle_js_1.MutableDisposable());
        this.columnSelectionModeElement = this._register(new lifecycle_js_1.MutableDisposable());
        this.indentationElement = this._register(new lifecycle_js_1.MutableDisposable());
        this.selectionElement = this._register(new lifecycle_js_1.MutableDisposable());
        this.encodingElement = this._register(new lifecycle_js_1.MutableDisposable());
        this.eolElement = this._register(new lifecycle_js_1.MutableDisposable());
        this.languageElement = this._register(new lifecycle_js_1.MutableDisposable());
        this.metadataElement = this._register(new lifecycle_js_1.MutableDisposable());
        this.state = new State();
        this.toRender = undefined;
        this.activeEditorListeners = this._register(new lifecycle_js_1.DisposableStore());
        this.delayedRender = this._register(new lifecycle_js_1.MutableDisposable());
        this.currentMarkerStatus = this._register(instantiationService.createInstance(ShowCurrentMarkerInStatusbarContribution));
        this.tabFocusMode = this._register(instantiationService.createInstance(TabFocusMode));
        this.inputMode = this._register(instantiationService.createInstance(StatusInputMode));
        this.registerCommands();
        this.registerListeners();
    }
    registerListeners() {
        this._register(this.editorService.onDidActiveEditorChange(() => this.updateStatusBar()));
        this._register(this.textFileService.untitled.onDidChangeEncoding(model => this.onResourceEncodingChange(model.resource)));
        this._register(this.textFileService.files.onDidChangeEncoding(model => this.onResourceEncodingChange((model.resource))));
        this._register(event_js_1.Event.runAndSubscribe(this.tabFocusMode.onDidChange, (tabFocusMode) => {
            if (tabFocusMode !== undefined) {
                this.onTabFocusModeChange(tabFocusMode);
            }
            else {
                this.onTabFocusModeChange(this.configurationService.getValue('editor.tabFocusMode'));
            }
        }));
        this._register(event_js_1.Event.runAndSubscribe(this.inputMode.onDidChange, (inputMode) => this.onInputModeChange(inputMode ?? 'insert')));
    }
    registerCommands() {
        this._register(commands_js_1.CommandsRegistry.registerCommand({ id: `changeEditorIndentation${this.targetWindowId}`, handler: () => this.showIndentationPicker() }));
    }
    async showIndentationPicker() {
        const activeTextEditorControl = (0, editorBrowser_js_1.getCodeEditor)(this.editorService.activeTextEditorControl);
        if (!activeTextEditorControl) {
            return this.quickInputService.pick([{ label: (0, nls_js_1.localize)('noEditor', "No text editor active at this time") }]);
        }
        if (this.editorService.activeEditor?.isReadonly()) {
            return this.quickInputService.pick([{ label: (0, nls_js_1.localize)('noWritableCodeEditor', "The active code editor is read-only.") }]);
        }
        const picks = [
            (0, types_js_1.assertReturnsDefined)(activeTextEditorControl.getAction(indentation_js_1.IndentUsingSpaces.ID)),
            (0, types_js_1.assertReturnsDefined)(activeTextEditorControl.getAction(indentation_js_1.IndentUsingTabs.ID)),
            (0, types_js_1.assertReturnsDefined)(activeTextEditorControl.getAction(indentation_js_1.ChangeTabDisplaySize.ID)),
            (0, types_js_1.assertReturnsDefined)(activeTextEditorControl.getAction(indentation_js_1.DetectIndentation.ID)),
            (0, types_js_1.assertReturnsDefined)(activeTextEditorControl.getAction(indentation_js_1.IndentationToSpacesAction.ID)),
            (0, types_js_1.assertReturnsDefined)(activeTextEditorControl.getAction(indentation_js_1.IndentationToTabsAction.ID)),
            (0, types_js_1.assertReturnsDefined)(activeTextEditorControl.getAction(linesOperations_js_1.TrimTrailingWhitespaceAction.ID))
        ].map((a) => {
            return {
                id: a.id,
                label: a.label,
                detail: (platform_js_1.Language.isDefaultVariant() || a.label === a.alias) ? undefined : a.alias,
                run: () => {
                    activeTextEditorControl.focus();
                    a.run();
                }
            };
        });
        picks.splice(3, 0, { type: 'separator', label: (0, nls_js_1.localize)('indentConvert', "convert file") });
        picks.unshift({ type: 'separator', label: (0, nls_js_1.localize)('indentView', "change view") });
        const action = await this.quickInputService.pick(picks, { placeHolder: (0, nls_js_1.localize)('pickAction', "Select Action"), matchOnDetail: true });
        return action?.run();
    }
    updateTabFocusModeElement(visible) {
        if (visible) {
            if (!this.tabFocusModeElement.value) {
                const text = (0, nls_js_1.localize)('tabFocusModeEnabled', "Tab Moves Focus");
                this.tabFocusModeElement.value = this.statusbarService.addEntry({
                    name: (0, nls_js_1.localize)('status.editor.tabFocusMode', "Accessibility Mode"),
                    text,
                    ariaLabel: text,
                    tooltip: (0, nls_js_1.localize)('disableTabMode', "Disable Accessibility Mode"),
                    command: 'editor.action.toggleTabFocusMode',
                    kind: 'prominent'
                }, 'status.editor.tabFocusMode', statusbar_js_1.StatusbarAlignment.RIGHT, 100.7);
            }
        }
        else {
            this.tabFocusModeElement.clear();
        }
    }
    updateInputModeElement(inputMode) {
        if (inputMode === 'overtype') {
            if (!this.inputModeElement.value) {
                const text = (0, nls_js_1.localize)('inputModeOvertype', 'OVR');
                const name = (0, nls_js_1.localize)('status.editor.enableInsertMode', "Enable Insert Mode");
                this.inputModeElement.value = this.statusbarService.addEntry({
                    name,
                    text,
                    ariaLabel: text,
                    tooltip: name,
                    command: 'editor.action.toggleOvertypeInsertMode',
                    kind: 'prominent'
                }, 'status.editor.inputMode', statusbar_js_1.StatusbarAlignment.RIGHT, 100.6);
            }
        }
        else {
            this.inputModeElement.clear();
        }
    }
    updateColumnSelectionModeElement(visible) {
        if (visible) {
            if (!this.columnSelectionModeElement.value) {
                const text = (0, nls_js_1.localize)('columnSelectionModeEnabled', "Column Selection");
                this.columnSelectionModeElement.value = this.statusbarService.addEntry({
                    name: (0, nls_js_1.localize)('status.editor.columnSelectionMode', "Column Selection Mode"),
                    text,
                    ariaLabel: text,
                    tooltip: (0, nls_js_1.localize)('disableColumnSelectionMode', "Disable Column Selection Mode"),
                    command: 'editor.action.toggleColumnSelection',
                    kind: 'prominent'
                }, 'status.editor.columnSelectionMode', statusbar_js_1.StatusbarAlignment.RIGHT, 100.8);
            }
        }
        else {
            this.columnSelectionModeElement.clear();
        }
    }
    updateSelectionElement(text) {
        if (!text) {
            this.selectionElement.clear();
            return;
        }
        const editorURI = (0, editorBrowser_js_1.getCodeEditor)(this.editorService.activeTextEditorControl)?.getModel()?.uri;
        if (editorURI?.scheme === network_js_1.Schemas.vscodeNotebookCell) {
            this.selectionElement.clear();
            return;
        }
        const props = {
            name: (0, nls_js_1.localize)('status.editor.selection', "Editor Selection"),
            text,
            ariaLabel: text,
            tooltip: (0, nls_js_1.localize)('gotoLine', "Go to Line/Column"),
            command: 'workbench.action.gotoLine'
        };
        this.updateElement(this.selectionElement, props, 'status.editor.selection', statusbar_js_1.StatusbarAlignment.RIGHT, 100.5);
    }
    updateIndentationElement(text) {
        if (!text) {
            this.indentationElement.clear();
            return;
        }
        const editorURI = (0, editorBrowser_js_1.getCodeEditor)(this.editorService.activeTextEditorControl)?.getModel()?.uri;
        if (editorURI?.scheme === network_js_1.Schemas.vscodeNotebookCell) {
            this.indentationElement.clear();
            return;
        }
        const props = {
            name: (0, nls_js_1.localize)('status.editor.indentation', "Editor Indentation"),
            text,
            ariaLabel: text,
            tooltip: (0, nls_js_1.localize)('selectIndentation', "Select Indentation"),
            command: `changeEditorIndentation${this.targetWindowId}`
        };
        this.updateElement(this.indentationElement, props, 'status.editor.indentation', statusbar_js_1.StatusbarAlignment.RIGHT, 100.4);
    }
    updateEncodingElement(text) {
        if (!text) {
            this.encodingElement.clear();
            return;
        }
        const props = {
            name: (0, nls_js_1.localize)('status.editor.encoding', "Editor Encoding"),
            text,
            ariaLabel: text,
            tooltip: (0, nls_js_1.localize)('selectEncoding', "Select Encoding"),
            command: 'workbench.action.editor.changeEncoding'
        };
        this.updateElement(this.encodingElement, props, 'status.editor.encoding', statusbar_js_1.StatusbarAlignment.RIGHT, 100.3);
    }
    updateEOLElement(text) {
        if (!text) {
            this.eolElement.clear();
            return;
        }
        const props = {
            name: (0, nls_js_1.localize)('status.editor.eol', "Editor End of Line"),
            text,
            ariaLabel: text,
            tooltip: (0, nls_js_1.localize)('selectEOL', "Select End of Line Sequence"),
            command: 'workbench.action.editor.changeEOL'
        };
        this.updateElement(this.eolElement, props, 'status.editor.eol', statusbar_js_1.StatusbarAlignment.RIGHT, 100.2);
    }
    updateLanguageIdElement(text) {
        if (!text) {
            this.languageElement.clear();
            return;
        }
        const props = {
            name: (0, nls_js_1.localize)('status.editor.mode', "Editor Language"),
            text,
            ariaLabel: text,
            tooltip: (0, nls_js_1.localize)('selectLanguageMode', "Select Language Mode"),
            command: 'workbench.action.editor.changeLanguageMode'
        };
        this.updateElement(this.languageElement, props, 'status.editor.mode', statusbar_js_1.StatusbarAlignment.RIGHT, 100.1);
    }
    updateMetadataElement(text) {
        if (!text) {
            this.metadataElement.clear();
            return;
        }
        const props = {
            name: (0, nls_js_1.localize)('status.editor.info', "File Information"),
            text,
            ariaLabel: text,
            tooltip: (0, nls_js_1.localize)('fileInfo', "File Information")
        };
        this.updateElement(this.metadataElement, props, 'status.editor.info', statusbar_js_1.StatusbarAlignment.RIGHT, 100);
    }
    updateElement(element, props, id, alignment, priority) {
        if (!element.value) {
            element.value = this.statusbarService.addEntry(props, id, alignment, priority);
        }
        else {
            element.value.update(props);
        }
    }
    updateState(update) {
        const changed = this.state.update(update);
        if (!changed.hasChanges()) {
            return; // Nothing really changed
        }
        if (!this.toRender) {
            this.toRender = changed;
            this.delayedRender.value = (0, dom_js_1.runAtThisOrScheduleAtNextAnimationFrame)((0, dom_js_1.getWindowById)(this.targetWindowId, true).window, () => {
                this.delayedRender.clear();
                const toRender = this.toRender;
                this.toRender = undefined;
                if (toRender) {
                    this.doRenderNow();
                }
            });
        }
        else {
            this.toRender.combine(changed);
        }
    }
    doRenderNow() {
        this.updateTabFocusModeElement(!!this.state.tabFocusMode);
        this.updateInputModeElement(this.state.inputMode);
        this.updateColumnSelectionModeElement(!!this.state.columnSelectionMode);
        this.updateIndentationElement(this.state.indentation);
        this.updateSelectionElement(this.state.selectionStatus);
        this.updateEncodingElement(this.state.encoding);
        this.updateEOLElement(this.state.EOL ? this.state.EOL === '\r\n' ? nlsEOLCRLF : nlsEOLLF : undefined);
        this.updateLanguageIdElement(this.state.languageId);
        this.updateMetadataElement(this.state.metadata);
    }
    getSelectionLabel(info) {
        if (!info?.selections) {
            return undefined;
        }
        if (info.selections.length === 1) {
            if (info.charactersSelected) {
                return (0, strings_js_1.format)(nlsSingleSelectionRange, info.selections[0].positionLineNumber, info.selections[0].positionColumn, info.charactersSelected);
            }
            return (0, strings_js_1.format)(nlsSingleSelection, info.selections[0].positionLineNumber, info.selections[0].positionColumn);
        }
        if (info.charactersSelected) {
            return (0, strings_js_1.format)(nlsMultiSelectionRange, info.selections.length, info.charactersSelected);
        }
        if (info.selections.length > 0) {
            return (0, strings_js_1.format)(nlsMultiSelection, info.selections.length);
        }
        return undefined;
    }
    updateStatusBar() {
        const activeInput = this.editorService.activeEditor;
        const activeEditorPane = this.editorService.activeEditorPane;
        const activeCodeEditor = activeEditorPane ? (0, editorBrowser_js_1.getCodeEditor)(activeEditorPane.getControl()) ?? undefined : undefined;
        // Update all states
        this.onColumnSelectionModeChange(activeCodeEditor);
        this.onSelectionChange(activeCodeEditor);
        this.onLanguageChange(activeCodeEditor, activeInput);
        this.onEOLChange(activeCodeEditor);
        this.onEncodingChange(activeEditorPane, activeCodeEditor);
        this.onIndentationChange(activeCodeEditor);
        this.onMetadataChange(activeEditorPane);
        this.currentMarkerStatus.update(activeCodeEditor);
        // Dispose old active editor listeners
        this.activeEditorListeners.clear();
        // Attach new listeners to active editor
        if (activeEditorPane) {
            this.activeEditorListeners.add(activeEditorPane.onDidChangeControl(() => {
                // Since our editor status is mainly observing the
                // active editor control, do a full update whenever
                // the control changes.
                this.updateStatusBar();
            }));
        }
        // Attach new listeners to active code editor
        if (activeCodeEditor) {
            // Hook Listener for Configuration changes
            this.activeEditorListeners.add(activeCodeEditor.onDidChangeConfiguration((event) => {
                if (event.hasChanged(editorOptions_js_1.EditorOption.columnSelection)) {
                    this.onColumnSelectionModeChange(activeCodeEditor);
                }
            }));
            // Hook Listener for Selection changes
            this.activeEditorListeners.add(event_js_1.Event.defer(activeCodeEditor.onDidChangeCursorPosition)(() => {
                this.onSelectionChange(activeCodeEditor);
                this.currentMarkerStatus.update(activeCodeEditor);
            }));
            // Hook Listener for language changes
            this.activeEditorListeners.add(activeCodeEditor.onDidChangeModelLanguage(() => {
                this.onLanguageChange(activeCodeEditor, activeInput);
            }));
            // Hook Listener for content changes
            this.activeEditorListeners.add(event_js_1.Event.accumulate(activeCodeEditor.onDidChangeModelContent)(e => {
                this.onEOLChange(activeCodeEditor);
                this.currentMarkerStatus.update(activeCodeEditor);
                const selections = activeCodeEditor.getSelections();
                if (selections) {
                    for (const inner of e) {
                        for (const change of inner.changes) {
                            if (selections.some(selection => range_js_1.Range.areIntersecting(selection, change.range))) {
                                this.onSelectionChange(activeCodeEditor);
                                break;
                            }
                        }
                    }
                }
            }));
            // Hook Listener for content options changes
            this.activeEditorListeners.add(activeCodeEditor.onDidChangeModelOptions(() => {
                this.onIndentationChange(activeCodeEditor);
            }));
        }
        // Handle binary editors
        else if (activeEditorPane instanceof binaryEditor_js_1.BaseBinaryResourceEditor || activeEditorPane instanceof binaryDiffEditor_js_1.BinaryResourceDiffEditor) {
            const binaryEditors = [];
            if (activeEditorPane instanceof binaryDiffEditor_js_1.BinaryResourceDiffEditor) {
                const primary = activeEditorPane.getPrimaryEditorPane();
                if (primary instanceof binaryEditor_js_1.BaseBinaryResourceEditor) {
                    binaryEditors.push(primary);
                }
                const secondary = activeEditorPane.getSecondaryEditorPane();
                if (secondary instanceof binaryEditor_js_1.BaseBinaryResourceEditor) {
                    binaryEditors.push(secondary);
                }
            }
            else {
                binaryEditors.push(activeEditorPane);
            }
            for (const editor of binaryEditors) {
                this.activeEditorListeners.add(editor.onDidChangeMetadata(() => {
                    this.onMetadataChange(activeEditorPane);
                }));
                this.activeEditorListeners.add(editor.onDidOpenInPlace(() => {
                    this.updateStatusBar();
                }));
            }
        }
    }
    onLanguageChange(editorWidget, editorInput) {
        const info = { type: 'languageId', languageId: undefined };
        // We only support text based editors
        if (editorWidget && editorInput && toEditorWithLanguageSupport(editorInput)) {
            const textModel = editorWidget.getModel();
            if (textModel) {
                const languageId = textModel.getLanguageId();
                info.languageId = this.languageService.getLanguageName(languageId) ?? undefined;
            }
        }
        this.updateState(info);
    }
    onIndentationChange(editorWidget) {
        const update = { type: 'indentation', indentation: undefined };
        if (editorWidget) {
            const model = editorWidget.getModel();
            if (model) {
                const modelOpts = model.getOptions();
                update.indentation = (modelOpts.insertSpaces
                    ? modelOpts.tabSize === modelOpts.indentSize
                        ? (0, nls_js_1.localize)('spacesSize', "Spaces: {0}", modelOpts.indentSize)
                        : (0, nls_js_1.localize)('spacesAndTabsSize', "Spaces: {0} (Tab Size: {1})", modelOpts.indentSize, modelOpts.tabSize)
                    : (0, nls_js_1.localize)({ key: 'tabSize', comment: ['Tab corresponds to the tab key'] }, "Tab Size: {0}", modelOpts.tabSize));
            }
        }
        this.updateState(update);
    }
    onMetadataChange(editor) {
        const update = { type: 'metadata', metadata: undefined };
        if (editor instanceof binaryEditor_js_1.BaseBinaryResourceEditor || editor instanceof binaryDiffEditor_js_1.BinaryResourceDiffEditor) {
            update.metadata = editor.getMetadata();
        }
        this.updateState(update);
    }
    onColumnSelectionModeChange(editorWidget) {
        const info = { type: 'columnSelectionMode', columnSelectionMode: false };
        if (editorWidget?.getOption(editorOptions_js_1.EditorOption.columnSelection)) {
            info.columnSelectionMode = true;
        }
        this.updateState(info);
    }
    onSelectionChange(editorWidget) {
        const info = Object.create(null);
        // We only support text based editors
        if (editorWidget) {
            // Compute selection(s)
            info.selections = editorWidget.getSelections() || [];
            // Compute selection length
            info.charactersSelected = 0;
            const textModel = editorWidget.getModel();
            if (textModel) {
                for (const selection of info.selections) {
                    if (typeof info.charactersSelected !== 'number') {
                        info.charactersSelected = 0;
                    }
                    info.charactersSelected += textModel.getCharacterCountInRange(selection);
                }
            }
            // Compute the visible column for one selection. This will properly handle tabs and their configured widths
            if (info.selections.length === 1) {
                const editorPosition = editorWidget.getPosition();
                const selectionClone = new selection_js_1.Selection(info.selections[0].selectionStartLineNumber, info.selections[0].selectionStartColumn, info.selections[0].positionLineNumber, editorPosition ? editorWidget.getStatusbarColumn(editorPosition) : info.selections[0].positionColumn);
                info.selections[0] = selectionClone;
            }
        }
        this.updateState({ type: 'selectionStatus', selectionStatus: this.getSelectionLabel(info) });
    }
    onEOLChange(editorWidget) {
        const info = { type: 'EOL', EOL: undefined };
        if (editorWidget && !editorWidget.getOption(editorOptions_js_1.EditorOption.readOnly)) {
            const codeEditorModel = editorWidget.getModel();
            if (codeEditorModel) {
                info.EOL = codeEditorModel.getEOL();
            }
        }
        this.updateState(info);
    }
    onEncodingChange(editor, editorWidget) {
        if (editor && !this.isActiveEditor(editor)) {
            return;
        }
        const info = { type: 'encoding', encoding: undefined };
        // We only support text based editors that have a model associated
        // This ensures we do not show the encoding picker while an editor
        // is still loading.
        if (editor && editorWidget?.hasModel()) {
            const encodingSupport = editor.input ? toEditorWithEncodingSupport(editor.input) : null;
            if (encodingSupport) {
                const rawEncoding = encodingSupport.getEncoding();
                const encodingInfo = typeof rawEncoding === 'string' ? encoding_js_1.SUPPORTED_ENCODINGS[rawEncoding] : undefined;
                if (encodingInfo) {
                    info.encoding = encodingInfo.labelShort; // if we have a label, take it from there
                }
                else {
                    info.encoding = rawEncoding; // otherwise use it raw
                }
            }
        }
        this.updateState(info);
    }
    onResourceEncodingChange(resource) {
        const activeEditorPane = this.editorService.activeEditorPane;
        if (activeEditorPane) {
            const activeResource = editor_js_1.EditorResourceAccessor.getCanonicalUri(activeEditorPane.input, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
            if (activeResource && (0, resources_js_1.isEqual)(activeResource, resource)) {
                const activeCodeEditor = (0, editorBrowser_js_1.getCodeEditor)(activeEditorPane.getControl()) ?? undefined;
                return this.onEncodingChange(activeEditorPane, activeCodeEditor); // only update if the encoding changed for the active resource
            }
        }
    }
    onTabFocusModeChange(tabFocusMode) {
        const info = { type: 'tabFocusMode', tabFocusMode };
        this.updateState(info);
    }
    onInputModeChange(inputMode) {
        const info = { type: 'inputMode', inputMode };
        this.updateState(info);
    }
    isActiveEditor(control) {
        const activeEditorPane = this.editorService.activeEditorPane;
        return !!activeEditorPane && activeEditorPane === control;
    }
}
class EditorStatusContribution extends lifecycle_js_1.Disposable {
    constructor(editorGroupService) {
        super();
        this.editorGroupService = editorGroupService;
        for (const part of editorGroupService.parts) {
            this.createEditorStatus(part);
        }
        this._register(editorGroupService.onDidCreateAuxiliaryEditorPart(part => this.createEditorStatus(part)));
    }
    createEditorStatus(part) {
        const disposables = new lifecycle_js_1.DisposableStore();
        event_js_1.Event.once(part.onWillDispose)(() => disposables.dispose());
        const scopedInstantiationService = this.editorGroupService.getScopedInstantiationService(part);
        disposables.add(scopedInstantiationService.createInstance(EditorStatus, part.windowId));
    }
}
exports.EditorStatusContribution = EditorStatusContribution;
EditorStatusContribution.ID = 'workbench.contrib.editorStatus';
class ShowCurrentMarkerInStatusbarContribution extends lifecycle_js_1.Disposable {
    constructor(statusbarService, markerService, configurationService) {
        super();
        this.statusbarService = statusbarService;
        this.markerService = markerService;
        this.configurationService = configurationService;
        this.editor = undefined;
        this.markers = [];
        this.currentMarker = null;
        this.statusBarEntryAccessor = this._register(new lifecycle_js_1.MutableDisposable());
        this._register(markerService.onMarkerChanged(changedResources => this.onMarkerChanged(changedResources)));
        this._register(event_js_1.Event.filter(configurationService.onDidChangeConfiguration, e => e.affectsConfiguration('problems.showCurrentInStatus'))(() => this.updateStatus()));
    }
    update(editor) {
        this.editor = editor;
        this.updateMarkers();
        this.updateStatus();
    }
    updateStatus() {
        const previousMarker = this.currentMarker;
        this.currentMarker = this.getMarker();
        if (this.hasToUpdateStatus(previousMarker, this.currentMarker)) {
            if (this.currentMarker) {
                const line = (0, strings_js_1.splitLines)(this.currentMarker.message)[0];
                const text = `${this.getType(this.currentMarker)} ${line}`;
                if (!this.statusBarEntryAccessor.value) {
                    this.statusBarEntryAccessor.value = this.statusbarService.addEntry({ name: (0, nls_js_1.localize)('currentProblem', "Current Problem"), text, ariaLabel: text }, 'statusbar.currentProblem', statusbar_js_1.StatusbarAlignment.LEFT);
                }
                else {
                    this.statusBarEntryAccessor.value.update({ name: (0, nls_js_1.localize)('currentProblem', "Current Problem"), text, ariaLabel: text });
                }
            }
            else {
                this.statusBarEntryAccessor.clear();
            }
        }
    }
    hasToUpdateStatus(previousMarker, currentMarker) {
        if (!currentMarker) {
            return true;
        }
        if (!previousMarker) {
            return true;
        }
        return markers_js_1.IMarkerData.makeKey(previousMarker) !== markers_js_1.IMarkerData.makeKey(currentMarker);
    }
    getType(marker) {
        switch (marker.severity) {
            case markers_js_1.MarkerSeverity.Error: return '$(error)';
            case markers_js_1.MarkerSeverity.Warning: return '$(warning)';
            case markers_js_1.MarkerSeverity.Info: return '$(info)';
        }
        return '';
    }
    getMarker() {
        if (!this.configurationService.getValue('problems.showCurrentInStatus')) {
            return null;
        }
        if (!this.editor) {
            return null;
        }
        const model = this.editor.getModel();
        if (!model) {
            return null;
        }
        const position = this.editor.getPosition();
        if (!position) {
            return null;
        }
        return this.markers.find(marker => range_js_1.Range.containsPosition(marker, position)) || null;
    }
    onMarkerChanged(changedResources) {
        if (!this.editor) {
            return;
        }
        const model = this.editor.getModel();
        if (!model) {
            return;
        }
        if (model && !changedResources.some(r => (0, resources_js_1.isEqual)(model.uri, r))) {
            return;
        }
        this.updateMarkers();
    }
    updateMarkers() {
        if (!this.editor) {
            return;
        }
        const model = this.editor.getModel();
        if (!model) {
            return;
        }
        if (model) {
            this.markers = this.markerService.read({
                resource: model.uri,
                severities: markers_js_1.MarkerSeverity.Error | markers_js_1.MarkerSeverity.Warning | markers_js_1.MarkerSeverity.Info
            });
            this.markers.sort(this.compareMarker);
        }
        else {
            this.markers = [];
        }
        this.updateStatus();
    }
    compareMarker(a, b) {
        let res = (0, strings_js_1.compare)(a.resource.toString(), b.resource.toString());
        if (res === 0) {
            res = markers_js_1.MarkerSeverity.compare(a.severity, b.severity);
        }
        if (res === 0) {
            res = range_js_1.Range.compareRangesUsingStarts(a, b);
        }
        return res;
    }
}
class ShowLanguageExtensionsAction extends actions_js_1.Action {
    constructor(fileExtension, commandService, galleryService) {
        super(ShowLanguageExtensionsAction.ID, (0, nls_js_1.localize)('showLanguageExtensions', "Search Marketplace Extensions for '{0}'...", fileExtension));
        this.fileExtension = fileExtension;
        this.commandService = commandService;
        this.enabled = galleryService.isEnabled();
    }
    async run() {
        await this.commandService.executeCommand('workbench.extensions.action.showExtensionsForLanguage', this.fileExtension);
    }
}
exports.ShowLanguageExtensionsAction = ShowLanguageExtensionsAction;
ShowLanguageExtensionsAction.ID = 'workbench.action.showLanguageExtensions';
class ChangeLanguageAction extends actions_js_2.Action2 {
    constructor() {
        super({
            id: ChangeLanguageAction.ID,
            title: (0, nls_js_1.localize2)('changeMode', 'Change Language Mode'),
            f1: true,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: (0, keyCodes_js_1.KeyChord)(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyK, keyCodes_js_1.KeyCode.KeyM)
            },
            precondition: contextkey_js_1.ContextKeyExpr.not('notebookEditorFocused'),
            metadata: {
                description: (0, nls_js_1.localize)('changeLanguageMode.description', "Change the language mode of the active text editor."),
                args: [
                    {
                        name: (0, nls_js_1.localize)('changeLanguageMode.arg.name', "The name of the language mode to change to."),
                        constraint: (value) => typeof value === 'string',
                    }
                ]
            }
        });
    }
    async run(accessor, languageMode) {
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const languageService = accessor.get(language_js_1.ILanguageService);
        const languageDetectionService = accessor.get(languageDetectionWorkerService_js_1.ILanguageDetectionService);
        const textFileService = accessor.get(textfiles_js_1.ITextFileService);
        const preferencesService = accessor.get(preferences_js_1.IPreferencesService);
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        const telemetryService = accessor.get(telemetry_js_1.ITelemetryService);
        const activeTextEditorControl = (0, editorBrowser_js_1.getCodeEditor)(editorService.activeTextEditorControl);
        if (!activeTextEditorControl) {
            await quickInputService.pick([{ label: (0, nls_js_1.localize)('noEditor', "No text editor active at this time") }]);
            return;
        }
        const textModel = activeTextEditorControl.getModel();
        const resource = editor_js_1.EditorResourceAccessor.getOriginalUri(editorService.activeEditor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
        // Compute language
        let currentLanguageName;
        let currentLanguageId;
        if (textModel) {
            currentLanguageId = textModel.getLanguageId();
            currentLanguageName = languageService.getLanguageName(currentLanguageId) ?? undefined;
        }
        let hasLanguageSupport = !!resource;
        if (resource?.scheme === network_js_1.Schemas.untitled && !textFileService.untitled.get(resource)?.hasAssociatedFilePath) {
            hasLanguageSupport = false; // no configuration for untitled resources (e.g. "Untitled-1")
        }
        // All languages are valid picks
        const languages = languageService.getSortedRegisteredLanguageNames();
        const picks = languages
            .map(({ languageName, languageId }) => {
            const extensions = languageService.getExtensions(languageId).join(' ');
            let description;
            if (currentLanguageName === languageName) {
                description = (0, nls_js_1.localize)('languageDescription', "({0}) - Configured Language", languageId);
            }
            else {
                description = (0, nls_js_1.localize)('languageDescriptionConfigured', "({0})", languageId);
            }
            return {
                label: languageName,
                meta: extensions,
                iconClasses: (0, getIconClasses_js_1.getIconClassesForLanguageId)(languageId),
                description
            };
        });
        picks.unshift({ type: 'separator', label: (0, nls_js_1.localize)('languagesPicks', "languages (identifier)") });
        // Offer action to configure via settings
        let configureLanguageAssociations;
        let configureLanguageSettings;
        let galleryAction;
        if (hasLanguageSupport && resource) {
            const ext = (0, resources_js_1.extname)(resource) || (0, resources_js_1.basename)(resource);
            galleryAction = instantiationService.createInstance(ShowLanguageExtensionsAction, ext);
            if (galleryAction.enabled) {
                picks.unshift(galleryAction);
            }
            configureLanguageSettings = { label: (0, nls_js_1.localize)('configureModeSettings', "Configure '{0}' language based settings...", currentLanguageName) };
            picks.unshift(configureLanguageSettings);
            configureLanguageAssociations = { label: (0, nls_js_1.localize)('configureAssociationsExt', "Configure File Association for '{0}'...", ext) };
            picks.unshift(configureLanguageAssociations);
        }
        // Offer to "Auto Detect", but only if the document is not empty.
        const autoDetectLanguage = { label: (0, nls_js_1.localize)('autoDetect', "Auto Detect") };
        if (textModel && textModel.getValueLength() > 0) {
            picks.unshift(autoDetectLanguage);
        }
        const pick = typeof languageMode === 'string' ? { label: languageMode } : await quickInputService.pick(picks, { placeHolder: (0, nls_js_1.localize)('pickLanguage', "Select Language Mode"), matchOnDescription: true });
        if (!pick) {
            return;
        }
        if (pick === galleryAction) {
            galleryAction.run();
            return;
        }
        // User decided to permanently configure associations, return right after
        if (pick === configureLanguageAssociations) {
            if (resource) {
                this.configureFileAssociation(resource, languageService, quickInputService, configurationService);
            }
            return;
        }
        // User decided to configure settings for current language
        if (pick === configureLanguageSettings) {
            preferencesService.openUserSettings({ jsonEditor: true, revealSetting: { key: `[${currentLanguageId ?? null}]`, edit: true } });
            return;
        }
        // Change language for active editor
        const activeEditor = editorService.activeEditor;
        if (activeEditor) {
            const languageSupport = toEditorWithLanguageSupport(activeEditor);
            if (languageSupport) {
                // Find language
                let languageSelection;
                let detectedLanguage;
                if (pick === autoDetectLanguage) {
                    if (textModel) {
                        const resource = editor_js_1.EditorResourceAccessor.getOriginalUri(activeEditor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
                        if (resource) {
                            // Detect languages since we are in an untitled file
                            let languageId = languageService.guessLanguageIdByFilepathOrFirstLine(resource, textModel.getLineContent(1)) ?? undefined;
                            if (!languageId || languageId === 'unknown') {
                                detectedLanguage = await languageDetectionService.detectLanguage(resource);
                                languageId = detectedLanguage;
                            }
                            if (languageId) {
                                languageSelection = languageService.createById(languageId);
                            }
                        }
                    }
                }
                else {
                    const languageId = languageService.getLanguageIdByLanguageName(pick.label);
                    languageSelection = languageService.createById(languageId);
                    if (resource) {
                        // fire and forget to not slow things down
                        languageDetectionService.detectLanguage(resource).then(detectedLanguageId => {
                            const chosenLanguageId = languageService.getLanguageIdByLanguageName(pick.label) || 'unknown';
                            if (detectedLanguageId === currentLanguageId && currentLanguageId !== chosenLanguageId) {
                                // If they didn't choose the detected language (which should also be the active language if automatic detection is enabled)
                                // then the automatic language detection was likely wrong and the user is correcting it. In this case, we want telemetry.
                                // Keep track of what model was preferred and length of input to help track down potential differences between the result quality across models and content size.
                                const modelPreference = configurationService.getValue('workbench.editor.preferHistoryBasedLanguageDetection') ? 'history' : 'classic';
                                telemetryService.publicLog2(languageDetectionWorkerService_js_1.AutomaticLanguageDetectionLikelyWrongId, {
                                    currentLanguageId: currentLanguageName ?? 'unknown',
                                    nextLanguageId: pick.label,
                                    lineCount: textModel?.getLineCount() ?? -1,
                                    modelPreference,
                                });
                            }
                        });
                    }
                }
                // Change language
                if (typeof languageSelection !== 'undefined') {
                    languageSupport.setLanguageId(languageSelection.languageId, ChangeLanguageAction.ID);
                    if (resource?.scheme === network_js_1.Schemas.untitled) {
                        const modelPreference = configurationService.getValue('workbench.editor.preferHistoryBasedLanguageDetection') ? 'history' : 'classic';
                        telemetryService.publicLog2('setUntitledDocumentLanguage', {
                            to: languageSelection.languageId,
                            from: currentLanguageId ?? 'none',
                            modelPreference,
                        });
                    }
                }
            }
            activeTextEditorControl.focus();
        }
    }
    configureFileAssociation(resource, languageService, quickInputService, configurationService) {
        const extension = (0, resources_js_1.extname)(resource);
        const base = (0, resources_js_1.basename)(resource);
        const currentAssociation = languageService.guessLanguageIdByFilepathOrFirstLine(uri_js_1.URI.file(base));
        const languages = languageService.getSortedRegisteredLanguageNames();
        const picks = languages.map(({ languageName, languageId }) => {
            return {
                id: languageId,
                label: languageName,
                iconClasses: (0, getIconClasses_js_1.getIconClassesForLanguageId)(languageId),
                description: (languageId === currentAssociation) ? (0, nls_js_1.localize)('currentAssociation', "Current Association") : undefined
            };
        });
        setTimeout(async () => {
            const language = await quickInputService.pick(picks, { placeHolder: (0, nls_js_1.localize)('pickLanguageToConfigure', "Select Language Mode to Associate with '{0}'", extension || base) });
            if (language) {
                const fileAssociationsConfig = configurationService.inspect(files_js_1.FILES_ASSOCIATIONS_CONFIG);
                let associationKey;
                if (extension && base[0] !== '.') {
                    associationKey = `*${extension}`; // only use "*.ext" if the file path is in the form of <name>.<ext>
                }
                else {
                    associationKey = base; // otherwise use the basename (e.g. .gitignore, Dockerfile)
                }
                // If the association is already being made in the workspace, make sure to target workspace settings
                let target = configuration_js_1.ConfigurationTarget.USER;
                if (fileAssociationsConfig.workspaceValue?.[associationKey]) {
                    target = configuration_js_1.ConfigurationTarget.WORKSPACE;
                }
                // Make sure to write into the value of the target and not the merged value from USER and WORKSPACE config
                const currentAssociations = (0, objects_js_1.deepClone)((target === configuration_js_1.ConfigurationTarget.WORKSPACE) ? fileAssociationsConfig.workspaceValue : fileAssociationsConfig.userValue) || Object.create(null);
                currentAssociations[associationKey] = language.id;
                configurationService.updateValue(files_js_1.FILES_ASSOCIATIONS_CONFIG, currentAssociations, target);
            }
        }, 50 /* quick input is sensitive to being opened so soon after another */);
    }
}
exports.ChangeLanguageAction = ChangeLanguageAction;
ChangeLanguageAction.ID = 'workbench.action.editor.changeLanguageMode';
class ChangeEOLAction extends actions_js_2.Action2 {
    constructor() {
        super({
            id: 'workbench.action.editor.changeEOL',
            title: (0, nls_js_1.localize2)('changeEndOfLine', 'Change End of Line Sequence'),
            f1: true
        });
    }
    async run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const activeTextEditorControl = (0, editorBrowser_js_1.getCodeEditor)(editorService.activeTextEditorControl);
        if (!activeTextEditorControl) {
            await quickInputService.pick([{ label: (0, nls_js_1.localize)('noEditor', "No text editor active at this time") }]);
            return;
        }
        if (editorService.activeEditor?.isReadonly()) {
            await quickInputService.pick([{ label: (0, nls_js_1.localize)('noWritableCodeEditor', "The active code editor is read-only.") }]);
            return;
        }
        let textModel = activeTextEditorControl.getModel();
        const EOLOptions = [
            { label: nlsEOLLF, eol: model_js_1.EndOfLineSequence.LF },
            { label: nlsEOLCRLF, eol: model_js_1.EndOfLineSequence.CRLF },
        ];
        const selectedIndex = (textModel?.getEOL() === '\n') ? 0 : 1;
        const eol = await quickInputService.pick(EOLOptions, { placeHolder: (0, nls_js_1.localize)('pickEndOfLine', "Select End of Line Sequence"), activeItem: EOLOptions[selectedIndex] });
        if (eol) {
            const activeCodeEditor = (0, editorBrowser_js_1.getCodeEditor)(editorService.activeTextEditorControl);
            if (activeCodeEditor?.hasModel() && !editorService.activeEditor?.isReadonly()) {
                textModel = activeCodeEditor.getModel();
                textModel.pushStackElement();
                textModel.pushEOL(eol.eol);
                textModel.pushStackElement();
            }
        }
        activeTextEditorControl.focus();
    }
}
exports.ChangeEOLAction = ChangeEOLAction;
class ChangeEncodingAction extends actions_js_2.Action2 {
    constructor() {
        super({
            id: 'workbench.action.editor.changeEncoding',
            title: (0, nls_js_1.localize2)('changeEncoding', 'Change File Encoding'),
            f1: true
        });
    }
    async run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const fileService = accessor.get(files_js_1.IFileService);
        const textFileService = accessor.get(textfiles_js_1.ITextFileService);
        const textResourceConfigurationService = accessor.get(textResourceConfiguration_js_1.ITextResourceConfigurationService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const activeTextEditorControl = (0, editorBrowser_js_1.getCodeEditor)(editorService.activeTextEditorControl);
        if (!activeTextEditorControl) {
            await quickInputService.pick([{ label: (0, nls_js_1.localize)('noEditor', "No text editor active at this time") }]);
            return;
        }
        const activeEditorPane = editorService.activeEditorPane;
        if (!activeEditorPane) {
            await quickInputService.pick([{ label: (0, nls_js_1.localize)('noEditor', "No text editor active at this time") }]);
            return;
        }
        const encodingSupport = toEditorWithEncodingSupport(activeEditorPane.input);
        if (!encodingSupport) {
            await quickInputService.pick([{ label: (0, nls_js_1.localize)('noFileEditor', "No file active at this time") }]);
            return;
        }
        const saveWithEncodingPick = { label: (0, nls_js_1.localize)('saveWithEncoding', "Save with Encoding") };
        const reopenWithEncodingPick = { label: (0, nls_js_1.localize)('reopenWithEncoding', "Reopen with Encoding") };
        if (!platform_js_1.Language.isDefaultVariant()) {
            const saveWithEncodingAlias = 'Save with Encoding';
            if (saveWithEncodingAlias !== saveWithEncodingPick.label) {
                saveWithEncodingPick.detail = saveWithEncodingAlias;
            }
            const reopenWithEncodingAlias = 'Reopen with Encoding';
            if (reopenWithEncodingAlias !== reopenWithEncodingPick.label) {
                reopenWithEncodingPick.detail = reopenWithEncodingAlias;
            }
        }
        let action;
        if (encodingSupport instanceof untitledTextEditorInput_js_1.UntitledTextEditorInput) {
            action = saveWithEncodingPick;
        }
        else if (activeEditorPane.input.isReadonly()) {
            action = reopenWithEncodingPick;
        }
        else {
            action = await quickInputService.pick([reopenWithEncodingPick, saveWithEncodingPick], { placeHolder: (0, nls_js_1.localize)('pickAction', "Select Action"), matchOnDetail: true });
        }
        if (!action) {
            return;
        }
        await (0, async_js_1.timeout)(50); // quick input is sensitive to being opened so soon after another
        const resource = editor_js_1.EditorResourceAccessor.getOriginalUri(activeEditorPane.input, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
        if (!resource || (!fileService.hasProvider(resource) && resource.scheme !== network_js_1.Schemas.untitled)) {
            return; // encoding detection only possible for resources the file service can handle or that are untitled
        }
        let guessedEncoding = undefined;
        if (fileService.hasProvider(resource)) {
            const content = await textFileService.readStream(resource, {
                autoGuessEncoding: true,
                candidateGuessEncodings: textResourceConfigurationService.getValue(resource, 'files.candidateGuessEncodings')
            });
            guessedEncoding = content.encoding;
        }
        const isReopenWithEncoding = (action === reopenWithEncodingPick);
        const configuredEncoding = textResourceConfigurationService.getValue(resource, 'files.encoding');
        let directMatchIndex;
        let aliasMatchIndex;
        // All encodings are valid picks
        const picks = Object.keys(encoding_js_1.SUPPORTED_ENCODINGS)
            .sort((k1, k2) => {
            if (k1 === configuredEncoding) {
                return -1;
            }
            else if (k2 === configuredEncoding) {
                return 1;
            }
            return encoding_js_1.SUPPORTED_ENCODINGS[k1].order - encoding_js_1.SUPPORTED_ENCODINGS[k2].order;
        })
            .filter(k => {
            if (k === guessedEncoding && guessedEncoding !== configuredEncoding) {
                return false; // do not show encoding if it is the guessed encoding that does not match the configured
            }
            return !isReopenWithEncoding || !encoding_js_1.SUPPORTED_ENCODINGS[k].encodeOnly; // hide those that can only be used for encoding if we are about to decode
        })
            .map((key, index) => {
            if (key === encodingSupport.getEncoding()) {
                directMatchIndex = index;
            }
            else if (encoding_js_1.SUPPORTED_ENCODINGS[key].alias === encodingSupport.getEncoding()) {
                aliasMatchIndex = index;
            }
            return { id: key, label: encoding_js_1.SUPPORTED_ENCODINGS[key].labelLong, description: key };
        });
        const items = picks.slice();
        // If we have a guessed encoding, show it first unless it matches the configured encoding
        if (guessedEncoding && configuredEncoding !== guessedEncoding && encoding_js_1.SUPPORTED_ENCODINGS[guessedEncoding]) {
            picks.unshift({ type: 'separator' });
            picks.unshift({ id: guessedEncoding, label: encoding_js_1.SUPPORTED_ENCODINGS[guessedEncoding].labelLong, description: (0, nls_js_1.localize)('guessedEncoding', "Guessed from content") });
        }
        const encoding = await quickInputService.pick(picks, {
            placeHolder: isReopenWithEncoding ? (0, nls_js_1.localize)('pickEncodingForReopen', "Select File Encoding to Reopen File") : (0, nls_js_1.localize)('pickEncodingForSave', "Select File Encoding to Save with"),
            activeItem: items[typeof directMatchIndex === 'number' ? directMatchIndex : typeof aliasMatchIndex === 'number' ? aliasMatchIndex : -1]
        });
        if (!encoding) {
            return;
        }
        if (!editorService.activeEditorPane) {
            return;
        }
        const activeEncodingSupport = toEditorWithEncodingSupport(editorService.activeEditorPane.input);
        if (typeof encoding.id !== 'undefined' && activeEncodingSupport) {
            // Re-open with encoding does not work on dirty editors, ask to revert
            if (isReopenWithEncoding && editorService.activeEditorPane.input.isDirty()) {
                const { confirmed } = await dialogService.confirm({
                    message: (0, nls_js_1.localize)('reopenWithEncodingWarning', "Do you want to revert the active text editor and reopen with a different encoding?"),
                    detail: (0, nls_js_1.localize)('reopenWithEncodingDetail', "This will discard any unsaved changes."),
                    primaryButton: (0, nls_js_1.localize)('reopen', "Discard Changes and Reopen")
                });
                if (!confirmed) {
                    return;
                }
                await editorService.activeEditorPane.input.revert(editorService.activeEditorPane.group.id);
            }
            // Set new encoding
            await activeEncodingSupport.setEncoding(encoding.id, isReopenWithEncoding ? textfiles_js_1.EncodingMode.Decode : textfiles_js_1.EncodingMode.Encode);
        }
        activeTextEditorControl.focus();
    }
}
exports.ChangeEncodingAction = ChangeEncodingAction;
