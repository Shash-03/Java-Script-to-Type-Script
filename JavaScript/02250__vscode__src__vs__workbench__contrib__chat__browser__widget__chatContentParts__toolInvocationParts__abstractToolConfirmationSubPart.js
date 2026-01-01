"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.AbstractToolConfirmationSubPart = void 0;
const codicons_js_1 = require("../../../../../../../base/common/codicons.js");
const lifecycle_js_1 = require("../../../../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../../../../nls.js");
const chatContextKeys_js_1 = require("../../../../common/actions/chatContextKeys.js");
const chatService_js_1 = require("../../../../common/chatService/chatService.js");
const chatConfirmationWidget_js_1 = require("../chatConfirmationWidget.js");
const chatToolInvocationSubPart_js_1 = require("./chatToolInvocationSubPart.js");
/**
 * Base class for a tool confirmation.
 *
 * note that implementors MUST call render() after they construct.
 */
class AbstractToolConfirmationSubPart extends chatToolInvocationSubPart_js_1.BaseChatToolInvocationSubPart {
    constructor(toolInvocation, context, instantiationService, keybindingService, contextKeyService, chatWidgetService, languageModelToolsService) {
        super(toolInvocation);
        this.toolInvocation = toolInvocation;
        this.context = context;
        this.instantiationService = instantiationService;
        this.keybindingService = keybindingService;
        this.contextKeyService = contextKeyService;
        this.chatWidgetService = chatWidgetService;
        this.languageModelToolsService = languageModelToolsService;
        if (toolInvocation.kind !== 'toolInvocation') {
            throw new Error('Confirmation only works with live tool invocations');
        }
    }
    render(config) {
        const { keybindingService, languageModelToolsService, toolInvocation } = this;
        const allowKeybinding = keybindingService.lookupKeybinding(config.allowActionId)?.getLabel();
        const allowTooltip = allowKeybinding ? `${config.allowLabel} (${allowKeybinding})` : config.allowLabel;
        const skipKeybinding = keybindingService.lookupKeybinding(config.skipActionId)?.getLabel();
        const skipTooltip = skipKeybinding ? `${config.skipLabel} (${skipKeybinding})` : config.skipLabel;
        const additionalActions = this.additionalPrimaryActions();
        const buttons = [
            {
                label: config.allowLabel,
                tooltip: allowTooltip,
                data: () => {
                    this.confirmWith(toolInvocation, { type: chatService_js_1.ToolConfirmKind.UserAction });
                },
                moreActions: additionalActions.length > 0 ? additionalActions : undefined,
            },
            {
                label: (0, nls_js_1.localize)('skip', "Skip"),
                tooltip: skipTooltip,
                data: () => {
                    this.confirmWith(toolInvocation, { type: chatService_js_1.ToolConfirmKind.Skipped });
                },
                isSecondary: true,
            }
        ];
        const contentElement = this.createContentElement();
        const tool = languageModelToolsService.getTool(toolInvocation.toolId);
        const confirmWidget = this._register(this.instantiationService.createInstance((chatConfirmationWidget_js_1.ChatCustomConfirmationWidget), this.context, {
            title: this.getTitle(),
            icon: tool?.icon && 'id' in tool.icon ? tool.icon : codicons_js_1.Codicon.tools,
            subtitle: config.subtitle,
            buttons,
            message: contentElement,
            toolbarData: {
                arg: toolInvocation,
                partType: config.partType,
                partSource: toolInvocation.source.type
            }
        }));
        const hasToolConfirmation = chatContextKeys_js_1.ChatContextKeys.Editing.hasToolConfirmation.bindTo(this.contextKeyService);
        hasToolConfirmation.set(true);
        this._register(confirmWidget.onDidClick(button => {
            button.data();
            this.chatWidgetService.getWidgetBySessionResource(this.context.element.sessionResource)?.focusInput();
        }));
        this._register(confirmWidget.onDidChangeHeight(() => this._onDidChangeHeight.fire()));
        this._register((0, lifecycle_js_1.toDisposable)(() => hasToolConfirmation.reset()));
        this.domNode = confirmWidget.domNode;
    }
    confirmWith(toolInvocation, reason) {
        chatService_js_1.IChatToolInvocation.confirmWith(toolInvocation, reason);
    }
    additionalPrimaryActions() {
        return [];
    }
}
exports.AbstractToolConfirmationSubPart = AbstractToolConfirmationSubPart;
