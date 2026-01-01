"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttachContextAction = exports.AttachSearchResultAction = void 0;
exports.registerChatContextActions = registerChatContextActions;
const arrays_js_1 = require("../../../../../base/common/arrays.js");
const async_js_1 = require("../../../../../base/common/async.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../../base/common/network.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const types_js_1 = require("../../../../../base/common/types.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const range_js_1 = require("../../../../../editor/common/core/range.js");
const editorContextKeys_js_1 = require("../../../../../editor/common/editorContextKeys.js");
const resolverService_js_1 = require("../../../../../editor/common/services/resolverService.js");
const gotoSymbolQuickAccess_js_1 = require("../../../../../editor/contrib/quickAccess/browser/gotoSymbolQuickAccess.js");
const nls_js_1 = require("../../../../../nls.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const instantiation_js_1 = require("../../../../../platform/instantiation/common/instantiation.js");
const keybinding_js_1 = require("../../../../../platform/keybinding/common/keybinding.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const listService_js_1 = require("../../../../../platform/list/browser/listService.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const quickInput_js_1 = require("../../../../../platform/quickinput/common/quickInput.js");
const editorCommandsContext_js_1 = require("../../../../browser/parts/editor/editorCommandsContext.js");
const contextkeys_js_1 = require("../../../../common/contextkeys.js");
const editor_js_1 = require("../../../../common/editor.js");
const editorGroupsService_js_1 = require("../../../../services/editor/common/editorGroupsService.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
const files_js_2 = require("../../../files/common/files.js");
const inlineChat_js_1 = require("../../../inlineChat/common/inlineChat.js");
const anythingQuickAccess_js_1 = require("../../../search/browser/anythingQuickAccess.js");
const searchTreeCommon_js_1 = require("../../../search/browser/searchTreeModel/searchTreeCommon.js");
const symbolsQuickAccess_js_1 = require("../../../search/browser/symbolsQuickAccess.js");
const constants_js_1 = require("../../../search/common/constants.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const chatVariableEntries_js_1 = require("../../common/attachments/chatVariableEntries.js");
const constants_js_2 = require("../../common/constants.js");
const chat_js_1 = require("../chat.js");
const chatContextPickService_js_1 = require("../attachments/chatContextPickService.js");
const chatWidget_js_1 = require("../widget/chatWidget.js");
const chatImageUtils_js_1 = require("../chatImageUtils.js");
const promptFileActions_js_1 = require("../promptSyntax/promptFileActions.js");
const chatActions_js_1 = require("./chatActions.js");
function registerChatContextActions() {
    (0, actions_js_1.registerAction2)(AttachContextAction);
    (0, actions_js_1.registerAction2)(AttachFileToChatAction);
    (0, actions_js_1.registerAction2)(AttachFolderToChatAction);
    (0, actions_js_1.registerAction2)(AttachSelectionToChatAction);
    (0, actions_js_1.registerAction2)(AttachSearchResultAction);
    (0, promptFileActions_js_1.registerPromptActions)();
}
async function withChatView(accessor) {
    const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
    const lastFocusedWidget = chatWidgetService.lastFocusedWidget;
    if (!lastFocusedWidget || lastFocusedWidget.location === constants_js_2.ChatAgentLocation.Chat) {
        return chatWidgetService.revealWidget(); // only show chat view if we either have no chat view or its located in view container
    }
    return lastFocusedWidget;
}
class AttachResourceAction extends actions_js_1.Action2 {
    async run(accessor, ...args) {
        const instaService = accessor.get(instantiation_js_1.IInstantiationService);
        const widget = await instaService.invokeFunction(withChatView);
        if (!widget) {
            return;
        }
        return instaService.invokeFunction(this.runWithWidget.bind(this), widget, ...args);
    }
    _getResources(accessor, ...args) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const contexts = (0, editor_js_1.isEditorCommandsContext)(args[1]) ? this._getEditorResources(accessor, args) : Array.isArray(args[1]) ? args[1] : [args[0]];
        const files = [];
        for (const context of contexts) {
            let uri;
            if (uri_js_1.URI.isUri(context)) {
                uri = context;
            }
            else if ((0, searchTreeCommon_js_1.isSearchTreeFileMatch)(context)) {
                uri = context.resource;
            }
            else if ((0, searchTreeCommon_js_1.isSearchTreeMatch)(context)) {
                uri = context.parent().resource;
            }
            else if (!context && editorService.activeTextEditorControl) {
                uri = editor_js_1.EditorResourceAccessor.getCanonicalUri(editorService.activeEditor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
            }
            if (uri && [network_js_1.Schemas.file, network_js_1.Schemas.vscodeRemote, network_js_1.Schemas.untitled].includes(uri.scheme)) {
                files.push(uri);
            }
        }
        return files;
    }
    _getEditorResources(accessor, ...args) {
        const resolvedContext = (0, editorCommandsContext_js_1.resolveCommandsContext)(args, accessor.get(editorService_js_1.IEditorService), accessor.get(editorGroupsService_js_1.IEditorGroupsService), accessor.get(listService_js_1.IListService));
        return resolvedContext.groupedEditors
            .flatMap(groupedEditor => groupedEditor.editors)
            .map(editor => editor_js_1.EditorResourceAccessor.getCanonicalUri(editor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY }))
            .filter(uri => uri !== undefined);
    }
}
class AttachFileToChatAction extends AttachResourceAction {
    constructor() {
        super({
            id: AttachFileToChatAction.ID,
            title: (0, nls_js_1.localize2)('workbench.action.chat.attachFile.label', "Add File to Chat"),
            category: chatActions_js_1.CHAT_CATEGORY,
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
            f1: true,
            menu: [{
                    id: actions_js_1.MenuId.SearchContext,
                    group: 'z_chat',
                    order: 1,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, constants_js_1.SearchContext.FileMatchOrMatchFocusKey, constants_js_1.SearchContext.SearchResultHeaderFocused.negate()),
                }, {
                    id: actions_js_1.MenuId.ExplorerContext,
                    group: '5_chat',
                    order: 1,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, files_js_2.ExplorerFolderContext.negate(), contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.file), contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.vscodeRemote))),
                }, {
                    id: actions_js_1.MenuId.EditorTitleContext,
                    group: '2_chat',
                    order: 1,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.file), contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.vscodeRemote))),
                }, {
                    id: actions_js_1.MenuId.EditorContext,
                    group: '1_chat',
                    order: 2,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.file), contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.vscodeRemote), contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.untitled), contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.vscodeUserData)))
                }]
        });
    }
    async runWithWidget(accessor, widget, ...args) {
        const files = this._getResources(accessor, ...args);
        if (!files.length) {
            return;
        }
        if (widget) {
            widget.focusInput();
            for (const file of files) {
                widget.attachmentModel.addFile(file);
            }
        }
    }
}
AttachFileToChatAction.ID = 'workbench.action.chat.attachFile';
class AttachFolderToChatAction extends AttachResourceAction {
    constructor() {
        super({
            id: AttachFolderToChatAction.ID,
            title: (0, nls_js_1.localize2)('workbench.action.chat.attachFolder.label', "Add Folder to Chat"),
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: false,
            menu: {
                id: actions_js_1.MenuId.ExplorerContext,
                group: '5_chat',
                order: 1,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, files_js_2.ExplorerFolderContext, contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.file), contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.vscodeRemote)))
            }
        });
    }
    async runWithWidget(accessor, widget, ...args) {
        const folders = this._getResources(accessor, ...args);
        if (!folders.length) {
            return;
        }
        if (widget) {
            widget.focusInput();
            for (const folder of folders) {
                widget.attachmentModel.addFolder(folder);
            }
        }
    }
}
AttachFolderToChatAction.ID = 'workbench.action.chat.attachFolder';
class AttachSelectionToChatAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: AttachSelectionToChatAction.ID,
            title: (0, nls_js_1.localize2)('workbench.action.chat.attachSelection.label', "Add Selection to Chat"),
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: true,
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
            menu: {
                id: actions_js_1.MenuId.EditorContext,
                group: '1_chat',
                order: 1,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, editorContextKeys_js_1.EditorContextKeys.hasNonEmptySelection, contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.file), contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.vscodeRemote), contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.untitled), contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.vscodeUserData)))
            }
        });
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async run(accessor, ...args) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const widget = await accessor.get(instantiation_js_1.IInstantiationService).invokeFunction(withChatView);
        if (!widget) {
            return;
        }
        const [_, matches] = args;
        // If we have search matches, it means this is coming from the search widget
        if (matches && matches.length > 0) {
            const uris = new Map();
            for (const match of matches) {
                if ((0, searchTreeCommon_js_1.isSearchTreeFileMatch)(match)) {
                    uris.set(match.resource, undefined);
                }
                else {
                    const context = { uri: match._parent.resource, range: match._range };
                    const range = uris.get(context.uri);
                    if (!range ||
                        range.startLineNumber !== context.range.startLineNumber && range.endLineNumber !== context.range.endLineNumber) {
                        uris.set(context.uri, context.range);
                        widget.attachmentModel.addFile(context.uri, context.range);
                    }
                }
            }
            // Add the root files for all of the ones that didn't have a match
            for (const uri of uris) {
                const [resource, range] = uri;
                if (!range) {
                    widget.attachmentModel.addFile(resource);
                }
            }
        }
        else {
            const activeEditor = editorService.activeTextEditorControl;
            const activeUri = editor_js_1.EditorResourceAccessor.getCanonicalUri(editorService.activeEditor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
            if (activeEditor && activeUri && [network_js_1.Schemas.file, network_js_1.Schemas.vscodeRemote, network_js_1.Schemas.untitled].includes(activeUri.scheme)) {
                const selection = activeEditor.getSelection();
                if (selection) {
                    widget.focusInput();
                    const range = selection.isEmpty() ? new range_js_1.Range(selection.startLineNumber, 1, selection.startLineNumber + 1, 1) : selection;
                    widget.attachmentModel.addFile(activeUri, range);
                }
            }
        }
    }
}
AttachSelectionToChatAction.ID = 'workbench.action.chat.attachSelection';
class AttachSearchResultAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.insertSearchResults',
            title: (0, nls_js_1.localize2)('chat.insertSearchResults', 'Add Search Results to Chat'),
            category: chatActions_js_1.CHAT_CATEGORY,
            f1: false,
            menu: [{
                    id: actions_js_1.MenuId.SearchContext,
                    group: 'z_chat',
                    order: 3,
                    when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, constants_js_1.SearchContext.SearchResultHeaderFocused),
                }]
        });
    }
    async run(accessor) {
        const logService = accessor.get(log_js_1.ILogService);
        const widget = await accessor.get(instantiation_js_1.IInstantiationService).invokeFunction(withChatView);
        if (!widget) {
            logService.trace('InsertSearchResultAction: no chat view available');
            return;
        }
        const editor = widget.inputEditor;
        const originalRange = editor.getSelection() ?? editor.getModel()?.getFullModelRange().collapseToEnd();
        if (!originalRange) {
            logService.trace('InsertSearchResultAction: no selection');
            return;
        }
        let insertText = `#${AttachSearchResultAction.Name}`;
        const varRange = new range_js_1.Range(originalRange.startLineNumber, originalRange.startColumn, originalRange.endLineNumber, originalRange.startLineNumber + insertText.length);
        // check character before the start of the range. If it's not a space, add a space
        const model = editor.getModel();
        if (model && model.getValueInRange(new range_js_1.Range(originalRange.startLineNumber, originalRange.startColumn - 1, originalRange.startLineNumber, originalRange.startColumn)) !== ' ') {
            insertText = ' ' + insertText;
        }
        const success = editor.executeEdits('chatInsertSearch', [{ range: varRange, text: insertText + ' ' }]);
        if (!success) {
            logService.trace(`InsertSearchResultAction: failed to insert "${insertText}"`);
            return;
        }
    }
}
exports.AttachSearchResultAction = AttachSearchResultAction;
AttachSearchResultAction.Name = 'searchResults';
function isIContextPickItemItem(obj) {
    return ((0, types_js_1.isObject)(obj)
        && typeof obj.kind === 'string'
        && obj.kind === 'contextPick');
}
function isIGotoSymbolQuickPickItem(obj) {
    return ((0, types_js_1.isObject)(obj)
        && typeof obj.symbolName === 'string'
        && !!obj.uri
        && !!obj.range);
}
function isIQuickPickItemWithResource(obj) {
    return ((0, types_js_1.isObject)(obj)
        && uri_js_1.URI.isUri(obj.resource));
}
class AttachContextAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.chat.attachContext',
            title: (0, nls_js_1.localize2)('workbench.action.chat.attachContext.label.2', "Add Context..."),
            icon: codicons_js_1.Codicon.attach,
            category: chatActions_js_1.CHAT_CATEGORY,
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.inChatInput, chatContextKeys_js_1.ChatContextKeys.location.isEqualTo(constants_js_2.ChatAgentLocation.Chat)),
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Slash,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            },
            menu: {
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(chatContextKeys_js_1.ChatContextKeys.location.isEqualTo(constants_js_2.ChatAgentLocation.Chat), contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.location.isEqualTo(constants_js_2.ChatAgentLocation.EditorInline), inlineChat_js_1.CTX_INLINE_CHAT_V2_ENABLED)), contextkey_js_1.ContextKeyExpr.or(chatContextKeys_js_1.ChatContextKeys.lockedToCodingAgent.negate(), chatContextKeys_js_1.ChatContextKeys.agentSupportsAttachments)),
                id: actions_js_1.MenuId.ChatInputAttachmentToolbar,
                group: 'navigation',
                order: 3
            },
        });
    }
    async run(accessor, ...args) {
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        const widgetService = accessor.get(chat_js_1.IChatWidgetService);
        const contextKeyService = accessor.get(contextkey_js_1.IContextKeyService);
        const keybindingService = accessor.get(keybinding_js_1.IKeybindingService);
        const contextPickService = accessor.get(chatContextPickService_js_1.IChatContextPickService);
        const context = args[0];
        const widget = context?.widget ?? widgetService.lastFocusedWidget;
        if (!widget) {
            return;
        }
        const quickPickItems = [];
        for (const item of contextPickService.items) {
            if (item.isEnabled && !await item.isEnabled(widget)) {
                continue;
            }
            quickPickItems.push({
                kind: 'contextPick',
                item,
                label: item.label,
                iconClass: themables_js_1.ThemeIcon.asClassName(item.icon),
                keybinding: item.commandId ? keybindingService.lookupKeybinding(item.commandId, contextKeyService) : undefined,
            });
        }
        instantiationService.invokeFunction(this._show.bind(this), widget, quickPickItems, context?.placeholder);
    }
    _show(accessor, widget, additionPicks, placeholder) {
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const quickChatService = accessor.get(chat_js_1.IQuickChatService);
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        const commandService = accessor.get(commands_js_1.ICommandService);
        const providerOptions = {
            filter: (pick) => {
                if (isIQuickPickItemWithResource(pick) && pick.resource) {
                    return instantiationService.invokeFunction(accessor => (0, constants_js_2.isSupportedChatFileScheme)(accessor, pick.resource.scheme));
                }
                return true;
            },
            additionPicks,
            handleAccept: async (item, isBackgroundAccept) => {
                if (isIContextPickItemItem(item)) {
                    let isDone = true;
                    if (item.item.type === 'valuePick') {
                        this._handleContextPick(item.item, widget);
                    }
                    else if (item.item.type === 'pickerPick') {
                        isDone = await this._handleContextPickerItem(quickInputService, commandService, item.item, widget);
                    }
                    if (!isDone) {
                        // restart picker when sub-picker didn't return anything
                        instantiationService.invokeFunction(this._show.bind(this), widget, additionPicks, placeholder);
                        return;
                    }
                }
                else {
                    instantiationService.invokeFunction(this._handleQPPick.bind(this), widget, isBackgroundAccept, item);
                }
                if ((0, chatWidget_js_1.isQuickChat)(widget)) {
                    quickChatService.open();
                }
            }
        };
        quickInputService.quickAccess.show('', {
            enabledProviderPrefixes: [
                anythingQuickAccess_js_1.AnythingQuickAccessProvider.PREFIX,
                symbolsQuickAccess_js_1.SymbolsQuickAccessProvider.PREFIX,
                gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider.PREFIX
            ],
            placeholder: placeholder ?? (0, nls_js_1.localize)('chatContext.attach.placeholder', 'Search attachments'),
            providerOptions,
        });
    }
    async _handleQPPick(accessor, widget, isInBackground, pick) {
        const fileService = accessor.get(files_js_1.IFileService);
        const textModelService = accessor.get(resolverService_js_1.ITextModelService);
        const toAttach = [];
        if (isIQuickPickItemWithResource(pick) && pick.resource) {
            if (/\.(png|jpg|jpeg|bmp|gif|tiff)$/i.test(pick.resource.path)) {
                // checks if the file is an image
                if (uri_js_1.URI.isUri(pick.resource)) {
                    // read the image and attach a new file context.
                    const readFile = await fileService.readFile(pick.resource);
                    const resizedImage = await (0, chatImageUtils_js_1.resizeImage)(readFile.value.buffer);
                    toAttach.push({
                        id: pick.resource.toString(),
                        name: pick.label,
                        fullName: pick.label,
                        value: resizedImage,
                        kind: 'image',
                        references: [{ reference: pick.resource, kind: 'reference' }]
                    });
                }
            }
            else {
                let omittedState = chatVariableEntries_js_1.OmittedState.NotOmitted;
                try {
                    const createdModel = await textModelService.createModelReference(pick.resource);
                    createdModel.dispose();
                }
                catch {
                    omittedState = chatVariableEntries_js_1.OmittedState.Full;
                }
                toAttach.push({
                    kind: 'file',
                    id: pick.resource.toString(),
                    value: pick.resource,
                    name: pick.label,
                    omittedState
                });
            }
        }
        else if (isIGotoSymbolQuickPickItem(pick) && pick.uri && pick.range) {
            toAttach.push({
                kind: 'generic',
                id: JSON.stringify({ uri: pick.uri, range: pick.range.decoration }),
                value: { uri: pick.uri, range: pick.range.decoration },
                fullName: pick.label,
                name: pick.symbolName,
            });
        }
        widget.attachmentModel.addContext(...toAttach);
        if (!isInBackground) {
            // Set focus back into the input once the user is done attaching items
            // so that the user can start typing their message
            widget.focusInput();
        }
    }
    async _handleContextPick(item, widget) {
        const value = await item.asAttachment(widget);
        if (Array.isArray(value)) {
            widget.attachmentModel.addContext(...value);
        }
        else if (value) {
            widget.attachmentModel.addContext(value);
        }
    }
    async _handleContextPickerItem(quickInputService, commandService, item, widget) {
        const pickerConfig = item.asPicker(widget);
        const store = new lifecycle_js_1.DisposableStore();
        const goBackItem = {
            label: (0, nls_js_1.localize)('goBack', 'Go back ↩'),
            alwaysShow: true
        };
        const configureItem = pickerConfig.configure ? {
            label: pickerConfig.configure.label,
            commandId: pickerConfig.configure.commandId,
            alwaysShow: true
        } : undefined;
        const extraPicks = [{ type: 'separator' }];
        if (configureItem) {
            extraPicks.push(configureItem);
        }
        extraPicks.push(goBackItem);
        const qp = store.add(quickInputService.createQuickPick({ useSeparators: true }));
        const cts = new cancellation_js_1.CancellationTokenSource();
        store.add(qp.onDidHide(() => cts.cancel()));
        store.add((0, lifecycle_js_1.toDisposable)(() => cts.dispose(true)));
        qp.placeholder = pickerConfig.placeholder;
        qp.matchOnDescription = true;
        qp.matchOnDetail = true;
        // qp.ignoreFocusOut = true;
        qp.canAcceptInBackground = true;
        qp.busy = true;
        qp.show();
        if ((0, async_js_1.isThenable)(pickerConfig.picks)) {
            const items = await (pickerConfig.picks.then(value => {
                return [].concat(value, extraPicks);
            }));
            qp.items = items;
            qp.busy = false;
        }
        else {
            const query = (0, observable_js_1.observableValue)('attachContext.query', qp.value);
            store.add(qp.onDidChangeValue(() => query.set(qp.value, undefined)));
            const picksObservable = pickerConfig.picks(query, cts.token);
            store.add((0, observable_js_1.autorun)(reader => {
                const { busy, picks } = picksObservable.read(reader);
                qp.items = [].concat(picks, extraPicks);
                qp.busy = busy;
            }));
        }
        if (cts.token.isCancellationRequested) {
            pickerConfig.dispose?.();
            return true; // picker got hidden already
        }
        const defer = new async_js_1.DeferredPromise();
        const addPromises = [];
        store.add(qp.onDidAccept(async (e) => {
            const noop = 'noop';
            const [selected] = qp.selectedItems;
            if ((0, chatContextPickService_js_1.isChatContextPickerPickItem)(selected)) {
                const attachment = selected.asAttachment();
                if (!attachment || attachment === noop) {
                    return;
                }
                if ((0, async_js_1.isThenable)(attachment)) {
                    addPromises.push(attachment.then(v => {
                        if (v !== noop) {
                            widget.attachmentModel.addContext(...(0, arrays_js_1.asArray)(v));
                        }
                    }));
                }
                else {
                    widget.attachmentModel.addContext(...(0, arrays_js_1.asArray)(attachment));
                }
            }
            if (selected === goBackItem) {
                if (pickerConfig.goBack?.()) {
                    // Custom goBack handled the navigation, stay in the picker
                    return; // Don't complete, keep picker open
                }
                // Default behavior: go back to main picker
                defer.complete(false);
            }
            if (selected === configureItem) {
                defer.complete(true);
                commandService.executeCommand(configureItem.commandId);
            }
            if (!e.inBackground) {
                defer.complete(true);
            }
        }));
        store.add(qp.onDidHide(() => {
            defer.complete(true);
            pickerConfig.dispose?.();
        }));
        try {
            const result = await defer.p;
            qp.busy = true; // if still visible
            await Promise.all(addPromises);
            return result;
        }
        finally {
            store.dispose();
        }
    }
}
exports.AttachContextAction = AttachContextAction;
