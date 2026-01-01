"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const dom = __importStar(require("../../../../../base/browser/dom.js"));
const event_js_1 = require("../../../../../base/common/event.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const nls_js_1 = require("../../../../../nls.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const terminal_js_1 = require("../../../../../platform/terminal/common/terminal.js");
const terminalActions_js_1 = require("../../../terminal/browser/terminalActions.js");
const terminalExtensions_js_1 = require("../../../terminal/browser/terminalExtensions.js");
const terminalContextKey_js_1 = require("../../../terminal/common/terminalContextKey.js");
const terminal_suggest_js_1 = require("../common/terminal.suggest.js");
const terminalSuggestConfiguration_js_1 = require("../common/terminalSuggestConfiguration.js");
const terminalCompletionService_js_1 = require("./terminalCompletionService.js");
const extensions_js_1 = require("../../../../../platform/instantiation/common/extensions.js");
const terminalSuggestAddon_js_1 = require("./terminalSuggestAddon.js");
const terminal_clipboard_contribution_js_1 = require("../../clipboard/browser/terminal.clipboard.contribution.js");
const simpleSuggestWidget_js_1 = require("../../../../services/suggest/browser/simpleSuggestWidget.js");
const simpleSuggestWidgetDetails_js_1 = require("../../../../services/suggest/browser/simpleSuggestWidgetDetails.js");
const editorContextKeys_js_1 = require("../../../../../editor/common/editorContextKeys.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const preferences_js_1 = require("../../../../services/preferences/common/preferences.js");
require("./terminalSymbolIcons.js");
const lspCompletionProviderAddon_js_1 = require("./lspCompletionProviderAddon.js");
const lspTerminalModelContentProvider_js_1 = require("./lspTerminalModelContentProvider.js");
const lspTerminalUtil_js_1 = require("./lspTerminalUtil.js");
const opener_js_1 = require("../../../../../platform/opener/common/opener.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
(0, extensions_js_1.registerSingleton)(terminalCompletionService_js_1.ITerminalCompletionService, terminalCompletionService_js_1.TerminalCompletionService, extensions_js_1.InstantiationType.Delayed);
// #region Terminal Contributions
class TerminalSuggestContribution extends lifecycle_js_1.DisposableStore {
    static get(instance) {
        return instance.getContribution(TerminalSuggestContribution.ID);
    }
    get addon() { return this._addon.value; }
    get lspAddons() { return Array.from(this._lspAddons.values()); }
    constructor(_ctx, _contextKeyService, _configurationService, _instantiationService, _terminalCompletionService, _textModelService, _languageFeaturesService) {
        super();
        this._ctx = _ctx;
        this._contextKeyService = _contextKeyService;
        this._configurationService = _configurationService;
        this._instantiationService = _instantiationService;
        this._terminalCompletionService = _terminalCompletionService;
        this._textModelService = _textModelService;
        this._languageFeaturesService = _languageFeaturesService;
        this._addon = new lifecycle_js_1.MutableDisposable();
        this._lspAddons = this.add(new lifecycle_js_1.DisposableMap());
        this._lspModelProvider = new lifecycle_js_1.MutableDisposable();
        this.add((0, lifecycle_js_1.toDisposable)(() => {
            this._addon?.dispose();
            this._lspModelProvider?.value?.dispose();
            this._lspModelProvider?.dispose();
        }));
        this._terminalSuggestWidgetVisibleContextKey = terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible.bindTo(this._contextKeyService);
        this.add(this._configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.Enabled)) {
                const completionsEnabled = this._configurationService.getValue(terminalSuggestConfiguration_js_1.terminalSuggestConfigSection).enabled;
                if (!completionsEnabled) {
                    this._addon.clear();
                    this._lspAddons.clearAndDisposeAll();
                }
                const xtermRaw = this._ctx.instance.xterm?.raw;
                if (!!xtermRaw && completionsEnabled) {
                    this._loadAddons(xtermRaw);
                }
            }
        }));
        // Initialize the dynamic providers configuration manager
        TerminalSuggestProvidersConfigurationManager.initialize(this._instantiationService);
        // Listen for terminal location changes to update the suggest widget container
        this.add(this._ctx.instance.onDidChangeTarget((target) => {
            this._updateContainerForTarget(target);
        }));
        // The terminal view can be reparented (for example when moved into a new view). Ensure the
        // suggest widget follows the terminal's DOM when focus returns to the instance.
        this.add(this._ctx.instance.onDidFocus(() => {
            const xtermRaw = this._ctx.instance.xterm?.raw;
            if (xtermRaw) {
                this._prepareAddonLayout(xtermRaw);
            }
        }));
    }
    xtermOpen(xterm) {
        const config = this._configurationService.getValue(terminalSuggestConfiguration_js_1.terminalSuggestConfigSection);
        const enabled = config.enabled;
        if (!enabled) {
            return;
        }
        this._loadAddons(xterm.raw);
        this.add(event_js_1.Event.runAndSubscribe(this._ctx.instance.onDidChangeShellType, async () => {
            this._refreshAddons();
            this._lspModelProvider.value?.shellTypeChanged(this._ctx.instance.shellType);
        }));
    }
    async _loadLspCompletionAddon(xterm) {
        let lspTerminalObj = undefined;
        // TODO: Change to always load after settings update for terminal suggest provider
        if (!this._ctx.instance.shellType || !(lspTerminalObj = (0, lspTerminalUtil_js_1.getTerminalLspSupportedLanguageObj)(this._ctx.instance.shellType))) {
            this._lspAddons.clearAndDisposeAll();
            return;
        }
        const virtualTerminalDocumentUri = (0, lspTerminalModelContentProvider_js_1.createTerminalLanguageVirtualUri)(this._ctx.instance.instanceId, lspTerminalObj.extension);
        // Load and register the LSP completion providers (one per language server)
        this._lspModelProvider.value = this._instantiationService.createInstance(lspTerminalModelContentProvider_js_1.LspTerminalModelContentProvider, this._ctx.instance.capabilities, this._ctx.instance.instanceId, virtualTerminalDocumentUri, this._ctx.instance.shellType);
        this.add(this._lspModelProvider.value);
        const textVirtualModel = await this._textModelService.createModelReference(virtualTerminalDocumentUri);
        this.add(textVirtualModel);
        const virtualProviders = this._languageFeaturesService.completionProvider.all(textVirtualModel.object.textEditorModel);
        const filteredProviders = virtualProviders.filter(p => p._debugDisplayName !== 'wordbasedCompletions');
        // Iterate through all available providers
        for (const provider of filteredProviders) {
            const lspCompletionProviderAddon = this._instantiationService.createInstance(lspCompletionProviderAddon_js_1.LspCompletionProviderAddon, provider, textVirtualModel, this._lspModelProvider.value);
            this._lspAddons.set(provider._debugDisplayName, lspCompletionProviderAddon);
            xterm.loadAddon(lspCompletionProviderAddon);
            this.add(this._terminalCompletionService.registerTerminalCompletionProvider('lsp', lspCompletionProviderAddon.id, lspCompletionProviderAddon, ...(lspCompletionProviderAddon.triggerCharacters ?? [])));
        }
    }
    _loadAddons(xterm) {
        // Don't re-create the addon
        if (this._addon.value) {
            return;
        }
        const addon = this._addon.value = this._instantiationService.createInstance(terminalSuggestAddon_js_1.SuggestAddon, this._ctx.instance.sessionId, this._ctx.instance.shellType, this._ctx.instance.capabilities, this._terminalSuggestWidgetVisibleContextKey);
        xterm.loadAddon(addon);
        this._loadLspCompletionAddon(xterm);
        this._prepareAddonLayout(xterm);
        this.add(dom.addDisposableListener(this._ctx.instance.domElement, dom.EventType.FOCUS_OUT, (e) => {
            const focusedElement = e.relatedTarget;
            if (focusedElement?.classList.contains(simpleSuggestWidgetDetails_js_1.SuggestDetailsClassName)) {
                // Don't hide the suggest widget if the focus is moving to the details
                return;
            }
            addon.hideSuggestWidget(true);
        }));
        this.add(addon.onAcceptedCompletion(async (text) => {
            this._ctx.instance.focus();
            this._ctx.instance.sendText(text, false);
        }));
        const clipboardContrib = terminal_clipboard_contribution_js_1.TerminalClipboardContribution.get(this._ctx.instance);
        this.add(clipboardContrib.onWillPaste(() => addon.isPasting = true));
        this.add(clipboardContrib.onDidPaste(() => {
            // Delay this slightly as synchronizing the prompt input is debounced
            setTimeout(() => addon.isPasting = false, 100);
        }));
        if (!platform_js_1.isWindows) {
            let barrier;
            this.add(addon.onDidReceiveCompletions(() => {
                barrier?.open();
                barrier = undefined;
            }));
        }
    }
    _refreshAddons() {
        const addon = this._addon.value;
        if (!addon) {
            return;
        }
        addon.shellType = this._ctx.instance.shellType;
        if (!this._ctx.instance.xterm?.raw) {
            return;
        }
        // Relies on shell type being set
        this._loadLspCompletionAddon(this._ctx.instance.xterm.raw);
    }
    _updateContainerForTarget(target) {
        const addon = this._addon.value;
        if (!addon || !this._ctx.instance.xterm?.raw) {
            return;
        }
        this._prepareAddonLayout(this._ctx.instance.xterm.raw);
    }
    async _prepareAddonLayout(xterm) {
        const addon = this._addon.value;
        if (!addon || this.isDisposed) {
            return;
        }
        const xtermElement = xterm.element ?? await this._waitForXtermElement(xterm);
        if (!xtermElement || this.isDisposed || addon !== this._addon.value) {
            return;
        }
        const container = this._resolveAddonContainer(xtermElement);
        addon.setContainerWithOverflow(container);
        // eslint-disable-next-line no-restricted-syntax
        const screenElement = xtermElement.querySelector('.xterm-screen');
        if (dom.isHTMLElement(screenElement)) {
            addon.setScreen(screenElement);
        }
    }
    async _waitForXtermElement(xterm) {
        if (xterm.element) {
            return xterm.element;
        }
        await Promise.race([
            event_js_1.Event.toPromise(event_js_1.Event.filter(this._ctx.instance.onDidChangeVisibility, visible => visible)),
            event_js_1.Event.toPromise(this._ctx.instance.onDisposed)
        ]);
        if (this.isDisposed || this._ctx.instance.isDisposed) {
            return undefined;
        }
        return xterm.element ?? undefined;
    }
    _resolveAddonContainer(xtermElement) {
        if (this._ctx.instance.target === terminal_js_1.TerminalLocation.Editor) {
            return xtermElement;
        }
        return dom.findParentWithClass(xtermElement, 'panel') ?? xtermElement;
    }
}
TerminalSuggestContribution.ID = 'terminal.suggest';
(0, terminalExtensions_js_1.registerTerminalContribution)(TerminalSuggestContribution.ID, TerminalSuggestContribution);
// #endregion
// #region Actions
(0, terminalActions_js_1.registerTerminalAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.ChangeSelectionModeNever,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.changeSelectionMode.never', 'Selection Mode: None'),
    tooltip: (0, nls_js_1.localize2)('workbench.action.terminal.changeSelectionMode.never.tooltip', 'Do not select the top suggestion until down is pressed, at which point Tab or Enter will accept the suggestion.\n\nClick to rotate between options.'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible, contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SelectionMode}`, 'never')),
    menu: {
        id: actions_js_1.MenuId.MenubarTerminalSuggestStatusMenu,
        group: 'left',
        order: 1,
        when: contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SelectionMode}`, 'never')
    },
    run: (c, accessor) => {
        accessor.get(configuration_js_1.IConfigurationService).updateValue(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SelectionMode, 'partial');
    }
});
(0, terminalActions_js_1.registerTerminalAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.ChangeSelectionModePartial,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.changeSelectionMode.partial', 'Selection Mode: Partial (Tab)'),
    tooltip: (0, nls_js_1.localize2)('workbench.action.terminal.changeSelectionMode.partial.tooltip', 'Partially select the top suggestion, Tab will accept a suggestion when visible.\n\nClick to rotate between options.'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible, contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SelectionMode}`, 'partial')),
    menu: {
        id: actions_js_1.MenuId.MenubarTerminalSuggestStatusMenu,
        group: 'left',
        order: 1,
        when: contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SelectionMode}`, 'partial')
    },
    run: (c, accessor) => {
        accessor.get(configuration_js_1.IConfigurationService).updateValue(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SelectionMode, 'always');
    }
});
(0, terminalActions_js_1.registerTerminalAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.ChangeSelectionModeAlways,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.changeSelectionMode.always', 'Selection Mode: Always (Tab or Enter)'),
    tooltip: (0, nls_js_1.localize2)('workbench.action.terminal.changeSelectionMode.always.tooltip', 'Always select the top suggestion, Tab or Enter will accept a suggestion when visible.\n\nClick to rotate between options.'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    menu: {
        id: actions_js_1.MenuId.MenubarTerminalSuggestStatusMenu,
        group: 'left',
        order: 1,
        when: contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SelectionMode}`, 'always')
    },
    run: (c, accessor) => {
        accessor.get(configuration_js_1.IConfigurationService).updateValue(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SelectionMode, 'never');
    }
});
(0, terminalActions_js_1.registerTerminalAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.DoNotShowOnType,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.doNotShowSuggestOnType', 'Don\'t show IntelliSense unless triggered explicitly. This disables the quick suggestions and suggest on trigger characters settings.'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    icon: codicons_js_1.Codicon.eye,
    menu: {
        id: actions_js_1.MenuId.MenubarTerminalSuggestStatusMenu,
        group: 'right',
        order: 1,
        when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.QuickSuggestions}`, true), contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SuggestOnTriggerCharacters}`, true)),
    },
    run: (c, accessor) => {
        accessor.get(configuration_js_1.IConfigurationService).updateValue(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.QuickSuggestions, false);
        accessor.get(configuration_js_1.IConfigurationService).updateValue(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SuggestOnTriggerCharacters, false);
    }
});
(0, terminalActions_js_1.registerTerminalAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.ShowOnType,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.showSuggestOnType', 'Show IntelliSense while typing. This enables the quick suggestions for commands and arguments, and suggest on trigger characters settings.'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    icon: codicons_js_1.Codicon.eyeClosed,
    menu: {
        id: actions_js_1.MenuId.MenubarTerminalSuggestStatusMenu,
        group: 'right',
        order: 1,
        when: contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.QuickSuggestions}`, false), contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SuggestOnTriggerCharacters}`, false)),
    },
    run: (c, accessor) => {
        accessor.get(configuration_js_1.IConfigurationService).updateValue(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.QuickSuggestions, true);
        accessor.get(configuration_js_1.IConfigurationService).updateValue(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SuggestOnTriggerCharacters, true);
    }
});
(0, terminalActions_js_1.registerTerminalAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.LearnMore,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.learnMore', 'Learn More'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    icon: codicons_js_1.Codicon.question,
    menu: {
        id: actions_js_1.MenuId.MenubarTerminalSuggestStatusMenu,
        group: 'right',
        order: 2
    },
    run: (c, accessor) => {
        (accessor.get(opener_js_1.IOpenerService)).open('https://aka.ms/vscode-terminal-intellisense');
    }
});
(0, terminalActions_js_1.registerTerminalAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.ConfigureSettings,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.configureSuggestSettings', 'Configure'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    icon: codicons_js_1.Codicon.gear,
    menu: {
        id: actions_js_1.MenuId.MenubarTerminalSuggestStatusMenu,
        group: 'right',
        order: 3
    },
    run: (c, accessor) => accessor.get(preferences_js_1.IPreferencesService).openSettings({ query: terminalSuggestConfiguration_js_1.terminalSuggestConfigSection })
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.TriggerSuggest,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.triggerSuggest', 'Trigger Suggest'),
    f1: false,
    keybinding: {
        primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Space,
        mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.Space },
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
        when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible.negate(), contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.Enabled}`, true))
    },
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.requestCompletions(true)
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.ResetWidgetSize,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.resetSuggestWidgetSize', 'Reset Suggest Widget Size'),
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.resetWidgetSize()
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.SelectPrevSuggestion,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.selectPrevSuggestion', 'Select the Previous Suggestion'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    keybinding: {
        // Up is bound to other workbench keybindings that this needs to beat
        primary: keyCodes_js_1.KeyCode.UpArrow,
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
        when: contextkey_js_1.ContextKeyExpr.or(simpleSuggestWidget_js_1.SimpleSuggestContext.HasNavigated, contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.UpArrowNavigatesHistory}`, false))
    },
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.selectPreviousSuggestion()
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.SelectPrevPageSuggestion,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.selectPrevPageSuggestion', 'Select the Previous Page Suggestion'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    keybinding: {
        // Up is bound to other workbench keybindings that this needs to beat
        primary: keyCodes_js_1.KeyCode.PageUp,
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
    },
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.selectPreviousPageSuggestion()
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.SelectNextSuggestion,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.selectNextSuggestion', 'Select the Next Suggestion'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    keybinding: {
        // Down is bound to other workbench keybindings that this needs to beat
        primary: keyCodes_js_1.KeyCode.DownArrow,
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
    },
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.selectNextSuggestion()
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: 'terminalSuggestToggleExplainMode',
    title: (0, nls_js_1.localize2)('workbench.action.terminal.suggestToggleExplainMode', 'Suggest Toggle Explain Modes'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    keybinding: {
        // Down is bound to other workbench keybindings that this needs to beat
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
        primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Slash,
    },
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.toggleExplainMode()
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.ToggleDetailsFocus,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.suggestToggleDetailsFocus', 'Suggest Toggle Suggestion Focus'),
    f1: false,
    // HACK: This does not work with a precondition of `TerminalContextKeys.suggestWidgetVisible`, so make sure to not override the editor's keybinding
    precondition: editorContextKeys_js_1.EditorContextKeys.textInputFocus.negate(),
    keybinding: {
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
        primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.Space,
        mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.Space }
    },
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.toggleSuggestionFocus()
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.ToggleDetails,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.suggestToggleDetails', 'Suggest Toggle Details'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible, simpleSuggestWidget_js_1.SimpleSuggestContext.HasFocusedSuggestion),
    keybinding: {
        // HACK: Force weight to be higher than that to start terminal chat
        weight: keybindingsRegistry_js_1.KeybindingWeight.ExternalExtension + 2,
        primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Space,
        secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyI],
        mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.Space, secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyI] }
    },
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.toggleSuggestionDetails()
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.SelectNextPageSuggestion,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.selectNextPageSuggestion', 'Select the Next Page Suggestion'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    keybinding: {
        // Down is bound to other workbench keybindings that this needs to beat
        primary: keyCodes_js_1.KeyCode.PageDown,
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
    },
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.selectNextPageSuggestion()
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.AcceptSelectedSuggestion,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.acceptSelectedSuggestion', 'Insert'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    keybinding: [{
            primary: keyCodes_js_1.KeyCode.Tab,
            // Tab is bound to other workbench keybindings that this needs to beat
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 2,
            when: contextkey_js_1.ContextKeyExpr.and(simpleSuggestWidget_js_1.SimpleSuggestContext.HasFocusedSuggestion)
        },
        {
            primary: keyCodes_js_1.KeyCode.Enter,
            when: contextkey_js_1.ContextKeyExpr.and(simpleSuggestWidget_js_1.SimpleSuggestContext.HasFocusedSuggestion, contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.notEquals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.SelectionMode}`, 'partial'), contextkey_js_1.ContextKeyExpr.or(simpleSuggestWidget_js_1.SimpleSuggestContext.FirstSuggestionFocused.toNegated(), simpleSuggestWidget_js_1.SimpleSuggestContext.HasNavigated))),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
        }],
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.acceptSelectedSuggestion()
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.AcceptSelectedSuggestionEnter,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.acceptSelectedSuggestionEnter', 'Accept Selected Suggestion (Enter)'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    keybinding: {
        primary: keyCodes_js_1.KeyCode.Enter,
        // Enter is bound to other workbench keybindings that this needs to beat
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
        when: contextkey_js_1.ContextKeyExpr.notEquals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.RunOnEnter}`, 'never'),
    },
    run: async (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.acceptSelectedSuggestion(undefined, true)
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.HideSuggestWidget,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.hideSuggestWidget', 'Hide Suggest Widget'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    keybinding: {
        primary: keyCodes_js_1.KeyCode.Escape,
        // Escape is bound to other workbench keybindings that this needs to beat
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
    },
    run: (activeInstance) => TerminalSuggestContribution.get(activeInstance)?.addon?.hideSuggestWidget(true)
});
(0, terminalActions_js_1.registerActiveInstanceAction)({
    id: terminal_suggest_js_1.TerminalSuggestCommandId.HideSuggestWidgetAndNavigateHistory,
    title: (0, nls_js_1.localize2)('workbench.action.terminal.hideSuggestWidgetAndNavigateHistory', 'Hide Suggest Widget and Navigate History'),
    f1: false,
    precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated), terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.isOpen, terminalContextKey_js_1.TerminalContextKeys.suggestWidgetVisible),
    keybinding: {
        primary: keyCodes_js_1.KeyCode.UpArrow,
        when: contextkey_js_1.ContextKeyExpr.and(simpleSuggestWidget_js_1.SimpleSuggestContext.HasNavigated.negate(), contextkey_js_1.ContextKeyExpr.equals(`config.${terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.UpArrowNavigatesHistory}`, true)),
        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 2
    },
    run: (activeInstance) => {
        TerminalSuggestContribution.get(activeInstance)?.addon?.hideSuggestWidget(true);
        activeInstance.sendText('\u001b[A', false); // Up arrow
    }
});
// #endregion
// #region Dynamic Providers Configuration
class TerminalSuggestProvidersConfigurationManager extends lifecycle_js_1.Disposable {
    static initialize(instantiationService) {
        if (!this._instance) {
            this._instance = instantiationService.createInstance(TerminalSuggestProvidersConfigurationManager);
        }
    }
    constructor(_terminalCompletionService, _terminalContributionService) {
        super();
        this._terminalCompletionService = _terminalCompletionService;
        this._terminalContributionService = _terminalContributionService;
        this._register(this._terminalCompletionService.onDidChangeProviders(() => {
            this._updateConfiguration();
        }));
        this._register(this._terminalContributionService.onDidChangeTerminalCompletionProviders(() => {
            this._updateConfiguration();
        }));
        // Initial configuration
        this._updateConfiguration();
    }
    _updateConfiguration() {
        // Add statically declared providers from package.json contributions
        const providers = new Map();
        this._terminalContributionService.terminalCompletionProviders.forEach(o => providers.set(o.extensionIdentifier, { ...o, id: o.extensionIdentifier }));
        // Add dynamically registered providers (that aren't already declared statically)
        for (const { id } of this._terminalCompletionService.providers) {
            if (id && !providers.has(id)) {
                providers.set(id, { id });
            }
        }
        (0, terminalSuggestConfiguration_js_1.registerTerminalSuggestProvidersConfiguration)(providers);
    }
}
// #endregion
