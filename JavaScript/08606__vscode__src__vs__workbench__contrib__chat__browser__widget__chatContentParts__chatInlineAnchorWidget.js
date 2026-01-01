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
var _a, _b, _c, _d, _e, _f, _g;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InlineAnchorWidget = void 0;
exports.renderFileWidgets = renderFileWidgets;
require("./media/chatInlineAnchorWidget.css");
const dom = __importStar(require("../../../../../../base/browser/dom.js"));
const mouseEvent_js_1 = require("../../../../../../base/browser/mouseEvent.js");
const hoverDelegateFactory_js_1 = require("../../../../../../base/browser/ui/hover/hoverDelegateFactory.js");
const keyCodes_js_1 = require("../../../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const codeEditorService_js_1 = require("../../../../../../editor/browser/services/codeEditorService.js");
const editorContextKeys_js_1 = require("../../../../../../editor/common/editorContextKeys.js");
const languages_js_1 = require("../../../../../../editor/common/languages.js");
const getIconClasses_js_1 = require("../../../../../../editor/common/services/getIconClasses.js");
const goToCommands_js_1 = require("../../../../../../editor/contrib/gotoSymbol/browser/goToCommands.js");
const nls = __importStar(require("../../../../../../nls.js"));
const menuEntryActionViewItem_js_1 = require("../../../../../../platform/actions/browser/menuEntryActionViewItem.js");
const actions_js_1 = require("../../../../../../platform/actions/common/actions.js");
const clipboardService_js_1 = require("../../../../../../platform/clipboard/common/clipboardService.js");
const commands_js_1 = require("../../../../../../platform/commands/common/commands.js");
const files_js_1 = require("../../../../../../platform/files/common/files.js");
const instantiation_js_1 = require("../../../../../../platform/instantiation/common/instantiation.js");
const keybindingsRegistry_js_1 = require("../../../../../../platform/keybinding/common/keybindingsRegistry.js");
const themeService_js_1 = require("../../../../../../platform/theme/common/themeService.js");
const dnd_js_1 = require("../../../../../browser/dnd.js");
const contextkeys_js_1 = require("../../../../../common/contextkeys.js");
const editorService_js_1 = require("../../../../../services/editor/common/editorService.js");
const files_js_2 = require("../../../../files/common/files.js");
const chat_js_1 = require("../../chat.js");
const chatAttachmentWidgets_js_1 = require("../../attachments/chatAttachmentWidgets.js");
const chatMarkdownAnchorService_js_1 = require("./chatMarkdownAnchorService.js");
function renderFileWidgets(element, instantiationService, chatMarkdownAnchorService, disposables) {
    // eslint-disable-next-line no-restricted-syntax
    const links = element.querySelectorAll('a');
    links.forEach(a => {
        // Empty link text -> render file widget
        if (!a.textContent?.trim()) {
            const href = a.getAttribute('data-href');
            const uri = href ? uri_js_1.URI.parse(href) : undefined;
            if (uri?.scheme) {
                const widget = instantiationService.createInstance(InlineAnchorWidget, a, { kind: 'inlineReference', inlineReference: uri });
                disposables.add(chatMarkdownAnchorService.register(widget));
                disposables.add(widget);
            }
        }
    });
}
class InlineAnchorWidget extends lifecycle_js_1.Disposable {
    constructor(element, inlineReference, originalContextKeyService, contextMenuService, fileService, hoverService, instantiationService, labelService, languageService, menuService, modelService, telemetryService, themeService, notebookDocumentService) {
        super();
        this.element = element;
        this.inlineReference = inlineReference;
        this.notebookDocumentService = notebookDocumentService;
        // TODO: Make sure we handle updates from an inlineReference being `resolved` late
        this.data = 'uri' in inlineReference.inlineReference
            ? inlineReference.inlineReference
            : 'name' in inlineReference.inlineReference
                ? { kind: 'symbol', symbol: inlineReference.inlineReference }
                : { uri: inlineReference.inlineReference };
        const contextKeyService = this._register(originalContextKeyService.createScoped(element));
        this._chatResourceContext = chatAttachmentWidgets_js_1.chatAttachmentResourceContextKey.bindTo(contextKeyService);
        element.classList.add(InlineAnchorWidget.className, 'show-file-icons');
        let iconText;
        let iconClasses;
        let location;
        let updateContextKeys;
        if (this.data.kind === 'symbol') {
            const symbol = this.data.symbol;
            location = this.data.symbol.location;
            iconText = [this.data.symbol.name];
            iconClasses = ['codicon', ...(0, getIconClasses_js_1.getIconClasses)(modelService, languageService, undefined, undefined, languages_js_1.SymbolKinds.toIcon(symbol.kind))];
            this._store.add(instantiationService.invokeFunction(accessor => (0, chatAttachmentWidgets_js_1.hookUpSymbolAttachmentDragAndContextMenu)(accessor, element, contextKeyService, { value: symbol.location, name: symbol.name, kind: symbol.kind }, actions_js_1.MenuId.ChatInlineSymbolAnchorContext)));
        }
        else {
            location = this.data;
            const filePathLabel = labelService.getUriBasenameLabel(location.uri);
            if (location.range && this.data.kind !== 'symbol') {
                const suffix = location.range.startLineNumber === location.range.endLineNumber
                    ? `:${location.range.startLineNumber}`
                    : `:${location.range.startLineNumber}-${location.range.endLineNumber}`;
                iconText = [filePathLabel, dom.$('span.label-suffix', undefined, suffix)];
            }
            else if (location.uri.scheme === 'vscode-notebook-cell' && this.data.kind !== 'symbol') {
                iconText = [`${filePathLabel} • cell${this.getCellIndex(location.uri)}`];
            }
            else {
                iconText = [filePathLabel];
            }
            let fileKind = location.uri.path.endsWith('/') ? files_js_1.FileKind.FOLDER : files_js_1.FileKind.FILE;
            const recomputeIconClasses = () => (0, getIconClasses_js_1.getIconClasses)(modelService, languageService, location.uri, fileKind, fileKind === files_js_1.FileKind.FOLDER && !themeService.getFileIconTheme().hasFolderIcons ? themeService_js_1.FolderThemeIcon : undefined);
            iconClasses = recomputeIconClasses();
            const refreshIconClasses = () => {
                iconEl.classList.remove(...iconClasses);
                iconClasses = recomputeIconClasses();
                iconEl.classList.add(...iconClasses);
            };
            this._register(themeService.onDidFileIconThemeChange(() => {
                refreshIconClasses();
            }));
            const isFolderContext = files_js_2.ExplorerFolderContext.bindTo(contextKeyService);
            fileService.stat(location.uri)
                .then(stat => {
                isFolderContext.set(stat.isDirectory);
                if (stat.isDirectory) {
                    fileKind = files_js_1.FileKind.FOLDER;
                    refreshIconClasses();
                }
            })
                .catch(() => { });
            // Context menu
            this._register(dom.addDisposableListener(element, dom.EventType.CONTEXT_MENU, async (domEvent) => {
                const event = new mouseEvent_js_1.StandardMouseEvent(dom.getWindow(domEvent), domEvent);
                dom.EventHelper.stop(domEvent, true);
                try {
                    await updateContextKeys?.();
                }
                catch (e) {
                    console.error(e);
                }
                if (this._store.isDisposed) {
                    return;
                }
                contextMenuService.showContextMenu({
                    contextKeyService,
                    getAnchor: () => event,
                    getActions: () => {
                        const menu = menuService.getMenuActions(actions_js_1.MenuId.ChatInlineResourceAnchorContext, contextKeyService, { arg: location.uri });
                        return (0, menuEntryActionViewItem_js_1.getFlatContextMenuActions)(menu);
                    },
                });
            }));
            // Add line range label for screen readers
            if (location.range) {
                if (location.range.startLineNumber === location.range.endLineNumber) {
                    element.setAttribute('aria-label', nls.localize('chat.inlineAnchor.ariaLabel.line', "{0} line {1}", filePathLabel, location.range.startLineNumber));
                }
                else {
                    element.setAttribute('aria-label', nls.localize('chat.inlineAnchor.ariaLabel.range', "{0} lines {1} to {2}", filePathLabel, location.range.startLineNumber, location.range.endLineNumber));
                }
            }
        }
        const resourceContextKey = this._register(new contextkeys_js_1.ResourceContextKey(contextKeyService, fileService, languageService, modelService));
        resourceContextKey.set(location.uri);
        this._chatResourceContext.set(location.uri.toString());
        const iconEl = dom.$('span.icon');
        iconEl.classList.add(...iconClasses);
        element.replaceChildren(iconEl, dom.$('span.icon-label', {}, ...iconText));
        const fragment = location.range ? `${location.range.startLineNumber},${location.range.startColumn}` : '';
        element.setAttribute('data-href', (fragment ? location.uri.with({ fragment }) : location.uri).toString());
        // Hover
        const relativeLabel = labelService.getUriLabel(location.uri, { relative: true });
        this._register(hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('element'), element, relativeLabel));
        // Drag and drop
        if (this.data.kind !== 'symbol') {
            element.draggable = true;
            this._register(dom.addDisposableListener(element, 'dragstart', e => {
                const stat = {
                    resource: location.uri,
                    selection: location.range,
                };
                instantiationService.invokeFunction(accessor => (0, dnd_js_1.fillEditorsDragData)(accessor, [stat], e));
                e.dataTransfer?.setDragImage(element, 0, 0);
            }));
        }
    }
    getHTMLElement() {
        return this.element;
    }
    getCellIndex(location) {
        const notebook = this.notebookDocumentService.getNotebook(location);
        const index = notebook?.getCellIndex(location) ?? -1;
        return index >= 0 ? ` ${index + 1}` : '';
    }
}
exports.InlineAnchorWidget = InlineAnchorWidget;
InlineAnchorWidget.className = 'chat-inline-anchor-widget';
//#region Resource context menu
(0, actions_js_1.registerAction2)((_a = class AddFileToChatAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: _a.id,
                title: nls.localize2('actions.attach.label', "Add File to Chat"),
                menu: [{
                        id: actions_js_1.MenuId.ChatInlineResourceAnchorContext,
                        group: 'chat',
                        order: 1,
                        when: files_js_2.ExplorerFolderContext.negate(),
                    }]
            });
        }
        async run(accessor, resource) {
            const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
            const widget = chatWidgetService.lastFocusedWidget;
            if (widget) {
                widget.attachmentModel.addFile(resource);
            }
        }
    },
    _a.id = 'chat.inlineResourceAnchor.addFileToChat',
    _a));
//#endregion
//#region Resource keybindings
(0, actions_js_1.registerAction2)((_b = class CopyResourceAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: _b.id,
                title: nls.localize2('actions.copy.label', "Copy"),
                f1: false,
                precondition: chatAttachmentWidgets_js_1.chatAttachmentResourceContextKey,
                keybinding: {
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyC,
                }
            });
        }
        async run(accessor) {
            const chatWidgetService = accessor.get(chatMarkdownAnchorService_js_1.IChatMarkdownAnchorService);
            const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
            const anchor = chatWidgetService.lastFocusedAnchor;
            if (!anchor) {
                return;
            }
            // TODO: we should also write out the standard mime types so that external programs can use them
            // like how `fillEditorsDragData` works but without having an event to work with.
            const resource = anchor.data.kind === 'symbol' ? anchor.data.symbol.location.uri : anchor.data.uri;
            clipboardService.writeResources([resource]);
        }
    },
    _b.id = 'chat.inlineResourceAnchor.copyResource',
    _b));
(0, actions_js_1.registerAction2)((_c = class OpenToSideResourceAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: _c.id,
                title: nls.localize2('actions.openToSide.label', "Open to the Side"),
                f1: false,
                precondition: chatAttachmentWidgets_js_1.chatAttachmentResourceContextKey,
                keybinding: {
                    weight: keybindingsRegistry_js_1.KeybindingWeight.ExternalExtension + 2,
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Enter,
                    mac: {
                        primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.Enter
                    },
                },
                menu: [actions_js_1.MenuId.ChatInlineSymbolAnchorContext, actions_js_1.MenuId.ChatInputSymbolAttachmentContext].map(id => ({
                    id: id,
                    group: 'navigation',
                    order: 1
                }))
            });
        }
        async run(accessor, arg) {
            const editorService = accessor.get(editorService_js_1.IEditorService);
            const target = this.getTarget(accessor, arg);
            if (!target) {
                return;
            }
            const input = uri_js_1.URI.isUri(target)
                ? { resource: target }
                : {
                    resource: target.uri, options: {
                        selection: {
                            startColumn: target.range.startColumn,
                            startLineNumber: target.range.startLineNumber,
                        }
                    }
                };
            await editorService.openEditors([input], editorService_js_1.SIDE_GROUP);
        }
        getTarget(accessor, arg) {
            const chatWidgetService = accessor.get(chatMarkdownAnchorService_js_1.IChatMarkdownAnchorService);
            if (arg) {
                return arg;
            }
            const anchor = chatWidgetService.lastFocusedAnchor;
            if (!anchor) {
                return undefined;
            }
            return anchor.data.kind === 'symbol' ? anchor.data.symbol.location : anchor.data.uri;
        }
    },
    _c.id = 'chat.inlineResourceAnchor.openToSide',
    _c));
//#endregion
//#region Symbol context menu
(0, actions_js_1.registerAction2)((_d = class GoToDefinitionAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: _d.id,
                title: {
                    ...nls.localize2('actions.goToDecl.label', "Go to Definition"),
                    mnemonicTitle: nls.localize({ key: 'miGotoDefinition', comment: ['&& denotes a mnemonic'] }, "Go to &&Definition"),
                },
                menu: [actions_js_1.MenuId.ChatInlineSymbolAnchorContext, actions_js_1.MenuId.ChatInputSymbolAttachmentContext].map(id => ({
                    id,
                    group: '4_symbol_nav',
                    order: 1.1,
                    when: editorContextKeys_js_1.EditorContextKeys.hasDefinitionProvider,
                }))
            });
        }
        async run(accessor, location) {
            const editorService = accessor.get(codeEditorService_js_1.ICodeEditorService);
            const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
            await openEditorWithSelection(editorService, location);
            const action = new goToCommands_js_1.DefinitionAction({ openToSide: false, openInPeek: false, muteMessage: true }, { title: { value: '', original: '' }, id: '', precondition: undefined });
            return instantiationService.invokeFunction(accessor => action.run(accessor));
        }
    },
    _d.id = 'chat.inlineSymbolAnchor.goToDefinition',
    _d));
async function openEditorWithSelection(editorService, location) {
    await editorService.openCodeEditor({
        resource: location.uri, options: {
            selection: {
                startColumn: location.range.startColumn,
                startLineNumber: location.range.startLineNumber,
            }
        }
    }, null);
}
async function runGoToCommand(accessor, command, location) {
    const editorService = accessor.get(codeEditorService_js_1.ICodeEditorService);
    const commandService = accessor.get(commands_js_1.ICommandService);
    await openEditorWithSelection(editorService, location);
    return commandService.executeCommand(command);
}
(0, actions_js_1.registerAction2)((_e = class GoToTypeDefinitionsAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: _e.id,
                title: {
                    ...nls.localize2('goToTypeDefinitions.label', "Go to Type Definitions"),
                    mnemonicTitle: nls.localize({ key: 'miGotoTypeDefinition', comment: ['&& denotes a mnemonic'] }, "Go to &&Type Definitions"),
                },
                menu: [actions_js_1.MenuId.ChatInlineSymbolAnchorContext, actions_js_1.MenuId.ChatInputSymbolAttachmentContext].map(id => ({
                    id,
                    group: '4_symbol_nav',
                    order: 1.1,
                    when: editorContextKeys_js_1.EditorContextKeys.hasTypeDefinitionProvider,
                })),
            });
        }
        async run(accessor, location) {
            await runGoToCommand(accessor, 'editor.action.goToTypeDefinition', location);
        }
    },
    _e.id = 'chat.inlineSymbolAnchor.goToTypeDefinitions',
    _e));
(0, actions_js_1.registerAction2)((_f = class GoToImplementations extends actions_js_1.Action2 {
        constructor() {
            super({
                id: _f.id,
                title: {
                    ...nls.localize2('goToImplementations.label', "Go to Implementations"),
                    mnemonicTitle: nls.localize({ key: 'miGotoImplementations', comment: ['&& denotes a mnemonic'] }, "Go to &&Implementations"),
                },
                menu: [actions_js_1.MenuId.ChatInlineSymbolAnchorContext, actions_js_1.MenuId.ChatInputSymbolAttachmentContext].map(id => ({
                    id,
                    group: '4_symbol_nav',
                    order: 1.2,
                    when: editorContextKeys_js_1.EditorContextKeys.hasImplementationProvider,
                })),
            });
        }
        async run(accessor, location) {
            await runGoToCommand(accessor, 'editor.action.goToImplementation', location);
        }
    },
    _f.id = 'chat.inlineSymbolAnchor.goToImplementations',
    _f));
(0, actions_js_1.registerAction2)((_g = class GoToReferencesAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: _g.id,
                title: {
                    ...nls.localize2('goToReferences.label', "Go to References"),
                    mnemonicTitle: nls.localize({ key: 'miGotoReference', comment: ['&& denotes a mnemonic'] }, "Go to &&References"),
                },
                menu: [actions_js_1.MenuId.ChatInlineSymbolAnchorContext, actions_js_1.MenuId.ChatInputSymbolAttachmentContext].map(id => ({
                    id,
                    group: '4_symbol_nav',
                    order: 1.3,
                    when: editorContextKeys_js_1.EditorContextKeys.hasReferenceProvider,
                })),
            });
        }
        async run(accessor, location) {
            await runGoToCommand(accessor, 'editor.action.goToReferences', location);
        }
    },
    _g.id = 'chat.inlineSymbolAnchor.goToReferences',
    _g));
//#endregion
