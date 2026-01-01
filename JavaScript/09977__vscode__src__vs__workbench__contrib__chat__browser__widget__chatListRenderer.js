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
exports.ChatVoteDownButton = exports.ChatListDelegate = exports.ChatListItemRenderer = void 0;
const dom = __importStar(require("../../../../../base/browser/dom.js"));
const formattedTextRenderer_js_1 = require("../../../../../base/browser/formattedTextRenderer.js");
const keyboardEvent_js_1 = require("../../../../../base/browser/keyboardEvent.js");
const aria_js_1 = require("../../../../../base/browser/ui/aria/aria.js");
const dropdownActionViewItem_js_1 = require("../../../../../base/browser/ui/dropdown/dropdownActionViewItem.js");
const hoverDelegateFactory_js_1 = require("../../../../../base/browser/ui/hover/hoverDelegateFactory.js");
const arrays_js_1 = require("../../../../../base/common/arrays.js");
const arraysFind_js_1 = require("../../../../../base/common/arraysFind.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const errorMessage_js_1 = require("../../../../../base/common/errorMessage.js");
const errors_js_1 = require("../../../../../base/common/errors.js");
const event_js_1 = require("../../../../../base/common/event.js");
const htmlContent_js_1 = require("../../../../../base/common/htmlContent.js");
const iterator_js_1 = require("../../../../../base/common/iterator.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const map_js_1 = require("../../../../../base/common/map.js");
const network_js_1 = require("../../../../../base/common/network.js");
const numbers_js_1 = require("../../../../../base/common/numbers.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const nls_js_1 = require("../../../../../nls.js");
const menuEntryActionViewItem_js_1 = require("../../../../../platform/actions/browser/menuEntryActionViewItem.js");
const toolbar_js_1 = require("../../../../../platform/actions/browser/toolbar.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const serviceCollection_js_1 = require("../../../../../platform/instantiation/common/serviceCollection.js");
const theme_js_1 = require("../../../../../platform/theme/common/theme.js");
const cellActionView_js_1 = require("../../../notebook/browser/view/cellParts/cellActionView.js");
const annotations_js_1 = require("../../common/widget/annotations.js");
const chat_js_1 = require("../../common/chat.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const chatParserTypes_js_1 = require("../../common/requestParser/chatParserTypes.js");
const chatService_js_1 = require("../../common/chatService/chatService.js");
const chatSessionsService_js_1 = require("../../common/chatSessionsService.js");
const chatUri_js_1 = require("../../common/model/chatUri.js");
const chatViewModel_js_1 = require("../../common/model/chatViewModel.js");
const chatWordCounter_js_1 = require("../../common/model/chatWordCounter.js");
const codeBlockModelCollection_js_1 = require("../../common/widget/codeBlockModelCollection.js");
const constants_js_1 = require("../../common/constants.js");
const chatTitleActions_js_1 = require("../actions/chatTitleActions.js");
const chatAgentHover_js_1 = require("./chatAgentHover.js");
const chatContentMarkdownRenderer_js_1 = require("./chatContentMarkdownRenderer.js");
const chatAgentCommandContentPart_js_1 = require("./chatContentParts/chatAgentCommandContentPart.js");
const chatAnonymousRateLimitedPart_js_1 = require("./chatContentParts/chatAnonymousRateLimitedPart.js");
const chatAttachmentsContentPart_js_1 = require("./chatContentParts/chatAttachmentsContentPart.js");
const chatChangesSummaryPart_js_1 = require("./chatContentParts/chatChangesSummaryPart.js");
const chatCodeCitationContentPart_js_1 = require("./chatContentParts/chatCodeCitationContentPart.js");
const chatCommandContentPart_js_1 = require("./chatContentParts/chatCommandContentPart.js");
const chatConfirmationContentPart_js_1 = require("./chatContentParts/chatConfirmationContentPart.js");
const chatContentCodePools_js_1 = require("./chatContentParts/chatContentCodePools.js");
const chatElicitationContentPart_js_1 = require("./chatContentParts/chatElicitationContentPart.js");
const chatErrorConfirmationPart_js_1 = require("./chatContentParts/chatErrorConfirmationPart.js");
const chatErrorContentPart_js_1 = require("./chatContentParts/chatErrorContentPart.js");
const chatExtensionsContentPart_js_1 = require("./chatContentParts/chatExtensionsContentPart.js");
const chatMarkdownContentPart_js_1 = require("./chatContentParts/chatMarkdownContentPart.js");
const chatMcpServersInteractionContentPart_js_1 = require("./chatContentParts/chatMcpServersInteractionContentPart.js");
const chatMultiDiffContentPart_js_1 = require("./chatContentParts/chatMultiDiffContentPart.js");
const chatProgressContentPart_js_1 = require("./chatContentParts/chatProgressContentPart.js");
const chatPullRequestContentPart_js_1 = require("./chatContentParts/chatPullRequestContentPart.js");
const chatQuotaExceededPart_js_1 = require("./chatContentParts/chatQuotaExceededPart.js");
const chatReferencesContentPart_js_1 = require("./chatContentParts/chatReferencesContentPart.js");
const chatTaskContentPart_js_1 = require("./chatContentParts/chatTaskContentPart.js");
const chatTextEditContentPart_js_1 = require("./chatContentParts/chatTextEditContentPart.js");
const chatThinkingContentPart_js_1 = require("./chatContentParts/chatThinkingContentPart.js");
const chatTreeContentPart_js_1 = require("./chatContentParts/chatTreeContentPart.js");
const chatToolInvocationPart_js_1 = require("./chatContentParts/toolInvocationParts/chatToolInvocationPart.js");
const chatMarkdownDecorationsRenderer_js_1 = require("./chatContentParts/chatMarkdownDecorationsRenderer.js");
const codeBlockPart_js_1 = require("./chatContentParts/codeBlockPart.js");
const $ = dom.$;
const COPILOT_USERNAME = 'GitHub Copilot';
const forceVerboseLayoutTracing = false;
const mostRecentResponseClassName = 'chat-most-recent-response';
class ChatListItemRenderer extends lifecycle_js_1.Disposable {
    constructor(editorOptions, rendererOptions, delegate, codeBlockModelCollection, overflowWidgetsDomNode, viewModel, instantiationService, configService, logService, contextKeyService, themeService, commandService, hoverService, chatWidgetService, chatEntitlementService) {
        super();
        this.rendererOptions = rendererOptions;
        this.delegate = delegate;
        this.codeBlockModelCollection = codeBlockModelCollection;
        this.viewModel = viewModel;
        this.instantiationService = instantiationService;
        this.configService = configService;
        this.logService = logService;
        this.contextKeyService = contextKeyService;
        this.themeService = themeService;
        this.commandService = commandService;
        this.hoverService = hoverService;
        this.chatWidgetService = chatWidgetService;
        this.chatEntitlementService = chatEntitlementService;
        this.codeBlocksByResponseId = new Map();
        this.codeBlocksByEditorUri = new map_js_1.ResourceMap();
        this.fileTreesByResponseId = new Map();
        this.focusedFileTreesByResponseId = new Map();
        this.templateDataByRequestId = new Map();
        this._onDidClickFollowup = this._register(new event_js_1.Emitter());
        this.onDidClickFollowup = this._onDidClickFollowup.event;
        this._onDidClickRerunWithAgentOrCommandDetection = new event_js_1.Emitter();
        this.onDidClickRerunWithAgentOrCommandDetection = this._onDidClickRerunWithAgentOrCommandDetection.event;
        this._onDidClickRequest = this._register(new event_js_1.Emitter());
        this.onDidClickRequest = this._onDidClickRequest.event;
        this._onDidRerender = this._register(new event_js_1.Emitter());
        this.onDidRerender = this._onDidRerender.event;
        this._onDidDispose = this._register(new event_js_1.Emitter());
        this.onDidDispose = this._onDidDispose.event;
        this._onDidFocusOutside = this._register(new event_js_1.Emitter());
        this.onDidFocusOutside = this._onDidFocusOutside.event;
        this._onDidChangeItemHeight = this._register(new event_js_1.Emitter());
        this.onDidChangeItemHeight = this._onDidChangeItemHeight.event;
        this._currentLayoutWidth = 0;
        this._isVisible = true;
        this._onDidChangeVisibility = this._register(new event_js_1.Emitter());
        /**
         * Prevents re-announcement of already rendered chat progress
         * by screen readers
         */
        this._announcedToolProgressKeys = new Set();
        this.chatContentMarkdownRenderer = this.instantiationService.createInstance(chatContentMarkdownRenderer_js_1.ChatContentMarkdownRenderer);
        this.markdownDecorationsRenderer = this.instantiationService.createInstance(chatMarkdownDecorationsRenderer_js_1.ChatMarkdownDecorationsRenderer);
        this._editorPool = this._register(this.instantiationService.createInstance(chatContentCodePools_js_1.EditorPool, editorOptions, delegate, overflowWidgetsDomNode, false));
        this._toolEditorPool = this._register(this.instantiationService.createInstance(chatContentCodePools_js_1.EditorPool, editorOptions, delegate, overflowWidgetsDomNode, true));
        this._diffEditorPool = this._register(this.instantiationService.createInstance(chatContentCodePools_js_1.DiffEditorPool, editorOptions, delegate, overflowWidgetsDomNode, false));
        this._treePool = this._register(this.instantiationService.createInstance(chatTreeContentPart_js_1.TreePool, this._onDidChangeVisibility.event));
        this._contentReferencesListPool = this._register(this.instantiationService.createInstance(chatReferencesContentPart_js_1.CollapsibleListPool, this._onDidChangeVisibility.event, undefined, undefined));
        this._register(this.instantiationService.createInstance(codeBlockPart_js_1.ChatCodeBlockContentProvider));
        this._toolInvocationCodeBlockCollection = this._register(this.instantiationService.createInstance(codeBlockModelCollection_js_1.CodeBlockModelCollection, 'tools'));
    }
    updateOptions(options) {
        this.rendererOptions = { ...this.rendererOptions, ...options };
    }
    get templateId() {
        return ChatListItemRenderer.ID;
    }
    editorsInUse() {
        return iterator_js_1.Iterable.concat(this._editorPool.inUse(), this._toolEditorPool.inUse());
    }
    traceLayout(method, message) {
        if (forceVerboseLayoutTracing) {
            this.logService.info(`ChatListItemRenderer#${method}: ${message}`);
        }
        else {
            this.logService.trace(`ChatListItemRenderer#${method}: ${message}`);
        }
    }
    /**
     * Compute a rate to render at in words/s.
     */
    getProgressiveRenderRate(element) {
        const minAfterComplete = 80;
        const rate = element.contentUpdateTimings?.impliedWordLoadRate;
        if (element.isComplete) {
            if (typeof rate === 'number') {
                return (0, numbers_js_1.clamp)(rate, minAfterComplete, 2000 /* Rate.Max */);
            }
            else {
                return minAfterComplete;
            }
        }
        if (typeof rate === 'number') {
            return (0, numbers_js_1.clamp)(rate, 5 /* Rate.Min */, 2000 /* Rate.Max */);
        }
        return 8;
    }
    getCodeBlockInfosForResponse(response) {
        const codeBlocks = this.codeBlocksByResponseId.get(response.id);
        return codeBlocks ?? [];
    }
    updateViewModel(viewModel) {
        this.viewModel = viewModel;
        this._announcedToolProgressKeys.clear();
    }
    getCodeBlockInfoForEditor(uri) {
        return this.codeBlocksByEditorUri.get(uri);
    }
    getFileTreeInfosForResponse(response) {
        const fileTrees = this.fileTreesByResponseId.get(response.id);
        return fileTrees ?? [];
    }
    getLastFocusedFileTreeForResponse(response) {
        const fileTrees = this.fileTreesByResponseId.get(response.id);
        const lastFocusedFileTreeIndex = this.focusedFileTreesByResponseId.get(response.id);
        if (fileTrees?.length && lastFocusedFileTreeIndex !== undefined && lastFocusedFileTreeIndex < fileTrees.length) {
            return fileTrees[lastFocusedFileTreeIndex];
        }
        return undefined;
    }
    getTemplateDataForRequestId(requestId) {
        if (!requestId) {
            return undefined;
        }
        const templateData = this.templateDataByRequestId.get(requestId);
        if (templateData && templateData.currentElement?.id === requestId) {
            return templateData;
        }
        if (templateData) {
            this.templateDataByRequestId.delete(requestId);
        }
        return undefined;
    }
    setVisible(visible) {
        this._isVisible = visible;
        this._onDidChangeVisibility.fire(visible);
    }
    layout(width) {
        const newWidth = width - 40; // padding
        if (newWidth !== this._currentLayoutWidth) {
            this._currentLayoutWidth = newWidth;
            for (const editor of this._editorPool.inUse()) {
                editor.layout(this._currentLayoutWidth);
            }
            for (const toolEditor of this._toolEditorPool.inUse()) {
                toolEditor.layout(this._currentLayoutWidth);
            }
            for (const diffEditor of this._diffEditorPool.inUse()) {
                diffEditor.layout(this._currentLayoutWidth);
            }
        }
    }
    renderTemplate(container) {
        const templateDisposables = new lifecycle_js_1.DisposableStore();
        const disabledOverlay = dom.append(container, $('.chat-row-disabled-overlay'));
        const rowContainer = dom.append(container, $('.interactive-item-container'));
        if (this.rendererOptions.renderStyle === 'compact') {
            rowContainer.classList.add('interactive-item-compact');
        }
        let headerParent = rowContainer;
        let valueParent = rowContainer;
        let detailContainerParent;
        if (this.rendererOptions.renderStyle === 'minimal') {
            rowContainer.classList.add('interactive-item-compact');
            rowContainer.classList.add('minimal');
            // -----------------------------------------------------
            //  icon | details
            //       | references
            //       | value
            // -----------------------------------------------------
            const lhsContainer = dom.append(rowContainer, $('.column.left'));
            const rhsContainer = dom.append(rowContainer, $('.column.right'));
            headerParent = lhsContainer;
            detailContainerParent = rhsContainer;
            valueParent = rhsContainer;
        }
        const header = dom.append(headerParent, $('.header'));
        const contextKeyService = templateDisposables.add(this.contextKeyService.createScoped(rowContainer));
        const scopedInstantiationService = templateDisposables.add(this.instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, contextKeyService])));
        const requestHover = dom.append(rowContainer, $('.request-hover'));
        let titleToolbar;
        if (this.rendererOptions.noHeader) {
            header.classList.add('hidden');
        }
        else {
            titleToolbar = templateDisposables.add(scopedInstantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, requestHover, actions_js_1.MenuId.ChatMessageTitle, {
                menuOptions: {
                    shouldForwardArgs: true
                },
                toolbarOptions: {
                    shouldInlineSubmenu: submenu => submenu.actions.length <= 1
                },
            }));
        }
        this.hoverHidden(requestHover);
        const checkpointContainer = dom.append(rowContainer, $('.checkpoint-container'));
        const codiconContainer = dom.append(checkpointContainer, $('.codicon-container'));
        dom.append(codiconContainer, $('span.codicon.codicon-bookmark'));
        const checkpointToolbar = templateDisposables.add(scopedInstantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, checkpointContainer, actions_js_1.MenuId.ChatMessageCheckpoint, {
            actionViewItemProvider: (action, options) => {
                if (action instanceof actions_js_1.MenuItemAction) {
                    return this.instantiationService.createInstance(cellActionView_js_1.CodiconActionViewItem, action, { hoverDelegate: options.hoverDelegate });
                }
                return undefined;
            },
            renderDropdownAsChildElement: true,
            menuOptions: {
                shouldForwardArgs: true
            },
            toolbarOptions: {
                shouldInlineSubmenu: submenu => submenu.actions.length <= 1
            },
        }));
        dom.append(checkpointContainer, $('.checkpoint-divider'));
        const user = dom.append(header, $('.user'));
        const avatarContainer = dom.append(user, $('.avatar-container'));
        const username = dom.append(user, $('h3.username'));
        username.tabIndex = 0;
        const detailContainer = dom.append(detailContainerParent ?? user, $('span.detail-container'));
        const detail = dom.append(detailContainer, $('span.detail'));
        dom.append(detailContainer, $('span.chat-animated-ellipsis'));
        const value = dom.append(valueParent, $('.value'));
        const elementDisposables = new lifecycle_js_1.DisposableStore();
        const footerToolbarContainer = dom.append(rowContainer, $('.chat-footer-toolbar'));
        if (this.rendererOptions.noFooter) {
            footerToolbarContainer.classList.add('hidden');
        }
        const footerToolbar = templateDisposables.add(scopedInstantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, footerToolbarContainer, actions_js_1.MenuId.ChatMessageFooter, {
            eventDebounceDelay: 0,
            menuOptions: { shouldForwardArgs: true, renderShortTitle: true },
            toolbarOptions: { shouldInlineSubmenu: submenu => submenu.actions.length <= 1 },
            actionViewItemProvider: (action, options) => {
                if (action instanceof actions_js_1.MenuItemAction && action.item.id === chatTitleActions_js_1.MarkUnhelpfulActionId) {
                    return scopedInstantiationService.createInstance(ChatVoteDownButton, action, options);
                }
                return (0, menuEntryActionViewItem_js_1.createActionViewItem)(scopedInstantiationService, action, options);
            }
        }));
        // Insert the details container into the toolbar's internal element structure
        const footerDetailsContainer = dom.append(footerToolbar.getElement(), $('.chat-footer-details'));
        footerDetailsContainer.tabIndex = 0;
        const checkpointRestoreContainer = dom.append(rowContainer, $('.checkpoint-restore-container'));
        const codiconRestoreContainer = dom.append(checkpointRestoreContainer, $('.codicon-container'));
        dom.append(codiconRestoreContainer, $('span.codicon.codicon-bookmark'));
        const label = dom.append(checkpointRestoreContainer, $('span.checkpoint-label-text'));
        label.textContent = (0, nls_js_1.localize)('checkpointRestore', 'Checkpoint Restored');
        const checkpointRestoreToolbar = templateDisposables.add(scopedInstantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, checkpointRestoreContainer, actions_js_1.MenuId.ChatMessageRestoreCheckpoint, {
            actionViewItemProvider: (action, options) => {
                if (action instanceof actions_js_1.MenuItemAction) {
                    return this.instantiationService.createInstance(cellActionView_js_1.CodiconActionViewItem, action, { hoverDelegate: options.hoverDelegate });
                }
                return undefined;
            },
            renderDropdownAsChildElement: true,
            menuOptions: {
                shouldForwardArgs: true
            },
            toolbarOptions: {
                shouldInlineSubmenu: submenu => submenu.actions.length <= 1
            },
        }));
        dom.append(checkpointRestoreContainer, $('.checkpoint-divider'));
        const agentHover = templateDisposables.add(this.instantiationService.createInstance(chatAgentHover_js_1.ChatAgentHover));
        const hoverContent = () => {
            if ((0, chatViewModel_js_1.isResponseVM)(template.currentElement) && template.currentElement.agent && !template.currentElement.agent.isDefault) {
                agentHover.setAgent(template.currentElement.agent.id);
                return agentHover.domNode;
            }
            return undefined;
        };
        const hoverOptions = (0, chatAgentHover_js_1.getChatAgentHoverOptions)(() => (0, chatViewModel_js_1.isResponseVM)(template.currentElement) ? template.currentElement.agent : undefined, this.commandService);
        templateDisposables.add(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('element'), user, hoverContent, hoverOptions));
        templateDisposables.add(dom.addDisposableListener(user, dom.EventType.KEY_DOWN, e => {
            const ev = new keyboardEvent_js_1.StandardKeyboardEvent(e);
            if (ev.equals(keyCodes_js_1.KeyCode.Space) || ev.equals(keyCodes_js_1.KeyCode.Enter)) {
                const content = hoverContent();
                if (content) {
                    this.hoverService.showInstantHover({ content, target: user, trapFocus: true, actions: hoverOptions.actions }, true);
                }
            }
            else if (ev.equals(keyCodes_js_1.KeyCode.Escape)) {
                this.hoverService.hideHover();
            }
        }));
        const template = { header, avatarContainer, requestHover, username, detail, value, rowContainer, elementDisposables, templateDisposables, contextKeyService, instantiationService: scopedInstantiationService, agentHover, titleToolbar, footerToolbar, footerDetailsContainer, disabledOverlay, checkpointToolbar, checkpointRestoreToolbar, checkpointContainer, checkpointRestoreContainer };
        templateDisposables.add(dom.addDisposableListener(disabledOverlay, dom.EventType.CLICK, e => {
            if (!this.viewModel?.editing) {
                return;
            }
            const current = template.currentElement;
            if (!current || current.id === this.viewModel.editing.id) {
                return;
            }
            if (disabledOverlay.classList.contains('disabled')) {
                e.preventDefault();
                e.stopPropagation();
                this._onDidFocusOutside.fire();
            }
        }));
        return template;
    }
    renderElement(node, index, templateData) {
        this.renderChatTreeItem(node.element, index, templateData);
    }
    clearRenderedParts(templateData) {
        if (templateData.renderedParts) {
            (0, lifecycle_js_1.dispose)((0, arrays_js_1.coalesce)(templateData.renderedParts));
            templateData.renderedParts = undefined;
            dom.clearNode(templateData.value);
        }
    }
    renderChatTreeItem(element, index, templateData) {
        if (templateData.currentElement && templateData.currentElement.id !== element.id) {
            this.traceLayout('renderChatTreeItem', `Rendering a different element into the template, index=${index}`);
            this.clearRenderedParts(templateData);
            const mappedTemplateData = this.templateDataByRequestId.get(templateData.currentElement.id);
            if (mappedTemplateData && (mappedTemplateData.currentElement?.id !== templateData.currentElement.id)) {
                this.templateDataByRequestId.delete(templateData.currentElement.id);
            }
        }
        templateData.currentElement = element;
        this.templateDataByRequestId.set(element.id, templateData);
        const kind = (0, chatViewModel_js_1.isRequestVM)(element) ? 'request' :
            (0, chatViewModel_js_1.isResponseVM)(element) ? 'response' :
                'welcome';
        this.traceLayout('renderElement', `${kind}, index=${index}`);
        chatContextKeys_js_1.ChatContextKeys.isResponse.bindTo(templateData.contextKeyService).set((0, chatViewModel_js_1.isResponseVM)(element));
        chatContextKeys_js_1.ChatContextKeys.itemId.bindTo(templateData.contextKeyService).set(element.id);
        chatContextKeys_js_1.ChatContextKeys.isRequest.bindTo(templateData.contextKeyService).set((0, chatViewModel_js_1.isRequestVM)(element));
        chatContextKeys_js_1.ChatContextKeys.responseDetectedAgentCommand.bindTo(templateData.contextKeyService).set((0, chatViewModel_js_1.isResponseVM)(element) && element.agentOrSlashCommandDetected);
        if ((0, chatViewModel_js_1.isResponseVM)(element)) {
            chatContextKeys_js_1.ChatContextKeys.responseSupportsIssueReporting.bindTo(templateData.contextKeyService).set(!!element.agent?.metadata.supportIssueReporting);
            chatContextKeys_js_1.ChatContextKeys.responseVote.bindTo(templateData.contextKeyService).set(element.vote === chatService_js_1.ChatAgentVoteDirection.Up ? 'up' : element.vote === chatService_js_1.ChatAgentVoteDirection.Down ? 'down' : '');
        }
        else {
            chatContextKeys_js_1.ChatContextKeys.responseVote.bindTo(templateData.contextKeyService).set('');
        }
        if (templateData.titleToolbar) {
            templateData.titleToolbar.context = element;
        }
        templateData.footerToolbar.context = element;
        // Render result details in footer if available
        if ((0, chatViewModel_js_1.isResponseVM)(element) && element.result?.details) {
            templateData.footerDetailsContainer.textContent = element.result.details;
            templateData.footerDetailsContainer.classList.remove('hidden');
        }
        else {
            templateData.footerDetailsContainer.classList.add('hidden');
        }
        chatContextKeys_js_1.ChatContextKeys.responseHasError.bindTo(templateData.contextKeyService).set((0, chatViewModel_js_1.isResponseVM)(element) && !!element.errorDetails);
        const isFiltered = !!((0, chatViewModel_js_1.isResponseVM)(element) && element.errorDetails?.responseIsFiltered);
        chatContextKeys_js_1.ChatContextKeys.responseIsFiltered.bindTo(templateData.contextKeyService).set(isFiltered);
        const location = this.chatWidgetService.getWidgetBySessionResource(element.sessionResource)?.location;
        templateData.rowContainer.classList.toggle('editing-session', location === constants_js_1.ChatAgentLocation.Chat);
        templateData.rowContainer.classList.toggle('interactive-request', (0, chatViewModel_js_1.isRequestVM)(element));
        templateData.rowContainer.classList.toggle('interactive-response', (0, chatViewModel_js_1.isResponseVM)(element));
        const progressMessageAtBottomOfResponse = (0, chat_js_1.checkModeOption)(this.delegate.currentChatMode(), this.rendererOptions.progressMessageAtBottomOfResponse);
        templateData.rowContainer.classList.toggle('show-detail-progress', (0, chatViewModel_js_1.isResponseVM)(element) && !element.isComplete && !element.progressMessages.length && !progressMessageAtBottomOfResponse);
        if (!this.rendererOptions.noHeader) {
            this.renderAvatar(element, templateData);
        }
        templateData.username.textContent = element.username;
        templateData.username.classList.toggle('hidden', element.username === COPILOT_USERNAME);
        templateData.avatarContainer.classList.toggle('hidden', element.username === COPILOT_USERNAME);
        this.hoverHidden(templateData.requestHover);
        dom.clearNode(templateData.detail);
        if ((0, chatViewModel_js_1.isResponseVM)(element)) {
            this.renderDetail(element, templateData);
        }
        templateData.checkpointToolbar.context = element;
        const checkpointEnabled = this.configService.getValue(constants_js_1.ChatConfiguration.CheckpointsEnabled)
            && (this.rendererOptions.restorable ?? true);
        templateData.checkpointContainer.classList.toggle('hidden', (0, chatViewModel_js_1.isResponseVM)(element) || !(checkpointEnabled));
        // Only show restore container when we have a checkpoint and not editing
        const shouldShowRestore = this.viewModel?.model.checkpoint && !this.viewModel?.editing && (index === this.delegate.getListLength() - 1);
        templateData.checkpointRestoreContainer.classList.toggle('hidden', !(shouldShowRestore && checkpointEnabled));
        const editing = element.id === this.viewModel?.editing?.id;
        const isInput = this.configService.getValue('chat.editRequests') === 'input';
        templateData.disabledOverlay.classList.toggle('disabled', element.shouldBeBlocked && !editing && this.viewModel?.editing !== undefined);
        templateData.rowContainer.classList.toggle('editing', editing && !isInput);
        templateData.rowContainer.classList.toggle('editing-input', editing && isInput);
        templateData.requestHover.classList.toggle('editing', editing && isInput);
        templateData.requestHover.classList.toggle('hidden', (!!this.viewModel?.editing && !editing) || (0, chatViewModel_js_1.isResponseVM)(element));
        templateData.requestHover.classList.toggle('expanded', this.configService.getValue('chat.editRequests') === 'hover');
        templateData.requestHover.classList.toggle('checkpoints-enabled', checkpointEnabled);
        templateData.elementDisposables.add(dom.addStandardDisposableListener(templateData.rowContainer, dom.EventType.CLICK, (e) => {
            const current = templateData.currentElement;
            if (current && this.viewModel?.editing && current.id !== this.viewModel.editing.id) {
                e.stopPropagation();
                e.preventDefault();
                this._onDidFocusOutside.fire();
            }
        }));
        // Overlay click listener removed: overlay is non-interactive in cancel-on-any-row mode.
        // hack @joaomoreno
        templateData.rowContainer.parentElement?.parentElement?.parentElement?.classList.toggle('request', (0, chatViewModel_js_1.isRequestVM)(element));
        templateData.rowContainer.classList.toggle(mostRecentResponseClassName, index === this.delegate.getListLength() - 1);
        templateData.rowContainer.classList.toggle('confirmation-message', (0, chatViewModel_js_1.isRequestVM)(element) && !!element.confirmation);
        // TODO: @justschen decide if we want to hide the header for requests or not
        const shouldShowHeader = (0, chatViewModel_js_1.isResponseVM)(element) && !this.rendererOptions.noHeader;
        templateData.header?.classList.toggle('header-disabled', !shouldShowHeader);
        if ((0, chatViewModel_js_1.isRequestVM)(element) && element.confirmation) {
            this.renderConfirmationAction(element, templateData);
        }
        // Do a progressive render if
        // - This the last response in the list
        // - And it has some content
        // - And the response is not complete
        //   - Or, we previously started a progressive rendering of this element (if the element is complete, we will finish progressive rendering with a very fast rate)
        if ((0, chatViewModel_js_1.isResponseVM)(element) && index === this.delegate.getListLength() - 1 && (!element.isComplete || element.renderData)) {
            this.traceLayout('renderElement', `start progressive render, index=${index}`);
            const timer = templateData.elementDisposables.add(new dom.WindowIntervalTimer());
            const runProgressiveRender = (initial) => {
                try {
                    if (this.doNextProgressiveRender(element, index, templateData, !!initial)) {
                        timer.cancel();
                    }
                }
                catch (err) {
                    // Kill the timer if anything went wrong, avoid getting stuck in a nasty rendering loop.
                    timer.cancel();
                    this.logService.error(err);
                }
            };
            timer.cancelAndSet(runProgressiveRender, 50, dom.getWindow(templateData.rowContainer));
            runProgressiveRender(true);
        }
        else {
            if ((0, chatViewModel_js_1.isResponseVM)(element)) {
                this.renderChatResponseBasic(element, index, templateData);
            }
            else if ((0, chatViewModel_js_1.isRequestVM)(element)) {
                this.renderChatRequest(element, index, templateData);
            }
        }
    }
    renderDetail(element, templateData) {
        dom.clearNode(templateData.detail);
        if (element.agentOrSlashCommandDetected) {
            const msg = element.slashCommand ? (0, nls_js_1.localize)('usedAgentSlashCommand', "used {0} [[(rerun without)]]", `${chatParserTypes_js_1.chatSubcommandLeader}${element.slashCommand.name}`) : (0, nls_js_1.localize)('usedAgent', "[[(rerun without)]]");
            dom.reset(templateData.detail, (0, formattedTextRenderer_js_1.renderFormattedText)(msg, {
                actionHandler: {
                    disposables: templateData.elementDisposables,
                    callback: (content) => {
                        this._onDidClickRerunWithAgentOrCommandDetection.fire(element);
                    },
                }
            }, $('span.agentOrSlashCommandDetected')));
        }
        else if (this.rendererOptions.renderStyle !== 'minimal' && !element.isComplete && !(0, chat_js_1.checkModeOption)(this.delegate.currentChatMode(), this.rendererOptions.progressMessageAtBottomOfResponse)) {
            templateData.detail.textContent = (0, nls_js_1.localize)('working', "Working");
        }
    }
    renderConfirmationAction(element, templateData) {
        dom.clearNode(templateData.detail);
        if (element.confirmation) {
            dom.append(templateData.detail, $('span.codicon.codicon-check', { 'aria-hidden': 'true' }));
            dom.append(templateData.detail, $('span.confirmation-text', undefined, (0, nls_js_1.localize)('chatConfirmationAction', 'Selected "{0}"', element.confirmation)));
            templateData.header?.classList.remove('header-disabled');
            templateData.header?.classList.add('partially-disabled');
        }
    }
    renderAvatar(element, templateData) {
        const icon = (0, chatViewModel_js_1.isResponseVM)(element) ?
            this.getAgentIcon(element.agent?.metadata) :
            (element.avatarIcon ?? codicons_js_1.Codicon.account);
        if (icon instanceof uri_js_1.URI) {
            const avatarIcon = dom.$('img.icon');
            avatarIcon.src = network_js_1.FileAccess.uriToBrowserUri(icon).toString(true);
            templateData.avatarContainer.replaceChildren(dom.$('.avatar', undefined, avatarIcon));
        }
        else {
            const avatarIcon = dom.$(themables_js_1.ThemeIcon.asCSSSelector(icon));
            templateData.avatarContainer.replaceChildren(dom.$('.avatar.codicon-avatar', undefined, avatarIcon));
        }
    }
    getAgentIcon(agent) {
        if (agent?.themeIcon) {
            return agent.themeIcon;
        }
        else if (agent?.iconDark && (0, theme_js_1.isDark)(this.themeService.getColorTheme().type)) {
            return agent.iconDark;
        }
        else if (agent?.icon) {
            return agent.icon;
        }
        else {
            return codicons_js_1.Codicon.chatSparkle;
        }
    }
    renderChatResponseBasic(element, index, templateData) {
        templateData.rowContainer.classList.toggle('chat-response-loading', ((0, chatViewModel_js_1.isResponseVM)(element) && !element.isComplete));
        if (element.isCanceled) {
            const lastThinking = this.getLastThinkingPart(templateData.renderedParts);
            if (lastThinking?.domNode) {
                lastThinking.finalizeTitleIfDefault();
                lastThinking.markAsInactive();
            }
        }
        const content = [];
        const isFiltered = !!element.errorDetails?.responseIsFiltered;
        if (!isFiltered) {
            // Always add the references to avoid shifting the content parts when a reference is added, and having to re-diff all the content.
            // The part will hide itself if the list is empty.
            content.push({ kind: 'references', references: element.contentReferences });
            content.push(...(0, annotations_js_1.annotateSpecialMarkdownContent)(element.response.value));
            if (element.codeCitations.length) {
                content.push({ kind: 'codeCitations', citations: element.codeCitations });
            }
        }
        if (element.model.response === element.model.entireResponse && element.errorDetails?.message && element.errorDetails.message !== errors_js_1.canceledName) {
            content.push({ kind: 'errorDetails', errorDetails: element.errorDetails, isLast: index === this.delegate.getListLength() - 1 });
        }
        const fileChangesSummaryPart = this.getChatFileChangesSummaryPart(element);
        if (fileChangesSummaryPart) {
            content.push(fileChangesSummaryPart);
        }
        const diff = this.diff(templateData.renderedParts ?? [], content, element);
        this.renderChatContentDiff(diff, content, element, index, templateData);
        this.updateItemHeightOnRender(element, templateData);
    }
    shouldShowWorkingProgress(element, partsToRender, templateData) {
        if (element.agentOrSlashCommandDetected || this.rendererOptions.renderStyle === 'minimal' || element.isComplete || !(0, chat_js_1.checkModeOption)(this.delegate.currentChatMode(), this.rendererOptions.progressMessageAtBottomOfResponse)) {
            return false;
        }
        // Show if no content, only "used references", ends with a complete tool call, or ends with complete text edits and there is no incomplete tool call (edits are still being applied some time after they are all generated)
        const lastPart = (0, arraysFind_js_1.findLast)(partsToRender, part => part.kind !== 'markdownContent' || part.content.value.trim().length > 0);
        const collapsedToolsMode = this.configService.getValue('chat.agent.thinking.collapsedTools');
        const lastThinking = this.getLastThinkingPart(templateData.renderedParts);
        if (lastThinking &&
            (collapsedToolsMode === constants_js_1.CollapsedToolsDisplayMode.Always ||
                collapsedToolsMode === constants_js_1.CollapsedToolsDisplayMode.WithThinking)) {
            if (!lastPart || lastPart.kind === 'thinking' || lastPart.kind === 'toolInvocation' || lastPart.kind === 'prepareToolInvocation' || lastPart.kind === 'textEditGroup' || lastPart.kind === 'notebookEditGroup') {
                return false;
            }
        }
        if (!lastPart ||
            lastPart.kind === 'references' ||
            ((lastPart.kind === 'toolInvocation' || lastPart.kind === 'toolInvocationSerialized') && (chatService_js_1.IChatToolInvocation.isComplete(lastPart) || lastPart.presentation === 'hidden')) ||
            ((lastPart.kind === 'textEditGroup' || lastPart.kind === 'notebookEditGroup') && lastPart.done && !partsToRender.some(part => part.kind === 'toolInvocation' && !chatService_js_1.IChatToolInvocation.isComplete(part))) ||
            (lastPart.kind === 'progressTask' && lastPart.deferred.isSettled) ||
            lastPart.kind === 'prepareToolInvocation' || lastPart.kind === 'mcpServersStarting') {
            return true;
        }
        return false;
    }
    getChatFileChangesSummaryPart(element) {
        if (!this.shouldShowFileChangesSummary(element)) {
            return undefined;
        }
        if (!element.model.entireResponse.value.some(part => part.kind === 'textEditGroup' || part.kind === 'notebookEditGroup')) {
            return undefined;
        }
        return { kind: 'changesSummary', requestId: element.requestId, sessionResource: element.sessionResource };
    }
    renderChatRequest(element, index, templateData) {
        templateData.rowContainer.classList.toggle('chat-response-loading', false);
        if (element.id === this.viewModel?.editing?.id) {
            this._onDidRerender.fire(templateData);
        }
        if (this.configService.getValue('chat.editRequests') !== 'none' && this.rendererOptions.editable) {
            templateData.elementDisposables.add(dom.addDisposableListener(templateData.rowContainer, dom.EventType.KEY_DOWN, e => {
                const ev = new keyboardEvent_js_1.StandardKeyboardEvent(e);
                if (ev.equals(keyCodes_js_1.KeyCode.Space) || ev.equals(keyCodes_js_1.KeyCode.Enter)) {
                    if (this.viewModel?.editing?.id !== element.id) {
                        ev.preventDefault();
                        ev.stopPropagation();
                        this._onDidClickRequest.fire(templateData);
                    }
                }
            }));
        }
        let content = [];
        if (!element.confirmation) {
            const markdown = (0, chatService_js_1.isChatFollowup)(element.message) ?
                element.message.message :
                this.markdownDecorationsRenderer.convertParsedRequestToMarkdown(element.sessionResource, element.message);
            content = [{ content: new htmlContent_js_1.MarkdownString(markdown), kind: 'markdownContent' }];
            if (this.rendererOptions.renderStyle === 'minimal' && !element.isComplete) {
                templateData.value.classList.add('inline-progress');
                templateData.elementDisposables.add((0, lifecycle_js_1.toDisposable)(() => templateData.value.classList.remove('inline-progress')));
                content.push({ content: new htmlContent_js_1.MarkdownString('<span></span>', { supportHtml: true }), kind: 'markdownContent' });
            }
            else {
                templateData.value.classList.remove('inline-progress');
            }
        }
        dom.clearNode(templateData.value);
        const parts = [];
        let inlineSlashCommandRendered = false;
        content.forEach((data, contentIndex) => {
            const context = {
                element,
                elementIndex: index,
                contentIndex: contentIndex,
                content: content,
                preceedingContentParts: parts,
                container: templateData.rowContainer,
                editorPool: this._editorPool,
                diffEditorPool: this._diffEditorPool,
                codeBlockModelCollection: this.codeBlockModelCollection,
                currentWidth: () => this._currentLayoutWidth,
                get codeBlockStartIndex() {
                    return context.preceedingContentParts.reduce((acc, part) => acc + (part.codeblocks?.length ?? 0), 0);
                },
            };
            const newPart = this.renderChatContentPart(data, templateData, context);
            if (newPart) {
                if (this.rendererOptions.renderDetectedCommandsWithRequest
                    && !inlineSlashCommandRendered
                    && element.agentOrSlashCommandDetected && element.slashCommand
                    && data.kind === 'markdownContent' // TODO this is fishy but I didn't find a better way to render on the same inline as the MD request part
                ) {
                    if (newPart.domNode) {
                        newPart.domNode.style.display = 'inline-flex';
                    }
                    const cmdPart = this.instantiationService.createInstance(chatAgentCommandContentPart_js_1.ChatAgentCommandContentPart, element.slashCommand, () => this._onDidClickRerunWithAgentOrCommandDetection.fire({ sessionResource: element.sessionResource, requestId: element.id }));
                    templateData.value.appendChild(cmdPart.domNode);
                    parts.push(cmdPart);
                    inlineSlashCommandRendered = true;
                }
                if (newPart.domNode) {
                    templateData.value.appendChild(newPart.domNode);
                }
                parts.push(newPart);
            }
        });
        if (templateData.renderedParts) {
            (0, lifecycle_js_1.dispose)(templateData.renderedParts);
        }
        templateData.renderedParts = parts;
        if (element.variables.length) {
            const newPart = this.renderAttachments(element.variables, element.contentReferences, templateData);
            if (newPart.domNode) {
                // p has a :last-child rule for margin
                templateData.value.appendChild(newPart.domNode);
            }
            templateData.elementDisposables.add(newPart);
        }
        this.updateItemHeightOnRender(element, templateData);
    }
    updateItemHeightOnRender(element, templateData) {
        const newHeight = templateData.rowContainer.offsetHeight;
        const fireEvent = !element.currentRenderedHeight || element.currentRenderedHeight !== newHeight;
        element.currentRenderedHeight = newHeight;
        if (fireEvent) {
            const disposable = templateData.elementDisposables.add(dom.scheduleAtNextAnimationFrame(dom.getWindow(templateData.value), () => {
                // Have to recompute the height here because codeblock rendering is currently async and it may have changed.
                // If it becomes properly sync, then this could be removed.
                if (templateData.rowContainer.isConnected) {
                    element.currentRenderedHeight = templateData.rowContainer.offsetHeight;
                    this._onDidChangeItemHeight.fire({ element, height: element.currentRenderedHeight });
                }
                disposable.dispose();
            }));
        }
    }
    updateItemHeight(templateData) {
        if (!templateData.currentElement) {
            return;
        }
        if (templateData.rowContainer.isConnected) {
            const newHeight = templateData.rowContainer.offsetHeight;
            templateData.currentElement.currentRenderedHeight = newHeight;
            this._onDidChangeItemHeight.fire({ element: templateData.currentElement, height: newHeight });
        }
    }
    /**
     *	@returns true if progressive rendering should be considered complete- the element's data is fully rendered or the view is not visible
     */
    doNextProgressiveRender(element, index, templateData, isInRenderElement) {
        if (!this._isVisible) {
            return true;
        }
        if (element.isCanceled) {
            this.traceLayout('doNextProgressiveRender', `canceled, index=${index}`);
            element.renderData = undefined;
            this.renderChatResponseBasic(element, index, templateData);
            return true;
        }
        templateData.rowContainer.classList.toggle('chat-response-loading', true);
        this.traceLayout('doNextProgressiveRender', `START progressive render, index=${index}, renderData=${JSON.stringify(element.renderData)}`);
        const contentForThisTurn = this.getNextProgressiveRenderContent(element, templateData);
        const partsToRender = this.diff(templateData.renderedParts ?? [], contentForThisTurn.content, element);
        const contentIsAlreadyRendered = partsToRender.every(part => part === null);
        if (contentIsAlreadyRendered) {
            if (contentForThisTurn.moreContentAvailable) {
                // The content that we want to render in this turn is already rendered, but there is more content to render on the next tick
                this.traceLayout('doNextProgressiveRender', 'not rendering any new content this tick, but more available');
                return false;
            }
            else if (element.isComplete) {
                // All content is rendered, and response is done, so do a normal render
                this.traceLayout('doNextProgressiveRender', `END progressive render, index=${index} and clearing renderData, response is complete`);
                element.renderData = undefined;
                this.renderChatResponseBasic(element, index, templateData);
                return true;
            }
            else {
                // Nothing new to render, stop rendering until next model update
                this.traceLayout('doNextProgressiveRender', 'caught up with the stream- no new content to render');
                if (!templateData.renderedParts) {
                    // First render? Initialize currentRenderedHeight. https://github.com/microsoft/vscode/issues/232096
                    const height = templateData.rowContainer.offsetHeight;
                    element.currentRenderedHeight = height;
                }
                return true;
            }
        }
        // Do an actual progressive render
        this.traceLayout('doNextProgressiveRender', `doing progressive render, ${partsToRender.length} parts to render`);
        this.renderChatContentDiff(partsToRender, contentForThisTurn.content, element, index, templateData);
        const height = templateData.rowContainer.offsetHeight;
        element.currentRenderedHeight = height;
        if (!isInRenderElement) {
            this._onDidChangeItemHeight.fire({ element, height });
        }
        return false;
    }
    renderChatContentDiff(partsToRender, contentForThisTurn, element, elementIndex, templateData) {
        const renderedParts = templateData.renderedParts ?? [];
        templateData.renderedParts = renderedParts;
        partsToRender.forEach((partToRender, contentIndex) => {
            if (!partToRender) {
                // null=no change
                return;
            }
            const alreadyRenderedPart = templateData.renderedParts?.[contentIndex];
            // keep existing thinking part instance during streaming and update it in place
            if (alreadyRenderedPart) {
                if (partToRender.kind === 'thinking' && alreadyRenderedPart instanceof chatThinkingContentPart_js_1.ChatThinkingContentPart) {
                    if (!Array.isArray(partToRender.value)) {
                        alreadyRenderedPart.updateThinking(partToRender);
                    }
                    renderedParts[contentIndex] = alreadyRenderedPart;
                    return;
                }
                else if (alreadyRenderedPart instanceof chatThinkingContentPart_js_1.ChatThinkingContentPart && this.shouldPinPart(partToRender, element)) {
                    // keep existing thinking part if we are pinning it (combining tool calls into it)
                    renderedParts[contentIndex] = alreadyRenderedPart;
                    return;
                }
                alreadyRenderedPart.dispose();
            }
            const preceedingContentParts = renderedParts.slice(0, contentIndex);
            const context = {
                element,
                elementIndex: elementIndex,
                content: contentForThisTurn,
                preceedingContentParts,
                contentIndex: contentIndex,
                container: templateData.rowContainer,
                editorPool: this._editorPool,
                diffEditorPool: this._diffEditorPool,
                codeBlockModelCollection: this.codeBlockModelCollection,
                currentWidth: () => this._currentLayoutWidth,
                get codeBlockStartIndex() {
                    return context.preceedingContentParts.reduce((acc, part) => acc + (part.codeblocks?.length ?? 0), 0);
                },
            };
            // combine tool invocations into thinking part if needed. render the tool, but do not replace the working spinner with the new part's dom node since it is already inside the thinking part.
            const lastThinking = this.getLastThinkingPart(renderedParts);
            if (lastThinking && (partToRender.kind === 'toolInvocation' || partToRender.kind === 'toolInvocationSerialized') && this.shouldPinPart(partToRender, element)) {
                const newPart = this.renderChatContentPart(partToRender, templateData, context);
                if (newPart) {
                    renderedParts[contentIndex] = newPart;
                    if (alreadyRenderedPart instanceof chatProgressContentPart_js_1.ChatWorkingProgressContentPart && alreadyRenderedPart?.domNode) {
                        alreadyRenderedPart.domNode.remove();
                    }
                }
                return;
            }
            const newPart = this.renderChatContentPart(partToRender, templateData, context);
            if (newPart) {
                renderedParts[contentIndex] = newPart;
                // Maybe the part can't be rendered in this context, but this shouldn't really happen
                try {
                    if (alreadyRenderedPart?.domNode) {
                        if (newPart.domNode) {
                            alreadyRenderedPart.domNode.replaceWith(newPart.domNode);
                        }
                        else {
                            alreadyRenderedPart.domNode.remove();
                        }
                    }
                    else if (newPart.domNode && !newPart.domNode.parentElement) {
                        // Only append if not already attached somewhere else (e.g. inside a thinking wrapper)
                        templateData.value.appendChild(newPart.domNode);
                    }
                }
                catch (err) {
                    this.logService.error('ChatListItemRenderer#renderChatContentDiff: error replacing part', err);
                }
            }
            else {
                alreadyRenderedPart?.domNode?.remove();
            }
        });
        // Delete previously rendered parts that are removed
        for (let i = partsToRender.length; i < renderedParts.length; i++) {
            const part = renderedParts[i];
            if (part) {
                part.dispose();
                part.domNode?.remove();
                delete renderedParts[i];
            }
        }
    }
    /**
     * Returns all content parts that should be rendered, and trimmed markdown content. We will diff this with the current rendered set.
     */
    getNextProgressiveRenderContent(element, templateData) {
        const data = this.getDataForProgressiveRender(element);
        // An unregistered setting for development- skip the word counting and smoothing, just render content as it comes in
        const renderImmediately = this.configService.getValue('chat.experimental.renderMarkdownImmediately') === true;
        const renderableResponse = (0, annotations_js_1.annotateSpecialMarkdownContent)(element.response.value);
        this.traceLayout('getNextProgressiveRenderContent', `Want to render ${data.numWordsToRender} at ${data.rate} words/s, counting...`);
        let numNeededWords = data.numWordsToRender;
        const partsToRender = [];
        // Always add the references to avoid shifting the content parts when a reference is added, and having to re-diff all the content.
        // The part will hide itself if the list is empty.
        partsToRender.push({ kind: 'references', references: element.contentReferences });
        let moreContentAvailable = false;
        for (let i = 0; i < renderableResponse.length; i++) {
            const part = renderableResponse[i];
            if (part.kind === 'markdownContent' && !renderImmediately) {
                const wordCountResult = (0, chatWordCounter_js_1.getNWords)(part.content.value, numNeededWords);
                this.traceLayout('getNextProgressiveRenderContent', `  Chunk ${i}: Want to render ${numNeededWords} words and found ${wordCountResult.returnedWordCount} words. Total words in chunk: ${wordCountResult.totalWordCount}`);
                numNeededWords -= wordCountResult.returnedWordCount;
                if (wordCountResult.isFullString) {
                    partsToRender.push(part);
                    // Consumed full markdown chunk- need to ensure that all following non-markdown parts are rendered
                    for (const nextPart of renderableResponse.slice(i + 1)) {
                        if (nextPart.kind !== 'markdownContent') {
                            i++;
                            partsToRender.push(nextPart);
                        }
                        else {
                            break;
                        }
                    }
                }
                else {
                    // Only taking part of this markdown part
                    moreContentAvailable = true;
                    partsToRender.push({ ...part, content: new htmlContent_js_1.MarkdownString(wordCountResult.value, part.content) });
                }
                if (numNeededWords <= 0) {
                    // Collected all words and following non-markdown parts if needed, done
                    if (renderableResponse.slice(i + 1).some(part => part.kind === 'markdownContent')) {
                        moreContentAvailable = true;
                    }
                    break;
                }
            }
            else {
                partsToRender.push(part);
            }
        }
        const lastWordCount = element.contentUpdateTimings?.lastWordCount ?? 0;
        const newRenderedWordCount = data.numWordsToRender - numNeededWords;
        const bufferWords = lastWordCount - newRenderedWordCount;
        this.traceLayout('getNextProgressiveRenderContent', `Want to render ${data.numWordsToRender} words. Rendering ${newRenderedWordCount} words. Buffer: ${bufferWords} words`);
        if (newRenderedWordCount > 0 && newRenderedWordCount !== element.renderData?.renderedWordCount) {
            // Only update lastRenderTime when we actually render new content
            element.renderData = { lastRenderTime: Date.now(), renderedWordCount: newRenderedWordCount, renderedParts: partsToRender };
        }
        if (this.shouldShowWorkingProgress(element, partsToRender, templateData)) {
            partsToRender.push({ kind: 'working' });
        }
        const fileChangesSummaryPart = this.getChatFileChangesSummaryPart(element);
        if (fileChangesSummaryPart) {
            partsToRender.push(fileChangesSummaryPart);
        }
        return { content: partsToRender, moreContentAvailable };
    }
    shouldShowFileChangesSummary(element) {
        // Only show file changes summary for local sessions - background sessions already have their own file changes part
        const isLocalSession = (0, chatUri_js_1.getChatSessionType)(element.sessionResource) === chatSessionsService_js_1.localChatSessionType;
        return element.isComplete && isLocalSession && this.configService.getValue('chat.checkpoints.showFileChanges');
    }
    getDataForProgressiveRender(element) {
        const hasMarkdownParts = element.response.value.some(part => part.kind === 'markdownContent' && part.content.value.trim().length > 0);
        if (!element.isComplete && hasMarkdownParts && (element.contentUpdateTimings ? element.contentUpdateTimings.lastWordCount : 0) === 0) {
            /**
             * None of the content parts in the ongoing response have been rendered yet,
             * so we should render all existing parts without animation.
             */
            return {
                numWordsToRender: Number.MAX_SAFE_INTEGER,
                rate: Number.MAX_SAFE_INTEGER
            };
        }
        const renderData = element.renderData ?? { lastRenderTime: 0, renderedWordCount: 0 };
        const rate = this.getProgressiveRenderRate(element);
        const numWordsToRender = renderData.lastRenderTime === 0 ?
            1 :
            renderData.renderedWordCount +
                // Additional words to render beyond what's already rendered
                Math.floor((Date.now() - renderData.lastRenderTime) / 1000 * rate);
        return {
            numWordsToRender,
            rate
        };
    }
    diff(renderedParts, contentToRender, element) {
        const diff = [];
        for (let i = 0; i < contentToRender.length; i++) {
            const content = contentToRender[i];
            const renderedPart = renderedParts[i];
            if (!renderedPart || !renderedPart.hasSameContent(content, contentToRender.slice(i + 1), element)) {
                diff.push(content);
            }
            else {
                // null -> no change
                diff.push(null);
            }
        }
        return diff;
    }
    // put thinking parts inside a pinned part. commented out for now.
    shouldPinPart(part, element) {
        const collapsedToolsMode = this.configService.getValue('chat.agent.thinking.collapsedTools');
        if (collapsedToolsMode === constants_js_1.CollapsedToolsDisplayMode.Off) {
            return false;
        }
        // Don't pin MCP tools
        const isMcpTool = (part.kind === 'toolInvocation' || part.kind === 'toolInvocationSerialized') && part.source.type === 'mcp';
        if (isMcpTool) {
            return false;
        }
        // Don't pin subagent tools and prepareToolInvocations
        const isSubagentTool = (part.kind === 'toolInvocation' || part.kind === 'toolInvocationSerialized') && (part.fromSubAgent || part.toolId === 'runSubagent');
        if (isSubagentTool) {
            return false;
        }
        // Don't pin terminal tools
        const isTerminalTool = (part.kind === 'toolInvocation' || part.kind === 'toolInvocationSerialized') && part.toolSpecificData?.kind === 'terminal';
        const isContributedTerminalToolInvocation = element
            && (element.sessionResource.scheme !== network_js_1.Schemas.vscodeChatInput && element.sessionResource.scheme !== network_js_1.Schemas.vscodeLocalChatSession) // contributed sessions
            && part.kind === 'toolInvocationSerialized' && part.toolSpecificData?.kind === 'terminal'; // contributed serialized terminal tool invocations data
        if (isTerminalTool && !isContributedTerminalToolInvocation) {
            return false;
        }
        if (part.kind === 'toolInvocation') {
            return !part.confirmationMessages;
        }
        if (part.kind === 'toolInvocationSerialized') {
            return true;
        }
        return part.kind === 'prepareToolInvocation';
    }
    isCreateToolInvocationContent(content) {
        if (!content || (content.kind !== 'toolInvocation' && content.kind !== 'toolInvocationSerialized')) {
            return false;
        }
        const containsCreate = (value) => {
            if (!value) {
                return false;
            }
            const text = typeof value === 'string' ? value : value.value;
            return text.toLowerCase().includes('create');
        };
        if (containsCreate(content.invocationMessage) || containsCreate(content.pastTenseMessage)) {
            return true;
        }
        return content.toolId.toLowerCase().includes('create');
    }
    getLastThinkingPart(renderedParts) {
        if (!renderedParts || renderedParts.length === 0) {
            return undefined;
        }
        // Search backwards for the most recent active thinking part
        for (let i = renderedParts.length - 1; i >= 0; i--) {
            const part = renderedParts[i];
            if (part instanceof chatThinkingContentPart_js_1.ChatThinkingContentPart && part.getIsActive()) {
                return part;
            }
        }
        return undefined;
    }
    finalizeCurrentThinkingPart(context, templateData) {
        const lastThinking = this.getLastThinkingPart(templateData.renderedParts);
        if (!lastThinking) {
            return;
        }
        const style = this.configService.getValue('chat.agent.thinkingStyle');
        if (style === constants_js_1.ThinkingDisplayMode.CollapsedPreview) {
            lastThinking.collapseContent();
        }
        lastThinking.finalizeTitleIfDefault();
        lastThinking.resetId();
        lastThinking.markAsInactive();
    }
    renderChatContentPart(content, templateData, context) {
        try {
            const collapsedToolsMode = this.configService.getValue('chat.agent.thinking.collapsedTools');
            // if we get an empty thinking part, mark thinking as finished
            if (content.kind === 'thinking' && (Array.isArray(content.value) ? content.value.length === 0 : !content.value)) {
                const lastThinking = this.getLastThinkingPart(templateData.renderedParts);
                lastThinking?.resetId();
                return this.renderNoContent(other => content.kind === other.kind);
            }
            const lastRenderedPart = context.preceedingContentParts.length ? context.preceedingContentParts[context.preceedingContentParts.length - 1] : undefined;
            const previousContent = context.contentIndex > 0 ? context.content[context.contentIndex - 1] : undefined;
            // Special handling for "create" tool invocations- do not end thinking if previous part is a create tool invocation and config is set.
            const shouldKeepThinkingForCreateTool = collapsedToolsMode !== constants_js_1.CollapsedToolsDisplayMode.Off && lastRenderedPart instanceof chatToolInvocationPart_js_1.ChatToolInvocationPart && this.isCreateToolInvocationContent(previousContent);
            const lastThinking = this.getLastThinkingPart(templateData.renderedParts);
            const isResponseElement = (0, chatViewModel_js_1.isResponseVM)(context.element);
            const isThinkingContent = content.kind === 'working' || content.kind === 'thinking';
            const isToolStreamingContent = isResponseElement && this.shouldPinPart(content, isResponseElement ? context.element : undefined);
            if (!shouldKeepThinkingForCreateTool && lastThinking && lastThinking.getIsActive()) {
                if (!isThinkingContent && !isToolStreamingContent) {
                    const followsThinkingPart = previousContent?.kind === 'thinking' || previousContent?.kind === 'toolInvocation' || previousContent?.kind === 'prepareToolInvocation' || previousContent?.kind === 'toolInvocationSerialized';
                    if (content.kind !== 'textEditGroup' && (context.element.isComplete || followsThinkingPart)) {
                        this.finalizeCurrentThinkingPart(context, templateData);
                    }
                }
            }
            // sometimes content is rendered out of order on re-renders so instead of looking at the current chat content part's
            // context and templateData, we have to look globally to find the active thinking part.
            if (context.element.isComplete && !isThinkingContent && !this.shouldPinPart(content, isResponseElement ? context.element : undefined)) {
                for (const templateData of this.templateDataByRequestId.values()) {
                    if (templateData.renderedParts) {
                        const lastThinking = this.getLastThinkingPart(templateData.renderedParts);
                        if (content.kind !== 'textEditGroup' && lastThinking?.getIsActive()) {
                            this.finalizeCurrentThinkingPart(context, templateData);
                        }
                    }
                }
            }
            if (content.kind === 'treeData') {
                return this.renderTreeData(content, templateData, context);
            }
            else if (content.kind === 'multiDiffData') {
                return this.renderMultiDiffData(content, templateData, context);
            }
            else if (content.kind === 'progressMessage') {
                return this.instantiationService.createInstance(chatProgressContentPart_js_1.ChatProgressContentPart, content, this.chatContentMarkdownRenderer, context, undefined, undefined, undefined, undefined);
            }
            else if (content.kind === 'working') {
                return this.instantiationService.createInstance(chatProgressContentPart_js_1.ChatWorkingProgressContentPart, content, this.chatContentMarkdownRenderer, context);
            }
            else if (content.kind === 'progressTask' || content.kind === 'progressTaskSerialized') {
                return this.renderProgressTask(content, templateData, context);
            }
            else if (content.kind === 'command') {
                return this.instantiationService.createInstance(chatCommandContentPart_js_1.ChatCommandButtonContentPart, content, context);
            }
            else if (content.kind === 'textEditGroup') {
                return this.renderTextEdit(context, content, templateData);
            }
            else if (content.kind === 'confirmation') {
                return this.renderConfirmation(context, content, templateData);
            }
            else if (content.kind === 'warning') {
                return this.instantiationService.createInstance(chatErrorContentPart_js_1.ChatErrorContentPart, chatService_js_1.ChatErrorLevel.Warning, content.content, content, this.chatContentMarkdownRenderer);
            }
            else if (content.kind === 'markdownContent') {
                return this.renderMarkdown(content, templateData, context);
            }
            else if (content.kind === 'references') {
                return this.renderContentReferencesListData(content, undefined, context, templateData);
            }
            else if (content.kind === 'codeCitations') {
                return this.renderCodeCitations(content, context, templateData);
            }
            else if (content.kind === 'toolInvocation' || content.kind === 'toolInvocationSerialized') {
                return this.renderToolInvocation(content, context, templateData);
            }
            else if (content.kind === 'extensions') {
                return this.renderExtensionsContent(content, context, templateData);
            }
            else if (content.kind === 'pullRequest') {
                return this.renderPullRequestContent(content, context, templateData);
            }
            else if (content.kind === 'undoStop') {
                return this.renderUndoStop(content);
            }
            else if (content.kind === 'errorDetails') {
                return this.renderChatErrorDetails(context, content, templateData);
            }
            else if (content.kind === 'elicitation2' || content.kind === 'elicitationSerialized') {
                return this.renderElicitation(context, content, templateData);
            }
            else if (content.kind === 'changesSummary') {
                return this.renderChangesSummary(content, context, templateData);
            }
            else if (content.kind === 'mcpServersStarting') {
                return this.renderMcpServersInteractionRequired(content, context, templateData);
            }
            else if (content.kind === 'thinking') {
                return this.renderThinkingPart(content, context, templateData);
            }
            return this.renderNoContent(other => content.kind === other.kind);
        }
        catch (err) {
            (0, aria_js_1.alert)(`Chat error: ${(0, errorMessage_js_1.toErrorMessage)(err, false)}`);
            this.logService.error('ChatListItemRenderer#renderChatContentPart: error rendering content', (0, errorMessage_js_1.toErrorMessage)(err, true));
            const errorPart = this.instantiationService.createInstance(chatErrorContentPart_js_1.ChatErrorContentPart, chatService_js_1.ChatErrorLevel.Error, new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('renderFailMsg', "Failed to render content") + `: ${(0, errorMessage_js_1.toErrorMessage)(err, false)}`), content, this.chatContentMarkdownRenderer);
            return {
                dispose: () => errorPart.dispose(),
                domNode: errorPart.domNode,
                hasSameContent: (other => content.kind === other.kind),
            };
        }
    }
    dispose() {
        this._announcedToolProgressKeys.clear();
        super.dispose();
    }
    renderChatErrorDetails(context, content, templateData) {
        if (!(0, chatViewModel_js_1.isResponseVM)(context.element)) {
            return this.renderNoContent(other => content.kind === other.kind);
        }
        const isLast = context.elementIndex === this.delegate.getListLength() - 1;
        if (content.errorDetails.isQuotaExceeded) {
            const renderedError = this.instantiationService.createInstance(chatQuotaExceededPart_js_1.ChatQuotaExceededPart, context.element, content, this.chatContentMarkdownRenderer);
            renderedError.addDisposable(renderedError.onDidChangeHeight(() => this.updateItemHeight(templateData)));
            return renderedError;
        }
        else if (content.errorDetails.isRateLimited && this.chatEntitlementService.anonymous) {
            const renderedError = this.instantiationService.createInstance(chatAnonymousRateLimitedPart_js_1.ChatAnonymousRateLimitedPart, content);
            return renderedError;
        }
        else if (content.errorDetails.confirmationButtons && isLast) {
            const level = content.errorDetails.level ?? chatService_js_1.ChatErrorLevel.Error;
            const errorConfirmation = this.instantiationService.createInstance(chatErrorConfirmationPart_js_1.ChatErrorConfirmationContentPart, level, new htmlContent_js_1.MarkdownString(content.errorDetails.message), content, content.errorDetails.confirmationButtons, this.chatContentMarkdownRenderer, context);
            errorConfirmation.addDisposable(errorConfirmation.onDidChangeHeight(() => this.updateItemHeight(templateData)));
            return errorConfirmation;
        }
        else {
            const level = content.errorDetails.level ?? chatService_js_1.ChatErrorLevel.Error;
            return this.instantiationService.createInstance(chatErrorContentPart_js_1.ChatErrorContentPart, level, new htmlContent_js_1.MarkdownString(content.errorDetails.message), content, this.chatContentMarkdownRenderer);
        }
    }
    renderUndoStop(content) {
        return this.renderNoContent(other => other.kind === content.kind && other.id === content.id);
    }
    renderNoContent(equals) {
        return {
            dispose: () => { },
            domNode: undefined,
            hasSameContent: equals,
        };
    }
    renderTreeData(content, templateData, context) {
        const data = content.treeData;
        const treeDataIndex = context.preceedingContentParts.filter(part => part instanceof chatTreeContentPart_js_1.ChatTreeContentPart).length;
        const treePart = this.instantiationService.createInstance(chatTreeContentPart_js_1.ChatTreeContentPart, data, context.element, this._treePool, treeDataIndex);
        treePart.addDisposable(treePart.onDidChangeHeight(() => {
            this.updateItemHeight(templateData);
        }));
        if ((0, chatViewModel_js_1.isResponseVM)(context.element)) {
            const fileTreeFocusInfo = {
                treeDataId: data.uri.toString(),
                treeIndex: treeDataIndex,
                focus() {
                    treePart.domFocus();
                }
            };
            // TODO@roblourens there's got to be a better way to navigate trees
            treePart.addDisposable(treePart.onDidFocus(() => {
                this.focusedFileTreesByResponseId.set(context.element.id, fileTreeFocusInfo.treeIndex);
            }));
            const fileTrees = this.fileTreesByResponseId.get(context.element.id) ?? [];
            fileTrees.push(fileTreeFocusInfo);
            this.fileTreesByResponseId.set(context.element.id, (0, arrays_js_1.distinct)(fileTrees, (v) => v.treeDataId));
            treePart.addDisposable((0, lifecycle_js_1.toDisposable)(() => this.fileTreesByResponseId.set(context.element.id, fileTrees.filter(v => v.treeDataId !== data.uri.toString()))));
        }
        return treePart;
    }
    renderMultiDiffData(content, templateData, context) {
        const multiDiffPart = this.instantiationService.createInstance(chatMultiDiffContentPart_js_1.ChatMultiDiffContentPart, content, context.element);
        multiDiffPart.addDisposable(multiDiffPart.onDidChangeHeight(() => {
            this.updateItemHeight(templateData);
        }));
        return multiDiffPart;
    }
    renderContentReferencesListData(references, labelOverride, context, templateData) {
        const referencesPart = this.instantiationService.createInstance(chatReferencesContentPart_js_1.ChatUsedReferencesListContentPart, references.references, labelOverride, context, this._contentReferencesListPool, { expandedWhenEmptyResponse: (0, chat_js_1.checkModeOption)(this.delegate.currentChatMode(), this.rendererOptions.referencesExpandedWhenEmptyResponse) });
        referencesPart.addDisposable(referencesPart.onDidChangeHeight(() => {
            this.updateItemHeight(templateData);
        }));
        return referencesPart;
    }
    renderCodeCitations(citations, context, templateData) {
        const citationsPart = this.instantiationService.createInstance(chatCodeCitationContentPart_js_1.ChatCodeCitationContentPart, citations, context);
        return citationsPart;
    }
    handleRenderedCodeblocks(element, part, codeBlockStartIndex) {
        if (!part.addDisposable || part.codeblocksPartId === undefined) {
            return;
        }
        const codeBlocksByResponseId = this.codeBlocksByResponseId.get(element.id) ?? [];
        this.codeBlocksByResponseId.set(element.id, codeBlocksByResponseId);
        part.addDisposable((0, lifecycle_js_1.toDisposable)(() => {
            const codeBlocksByResponseId = this.codeBlocksByResponseId.get(element.id);
            if (codeBlocksByResponseId) {
                // Only delete if this is my code block
                part.codeblocks?.forEach((info, i) => {
                    const codeblock = codeBlocksByResponseId[codeBlockStartIndex + i];
                    if (codeblock?.ownerMarkdownPartId === part.codeblocksPartId) {
                        delete codeBlocksByResponseId[codeBlockStartIndex + i];
                    }
                });
            }
        }));
        part.codeblocks?.forEach((info, i) => {
            codeBlocksByResponseId[codeBlockStartIndex + i] = info;
            part.addDisposable((0, lifecycle_js_1.thenIfNotDisposed)(info.uriPromise, uri => {
                if (!uri) {
                    return;
                }
                this.codeBlocksByEditorUri.set(uri, info);
                part.addDisposable((0, lifecycle_js_1.toDisposable)(() => {
                    const codeblock = this.codeBlocksByEditorUri.get(uri);
                    if (codeblock?.ownerMarkdownPartId === part.codeblocksPartId) {
                        this.codeBlocksByEditorUri.delete(uri);
                    }
                }));
            }));
        });
    }
    renderToolInvocation(toolInvocation, context, templateData) {
        const codeBlockStartIndex = context.codeBlockStartIndex;
        const part = this.instantiationService.createInstance(chatToolInvocationPart_js_1.ChatToolInvocationPart, toolInvocation, context, this.chatContentMarkdownRenderer, this._contentReferencesListPool, this._toolEditorPool, () => this._currentLayoutWidth, this._toolInvocationCodeBlockCollection, this._announcedToolProgressKeys, codeBlockStartIndex);
        part.addDisposable(part.onDidChangeHeight(() => {
            this.updateItemHeight(templateData);
        }));
        this.handleRenderedCodeblocks(context.element, part, codeBlockStartIndex);
        // handling for when we want to put tool invocations inside a thinking part
        const collapsedToolsMode = this.configService.getValue('chat.agent.thinking.collapsedTools');
        if ((0, chatViewModel_js_1.isResponseVM)(context.element) && collapsedToolsMode !== constants_js_1.CollapsedToolsDisplayMode.Off) {
            // create thinking part if it doesn't exist yet
            const lastThinking = this.getLastThinkingPart(templateData.renderedParts);
            if (!lastThinking && part?.domNode && toolInvocation.presentation !== 'hidden' && this.shouldPinPart(toolInvocation, context.element) && collapsedToolsMode === constants_js_1.CollapsedToolsDisplayMode.Always) {
                const thinkingPart = this.renderThinkingPart({
                    kind: 'thinking',
                }, context, templateData);
                if (thinkingPart instanceof chatThinkingContentPart_js_1.ChatThinkingContentPart) {
                    thinkingPart.appendItem(part?.domNode, toolInvocation.toolId, toolInvocation);
                    thinkingPart.addDisposable(part);
                    thinkingPart.addDisposable(thinkingPart.onDidChangeHeight(() => {
                        this.updateItemHeight(templateData);
                    }));
                }
                return thinkingPart;
            }
            if (this.shouldPinPart(toolInvocation, context.element)) {
                if (lastThinking && part?.domNode && toolInvocation.presentation !== 'hidden') {
                    lastThinking.appendItem(part?.domNode, toolInvocation.toolId, toolInvocation);
                    lastThinking.addDisposable(part);
                }
            }
            else {
                this.finalizeCurrentThinkingPart(context, templateData);
            }
        }
        return part;
    }
    renderExtensionsContent(extensionsContent, context, templateData) {
        const part = this.instantiationService.createInstance(chatExtensionsContentPart_js_1.ChatExtensionsContentPart, extensionsContent);
        part.addDisposable(part.onDidChangeHeight(() => this.updateItemHeight(templateData)));
        return part;
    }
    renderPullRequestContent(pullRequestContent, context, templateData) {
        const part = this.instantiationService.createInstance(chatPullRequestContentPart_js_1.ChatPullRequestContentPart, pullRequestContent);
        part.addDisposable(part.onDidChangeHeight(() => this.updateItemHeight(templateData)));
        return part;
    }
    renderProgressTask(task, templateData, context) {
        if (!(0, chatViewModel_js_1.isResponseVM)(context.element)) {
            return;
        }
        const taskPart = this.instantiationService.createInstance(chatTaskContentPart_js_1.ChatTaskContentPart, task, this._contentReferencesListPool, this.chatContentMarkdownRenderer, context);
        taskPart.addDisposable(taskPart.onDidChangeHeight(() => {
            this.updateItemHeight(templateData);
        }));
        return taskPart;
    }
    renderConfirmation(context, confirmation, templateData) {
        const part = this.instantiationService.createInstance(chatConfirmationContentPart_js_1.ChatConfirmationContentPart, confirmation, context);
        part.addDisposable(part.onDidChangeHeight(() => this.updateItemHeight(templateData)));
        return part;
    }
    renderElicitation(context, elicitation, templateData) {
        if (elicitation.kind === 'elicitationSerialized' ? elicitation.isHidden : elicitation.isHidden?.get()) {
            return this.renderNoContent(other => elicitation.kind === other.kind);
        }
        const part = this.instantiationService.createInstance(chatElicitationContentPart_js_1.ChatElicitationContentPart, elicitation, context);
        part.addDisposable(part.onDidChangeHeight(() => this.updateItemHeight(templateData)));
        return part;
    }
    renderChangesSummary(content, context, templateData) {
        const part = this.instantiationService.createInstance(chatChangesSummaryPart_js_1.ChatCheckpointFileChangesSummaryContentPart, content, context);
        part.addDisposable(part.onDidChangeHeight(() => { this.updateItemHeight(templateData); }));
        return part;
    }
    renderAttachments(variables, contentReferences, templateData) {
        return this.instantiationService.createInstance(chatAttachmentsContentPart_js_1.ChatAttachmentsContentPart, {
            variables,
            contentReferences,
            domNode: undefined
        });
    }
    renderTextEdit(context, chatTextEdit, templateData) {
        const textEditPart = this.instantiationService.createInstance(chatTextEditContentPart_js_1.ChatTextEditContentPart, chatTextEdit, context, this.rendererOptions, this._diffEditorPool, this._currentLayoutWidth);
        textEditPart.addDisposable(textEditPart.onDidChangeHeight(() => {
            textEditPart.layout(this._currentLayoutWidth);
            this.updateItemHeight(templateData);
        }));
        return textEditPart;
    }
    renderMarkdown(markdown, templateData, context) {
        this.finalizeCurrentThinkingPart(context, templateData);
        const element = context.element;
        const fillInIncompleteTokens = (0, chatViewModel_js_1.isResponseVM)(element) && (!element.isComplete || element.isCanceled || element.errorDetails?.responseIsFiltered || element.errorDetails?.responseIsIncomplete || !!element.renderData);
        const codeBlockStartIndex = context.codeBlockStartIndex;
        const markdownPart = templateData.instantiationService.createInstance(chatMarkdownContentPart_js_1.ChatMarkdownContentPart, markdown, context, this._editorPool, fillInIncompleteTokens, codeBlockStartIndex, this.chatContentMarkdownRenderer, undefined, this._currentLayoutWidth, this.codeBlockModelCollection, {});
        if ((0, chatViewModel_js_1.isRequestVM)(element)) {
            markdownPart.domNode.tabIndex = 0;
            if (this.configService.getValue('chat.editRequests') === 'inline' && this.rendererOptions.editable) {
                markdownPart.domNode.classList.add('clickable');
                markdownPart.addDisposable(dom.addDisposableListener(markdownPart.domNode, dom.EventType.CLICK, (e) => {
                    if (this.viewModel?.editing?.id === element.id) {
                        return;
                    }
                    // Don't handle clicks on links
                    const clickedElement = e.target;
                    if (clickedElement.tagName === 'A') {
                        return;
                    }
                    // Don't handle if there's a text selection in the window
                    const selection = dom.getWindow(templateData.rowContainer).getSelection();
                    if (selection && !selection.isCollapsed && selection.toString().length > 0) {
                        return;
                    }
                    // Don't handle if there's a selection in code block
                    const monacoEditor = dom.findParentWithClass(clickedElement, 'monaco-editor');
                    if (monacoEditor) {
                        const editorPart = Array.from(this.editorsInUse()).find(editor => editor.element.contains(monacoEditor));
                        if (editorPart?.editor.getSelection()?.isEmpty() === false) {
                            return;
                        }
                    }
                    e.preventDefault();
                    e.stopPropagation();
                    this._onDidClickRequest.fire(templateData);
                }));
                markdownPart.addDisposable(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('element'), markdownPart.domNode, (0, nls_js_1.localize)('requestMarkdownPartTitle', "Click to Edit"), { trapFocus: true }));
            }
            markdownPart.addDisposable(dom.addDisposableListener(markdownPart.domNode, dom.EventType.FOCUS, () => {
                this.hoverVisible(templateData.requestHover);
            }));
            markdownPart.addDisposable(dom.addDisposableListener(markdownPart.domNode, dom.EventType.BLUR, () => {
                this.hoverHidden(templateData.requestHover);
            }));
        }
        markdownPart.addDisposable(markdownPart.onDidChangeHeight(() => {
            markdownPart.layout(this._currentLayoutWidth);
            this.updateItemHeight(templateData);
        }));
        this.handleRenderedCodeblocks(element, markdownPart, codeBlockStartIndex);
        return markdownPart;
    }
    renderThinkingPart(content, context, templateData) {
        // TODO @justschen @karthiknadig: remove this when OSWE moves off commentary channel
        if (!content.id) {
            content.id = Date.now().toString();
        }
        // if array, we do a naive part by part rendering for now
        if (Array.isArray(content.value)) {
            if (content.value.length < 1) {
                const lastThinking = this.getLastThinkingPart(templateData.renderedParts);
                lastThinking?.finalizeTitleIfDefault();
                return this.renderNoContent(other => content.kind === other.kind);
            }
            let lastPart;
            for (const item of content.value) {
                if (item) {
                    const lastThinkingPart = lastPart instanceof chatThinkingContentPart_js_1.ChatThinkingContentPart && lastPart.getIsActive() ? lastPart : undefined;
                    if (lastThinkingPart) {
                        lastThinkingPart.setupThinkingContainer({ ...content, value: item }, context);
                    }
                    else {
                        const itemContent = { ...content, value: item };
                        const itemPart = templateData.instantiationService.createInstance(chatThinkingContentPart_js_1.ChatThinkingContentPart, itemContent, context, this.chatContentMarkdownRenderer);
                        itemPart.addDisposable(itemPart.onDidChangeHeight(() => this.updateItemHeight(templateData)));
                        lastPart = itemPart;
                    }
                }
            }
            return lastPart ?? this.renderNoContent(other => content.kind === other.kind);
            // non-array, handle case where we are currently thinking vs. starting a new thinking part
        }
        else {
            const lastActiveThinking = this.getLastThinkingPart(templateData.renderedParts);
            if (lastActiveThinking) {
                lastActiveThinking.setupThinkingContainer(content, context);
                return lastActiveThinking;
            }
            else {
                const part = templateData.instantiationService.createInstance(chatThinkingContentPart_js_1.ChatThinkingContentPart, content, context, this.chatContentMarkdownRenderer);
                part.addDisposable(part.onDidChangeHeight(() => this.updateItemHeight(templateData)));
                return part;
            }
        }
    }
    disposeElement(node, index, templateData, details) {
        this.traceLayout('disposeElement', `Disposing element, index=${index}`);
        templateData.elementDisposables.clear();
        if (templateData.currentElement && !this.viewModel?.editing) {
            this.templateDataByRequestId.delete(templateData.currentElement.id);
        }
        if ((0, chatViewModel_js_1.isRequestVM)(node.element) && node.element.id === this.viewModel?.editing?.id && details?.onScroll) {
            this._onDidDispose.fire(templateData);
        }
        // Don't retain the toolbar context which includes chat viewmodels
        if (templateData.titleToolbar) {
            templateData.titleToolbar.context = undefined;
        }
        templateData.footerToolbar.context = undefined;
    }
    renderMcpServersInteractionRequired(content, context, templateData) {
        return this.instantiationService.createInstance(chatMcpServersInteractionContentPart_js_1.ChatMcpServersInteractionContentPart, content, context);
    }
    disposeTemplate(templateData) {
        templateData.templateDisposables.dispose();
    }
    hoverVisible(requestHover) {
        requestHover.style.opacity = '1';
    }
    hoverHidden(requestHover) {
        requestHover.style.opacity = '0';
    }
}
exports.ChatListItemRenderer = ChatListItemRenderer;
ChatListItemRenderer.ID = 'item';
class ChatListDelegate {
    constructor(defaultElementHeight, logService) {
        this.defaultElementHeight = defaultElementHeight;
        this.logService = logService;
    }
    _traceLayout(method, message) {
        if (forceVerboseLayoutTracing) {
            this.logService.info(`ChatListDelegate#${method}: ${message}`);
        }
        else {
            this.logService.trace(`ChatListDelegate#${method}: ${message}`);
        }
    }
    getHeight(element) {
        const kind = (0, chatViewModel_js_1.isRequestVM)(element) ? 'request' : 'response';
        const height = element.currentRenderedHeight ?? this.defaultElementHeight;
        this._traceLayout('getHeight', `${kind}, height=${height}`);
        return height;
    }
    getTemplateId(element) {
        return ChatListItemRenderer.ID;
    }
    hasDynamicHeight(element) {
        return true;
    }
}
exports.ChatListDelegate = ChatListDelegate;
const voteDownDetailLabels = {
    [chatService_js_1.ChatAgentVoteDownReason.IncorrectCode]: (0, nls_js_1.localize)('incorrectCode', "Suggested incorrect code"),
    [chatService_js_1.ChatAgentVoteDownReason.DidNotFollowInstructions]: (0, nls_js_1.localize)('didNotFollowInstructions', "Didn't follow instructions"),
    [chatService_js_1.ChatAgentVoteDownReason.MissingContext]: (0, nls_js_1.localize)('missingContext', "Missing context"),
    [chatService_js_1.ChatAgentVoteDownReason.OffensiveOrUnsafe]: (0, nls_js_1.localize)('offensiveOrUnsafe', "Offensive or unsafe"),
    [chatService_js_1.ChatAgentVoteDownReason.PoorlyWrittenOrFormatted]: (0, nls_js_1.localize)('poorlyWrittenOrFormatted', "Poorly written or formatted"),
    [chatService_js_1.ChatAgentVoteDownReason.RefusedAValidRequest]: (0, nls_js_1.localize)('refusedAValidRequest', "Refused a valid request"),
    [chatService_js_1.ChatAgentVoteDownReason.IncompleteCode]: (0, nls_js_1.localize)('incompleteCode', "Incomplete code"),
    [chatService_js_1.ChatAgentVoteDownReason.WillReportIssue]: (0, nls_js_1.localize)('reportIssue', "Report an issue"),
    [chatService_js_1.ChatAgentVoteDownReason.Other]: (0, nls_js_1.localize)('other', "Other"),
};
class ChatVoteDownButton extends dropdownActionViewItem_js_1.DropdownMenuActionViewItem {
    constructor(action, options, commandService, issueService, logService, contextMenuService) {
        super(action, { getActions: () => this.getActions(), }, contextMenuService, {
            ...options,
            classNames: themables_js_1.ThemeIcon.asClassNameArray(codicons_js_1.Codicon.thumbsdown),
        });
        this.commandService = commandService;
        this.issueService = issueService;
        this.logService = logService;
    }
    getActions() {
        return [
            this.getVoteDownDetailAction(chatService_js_1.ChatAgentVoteDownReason.IncorrectCode),
            this.getVoteDownDetailAction(chatService_js_1.ChatAgentVoteDownReason.DidNotFollowInstructions),
            this.getVoteDownDetailAction(chatService_js_1.ChatAgentVoteDownReason.IncompleteCode),
            this.getVoteDownDetailAction(chatService_js_1.ChatAgentVoteDownReason.MissingContext),
            this.getVoteDownDetailAction(chatService_js_1.ChatAgentVoteDownReason.PoorlyWrittenOrFormatted),
            this.getVoteDownDetailAction(chatService_js_1.ChatAgentVoteDownReason.RefusedAValidRequest),
            this.getVoteDownDetailAction(chatService_js_1.ChatAgentVoteDownReason.OffensiveOrUnsafe),
            this.getVoteDownDetailAction(chatService_js_1.ChatAgentVoteDownReason.Other),
            {
                id: 'reportIssue',
                label: voteDownDetailLabels[chatService_js_1.ChatAgentVoteDownReason.WillReportIssue],
                tooltip: '',
                enabled: true,
                class: undefined,
                run: async (context) => {
                    if (!(0, chatViewModel_js_1.isResponseVM)(context)) {
                        this.logService.error('ChatVoteDownButton#run: invalid context');
                        return;
                    }
                    await this.commandService.executeCommand(chatTitleActions_js_1.MarkUnhelpfulActionId, context, chatService_js_1.ChatAgentVoteDownReason.WillReportIssue);
                    await this.issueService.openReporter({ extensionId: context.agent?.extensionId.value });
                }
            }
        ];
    }
    render(container) {
        super.render(container);
        this.element?.classList.toggle('checked', this.action.checked);
    }
    getVoteDownDetailAction(reason) {
        const label = voteDownDetailLabels[reason];
        return {
            id: chatTitleActions_js_1.MarkUnhelpfulActionId,
            label,
            tooltip: '',
            enabled: true,
            checked: this._context.voteDownReason === reason,
            class: undefined,
            run: async (context) => {
                if (!(0, chatViewModel_js_1.isResponseVM)(context)) {
                    this.logService.error('ChatVoteDownButton#getVoteDownDetailAction: invalid context');
                    return;
                }
                await this.commandService.executeCommand(chatTitleActions_js_1.MarkUnhelpfulActionId, context, reason);
            }
        };
    }
}
exports.ChatVoteDownButton = ChatVoteDownButton;
