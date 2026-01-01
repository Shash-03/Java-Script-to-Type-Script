"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViewPreviousEditsAction = exports.ViewAllSessionChangesAction = exports.ChatEditingShowChangesAction = exports.ChatEditingDiscardAllAction = exports.ChatEditingAcceptAllAction = exports.EditingSessionAction = void 0;
exports.getEditingSessionContext = getEditingSessionContext;
exports.discardAllEditsWithConfirmation = discardAllEditsWithConfirmation;
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const editorBrowser_js_1 = require("../../../../../editor/browser/editorBrowser.js");
const position_js_1 = require("../../../../../editor/common/core/position.js");
const editorContextKeys_js_1 = require("../../../../../editor/common/editorContextKeys.js");
const languages_js_1 = require("../../../../../editor/common/languages.js");
const languageFeatures_js_1 = require("../../../../../editor/common/services/languageFeatures.js");
const resolverService_js_1 = require("../../../../../editor/common/services/resolverService.js");
const nls_js_1 = require("../../../../../nls.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const dialogs_js_1 = require("../../../../../platform/dialogs/common/dialogs.js");
const editor_js_1 = require("../../../../../platform/editor/common/editor.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
const agentSessionsService_js_1 = require("../agentSessions/agentSessionsService.js");
const chatActions_js_1 = require("../../common/actions/chatActions.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const chatEditingService_js_1 = require("../../common/editing/chatEditingService.js");
const chatService_js_1 = require("../../common/chatService/chatService.js");
const chatViewModel_js_1 = require("../../common/model/chatViewModel.js");
const constants_js_1 = require("../../common/constants.js");
const chatActions_js_2 = require("../actions/chatActions.js");
const chat_js_1 = require("../chat.js");
class EditingSessionAction extends actions_js_1.Action2 {
    constructor(opts) {
        super({
            category: chatActions_js_2.CHAT_CATEGORY,
            ...opts
        });
    }
    run(accessor, ...args) {
        const context = getEditingSessionContext(accessor, args);
        if (!context || !context.editingSession) {
            return;
        }
        return this.runEditingSessionAction(accessor, context.editingSession, context.chatWidget, ...args);
    }
}
exports.EditingSessionAction = EditingSessionAction;
/**
 * Resolve view title toolbar context. If none, return context from the lastFocusedWidget.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getEditingSessionContext(accessor, args) {
    const arg0 = args.at(0);
    const context = (0, chatActions_js_1.isChatViewTitleActionContext)(arg0) ? arg0 : undefined;
    const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
    const chatEditingService = accessor.get(chatEditingService_js_1.IChatEditingService);
    let chatWidget = context ? chatWidgetService.getWidgetBySessionResource(context.sessionResource) : undefined;
    if (!chatWidget) {
        chatWidget = chatWidgetService.lastFocusedWidget ?? chatWidgetService.getWidgetsByLocations(constants_js_1.ChatAgentLocation.Chat).find(w => w.supportsChangingModes);
    }
    if (!chatWidget?.viewModel) {
        return;
    }
    const editingSession = chatEditingService.getEditingSession(chatWidget.viewModel.model.sessionResource);
    return { editingSession, chatWidget };
}
class WorkingSetAction extends EditingSessionAction {
    runEditingSessionAction(accessor, editingSession, chatWidget, ...args) {
        const uris = [];
        if (uri_js_1.URI.isUri(args[0])) {
            uris.push(args[0]);
        }
        else if (chatWidget) {
            uris.push(...chatWidget.input.selectedElements);
        }
        if (!uris.length) {
            return;
        }
        return this.runWorkingSetAction(accessor, editingSession, chatWidget, ...uris);
    }
}
(0, actions_js_1.registerAction2)(class OpenFileInDiffAction extends WorkingSetAction {
    constructor() {
        super({
            id: 'chatEditing.openFileInDiff',
            title: (0, nls_js_1.localize2)('open.fileInDiff', 'Open Changes in Diff Editor'),
            icon: codicons_js_1.Codicon.diffSingle,
            menu: [{
                    id: actions_js_1.MenuId.ChatEditingWidgetModifiedFilesToolbar,
                    when: contextkey_js_1.ContextKeyExpr.equals(chatEditingService_js_1.chatEditingWidgetFileStateContextKey.key, chatEditingService_js_1.ModifiedFileEntryState.Modified),
                    order: 2,
                    group: 'navigation'
                }],
        });
    }
    async runWorkingSetAction(accessor, currentEditingSession, _chatWidget, ...uris) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        for (const uri of uris) {
            let pane = editorService.activeEditorPane;
            if (!pane) {
                pane = await editorService.openEditor({ resource: uri });
            }
            if (!pane) {
                return;
            }
            const editedFile = currentEditingSession.getEntry(uri);
            editedFile?.getEditorIntegration(pane).toggleDiff(undefined, true);
        }
    }
});
(0, actions_js_1.registerAction2)(class AcceptAction extends WorkingSetAction {
    constructor() {
        super({
            id: 'chatEditing.acceptFile',
            title: (0, nls_js_1.localize2)('accept.file', 'Keep'),
            icon: codicons_js_1.Codicon.check,
            menu: [{
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('resourceScheme', chatEditingService_js_1.CHAT_EDITING_MULTI_DIFF_SOURCE_RESOLVER_SCHEME), contextkey_js_1.ContextKeyExpr.notIn(chatEditingService_js_1.chatEditingResourceContextKey.key, chatEditingService_js_1.decidedChatEditingResourceContextKey.key)),
                    id: actions_js_1.MenuId.MultiDiffEditorFileToolbar,
                    order: 0,
                    group: 'navigation',
                }, {
                    id: actions_js_1.MenuId.ChatEditingWidgetModifiedFilesToolbar,
                    when: contextkey_js_1.ContextKeyExpr.equals(chatEditingService_js_1.chatEditingWidgetFileStateContextKey.key, chatEditingService_js_1.ModifiedFileEntryState.Modified),
                    order: 0,
                    group: 'navigation'
                }],
        });
    }
    async runWorkingSetAction(accessor, currentEditingSession, chatWidget, ...uris) {
        await currentEditingSession.accept(...uris);
    }
});
(0, actions_js_1.registerAction2)(class DiscardAction extends WorkingSetAction {
    constructor() {
        super({
            id: 'chatEditing.discardFile',
            title: (0, nls_js_1.localize2)('discard.file', 'Undo'),
            icon: codicons_js_1.Codicon.discard,
            menu: [{
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('resourceScheme', chatEditingService_js_1.CHAT_EDITING_MULTI_DIFF_SOURCE_RESOLVER_SCHEME), contextkey_js_1.ContextKeyExpr.notIn(chatEditingService_js_1.chatEditingResourceContextKey.key, chatEditingService_js_1.decidedChatEditingResourceContextKey.key)),
                    id: actions_js_1.MenuId.MultiDiffEditorFileToolbar,
                    order: 2,
                    group: 'navigation',
                }, {
                    id: actions_js_1.MenuId.ChatEditingWidgetModifiedFilesToolbar,
                    when: contextkey_js_1.ContextKeyExpr.equals(chatEditingService_js_1.chatEditingWidgetFileStateContextKey.key, chatEditingService_js_1.ModifiedFileEntryState.Modified),
                    order: 1,
                    group: 'navigation'
                }],
        });
    }
    async runWorkingSetAction(accessor, currentEditingSession, chatWidget, ...uris) {
        await currentEditingSession.reject(...uris);
    }
});
class ChatEditingAcceptAllAction extends EditingSessionAction {
    constructor() {
        super({
            id: 'chatEditing.acceptAllFiles',
            title: (0, nls_js_1.localize)('accept', 'Keep'),
            icon: codicons_js_1.Codicon.check,
            tooltip: (0, nls_js_1.localize)('acceptAllEdits', 'Keep All Edits'),
            precondition: chatEditingService_js_1.hasUndecidedChatEditingResourceContextKey,
            keybinding: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Enter,
                when: contextkey_js_1.ContextKeyExpr.and(chatEditingService_js_1.hasUndecidedChatEditingResourceContextKey, chatContextKeys_js_1.ChatContextKeys.inChatInput),
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            },
            menu: [
                {
                    id: actions_js_1.MenuId.ChatEditingWidgetToolbar,
                    group: 'navigation',
                    order: 0,
                    when: contextkey_js_1.ContextKeyExpr.and(chatEditingService_js_1.applyingChatEditsFailedContextKey.negate(), contextkey_js_1.ContextKeyExpr.and(chatEditingService_js_1.hasUndecidedChatEditingResourceContextKey))
                }
            ]
        });
    }
    async runEditingSessionAction(accessor, editingSession, chatWidget, ...args) {
        await editingSession.accept();
    }
}
exports.ChatEditingAcceptAllAction = ChatEditingAcceptAllAction;
(0, actions_js_1.registerAction2)(ChatEditingAcceptAllAction);
class ChatEditingDiscardAllAction extends EditingSessionAction {
    constructor() {
        super({
            id: 'chatEditing.discardAllFiles',
            title: (0, nls_js_1.localize)('discard', 'Undo'),
            icon: codicons_js_1.Codicon.discard,
            tooltip: (0, nls_js_1.localize)('discardAllEdits', 'Undo All Edits'),
            precondition: chatEditingService_js_1.hasUndecidedChatEditingResourceContextKey,
            menu: [
                {
                    id: actions_js_1.MenuId.ChatEditingWidgetToolbar,
                    group: 'navigation',
                    order: 1,
                    when: contextkey_js_1.ContextKeyExpr.and(chatEditingService_js_1.applyingChatEditsFailedContextKey.negate(), chatEditingService_js_1.hasUndecidedChatEditingResourceContextKey)
                }
            ],
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(chatEditingService_js_1.hasUndecidedChatEditingResourceContextKey, chatContextKeys_js_1.ChatContextKeys.inChatInput, chatContextKeys_js_1.ChatContextKeys.inputHasText.negate()),
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backspace,
            },
        });
    }
    async runEditingSessionAction(accessor, editingSession, chatWidget, ...args) {
        await discardAllEditsWithConfirmation(accessor, editingSession);
    }
}
exports.ChatEditingDiscardAllAction = ChatEditingDiscardAllAction;
(0, actions_js_1.registerAction2)(ChatEditingDiscardAllAction);
async function discardAllEditsWithConfirmation(accessor, currentEditingSession) {
    const dialogService = accessor.get(dialogs_js_1.IDialogService);
    // Ask for confirmation if there are any edits
    const entries = currentEditingSession.entries.get().filter(e => e.state.get() === chatEditingService_js_1.ModifiedFileEntryState.Modified);
    if (entries.length > 0) {
        const confirmation = await dialogService.confirm({
            title: (0, nls_js_1.localize)('chat.editing.discardAll.confirmation.title', "Undo all edits?"),
            message: entries.length === 1
                ? (0, nls_js_1.localize)('chat.editing.discardAll.confirmation.oneFile', "This will undo changes made in {0}. Do you want to proceed?", (0, resources_js_1.basename)(entries[0].modifiedURI))
                : (0, nls_js_1.localize)('chat.editing.discardAll.confirmation.manyFiles', "This will undo changes made in {0} files. Do you want to proceed?", entries.length),
            primaryButton: (0, nls_js_1.localize)('chat.editing.discardAll.confirmation.primaryButton', "Yes"),
            type: 'info'
        });
        if (!confirmation.confirmed) {
            return false;
        }
    }
    await currentEditingSession.reject();
    return true;
}
class ChatEditingShowChangesAction extends EditingSessionAction {
    constructor() {
        super({
            id: ChatEditingShowChangesAction.ID,
            title: { value: ChatEditingShowChangesAction.LABEL, original: ChatEditingShowChangesAction.LABEL },
            tooltip: ChatEditingShowChangesAction.LABEL,
            f1: true,
            icon: codicons_js_1.Codicon.diffMultiple,
            precondition: chatEditingService_js_1.hasUndecidedChatEditingResourceContextKey,
            menu: [
                {
                    id: actions_js_1.MenuId.ChatEditingWidgetToolbar,
                    group: 'navigation',
                    order: 4,
                    when: contextkey_js_1.ContextKeyExpr.and(chatEditingService_js_1.applyingChatEditsFailedContextKey.negate(), contextkey_js_1.ContextKeyExpr.and(chatEditingService_js_1.hasAppliedChatEditsContextKey, chatEditingService_js_1.hasUndecidedChatEditingResourceContextKey))
                }
            ],
        });
    }
    async runEditingSessionAction(accessor, editingSession, chatWidget, ...args) {
        await editingSession.show();
    }
}
exports.ChatEditingShowChangesAction = ChatEditingShowChangesAction;
ChatEditingShowChangesAction.ID = 'chatEditing.viewChanges';
ChatEditingShowChangesAction.LABEL = (0, nls_js_1.localize)('chatEditing.viewChanges', 'View All Edits');
(0, actions_js_1.registerAction2)(ChatEditingShowChangesAction);
class ViewAllSessionChangesAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: ViewAllSessionChangesAction.ID,
            title: (0, nls_js_1.localize2)('chatEditing.viewAllSessionChanges', 'View All Changes'),
            icon: codicons_js_1.Codicon.diffMultiple,
            category: chatActions_js_2.CHAT_CATEGORY,
            precondition: chatContextKeys_js_1.ChatContextKeys.hasAgentSessionChanges,
            menu: [
                {
                    id: actions_js_1.MenuId.ChatEditingSessionChangesToolbar,
                    group: 'navigation',
                    order: 10,
                    when: chatContextKeys_js_1.ChatContextKeys.hasAgentSessionChanges
                }
            ],
        });
    }
    async run(accessor, sessionResource) {
        const agentSessionsService = accessor.get(agentSessionsService_js_1.IAgentSessionsService);
        const commandService = accessor.get(commands_js_1.ICommandService);
        if (!uri_js_1.URI.isUri(sessionResource)) {
            return;
        }
        const session = agentSessionsService.getSession(sessionResource);
        const changes = session?.changes;
        if (!(changes instanceof Array)) {
            return;
        }
        const resources = changes
            .filter(d => d.originalUri)
            .map(d => ({ originalUri: d.originalUri, modifiedUri: d.modifiedUri }));
        if (resources.length > 0) {
            await commandService.executeCommand('_workbench.openMultiDiffEditor', {
                multiDiffSourceUri: sessionResource.with({ scheme: sessionResource.scheme + '-worktree-changes' }),
                title: (0, nls_js_1.localize)('chatEditing.allChanges.title', 'All Session Changes'),
                resources,
            });
        }
    }
}
exports.ViewAllSessionChangesAction = ViewAllSessionChangesAction;
ViewAllSessionChangesAction.ID = 'chatEditing.viewAllSessionChanges';
(0, actions_js_1.registerAction2)(ViewAllSessionChangesAction);
async function restoreSnapshotWithConfirmation(accessor, item) {
    const configurationService = accessor.get(configuration_js_1.IConfigurationService);
    const dialogService = accessor.get(dialogs_js_1.IDialogService);
    const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
    const widget = chatWidgetService.getWidgetBySessionResource(item.sessionResource);
    const chatService = accessor.get(chatService_js_1.IChatService);
    const chatModel = chatService.getSession(item.sessionResource);
    if (!chatModel) {
        return;
    }
    const session = chatModel.editingSession;
    if (!session) {
        return;
    }
    const requestId = (0, chatViewModel_js_1.isRequestVM)(item) ? item.id :
        (0, chatViewModel_js_1.isResponseVM)(item) ? item.requestId : undefined;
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
            widget?.viewModel?.model.setCheckpoint(undefined);
            return;
        }
        if (confirmation.checkboxChecked) {
            await configurationService.updateValue('chat.editing.confirmEditRequestRemoval', false);
        }
        // Restore the snapshot to what it was before the request(s) that we deleted
        const snapshotRequestId = chatRequests[itemIndex].id;
        await session.restoreSnapshot(snapshotRequestId, undefined);
    }
}
(0, actions_js_1.registerAction2)(class RemoveAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.undoEdits',
            title: (0, nls_js_1.localize2)('chat.undoEdits.label', "Undo Requests"),
            f1: false,
            category: chatActions_js_2.CHAT_CATEGORY,
            icon: codicons_js_1.Codicon.discard,
            keybinding: {
                primary: keyCodes_js_1.KeyCode.Delete,
                mac: {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backspace,
                },
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inChatSession, editorContextKeys_js_1.EditorContextKeys.textInputFocus.negate()),
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            },
            menu: [
                {
                    id: actions_js_1.MenuId.ChatMessageTitle,
                    group: 'navigation',
                    order: 2,
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.EditRequests}`, 'input').negate(), contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.CheckpointsEnabled}`, false), chatContextKeys_js_1.ChatContextKeys.lockedToCodingAgent.negate()),
                }
            ]
        });
    }
    async run(accessor, ...args) {
        let item = args[0];
        const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        const widget = ((0, chatViewModel_js_1.isChatTreeItem)(item) && chatWidgetService.getWidgetBySessionResource(item.sessionResource)) || chatWidgetService.lastFocusedWidget;
        if (!(0, chatViewModel_js_1.isResponseVM)(item) && !(0, chatViewModel_js_1.isRequestVM)(item)) {
            item = widget?.getFocus();
        }
        if (!item) {
            return;
        }
        await restoreSnapshotWithConfirmation(accessor, item);
        if ((0, chatViewModel_js_1.isRequestVM)(item) && configurationService.getValue('chat.undoRequests.restoreInput')) {
            widget?.focusInput();
            widget?.input.setValue(item.messageText, false);
        }
    }
});
(0, actions_js_1.registerAction2)(class RestoreCheckpointAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.restoreCheckpoint',
            title: (0, nls_js_1.localize2)('chat.restoreCheckpoint.label', "Restore Checkpoint"),
            tooltip: (0, nls_js_1.localize2)('chat.restoreCheckpoint.tooltip', "Restores workspace and chat to this point"),
            f1: false,
            category: chatActions_js_2.CHAT_CATEGORY,
            keybinding: {
                primary: keyCodes_js_1.KeyCode.Delete,
                mac: {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backspace,
                },
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inChatSession, editorContextKeys_js_1.EditorContextKeys.textInputFocus.negate()),
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            },
            menu: [
                {
                    id: actions_js_1.MenuId.ChatMessageCheckpoint,
                    group: 'navigation',
                    order: 2,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.isRequest, chatContextKeys_js_1.ChatContextKeys.lockedToCodingAgent.negate())
                }
            ]
        });
    }
    async run(accessor, ...args) {
        let item = args[0];
        const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = ((0, chatViewModel_js_1.isChatTreeItem)(item) && chatWidgetService.getWidgetBySessionResource(item.sessionResource)) || chatWidgetService.lastFocusedWidget;
        if (!(0, chatViewModel_js_1.isResponseVM)(item) && !(0, chatViewModel_js_1.isRequestVM)(item)) {
            item = widget?.getFocus();
        }
        if (!item) {
            return;
        }
        if ((0, chatViewModel_js_1.isRequestVM)(item)) {
            widget?.focusInput();
            widget?.input.setValue(item.messageText, false);
        }
        widget?.viewModel?.model.setCheckpoint(item.id);
        await restoreSnapshotWithConfirmation(accessor, item);
    }
});
(0, actions_js_1.registerAction2)(class RestoreLastCheckpoint extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.restoreLastCheckpoint',
            title: (0, nls_js_1.localize2)('chat.restoreLastCheckpoint.label', "Restore to Last Checkpoint"),
            f1: false,
            category: chatActions_js_2.CHAT_CATEGORY,
            icon: codicons_js_1.Codicon.discard,
            menu: [
                {
                    id: actions_js_1.MenuId.ChatMessageFooter,
                    group: 'navigation',
                    order: 1,
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.in(chatContextKeys_js_1.ChatContextKeys.itemId.key, chatContextKeys_js_1.ChatContextKeys.lastItemId.key), contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.CheckpointsEnabled}`, true), chatContextKeys_js_1.ChatContextKeys.lockedToCodingAgent.negate()),
                }
            ]
        });
    }
    async run(accessor, ...args) {
        let item = args[0];
        const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
        const chatService = accessor.get(chatService_js_1.IChatService);
        const widget = ((0, chatViewModel_js_1.isChatTreeItem)(item) && chatWidgetService.getWidgetBySessionResource(item.sessionResource)) || chatWidgetService.lastFocusedWidget;
        if (!(0, chatViewModel_js_1.isResponseVM)(item) && !(0, chatViewModel_js_1.isRequestVM)(item)) {
            item = widget?.getFocus();
        }
        if (!item) {
            return;
        }
        const chatModel = chatService.getSession(item.sessionResource);
        if (!chatModel) {
            return;
        }
        const session = chatModel.editingSession;
        if (!session) {
            return;
        }
        await restoreSnapshotWithConfirmation(accessor, item);
        if ((0, chatViewModel_js_1.isResponseVM)(item)) {
            widget?.viewModel?.model.setCheckpoint(item.requestId);
            const request = chatModel.getRequests().find(request => request.id === item.requestId);
            if (request) {
                widget?.focusInput();
                widget?.input.setValue(request.message.text, false);
            }
        }
    }
});
(0, actions_js_1.registerAction2)(class EditAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.editRequests',
            title: (0, nls_js_1.localize2)('chat.editRequests.label', "Edit Request"),
            f1: false,
            category: chatActions_js_2.CHAT_CATEGORY,
            icon: codicons_js_1.Codicon.edit,
            keybinding: {
                primary: keyCodes_js_1.KeyCode.Enter,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inChatSession, editorContextKeys_js_1.EditorContextKeys.textInputFocus.negate()),
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            },
            menu: [
                {
                    id: actions_js_1.MenuId.ChatMessageTitle,
                    group: 'navigation',
                    order: 2,
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.EditRequests}`, 'hover'), contextkey_js_1.ContextKeyExpr.equals(`config.${constants_js_1.ChatConfiguration.EditRequests}`, 'input')))
                }
            ]
        });
    }
    async run(accessor, ...args) {
        let item = args[0];
        const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = ((0, chatViewModel_js_1.isChatTreeItem)(item) && chatWidgetService.getWidgetBySessionResource(item.sessionResource)) || chatWidgetService.lastFocusedWidget;
        if (!(0, chatViewModel_js_1.isResponseVM)(item) && !(0, chatViewModel_js_1.isRequestVM)(item)) {
            item = widget?.getFocus();
        }
        if (!item) {
            return;
        }
        if ((0, chatViewModel_js_1.isRequestVM)(item)) {
            widget?.startEditing(item.id);
        }
    }
});
(0, actions_js_1.registerAction2)((_a = class OpenWorkingSetHistoryAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: _a.id,
                title: (0, nls_js_1.localize)('chat.openFileUpdatedBySnapshot.label', "Open File"),
                menu: [{
                        id: actions_js_1.MenuId.ChatEditingCodeBlockContext,
                        group: 'navigation',
                        order: 0,
                    },]
            });
        }
        async run(accessor, ...args) {
            const context = args[0];
            if (!context?.sessionResource) {
                return;
            }
            const editorService = accessor.get(editorService_js_1.IEditorService);
            await editorService.openEditor({ resource: context.uri });
        }
    },
    _a.id = 'chat.openFileUpdatedBySnapshot',
    _a));
(0, actions_js_1.registerAction2)((_b = class OpenWorkingSetHistoryAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: _b.id,
                title: (0, nls_js_1.localize)('chat.openSnapshot.label', "Open File Snapshot"),
                menu: [{
                        id: actions_js_1.MenuId.ChatEditingCodeBlockContext,
                        group: 'navigation',
                        order: 1,
                    },]
            });
        }
        async run(accessor, ...args) {
            const context = args[0];
            if (!context?.sessionResource) {
                return;
            }
            const chatService = accessor.get(chatService_js_1.IChatService);
            const chatEditingService = accessor.get(chatEditingService_js_1.IChatEditingService);
            const editorService = accessor.get(editorService_js_1.IEditorService);
            const chatModel = chatService.getSession(context.sessionResource);
            if (!chatModel) {
                return;
            }
            const snapshot = chatEditingService.getEditingSession(chatModel.sessionResource)?.getSnapshotUri(context.requestId, context.uri, context.stopId);
            if (snapshot) {
                const editor = await editorService.openEditor({ resource: snapshot, label: (0, nls_js_1.localize)('chatEditing.snapshot', '{0} (Snapshot)', (0, resources_js_1.basename)(context.uri)), options: { activation: editor_js_1.EditorActivation.ACTIVATE } });
                if ((0, editorBrowser_js_1.isCodeEditor)(editor)) {
                    editor.updateOptions({ readOnly: true });
                }
            }
        }
    },
    _b.id = 'chat.openFileSnapshot',
    _b));
(0, actions_js_1.registerAction2)(class ResolveSymbolsContextAction extends EditingSessionAction {
    constructor() {
        super({
            id: 'workbench.action.edits.addFilesFromReferences',
            title: (0, nls_js_1.localize2)('addFilesFromReferences', "Add Files From References"),
            f1: false,
            category: chatActions_js_2.CHAT_CATEGORY,
            menu: {
                id: actions_js_1.MenuId.ChatInputSymbolAttachmentContext,
                group: 'navigation',
                order: 1,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.chatModeKind.isEqualTo(constants_js_1.ChatModeKind.Ask), editorContextKeys_js_1.EditorContextKeys.hasReferenceProvider)
            }
        });
    }
    async runEditingSessionAction(accessor, editingSession, chatWidget, ...args) {
        if (args.length === 0 || !(0, languages_js_1.isLocation)(args[0])) {
            return;
        }
        const textModelService = accessor.get(resolverService_js_1.ITextModelService);
        const languageFeaturesService = accessor.get(languageFeatures_js_1.ILanguageFeaturesService);
        const symbol = args[0];
        const modelReference = await textModelService.createModelReference(symbol.uri);
        const textModel = modelReference.object.textEditorModel;
        if (!textModel) {
            return;
        }
        const position = new position_js_1.Position(symbol.range.startLineNumber, symbol.range.startColumn);
        const [references, definitions, implementations] = await Promise.all([
            this.getReferences(position, textModel, languageFeaturesService),
            this.getDefinitions(position, textModel, languageFeaturesService),
            this.getImplementations(position, textModel, languageFeaturesService)
        ]);
        // Sort the references, definitions and implementations by
        // how important it is that they make it into the working set as it has limited size
        const attachments = [];
        for (const reference of [...definitions, ...implementations, ...references]) {
            attachments.push(chatWidget.attachmentModel.asFileVariableEntry(reference.uri));
        }
        chatWidget.attachmentModel.addContext(...attachments);
    }
    async getReferences(position, textModel, languageFeaturesService) {
        const referenceProviders = languageFeaturesService.referenceProvider.all(textModel);
        const references = await Promise.all(referenceProviders.map(async (referenceProvider) => {
            return await referenceProvider.provideReferences(textModel, position, { includeDeclaration: true }, cancellation_js_1.CancellationToken.None) ?? [];
        }));
        return references.flat();
    }
    async getDefinitions(position, textModel, languageFeaturesService) {
        const definitionProviders = languageFeaturesService.definitionProvider.all(textModel);
        const definitions = await Promise.all(definitionProviders.map(async (definitionProvider) => {
            return await definitionProvider.provideDefinition(textModel, position, cancellation_js_1.CancellationToken.None) ?? [];
        }));
        return definitions.flat();
    }
    async getImplementations(position, textModel, languageFeaturesService) {
        const implementationProviders = languageFeaturesService.implementationProvider.all(textModel);
        const implementations = await Promise.all(implementationProviders.map(async (implementationProvider) => {
            return await implementationProvider.provideImplementation(textModel, position, cancellation_js_1.CancellationToken.None) ?? [];
        }));
        return implementations.flat();
    }
});
class ViewPreviousEditsAction extends EditingSessionAction {
    constructor() {
        super({
            id: ViewPreviousEditsAction.Id,
            title: { value: ViewPreviousEditsAction.Label, original: ViewPreviousEditsAction.Label },
            tooltip: ViewPreviousEditsAction.Label,
            f1: true,
            icon: codicons_js_1.Codicon.diffMultiple,
            precondition: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, chatEditingService_js_1.hasUndecidedChatEditingResourceContextKey.negate()),
            menu: [
                {
                    id: actions_js_1.MenuId.ChatEditingWidgetToolbar,
                    group: 'navigation',
                    order: 4,
                    when: contextkey_js_1.ContextKeyExpr.and(chatEditingService_js_1.applyingChatEditsFailedContextKey.negate(), contextkey_js_1.ContextKeyExpr.and(chatEditingService_js_1.hasAppliedChatEditsContextKey, chatEditingService_js_1.hasUndecidedChatEditingResourceContextKey.negate()))
                }
            ],
        });
    }
    async runEditingSessionAction(accessor, editingSession, chatWidget, ...args) {
        await editingSession.show(true);
    }
}
exports.ViewPreviousEditsAction = ViewPreviousEditsAction;
ViewPreviousEditsAction.Id = 'chatEditing.viewPreviousEdits';
ViewPreviousEditsAction.Label = (0, nls_js_1.localize)('chatEditing.viewPreviousEdits', 'View Previous Edits');
(0, actions_js_1.registerAction2)(ViewPreviousEditsAction);
/**
 * Workbench command to explore accepting working set changes from an extension. Executing
 * the command will accept the changes for the provided resources across all edit sessions.
 */
commands_js_1.CommandsRegistry.registerCommand('_chat.editSessions.accept', async (accessor, resources) => {
    if (resources.length === 0) {
        return;
    }
    const uris = resources.map(resource => uri_js_1.URI.revive(resource));
    const chatEditingService = accessor.get(chatEditingService_js_1.IChatEditingService);
    for (const editingSession of chatEditingService.editingSessionsObs.get()) {
        await editingSession.accept(...uris);
    }
});
