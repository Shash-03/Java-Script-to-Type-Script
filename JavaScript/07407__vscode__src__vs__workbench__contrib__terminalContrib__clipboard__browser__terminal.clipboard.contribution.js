"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TerminalClipboardContribution = void 0;
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const clipboardService_js_1 = require("../../../../../platform/clipboard/common/clipboardService.js");
const terminalExtensions_js_1 = require("../../../terminal/browser/terminalExtensions.js");
const terminalClipboard_js_1 = require("./terminalClipboard.js");
const event_js_1 = require("../../../../../base/common/event.js");
const canIUse_js_1 = require("../../../../../base/browser/canIUse.js");
const capabilities_js_1 = require("../../../../../platform/terminal/common/capabilities/capabilities.js");
const terminal_js_1 = require("../../../../../platform/terminal/common/terminal.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const terminalActions_js_1 = require("../../../terminal/browser/terminalActions.js");
const terminal_js_2 = require("../../../terminal/common/terminal.js");
const nls_js_1 = require("../../../../../nls.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const terminalContextKey_js_1 = require("../../../terminal/common/terminalContextKey.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const terminalStrings_js_1 = require("../../../terminal/common/terminalStrings.js");
const types_js_1 = require("../../../../../base/common/types.js");
// #region Terminal Contributions
class TerminalClipboardContribution extends lifecycle_js_1.Disposable {
    static get(instance) {
        return instance.getContribution(TerminalClipboardContribution.ID);
    }
    constructor(_ctx, _clipboardService, _configurationService, _instantiationService, _notificationService, _terminalConfigurationService) {
        super();
        this._ctx = _ctx;
        this._clipboardService = _clipboardService;
        this._configurationService = _configurationService;
        this._instantiationService = _instantiationService;
        this._notificationService = _notificationService;
        this._terminalConfigurationService = _terminalConfigurationService;
        this._overrideCopySelection = undefined;
        this._onWillPaste = this._register(new event_js_1.Emitter());
        this.onWillPaste = this._onWillPaste.event;
        this._onDidPaste = this._register(new event_js_1.Emitter());
        this.onDidPaste = this._onDidPaste.event;
    }
    xtermReady(xterm) {
        this._xterm = xterm;
        // TODO: This should be a different event on xterm, copying html should not share the requesting run command event
        this._register(xterm.onDidRequestCopyAsHtml(e => this.copySelection(true, e.command)));
        this._register(xterm.raw.onSelectionChange(async () => {
            if (this._configurationService.getValue(terminal_js_1.TerminalSettingId.CopyOnSelection)) {
                if (this._overrideCopySelection === false) {
                    return;
                }
                if (this._ctx.instance.hasSelection()) {
                    await this.copySelection();
                }
            }
        }));
    }
    async copySelection(asHtml, command) {
        // TODO: Confirm this is fine that it's no longer awaiting xterm promise
        this._xterm?.copySelection(asHtml, command);
    }
    /**
     * Focuses and pastes the contents of the clipboard into the terminal instance.
     */
    async paste() {
        await this._paste(await this._clipboardService.readText());
    }
    /**
     * Focuses and pastes the contents of the selection clipboard into the terminal instance.
     */
    async pasteSelection() {
        await this._paste(await this._clipboardService.readText('selection'));
    }
    async _paste(value) {
        if (!this._xterm) {
            return;
        }
        let currentText = value;
        const shouldPasteText = await this._instantiationService.invokeFunction(terminalClipboard_js_1.shouldPasteTerminalText, currentText, this._xterm?.raw.modes.bracketedPasteMode);
        if (!shouldPasteText) {
            return;
        }
        if (typeof shouldPasteText === 'object') {
            currentText = shouldPasteText.modifiedText;
        }
        this._ctx.instance.focus();
        this._onWillPaste.fire(currentText);
        this._xterm.raw.paste(currentText);
        this._onDidPaste.fire(currentText);
    }
    async handleMouseEvent(event) {
        switch (event.button) {
            case 1: { // Middle click
                if (this._terminalConfigurationService.config.middleClickBehavior === 'paste') {
                    this.paste();
                    return { handled: true };
                }
                break;
            }
            case 2: { // Right click
                // Ignore shift click as it forces the context menu
                if (event.shiftKey) {
                    return;
                }
                const rightClickBehavior = this._terminalConfigurationService.config.rightClickBehavior;
                if (rightClickBehavior !== 'copyPaste' && rightClickBehavior !== 'paste') {
                    return;
                }
                if (rightClickBehavior === 'copyPaste' && this._ctx.instance.hasSelection()) {
                    await this.copySelection();
                    this._ctx.instance.clearSelection();
                }
                else {
                    if (canIUse_js_1.BrowserFeatures.clipboard.readText) {
                        this.paste();
                    }
                    else {
                        this._notificationService.info(`This browser doesn't support the clipboard.readText API needed to trigger a paste, try ${platform_js_1.isMacintosh ? '⌘' : 'Ctrl'}+V instead.`);
                    }
                }
                // Clear selection after all click event bubbling is finished on Mac to prevent
                // right-click selecting a word which is seemed cannot be disabled. There is a
                // flicker when pasting but this appears to give the best experience if the
                // setting is enabled.
                if (platform_js_1.isMacintosh) {
                    setTimeout(() => this._ctx.instance.clearSelection(), 0);
                }
                return { handled: true };
            }
        }
    }
    /**
     * Override the copy on selection feature with a custom value.
     * @param value Whether to enable copySelection.
     */
    overrideCopyOnSelection(value) {
        if (this._overrideCopySelection !== undefined) {
            throw new Error('Cannot set a copy on selection override multiple times');
        }
        this._overrideCopySelection = value;
        return (0, lifecycle_js_1.toDisposable)(() => this._overrideCopySelection = undefined);
    }
}
exports.TerminalClipboardContribution = TerminalClipboardContribution;
TerminalClipboardContribution.ID = 'terminal.clipboard';
(0, terminalExtensions_js_1.registerTerminalContribution)(TerminalClipboardContribution.ID, TerminalClipboardContribution, false);
// #endregion
// #region Actions
const terminalAvailableWhenClause = contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated);
// TODO: Move these commands into this terminalContrib/
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_js_2.TerminalCommandId.CopyLastCommand,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.copyLastCommand', "Copy Last Command"),
    precondition: terminalAvailableWhenClause,
    run: async (instance, c, accessor) => {
        const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
        const commands = instance.capabilities.get(capabilities_js_1.TerminalCapability.CommandDetection)?.commands;
        if (!commands || commands.length === 0) {
            return;
        }
        const command = commands[commands.length - 1];
        if (!command.command) {
            return;
        }
        await clipboardService.writeText(command.command);
    }
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_js_2.TerminalCommandId.CopyLastCommandOutput,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.copyLastCommandOutput', "Copy Last Command Output"),
    precondition: terminalAvailableWhenClause,
    run: async (instance, c, accessor) => {
        const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
        const commands = instance.capabilities.get(capabilities_js_1.TerminalCapability.CommandDetection)?.commands;
        if (!commands || commands.length === 0) {
            return;
        }
        const command = commands[commands.length - 1];
        if (!command?.hasOutput()) {
            return;
        }
        const output = command.getOutput();
        if ((0, types_js_1.isString)(output)) {
            await clipboardService.writeText(output);
        }
    }
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_js_2.TerminalCommandId.CopyLastCommandAndLastCommandOutput,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.copyLastCommandAndOutput', "Copy Last Command and Output"),
    precondition: terminalAvailableWhenClause,
    run: async (instance, c, accessor) => {
        const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
        const commands = instance.capabilities.get(capabilities_js_1.TerminalCapability.CommandDetection)?.commands;
        if (!commands || commands.length === 0) {
            return;
        }
        const command = commands[commands.length - 1];
        if (!command?.hasOutput()) {
            return;
        }
        const output = command.getOutput();
        if ((0, types_js_1.isString)(output)) {
            await clipboardService.writeText(`${command.command !== '' ? command.command + '\n' : ''}${output}`);
        }
    }
});
// Some commands depend on platform features
if (canIUse_js_1.BrowserFeatures.clipboard.writeText) {
    (0, terminalActions_js_1.registerActiveXtermAction)({
        id: terminal_js_2.TerminalCommandId.CopySelection,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.copySelection', 'Copy Selection'),
        // TODO: Why is copy still showing up when text isn't selected?
        precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.textSelectedInFocused, contextkey_js_1.ContextKeyExpr.and(terminalAvailableWhenClause, terminalContextKey_js_1.TerminalContextKeys.textSelected)),
        keybinding: [{
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyC,
                mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyC },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                when: contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.textSelected, terminalContextKey_js_1.TerminalContextKeys.focus), terminalContextKey_js_1.TerminalContextKeys.textSelectedInFocused)
            }],
        run: (activeInstance) => activeInstance.copySelection()
    });
    (0, terminalActions_js_1.registerActiveXtermAction)({
        id: terminal_js_2.TerminalCommandId.CopyAndClearSelection,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.copyAndClearSelection', 'Copy and Clear Selection'),
        precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.textSelectedInFocused, contextkey_js_1.ContextKeyExpr.and(terminalAvailableWhenClause, terminalContextKey_js_1.TerminalContextKeys.textSelected)),
        keybinding: [{
                win: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyC },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                when: contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.textSelected, terminalContextKey_js_1.TerminalContextKeys.focus), terminalContextKey_js_1.TerminalContextKeys.textSelectedInFocused)
            }],
        run: async (xterm) => {
            await xterm.copySelection();
            xterm.clearSelection();
        }
    });
    (0, terminalActions_js_1.registerActiveXtermAction)({
        id: terminal_js_2.TerminalCommandId.CopySelectionAsHtml,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.copySelectionAsHtml', 'Copy Selection as HTML'),
        f1: true,
        category: terminalStrings_js_1.terminalStrings.actionCategory,
        precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.textSelectedInFocused, contextkey_js_1.ContextKeyExpr.and(terminalAvailableWhenClause, terminalContextKey_js_1.TerminalContextKeys.textSelected)),
        run: (xterm) => xterm.copySelection(true)
    });
}
if (canIUse_js_1.BrowserFeatures.clipboard.readText) {
    (0, terminalActions_js_1.registerActiveInstanceAction)({
        id: terminal_js_2.TerminalCommandId.Paste,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.paste', 'Paste into Active Terminal'),
        precondition: terminalAvailableWhenClause,
        keybinding: [{
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyV,
                win: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyV, secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyV] },
                linux: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyV },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                when: terminalContextKey_js_1.TerminalContextKeys.focus
            }],
        run: (activeInstance) => TerminalClipboardContribution.get(activeInstance)?.paste()
    });
}
if (canIUse_js_1.BrowserFeatures.clipboard.readText && platform_js_1.isLinux) {
    (0, terminalActions_js_1.registerActiveInstanceAction)({
        id: terminal_js_2.TerminalCommandId.PasteSelection,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.pasteSelection', 'Paste Selection into Active Terminal'),
        precondition: terminalAvailableWhenClause,
        keybinding: [{
                linux: { primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Insert },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                when: terminalContextKey_js_1.TerminalContextKeys.focus
            }],
        run: (activeInstance) => TerminalClipboardContribution.get(activeInstance)?.pasteSelection()
    });
}
// #endregion
