"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../../nls.js");
const extensions_js_1 = require("../../../../../platform/instantiation/common/extensions.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const terminalActions_js_1 = require("../../../terminal/browser/terminalActions.js");
const terminalExtensions_js_1 = require("../../../terminal/browser/terminalExtensions.js");
const terminalContextKey_js_1 = require("../../../terminal/common/terminalContextKey.js");
require("./media/terminalQuickFix.css");
const quickFix_js_1 = require("./quickFix.js");
const quickFixAddon_js_1 = require("./quickFixAddon.js");
const terminalQuickFixBuiltinActions_js_1 = require("./terminalQuickFixBuiltinActions.js");
const terminalQuickFixService_js_1 = require("./terminalQuickFixService.js");
// #region Services
(0, extensions_js_1.registerSingleton)(quickFix_js_1.ITerminalQuickFixService, terminalQuickFixService_js_1.TerminalQuickFixService, extensions_js_1.InstantiationType.Delayed);
// #endregion
// #region Contributions
class TerminalQuickFixContribution extends lifecycle_js_1.DisposableStore {
    static get(instance) {
        return instance.getContribution(TerminalQuickFixContribution.ID);
    }
    get addon() { return this._addon; }
    constructor(_ctx, _instantiationService) {
        super();
        this._ctx = _ctx;
        this._instantiationService = _instantiationService;
        this._quickFixMenuItems = this.add(new lifecycle_js_1.MutableDisposable());
    }
    xtermReady(xterm) {
        // Create addon
        this._addon = this._instantiationService.createInstance(quickFixAddon_js_1.TerminalQuickFixAddon, this._ctx.instance.sessionId, undefined, this._ctx.instance.capabilities);
        xterm.raw.loadAddon(this._addon);
        // Hook up listeners
        this.add(this._addon.onDidRequestRerunCommand((e) => this._ctx.instance.runCommand(e.command, e.shouldExecute || false)));
        this.add(this._addon.onDidUpdateQuickFixes(e => {
            // Only track the latest command's quick fixes
            this._quickFixMenuItems.value = e.actions ? xterm.decorationAddon.registerMenuItems(e.command, e.actions) : undefined;
        }));
        // Register quick fixes
        for (const actionOption of [
            (0, terminalQuickFixBuiltinActions_js_1.gitTwoDashes)(),
            (0, terminalQuickFixBuiltinActions_js_1.gitFastForwardPull)(),
            (0, terminalQuickFixBuiltinActions_js_1.freePort)((port, command) => this._ctx.instance.freePortKillProcess(port, command)),
            (0, terminalQuickFixBuiltinActions_js_1.gitSimilar)(),
            (0, terminalQuickFixBuiltinActions_js_1.gitPushSetUpstream)(),
            (0, terminalQuickFixBuiltinActions_js_1.gitCreatePr)(),
            (0, terminalQuickFixBuiltinActions_js_1.pwshUnixCommandNotFoundError)(),
            (0, terminalQuickFixBuiltinActions_js_1.pwshGeneralError)()
        ]) {
            this._addon.registerCommandFinishedListener(actionOption);
        }
    }
}
TerminalQuickFixContribution.ID = 'quickFix';
(0, terminalExtensions_js_1.registerTerminalContribution)(TerminalQuickFixContribution.ID, TerminalQuickFixContribution);
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: "workbench.action.terminal.showQuickFixes" /* TerminalQuickFixCommandId.ShowQuickFixes */,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.showQuickFixes', 'Show Terminal Quick Fixes'),
    precondition: terminalContextKey_js_1.TerminalContextKeys.focus,
    keybinding: {
        primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Period,
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
    },
    run: (activeInstance) => TerminalQuickFixContribution.get(activeInstance)?.addon?.showMenu()
});
// #endregion
