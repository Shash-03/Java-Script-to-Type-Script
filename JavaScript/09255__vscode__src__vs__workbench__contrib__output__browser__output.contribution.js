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
const nls = __importStar(require("../../../../nls.js"));
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const modesRegistry_js_1 = require("../../../../editor/common/languages/modesRegistry.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const outputServices_js_1 = require("./outputServices.js");
const output_js_1 = require("../../../services/output/common/output.js");
const outputView_js_1 = require("./outputView.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
const contributions_js_1 = require("../../../common/contributions.js");
const lifecycle_js_1 = require("../../../services/lifecycle/common/lifecycle.js");
const views_js_1 = require("../../../common/views.js");
const viewsService_js_1 = require("../../../services/views/common/viewsService.js");
const viewPaneContainer_js_1 = require("../../../browser/parts/views/viewPaneContainer.js");
const configurationRegistry_js_1 = require("../../../../platform/configuration/common/configurationRegistry.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const iconRegistry_js_1 = require("../../../../platform/theme/common/iconRegistry.js");
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
const lifecycle_js_2 = require("../../../../base/common/lifecycle.js");
const accessibilitySignalService_js_1 = require("../../../../platform/accessibilitySignal/browser/accessibilitySignalService.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const editorContextKeys_js_1 = require("../../../../editor/common/editorContextKeys.js");
const accessibility_js_1 = require("../../../../platform/accessibility/common/accessibility.js");
const contextkeys_js_1 = require("../../../../platform/contextkey/common/contextkeys.js");
const contextkeys_js_2 = require("../../../common/contextkeys.js");
const nls_js_1 = require("../../../../nls.js");
const viewFilter_js_1 = require("../../../browser/parts/views/viewFilter.js");
const viewPane_js_1 = require("../../../browser/parts/views/viewPane.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const types_js_1 = require("../../../../base/common/types.js");
const defaultLogLevels_js_1 = require("../../../services/log/common/defaultLogLevels.js");
const IMPORTED_LOG_ID_PREFIX = 'importedLog.';
// Register Service
(0, extensions_js_1.registerSingleton)(output_js_1.IOutputService, outputServices_js_1.OutputService, extensions_js_1.InstantiationType.Delayed);
// Register Output Mode
modesRegistry_js_1.ModesRegistry.registerLanguage({
    id: output_js_1.OUTPUT_MODE_ID,
    extensions: [],
    mimetypes: [output_js_1.OUTPUT_MIME]
});
// Register Log Output Mode
modesRegistry_js_1.ModesRegistry.registerLanguage({
    id: output_js_1.LOG_MODE_ID,
    extensions: [],
    mimetypes: [output_js_1.LOG_MIME]
});
// register output container
const outputViewIcon = (0, iconRegistry_js_1.registerIcon)('output-view-icon', codicons_js_1.Codicon.output, nls.localize('outputViewIcon', 'View icon of the output view.'));
const VIEW_CONTAINER = platform_js_1.Registry.as(views_js_1.Extensions.ViewContainersRegistry).registerViewContainer({
    id: output_js_1.OUTPUT_VIEW_ID,
    title: nls.localize2('output', "Output"),
    icon: outputViewIcon,
    order: 1,
    ctorDescriptor: new descriptors_js_1.SyncDescriptor(viewPaneContainer_js_1.ViewPaneContainer, [output_js_1.OUTPUT_VIEW_ID, { mergeViewWithContainerWhenSingleView: true }]),
    storageId: output_js_1.OUTPUT_VIEW_ID,
    hideIfEmpty: true,
}, views_js_1.ViewContainerLocation.Panel, { doNotRegisterOpenCommand: true });
platform_js_1.Registry.as(views_js_1.Extensions.ViewsRegistry).registerViews([{
        id: output_js_1.OUTPUT_VIEW_ID,
        name: nls.localize2('output', "Output"),
        containerIcon: outputViewIcon,
        canMoveView: true,
        canToggleVisibility: true,
        ctorDescriptor: new descriptors_js_1.SyncDescriptor(outputView_js_1.OutputViewPane),
        openCommandActionDescriptor: {
            id: 'workbench.action.output.toggleOutput',
            mnemonicTitle: nls.localize({ key: 'miToggleOutput', comment: ['&& denotes a mnemonic'] }, "&&Output"),
            keybindings: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyU,
                linux: {
                    primary: (0, keyCodes_js_1.KeyChord)(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyK, keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyH) // On Ubuntu Ctrl+Shift+U is taken by some global OS command
                }
            },
            order: 1,
        }
    }], VIEW_CONTAINER);
class OutputContribution extends lifecycle_js_2.Disposable {
    constructor(outputService, editorService) {
        super();
        this.outputService = outputService;
        this.editorService = editorService;
        this.registerActions();
    }
    registerActions() {
        this.registerSwitchOutputAction();
        this.registerAddCompoundLogAction();
        this.registerRemoveLogAction();
        this.registerShowOutputChannelsAction();
        this.registerClearOutputAction();
        this.registerToggleAutoScrollAction();
        this.registerOpenActiveOutputFileAction();
        this.registerOpenActiveOutputFileInAuxWindowAction();
        this.registerSaveActiveOutputAsAction();
        this.registerShowLogsAction();
        this.registerOpenLogFileAction();
        this.registerConfigureActiveOutputLogLevelAction();
        this.registerLogLevelFilterActions();
        this.registerClearFilterActions();
        this.registerExportLogsAction();
        this.registerImportLogAction();
    }
    registerSwitchOutputAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.output.action.switchBetweenOutputs`,
                    title: nls.localize('switchBetweenOutputs.label', "Switch Output"),
                });
            }
            async run(accessor, channelId) {
                if (channelId) {
                    accessor.get(output_js_1.IOutputService).showChannel(channelId, true);
                }
            }
        }));
        const switchOutputMenu = new actions_js_1.MenuId('workbench.output.menu.switchOutput');
        this._register(actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ViewTitle, {
            submenu: switchOutputMenu,
            title: nls.localize('switchToOutput.label', "Switch Output"),
            group: 'navigation',
            when: contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID),
            order: 1,
            isSelection: true
        }));
        const registeredChannels = new Map();
        this._register((0, lifecycle_js_2.toDisposable)(() => (0, lifecycle_js_2.dispose)(registeredChannels.values())));
        const registerOutputChannels = (channels) => {
            for (const channel of channels) {
                const title = channel.label;
                const group = channel.user ? '2_user_outputchannels' : channel.extensionId ? '0_ext_outputchannels' : '1_core_outputchannels';
                registeredChannels.set(channel.id, (0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
                    constructor() {
                        super({
                            id: `workbench.action.output.show.${channel.id}`,
                            title,
                            toggled: output_js_1.ACTIVE_OUTPUT_CHANNEL_CONTEXT.isEqualTo(channel.id),
                            menu: {
                                id: switchOutputMenu,
                                group,
                            }
                        });
                    }
                    async run(accessor) {
                        return accessor.get(output_js_1.IOutputService).showChannel(channel.id, true);
                    }
                }));
            }
        };
        registerOutputChannels(this.outputService.getChannelDescriptors());
        const outputChannelRegistry = platform_js_1.Registry.as(output_js_1.Extensions.OutputChannels);
        this._register(outputChannelRegistry.onDidRegisterChannel(e => {
            const channel = this.outputService.getChannelDescriptor(e);
            if (channel) {
                registerOutputChannels([channel]);
            }
        }));
        this._register(outputChannelRegistry.onDidRemoveChannel(e => {
            registeredChannels.get(e.id)?.dispose();
            registeredChannels.delete(e.id);
        }));
    }
    registerAddCompoundLogAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: 'workbench.action.output.addCompoundLog',
                    title: nls.localize2('addCompoundLog', "Add Compound Log..."),
                    category: nls.localize2('output', "Output"),
                    f1: true,
                    menu: [{
                            id: actions_js_1.MenuId.ViewTitle,
                            when: contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID),
                            group: '2_add',
                        }],
                });
            }
            async run(accessor) {
                const outputService = accessor.get(output_js_1.IOutputService);
                const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
                const extensionLogs = [], logs = [];
                for (const channel of outputService.getChannelDescriptors()) {
                    if (channel.log && !channel.user) {
                        if (channel.extensionId) {
                            extensionLogs.push(channel);
                        }
                        else {
                            logs.push(channel);
                        }
                    }
                }
                const entries = [];
                for (const log of logs.sort((a, b) => a.label.localeCompare(b.label))) {
                    entries.push(log);
                }
                if (extensionLogs.length && logs.length) {
                    entries.push({ type: 'separator', label: nls.localize('extensionLogs', "Extension Logs") });
                }
                for (const log of extensionLogs.sort((a, b) => a.label.localeCompare(b.label))) {
                    entries.push(log);
                }
                const result = await quickInputService.pick(entries, { placeHolder: nls.localize('selectlog', "Select Log"), canPickMany: true });
                if (result?.length) {
                    outputService.showChannel(outputService.registerCompoundLogChannel(result));
                }
            }
        }));
    }
    registerRemoveLogAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: 'workbench.action.output.remove',
                    title: nls.localize2('removeLog', "Remove Output..."),
                    category: nls.localize2('output', "Output"),
                    f1: true
                });
            }
            async run(accessor) {
                const outputService = accessor.get(output_js_1.IOutputService);
                const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
                const notificationService = accessor.get(notification_js_1.INotificationService);
                const entries = outputService.getChannelDescriptors().filter(channel => channel.user);
                if (entries.length === 0) {
                    notificationService.info(nls.localize('nocustumoutput', "No custom outputs to remove."));
                    return;
                }
                const result = await quickInputService.pick(entries, { placeHolder: nls.localize('selectlog', "Select Log"), canPickMany: true });
                if (!result?.length) {
                    return;
                }
                const outputChannelRegistry = platform_js_1.Registry.as(output_js_1.Extensions.OutputChannels);
                for (const channel of result) {
                    outputChannelRegistry.removeChannel(channel.id);
                }
            }
        }));
    }
    registerShowOutputChannelsAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: 'workbench.action.showOutputChannels',
                    title: nls.localize2('showOutputChannels', "Show Output Channels..."),
                    category: nls.localize2('output', "Output"),
                    f1: true
                });
            }
            async run(accessor) {
                const outputService = accessor.get(output_js_1.IOutputService);
                const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
                const extensionChannels = [], coreChannels = [];
                for (const channel of outputService.getChannelDescriptors()) {
                    if (channel.extensionId) {
                        extensionChannels.push(channel);
                    }
                    else {
                        coreChannels.push(channel);
                    }
                }
                const entries = [];
                for (const { id, label } of extensionChannels) {
                    entries.push({ id, label });
                }
                if (extensionChannels.length && coreChannels.length) {
                    entries.push({ type: 'separator' });
                }
                for (const { id, label } of coreChannels) {
                    entries.push({ id, label });
                }
                const entry = await quickInputService.pick(entries, { placeHolder: nls.localize('selectOutput', "Select Output Channel") });
                if (entry) {
                    return outputService.showChannel(entry.id);
                }
            }
        }));
    }
    registerClearOutputAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.output.action.clearOutput`,
                    title: nls.localize2('clearOutput.label', "Clear Output"),
                    category: actionCommonCategories_js_1.Categories.View,
                    menu: [{
                            id: actions_js_1.MenuId.ViewTitle,
                            when: contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID),
                            group: 'navigation',
                            order: 2
                        }, {
                            id: actions_js_1.MenuId.CommandPalette
                        }, {
                            id: actions_js_1.MenuId.EditorContext,
                            when: output_js_1.CONTEXT_IN_OUTPUT
                        }],
                    icon: codicons_js_1.Codicon.clearAll
                });
            }
            async run(accessor) {
                const outputService = accessor.get(output_js_1.IOutputService);
                const accessibilitySignalService = accessor.get(accessibilitySignalService_js_1.IAccessibilitySignalService);
                const activeChannel = outputService.getActiveChannel();
                if (activeChannel) {
                    activeChannel.clear();
                    accessibilitySignalService.playSignal(accessibilitySignalService_js_1.AccessibilitySignal.clear);
                }
            }
        }));
    }
    registerToggleAutoScrollAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.output.action.toggleAutoScroll`,
                    title: nls.localize2('toggleAutoScroll', "Toggle Auto Scrolling"),
                    tooltip: nls.localize('outputScrollOff', "Turn Auto Scrolling Off"),
                    menu: {
                        id: actions_js_1.MenuId.ViewTitle,
                        when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID)),
                        group: 'navigation',
                        order: 3,
                    },
                    icon: codicons_js_1.Codicon.lock,
                    toggled: {
                        condition: output_js_1.CONTEXT_OUTPUT_SCROLL_LOCK,
                        icon: codicons_js_1.Codicon.unlock,
                        tooltip: nls.localize('outputScrollOn', "Turn Auto Scrolling On")
                    }
                });
            }
            async run(accessor) {
                const outputView = accessor.get(viewsService_js_1.IViewsService).getActiveViewWithId(output_js_1.OUTPUT_VIEW_ID);
                outputView.scrollLock = !outputView.scrollLock;
            }
        }));
    }
    registerOpenActiveOutputFileAction() {
        const that = this;
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.action.openActiveLogOutputFile`,
                    title: nls.localize2('openActiveOutputFile', "Open Output in Editor"),
                    menu: [{
                            id: actions_js_1.MenuId.ViewTitle,
                            when: contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID),
                            group: 'navigation',
                            order: 4,
                            isHiddenByDefault: true
                        }],
                    icon: codicons_js_1.Codicon.goToFile,
                });
            }
            async run() {
                that.openActiveOutput();
            }
        }));
    }
    registerOpenActiveOutputFileInAuxWindowAction() {
        const that = this;
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.action.openActiveLogOutputFileInNewWindow`,
                    title: nls.localize2('openActiveOutputFileInNewWindow', "Open Output in New Window"),
                    menu: [{
                            id: actions_js_1.MenuId.ViewTitle,
                            when: contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID),
                            group: 'navigation',
                            order: 5,
                            isHiddenByDefault: true
                        }],
                    icon: codicons_js_1.Codicon.emptyWindow,
                });
            }
            async run() {
                that.openActiveOutput(editorService_js_1.AUX_WINDOW_GROUP);
            }
        }));
    }
    registerSaveActiveOutputAsAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.action.saveActiveLogOutputAs`,
                    title: nls.localize2('saveActiveOutputAs', "Save Output As..."),
                    menu: [{
                            id: actions_js_1.MenuId.ViewTitle,
                            when: contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID),
                            group: '1_export',
                            order: 1
                        }],
                });
            }
            async run(accessor) {
                const outputService = accessor.get(output_js_1.IOutputService);
                const channel = outputService.getActiveChannel();
                if (channel) {
                    const descriptor = outputService.getChannelDescriptors().find(c => c.id === channel.id);
                    if (descriptor) {
                        await outputService.saveOutputAs(undefined, descriptor);
                    }
                }
            }
        }));
    }
    async openActiveOutput(group) {
        const channel = this.outputService.getActiveChannel();
        if (channel) {
            await this.editorService.openEditor({
                resource: channel.uri,
                options: {
                    pinned: true,
                },
            }, group);
        }
    }
    registerConfigureActiveOutputLogLevelAction() {
        const logLevelMenu = new actions_js_1.MenuId('workbench.output.menu.logLevel');
        this._register(actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ViewTitle, {
            submenu: logLevelMenu,
            title: nls.localize('logLevel.label', "Set Log Level..."),
            group: 'navigation',
            when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID), output_js_1.CONTEXT_ACTIVE_OUTPUT_LEVEL_SETTABLE),
            icon: codicons_js_1.Codicon.gear,
            order: 6
        }));
        let order = 0;
        const registerLogLevel = (logLevel) => {
            this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
                constructor() {
                    super({
                        id: `workbench.action.output.activeOutputLogLevel.${logLevel}`,
                        title: (0, log_js_1.LogLevelToLocalizedString)(logLevel).value,
                        toggled: output_js_1.CONTEXT_ACTIVE_OUTPUT_LEVEL.isEqualTo((0, log_js_1.LogLevelToString)(logLevel)),
                        menu: {
                            id: logLevelMenu,
                            order: order++,
                            group: '0_level'
                        }
                    });
                }
                async run(accessor) {
                    const outputService = accessor.get(output_js_1.IOutputService);
                    const channel = outputService.getActiveChannel();
                    if (channel) {
                        const channelDescriptor = outputService.getChannelDescriptor(channel.id);
                        if (channelDescriptor) {
                            outputService.setLogLevel(channelDescriptor, logLevel);
                        }
                    }
                }
            }));
        };
        registerLogLevel(log_js_1.LogLevel.Trace);
        registerLogLevel(log_js_1.LogLevel.Debug);
        registerLogLevel(log_js_1.LogLevel.Info);
        registerLogLevel(log_js_1.LogLevel.Warning);
        registerLogLevel(log_js_1.LogLevel.Error);
        registerLogLevel(log_js_1.LogLevel.Off);
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.action.output.activeOutputLogLevelDefault`,
                    title: nls.localize('logLevelDefault.label', "Set As Default"),
                    menu: {
                        id: logLevelMenu,
                        order,
                        group: '1_default'
                    },
                    precondition: output_js_1.CONTEXT_ACTIVE_OUTPUT_LEVEL_IS_DEFAULT.negate()
                });
            }
            async run(accessor) {
                const outputService = accessor.get(output_js_1.IOutputService);
                const loggerService = accessor.get(log_js_1.ILoggerService);
                const defaultLogLevelsService = accessor.get(defaultLogLevels_js_1.IDefaultLogLevelsService);
                const channel = outputService.getActiveChannel();
                if (channel) {
                    const channelDescriptor = outputService.getChannelDescriptor(channel.id);
                    if (channelDescriptor && (0, output_js_1.isSingleSourceOutputChannelDescriptor)(channelDescriptor)) {
                        const logLevel = loggerService.getLogLevel(channelDescriptor.source.resource);
                        return await defaultLogLevelsService.setDefaultLogLevel(logLevel, channelDescriptor.extensionId);
                    }
                }
            }
        }));
    }
    registerShowLogsAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: 'workbench.action.showLogs',
                    title: nls.localize2('showLogs', "Show Logs..."),
                    category: actionCommonCategories_js_1.Categories.Developer,
                    menu: {
                        id: actions_js_1.MenuId.CommandPalette,
                    },
                });
            }
            async run(accessor) {
                const outputService = accessor.get(output_js_1.IOutputService);
                const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
                const extensionLogs = [], logs = [];
                for (const channel of outputService.getChannelDescriptors()) {
                    if (channel.log) {
                        if (channel.extensionId) {
                            extensionLogs.push(channel);
                        }
                        else {
                            logs.push(channel);
                        }
                    }
                }
                const entries = [];
                for (const { id, label } of logs) {
                    entries.push({ id, label });
                }
                if (extensionLogs.length && logs.length) {
                    entries.push({ type: 'separator', label: nls.localize('extensionLogs', "Extension Logs") });
                }
                for (const { id, label } of extensionLogs) {
                    entries.push({ id, label });
                }
                const entry = await quickInputService.pick(entries, { placeHolder: nls.localize('selectlog', "Select Log") });
                if (entry) {
                    return outputService.showChannel(entry.id);
                }
            }
        }));
    }
    registerOpenLogFileAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: 'workbench.action.openLogFile',
                    title: nls.localize2('openLogFile', "Open Log..."),
                    category: actionCommonCategories_js_1.Categories.Developer,
                    menu: {
                        id: actions_js_1.MenuId.CommandPalette,
                    },
                    metadata: {
                        description: 'workbench.action.openLogFile',
                        args: [{
                                name: 'logFile',
                                schema: {
                                    markdownDescription: nls.localize('logFile', "The id of the log file to open, for example `\"window\"`. Currently the best way to get this is to get the ID by checking the `workbench.action.output.show.<id>` commands"),
                                    type: 'string'
                                }
                            }]
                    },
                });
            }
            async run(accessor, args) {
                const outputService = accessor.get(output_js_1.IOutputService);
                const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
                const editorService = accessor.get(editorService_js_1.IEditorService);
                let entry;
                const argName = args && typeof args === 'string' ? args : undefined;
                const extensionChannels = [];
                const coreChannels = [];
                for (const c of outputService.getChannelDescriptors()) {
                    if (c.log) {
                        const e = { id: c.id, label: c.label };
                        if (c.extensionId) {
                            extensionChannels.push(e);
                        }
                        else {
                            coreChannels.push(e);
                        }
                        if (e.id === argName) {
                            entry = e;
                        }
                    }
                }
                if (!entry) {
                    const entries = [...extensionChannels.sort((a, b) => a.label.localeCompare(b.label))];
                    if (entries.length && coreChannels.length) {
                        entries.push({ type: 'separator' });
                        entries.push(...coreChannels.sort((a, b) => a.label.localeCompare(b.label)));
                    }
                    entry = await quickInputService.pick(entries, { placeHolder: nls.localize('selectlogFile', "Select Log File") });
                }
                if (entry?.id) {
                    const channel = outputService.getChannel(entry.id);
                    if (channel) {
                        await editorService.openEditor({
                            resource: channel.uri,
                            options: {
                                pinned: true,
                            }
                        });
                    }
                }
            }
        }));
    }
    registerLogLevelFilterActions() {
        let order = 0;
        const registerLogLevel = (logLevel, toggled) => {
            this._register((0, actions_js_1.registerAction2)(class extends viewPane_js_1.ViewAction {
                constructor() {
                    super({
                        id: `workbench.actions.${output_js_1.OUTPUT_VIEW_ID}.toggle.${(0, log_js_1.LogLevelToString)(logLevel)}`,
                        title: (0, log_js_1.LogLevelToLocalizedString)(logLevel).value,
                        metadata: {
                            description: (0, nls_js_1.localize2)('toggleTraceDescription', "Show or hide {0} messages in the output", (0, log_js_1.LogLevelToString)(logLevel))
                        },
                        toggled,
                        menu: {
                            id: viewFilter_js_1.viewFilterSubmenu,
                            group: '2_log_filter',
                            when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID), output_js_1.CONTEXT_ACTIVE_LOG_FILE_OUTPUT),
                            order: order++
                        },
                        viewId: output_js_1.OUTPUT_VIEW_ID
                    });
                }
                async runInView(serviceAccessor, view) {
                    this.toggleLogLevelFilter(serviceAccessor.get(output_js_1.IOutputService), logLevel);
                }
                toggleLogLevelFilter(outputService, logLevel) {
                    switch (logLevel) {
                        case log_js_1.LogLevel.Trace:
                            outputService.filters.trace = !outputService.filters.trace;
                            break;
                        case log_js_1.LogLevel.Debug:
                            outputService.filters.debug = !outputService.filters.debug;
                            break;
                        case log_js_1.LogLevel.Info:
                            outputService.filters.info = !outputService.filters.info;
                            break;
                        case log_js_1.LogLevel.Warning:
                            outputService.filters.warning = !outputService.filters.warning;
                            break;
                        case log_js_1.LogLevel.Error:
                            outputService.filters.error = !outputService.filters.error;
                            break;
                    }
                }
            }));
        };
        registerLogLevel(log_js_1.LogLevel.Trace, output_js_1.SHOW_TRACE_FILTER_CONTEXT);
        registerLogLevel(log_js_1.LogLevel.Debug, output_js_1.SHOW_DEBUG_FILTER_CONTEXT);
        registerLogLevel(log_js_1.LogLevel.Info, output_js_1.SHOW_INFO_FILTER_CONTEXT);
        registerLogLevel(log_js_1.LogLevel.Warning, output_js_1.SHOW_WARNING_FILTER_CONTEXT);
        registerLogLevel(log_js_1.LogLevel.Error, output_js_1.SHOW_ERROR_FILTER_CONTEXT);
    }
    registerClearFilterActions() {
        this._register((0, actions_js_1.registerAction2)(class extends viewPane_js_1.ViewAction {
            constructor() {
                super({
                    id: `workbench.actions.${output_js_1.OUTPUT_VIEW_ID}.clearFilterText`,
                    title: (0, nls_js_1.localize)('clearFiltersText', "Clear filters text"),
                    keybinding: {
                        when: output_js_1.OUTPUT_FILTER_FOCUS_CONTEXT,
                        weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                        primary: keyCodes_js_1.KeyCode.Escape
                    },
                    viewId: output_js_1.OUTPUT_VIEW_ID
                });
            }
            async runInView(serviceAccessor, outputView) {
                outputView.clearFilterText();
            }
        }));
    }
    registerExportLogsAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.action.exportLogs`,
                    title: nls.localize2('exportLogs', "Export Logs..."),
                    f1: true,
                    category: actionCommonCategories_js_1.Categories.Developer,
                    menu: [{
                            id: actions_js_1.MenuId.ViewTitle,
                            when: contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID),
                            group: '1_export',
                            order: 2,
                        }],
                });
            }
            async run(accessor, arg) {
                const outputService = accessor.get(output_js_1.IOutputService);
                const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
                const extensionLogs = [], logs = [], userLogs = [];
                for (const channel of outputService.getChannelDescriptors()) {
                    if (channel.log) {
                        if (channel.extensionId) {
                            extensionLogs.push(channel);
                        }
                        else if (channel.user) {
                            userLogs.push(channel);
                        }
                        else {
                            logs.push(channel);
                        }
                    }
                }
                const entries = [];
                for (const log of logs.sort((a, b) => a.label.localeCompare(b.label))) {
                    entries.push(log);
                }
                if (extensionLogs.length && logs.length) {
                    entries.push({ type: 'separator', label: nls.localize('extensionLogs', "Extension Logs") });
                }
                for (const log of extensionLogs.sort((a, b) => a.label.localeCompare(b.label))) {
                    entries.push(log);
                }
                if (userLogs.length && (extensionLogs.length || logs.length)) {
                    entries.push({ type: 'separator', label: nls.localize('userLogs', "User Logs") });
                }
                for (const log of userLogs.sort((a, b) => a.label.localeCompare(b.label))) {
                    entries.push(log);
                }
                let selectedOutputChannels;
                if (arg?.outputChannelIds) {
                    const requestedIdsNormalized = arg.outputChannelIds.map(id => id.trim().toLowerCase());
                    const candidates = entries.filter((e) => {
                        const isSeparator = (0, types_js_1.hasKey)(e, { type: true }) && e.type === 'separator';
                        return !isSeparator;
                    });
                    if (requestedIdsNormalized.includes('*')) {
                        selectedOutputChannels = candidates;
                    }
                    else {
                        selectedOutputChannels = candidates.filter(candidate => requestedIdsNormalized.includes(candidate.id.toLowerCase()));
                    }
                }
                else {
                    selectedOutputChannels = await quickInputService.pick(entries, { placeHolder: nls.localize('selectlog', "Select Log"), canPickMany: true });
                }
                if (selectedOutputChannels?.length) {
                    await outputService.saveOutputAs(arg?.outputPath, ...selectedOutputChannels);
                }
            }
        }));
    }
    registerImportLogAction() {
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.action.importLog`,
                    title: nls.localize2('importLog', "Import Log..."),
                    f1: true,
                    category: actionCommonCategories_js_1.Categories.Developer,
                    menu: [{
                            id: actions_js_1.MenuId.ViewTitle,
                            when: contextkey_js_1.ContextKeyExpr.equals('view', output_js_1.OUTPUT_VIEW_ID),
                            group: '2_add',
                            order: 2,
                        }],
                });
            }
            async run(accessor) {
                const outputService = accessor.get(output_js_1.IOutputService);
                const fileDialogService = accessor.get(dialogs_js_1.IFileDialogService);
                const result = await fileDialogService.showOpenDialog({
                    title: nls.localize('importLogFile', "Import Log File"),
                    canSelectFiles: true,
                    canSelectFolders: false,
                    canSelectMany: true,
                    filters: [{
                            name: nls.localize('logFiles', "Log Files"),
                            extensions: ['log']
                        }]
                });
                if (result?.length) {
                    const channelName = (0, resources_js_1.basename)(result[0]);
                    const channelId = `${IMPORTED_LOG_ID_PREFIX}${Date.now()}`;
                    // Register and show the channel
                    platform_js_1.Registry.as(output_js_1.Extensions.OutputChannels).registerChannel({
                        id: channelId,
                        label: channelName,
                        log: true,
                        user: true,
                        source: result.length === 1
                            ? { resource: result[0] }
                            : result.map(resource => ({ resource, name: (0, resources_js_1.basename)(resource).split('.')[0] }))
                    });
                    outputService.showChannel(channelId);
                }
            }
        }));
    }
}
platform_js_1.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(OutputContribution, lifecycle_js_1.LifecyclePhase.Restored);
platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration).registerConfiguration({
    id: 'output',
    order: 30,
    title: nls.localize('output', "Output"),
    type: 'object',
    properties: {
        'output.smartScroll.enabled': {
            type: 'boolean',
            description: nls.localize('output.smartScroll.enabled', "Enable/disable the ability of smart scrolling in the output view. Smart scrolling allows you to lock scrolling automatically when you click in the output view and unlocks when you click in the last line."),
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.WINDOW,
            tags: ['output']
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerKeybindingRule({
    id: 'cursorWordAccessibilityLeft',
    when: contextkey_js_1.ContextKeyExpr.and(editorContextKeys_js_1.EditorContextKeys.textInputFocus, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED, contextkeys_js_1.IsWindowsContext, contextkey_js_1.ContextKeyExpr.equals(contextkeys_js_2.FocusedViewContext.key, output_js_1.OUTPUT_VIEW_ID)),
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.LeftArrow,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerKeybindingRule({
    id: 'cursorWordAccessibilityLeftSelect',
    when: contextkey_js_1.ContextKeyExpr.and(editorContextKeys_js_1.EditorContextKeys.textInputFocus, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED, contextkeys_js_1.IsWindowsContext, contextkey_js_1.ContextKeyExpr.equals(contextkeys_js_2.FocusedViewContext.key, output_js_1.OUTPUT_VIEW_ID)),
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.LeftArrow,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerKeybindingRule({
    id: 'cursorWordAccessibilityRight',
    when: contextkey_js_1.ContextKeyExpr.and(editorContextKeys_js_1.EditorContextKeys.textInputFocus, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED, contextkeys_js_1.IsWindowsContext, contextkey_js_1.ContextKeyExpr.equals(contextkeys_js_2.FocusedViewContext.key, output_js_1.OUTPUT_VIEW_ID)),
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.RightArrow,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerKeybindingRule({
    id: 'cursorWordAccessibilityRightSelect',
    when: contextkey_js_1.ContextKeyExpr.and(editorContextKeys_js_1.EditorContextKeys.textInputFocus, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED, contextkeys_js_1.IsWindowsContext, contextkey_js_1.ContextKeyExpr.equals(contextkeys_js_2.FocusedViewContext.key, output_js_1.OUTPUT_VIEW_ID)),
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.RightArrow,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
});
