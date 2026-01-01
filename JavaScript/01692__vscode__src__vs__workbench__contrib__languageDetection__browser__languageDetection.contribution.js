"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const editorBrowser_js_1 = require("../../../../editor/browser/editorBrowser.js");
const nls_js_1 = require("../../../../nls.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const contributions_js_1 = require("../../../common/contributions.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const lifecycle_js_2 = require("../../../services/lifecycle/common/lifecycle.js");
const statusbar_js_1 = require("../../../services/statusbar/browser/statusbar.js");
const languageDetectionWorkerService_js_1 = require("../../../services/languageDetection/common/languageDetectionWorkerService.js");
const async_js_1 = require("../../../../base/common/async.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const notebookContextKeys_js_1 = require("../../notebook/common/notebookContextKeys.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const editorContextKeys_js_1 = require("../../../../editor/common/editorContextKeys.js");
const network_js_1 = require("../../../../base/common/network.js");
const detectLanguageCommandId = 'editor.detectLanguage';
class LanguageDetectionStatusContribution {
    constructor(_languageDetectionService, _statusBarService, _configurationService, _editorService, _languageService, _keybindingService) {
        this._languageDetectionService = _languageDetectionService;
        this._statusBarService = _statusBarService;
        this._configurationService = _configurationService;
        this._editorService = _editorService;
        this._languageService = _languageService;
        this._keybindingService = _keybindingService;
        this._disposables = new lifecycle_js_1.DisposableStore();
        this._delayer = new async_js_1.ThrottledDelayer(1000);
        this._renderDisposables = new lifecycle_js_1.DisposableStore();
        _editorService.onDidActiveEditorChange(() => this._update(true), this, this._disposables);
        this._update(false);
    }
    dispose() {
        this._disposables.dispose();
        this._delayer.dispose();
        this._combinedEntry?.dispose();
        this._renderDisposables.dispose();
    }
    _update(clear) {
        if (clear) {
            this._combinedEntry?.dispose();
            this._combinedEntry = undefined;
        }
        this._delayer.trigger(() => this._doUpdate());
    }
    async _doUpdate() {
        const editor = (0, editorBrowser_js_1.getCodeEditor)(this._editorService.activeTextEditorControl);
        this._renderDisposables.clear();
        // update when editor language changes
        editor?.onDidChangeModelLanguage(() => this._update(true), this, this._renderDisposables);
        editor?.onDidChangeModelContent(() => this._update(false), this, this._renderDisposables);
        const editorModel = editor?.getModel();
        const editorUri = editorModel?.uri;
        const existingId = editorModel?.getLanguageId();
        const enablementConfig = this._configurationService.getValue('workbench.editor.languageDetectionHints');
        const enabled = typeof enablementConfig === 'object' && enablementConfig?.untitledEditors;
        const disableLightbulb = !enabled || editorUri?.scheme !== network_js_1.Schemas.untitled || !existingId;
        if (disableLightbulb || !editorUri) {
            this._combinedEntry?.dispose();
            this._combinedEntry = undefined;
        }
        else {
            const lang = await this._languageDetectionService.detectLanguage(editorUri);
            const skip = { 'jsonc': 'json' };
            const existing = editorModel.getLanguageId();
            if (lang && lang !== existing && skip[existing] !== lang) {
                const detectedName = this._languageService.getLanguageName(lang) || lang;
                let tooltip = (0, nls_js_1.localize)('status.autoDetectLanguage', "Accept Detected Language: {0}", detectedName);
                const keybinding = this._keybindingService.lookupKeybinding(detectLanguageCommandId);
                const label = keybinding?.getLabel();
                if (label) {
                    tooltip += ` (${label})`;
                }
                const props = {
                    name: (0, nls_js_1.localize)('langDetection.name', "Language Detection"),
                    ariaLabel: (0, nls_js_1.localize)('langDetection.aria', "Change to Detected Language: {0}", lang),
                    tooltip,
                    command: detectLanguageCommandId,
                    text: '$(lightbulb-autofix)',
                };
                if (!this._combinedEntry) {
                    this._combinedEntry = this._statusBarService.addEntry(props, LanguageDetectionStatusContribution._id, statusbar_js_1.StatusbarAlignment.RIGHT, { location: { id: 'status.editor.mode', priority: 100.1 }, alignment: statusbar_js_1.StatusbarAlignment.RIGHT, compact: true });
                }
                else {
                    this._combinedEntry.update(props);
                }
            }
            else {
                this._combinedEntry?.dispose();
                this._combinedEntry = undefined;
            }
        }
    }
}
LanguageDetectionStatusContribution._id = 'status.languageDetectionStatus';
platform_js_1.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(LanguageDetectionStatusContribution, lifecycle_js_2.LifecyclePhase.Restored);
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: detectLanguageCommandId,
            title: (0, nls_js_1.localize2)('detectlang', "Detect Language from Content"),
            f1: true,
            precondition: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_EDITOR_EDITABLE.toNegated(), editorContextKeys_js_1.EditorContextKeys.editorTextFocus),
            keybinding: { primary: keyCodes_js_1.KeyCode.KeyD | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.Shift, weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib }
        });
    }
    async run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const languageDetectionService = accessor.get(languageDetectionWorkerService_js_1.ILanguageDetectionService);
        const editor = (0, editorBrowser_js_1.getCodeEditor)(editorService.activeTextEditorControl);
        const notificationService = accessor.get(notification_js_1.INotificationService);
        const editorUri = editor?.getModel()?.uri;
        if (editorUri) {
            const lang = await languageDetectionService.detectLanguage(editorUri);
            if (lang) {
                editor.getModel()?.setLanguage(lang, languageDetectionWorkerService_js_1.LanguageDetectionLanguageEventSource);
            }
            else {
                notificationService.warn((0, nls_js_1.localize)('noDetection', "Unable to detect editor language"));
            }
        }
    }
});
