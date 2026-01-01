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
exports.DecorationAddon = void 0;
const dom = __importStar(require("../../../../../base/browser/dom.js"));
const actions_js_1 = require("../../../../../base/common/actions.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const nls_js_1 = require("../../../../../nls.js");
const accessibilitySignalService_js_1 = require("../../../../../platform/accessibilitySignal/browser/accessibilitySignalService.js");
const notification_js_1 = require("../../../../../platform/notification/common/notification.js");
const capabilities_js_1 = require("../../../../../platform/terminal/common/capabilities/capabilities.js");
const terminal_js_1 = require("../../../../../platform/terminal/common/terminal.js");
const terminalIcons_js_1 = require("../terminalIcons.js");
const decorationStyles_js_1 = require("./decorationStyles.js");
const terminalColorRegistry_js_1 = require("../../common/terminalColorRegistry.js");
const htmlContent_js_1 = require("../../../../../base/common/htmlContent.js");
const chatContext_js_1 = require("../../../chat/browser/actions/chatContext.js");
const terminalUri_js_1 = require("../terminalUri.js");
const constants_js_1 = require("../../../chat/common/constants.js");
const types_js_1 = require("../../../../../base/common/types.js");
class DecorationAddon extends lifecycle_js_1.Disposable {
    constructor(_resource, _capabilities, _clipboardService, _contextMenuService, _configurationService, _themeService, _openerService, _quickInputService, lifecycleService, _commandService, _accessibilitySignalService, _notificationService, _hoverService, _contextPickService, _chatWidgetService, _instantiationService) {
        super();
        this._resource = _resource;
        this._capabilities = _capabilities;
        this._clipboardService = _clipboardService;
        this._contextMenuService = _contextMenuService;
        this._configurationService = _configurationService;
        this._themeService = _themeService;
        this._openerService = _openerService;
        this._quickInputService = _quickInputService;
        this._commandService = _commandService;
        this._accessibilitySignalService = _accessibilitySignalService;
        this._notificationService = _notificationService;
        this._hoverService = _hoverService;
        this._contextPickService = _contextPickService;
        this._chatWidgetService = _chatWidgetService;
        this._instantiationService = _instantiationService;
        this._capabilityDisposables = this._register(new lifecycle_js_1.DisposableMap());
        this._decorations = new Map();
        this._registeredMenuItems = new Map();
        this._onDidRequestRunCommand = this._register(new event_js_1.Emitter());
        this.onDidRequestRunCommand = this._onDidRequestRunCommand.event;
        this._onDidRequestCopyAsHtml = this._register(new event_js_1.Emitter());
        this.onDidRequestCopyAsHtml = this._onDidRequestCopyAsHtml.event;
        this._register((0, lifecycle_js_1.toDisposable)(() => this._dispose()));
        this._register(this._configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(terminal_js_1.TerminalSettingId.FontSize) || e.affectsConfiguration(terminal_js_1.TerminalSettingId.LineHeight)) {
                this.refreshLayouts();
            }
            else if (e.affectsConfiguration('workbench.colorCustomizations')) {
                this._refreshStyles(true);
            }
            else if (e.affectsConfiguration(terminal_js_1.TerminalSettingId.ShellIntegrationDecorationsEnabled)) {
                this._removeCapabilityDisposables(capabilities_js_1.TerminalCapability.CommandDetection);
                this._updateDecorationVisibility();
            }
        }));
        this._register(this._themeService.onDidColorThemeChange(() => this._refreshStyles(true)));
        this._updateDecorationVisibility();
        this._register(this._capabilities.onDidAddCapability(c => this._createCapabilityDisposables(c.id)));
        this._register(this._capabilities.onDidRemoveCapability(c => this._removeCapabilityDisposables(c.id)));
        this._register(lifecycleService.onWillShutdown(() => this._disposeAllDecorations()));
    }
    _createCapabilityDisposables(c) {
        const capability = this._capabilities.get(c);
        if (!capability || this._capabilityDisposables.has(c)) {
            return;
        }
        const store = new lifecycle_js_1.DisposableStore();
        switch (capability.type) {
            case capabilities_js_1.TerminalCapability.BufferMarkDetection:
                store.add(capability.onMarkAdded(mark => this.registerMarkDecoration(mark)));
                break;
            case capabilities_js_1.TerminalCapability.CommandDetection: {
                const disposables = this._getCommandDetectionListeners(capability);
                for (const d of disposables) {
                    store.add(d);
                }
                break;
            }
        }
        this._capabilityDisposables.set(c, store);
    }
    _removeCapabilityDisposables(c) {
        this._capabilityDisposables.deleteAndDispose(c);
    }
    registerMarkDecoration(mark) {
        if (!this._terminal || (!this._showGutterDecorations && !this._showOverviewRulerDecorations)) {
            return undefined;
        }
        if (mark.hidden) {
            return undefined;
        }
        return this.registerCommandDecoration(undefined, undefined, mark);
    }
    _updateDecorationVisibility() {
        const showDecorations = this._configurationService.getValue(terminal_js_1.TerminalSettingId.ShellIntegrationDecorationsEnabled);
        this._showGutterDecorations = (showDecorations === 'both' || showDecorations === 'gutter');
        this._showOverviewRulerDecorations = (showDecorations === 'both' || showDecorations === 'overviewRuler');
        this._disposeAllDecorations();
        if (this._showGutterDecorations || this._showOverviewRulerDecorations) {
            this._attachToCommandCapability();
            this._updateGutterDecorationVisibility();
        }
        const currentCommand = this._capabilities.get(capabilities_js_1.TerminalCapability.CommandDetection)?.executingCommandObject;
        if (currentCommand) {
            this.registerCommandDecoration(currentCommand, true);
        }
    }
    _disposeAllDecorations() {
        this._placeholderDecoration?.dispose();
        for (const value of this._decorations.values()) {
            value.decoration.dispose();
            (0, lifecycle_js_1.dispose)(value.disposables);
        }
    }
    _updateGutterDecorationVisibility() {
        // eslint-disable-next-line no-restricted-syntax
        const commandDecorationElements = this._terminal?.element?.querySelectorAll(decorationStyles_js_1.DecorationSelector.CommandDecoration);
        if (commandDecorationElements) {
            for (const commandDecorationElement of commandDecorationElements) {
                this._updateCommandDecorationVisibility(commandDecorationElement);
            }
        }
    }
    _updateCommandDecorationVisibility(commandDecorationElement) {
        if (this._showGutterDecorations) {
            commandDecorationElement.classList.remove(decorationStyles_js_1.DecorationSelector.Hide);
        }
        else {
            commandDecorationElement.classList.add(decorationStyles_js_1.DecorationSelector.Hide);
        }
    }
    refreshLayouts() {
        (0, decorationStyles_js_1.updateLayout)(this._configurationService, this._placeholderDecoration?.element);
        for (const decoration of this._decorations) {
            (0, decorationStyles_js_1.updateLayout)(this._configurationService, decoration[1].decoration.element);
        }
    }
    _refreshStyles(refreshOverviewRulerColors) {
        if (refreshOverviewRulerColors) {
            for (const decoration of this._decorations.values()) {
                const color = this._getDecorationCssColor(decoration.command)?.toString() ?? '';
                if (decoration.decoration.options?.overviewRulerOptions) {
                    decoration.decoration.options.overviewRulerOptions.color = color;
                }
                else if (decoration.decoration.options) {
                    decoration.decoration.options.overviewRulerOptions = { color };
                }
            }
        }
        this._updateClasses(this._placeholderDecoration?.element);
        for (const decoration of this._decorations.values()) {
            this._updateClasses(decoration.decoration.element, decoration.command, decoration.markProperties);
        }
    }
    _dispose() {
        for (const disposable of this._capabilityDisposables.values()) {
            (0, lifecycle_js_1.dispose)(disposable);
        }
        this.clearDecorations();
    }
    _clearPlaceholder() {
        this._placeholderDecoration?.dispose();
        this._placeholderDecoration = undefined;
    }
    clearDecorations() {
        this._placeholderDecoration?.marker.dispose();
        this._clearPlaceholder();
        this._disposeAllDecorations();
        this._decorations.clear();
    }
    _attachToCommandCapability() {
        if (this._capabilities.has(capabilities_js_1.TerminalCapability.CommandDetection)) {
            const capability = this._capabilities.get(capabilities_js_1.TerminalCapability.CommandDetection);
            const disposables = this._getCommandDetectionListeners(capability);
            const store = new lifecycle_js_1.DisposableStore();
            for (const d of disposables) {
                store.add(d);
            }
            this._capabilityDisposables.set(capabilities_js_1.TerminalCapability.CommandDetection, store);
        }
    }
    _getCommandDetectionListeners(capability) {
        this._removeCapabilityDisposables(capabilities_js_1.TerminalCapability.CommandDetection);
        const commandDetectionListeners = [];
        // Command started
        if (capability.executingCommandObject?.marker) {
            this.registerCommandDecoration(capability.executingCommandObject, true);
        }
        commandDetectionListeners.push(capability.onCommandStarted(command => this.registerCommandDecoration(command, true)));
        // Command finished
        for (const command of capability.commands) {
            this.registerCommandDecoration(command);
        }
        commandDetectionListeners.push(capability.onCommandFinished(command => {
            const buffer = this._terminal?.buffer?.active;
            const marker = command.promptStartMarker;
            // Edge case: Handle case where tsc watch commands clears buffer, but decoration of that tsc command re-appears
            const shouldRegisterDecoration = (command.exitCode === undefined ||
                // Only register decoration if the cursor is at or below the promptStart marker.
                (buffer && marker && buffer.baseY + buffer.cursorY >= marker.line));
            if (shouldRegisterDecoration) {
                this.registerCommandDecoration(command);
            }
            if (command.exitCode) {
                this._accessibilitySignalService.playSignal(accessibilitySignalService_js_1.AccessibilitySignal.terminalCommandFailed);
            }
            else {
                this._accessibilitySignalService.playSignal(accessibilitySignalService_js_1.AccessibilitySignal.terminalCommandSucceeded);
            }
        }));
        // Command invalidated
        commandDetectionListeners.push(capability.onCommandInvalidated(commands => {
            for (const command of commands) {
                const id = command.marker?.id;
                if (id) {
                    const match = this._decorations.get(id);
                    if (match) {
                        match.decoration.dispose();
                        (0, lifecycle_js_1.dispose)(match.disposables);
                    }
                }
            }
        }));
        // Current command invalidated
        commandDetectionListeners.push(capability.onCurrentCommandInvalidated((request) => {
            if (request.reason === capabilities_js_1.CommandInvalidationReason.NoProblemsReported) {
                const lastDecoration = Array.from(this._decorations.entries())[this._decorations.size - 1];
                lastDecoration?.[1].decoration.dispose();
            }
            else if (request.reason === capabilities_js_1.CommandInvalidationReason.Windows) {
                this._clearPlaceholder();
            }
        }));
        return commandDetectionListeners;
    }
    activate(terminal) {
        this._terminal = terminal;
        this._attachToCommandCapability();
    }
    registerCommandDecoration(command, beforeCommandExecution, markProperties) {
        if (!this._terminal || (beforeCommandExecution && !command) || (!this._showGutterDecorations && !this._showOverviewRulerDecorations)) {
            return undefined;
        }
        const marker = command?.marker || markProperties?.marker;
        if (!marker) {
            throw new Error(`cannot add a decoration for a command ${JSON.stringify(command)} with no marker`);
        }
        this._clearPlaceholder();
        const color = this._getDecorationCssColor(command)?.toString() ?? '';
        const decoration = this._terminal.registerDecoration({
            marker,
            overviewRulerOptions: this._showOverviewRulerDecorations ? (beforeCommandExecution
                ? { color, position: 'left' }
                : { color, position: command?.exitCode ? 'right' : 'left' }) : undefined
        });
        if (!decoration) {
            return undefined;
        }
        if (beforeCommandExecution) {
            this._placeholderDecoration = decoration;
        }
        decoration.onRender(element => {
            if (element.classList.contains(decorationStyles_js_1.DecorationSelector.OverviewRuler)) {
                return;
            }
            if (!this._decorations.get(decoration.marker.id)) {
                decoration.onDispose(() => this._decorations.delete(decoration.marker.id));
                this._decorations.set(decoration.marker.id, {
                    decoration,
                    disposables: this._createDisposables(element, command, markProperties),
                    command,
                    markProperties: command?.markProperties || markProperties
                });
            }
            if (!element.classList.contains(decorationStyles_js_1.DecorationSelector.Codicon) || command?.marker?.line === 0) {
                // first render or buffer was cleared
                (0, decorationStyles_js_1.updateLayout)(this._configurationService, element);
                this._updateClasses(element, command, command?.markProperties || markProperties);
            }
        });
        return decoration;
    }
    registerMenuItems(command, items) {
        const existingItems = this._registeredMenuItems.get(command);
        if (existingItems) {
            existingItems.push(...items);
        }
        else {
            this._registeredMenuItems.set(command, [...items]);
        }
        return (0, lifecycle_js_1.toDisposable)(() => {
            const commandItems = this._registeredMenuItems.get(command);
            if (commandItems) {
                for (const item of items.values()) {
                    const index = commandItems.indexOf(item);
                    if (index !== -1) {
                        commandItems.splice(index, 1);
                    }
                }
            }
        });
    }
    _createDisposables(element, command, markProperties) {
        if (command?.exitCode === undefined && !command?.markProperties) {
            return [];
        }
        else if (command?.markProperties || markProperties) {
            return [this._createHover(element, command || markProperties, markProperties?.hoverMessage)];
        }
        return [...this._createContextMenu(element, command), this._createHover(element, command)];
    }
    _createHover(element, command, hoverMessage) {
        return this._hoverService.setupDelayedHover(element, () => ({
            content: new htmlContent_js_1.MarkdownString((0, decorationStyles_js_1.getTerminalDecorationHoverContent)(command, hoverMessage, true))
        }));
    }
    _updateClasses(element, command, markProperties) {
        if (!element) {
            return;
        }
        for (const classes of element.classList) {
            element.classList.remove(classes);
        }
        element.classList.add(decorationStyles_js_1.DecorationSelector.CommandDecoration, decorationStyles_js_1.DecorationSelector.Codicon, decorationStyles_js_1.DecorationSelector.XtermDecoration);
        if (markProperties) {
            element.classList.add(decorationStyles_js_1.DecorationSelector.DefaultColor, ...themables_js_1.ThemeIcon.asClassNameArray(terminalIcons_js_1.terminalDecorationMark));
            if (!markProperties.hoverMessage) {
                //disable the mouse pointer
                element.classList.add(decorationStyles_js_1.DecorationSelector.Default);
            }
        }
        else {
            // command decoration
            const state = (0, decorationStyles_js_1.getTerminalCommandDecorationState)(command);
            this._updateCommandDecorationVisibility(element);
            for (const className of state.classNames) {
                element.classList.add(className);
            }
            element.classList.add(...themables_js_1.ThemeIcon.asClassNameArray(state.icon));
        }
        element.removeAttribute('title');
        element.removeAttribute('aria-label');
    }
    _createContextMenu(element, command) {
        // When the xterm Decoration gets disposed of, its element gets removed from the dom
        // along with its listeners
        return [
            dom.addDisposableListener(element, dom.EventType.MOUSE_DOWN, async (e) => {
                e.stopImmediatePropagation();
            }),
            dom.addDisposableListener(element, dom.EventType.CLICK, async (e) => {
                e.stopImmediatePropagation();
                const actions = await this._getCommandActions(command);
                this._contextMenuService.showContextMenu({ getAnchor: () => element, getActions: () => actions });
            }),
            dom.addDisposableListener(element, dom.EventType.CONTEXT_MENU, async (e) => {
                e.stopImmediatePropagation();
                const chatActions = await this._getCommandActions(command);
                const actions = this._getContextMenuActions();
                this._contextMenuService.showContextMenu({ getAnchor: () => element, getActions: () => [...actions, ...chatActions] });
            }),
        ];
    }
    _getContextMenuActions() {
        const label = (0, nls_js_1.localize)('workbench.action.terminal.toggleVisibility', "Toggle Visibility");
        return [
            {
                class: undefined, tooltip: label, id: 'terminal.toggleVisibility', label, enabled: true,
                run: async () => {
                    this._showToggleVisibilityQuickPick();
                }
            }
        ];
    }
    async _getCommandActions(command) {
        const actions = [];
        const registeredMenuItems = this._registeredMenuItems.get(command);
        if (registeredMenuItems?.length) {
            actions.push(...registeredMenuItems, new actions_js_1.Separator());
        }
        const attachToChatAction = this._createAttachToChatAction(command);
        if (attachToChatAction) {
            actions.push(attachToChatAction, new actions_js_1.Separator());
        }
        if (command.command !== '') {
            const labelRun = (0, nls_js_1.localize)("terminal.rerunCommand", 'Rerun Command');
            actions.push({
                class: undefined, tooltip: labelRun, id: 'terminal.rerunCommand', label: labelRun, enabled: true,
                run: async () => {
                    if (command.command === '') {
                        return;
                    }
                    if (!command.isTrusted) {
                        const shouldRun = await new Promise(r => {
                            this._notificationService.prompt(notification_js_1.Severity.Info, (0, nls_js_1.localize)('rerun', 'Do you want to run the command: {0}', command.command), [{
                                    label: (0, nls_js_1.localize)('yes', 'Yes'),
                                    run: () => r(true)
                                }, {
                                    label: (0, nls_js_1.localize)('no', 'No'),
                                    run: () => r(false)
                                }]);
                        });
                        if (!shouldRun) {
                            return;
                        }
                    }
                    this._onDidRequestRunCommand.fire({ command });
                }
            });
            // The second section is the clipboard section
            actions.push(new actions_js_1.Separator());
            const labelCopy = (0, nls_js_1.localize)("terminal.copyCommand", 'Copy Command');
            actions.push({
                class: undefined, tooltip: labelCopy, id: 'terminal.copyCommand', label: labelCopy, enabled: true,
                run: () => this._clipboardService.writeText(command.command)
            });
        }
        if (command.hasOutput()) {
            const labelCopyCommandAndOutput = (0, nls_js_1.localize)("terminal.copyCommandAndOutput", 'Copy Command and Output');
            actions.push({
                class: undefined, tooltip: labelCopyCommandAndOutput, id: 'terminal.copyCommandAndOutput', label: labelCopyCommandAndOutput, enabled: true,
                run: () => {
                    const output = command.getOutput();
                    if ((0, types_js_1.isString)(output)) {
                        this._clipboardService.writeText(`${command.command !== '' ? command.command + '\n' : ''}${output}`);
                    }
                }
            });
            const labelText = (0, nls_js_1.localize)("terminal.copyOutput", 'Copy Output');
            actions.push({
                class: undefined, tooltip: labelText, id: 'terminal.copyOutput', label: labelText, enabled: true,
                run: () => {
                    const text = command.getOutput();
                    if ((0, types_js_1.isString)(text)) {
                        this._clipboardService.writeText(text);
                    }
                }
            });
            const labelHtml = (0, nls_js_1.localize)("terminal.copyOutputAsHtml", 'Copy Output as HTML');
            actions.push({
                class: undefined, tooltip: labelHtml, id: 'terminal.copyOutputAsHtml', label: labelHtml, enabled: true,
                run: () => this._onDidRequestCopyAsHtml.fire({ command })
            });
        }
        if (actions.length > 0) {
            actions.push(new actions_js_1.Separator());
        }
        const labelRunRecent = (0, nls_js_1.localize)('workbench.action.terminal.runRecentCommand', "Run Recent Command");
        actions.push({
            class: undefined, tooltip: labelRunRecent, id: 'workbench.action.terminal.runRecentCommand', label: labelRunRecent, enabled: true,
            run: () => this._commandService.executeCommand('workbench.action.terminal.runRecentCommand')
        });
        const labelGoToRecent = (0, nls_js_1.localize)('workbench.action.terminal.goToRecentDirectory', "Go To Recent Directory");
        actions.push({
            class: undefined, tooltip: labelRunRecent, id: 'workbench.action.terminal.goToRecentDirectory', label: labelGoToRecent, enabled: true,
            run: () => this._commandService.executeCommand('workbench.action.terminal.goToRecentDirectory')
        });
        actions.push(new actions_js_1.Separator());
        const labelAbout = (0, nls_js_1.localize)("terminal.learnShellIntegration", 'Learn About Shell Integration');
        actions.push({
            class: undefined, tooltip: labelAbout, id: 'terminal.learnShellIntegration', label: labelAbout, enabled: true,
            run: () => this._openerService.open('https://code.visualstudio.com/docs/terminal/shell-integration')
        });
        return actions;
    }
    _createAttachToChatAction(command) {
        const chatIsEnabled = this._chatWidgetService.getWidgetsByLocations(constants_js_1.ChatAgentLocation.Chat).some(w => w.attachmentCapabilities.supportsTerminalAttachments);
        if (!chatIsEnabled) {
            return undefined;
        }
        const labelAttachToChat = (0, nls_js_1.localize)("terminal.attachToChat", 'Attach To Chat');
        return {
            class: undefined, tooltip: labelAttachToChat, id: 'terminal.attachToChat', label: labelAttachToChat, enabled: true,
            run: async () => {
                let widget = this._chatWidgetService.lastFocusedWidget ?? this._chatWidgetService.getWidgetsByLocations(constants_js_1.ChatAgentLocation.Chat)?.find(w => w.attachmentCapabilities.supportsTerminalAttachments);
                // If no widget found (e.g., after window reload when chat hasn't been focused), open chat view
                if (!widget) {
                    widget = await this._chatWidgetService.revealWidget();
                }
                if (!widget) {
                    return;
                }
                let terminalContext;
                if (this._resource) {
                    const parsedUri = (0, terminalUri_js_1.parseTerminalUri)(this._resource);
                    terminalContext = this._instantiationService.createInstance(chatContext_js_1.TerminalContext, (0, terminalUri_js_1.getTerminalUri)(parsedUri.workspaceId, parsedUri.instanceId, undefined, command.id));
                }
                if (terminalContext && widget.attachmentCapabilities.supportsTerminalAttachments) {
                    try {
                        const attachment = await terminalContext.asAttachment(widget);
                        if (attachment) {
                            widget.attachmentModel.addContext(attachment);
                            widget.focusInput();
                            return;
                        }
                    }
                    catch (err) {
                    }
                    this._store.add(this._contextPickService.registerChatContextItem(terminalContext));
                }
            }
        };
    }
    _showToggleVisibilityQuickPick() {
        const quickPick = this._register(this._quickInputService.createQuickPick());
        quickPick.hideInput = true;
        quickPick.hideCheckAll = true;
        quickPick.canSelectMany = true;
        quickPick.title = (0, nls_js_1.localize)('toggleVisibility', 'Toggle visibility');
        const configValue = this._configurationService.getValue(terminal_js_1.TerminalSettingId.ShellIntegrationDecorationsEnabled);
        const gutterIcon = {
            label: (0, nls_js_1.localize)('gutter', 'Gutter command decorations'),
            picked: configValue !== 'never' && configValue !== 'overviewRuler'
        };
        const overviewRulerIcon = {
            label: (0, nls_js_1.localize)('overviewRuler', 'Overview ruler command decorations'),
            picked: configValue !== 'never' && configValue !== 'gutter'
        };
        quickPick.items = [gutterIcon, overviewRulerIcon];
        const selectedItems = [];
        if (configValue !== 'never') {
            if (configValue !== 'gutter') {
                selectedItems.push(gutterIcon);
            }
            if (configValue !== 'overviewRuler') {
                selectedItems.push(overviewRulerIcon);
            }
        }
        quickPick.selectedItems = selectedItems;
        this._register(quickPick.onDidChangeSelection(async (e) => {
            let newValue = 'never';
            if (e.includes(gutterIcon)) {
                if (e.includes(overviewRulerIcon)) {
                    newValue = 'both';
                }
                else {
                    newValue = 'gutter';
                }
            }
            else if (e.includes(overviewRulerIcon)) {
                newValue = 'overviewRuler';
            }
            await this._configurationService.updateValue(terminal_js_1.TerminalSettingId.ShellIntegrationDecorationsEnabled, newValue);
        }));
        quickPick.ok = false;
        quickPick.show();
    }
    _getDecorationCssColor(command) {
        let colorId;
        if (command?.exitCode === undefined) {
            colorId = terminalColorRegistry_js_1.TERMINAL_COMMAND_DECORATION_DEFAULT_BACKGROUND_COLOR;
        }
        else {
            colorId = command.exitCode ? terminalColorRegistry_js_1.TERMINAL_COMMAND_DECORATION_ERROR_BACKGROUND_COLOR : terminalColorRegistry_js_1.TERMINAL_COMMAND_DECORATION_SUCCESS_BACKGROUND_COLOR;
        }
        return this._themeService.getColorTheme().getColor(colorId)?.toString();
    }
}
exports.DecorationAddon = DecorationAddon;
