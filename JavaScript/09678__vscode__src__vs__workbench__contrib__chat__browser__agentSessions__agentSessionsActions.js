"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.FocusAgentSessionsAction = exports.ToggleAgentSessionsSidebar = exports.HideAgentSessionsSidebar = exports.ShowAgentSessionsSidebar = exports.FindAgentSessionInViewerAction = exports.RefreshAgentSessionsViewerAction = exports.OpenAgentSessionInNewWindowAction = exports.OpenAgentSessionInNewEditorGroupAction = exports.OpenAgentSessionInEditorGroupAction = exports.DeleteAllLocalSessionsAction = exports.DeleteAgentSessionAction = exports.RenameAgentSessionAction = exports.UnarchiveAgentSessionAction = exports.ArchiveAgentSessionAction = exports.MarkAgentSessionReadAction = exports.MarkAgentSessionUnreadAction = exports.ArchiveAgentSessionSectionAction = exports.ArchiveAllAgentSessionsAction = exports.PickAgentSessionAction = exports.SetAgentSessionsOrientationSideBySideAction = exports.SetAgentSessionsOrientationStackedAction = exports.ToggleChatViewSessionsAction = void 0;
const nls_js_1 = require("../../../../../nls.js");
const agentSessionsModel_js_1 = require("./agentSessionsModel.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const agentSessions_js_1 = require("./agentSessions.js");
const chatService_js_1 = require("../../common/chatService/chatService.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const chat_js_1 = require("../chat.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
const views_js_1 = require("../../../../common/views.js");
const viewsService_js_1 = require("../../../../services/views/browser/viewsService.js");
const layoutService_js_1 = require("../../../../services/layout/browser/layoutService.js");
const agentSessionsService_js_1 = require("./agentSessionsService.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const chatEditorInput_js_1 = require("../widgetHosts/editor/chatEditorInput.js");
const dialogs_js_1 = require("../../../../../platform/dialogs/common/dialogs.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const constants_js_1 = require("../../common/constants.js");
const chatActions_js_1 = require("../actions/chatActions.js");
const viewsService_js_2 = require("../../../../services/views/common/viewsService.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const instantiation_js_1 = require("../../../../../platform/instantiation/common/instantiation.js");
const agentSessionsPicker_js_1 = require("./agentSessionsPicker.js");
const contextkeys_js_1 = require("../../../../common/contextkeys.js");
const quickInput_js_1 = require("../../../../../platform/quickinput/common/quickInput.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
//#region Chat View
class ToggleChatViewSessionsAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.toggleChatViewSessions',
            title: (0, nls_js_1.localize2)('chat.toggleChatViewSessions.label', "Show Sessions"),
            toggled: contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.ChatViewSessionsEnabled}`, true),
            menu: {
                id: actions_js_1.MenuId.ChatWelcomeContext,
                group: '0_sessions',
                order: 1,
                when: chatContextKeys_js_1.ChatContextKeys.inChatEditor.negate()
            }
        });
    }
    async run(accessor) {
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        const chatViewSessionsEnabled = configurationService.getValue(constants_js_1.ChatConfiguration.ChatViewSessionsEnabled);
        await configurationService.updateValue(constants_js_1.ChatConfiguration.ChatViewSessionsEnabled, !chatViewSessionsEnabled);
    }
}
exports.ToggleChatViewSessionsAction = ToggleChatViewSessionsAction;
const agentSessionsOrientationSubmenu = new actions_js_1.MenuId('chatAgentSessionsOrientationSubmenu');
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ChatWelcomeContext, {
    submenu: agentSessionsOrientationSubmenu,
    title: (0, nls_js_1.localize2)('chat.sessionsOrientation', "Sessions Orientation"),
    group: '0_sessions',
    order: 2,
    when: chatContextKeys_js_1.ChatContextKeys.inChatEditor.negate()
});
class SetAgentSessionsOrientationStackedAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.setAgentSessionsOrientationStacked',
            title: (0, nls_js_1.localize2)('chat.sessionsOrientation.stacked', "Stacked"),
            toggled: contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.ChatViewSessionsOrientation}`, 'stacked'),
            precondition: contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.ChatViewSessionsEnabled}`, true),
            menu: {
                id: agentSessionsOrientationSubmenu,
                group: 'navigation',
                order: 2
            }
        });
    }
    async run(accessor) {
        const commandService = accessor.get(commands_js_1.ICommandService);
        await commandService.executeCommand(HideAgentSessionsSidebar.ID);
    }
}
exports.SetAgentSessionsOrientationStackedAction = SetAgentSessionsOrientationStackedAction;
class SetAgentSessionsOrientationSideBySideAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.setAgentSessionsOrientationSideBySide',
            title: (0, nls_js_1.localize2)('chat.sessionsOrientation.sideBySide', "Side by Side"),
            toggled: contextkey_js_1.ContextKeyExpr.notEquals(`config.${constants_js_1.ChatConfiguration.ChatViewSessionsOrientation}`, 'stacked'),
            precondition: contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.ChatViewSessionsEnabled}`, true),
            menu: {
                id: agentSessionsOrientationSubmenu,
                group: 'navigation',
                order: 3
            }
        });
    }
    async run(accessor) {
        const commandService = accessor.get(commands_js_1.ICommandService);
        await commandService.executeCommand(ShowAgentSessionsSidebar.ID);
    }
}
exports.SetAgentSessionsOrientationSideBySideAction = SetAgentSessionsOrientationSideBySideAction;
class PickAgentSessionAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: `workbench.action.chat.history`,
            title: (0, nls_js_1.localize2)('agentSessions.open', "Open Agent Session..."),
            menu: [
                {
                    id: actions_js_1.MenuId.ViewTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('view', chat_js_1.ChatViewId), contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.ChatViewSessionsEnabled}`, false)),
                    group: 'navigation',
                    order: 2
                },
                {
                    id: actions_js_1.MenuId.ViewTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('view', chat_js_1.ChatViewId), contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.ChatViewSessionsEnabled}`, true)),
                    group: '2_history',
                    order: 1
                },
                {
                    id: actions_js_1.MenuId.EditorTitle,
                    when: contextkeys_js_1.ActiveEditorContext.isEqualTo(chatEditorInput_js_1.ChatEditorInput.EditorID),
                }
            ],
            category: chatActions_js_1.CHAT_CATEGORY,
            icon: codicons_js_1.Codicon.history,
            f1: true,
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled
        });
    }
    async run(accessor) {
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        const agentSessionsPicker = instantiationService.createInstance(agentSessionsPicker_js_1.AgentSessionsPicker);
        await agentSessionsPicker.pickAgentSession();
    }
}
exports.PickAgentSessionAction = PickAgentSessionAction;
class ArchiveAllAgentSessionsAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.archiveAllAgentSessions',
            title: (0, nls_js_1.localize2)('archiveAll.label', "Archive All Workspace Agent Sessions"),
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: true,
        });
    }
    async run(accessor) {
        const agentSessionsService = accessor.get(agentSessionsService_js_1.IAgentSessionsService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const sessionsToArchive = agentSessionsService.model.sessions.filter(session => !session.isArchived());
        if (sessionsToArchive.length === 0) {
            return;
        }
        const confirmed = await dialogService.confirm({
            message: sessionsToArchive.length === 1
                ? (0, nls_js_1.localize)('archiveAllSessions.confirmSingle', "Are you sure you want to archive 1 agent session?")
                : (0, nls_js_1.localize)('archiveAllSessions.confirm', "Are you sure you want to archive {0} agent sessions?", sessionsToArchive.length),
            detail: (0, nls_js_1.localize)('archiveAllSessions.detail', "You can unarchive sessions later if needed from the Chat view."),
            primaryButton: (0, nls_js_1.localize)('archiveAllSessions.archive', "Archive")
        });
        if (!confirmed.confirmed) {
            return;
        }
        for (const session of sessionsToArchive) {
            session.setArchived(true);
        }
    }
}
exports.ArchiveAllAgentSessionsAction = ArchiveAllAgentSessionsAction;
class ArchiveAgentSessionSectionAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'agentSessionSection.archive',
            title: (0, nls_js_1.localize2)('archiveSection', "Archive All"),
            icon: codicons_js_1.Codicon.archive,
            menu: {
                id: actions_js_1.MenuId.AgentSessionSectionToolbar,
                group: 'navigation',
                order: 1,
                when: chatContextKeys_js_1.ChatContextKeys.agentSessionSection.notEqualsTo(agentSessionsModel_js_1.AgentSessionSection.Archived),
            }
        });
    }
    async run(accessor, context) {
        if (!context || !(0, agentSessionsModel_js_1.isAgentSessionSection)(context)) {
            return;
        }
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const confirmed = await dialogService.confirm({
            message: context.sessions.length === 1
                ? (0, nls_js_1.localize)('archiveSectionSessions.confirmSingle', "Are you sure you want to archive 1 agent session from '{0}'?", context.label)
                : (0, nls_js_1.localize)('archiveSectionSessions.confirm', "Are you sure you want to archive {0} agent sessions from '{1}'?", context.sessions.length, context.label),
            detail: (0, nls_js_1.localize)('archiveSectionSessions.detail', "You can unarchive sessions later if needed from the sessions view."),
            primaryButton: (0, nls_js_1.localize)('archiveSectionSessions.archive', "Archive All")
        });
        if (!confirmed.confirmed) {
            return;
        }
        for (const session of context.sessions) {
            session.setArchived(true);
        }
    }
}
exports.ArchiveAgentSessionSectionAction = ArchiveAgentSessionSectionAction;
//#endregion
//#region Session Actions
class BaseAgentSessionAction extends actions_js_1.Action2 {
    async run(accessor, context) {
        const agentSessionsService = accessor.get(agentSessionsService_js_1.IAgentSessionsService);
        const viewsService = accessor.get(viewsService_js_2.IViewsService);
        let session;
        if ((0, agentSessionsModel_js_1.isMarshalledAgentSessionContext)(context)) {
            session = agentSessionsService.getSession(context.session.resource);
        }
        else {
            session = context;
        }
        if (!session) {
            const chatView = viewsService.getActiveViewWithId(chat_js_1.ChatViewId);
            session = chatView?.getFocusedSessions().at(0);
        }
        if (session) {
            await this.runWithSession(session, accessor);
        }
    }
}
class MarkAgentSessionUnreadAction extends BaseAgentSessionAction {
    constructor() {
        super({
            id: 'agentSession.markUnread',
            title: (0, nls_js_1.localize2)('markUnread', "Mark as Unread"),
            menu: {
                id: actions_js_1.MenuId.AgentSessionsContext,
                group: '1_edit',
                order: 1,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.isReadAgentSession, chatContextKeys_js_1.ChatContextKeys.isArchivedAgentSession.negate() // no read state for archived sessions
                ),
            }
        });
    }
    runWithSession(session) {
        session.setRead(false);
    }
}
exports.MarkAgentSessionUnreadAction = MarkAgentSessionUnreadAction;
class MarkAgentSessionReadAction extends BaseAgentSessionAction {
    constructor() {
        super({
            id: 'agentSession.markRead',
            title: (0, nls_js_1.localize2)('markRead', "Mark as Read"),
            menu: {
                id: actions_js_1.MenuId.AgentSessionsContext,
                group: '1_edit',
                order: 1,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.isReadAgentSession.negate(), chatContextKeys_js_1.ChatContextKeys.isArchivedAgentSession.negate() // no read state for archived sessions
                ),
            }
        });
    }
    runWithSession(session) {
        session.setRead(true);
    }
}
exports.MarkAgentSessionReadAction = MarkAgentSessionReadAction;
class ArchiveAgentSessionAction extends BaseAgentSessionAction {
    constructor() {
        super({
            id: 'agentSession.archive',
            title: (0, nls_js_1.localize2)('archive', "Archive"),
            icon: codicons_js_1.Codicon.archive,
            keybinding: {
                primary: keyCodes_js_1.KeyCode.Delete,
                mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backspace },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerFocused, chatContextKeys_js_1.ChatContextKeys.isArchivedAgentSession.negate())
            },
            menu: [{
                    id: actions_js_1.MenuId.AgentSessionItemToolbar,
                    group: 'navigation',
                    order: 1,
                    when: chatContextKeys_js_1.ChatContextKeys.isArchivedAgentSession.negate(),
                }, {
                    id: actions_js_1.MenuId.AgentSessionsContext,
                    group: '1_edit',
                    order: 2,
                    when: chatContextKeys_js_1.ChatContextKeys.isArchivedAgentSession.negate()
                }]
        });
    }
    async runWithSession(session, accessor) {
        const chatService = accessor.get(chatService_js_1.IChatService);
        const chatModel = chatService.getSession(session.resource);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        if (chatModel && !await (0, chatEditorInput_js_1.showClearEditingSessionConfirmation)(chatModel, dialogService, {
            isArchiveAction: true,
            titleOverride: (0, nls_js_1.localize)('archiveSession', "Archive chat with pending edits?"),
            messageOverride: (0, nls_js_1.localize)('archiveSessionDescription', "You have pending changes in this chat session.")
        })) {
            return;
        }
        session.setArchived(true);
    }
}
exports.ArchiveAgentSessionAction = ArchiveAgentSessionAction;
class UnarchiveAgentSessionAction extends BaseAgentSessionAction {
    constructor() {
        super({
            id: 'agentSession.unarchive',
            title: (0, nls_js_1.localize2)('unarchive', "Unarchive"),
            icon: codicons_js_1.Codicon.unarchive,
            keybinding: {
                primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Delete,
                mac: {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Backspace,
                },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerFocused, chatContextKeys_js_1.ChatContextKeys.isArchivedAgentSession)
            },
            menu: [{
                    id: actions_js_1.MenuId.AgentSessionItemToolbar,
                    group: 'navigation',
                    order: 1,
                    when: chatContextKeys_js_1.ChatContextKeys.isArchivedAgentSession,
                }, {
                    id: actions_js_1.MenuId.AgentSessionsContext,
                    group: '1_edit',
                    order: 2,
                    when: chatContextKeys_js_1.ChatContextKeys.isArchivedAgentSession,
                }]
        });
    }
    runWithSession(session) {
        session.setArchived(false);
    }
}
exports.UnarchiveAgentSessionAction = UnarchiveAgentSessionAction;
class RenameAgentSessionAction extends BaseAgentSessionAction {
    constructor() {
        super({
            id: agentSessions_js_1.AGENT_SESSION_RENAME_ACTION_ID,
            title: (0, nls_js_1.localize2)('rename', "Rename..."),
            keybinding: {
                primary: keyCodes_js_1.KeyCode.F2,
                mac: {
                    primary: keyCodes_js_1.KeyCode.Enter
                },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerFocused, chatContextKeys_js_1.ChatContextKeys.agentSessionType.isEqualTo(agentSessions_js_1.AgentSessionProviders.Local)),
            },
            menu: {
                id: actions_js_1.MenuId.AgentSessionsContext,
                group: '1_edit',
                order: 3,
                when: chatContextKeys_js_1.ChatContextKeys.agentSessionType.isEqualTo(agentSessions_js_1.AgentSessionProviders.Local)
            }
        });
    }
    async runWithSession(session, accessor) {
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const chatService = accessor.get(chatService_js_1.IChatService);
        const title = await quickInputService.input({ prompt: (0, nls_js_1.localize)('newChatTitle', "New agent session title"), value: session.label });
        if (title) {
            chatService.setChatSessionTitle(session.resource, title);
        }
    }
}
exports.RenameAgentSessionAction = RenameAgentSessionAction;
class DeleteAgentSessionAction extends BaseAgentSessionAction {
    constructor() {
        super({
            id: agentSessions_js_1.AGENT_SESSION_DELETE_ACTION_ID,
            title: (0, nls_js_1.localize2)('delete', "Delete..."),
            menu: {
                id: actions_js_1.MenuId.AgentSessionsContext,
                group: '1_edit',
                order: 4,
                when: chatContextKeys_js_1.ChatContextKeys.agentSessionType.isEqualTo(agentSessions_js_1.AgentSessionProviders.Local)
            }
        });
    }
    async runWithSession(session, accessor) {
        const chatService = accessor.get(chatService_js_1.IChatService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const confirmed = await dialogService.confirm({
            message: (0, nls_js_1.localize)('deleteSession.confirm', "Are you sure you want to delete this chat session?"),
            detail: (0, nls_js_1.localize)('deleteSession.detail', "This action cannot be undone."),
            primaryButton: (0, nls_js_1.localize)('deleteSession.delete', "Delete")
        });
        if (!confirmed.confirmed) {
            return;
        }
        // Clear chat widget
        await widgetService.getWidgetBySessionResource(session.resource)?.clear();
        // Remove from storage
        await chatService.removeHistoryEntry(session.resource);
    }
}
exports.DeleteAgentSessionAction = DeleteAgentSessionAction;
class DeleteAllLocalSessionsAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.clearHistory',
            title: (0, nls_js_1.localize2)('agentSessions.deleteAll', "Delete All Local Workspace Chat Sessions"),
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: true,
        });
    }
    async run(accessor, ...args) {
        const chatService = accessor.get(chatService_js_1.IChatService);
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const agentSessionsService = accessor.get(agentSessionsService_js_1.IAgentSessionsService);
        const localSessionsCount = agentSessionsService.model.sessions.filter(session => (0, agentSessionsModel_js_1.isLocalAgentSessionItem)(session)).length;
        if (localSessionsCount === 0) {
            return;
        }
        const confirmed = await dialogService.confirm({
            message: localSessionsCount === 1
                ? (0, nls_js_1.localize)('deleteAllChats.confirmSingle', "Are you sure you want to delete 1 local workspace chat session?")
                : (0, nls_js_1.localize)('deleteAllChats.confirm', "Are you sure you want to delete {0} local workspace chat sessions?", localSessionsCount),
            detail: (0, nls_js_1.localize)('deleteAllChats.detail', "This action cannot be undone."),
            primaryButton: (0, nls_js_1.localize)('deleteAllChats.button', "Delete All")
        });
        if (!confirmed.confirmed) {
            return;
        }
        // Clear all chat widgets
        await Promise.all(widgetService.getAllWidgets().map(widget => widget.clear()));
        // Remove from storage
        await chatService.clearAllHistoryEntries();
    }
}
exports.DeleteAllLocalSessionsAction = DeleteAllLocalSessionsAction;
class BaseOpenAgentSessionAction extends BaseAgentSessionAction {
    async runWithSession(session, accessor) {
        const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
        const uri = session.resource;
        await chatWidgetService.openSession(uri, this.getTargetGroup(), {
            ...this.getOptions(),
            pinned: true
        });
    }
}
class OpenAgentSessionInEditorGroupAction extends BaseOpenAgentSessionAction {
    constructor() {
        super({
            id: OpenAgentSessionInEditorGroupAction.id,
            title: (0, nls_js_1.localize2)('chat.openSessionInEditorGroup.label', "Open as Editor"),
            keybinding: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Enter,
                mac: {
                    primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.Enter
                },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
                when: chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerFocused,
            },
            menu: {
                id: actions_js_1.MenuId.AgentSessionsContext,
                order: 1,
                group: 'navigation'
            }
        });
    }
    getTargetGroup() {
        return editorService_js_1.ACTIVE_GROUP;
    }
    getOptions() {
        return {};
    }
}
exports.OpenAgentSessionInEditorGroupAction = OpenAgentSessionInEditorGroupAction;
OpenAgentSessionInEditorGroupAction.id = 'workbench.action.chat.openSessionInEditorGroup';
class OpenAgentSessionInNewEditorGroupAction extends BaseOpenAgentSessionAction {
    constructor() {
        super({
            id: OpenAgentSessionInNewEditorGroupAction.id,
            title: (0, nls_js_1.localize2)('chat.openSessionInNewEditorGroup.label', "Open to the Side"),
            keybinding: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.Enter,
                mac: {
                    primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.Enter
                },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
                when: chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerFocused,
            },
            menu: {
                id: actions_js_1.MenuId.AgentSessionsContext,
                order: 2,
                group: 'navigation'
            }
        });
    }
    getTargetGroup() {
        return editorService_js_1.SIDE_GROUP;
    }
    getOptions() {
        return {};
    }
}
exports.OpenAgentSessionInNewEditorGroupAction = OpenAgentSessionInNewEditorGroupAction;
OpenAgentSessionInNewEditorGroupAction.id = 'workbench.action.chat.openSessionInNewEditorGroup';
class OpenAgentSessionInNewWindowAction extends BaseOpenAgentSessionAction {
    constructor() {
        super({
            id: OpenAgentSessionInNewWindowAction.id,
            title: (0, nls_js_1.localize2)('chat.openSessionInNewWindow.label', "Open in New Window"),
            menu: {
                id: actions_js_1.MenuId.AgentSessionsContext,
                order: 3,
                group: 'navigation'
            }
        });
    }
    getTargetGroup() {
        return editorService_js_1.AUX_WINDOW_GROUP;
    }
    getOptions() {
        return {
            auxiliary: { compact: true, bounds: { width: 800, height: 640 } }
        };
    }
}
exports.OpenAgentSessionInNewWindowAction = OpenAgentSessionInNewWindowAction;
OpenAgentSessionInNewWindowAction.id = 'workbench.action.chat.openSessionInNewWindow';
//#endregion
//#region Agent Sessions Sidebar
class RefreshAgentSessionsViewerAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'agentSessionsViewer.refresh',
            title: (0, nls_js_1.localize2)('refresh', "Refresh Agent Sessions"),
            icon: codicons_js_1.Codicon.refresh,
            menu: {
                id: actions_js_1.MenuId.AgentSessionsToolbar,
                group: 'navigation',
                order: 1,
                when: chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerLimited.negate()
            },
        });
    }
    run(accessor, agentSessionsControl) {
        agentSessionsControl.refresh();
    }
}
exports.RefreshAgentSessionsViewerAction = RefreshAgentSessionsViewerAction;
class FindAgentSessionInViewerAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'agentSessionsViewer.find',
            title: (0, nls_js_1.localize2)('find', "Find Agent Session"),
            icon: codicons_js_1.Codicon.search,
            menu: {
                id: actions_js_1.MenuId.AgentSessionsToolbar,
                group: 'navigation',
                order: 2,
                when: chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerLimited.negate()
            }
        });
    }
    run(accessor, agentSessionsControl) {
        return agentSessionsControl.openFind();
    }
}
exports.FindAgentSessionInViewerAction = FindAgentSessionInViewerAction;
class UpdateChatViewWidthAction extends actions_js_1.Action2 {
    async run(accessor) {
        const layoutService = accessor.get(layoutService_js_1.IWorkbenchLayoutService);
        const viewDescriptorService = accessor.get(views_js_1.IViewDescriptorService);
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        const viewsService = accessor.get(viewsService_js_2.IViewsService);
        const chatLocation = viewDescriptorService.getViewLocationById(chat_js_1.ChatViewId);
        if (typeof chatLocation !== 'number') {
            return; // we need a view location
        }
        // Determine if we can resize the view: this is not possible
        // for when the chat view is in the panel at the top or bottom
        const panelPosition = layoutService.getPanelPosition();
        const canResizeView = chatLocation !== views_js_1.ViewContainerLocation.Panel || (panelPosition === layoutService_js_1.Position.LEFT || panelPosition === layoutService_js_1.Position.RIGHT);
        // Update configuration if needed
        const chatViewSessionsEnabled = configurationService.getValue(constants_js_1.ChatConfiguration.ChatViewSessionsEnabled);
        if (!chatViewSessionsEnabled) {
            await configurationService.updateValue(constants_js_1.ChatConfiguration.ChatViewSessionsEnabled, true);
        }
        let chatView = viewsService.getActiveViewWithId(chat_js_1.ChatViewId);
        if (!chatView) {
            chatView = await viewsService.openView(chat_js_1.ChatViewId, false);
        }
        if (!chatView) {
            return; // we need the chat view
        }
        const configuredOrientation = configurationService.getValue(constants_js_1.ChatConfiguration.ChatViewSessionsOrientation);
        let validatedConfiguredOrientation;
        if (configuredOrientation === 'stacked' || configuredOrientation === 'sideBySide') {
            validatedConfiguredOrientation = configuredOrientation;
        }
        else {
            validatedConfiguredOrientation = 'sideBySide'; // default
        }
        const newOrientation = this.getOrientation();
        if ((!canResizeView || validatedConfiguredOrientation === 'sideBySide') && newOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.Stacked) {
            chatView.updateConfiguredSessionsViewerOrientation('stacked');
        }
        else if ((!canResizeView || validatedConfiguredOrientation === 'stacked') && newOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide) {
            chatView.updateConfiguredSessionsViewerOrientation('sideBySide');
        }
        const part = (0, viewsService_js_1.getPartByLocation)(chatLocation);
        let currentSize = layoutService.getSize(part);
        const sideBySideMinWidth = 600 + 1; // account for possible theme border
        const stackedMaxWidth = sideBySideMinWidth - 1;
        if ((newOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide && currentSize.width >= sideBySideMinWidth) || // already wide enough to show side by side
            newOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.Stacked // always wide enough to show stacked
        ) {
            return; // size suffices
        }
        if (!canResizeView) {
            return; // location does not allow for resize (panel top or bottom)
        }
        if (chatLocation === views_js_1.ViewContainerLocation.AuxiliaryBar) {
            layoutService.setAuxiliaryBarMaximized(false); // Leave maximized state if applicable
            currentSize = layoutService.getSize(part);
        }
        const lastWidthForOrientation = chatView?.getLastDimensions(newOrientation)?.width;
        let newWidth;
        if (newOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide) {
            newWidth = Math.max(sideBySideMinWidth, lastWidthForOrientation || Math.round(layoutService.mainContainerDimension.width / 2));
        }
        else {
            newWidth = Math.min(stackedMaxWidth, lastWidthForOrientation || stackedMaxWidth);
        }
        layoutService.setSize(part, {
            width: newWidth,
            height: currentSize.height
        });
    }
}
class ShowAgentSessionsSidebar extends UpdateChatViewWidthAction {
    constructor() {
        super({
            id: ShowAgentSessionsSidebar.ID,
            title: ShowAgentSessionsSidebar.TITLE,
            precondition: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerOrientation.isEqualTo(agentSessions_js_1.AgentSessionsViewerOrientation.Stacked)),
            f1: true,
            category: chatActions_js_1.CHAT_CATEGORY,
        });
    }
    getOrientation() {
        return agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide;
    }
}
exports.ShowAgentSessionsSidebar = ShowAgentSessionsSidebar;
ShowAgentSessionsSidebar.ID = 'agentSessions.showAgentSessionsSidebar';
ShowAgentSessionsSidebar.TITLE = (0, nls_js_1.localize2)('showAgentSessionsSidebar', "Show Agent Sessions Sidebar");
class HideAgentSessionsSidebar extends UpdateChatViewWidthAction {
    constructor() {
        super({
            id: HideAgentSessionsSidebar.ID,
            title: HideAgentSessionsSidebar.TITLE,
            precondition: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerOrientation.isEqualTo(agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide)),
            f1: true,
            category: chatActions_js_1.CHAT_CATEGORY,
        });
    }
    getOrientation() {
        return agentSessions_js_1.AgentSessionsViewerOrientation.Stacked;
    }
}
exports.HideAgentSessionsSidebar = HideAgentSessionsSidebar;
HideAgentSessionsSidebar.ID = 'agentSessions.hideAgentSessionsSidebar';
HideAgentSessionsSidebar.TITLE = (0, nls_js_1.localize2)('hideAgentSessionsSidebar', "Hide Agent Sessions Sidebar");
class ToggleAgentSessionsSidebar extends actions_js_1.Action2 {
    constructor() {
        super({
            id: ToggleAgentSessionsSidebar.ID,
            title: ToggleAgentSessionsSidebar.TITLE,
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
            f1: true,
            category: chatActions_js_1.CHAT_CATEGORY,
        });
    }
    async run(accessor) {
        const commandService = accessor.get(commands_js_1.ICommandService);
        const viewsService = accessor.get(viewsService_js_2.IViewsService);
        const chatView = viewsService.getActiveViewWithId(chat_js_1.ChatViewId);
        const currentOrientation = chatView?.getSessionsViewerOrientation();
        if (currentOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide) {
            await commandService.executeCommand(HideAgentSessionsSidebar.ID);
        }
        else {
            await commandService.executeCommand(ShowAgentSessionsSidebar.ID);
        }
    }
}
exports.ToggleAgentSessionsSidebar = ToggleAgentSessionsSidebar;
ToggleAgentSessionsSidebar.ID = 'agentSessions.toggleAgentSessionsSidebar';
ToggleAgentSessionsSidebar.TITLE = (0, nls_js_1.localize2)('toggleAgentSessionsSidebar', "Toggle Agent Sessions Sidebar");
class FocusAgentSessionsAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: FocusAgentSessionsAction.id,
            title: (0, nls_js_1.localize2)('chat.focusAgentSessionsViewer.label', "Focus Agent Sessions"),
            precondition: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.ChatViewSessionsEnabled}`, true)),
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: true,
        });
    }
    async run(accessor) {
        const viewsService = accessor.get(viewsService_js_2.IViewsService);
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        const commandService = accessor.get(commands_js_1.ICommandService);
        const chatView = await viewsService.openView(chat_js_1.ChatViewId, true);
        const focused = chatView?.focusSessions();
        if (focused) {
            return;
        }
        const configuredSessionsViewerOrientation = configurationService.getValue(constants_js_1.ChatConfiguration.ChatViewSessionsOrientation);
        if (configuredSessionsViewerOrientation === 'stacked') {
            await commandService.executeCommand(chatActions_js_1.ACTION_ID_NEW_CHAT);
        }
        else {
            await commandService.executeCommand(ShowAgentSessionsSidebar.ID);
        }
        chatView?.focusSessions();
    }
}
exports.FocusAgentSessionsAction = FocusAgentSessionsAction;
FocusAgentSessionsAction.id = 'workbench.action.chat.focusAgentSessionsViewer';
//#endregion
