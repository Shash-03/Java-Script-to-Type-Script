"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const lazy_js_1 = require("../../../../../base/common/lazy.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../../nls.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const searchActionsFind_js_1 = require("../../../search/browser/searchActionsFind.js");
const terminal_js_1 = require("../../../terminal/browser/terminal.js");
const terminalActions_js_1 = require("../../../terminal/browser/terminalActions.js");
const terminalExtensions_js_1 = require("../../../terminal/browser/terminalExtensions.js");
const terminalContextKey_js_1 = require("../../../terminal/common/terminalContextKey.js");
const terminal_find_js_1 = require("../common/terminal.find.js");
require("./media/terminalFind.css");
const terminalFindWidget_js_1 = require("./terminalFindWidget.js");
// #region Terminal Contributions
class TerminalFindContribution extends lifecycle_js_1.Disposable {
    static get(instance) {
        return instance.getContribution(TerminalFindContribution.ID);
    }
    get findWidget() { return this._findWidget.value; }
    constructor(ctx, instantiationService, terminalService) {
        super();
        this._findWidget = new lazy_js_1.Lazy(() => {
            const findWidget = instantiationService.createInstance(terminalFindWidget_js_1.TerminalFindWidget, ctx.instance);
            // Track focus and set state so we can force the scroll bar to be visible
            findWidget.focusTracker.onDidFocus(() => {
                TerminalFindContribution.activeFindWidget = this;
                ctx.instance.forceScrollbarVisibility();
                if (!(0, terminal_js_1.isDetachedTerminalInstance)(ctx.instance)) {
                    terminalService.setActiveInstance(ctx.instance);
                }
            });
            findWidget.focusTracker.onDidBlur(() => {
                TerminalFindContribution.activeFindWidget = undefined;
                ctx.instance.resetScrollbarVisibility();
            });
            if (!ctx.instance.domElement) {
                throw new Error('FindWidget expected terminal DOM to be initialized');
            }
            ctx.instance.domElement?.appendChild(findWidget.getDomNode());
            if (this._lastLayoutDimensions) {
                findWidget.layout(this._lastLayoutDimensions.width);
            }
            return findWidget;
        });
    }
    layout(_xterm, dimension) {
        this._lastLayoutDimensions = dimension;
        this._findWidget.rawValue?.layout(dimension.width);
    }
    xtermReady(xterm) {
        this._register(xterm.onDidChangeFindResults(() => this._findWidget.rawValue?.updateResultCount()));
    }
    dispose() {
        if (TerminalFindContribution.activeFindWidget === this) {
            TerminalFindContribution.activeFindWidget = undefined;
        }
        super.dispose();
        this._findWidget.rawValue?.dispose();
    }
}
TerminalFindContribution.ID = 'terminal.find';
(0, terminalExtensions_js_1.registerTerminalContribution)(TerminalFindContribution.ID, TerminalFindContribution, true);
// #endregion
// #region Actions
(0, terminalActions_js_1.registerActiveXtermAction)({
    id: terminal_find_js_1.TerminalFindCommandId.FindFocus,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.focusFind', 'Focus Find'),
    keybinding: {
        primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyF,
        when: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.findFocus, terminalContextKey_js_1.TerminalContextKeys.focusInAny),
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
    },
    precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated),
    run: (_xterm, _accessor, activeInstance) => {
        const contr = TerminalFindContribution.activeFindWidget || TerminalFindContribution.get(activeInstance);
        contr?.findWidget.reveal();
    }
});
(0, terminalActions_js_1.registerActiveXtermAction)({
    id: terminal_find_js_1.TerminalFindCommandId.FindHide,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.hideFind', 'Hide Find'),
    keybinding: {
        primary: keyCodes_js_1.KeyCode.Escape,
        secondary: [keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Escape],
        when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focusInAny, terminalContextKey_js_1.TerminalContextKeys.findVisible),
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
    },
    precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated),
    run: (_xterm, _accessor, activeInstance) => {
        const contr = TerminalFindContribution.activeFindWidget || TerminalFindContribution.get(activeInstance);
        contr?.findWidget.hide();
    }
});
(0, terminalActions_js_1.registerActiveXtermAction)({
    id: terminal_find_js_1.TerminalFindCommandId.ToggleFindRegex,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.toggleFindRegex', 'Toggle Find Using Regex'),
    keybinding: {
        primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyR,
        mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyR },
        when: terminalContextKey_js_1.TerminalContextKeys.findVisible,
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
    },
    precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated),
    run: (_xterm, _accessor, activeInstance) => {
        const contr = TerminalFindContribution.activeFindWidget || TerminalFindContribution.get(activeInstance);
        const state = contr?.findWidget.state;
        state?.change({ isRegex: !state.isRegex }, false);
    }
});
(0, terminalActions_js_1.registerActiveXtermAction)({
    id: terminal_find_js_1.TerminalFindCommandId.ToggleFindWholeWord,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.toggleFindWholeWord', 'Toggle Find Using Whole Word'),
    keybinding: {
        primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyW,
        mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyW },
        when: terminalContextKey_js_1.TerminalContextKeys.findVisible,
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
    },
    precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated),
    run: (_xterm, _accessor, activeInstance) => {
        const contr = TerminalFindContribution.activeFindWidget || TerminalFindContribution.get(activeInstance);
        const state = contr?.findWidget.state;
        state?.change({ wholeWord: !state.wholeWord }, false);
    }
});
(0, terminalActions_js_1.registerActiveXtermAction)({
    id: terminal_find_js_1.TerminalFindCommandId.ToggleFindCaseSensitive,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.toggleFindCaseSensitive', 'Toggle Find Using Case Sensitive'),
    keybinding: {
        primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyC,
        mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyC },
        when: terminalContextKey_js_1.TerminalContextKeys.findVisible,
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
    },
    precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated),
    run: (_xterm, _accessor, activeInstance) => {
        const contr = TerminalFindContribution.activeFindWidget || TerminalFindContribution.get(activeInstance);
        const state = contr?.findWidget.state;
        state?.change({ matchCase: !state.matchCase }, false);
    }
});
(0, terminalActions_js_1.registerActiveXtermAction)({
    id: terminal_find_js_1.TerminalFindCommandId.FindNext,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.findNext', 'Find Next'),
    keybinding: [
        {
            primary: keyCodes_js_1.KeyCode.F3,
            mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyG, secondary: [keyCodes_js_1.KeyCode.F3] },
            when: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.focusInAny, terminalContextKey_js_1.TerminalContextKeys.findFocus),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        {
            primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Enter,
            when: terminalContextKey_js_1.TerminalContextKeys.findInputFocus,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        }
    ],
    precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated),
    run: (_xterm, _accessor, activeInstance) => {
        const contr = TerminalFindContribution.activeFindWidget || TerminalFindContribution.get(activeInstance);
        const widget = contr?.findWidget;
        if (widget) {
            widget.show();
            widget.find(false);
        }
    }
});
(0, terminalActions_js_1.registerActiveXtermAction)({
    id: terminal_find_js_1.TerminalFindCommandId.FindPrevious,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.findPrevious', 'Find Previous'),
    keybinding: [
        {
            primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.F3,
            mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyG, secondary: [keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.F3] },
            when: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.focusInAny, terminalContextKey_js_1.TerminalContextKeys.findFocus),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        {
            primary: keyCodes_js_1.KeyCode.Enter,
            when: terminalContextKey_js_1.TerminalContextKeys.findInputFocus,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        }
    ],
    precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated),
    run: (_xterm, _accessor, activeInstance) => {
        const contr = TerminalFindContribution.activeFindWidget || TerminalFindContribution.get(activeInstance);
        const widget = contr?.findWidget;
        if (widget) {
            widget.show();
            widget.find(true);
        }
    }
});
// Global workspace file search
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_find_js_1.TerminalFindCommandId.SearchWorkspace,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.searchWorkspace', 'Search Workspace'),
    keybinding: [
        {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyF,
            when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.textSelected),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 50
        }
    ],
    run: (activeInstance, c, accessor) => (0, searchActionsFind_js_1.findInFilesCommand)(accessor, { query: activeInstance.selection })
});
// #endregion
