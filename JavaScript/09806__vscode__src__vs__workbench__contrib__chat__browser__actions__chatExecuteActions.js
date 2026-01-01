"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.CancelEdit = exports.CancelChatEditId = exports.CancelAction = exports.CancelChatActionId = exports.ChatSubmitWithCodebaseAction = exports.ChatEditingSessionSubmitAction = exports.ChangeChatModelActionId = exports.ChatSessionPrimaryPickerAction = exports.OpenModePickerAction = exports.ChatOpenModelPickerActionId = exports.ToggleAgentModeActionId = exports.ChatDelegateToEditSessionAction = exports.ChatSubmitAction = void 0;
exports.registerChatExecuteActions = registerChatExecuteActions;
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const types_js_1 = require("../../../../../base/common/types.js");
const editorContextKeys_js_1 = require("../../../../../editor/common/editorContextKeys.js");
const nls_js_1 = require("../../../../../nls.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const dialogs_js_1 = require("../../../../../platform/dialogs/common/dialogs.js");
const instantiation_js_1 = require("../../../../../platform/instantiation/common/instantiation.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const telemetry_js_1 = require("../../../../../platform/telemetry/common/telemetry.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const chatModes_js_1 = require("../../common/chatModes.js");
const chatParserTypes_js_1 = require("../../common/requestParser/chatParserTypes.js");
const chatService_js_1 = require("../../common/chatService/chatService.js");
const constants_js_1 = require("../../common/constants.js");
const languageModelToolsService_js_1 = require("../../common/tools/languageModelToolsService.js");
const chat_js_1 = require("../chat.js");
const chatEditingActions_js_1 = require("../chatEditing/chatEditingActions.js");
const chatEditingEditorContextKeys_js_1 = require("../chatEditing/chatEditingEditorContextKeys.js");
const chatActions_js_1 = require("./chatActions.js");
const chatContinueInAction_js_1 = require("./chatContinueInAction.js");
class SubmitAction extends actions_js_1.Action2 {
    async run(accessor, ...args) {
        const context = args[0];
        const telemetryService = accessor.get(telemetry_js_1.ITelemetryService);
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = context?.widget ?? widgetService.lastFocusedWidget;
        if (widget?.viewModel?.editing) {
            const configurationService = accessor.get(configuration_js_1.IConfigurationService);
            const dialogService = accessor.get(dialogs_js_1.IDialogService);
            const chatService = accessor.get(chatService_js_1.IChatService);
            const chatModel = chatService.getSession(widget.viewModel.sessionResource);
            if (!chatModel) {
                return;
            }
            const session = chatModel.editingSession;
            if (!session) {
                return;
            }
            const requestId = widget.viewModel?.editing.id;
            if (requestId) {
                const chatRequests = chatModel.getRequests();
                const itemIndex = chatRequests.findIndex(request => request.id === requestId);
                const editsToUndo = chatRequests.length - itemIndex;
                const requestsToRemove = chatRequests.slice(itemIndex);
                const requestIdsToRemove = new Set(requestsToRemove.map(request => request.id));
                const entriesModifiedInRequestsToRemove = session.entries.get().filter((entry) => requestIdsToRemove.has(entry.lastModifyingRequestId)) ?? [];
                const shouldPrompt = entriesModifiedInRequestsToRemove.length > 0 && configurationService.getValue('chat.editing.confirmEditRequestRemoval') === true;
                let message;
                if (editsToUndo === 1) {
                    if (entriesModifiedInRequestsToRemove.length === 1) {
                        message = (0, nls_js_1.localize)('chat.removeLast.confirmation.message2', "This will remove your last request and undo the edits made to {0}. Do you want to proceed?", (0, resources_js_1.basename)(entriesModifiedInRequestsToRemove[0].modifiedURI));
                    }
                    else {
                        message = (0, nls_js_1.localize)('chat.removeLast.confirmation.multipleEdits.message', "This will remove your last request and undo edits made to {0} files in your working set. Do you want to proceed?", entriesModifiedInRequestsToRemove.length);
                    }
                }
                else {
                    if (entriesModifiedInRequestsToRemove.length === 1) {
                        message = (0, nls_js_1.localize)('chat.remove.confirmation.message2', "This will remove all subsequent requests and undo edits made to {0}. Do you want to proceed?", (0, resources_js_1.basename)(entriesModifiedInRequestsToRemove[0].modifiedURI));
                    }
                    else {
                        message = (0, nls_js_1.localize)('chat.remove.confirmation.multipleEdits.message', "This will remove all subsequent requests and undo edits made to {0} files in your working set. Do you want to proceed?", entriesModifiedInRequestsToRemove.length);
                    }
                }
                const confirmation = shouldPrompt
                    ? await dialogService.confirm({
                        title: editsToUndo === 1
                            ? (0, nls_js_1.localize)('chat.removeLast.confirmation.title', "Do you want to undo your last edit?")
                            : (0, nls_js_1.localize)('chat.remove.confirmation.title', "Do you want to undo {0} edits?", editsToUndo),
                        message: message,
                        primaryButton: (0, nls_js_1.localize)('chat.remove.confirmation.primaryButton', "Yes"),
                        checkbox: { label: (0, nls_js_1.localize)('chat.remove.confirmation.checkbox', "Don't ask again"), checked: false },
                        type: 'info'
                    })
                    : { confirmed: true };
                if (!confirmation.confirmed) {
                    telemetryService.publicLog2('chat.undoEditsConfirmation', {
                        editRequestType: configurationService.getValue('chat.editRequests'),
                        outcome: 'cancelled',
                        editsUndoCount: editsToUndo
                    });
                    return;
                }
                else if (editsToUndo > 0) {
                    telemetryService.publicLog2('chat.undoEditsConfirmation', {
                        editRequestType: configurationService.getValue('chat.editRequests'),
                        outcome: 'applied',
                        editsUndoCount: editsToUndo
                    });
                }
                if (confirmation.checkboxChecked) {
                    await configurationService.updateValue('chat.editing.confirmEditRequestRemoval', false);
                }
                // Restore the snapshot to what it was before the request(s) that we deleted
                const snapshotRequestId = chatRequests[itemIndex].id;
                await session.restoreSnapshot(snapshotRequestId, undefined);
            }
        }
        else if (widget?.viewModel?.model.checkpoint) {
            widget.viewModel.model.setCheckpoint(undefined);
        }
        widget?.acceptInput(context?.inputValue);
    }
}
const whenNotInProgress = chatContextKeys_js_1.ChatContextKeys.requestInProgress.negate();
class ChatSubmitAction extends SubmitAction {
    constructor() {
        const menuCondition = chatContextKeys_js_1.ChatContextKeys.chatModeKind.isEqualTo(constants_js_1.ChatModeKind.Ask);
        const precondition = contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inputHasText, whenNotInProgress);
        super({
            id: ChatSubmitAction.ID,
            title: (0, nls_js_1.localize2)('interactive.submit.label', "Send"),
            f1: false,
            category: chatActions_js_1.CHAT_CATEGORY,
            icon: codicons_js_1.Codicon.send,
            precondition,
            toggled: {
                condition: chatContextKeys_js_1.ChatContextKeys.lockedToCodingAgent,
                icon: codicons_js_1.Codicon.send,
                tooltip: (0, nls_js_1.localize)('sendToAgent', "Send to Agent"),
            },
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inChatInput, chatContextKeys_js_1.ChatContextKeys.withinEditSessionDiff.negate()),
                primary: keyCodes_js_1.KeyCode.Enter,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            },
            menu: [
                {
                    id: actions_js_1.MenuId.ChatExecute,
                    order: 4,
                    when: contextkey_js_1.ContextKeyExpr.and(whenNotInProgress, menuCondition, chatContextKeys_js_1.ChatContextKeys.withinEditSessionDiff.negate()),
                    group: 'navigation',
                    alt: {
                        id: 'workbench.action.chat.sendToNewChat',
                        title: (0, nls_js_1.localize2)('chat.newChat.label', "Send to New Chat"),
                        icon: codicons_js_1.Codicon.plus
                    }
                }, {
                    id: actions_js_1.MenuId.ChatEditorInlineExecute,
                    group: 'navigation',
                    order: 4,
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(chatEditingEditorContextKeys_js_1.ctxHasEditorModification.negate(), chatContextKeys_js_1.ChatContextKeys.inputHasText), whenNotInProgress, chatContextKeys_js_1.ChatContextKeys.requestInProgress.negate(), menuCondition),
                }
            ]
        });
    }
}
exports.ChatSubmitAction = ChatSubmitAction;
ChatSubmitAction.ID = 'workbench.action.chat.submit';
class ChatDelegateToEditSessionAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: ChatDelegateToEditSessionAction.ID,
            title: (0, nls_js_1.localize2)('interactive.submit.panel.label', "Send to Edit Session"),
            f1: false,
            category: chatActions_js_1.CHAT_CATEGORY,
            icon: codicons_js_1.Codicon.commentDiscussion,
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inChatInput, chatContextKeys_js_1.ChatContextKeys.withinEditSessionDiff),
                primary: keyCodes_js_1.KeyCode.Enter,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            },
            menu: [
                {
                    id: actions_js_1.MenuId.ChatExecute,
                    order: 4,
                    when: contextkey_js_1.ContextKeyExpr.and(whenNotInProgress, chatContextKeys_js_1.ChatContextKeys.withinEditSessionDiff),
                    group: 'navigation',
                }
            ]
        });
    }
    async run(accessor, ...args) {
        const context = args[0];
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const inlineWidget = context?.widget ?? widgetService.lastFocusedWidget;
        const locationData = inlineWidget?.locationData;
        if (inlineWidget && locationData?.type === constants_js_1.ChatAgentLocation.EditorInline && locationData.delegateSessionResource) {
            const sessionWidget = widgetService.getWidgetBySessionResource(locationData.delegateSessionResource);
            if (sessionWidget) {
                await widgetService.reveal(sessionWidget);
                sessionWidget.attachmentModel.addContext({
                    id: 'vscode.delegate.inline',
                    kind: 'file',
                    modelDescription: `User's chat context`,
                    name: 'delegate-inline',
                    value: { range: locationData.wholeRange, uri: locationData.document },
                });
                sessionWidget.acceptInput(inlineWidget.getInput(), {
                    noCommandDetection: true,
                    enableImplicitContext: false,
                });
                inlineWidget.setInput('');
                locationData.close();
            }
        }
    }
}
exports.ChatDelegateToEditSessionAction = ChatDelegateToEditSessionAction;
ChatDelegateToEditSessionAction.ID = 'workbench.action.chat.delegateToEditSession';
exports.ToggleAgentModeActionId = 'workbench.action.chat.toggleAgentMode';
class ToggleChatModeAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: ToggleChatModeAction.ID,
            title: (0, nls_js_1.localize2)('interactive.toggleAgent.label', "Switch to Next Agent"),
            f1: true,
            category: chatActions_js_1.CHAT_CATEGORY,
            precondition: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, chatContextKeys_js_1.ChatContextKeys.requestInProgress.negate())
        });
    }
    async run(accessor, ...args) {
        const commandService = accessor.get(commands_js_1.ICommandService);
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        const instaService = accessor.get(instantiation_js_1.IInstantiationService);
        const modeService = accessor.get(chatModes_js_1.IChatModeService);
        const telemetryService = accessor.get(telemetry_js_1.ITelemetryService);
        const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
        const arg = args.at(0);
        let widget;
        if (arg?.sessionResource) {
            widget = chatWidgetService.getWidgetBySessionResource(arg.sessionResource);
        }
        else {
            widget = (0, chatEditingActions_js_1.getEditingSessionContext)(accessor, args)?.chatWidget;
        }
        if (!widget) {
            return;
        }
        const chatSession = widget.viewModel?.model;
        const requestCount = chatSession?.getRequests().length ?? 0;
        const switchToMode = (arg && modeService.findModeById(arg.modeId)) ?? this.getNextMode(widget, requestCount, configurationService, modeService);
        const currentMode = widget.input.currentModeObs.get();
        if (switchToMode.id === currentMode.id) {
            return;
        }
        const chatModeCheck = await instaService.invokeFunction(chatActions_js_1.handleModeSwitch, widget.input.currentModeKind, switchToMode.kind, requestCount, widget.viewModel?.model);
        if (!chatModeCheck) {
            return;
        }
        // Send telemetry for mode change
        const storage = switchToMode.source?.storage ?? 'builtin';
        const extensionId = switchToMode.source?.storage === 'extension' ? switchToMode.source.extensionId.value : undefined;
        const toolsCount = switchToMode.customTools?.get()?.length ?? 0;
        const handoffsCount = switchToMode.handOffs?.get()?.length ?? 0;
        telemetryService.publicLog2('chat.modeChange', {
            fromMode: currentMode.name.get(),
            mode: switchToMode.name.get(),
            requestCount: requestCount,
            storage,
            extensionId,
            toolsCount,
            handoffsCount
        });
        widget.input.setChatMode(switchToMode.id);
        if (chatModeCheck.needToClearSession) {
            await commandService.executeCommand(chatActions_js_1.ACTION_ID_NEW_CHAT);
        }
    }
    getNextMode(chatWidget, requestCount, configurationService, modeService) {
        const modes = modeService.getModes();
        const flat = [
            ...modes.builtin.filter(mode => {
                return mode.kind !== constants_js_1.ChatModeKind.Edit || configurationService.getValue(constants_js_1.ChatConfiguration.Edits2Enabled) || requestCount === 0;
            }),
            ...(modes.custom ?? []),
        ];
        const curModeIndex = flat.findIndex(mode => mode.id === chatWidget.input.currentModeObs.get().id);
        const newMode = flat[(curModeIndex + 1) % flat.length];
        return newMode;
    }
}
ToggleChatModeAction.ID = exports.ToggleAgentModeActionId;
class SwitchToNextModelAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: SwitchToNextModelAction.ID,
            title: (0, nls_js_1.localize2)('interactive.switchToNextModel.label', "Switch to Next Model"),
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: true,
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
        });
    }
    run(accessor, ...args) {
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = widgetService.lastFocusedWidget;
        widget?.input.switchToNextModel();
    }
}
SwitchToNextModelAction.ID = 'workbench.action.chat.switchToNextModel';
exports.ChatOpenModelPickerActionId = 'workbench.action.chat.openModelPicker';
class OpenModelPickerAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: OpenModelPickerAction.ID,
            title: (0, nls_js_1.localize2)('interactive.openModelPicker.label', "Open Model Picker"),
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: false,
            keybinding: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.Period,
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                when: chatContextKeys_js_1.ChatContextKeys.inChatInput
            },
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
            menu: {
                id: actions_js_1.MenuId.ChatInput,
                order: 3,
                group: 'navigation',
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.lockedToCodingAgent.negate(), contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.equals(chatContextKeys_js_1.ChatContextKeys.location.key, constants_js_1.ChatAgentLocation.Chat), contextkey_js_1.ContextKeyExpr.equals(chatContextKeys_js_1.ChatContextKeys.location.key, constants_js_1.ChatAgentLocation.EditorInline), contextkey_js_1.ContextKeyExpr.equals(chatContextKeys_js_1.ChatContextKeys.location.key, constants_js_1.ChatAgentLocation.Notebook), contextkey_js_1.ContextKeyExpr.equals(chatContextKeys_js_1.ChatContextKeys.location.key, constants_js_1.ChatAgentLocation.Terminal)))
            }
        });
    }
    async run(accessor, ...args) {
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = widgetService.lastFocusedWidget;
        if (widget) {
            await widgetService.reveal(widget);
            widget.input.openModelPicker();
        }
    }
}
OpenModelPickerAction.ID = exports.ChatOpenModelPickerActionId;
class OpenModePickerAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: OpenModePickerAction.ID,
            title: (0, nls_js_1.localize2)('interactive.openModePicker.label', "Open Agent Picker"),
            tooltip: (0, nls_js_1.localize)('setChatMode', "Set Agent"),
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: false,
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inChatInput, chatContextKeys_js_1.ChatContextKeys.location.isEqualTo(constants_js_1.ChatAgentLocation.Chat)),
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Period,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            },
            menu: [
                {
                    id: actions_js_1.MenuId.ChatInput,
                    order: 1,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, chatContextKeys_js_1.ChatContextKeys.location.isEqualTo(constants_js_1.ChatAgentLocation.Chat), chatContextKeys_js_1.ChatContextKeys.inQuickChat.negate(), chatContextKeys_js_1.ChatContextKeys.lockedToCodingAgent.negate()),
                    group: 'navigation',
                },
            ]
        });
    }
    async run(accessor, ...args) {
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = widgetService.lastFocusedWidget;
        if (widget) {
            widget.input.openModePicker();
        }
    }
}
exports.OpenModePickerAction = OpenModePickerAction;
OpenModePickerAction.ID = 'workbench.action.chat.openModePicker';
class ChatSessionPrimaryPickerAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: ChatSessionPrimaryPickerAction.ID,
            title: (0, nls_js_1.localize2)('interactive.openChatSessionPrimaryPicker.label', "Open Picker"),
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: false,
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
            menu: {
                id: actions_js_1.MenuId.ChatInput,
                order: 4,
                group: 'navigation',
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.lockedToCodingAgent, chatContextKeys_js_1.ChatContextKeys.chatSessionHasModels)
            }
        });
    }
    async run(accessor, ...args) {
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = widgetService.lastFocusedWidget;
        if (widget) {
            widget.input.openChatSessionPicker();
        }
    }
}
exports.ChatSessionPrimaryPickerAction = ChatSessionPrimaryPickerAction;
ChatSessionPrimaryPickerAction.ID = 'workbench.action.chat.chatSessionPrimaryPicker';
exports.ChangeChatModelActionId = 'workbench.action.chat.changeModel';
class ChangeChatModelAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: ChangeChatModelAction.ID,
            title: (0, nls_js_1.localize2)('interactive.changeModel.label', "Change Model"),
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: false,
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
        });
    }
    run(accessor, ...args) {
        const modelInfo = args[0];
        // Type check the arg
        (0, types_js_1.assertType)(typeof modelInfo.vendor === 'string' && typeof modelInfo.id === 'string' && typeof modelInfo.family === 'string');
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widgets = widgetService.getAllWidgets();
        for (const widget of widgets) {
            widget.input.switchModel(modelInfo);
        }
    }
}
ChangeChatModelAction.ID = exports.ChangeChatModelActionId;
class ChatEditingSessionSubmitAction extends SubmitAction {
    constructor() {
        const menuCondition = chatContextKeys_js_1.ChatContextKeys.chatModeKind.notEqualsTo(constants_js_1.ChatModeKind.Ask);
        const precondition = contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inputHasText, whenNotInProgress);
        super({
            id: ChatEditingSessionSubmitAction.ID,
            title: (0, nls_js_1.localize2)('edits.submit.label', "Send"),
            f1: false,
            category: chatActions_js_1.CHAT_CATEGORY,
            icon: codicons_js_1.Codicon.send,
            precondition,
            menu: [
                {
                    id: actions_js_1.MenuId.ChatExecute,
                    order: 4,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.requestInProgress.negate(), menuCondition),
                    group: 'navigation',
                    alt: {
                        id: 'workbench.action.chat.sendToNewChat',
                        title: (0, nls_js_1.localize2)('chat.newChat.label', "Send to New Chat"),
                        icon: codicons_js_1.Codicon.plus
                    }
                }
            ]
        });
    }
}
exports.ChatEditingSessionSubmitAction = ChatEditingSessionSubmitAction;
ChatEditingSessionSubmitAction.ID = 'workbench.action.edits.submit';
class SubmitWithoutDispatchingAction extends actions_js_1.Action2 {
    constructor() {
        const precondition = contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inputHasText, whenNotInProgress, chatContextKeys_js_1.ChatContextKeys.chatModeKind.isEqualTo(constants_js_1.ChatModeKind.Ask));
        super({
            id: SubmitWithoutDispatchingAction.ID,
            title: (0, nls_js_1.localize2)('interactive.submitWithoutDispatch.label', "Send"),
            f1: false,
            category: chatActions_js_1.CHAT_CATEGORY,
            precondition,
            keybinding: {
                when: chatContextKeys_js_1.ChatContextKeys.inChatInput,
                primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Enter,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            }
        });
    }
    run(accessor, ...args) {
        const context = args[0];
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = context?.widget ?? widgetService.lastFocusedWidget;
        widget?.acceptInput(context?.inputValue, { noCommandDetection: true });
    }
}
SubmitWithoutDispatchingAction.ID = 'workbench.action.chat.submitWithoutDispatching';
class ChatSubmitWithCodebaseAction extends actions_js_1.Action2 {
    constructor() {
        const precondition = contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inputHasText, whenNotInProgress);
        super({
            id: ChatSubmitWithCodebaseAction.ID,
            title: (0, nls_js_1.localize2)('actions.chat.submitWithCodebase', "Send with {0}", `${chatParserTypes_js_1.chatVariableLeader}codebase`),
            precondition,
            keybinding: {
                when: chatContextKeys_js_1.ChatContextKeys.inChatInput,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Enter,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            },
        });
    }
    run(accessor, ...args) {
        const context = args[0];
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = context?.widget ?? widgetService.lastFocusedWidget;
        if (!widget) {
            return;
        }
        const languageModelToolsService = accessor.get(languageModelToolsService_js_1.ILanguageModelToolsService);
        const codebaseTool = languageModelToolsService.getToolByName('codebase');
        if (!codebaseTool) {
            return;
        }
        widget.input.attachmentModel.addContext({
            id: codebaseTool.id,
            name: codebaseTool.displayName ?? '',
            fullName: codebaseTool.displayName ?? '',
            value: undefined,
            icon: themables_js_1.ThemeIcon.isThemeIcon(codebaseTool.icon) ? codebaseTool.icon : undefined,
            kind: 'tool'
        });
        widget.acceptInput();
    }
}
exports.ChatSubmitWithCodebaseAction = ChatSubmitWithCodebaseAction;
ChatSubmitWithCodebaseAction.ID = 'workbench.action.chat.submitWithCodebase';
class SendToNewChatAction extends actions_js_1.Action2 {
    constructor() {
        const precondition = chatContextKeys_js_1.ChatContextKeys.inputHasText;
        super({
            id: 'workbench.action.chat.sendToNewChat',
            title: (0, nls_js_1.localize2)('chat.newChat.label', "Send to New Chat"),
            precondition,
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: false,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Enter,
                when: chatContextKeys_js_1.ChatContextKeys.inChatInput,
            }
        });
    }
    async run(accessor, ...args) {
        const context = args[0];
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const chatService = accessor.get(chatService_js_1.IChatService);
        const widget = context?.widget ?? widgetService.lastFocusedWidget;
        if (!widget) {
            return;
        }
        const inputBeforeClear = widget.getInput();
        // Cancel any in-progress request before clearing
        if (widget.viewModel) {
            chatService.cancelCurrentRequestForSession(widget.viewModel.sessionResource);
        }
        if (widget.viewModel?.model) {
            if (!(await (0, chatActions_js_1.handleCurrentEditingSession)(widget.viewModel.model, undefined, dialogService))) {
                return;
            }
        }
        await widget.clear();
        widget.acceptInput(inputBeforeClear, { storeToHistory: true });
    }
}
exports.CancelChatActionId = 'workbench.action.chat.cancel';
class CancelAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: CancelAction.ID,
            title: (0, nls_js_1.localize2)('interactive.cancel.label', "Cancel"),
            f1: false,
            category: chatActions_js_1.CHAT_CATEGORY,
            icon: codicons_js_1.Codicon.stopCircle,
            menu: [{
                    id: actions_js_1.MenuId.ChatExecute,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.requestInProgress, chatContextKeys_js_1.ChatContextKeys.remoteJobCreating.negate()),
                    order: 4,
                    group: 'navigation',
                }, {
                    id: actions_js_1.MenuId.ChatEditorInlineExecute,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.requestInProgress, chatContextKeys_js_1.ChatContextKeys.remoteJobCreating.negate()),
                    order: 4,
                    group: 'navigation',
                },
            ],
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Escape,
                win: { primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.Backspace },
            }
        });
    }
    run(accessor, ...args) {
        const context = args[0];
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = context?.widget ?? widgetService.lastFocusedWidget;
        if (!widget) {
            return;
        }
        const chatService = accessor.get(chatService_js_1.IChatService);
        if (widget.viewModel) {
            chatService.cancelCurrentRequestForSession(widget.viewModel.sessionResource);
        }
    }
}
exports.CancelAction = CancelAction;
CancelAction.ID = exports.CancelChatActionId;
exports.CancelChatEditId = 'workbench.edit.chat.cancel';
class CancelEdit extends actions_js_1.Action2 {
    constructor() {
        super({
            id: CancelEdit.ID,
            title: (0, nls_js_1.localize2)('interactive.cancelEdit.label', "Cancel Edit"),
            f1: false,
            category: chatActions_js_1.CHAT_CATEGORY,
            icon: codicons_js_1.Codicon.x,
            menu: [
                {
                    id: actions_js_1.MenuId.ChatMessageTitle,
                    group: 'navigation',
                    order: 1,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.isRequest, chatContextKeys_js_1.ChatContextKeys.currentlyEditing, contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.EditRequests}`, 'input'))
                }
            ],
            keybinding: {
                primary: keyCodes_js_1.KeyCode.Escape,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inChatInput, editorContextKeys_js_1.EditorContextKeys.hoverVisible.toNegated(), editorContextKeys_js_1.EditorContextKeys.hasNonEmptySelection.toNegated(), editorContextKeys_js_1.EditorContextKeys.hasMultipleSelections.toNegated(), contextkey_js_1.ContextKeyExpr.or(chatContextKeys_js_1.ChatContextKeys.currentlyEditing, chatContextKeys_js_1.ChatContextKeys.currentlyEditingInput)),
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib - 5
            }
        });
    }
    run(accessor, ...args) {
        const context = args[0];
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = context?.widget ?? widgetService.lastFocusedWidget;
        if (!widget) {
            return;
        }
        widget.finishedEditing();
    }
}
exports.CancelEdit = CancelEdit;
CancelEdit.ID = exports.CancelChatEditId;
function registerChatExecuteActions() {
    (0, actions_js_1.registerAction2)(ChatSubmitAction);
    (0, actions_js_1.registerAction2)(ChatDelegateToEditSessionAction);
    (0, actions_js_1.registerAction2)(ChatEditingSessionSubmitAction);
    (0, actions_js_1.registerAction2)(SubmitWithoutDispatchingAction);
    (0, actions_js_1.registerAction2)(CancelAction);
    (0, actions_js_1.registerAction2)(SendToNewChatAction);
    (0, actions_js_1.registerAction2)(ChatSubmitWithCodebaseAction);
    (0, actions_js_1.registerAction2)(chatContinueInAction_js_1.ContinueChatInSessionAction);
    (0, actions_js_1.registerAction2)(ToggleChatModeAction);
    (0, actions_js_1.registerAction2)(SwitchToNextModelAction);
    (0, actions_js_1.registerAction2)(OpenModelPickerAction);
    (0, actions_js_1.registerAction2)(OpenModePickerAction);
    (0, actions_js_1.registerAction2)(ChatSessionPrimaryPickerAction);
    (0, actions_js_1.registerAction2)(ChangeChatModelAction);
    (0, actions_js_1.registerAction2)(CancelEdit);
}
