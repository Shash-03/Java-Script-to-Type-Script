"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatWorkingProgressContentPart = exports.ChatProgressSubPart = exports.ChatProgressContentPart = void 0;
const dom_js_1 = require("../../../../../../base/browser/dom.js");
const aria_js_1 = require("../../../../../../base/browser/ui/aria/aria.js");
const codicons_js_1 = require("../../../../../../base/common/codicons.js");
const htmlContent_js_1 = require("../../../../../../base/common/htmlContent.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const themables_js_1 = require("../../../../../../base/common/themables.js");
const nls_js_1 = require("../../../../../../nls.js");
const chatService_js_1 = require("../../../common/chatService/chatService.js");
const chatViewModel_js_1 = require("../../../common/model/chatViewModel.js");
const chatInlineAnchorWidget_js_1 = require("./chatInlineAnchorWidget.js");
const accessibilityConfiguration_js_1 = require("../../../../accessibility/browser/accessibilityConfiguration.js");
const hover_js_1 = require("../../../../../../base/browser/ui/hover/hover.js");
class ChatProgressContentPart extends lifecycle_js_1.Disposable {
    constructor(progress, chatContentMarkdownRenderer, context, forceShowSpinner, forceShowMessage, icon, toolInvocation, instantiationService, chatMarkdownAnchorService, configurationService) {
        super();
        this.chatContentMarkdownRenderer = chatContentMarkdownRenderer;
        this.toolInvocation = toolInvocation;
        this.instantiationService = instantiationService;
        this.chatMarkdownAnchorService = chatMarkdownAnchorService;
        this.configurationService = configurationService;
        this.renderedMessage = this._register(new lifecycle_js_1.MutableDisposable());
        const followingContent = context.content.slice(context.contentIndex + 1);
        this.showSpinner = forceShowSpinner ?? shouldShowSpinner(followingContent, context.element);
        this.isHidden = forceShowMessage !== true && followingContent.some(part => part.kind !== 'progressMessage');
        if (this.isHidden) {
            // Placeholder, don't show the progress message
            this.domNode = (0, dom_js_1.$)('');
            return;
        }
        if (this.showSpinner && !this.configurationService.getValue(accessibilityConfiguration_js_1.AccessibilityWorkbenchSettingId.VerboseChatProgressUpdates)) {
            // TODO@roblourens is this the right place for this?
            // this step is in progress, communicate it to SR users
            (0, aria_js_1.alert)(progress.content.value);
        }
        const codicon = icon ? icon : this.showSpinner ? themables_js_1.ThemeIcon.modify(codicons_js_1.Codicon.loading, 'spin') : codicons_js_1.Codicon.check;
        const result = this.chatContentMarkdownRenderer.render(progress.content);
        result.element.classList.add('progress-step');
        (0, chatInlineAnchorWidget_js_1.renderFileWidgets)(result.element, this.instantiationService, this.chatMarkdownAnchorService, this._store);
        const tooltip = this.createApprovalMessage();
        const progressPart = this._register(instantiationService.createInstance(ChatProgressSubPart, result.element, codicon, tooltip));
        this.domNode = progressPart.domNode;
        this.renderedMessage.value = result;
    }
    updateMessage(content) {
        if (this.isHidden) {
            return;
        }
        // Render the new message
        const result = this._register(this.chatContentMarkdownRenderer.render(content));
        result.element.classList.add('progress-step');
        (0, chatInlineAnchorWidget_js_1.renderFileWidgets)(result.element, this.instantiationService, this.chatMarkdownAnchorService, this._store);
        // Replace the old message container with the new one
        if (this.renderedMessage.value) {
            this.renderedMessage.value.element.replaceWith(result.element);
        }
        else {
            this.domNode.appendChild(result.element);
        }
        this.renderedMessage.value = result;
    }
    hasSameContent(other, followingContent, element) {
        // Progress parts render render until some other content shows up, then they hide.
        // When some other content shows up, need to signal to be rerendered as hidden.
        if (followingContent.some(part => part.kind !== 'progressMessage') && !this.isHidden) {
            return false;
        }
        // Needs rerender when spinner state changes
        const showSpinner = shouldShowSpinner(followingContent, element);
        return other.kind === 'progressMessage' && this.showSpinner === showSpinner;
    }
    createApprovalMessage() {
        if (!this.toolInvocation) {
            return undefined;
        }
        const reason = chatService_js_1.IChatToolInvocation.executionConfirmedOrDenied(this.toolInvocation);
        if (!reason || typeof reason === 'boolean') {
            return undefined;
        }
        let md;
        switch (reason.type) {
            case chatService_js_1.ToolConfirmKind.Setting:
                md = (0, nls_js_1.localize)('chat.autoapprove.setting', 'Auto approved by {0}', (0, htmlContent_js_1.createMarkdownCommandLink)({ title: '`' + reason.id + '`', id: 'workbench.action.openSettings', arguments: [reason.id] }, false));
                break;
            case chatService_js_1.ToolConfirmKind.LmServicePerTool:
                md = reason.scope === 'session'
                    ? (0, nls_js_1.localize)('chat.autoapprove.lmServicePerTool.session', 'Auto approved for this session')
                    : reason.scope === 'workspace'
                        ? (0, nls_js_1.localize)('chat.autoapprove.lmServicePerTool.workspace', 'Auto approved for this workspace')
                        : (0, nls_js_1.localize)('chat.autoapprove.lmServicePerTool.profile', 'Auto approved for this profile');
                md += ' (' + (0, htmlContent_js_1.createMarkdownCommandLink)({ title: (0, nls_js_1.localize)('edit', 'Edit'), id: 'workbench.action.chat.editToolApproval', arguments: [reason.scope] }) + ')';
                break;
            case chatService_js_1.ToolConfirmKind.UserAction:
            case chatService_js_1.ToolConfirmKind.Denied:
            case chatService_js_1.ToolConfirmKind.ConfirmationNotNeeded:
            default:
                return;
        }
        if (!md) {
            return undefined;
        }
        return new htmlContent_js_1.MarkdownString(md, { isTrusted: true });
    }
}
exports.ChatProgressContentPart = ChatProgressContentPart;
function shouldShowSpinner(followingContent, element) {
    return (0, chatViewModel_js_1.isResponseVM)(element) && !element.isComplete && followingContent.length === 0;
}
class ChatProgressSubPart extends lifecycle_js_1.Disposable {
    constructor(messageElement, icon, tooltip, hoverService) {
        super();
        this.domNode = (0, dom_js_1.$)('.progress-container');
        const iconElement = (0, dom_js_1.$)('div');
        iconElement.classList.add(...themables_js_1.ThemeIcon.asClassNameArray(icon));
        if (tooltip) {
            this._register(hoverService.setupDelayedHover(iconElement, {
                content: tooltip,
                style: hover_js_1.HoverStyle.Pointer,
            }));
        }
        (0, dom_js_1.append)(this.domNode, iconElement);
        messageElement.classList.add('progress-step');
        (0, dom_js_1.append)(this.domNode, messageElement);
    }
}
exports.ChatProgressSubPart = ChatProgressSubPart;
class ChatWorkingProgressContentPart extends ChatProgressContentPart {
    constructor(_workingProgress, chatContentMarkdownRenderer, context, instantiationService, chatMarkdownAnchorService, configurationService, languageModelToolsService) {
        const progressMessage = {
            kind: 'progressMessage',
            content: new htmlContent_js_1.MarkdownString().appendText((0, nls_js_1.localize)('workingMessage', "Working..."))
        };
        super(progressMessage, chatContentMarkdownRenderer, context, undefined, undefined, undefined, undefined, instantiationService, chatMarkdownAnchorService, configurationService);
        this._register(languageModelToolsService.onDidPrepareToolCallBecomeUnresponsive(e => {
            if (context.element.sessionId === e.sessionId) {
                this.updateMessage(new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('toolCallUnresponsive', "Waiting for tool '{0}' to respond...", e.toolData.displayName)));
            }
        }));
    }
    hasSameContent(other, followingContent, element) {
        return other.kind === 'working';
    }
}
exports.ChatWorkingProgressContentPart = ChatWorkingProgressContentPart;
