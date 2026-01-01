"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatInputOutputMarkdownProgressPart = void 0;
const progressbar_js_1 = require("../../../../../../../base/browser/ui/progressbar/progressbar.js");
const buffer_js_1 = require("../../../../../../../base/common/buffer.js");
const htmlContent_js_1 = require("../../../../../../../base/common/htmlContent.js");
const lazy_js_1 = require("../../../../../../../base/common/lazy.js");
const lifecycle_js_1 = require("../../../../../../../base/common/lifecycle.js");
const mime_js_1 = require("../../../../../../../base/common/mime.js");
const observable_js_1 = require("../../../../../../../base/common/observable.js");
const resources_js_1 = require("../../../../../../../base/common/resources.js");
const nls_js_1 = require("../../../../../../../nls.js");
const chatModel_js_1 = require("../../../../common/model/chatModel.js");
const chatService_js_1 = require("../../../../common/chatService/chatService.js");
const chatToolInputOutputContentPart_js_1 = require("../chatToolInputOutputContentPart.js");
const chatToolInvocationSubPart_js_1 = require("./chatToolInvocationSubPart.js");
class ChatInputOutputMarkdownProgressPart extends chatToolInvocationSubPart_js_1.BaseChatToolInvocationSubPart {
    get codeblocks() {
        return this._codeblocks;
    }
    constructor(toolInvocation, context, codeBlockStartIndex, message, subtitle, input, output, isError, instantiationService, modelService, languageService) {
        super(toolInvocation);
        this._codeblocks = [];
        let codeBlockIndex = codeBlockStartIndex;
        const toCodePart = (data) => {
            const model = this._register(modelService.createModel(data, languageService.createById('json'), undefined, true));
            return {
                kind: 'code',
                textModel: model,
                languageId: model.getLanguageId(),
                options: {
                    hideToolbar: true,
                    reserveWidth: 19,
                    maxHeightInLines: 13,
                    verticalPadding: 5,
                    editorOptions: {
                        wordWrap: 'on'
                    }
                },
                codeBlockInfo: {
                    codeBlockIndex: codeBlockIndex++,
                    codemapperUri: undefined,
                    elementId: context.element.id,
                    focus: () => { },
                    ownerMarkdownPartId: this.codeblocksPartId,
                    uri: model.uri,
                    chatSessionResource: context.element.sessionResource,
                    uriPromise: Promise.resolve(model.uri)
                }
            };
        };
        let processedOutput = output;
        if (typeof output === 'string') { // back compat with older stored versions
            processedOutput = [{ type: 'embed', value: output, isText: true }];
        }
        const collapsibleListPart = this._register(instantiationService.createInstance(chatToolInputOutputContentPart_js_1.ChatCollapsibleInputOutputContentPart, message, subtitle, this.getAutoApproveMessageContent(), context, toCodePart(input), processedOutput && {
            parts: processedOutput.map((o, i) => {
                const permalinkBasename = o.type === 'ref' || o.uri
                    ? (0, resources_js_1.basename)(o.uri)
                    : o.mimeType && (0, mime_js_1.getExtensionForMimeType)(o.mimeType)
                        ? `file${(0, mime_js_1.getExtensionForMimeType)(o.mimeType)}`
                        : 'file' + (o.isText ? '.txt' : '.bin');
                if (o.type === 'ref') {
                    return { kind: 'data', uri: o.uri, mimeType: o.mimeType };
                }
                else if (o.isText && !o.asResource) {
                    return toCodePart(o.value);
                }
                else {
                    let decoded;
                    try {
                        if (!o.isText) {
                            decoded = (0, buffer_js_1.decodeBase64)(o.value).buffer;
                        }
                    }
                    catch {
                        // ignored
                    }
                    // Fall back to text if it's not valid base64
                    const permalinkUri = chatModel_js_1.ChatResponseResource.createUri(context.element.sessionResource, toolInvocation.toolCallId, i, permalinkBasename);
                    return { kind: 'data', value: decoded || new TextEncoder().encode(o.value), mimeType: o.mimeType, uri: permalinkUri, audience: o.audience };
                }
            }),
        }, isError, ChatInputOutputMarkdownProgressPart._expandedByDefault.get(toolInvocation) ?? false));
        this._codeblocks.push(...collapsibleListPart.codeblocks);
        this._register(collapsibleListPart.onDidChangeHeight(() => this._onDidChangeHeight.fire()));
        this._register((0, lifecycle_js_1.toDisposable)(() => ChatInputOutputMarkdownProgressPart._expandedByDefault.set(toolInvocation, collapsibleListPart.expanded)));
        const progressObservable = toolInvocation.kind === 'toolInvocation' ? toolInvocation.state.map((s, r) => s.type === chatService_js_1.IChatToolInvocation.StateKind.Executing ? s.progress.read(r) : undefined) : undefined;
        const progressBar = new lazy_js_1.Lazy(() => this._register(new progressbar_js_1.ProgressBar(collapsibleListPart.domNode)));
        if (progressObservable) {
            this._register((0, observable_js_1.autorun)(reader => {
                const progress = progressObservable?.read(reader);
                if (progress?.message) {
                    collapsibleListPart.title = progress.message;
                }
                if (progress?.progress && !chatService_js_1.IChatToolInvocation.isComplete(toolInvocation, reader)) {
                    progressBar.value.setWorked(progress.progress * 100);
                }
            }));
        }
        this.domNode = collapsibleListPart.domNode;
    }
    getAutoApproveMessageContent() {
        const reason = chatService_js_1.IChatToolInvocation.executionConfirmedOrDenied(this.toolInvocation);
        if (!reason || typeof reason === 'boolean') {
            return;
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
        return new htmlContent_js_1.MarkdownString(md, { isTrusted: true });
    }
}
exports.ChatInputOutputMarkdownProgressPart = ChatInputOutputMarkdownProgressPart;
/** Remembers expanded tool parts on re-render */
ChatInputOutputMarkdownProgressPart._expandedByDefault = new WeakMap();
