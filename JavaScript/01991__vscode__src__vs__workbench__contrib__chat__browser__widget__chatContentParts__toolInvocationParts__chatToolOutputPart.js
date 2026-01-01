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
exports.ChatToolOutputSubPart = void 0;
const dom = __importStar(require("../../../../../../../base/browser/dom.js"));
const markdownRenderer_js_1 = require("../../../../../../../base/browser/markdownRenderer.js");
const buffer_js_1 = require("../../../../../../../base/common/buffer.js");
const cancellation_js_1 = require("../../../../../../../base/common/cancellation.js");
const codicons_js_1 = require("../../../../../../../base/common/codicons.js");
const themables_js_1 = require("../../../../../../../base/common/themables.js");
const uuid_js_1 = require("../../../../../../../base/common/uuid.js");
const nls_js_1 = require("../../../../../../../nls.js");
const chatService_js_1 = require("../../../../common/chatService/chatService.js");
const chatProgressContentPart_js_1 = require("../chatProgressContentPart.js");
const chatToolInvocationSubPart_js_1 = require("./chatToolInvocationSubPart.js");
// TODO: see if we can reuse existing types instead of adding ChatToolOutputSubPart
class ChatToolOutputSubPart extends chatToolInvocationSubPart_js_1.BaseChatToolInvocationSubPart {
    constructor(toolInvocation, context, chatOutputItemRendererService, chatWidgetService, instantiationService) {
        super(toolInvocation);
        this.context = context;
        this.chatOutputItemRendererService = chatOutputItemRendererService;
        this.chatWidgetService = chatWidgetService;
        this.instantiationService = instantiationService;
        this.codeblocks = [];
        this._disposeCts = this._register(new cancellation_js_1.CancellationTokenSource());
        const details = toolInvocation.kind === 'toolInvocation'
            ? chatService_js_1.IChatToolInvocation.resultDetails(toolInvocation)
            : {
                output: {
                    type: 'data',
                    mimeType: toolInvocation.resultDetails.output.mimeType,
                    value: (0, buffer_js_1.decodeBase64)(toolInvocation.resultDetails.output.base64Data),
                },
            };
        this.domNode = dom.$('div.tool-output-part');
        const titleEl = dom.$('.output-title');
        this.domNode.appendChild(titleEl);
        if (typeof toolInvocation.invocationMessage === 'string') {
            titleEl.textContent = toolInvocation.invocationMessage;
        }
        else {
            const md = this._register((0, markdownRenderer_js_1.renderMarkdown)(toolInvocation.invocationMessage));
            titleEl.appendChild(md.element);
        }
        this.domNode.appendChild(this.createOutputPart(toolInvocation, details));
    }
    dispose() {
        this._disposeCts.dispose(true);
        super.dispose();
    }
    createOutputPart(toolInvocation, details) {
        const vm = this.chatWidgetService.getWidgetBySessionResource(this.context.element.sessionResource)?.viewModel;
        const parent = dom.$('div.webview-output');
        parent.style.maxHeight = '80vh';
        let partState = { height: 0, webviewOrigin: (0, uuid_js_1.generateUuid)() };
        if (vm) {
            let allStates = ChatToolOutputSubPart._cachedStates.get(vm);
            if (!allStates) {
                allStates = new Map();
                ChatToolOutputSubPart._cachedStates.set(vm, allStates);
            }
            const cachedState = allStates.get(toolInvocation.toolCallId);
            if (cachedState) {
                partState = cachedState;
            }
            else {
                allStates.set(toolInvocation.toolCallId, partState);
            }
        }
        if (partState.height) {
            parent.style.height = `${partState.height}px`;
        }
        const progressMessage = dom.$('span');
        progressMessage.textContent = (0, nls_js_1.localize)('loading', 'Rendering tool output...');
        const progressPart = this._register(this.instantiationService.createInstance(chatProgressContentPart_js_1.ChatProgressSubPart, progressMessage, themables_js_1.ThemeIcon.modify(codicons_js_1.Codicon.loading, 'spin'), undefined));
        parent.appendChild(progressPart.domNode);
        // TODO: we also need to show the tool output in the UI
        this.chatOutputItemRendererService.renderOutputPart(details.output.mimeType, details.output.value.buffer, parent, { origin: partState.webviewOrigin }, this._disposeCts.token).then((renderedItem) => {
            if (this._disposeCts.token.isCancellationRequested) {
                return;
            }
            this._register(renderedItem);
            progressPart.domNode.remove();
            this._onDidChangeHeight.fire();
            this._register(renderedItem.onDidChangeHeight(newHeight => {
                this._onDidChangeHeight.fire();
                partState.height = newHeight;
            }));
            this._register(renderedItem.webview.onDidWheel(e => {
                this.chatWidgetService.getWidgetBySessionResource(this.context.element.sessionResource)?.delegateScrollFromMouseWheelEvent({
                    ...e,
                    preventDefault: () => { },
                    stopPropagation: () => { }
                });
            }));
            // When the webview is disconnected from the DOM due to being hidden, we need to reload it when it is shown again.
            const widget = this.chatWidgetService.getWidgetBySessionResource(this.context.element.sessionResource);
            if (widget) {
                this._register(widget?.onDidShow(() => {
                    renderedItem.reinitialize();
                }));
            }
        }, (error) => {
            console.error('Error rendering tool output:', error);
            const errorNode = dom.$('.output-error');
            const errorHeaderNode = dom.$('.output-error-header');
            dom.append(errorNode, errorHeaderNode);
            const iconElement = dom.$('div');
            iconElement.classList.add(...themables_js_1.ThemeIcon.asClassNameArray(codicons_js_1.Codicon.error));
            errorHeaderNode.append(iconElement);
            const errorTitleNode = dom.$('.output-error-title');
            errorTitleNode.textContent = (0, nls_js_1.localize)('chat.toolOutputError', "Error rendering the tool output");
            errorHeaderNode.append(errorTitleNode);
            const errorMessageNode = dom.$('.output-error-details');
            errorMessageNode.textContent = error?.message || String(error);
            errorNode.append(errorMessageNode);
            progressPart.domNode.replaceWith(errorNode);
        });
        return parent;
    }
}
exports.ChatToolOutputSubPart = ChatToolOutputSubPart;
/** Remembers cached state on re-render */
ChatToolOutputSubPart._cachedStates = new WeakMap();
