"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const event_js_1 = require("../../../../../base/common/event.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../../nls.js");
const accessibleView_js_1 = require("../../../../../platform/accessibility/browser/accessibleView.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const extensions_js_1 = require("../../../../../platform/instantiation/common/extensions.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const accessibilityConfiguration_js_1 = require("../../../accessibility/browser/accessibilityConfiguration.js");
const terminal_js_1 = require("../../../terminal/browser/terminal.js");
const terminalActions_js_1 = require("../../../terminal/browser/terminalActions.js");
const terminalExtensions_js_1 = require("../../../terminal/browser/terminalExtensions.js");
const terminal_js_2 = require("../../../terminal/common/terminal.js");
const terminalContextKey_js_1 = require("../../../terminal/common/terminalContextKey.js");
const terminalStrings_js_1 = require("../../../terminal/common/terminalStrings.js");
const terminal_links_js_1 = require("../common/terminal.links.js");
const links_js_1 = require("./links.js");
const terminalLinkManager_js_1 = require("./terminalLinkManager.js");
const terminalLinkProviderService_js_1 = require("./terminalLinkProviderService.js");
const terminalLinkQuickpick_js_1 = require("./terminalLinkQuickpick.js");
const terminalLinkResolver_js_1 = require("./terminalLinkResolver.js");
// #region Services
(0, extensions_js_1.registerSingleton)(links_js_1.ITerminalLinkProviderService, terminalLinkProviderService_js_1.TerminalLinkProviderService, extensions_js_1.InstantiationType.Delayed);
// #endregion
// #region Terminal Contributions
class TerminalLinkContribution extends lifecycle_js_1.DisposableStore {
    static get(instance) {
        return instance.getContribution(TerminalLinkContribution.ID);
    }
    constructor(_ctx, _instantiationService, _terminalLinkProviderService) {
        super();
        this._ctx = _ctx;
        this._instantiationService = _instantiationService;
        this._terminalLinkProviderService = _terminalLinkProviderService;
        this._linkResolver = this._instantiationService.createInstance(terminalLinkResolver_js_1.TerminalLinkResolver);
    }
    xtermReady(xterm) {
        const linkManager = this._linkManager = this.add(this._instantiationService.createInstance(terminalLinkManager_js_1.TerminalLinkManager, xterm.raw, this._ctx.processManager, this._ctx.instance.capabilities, this._linkResolver));
        // Set widget manager
        if ((0, terminal_js_2.isTerminalProcessManager)(this._ctx.processManager)) {
            const disposable = linkManager.add(event_js_1.Event.once(this._ctx.processManager.onProcessReady)(() => {
                linkManager.setWidgetManager(this._ctx.widgetManager);
                this.delete(disposable);
            }));
        }
        else {
            linkManager.setWidgetManager(this._ctx.widgetManager);
        }
        // Attach the external link provider to the instance and listen for changes
        if (!(0, terminal_js_1.isDetachedTerminalInstance)(this._ctx.instance)) {
            for (const linkProvider of this._terminalLinkProviderService.linkProviders) {
                linkManager.externalProvideLinksCb = linkProvider.provideLinks.bind(linkProvider, this._ctx.instance);
            }
            linkManager.add(this._terminalLinkProviderService.onDidAddLinkProvider(e => {
                linkManager.externalProvideLinksCb = e.provideLinks.bind(e, this._ctx.instance);
            }));
        }
        linkManager.add(this._terminalLinkProviderService.onDidRemoveLinkProvider(() => linkManager.externalProvideLinksCb = undefined));
    }
    async showLinkQuickpick(extended) {
        if (!this._terminalLinkQuickpick) {
            this._terminalLinkQuickpick = this.add(this._instantiationService.createInstance(terminalLinkQuickpick_js_1.TerminalLinkQuickpick));
            this._terminalLinkQuickpick.onDidRequestMoreLinks(() => {
                this.showLinkQuickpick(true);
            });
        }
        const links = await this._getLinks();
        return await this._terminalLinkQuickpick.show(this._ctx.instance, links);
    }
    async _getLinks() {
        if (!this._linkManager) {
            throw new Error('terminal links are not ready, cannot generate link quick pick');
        }
        return this._linkManager.getLinks();
    }
    async openRecentLink(type) {
        if (!this._linkManager) {
            throw new Error('terminal links are not ready, cannot open a link');
        }
        this._linkManager.openRecentLink(type);
    }
}
TerminalLinkContribution.ID = 'terminal.link';
(0, terminalExtensions_js_1.registerTerminalContribution)(TerminalLinkContribution.ID, TerminalLinkContribution, true);
// #endregion
// #region Actions
const category = terminalStrings_js_1.terminalStrings.actionCategory;
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_links_js_1.TerminalLinksCommandId.OpenDetectedLink,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.openDetectedLink', 'Open Detected Link...'),
    f1: true,
    category,
    precondition: terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated,
    keybinding: [{
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyO,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
            when: terminalContextKey_js_1.TerminalContextKeys.focus
        }, {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyG,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
            when: contextkey_js_1.ContextKeyExpr.and(accessibilityConfiguration_js_1.accessibleViewIsShown, contextkey_js_1.ContextKeyExpr.equals(accessibilityConfiguration_js_1.accessibleViewCurrentProviderId.key, accessibleView_js_1.AccessibleViewProviderId.Terminal))
        },
    ],
    run: (activeInstance) => TerminalLinkContribution.get(activeInstance)?.showLinkQuickpick()
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_links_js_1.TerminalLinksCommandId.OpenWebLink,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.openLastUrlLink', 'Open Last URL Link'),
    metadata: {
        description: (0, nls_js_1.localize2)('workbench.action.terminal.openLastUrlLink.description', 'Opens the last detected URL/URI link in the terminal')
    },
    f1: true,
    category,
    precondition: terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated,
    run: (activeInstance) => TerminalLinkContribution.get(activeInstance)?.openRecentLink('url')
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_links_js_1.TerminalLinksCommandId.OpenFileLink,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.openLastLocalFileLink', 'Open Last Local File Link'),
    f1: true,
    category,
    precondition: terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated,
    run: (activeInstance) => TerminalLinkContribution.get(activeInstance)?.openRecentLink('localFile')
});
// #endregion
