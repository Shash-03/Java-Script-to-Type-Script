"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const nls_js_1 = require("../../../../../nls.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const extensions_js_1 = require("../../../../../platform/instantiation/common/extensions.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const agentSessions_js_1 = require("./agentSessions.js");
const agentSessionsService_js_1 = require("./agentSessionsService.js");
const localAgentSessionsProvider_js_1 = require("./localAgentSessionsProvider.js");
const contributions_js_1 = require("../../../../common/contributions.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const agentSessionsActions_js_1 = require("./agentSessionsActions.js");
//#region Actions and Menus
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.FocusAgentSessionsAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.PickAgentSessionAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.ArchiveAllAgentSessionsAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.ArchiveAgentSessionSectionAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.ArchiveAgentSessionAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.UnarchiveAgentSessionAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.RenameAgentSessionAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.DeleteAgentSessionAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.DeleteAllLocalSessionsAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.MarkAgentSessionUnreadAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.MarkAgentSessionReadAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.OpenAgentSessionInNewWindowAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.OpenAgentSessionInEditorGroupAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.OpenAgentSessionInNewEditorGroupAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.RefreshAgentSessionsViewerAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.FindAgentSessionInViewerAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.ShowAgentSessionsSidebar);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.HideAgentSessionsSidebar);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.ToggleAgentSessionsSidebar);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.ToggleChatViewSessionsAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.SetAgentSessionsOrientationStackedAction);
(0, actions_js_1.registerAction2)(agentSessionsActions_js_1.SetAgentSessionsOrientationSideBySideAction);
// --- Agent Sessions Toolbar
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.AgentSessionsToolbar, {
    submenu: actions_js_1.MenuId.AgentSessionsViewerFilterSubMenu,
    title: (0, nls_js_1.localize2)('filterAgentSessions', "Filter Agent Sessions"),
    group: 'navigation',
    order: 3,
    icon: codicons_js_1.Codicon.filter,
    when: chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerLimited.negate()
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.AgentSessionsToolbar, {
    command: {
        id: agentSessionsActions_js_1.ShowAgentSessionsSidebar.ID,
        title: agentSessionsActions_js_1.ShowAgentSessionsSidebar.TITLE,
        icon: codicons_js_1.Codicon.layoutSidebarRightOff,
    },
    group: 'navigation',
    order: 5,
    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerOrientation.isEqualTo(agentSessions_js_1.AgentSessionsViewerOrientation.Stacked), chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerPosition.isEqualTo(agentSessions_js_1.AgentSessionsViewerPosition.Right))
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.AgentSessionsToolbar, {
    command: {
        id: agentSessionsActions_js_1.ShowAgentSessionsSidebar.ID,
        title: agentSessionsActions_js_1.ShowAgentSessionsSidebar.TITLE,
        icon: codicons_js_1.Codicon.layoutSidebarLeftOff,
    },
    group: 'navigation',
    order: 5,
    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerOrientation.isEqualTo(agentSessions_js_1.AgentSessionsViewerOrientation.Stacked), chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerPosition.isEqualTo(agentSessions_js_1.AgentSessionsViewerPosition.Left))
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.AgentSessionsToolbar, {
    command: {
        id: agentSessionsActions_js_1.HideAgentSessionsSidebar.ID,
        title: agentSessionsActions_js_1.HideAgentSessionsSidebar.TITLE,
        icon: codicons_js_1.Codicon.layoutSidebarRight,
    },
    group: 'navigation',
    order: 5,
    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerOrientation.isEqualTo(agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide), chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerPosition.isEqualTo(agentSessions_js_1.AgentSessionsViewerPosition.Right))
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.AgentSessionsToolbar, {
    command: {
        id: agentSessionsActions_js_1.HideAgentSessionsSidebar.ID,
        title: agentSessionsActions_js_1.HideAgentSessionsSidebar.TITLE,
        icon: codicons_js_1.Codicon.layoutSidebarLeft,
    },
    group: 'navigation',
    order: 5,
    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerOrientation.isEqualTo(agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide), chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerPosition.isEqualTo(agentSessions_js_1.AgentSessionsViewerPosition.Left))
});
// --- Sessions Title Toolbar
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ChatViewSessionTitleToolbar, {
    command: {
        id: agentSessionsActions_js_1.ShowAgentSessionsSidebar.ID,
        title: agentSessionsActions_js_1.ShowAgentSessionsSidebar.TITLE,
        icon: codicons_js_1.Codicon.layoutSidebarLeftOff,
    },
    group: 'navigation',
    order: 1,
    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerVisible.negate(), chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerOrientation.isEqualTo(agentSessions_js_1.AgentSessionsViewerOrientation.Stacked)), chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerPosition.isEqualTo(agentSessions_js_1.AgentSessionsViewerPosition.Left))
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ChatViewSessionTitleToolbar, {
    command: {
        id: agentSessionsActions_js_1.ShowAgentSessionsSidebar.ID,
        title: agentSessionsActions_js_1.ShowAgentSessionsSidebar.TITLE,
        icon: codicons_js_1.Codicon.layoutSidebarRightOff,
    },
    group: 'navigation',
    order: 1,
    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerVisible.negate(), chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerOrientation.isEqualTo(agentSessions_js_1.AgentSessionsViewerOrientation.Stacked)), chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerPosition.isEqualTo(agentSessions_js_1.AgentSessionsViewerPosition.Right))
});
//#endregion
//#region Workbench Contributions
(0, contributions_js_1.registerWorkbenchContribution2)(localAgentSessionsProvider_js_1.LocalAgentsSessionsProvider.ID, localAgentSessionsProvider_js_1.LocalAgentsSessionsProvider, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, extensions_js_1.registerSingleton)(agentSessionsService_js_1.IAgentSessionsService, agentSessionsService_js_1.AgentSessionsService, extensions_js_1.InstantiationType.Delayed);
//#endregion
