"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViewportSemanticTokensContribution = void 0;
const async_js_1 = require("../../../../base/common/async.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const editorExtensions_js_1 = require("../../../browser/editorExtensions.js");
const getSemanticTokens_js_1 = require("../common/getSemanticTokens.js");
const semanticTokensConfig_js_1 = require("../common/semanticTokensConfig.js");
const semanticTokensProviderStyling_js_1 = require("../../../common/services/semanticTokensProviderStyling.js");
const stopwatch_js_1 = require("../../../../base/common/stopwatch.js");
class ViewportSemanticTokensContribution extends lifecycle_js_1.Disposable {
    static get(editor) {
        return editor.getContribution(ViewportSemanticTokensContribution.ID);
    }
    constructor(editor, _semanticTokensStylingService, _themeService, _configurationService, languageFeatureDebounceService, languageFeaturesService) {
        super();
        this._semanticTokensStylingService = _semanticTokensStylingService;
        this._themeService = _themeService;
        this._configurationService = _configurationService;
        this._editor = editor;
        this._provider = languageFeaturesService.documentRangeSemanticTokensProvider;
        this._debounceInformation = languageFeatureDebounceService.for(this._provider, 'DocumentRangeSemanticTokens', { min: 100, max: 500 });
        this._tokenizeViewport = this._register(new async_js_1.RunOnceScheduler(() => this._tokenizeViewportNow(), 100));
        this._outstandingRequests = [];
        this._rangeProvidersChangeListeners = [];
        const scheduleTokenizeViewport = () => {
            if (this._editor.hasModel()) {
                this._tokenizeViewport.schedule(this._debounceInformation.get(this._editor.getModel()));
            }
        };
        const bindRangeProvidersChangeListeners = () => {
            this._cleanupProviderListeners();
            if (this._editor.hasModel()) {
                const model = this._editor.getModel();
                for (const provider of this._provider.all(model)) {
                    const disposable = provider.onDidChange?.(() => {
                        this._cancelAll();
                        scheduleTokenizeViewport();
                    });
                    if (disposable) {
                        this._rangeProvidersChangeListeners.push(disposable);
                    }
                }
            }
        };
        this._register(this._editor.onDidScrollChange(() => {
            scheduleTokenizeViewport();
        }));
        this._register(this._editor.onDidChangeModel(() => {
            bindRangeProvidersChangeListeners();
            this._cancelAll();
            scheduleTokenizeViewport();
        }));
        this._register(this._editor.onDidChangeModelLanguage(() => {
            // The cleanup of the model's semantic tokens happens in the DocumentSemanticTokensFeature
            bindRangeProvidersChangeListeners();
            this._cancelAll();
            scheduleTokenizeViewport();
        }));
        this._register(this._editor.onDidChangeModelContent((e) => {
            this._cancelAll();
            scheduleTokenizeViewport();
        }));
        bindRangeProvidersChangeListeners();
        this._register(this._provider.onDidChange(() => {
            bindRangeProvidersChangeListeners();
            this._cancelAll();
            scheduleTokenizeViewport();
        }));
        this._register(this._configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(semanticTokensConfig_js_1.SEMANTIC_HIGHLIGHTING_SETTING_ID)) {
                this._cancelAll();
                scheduleTokenizeViewport();
            }
        }));
        this._register(this._themeService.onDidColorThemeChange(() => {
            this._cancelAll();
            scheduleTokenizeViewport();
        }));
        scheduleTokenizeViewport();
    }
    dispose() {
        this._cleanupProviderListeners();
        super.dispose();
    }
    _cleanupProviderListeners() {
        (0, lifecycle_js_1.dispose)(this._rangeProvidersChangeListeners);
        this._rangeProvidersChangeListeners = [];
    }
    _cancelAll() {
        for (const request of this._outstandingRequests) {
            request.cancel();
        }
        this._outstandingRequests = [];
    }
    _removeOutstandingRequest(req) {
        for (let i = 0, len = this._outstandingRequests.length; i < len; i++) {
            if (this._outstandingRequests[i] === req) {
                this._outstandingRequests.splice(i, 1);
                return;
            }
        }
    }
    _tokenizeViewportNow() {
        if (!this._editor.hasModel()) {
            return;
        }
        const model = this._editor.getModel();
        if (model.tokenization.hasCompleteSemanticTokens()) {
            return;
        }
        if (!(0, semanticTokensConfig_js_1.isSemanticColoringEnabled)(model, this._themeService, this._configurationService)) {
            if (model.tokenization.hasSomeSemanticTokens()) {
                model.tokenization.setSemanticTokens(null, false);
            }
            return;
        }
        if (!(0, getSemanticTokens_js_1.hasDocumentRangeSemanticTokensProvider)(this._provider, model)) {
            if (model.tokenization.hasSomeSemanticTokens()) {
                model.tokenization.setSemanticTokens(null, false);
            }
            return;
        }
        const visibleRanges = this._editor.getVisibleRangesPlusViewportAboveBelow();
        this._outstandingRequests = this._outstandingRequests.concat(visibleRanges.map(range => this._requestRange(model, range)));
    }
    _requestRange(model, range) {
        const requestVersionId = model.getVersionId();
        const request = (0, async_js_1.createCancelablePromise)(token => Promise.resolve((0, getSemanticTokens_js_1.getDocumentRangeSemanticTokens)(this._provider, model, range, token)));
        const sw = new stopwatch_js_1.StopWatch(false);
        request.then((r) => {
            this._debounceInformation.update(model, sw.elapsed());
            if (!r || !r.tokens || model.isDisposed() || model.getVersionId() !== requestVersionId) {
                return;
            }
            const { provider, tokens: result } = r;
            const styling = this._semanticTokensStylingService.getStyling(provider);
            model.tokenization.setPartialSemanticTokens(range, (0, semanticTokensProviderStyling_js_1.toMultilineTokens2)(result, styling, model.getLanguageId()));
        }).then(() => this._removeOutstandingRequest(request), () => this._removeOutstandingRequest(request));
        return request;
    }
}
exports.ViewportSemanticTokensContribution = ViewportSemanticTokensContribution;
ViewportSemanticTokensContribution.ID = 'editor.contrib.viewportSemanticTokens';
(0, editorExtensions_js_1.registerEditorContribution)(ViewportSemanticTokensContribution.ID, ViewportSemanticTokensContribution, editorExtensions_js_1.EditorContributionInstantiation.AfterFirstRender);
