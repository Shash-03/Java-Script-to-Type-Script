"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerNewChatActions = registerNewChatActions;
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const nls_js_1 = require("../../../../../nls.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const dialogs_js_1 = require("../../../../../platform/dialogs/common/dialogs.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const contextkeys_js_1 = require("../../../../common/contextkeys.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const chatService_js_1 = require("../../common/chatService/chatService.js");
const constants_js_1 = require("../../common/constants.js");
const chat_js_1 = require("../chat.js");
const chatEditingActions_js_1 = require("../chatEditing/chatEditingActions.js");
const chatEditorInput_js_1 = require("../widgetHosts/editor/chatEditorInput.js");
const chatActions_js_1 = require("./chatActions.js");
const chatClear_js_1 = require("./chatClear.js");
function registerNewChatActions() {
    // Add "New Chat" submenu to Chat view menu
    actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ViewTitle, {
        submenu: actions_js_1.MenuId.ChatNewMenu,
        title: (0, nls_js_1.localize2)('chat.newEdits.label', "New Chat"),
        icon: codicons_js_1.Codicon.plus,
        when: contextkey_js_1.ContextKeyExpr.equals('view', chat_js_1.ChatViewId),
        group: 'navigation',
        order: -1,
        isSplitButton: true
    });
    (0, actions_js_1.registerAction2)(class NewChatEditorAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: 'workbench.action.chatEditor.newChat',
                title: (0, nls_js_1.localize2)('chat.newChat.label', "New Chat"),
                icon: codicons_js_1.Codicon.plus,
                f1: false,
                precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
            });
        }
        async run(accessor, ...args) {
            await (0, chatClear_js_1.clearChatEditor)(accessor);
        }
    });
    (0, actions_js_1.registerAction2)(class NewChatAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: chatActions_js_1.ACTION_ID_NEW_CHAT,
                title: (0, nls_js_1.localize2)('chat.newEdits.label', "New Chat"),
                category: chatActions_js_1.CHAT_CATEGORY,
                icon: codicons_js_1.Codicon.plus,
                precondition: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, chatContextKeys_js_1.ChatContextKeys.location.isEqualTo(constants_js_1.ChatAgentLocation.Chat)),
                f1: true,
                menu: [
                    {
                        id: actions_js_1.MenuId.ChatContext,
                        group: 'z_clear'
                    },
                    {
                        id: actions_js_1.MenuId.ChatNewMenu,
                        group: '1_open',
                        order: 1,
                    },
                    {
                        id: actions_js_1.MenuId.CompactWindowEditorTitle,
                        group: 'navigation',
                        when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ActiveEditorContext.isEqualTo(chatEditorInput_js_1.ChatEditorInput.EditorID), chatContextKeys_js_1.ChatContextKeys.lockedToCodingAgent.negate()),
                        order: 1
                    }
                ],
                keybinding: {
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyN,
                    secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyL],
                    mac: {
                        primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyN,
                        secondary: [keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyL]
                    },
                    when: chatContextKeys_js_1.ChatContextKeys.inChatSession
                }
            });
        }
        async run(accessor, ...args) {
            const executeCommandContext = args[0];
            // Context from toolbar or lastFocusedWidget
            const context = (0, chatEditingActions_js_1.getEditingSessionContext)(accessor, args);
            const { editingSession, chatWidget: widget } = context ?? {};
            if (!widget) {
                return;
            }
            const dialogService = accessor.get(dialogs_js_1.IDialogService);
            const model = widget.viewModel?.model;
            if (model && !(await (0, chatActions_js_1.handleCurrentEditingSession)(model, undefined, dialogService))) {
                return;
            }
            await editingSession?.stop();
            await widget.clear();
            widget.attachmentModel.clear(true);
            widget.input.relatedFiles?.clear();
            widget.focusInput();
            if (!executeCommandContext) {
                return;
            }
            if (typeof executeCommandContext.agentMode === 'boolean') {
                widget.input.setChatMode(executeCommandContext.agentMode ? constants_js_1.ChatModeKind.Agent : constants_js_1.ChatModeKind.Edit);
            }
            if (executeCommandContext.inputValue) {
                if (executeCommandContext.isPartialQuery) {
                    widget.setInput(executeCommandContext.inputValue);
                }
                else {
                    widget.acceptInput(executeCommandContext.inputValue);
                }
            }
        }
    });
    commands_js_1.CommandsRegistry.registerCommandAlias(chatActions_js_1.ACTION_ID_NEW_EDIT_SESSION, chatActions_js_1.ACTION_ID_NEW_CHAT);
    actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ChatViewSessionTitleNavigationToolbar, {
        command: {
            id: chatActions_js_1.ACTION_ID_NEW_CHAT,
            title: (0, nls_js_1.localize2)('chat.goBack', "Go Back"),
            icon: codicons_js_1.Codicon.arrowLeft,
        },
        group: 'navigation',
        order: 1
    });
    (0, actions_js_1.registerAction2)(class UndoChatEditInteractionAction extends chatEditingActions_js_1.EditingSessionAction {
        constructor() {
            super({
                id: 'workbench.action.chat.undoEdit',
                title: (0, nls_js_1.localize2)('chat.undoEdit.label', "Undo Last Edit"),
                category: chatActions_js_1.CHAT_CATEGORY,
                icon: codicons_js_1.Codicon.discard,
                precondition: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.chatEditingCanUndo, chatContextKeys_js_1.ChatContextKeys.enabled),
                f1: true,
                menu: [{
                        id: actions_js_1.MenuId.ViewTitle,
                        when: contextkey_js_1.ContextKeyExpr.equals('view', chat_js_1.ChatViewId),
                        group: 'navigation',
                        order: -3,
                        isHiddenByDefault: true
                    }]
            });
        }
        async runEditingSessionAction(accessor, editingSession) {
            await editingSession.undoInteraction();
        }
    });
    (0, actions_js_1.registerAction2)(class RedoChatEditInteractionAction extends chatEditingActions_js_1.EditingSessionAction {
        constructor() {
            super({
                id: 'workbench.action.chat.redoEdit',
                title: (0, nls_js_1.localize2)('chat.redoEdit.label', "Redo Last Edit"),
                category: chatActions_js_1.CHAT_CATEGORY,
                icon: codicons_js_1.Codicon.redo,
                precondition: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.chatEditingCanRedo, chatContextKeys_js_1.ChatContextKeys.enabled),
                f1: true,
                menu: [
                    {
                        id: actions_js_1.MenuId.ViewTitle,
                        when: contextkey_js_1.ContextKeyExpr.equals('view', chat_js_1.ChatViewId),
                        group: 'navigation',
                        order: -2,
                        isHiddenByDefault: true
                    }
                ]
            });
        }
        async runEditingSessionAction(accessor, editingSession) {
            const chatService = accessor.get(chatService_js_1.IChatService);
            await editingSession.redoInteraction();
            chatService.getSession(editingSession.chatSessionResource)?.setCheckpoint(undefined);
        }
    });
    (0, actions_js_1.registerAction2)(class RedoChatCheckpoints extends chatEditingActions_js_1.EditingSessionAction {
        constructor() {
            super({
                id: 'workbench.action.chat.redoEdit2',
                title: (0, nls_js_1.localize2)('chat.redoEdit.label2', "Redo"),
                tooltip: (0, nls_js_1.localize2)('chat.redoEdit.tooltip', "Reapply discarded workspace changes and chat"),
                category: chatActions_js_1.CHAT_CATEGORY,
                precondition: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.chatEditingCanRedo, chatContextKeys_js_1.ChatContextKeys.enabled),
                f1: true,
                menu: [{
                        id: actions_js_1.MenuId.ChatMessageRestoreCheckpoint,
                        when: chatContextKeys_js_1.ChatContextKeys.lockedToCodingAgent.negate(),
                        group: 'navigation',
                        order: -1
                    }]
            });
        }
        async runEditingSessionAction(accessor, editingSession) {
            const widget = accessor.get(chat_js_1.IChatWidgetService);
            while (editingSession.canRedo.get()) {
                await editingSession.redoInteraction();
            }
            const currentWidget = widget.getWidgetBySessionResource(editingSession.chatSessionResource);
            const requestText = currentWidget?.viewModel?.model.checkpoint?.message.text;
            // if the input has the same text that we just restored, clear it.
            if (currentWidget?.inputEditor.getValue() === requestText) {
                currentWidget?.input.setValue('', false);
            }
            currentWidget?.viewModel?.model.setCheckpoint(undefined);
            currentWidget?.focusInput();
        }
    });
}
