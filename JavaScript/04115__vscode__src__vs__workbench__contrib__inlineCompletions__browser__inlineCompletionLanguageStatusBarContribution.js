"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InlineCompletionLanguageStatusBarContribution = void 0;
const hotReloadHelpers_js_1 = require("../../../../base/common/hotReloadHelpers.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const severity_js_1 = __importDefault(require("../../../../base/common/severity.js"));
const editorBrowser_js_1 = require("../../../../editor/browser/editorBrowser.js");
const inlineCompletionsController_js_1 = require("../../../../editor/contrib/inlineCompletions/browser/controller/inlineCompletionsController.js");
const nls_js_1 = require("../../../../nls.js");
class InlineCompletionLanguageStatusBarContribution extends lifecycle_js_1.Disposable {
    constructor(_languageStatusService, _editorService) {
        super();
        this._languageStatusService = _languageStatusService;
        this._editorService = _editorService;
        this._activeEditor = (0, observable_js_1.observableFromEvent)(this, _editorService.onDidActiveEditorChange, () => this._editorService.activeTextEditorControl);
        this._state = (0, observable_js_1.derived)(this, reader => {
            const editor = this._activeEditor.read(reader);
            if (!editor || !(0, editorBrowser_js_1.isCodeEditor)(editor)) {
                return undefined;
            }
            const c = inlineCompletionsController_js_1.InlineCompletionsController.get(editor);
            const model = c?.model.read(reader);
            if (!model) {
                return undefined;
            }
            return {
                model,
                status: (0, observable_js_1.debouncedObservable)(model.status, 300),
            };
        });
        this._register((0, observable_js_1.autorunWithStore)((reader, store) => {
            const state = this._state.read(reader);
            if (!state) {
                return;
            }
            const status = state.status.read(reader);
            const statusMap = {
                loading: { shortLabel: '', label: (0, nls_js_1.localize)('inlineSuggestionLoading', "Loading..."), loading: true, },
                ghostText: { shortLabel: '$(lightbulb)', label: '$(copilot) ' + (0, nls_js_1.localize)('inlineCompletionAvailable', "Inline completion available"), loading: false, },
                inlineEdit: { shortLabel: '$(lightbulb-sparkle)', label: '$(copilot) ' + (0, nls_js_1.localize)('inlineEditAvailable', "Inline edit available"), loading: false, },
                noSuggestion: { shortLabel: '$(circle-slash)', label: '$(copilot) ' + (0, nls_js_1.localize)('noInlineSuggestionAvailable', "No inline suggestion available"), loading: false, },
            };
            store.add(this._languageStatusService.addStatus({
                accessibilityInfo: undefined,
                busy: statusMap[status].loading,
                command: undefined,
                detail: (0, nls_js_1.localize)('inlineSuggestionsSmall', "Inline suggestions"),
                id: 'inlineSuggestions',
                label: { value: statusMap[status].label, shortValue: statusMap[status].shortLabel },
                name: (0, nls_js_1.localize)('inlineSuggestions', "Inline Suggestions"),
                selector: { pattern: state.model.textModel.uri.fsPath },
                severity: severity_js_1.default.Info,
                source: 'inlineSuggestions',
            }));
        }));
    }
}
exports.InlineCompletionLanguageStatusBarContribution = InlineCompletionLanguageStatusBarContribution;
_a = InlineCompletionLanguageStatusBarContribution;
InlineCompletionLanguageStatusBarContribution.hot = (0, hotReloadHelpers_js_1.createHotClass)(_a);
InlineCompletionLanguageStatusBarContribution.Id = 'vs.contrib.inlineCompletionLanguageStatusBarContribution';
InlineCompletionLanguageStatusBarContribution.languageStatusBarDisposables = new Set();
