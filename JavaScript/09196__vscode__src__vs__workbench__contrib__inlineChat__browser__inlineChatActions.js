"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.UndoAndCloseSessionAction2 = exports.KeepSessionAction2 = exports.ToggleDiffForChange = exports.ViewInChatAction = exports.MoveToPreviousHunk = exports.MoveToNextHunk = exports.ConfigureInlineChatAction = exports.CloseAction = exports.RerunAction = exports.DiscardHunkAction = exports.AcceptChanges = exports.ArrowOutDownAction = exports.ArrowOutUpAction = exports.AbstractInline1ChatAction = exports.UnstashSessionAction = exports.FocusInlineChat = exports.StartSessionAction = exports.START_INLINE_CHAT = void 0;
exports.setHoldForSpeech = setHoldForSpeech;
const codicons_js_1 = require("../../../../base/common/codicons.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const editorBrowser_js_1 = require("../../../../editor/browser/editorBrowser.js");
const editorExtensions_js_1 = require("../../../../editor/browser/editorExtensions.js");
const embeddedDiffEditorWidget_js_1 = require("../../../../editor/browser/widget/diffEditor/embeddedDiffEditorWidget.js");
const embeddedCodeEditorWidget_js_1 = require("../../../../editor/browser/widget/codeEditor/embeddedCodeEditorWidget.js");
const editorContextKeys_js_1 = require("../../../../editor/common/editorContextKeys.js");
const inlineChatController_js_1 = require("./inlineChatController.js");
const inlineChat_js_1 = require("../common/inlineChat.js");
const chatEditingEditorContextKeys_js_1 = require("../../chat/browser/chatEditing/chatEditingEditorContextKeys.js");
const nls_js_1 = require("../../../../nls.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const codeEditorService_js_1 = require("../../../../editor/browser/services/codeEditorService.js");
const accessibility_js_1 = require("../../../../platform/accessibility/common/accessibility.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const iconRegistry_js_1 = require("../../../../platform/theme/common/iconRegistry.js");
const preferences_js_1 = require("../../../services/preferences/common/preferences.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const chatService_js_1 = require("../../chat/common/chatService/chatService.js");
const chatContextKeys_js_1 = require("../../chat/common/actions/chatContextKeys.js");
const chat_js_1 = require("../../chat/browser/chat.js");
commands_js_1.CommandsRegistry.registerCommandAlias('interactiveEditor.start', 'inlineChat.start');
commands_js_1.CommandsRegistry.registerCommandAlias('interactive.acceptChanges', inlineChat_js_1.ACTION_ACCEPT_CHANGES);
exports.START_INLINE_CHAT = (0, iconRegistry_js_1.registerIcon)('start-inline-chat', codicons_js_1.Codicon.sparkle, (0, nls_js_1.localize)('startInlineChat', 'Icon which spawns the inline chat from the editor toolbar.'));
let _holdForSpeech = undefined;
function setHoldForSpeech(holdForSpeech) {
    _holdForSpeech = holdForSpeech;
}
const inlineChatContextKey = contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(inlineChat_js_1.CTX_INLINE_CHAT_V1_ENABLED, inlineChat_js_1.CTX_INLINE_CHAT_V2_ENABLED), inlineChat_js_1.CTX_INLINE_CHAT_POSSIBLE, editorContextKeys_js_1.EditorContextKeys.writable, editorContextKeys_js_1.EditorContextKeys.editorSimpleInput.negate());
class StartSessionAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: inlineChat_js_1.ACTION_START,
            title: (0, nls_js_1.localize2)('run', 'Open Inline Chat'),
            category: AbstractInline1ChatAction.category,
            f1: true,
            precondition: inlineChatContextKey,
            keybinding: {
                when: editorContextKeys_js_1.EditorContextKeys.focus,
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyI
            },
            icon: exports.START_INLINE_CHAT,
            menu: [{
                    id: actions_js_1.MenuId.EditorContext,
                    group: '1_chat',
                    order: 3,
                    when: inlineChatContextKey
                }, {
                    id: actions_js_1.MenuId.ChatTitleBarMenu,
                    group: 'a_open',
                    order: 3,
                }]
        });
    }
    run(accessor, ...args) {
        const codeEditorService = accessor.get(codeEditorService_js_1.ICodeEditorService);
        const editor = codeEditorService.getActiveCodeEditor();
        if (!editor || editor.isSimpleWidget) {
            // well, at least we tried...
            return;
        }
        // precondition does hold
        return editor.invokeWithinContext((editorAccessor) => {
            const kbService = editorAccessor.get(contextkey_js_1.IContextKeyService);
            const logService = editorAccessor.get(log_js_1.ILogService);
            const enabled = kbService.contextMatchesRules(this.desc.precondition ?? undefined);
            if (!enabled) {
                logService.debug(`[EditorAction2] NOT running command because its precondition is FALSE`, this.desc.id, this.desc.precondition?.serialize());
                return;
            }
            return this._runEditorCommand(editorAccessor, editor, ...args);
        });
    }
    async _runEditorCommand(accessor, editor, ...args) {
        const ctrl = inlineChatController_js_1.InlineChatController.get(editor);
        if (!ctrl) {
            return;
        }
        if (_holdForSpeech) {
            accessor.get(instantiation_js_1.IInstantiationService).invokeFunction(_holdForSpeech, ctrl, this);
        }
        let options;
        const arg = args[0];
        if (arg && inlineChatController_js_1.InlineChatRunOptions.isInlineChatRunOptions(arg)) {
            options = arg;
        }
        const task = inlineChatController_js_1.InlineChatController.get(editor)?.run({ ...options });
        if (options?.blockOnResponse) {
            await task;
        }
    }
}
exports.StartSessionAction = StartSessionAction;
class FocusInlineChat extends editorExtensions_js_1.EditorAction2 {
    constructor() {
        super({
            id: 'inlineChat.focus',
            title: (0, nls_js_1.localize2)('focus', "Focus Input"),
            f1: true,
            category: AbstractInline1ChatAction.category,
            precondition: contextkey_js_1.ContextKeyExpr.and(editorContextKeys_js_1.EditorContextKeys.editorTextFocus, inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE, inlineChat_js_1.CTX_INLINE_CHAT_FOCUSED.negate(), accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED.negate()),
            keybinding: [{
                    weight: keybindingsRegistry_js_1.KeybindingWeight.EditorCore + 10, // win against core_command
                    when: contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_OUTER_CURSOR_POSITION.isEqualTo('above'), editorContextKeys_js_1.EditorContextKeys.isEmbeddedDiffEditor.negate()),
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow,
                }, {
                    weight: keybindingsRegistry_js_1.KeybindingWeight.EditorCore + 10, // win against core_command
                    when: contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_OUTER_CURSOR_POSITION.isEqualTo('below'), editorContextKeys_js_1.EditorContextKeys.isEmbeddedDiffEditor.negate()),
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.UpArrow,
                }]
        });
    }
    runEditorCommand(_accessor, editor, ..._args) {
        inlineChatController_js_1.InlineChatController.get(editor)?.focus();
    }
}
exports.FocusInlineChat = FocusInlineChat;
//#region --- VERSION 1
class UnstashSessionAction extends editorExtensions_js_1.EditorAction2 {
    constructor() {
        super({
            id: 'inlineChat.unstash',
            title: (0, nls_js_1.localize2)('unstash', "Resume Last Dismissed Inline Chat"),
            category: AbstractInline1ChatAction.category,
            precondition: contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_HAS_STASHED_SESSION, editorContextKeys_js_1.EditorContextKeys.writable),
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyZ,
            }
        });
    }
    async runEditorCommand(_accessor, editor, ..._args) {
        const ctrl = inlineChatController_js_1.InlineChatController1.get(editor);
        if (ctrl) {
            const session = ctrl.unstashLastSession();
            if (session) {
                ctrl.run({
                    existingSession: session,
                });
            }
        }
    }
}
exports.UnstashSessionAction = UnstashSessionAction;
class AbstractInline1ChatAction extends editorExtensions_js_1.EditorAction2 {
    constructor(desc) {
        const massageMenu = (menu) => {
            if (Array.isArray(menu)) {
                for (const entry of menu) {
                    entry.when = contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_V1_ENABLED, entry.when);
                }
            }
            else if (menu) {
                menu.when = contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_V1_ENABLED, menu.when);
            }
        };
        if (Array.isArray(desc.menu)) {
            massageMenu(desc.menu);
        }
        else {
            massageMenu(desc.menu);
        }
        super({
            ...desc,
            category: AbstractInline1ChatAction.category,
            precondition: contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_V1_ENABLED, desc.precondition)
        });
    }
    runEditorCommand(accessor, editor, ..._args) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const logService = accessor.get(log_js_1.ILogService);
        let ctrl = inlineChatController_js_1.InlineChatController1.get(editor);
        if (!ctrl) {
            const { activeTextEditorControl } = editorService;
            if ((0, editorBrowser_js_1.isCodeEditor)(activeTextEditorControl)) {
                editor = activeTextEditorControl;
            }
            else if ((0, editorBrowser_js_1.isDiffEditor)(activeTextEditorControl)) {
                editor = activeTextEditorControl.getModifiedEditor();
            }
            ctrl = inlineChatController_js_1.InlineChatController1.get(editor);
        }
        if (!ctrl) {
            logService.warn('[IE] NO controller found for action', this.desc.id, editor.getModel()?.uri);
            return;
        }
        if (editor instanceof embeddedCodeEditorWidget_js_1.EmbeddedCodeEditorWidget) {
            editor = editor.getParentEditor();
        }
        if (!ctrl) {
            for (const diffEditor of accessor.get(codeEditorService_js_1.ICodeEditorService).listDiffEditors()) {
                if (diffEditor.getOriginalEditor() === editor || diffEditor.getModifiedEditor() === editor) {
                    if (diffEditor instanceof embeddedDiffEditorWidget_js_1.EmbeddedDiffEditorWidget) {
                        this.runEditorCommand(accessor, diffEditor.getParentEditor(), ..._args);
                    }
                }
            }
            return;
        }
        this.runInlineChatCommand(accessor, ctrl, editor, ..._args);
    }
}
exports.AbstractInline1ChatAction = AbstractInline1ChatAction;
AbstractInline1ChatAction.category = (0, nls_js_1.localize2)('cat', "Inline Chat");
class ArrowOutUpAction extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: 'inlineChat.arrowOutUp',
            title: (0, nls_js_1.localize)('arrowUp', 'Cursor Up'),
            precondition: contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_FOCUSED, inlineChat_js_1.CTX_INLINE_CHAT_INNER_CURSOR_FIRST, editorContextKeys_js_1.EditorContextKeys.isEmbeddedDiffEditor.negate(), accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED.negate()),
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorCore,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.UpArrow
            }
        });
    }
    runInlineChatCommand(_accessor, ctrl, _editor, ..._args) {
        ctrl.arrowOut(true);
    }
}
exports.ArrowOutUpAction = ArrowOutUpAction;
class ArrowOutDownAction extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: 'inlineChat.arrowOutDown',
            title: (0, nls_js_1.localize)('arrowDown', 'Cursor Down'),
            precondition: contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_FOCUSED, inlineChat_js_1.CTX_INLINE_CHAT_INNER_CURSOR_LAST, editorContextKeys_js_1.EditorContextKeys.isEmbeddedDiffEditor.negate(), accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED.negate()),
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorCore,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow
            }
        });
    }
    runInlineChatCommand(_accessor, ctrl, _editor, ..._args) {
        ctrl.arrowOut(false);
    }
}
exports.ArrowOutDownAction = ArrowOutDownAction;
class AcceptChanges extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: inlineChat_js_1.ACTION_ACCEPT_CHANGES,
            title: (0, nls_js_1.localize2)('apply1', "Accept Changes"),
            shortTitle: (0, nls_js_1.localize)('apply2', 'Accept'),
            icon: codicons_js_1.Codicon.check,
            f1: true,
            precondition: contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE),
            keybinding: [{
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 10,
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Enter,
                }],
            menu: [{
                    id: inlineChat_js_1.MENU_INLINE_CHAT_WIDGET_STATUS,
                    group: '0_main',
                    order: 1,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inputHasText.toNegated(), inlineChat_js_1.CTX_INLINE_CHAT_REQUEST_IN_PROGRESS.toNegated(), inlineChat_js_1.CTX_INLINE_CHAT_RESPONSE_TYPE.isEqualTo(inlineChat_js_1.InlineChatResponseType.MessagesAndEdits)),
                }, {
                    id: inlineChat_js_1.MENU_INLINE_CHAT_ZONE,
                    group: 'navigation',
                    order: 1,
                }]
        });
    }
    async runInlineChatCommand(_accessor, ctrl, _editor, hunk) {
        ctrl.acceptHunk(hunk);
    }
}
exports.AcceptChanges = AcceptChanges;
class DiscardHunkAction extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: inlineChat_js_1.ACTION_DISCARD_CHANGES,
            title: (0, nls_js_1.localize)('discard', 'Discard'),
            icon: codicons_js_1.Codicon.chromeClose,
            precondition: inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE,
            menu: [{
                    id: inlineChat_js_1.MENU_INLINE_CHAT_ZONE,
                    group: 'navigation',
                    order: 2
                }],
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib,
                primary: keyCodes_js_1.KeyCode.Escape,
                when: inlineChat_js_1.CTX_INLINE_CHAT_RESPONSE_TYPE.isEqualTo(inlineChat_js_1.InlineChatResponseType.MessagesAndEdits)
            }
        });
    }
    async runInlineChatCommand(_accessor, ctrl, _editor, hunk) {
        return ctrl.discardHunk(hunk);
    }
}
exports.DiscardHunkAction = DiscardHunkAction;
class RerunAction extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: inlineChat_js_1.ACTION_REGENERATE_RESPONSE,
            title: (0, nls_js_1.localize2)('chat.rerun.label', "Rerun Request"),
            shortTitle: (0, nls_js_1.localize)('rerun', 'Rerun'),
            f1: false,
            icon: codicons_js_1.Codicon.refresh,
            precondition: inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE,
            menu: {
                id: inlineChat_js_1.MENU_INLINE_CHAT_WIDGET_STATUS,
                group: '0_main',
                order: 5,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inputHasText.toNegated(), inlineChat_js_1.CTX_INLINE_CHAT_REQUEST_IN_PROGRESS.negate(), inlineChat_js_1.CTX_INLINE_CHAT_RESPONSE_TYPE.notEqualsTo(inlineChat_js_1.InlineChatResponseType.None))
            },
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyR
            }
        });
    }
    async runInlineChatCommand(accessor, ctrl, _editor, ..._args) {
        const chatService = accessor.get(chatService_js_1.IChatService);
        const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
        const model = ctrl.chatWidget.viewModel?.model;
        if (!model) {
            return;
        }
        const lastRequest = model.getRequests().at(-1);
        if (lastRequest) {
            const widget = chatWidgetService.getWidgetBySessionResource(model.sessionResource);
            await chatService.resendRequest(lastRequest, {
                noCommandDetection: false,
                attempt: lastRequest.attempt + 1,
                location: ctrl.chatWidget.location,
                userSelectedModelId: widget?.input.currentLanguageModel
            });
        }
    }
}
exports.RerunAction = RerunAction;
class CloseAction extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: 'inlineChat.close',
            title: (0, nls_js_1.localize)('close', 'Close'),
            icon: codicons_js_1.Codicon.close,
            precondition: inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib + 1,
                primary: keyCodes_js_1.KeyCode.Escape,
            },
            menu: [{
                    id: inlineChat_js_1.MENU_INLINE_CHAT_WIDGET_STATUS,
                    group: '0_main',
                    order: 1,
                    when: inlineChat_js_1.CTX_INLINE_CHAT_REQUEST_IN_PROGRESS.negate()
                }, {
                    id: inlineChat_js_1.MENU_INLINE_CHAT_SIDE,
                    group: 'navigation',
                    when: inlineChat_js_1.CTX_INLINE_CHAT_RESPONSE_TYPE.isEqualTo(inlineChat_js_1.InlineChatResponseType.None)
                }]
        });
    }
    async runInlineChatCommand(_accessor, ctrl, _editor, ..._args) {
        ctrl.cancelSession();
    }
}
exports.CloseAction = CloseAction;
class ConfigureInlineChatAction extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: 'inlineChat.configure',
            title: (0, nls_js_1.localize2)('configure', 'Configure Inline Chat'),
            icon: codicons_js_1.Codicon.settingsGear,
            precondition: inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE,
            f1: true,
            menu: {
                id: inlineChat_js_1.MENU_INLINE_CHAT_WIDGET_STATUS,
                group: 'zzz',
                order: 5
            }
        });
    }
    async runInlineChatCommand(accessor, ctrl, _editor, ..._args) {
        accessor.get(preferences_js_1.IPreferencesService).openSettings({ query: 'inlineChat' });
    }
}
exports.ConfigureInlineChatAction = ConfigureInlineChatAction;
class MoveToNextHunk extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: 'inlineChat.moveToNextHunk',
            title: (0, nls_js_1.localize2)('moveToNextHunk', 'Move to Next Change'),
            precondition: inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE,
            f1: true,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyCode.F7
            }
        });
    }
    runInlineChatCommand(accessor, ctrl, editor, ...args) {
        ctrl.moveHunk(true);
    }
}
exports.MoveToNextHunk = MoveToNextHunk;
class MoveToPreviousHunk extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: 'inlineChat.moveToPreviousHunk',
            title: (0, nls_js_1.localize2)('moveToPreviousHunk', 'Move to Previous Change'),
            f1: true,
            precondition: inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.F7
            }
        });
    }
    runInlineChatCommand(accessor, ctrl, editor, ...args) {
        ctrl.moveHunk(false);
    }
}
exports.MoveToPreviousHunk = MoveToPreviousHunk;
class ViewInChatAction extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: inlineChat_js_1.ACTION_VIEW_IN_CHAT,
            title: (0, nls_js_1.localize)('viewInChat', 'View in Chat'),
            icon: codicons_js_1.Codicon.chatSparkle,
            precondition: inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE,
            menu: [{
                    id: inlineChat_js_1.MENU_INLINE_CHAT_WIDGET_STATUS,
                    group: 'more',
                    order: 1,
                    when: inlineChat_js_1.CTX_INLINE_CHAT_RESPONSE_TYPE.notEqualsTo(inlineChat_js_1.InlineChatResponseType.Messages)
                }, {
                    id: inlineChat_js_1.MENU_INLINE_CHAT_WIDGET_STATUS,
                    group: '0_main',
                    order: 1,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inputHasText.toNegated(), inlineChat_js_1.CTX_INLINE_CHAT_RESPONSE_TYPE.isEqualTo(inlineChat_js_1.InlineChatResponseType.Messages), inlineChat_js_1.CTX_INLINE_CHAT_REQUEST_IN_PROGRESS.negate())
                }],
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow,
                when: chatContextKeys_js_1.ChatContextKeys.inChatInput
            }
        });
    }
    runInlineChatCommand(_accessor, ctrl, _editor, ..._args) {
        return ctrl.viewInChat();
    }
}
exports.ViewInChatAction = ViewInChatAction;
class ToggleDiffForChange extends AbstractInline1ChatAction {
    constructor() {
        super({
            id: inlineChat_js_1.ACTION_TOGGLE_DIFF,
            precondition: contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE, inlineChat_js_1.CTX_INLINE_CHAT_CHANGE_HAS_DIFF),
            title: (0, nls_js_1.localize2)('showChanges', 'Toggle Changes'),
            icon: codicons_js_1.Codicon.diffSingle,
            toggled: {
                condition: inlineChat_js_1.CTX_INLINE_CHAT_CHANGE_SHOWS_DIFF,
            },
            menu: [{
                    id: inlineChat_js_1.MENU_INLINE_CHAT_WIDGET_STATUS,
                    group: 'zzz',
                    order: 1,
                }, {
                    id: inlineChat_js_1.MENU_INLINE_CHAT_ZONE,
                    group: 'navigation',
                    when: inlineChat_js_1.CTX_INLINE_CHAT_CHANGE_HAS_DIFF,
                    order: 2
                }]
        });
    }
    runInlineChatCommand(_accessor, ctrl, _editor, hunkInfo) {
        ctrl.toggleDiff(hunkInfo);
    }
}
exports.ToggleDiffForChange = ToggleDiffForChange;
//#endregion
//#region --- VERSION 2
class AbstractInline2ChatAction extends editorExtensions_js_1.EditorAction2 {
    constructor(desc) {
        const massageMenu = (menu) => {
            if (Array.isArray(menu)) {
                for (const entry of menu) {
                    entry.when = contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_V2_ENABLED, entry.when);
                }
            }
            else if (menu) {
                menu.when = contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_V2_ENABLED, menu.when);
            }
        };
        if (Array.isArray(desc.menu)) {
            massageMenu(desc.menu);
        }
        else {
            massageMenu(desc.menu);
        }
        super({
            ...desc,
            category: AbstractInline2ChatAction.category,
            precondition: contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_V2_ENABLED, desc.precondition)
        });
    }
    runEditorCommand(accessor, editor, ..._args) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const logService = accessor.get(log_js_1.ILogService);
        let ctrl = inlineChatController_js_1.InlineChatController2.get(editor);
        if (!ctrl) {
            const { activeTextEditorControl } = editorService;
            if ((0, editorBrowser_js_1.isCodeEditor)(activeTextEditorControl)) {
                editor = activeTextEditorControl;
            }
            else if ((0, editorBrowser_js_1.isDiffEditor)(activeTextEditorControl)) {
                editor = activeTextEditorControl.getModifiedEditor();
            }
            ctrl = inlineChatController_js_1.InlineChatController2.get(editor);
        }
        if (!ctrl) {
            logService.warn('[IE] NO controller found for action', this.desc.id, editor.getModel()?.uri);
            return;
        }
        if (editor instanceof embeddedCodeEditorWidget_js_1.EmbeddedCodeEditorWidget) {
            editor = editor.getParentEditor();
        }
        if (!ctrl) {
            for (const diffEditor of accessor.get(codeEditorService_js_1.ICodeEditorService).listDiffEditors()) {
                if (diffEditor.getOriginalEditor() === editor || diffEditor.getModifiedEditor() === editor) {
                    if (diffEditor instanceof embeddedDiffEditorWidget_js_1.EmbeddedDiffEditorWidget) {
                        this.runEditorCommand(accessor, diffEditor.getParentEditor(), ..._args);
                    }
                }
            }
            return;
        }
        this.runInlineChatCommand(accessor, ctrl, editor, ..._args);
    }
}
AbstractInline2ChatAction.category = (0, nls_js_1.localize2)('cat', "Inline Chat");
class KeepOrUndoSessionAction extends AbstractInline2ChatAction {
    constructor(_keep, desc) {
        super(desc);
        this._keep = _keep;
    }
    async runInlineChatCommand(_accessor, ctrl, editor, ..._args) {
        if (this._keep) {
            await ctrl.acceptSession();
        }
        else {
            await ctrl.rejectSession();
        }
        if (editor.hasModel()) {
            editor.setSelection(editor.getSelection().collapseToStart());
        }
    }
}
class KeepSessionAction2 extends KeepOrUndoSessionAction {
    constructor() {
        super(true, {
            id: 'inlineChat2.keep',
            title: (0, nls_js_1.localize2)('Keep', "Keep"),
            f1: true,
            icon: codicons_js_1.Codicon.check,
            precondition: contextkey_js_1.ContextKeyExpr.and(inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE, chatEditingEditorContextKeys_js_1.ctxHasRequestInProgress.negate(), chatEditingEditorContextKeys_js_1.ctxHasEditorModification),
            keybinding: [{
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inputHasFocus, chatContextKeys_js_1.ChatContextKeys.inputHasText.negate()),
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                    primary: keyCodes_js_1.KeyCode.Enter
                }, {
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 10,
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Enter
                }],
            menu: [{
                    id: actions_js_1.MenuId.ChatEditorInlineExecute,
                    group: 'navigation',
                    order: 4,
                    when: contextkey_js_1.ContextKeyExpr.and(chatEditingEditorContextKeys_js_1.ctxHasRequestInProgress.negate(), chatEditingEditorContextKeys_js_1.ctxHasEditorModification, chatContextKeys_js_1.ChatContextKeys.inputHasText.toNegated()),
                }]
        });
    }
}
exports.KeepSessionAction2 = KeepSessionAction2;
class UndoAndCloseSessionAction2 extends KeepOrUndoSessionAction {
    constructor() {
        super(false, {
            id: 'inlineChat2.close',
            title: (0, nls_js_1.localize2)('close2', "Close"),
            f1: true,
            icon: codicons_js_1.Codicon.close,
            precondition: inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE,
            keybinding: [{
                    when: contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.and(editorContextKeys_js_1.EditorContextKeys.focus, chatEditingEditorContextKeys_js_1.ctxHasEditorModification.negate()), chatContextKeys_js_1.ChatContextKeys.inputHasFocus),
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
                    primary: keyCodes_js_1.KeyCode.Escape,
                }],
            menu: [{
                    id: actions_js_1.MenuId.ChatEditorInlineExecute,
                    group: 'navigation',
                    order: 100
                }]
        });
    }
}
exports.UndoAndCloseSessionAction2 = UndoAndCloseSessionAction2;
