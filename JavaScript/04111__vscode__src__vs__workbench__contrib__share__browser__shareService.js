"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShareService = exports.ShareProviderCountContext = void 0;
const languageSelector_js_1 = require("../../../../editor/common/languageSelector.js");
const nls_js_1 = require("../../../../nls.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const titlebarActions_js_1 = require("../../../browser/parts/titlebar/titlebarActions.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
exports.ShareProviderCountContext = new contextkey_js_1.RawContextKey('shareProviderCount', 0, (0, nls_js_1.localize)('shareProviderCount', "The number of available share providers"));
class ShareService {
    constructor(contextKeyService, labelService, quickInputService, codeEditorService, telemetryService) {
        this.contextKeyService = contextKeyService;
        this.labelService = labelService;
        this.quickInputService = quickInputService;
        this.codeEditorService = codeEditorService;
        this.telemetryService = telemetryService;
        this._providers = new Set();
        this.providerCount = exports.ShareProviderCountContext.bindTo(this.contextKeyService);
    }
    registerShareProvider(provider) {
        this._providers.add(provider);
        this.providerCount.set(this._providers.size);
        return {
            dispose: () => {
                this._providers.delete(provider);
                this.providerCount.set(this._providers.size);
            }
        };
    }
    getShareActions() {
        // todo@joyceerhl return share actions
        return [];
    }
    async provideShare(item, token) {
        const language = this.codeEditorService.getActiveCodeEditor()?.getModel()?.getLanguageId() ?? '';
        const providers = [...this._providers.values()]
            .filter((p) => (0, languageSelector_js_1.score)(p.selector, item.resourceUri, language, true, undefined, undefined) > 0)
            .sort((a, b) => a.priority - b.priority);
        if (providers.length === 0) {
            return undefined;
        }
        if (providers.length === 1) {
            this.telemetryService.publicLog2('shareService.share', { providerId: providers[0].id });
            return providers[0].provideShare(item, token);
        }
        const items = providers.map((p) => ({ label: p.label, provider: p }));
        const selected = await this.quickInputService.pick(items, { canPickMany: false, placeHolder: (0, nls_js_1.localize)('type to filter', 'Choose how to share {0}', this.labelService.getUriLabel(item.resourceUri)) }, token);
        if (selected !== undefined) {
            this.telemetryService.publicLog2('shareService.share', { providerId: selected.provider.id });
            return selected.provider.provideShare(item, token);
        }
        return;
    }
}
exports.ShareService = ShareService;
(0, actions_js_1.registerAction2)(class ToggleShareControl extends titlebarActions_js_1.ToggleTitleBarConfigAction {
    constructor() {
        super('workbench.experimental.share.enabled', (0, nls_js_1.localize)('toggle.share', 'Share'), (0, nls_js_1.localize)('toggle.shareDescription', "Toggle visibility of the Share action in title bar"), 3, contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.IsCompactTitleBarContext.toNegated(), contextkey_js_1.ContextKeyExpr.has('config.window.commandCenter'), contextkey_js_1.ContextKeyExpr.and(exports.ShareProviderCountContext.notEqualsTo(0), contextkeys_js_1.WorkspaceFolderCountContext.notEqualsTo(0))));
    }
});
