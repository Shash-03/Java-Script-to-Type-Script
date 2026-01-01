"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TERMINAL_COMMAND_GUIDE_COLOR = void 0;
const dom_js_1 = require("../../../../../base/browser/dom.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../../nls.js");
const capabilities_js_1 = require("../../../../../platform/terminal/common/capabilities/capabilities.js");
const colorRegistry_js_1 = require("../../../../../platform/theme/common/colorRegistry.js");
const colorUtils_js_1 = require("../../../../../platform/theme/common/colorUtils.js");
const theme_js_1 = require("../../../../common/theme.js");
const terminalExtensions_js_1 = require("../../../terminal/browser/terminalExtensions.js");
const terminalCommandGuideConfiguration_js_1 = require("../common/terminalCommandGuideConfiguration.js");
const terminalCommand_js_1 = require("../../../../../platform/terminal/common/capabilities/commandDetection/terminalCommand.js");
// #region Terminal Contributions
class TerminalCommandGuideContribution extends lifecycle_js_1.Disposable {
    static get(instance) {
        return instance.getContribution(TerminalCommandGuideContribution.ID);
    }
    constructor(_ctx, _configurationService) {
        super();
        this._ctx = _ctx;
        this._configurationService = _configurationService;
        this._activeCommandGuide = this._register(new lifecycle_js_1.MutableDisposable());
    }
    xtermOpen(xterm) {
        this._xterm = xterm;
        this._refreshActivatedState();
        this._register(this._configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(terminalCommandGuideConfiguration_js_1.TerminalCommandGuideSettingId.ShowCommandGuide)) {
                this._refreshActivatedState();
            }
        }));
    }
    _refreshActivatedState() {
        const xterm = this._xterm;
        if (!xterm) {
            return;
        }
        const showCommandGuide = this._configurationService.getValue(terminalCommandGuideConfiguration_js_1.terminalCommandGuideConfigSection).showCommandGuide;
        if (!!this._activeCommandGuide.value === showCommandGuide) {
            return;
        }
        if (!showCommandGuide) {
            this._activeCommandGuide.clear();
        }
        else {
            // eslint-disable-next-line no-restricted-syntax
            const screenElement = xterm.raw.element.querySelector('.xterm-screen');
            // eslint-disable-next-line no-restricted-syntax
            const viewportElement = xterm.raw.element.querySelector('.xterm-viewport');
            this._activeCommandGuide.value = (0, lifecycle_js_1.combinedDisposable)((0, dom_js_1.addDisposableListener)(screenElement, 'mousemove', (e) => this._tryShowHighlight(screenElement, xterm, e)), (0, dom_js_1.addDisposableListener)(viewportElement, 'mousemove', (e) => this._tryShowHighlight(screenElement, xterm, e)), (0, dom_js_1.addDisposableListener)(xterm.raw.element, 'mouseleave', () => xterm.markTracker.showCommandGuide(undefined)), xterm.raw.onData(() => xterm.markTracker.showCommandGuide(undefined)), (0, lifecycle_js_1.toDisposable)(() => xterm.markTracker.showCommandGuide(undefined)));
        }
    }
    _tryShowHighlight(element, xterm, e) {
        const rect = element.getBoundingClientRect();
        if (!rect) {
            return;
        }
        const mouseCursorY = Math.floor((e.clientY - rect.top) / (rect.height / xterm.raw.rows));
        const command = this._ctx.instance.capabilities.get(capabilities_js_1.TerminalCapability.CommandDetection)?.getCommandForLine(xterm.raw.buffer.active.viewportY + mouseCursorY);
        if (command && (0, terminalCommand_js_1.isFullTerminalCommand)(command)) {
            xterm.markTracker.showCommandGuide(command);
        }
        else {
            xterm.markTracker.showCommandGuide(undefined);
        }
    }
}
TerminalCommandGuideContribution.ID = 'terminal.commandGuide';
(0, terminalExtensions_js_1.registerTerminalContribution)(TerminalCommandGuideContribution.ID, TerminalCommandGuideContribution, false);
exports.TERMINAL_COMMAND_GUIDE_COLOR = (0, colorUtils_js_1.registerColor)('terminalCommandGuide.foreground', {
    dark: (0, colorUtils_js_1.transparent)(colorRegistry_js_1.listInactiveSelectionBackground, 1),
    light: (0, colorUtils_js_1.transparent)(colorRegistry_js_1.listInactiveSelectionBackground, 1),
    hcDark: theme_js_1.PANEL_BORDER,
    hcLight: theme_js_1.PANEL_BORDER
}, (0, nls_js_1.localize)('terminalCommandGuide.foreground', 'The foreground color of the terminal command guide that appears to the left of a command and its output on hover.'));
// #endregion
