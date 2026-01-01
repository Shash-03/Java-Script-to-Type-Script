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
exports.ChatStatusWidget = void 0;
require("./media/chatStatusWidget.css");
const dom = __importStar(require("../../../../../../base/browser/dom.js"));
const button_js_1 = require("../../../../../../base/browser/ui/button/button.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../../../nls.js");
const contextkey_js_1 = require("../../../../../../platform/contextkey/common/contextkey.js");
const defaultStyles_js_1 = require("../../../../../../platform/theme/browser/defaultStyles.js");
const chatEntitlementService_js_1 = require("../../../../../services/chat/common/chatEntitlementService.js");
const chatInputPartWidgets_js_1 = require("./chatInputPartWidgets.js");
const chatContextKeys_js_1 = require("../../../common/actions/chatContextKeys.js");
const chatActions_js_1 = require("../../actions/chatActions.js");
const $ = dom.$;
/**
 * Widget that displays a status message with an optional action button.
 * Only shown for free tier users when the setting is enabled (experiment controlled via onExP tag).
 */
class ChatStatusWidget extends lifecycle_js_1.Disposable {
    constructor(chatEntitlementService, commandService, configurationService) {
        super();
        this.chatEntitlementService = chatEntitlementService;
        this.commandService = commandService;
        this.configurationService = configurationService;
        this._onDidChangeHeight = this._register(new event_js_1.Emitter());
        this.onDidChangeHeight = this._onDidChangeHeight.event;
        this.domNode = $('.chat-status-widget');
        this.domNode.style.display = 'none';
        this.initializeIfEnabled();
    }
    initializeIfEnabled() {
        const enabledSku = this.configurationService.getValue('chat.statusWidget.sku');
        if (enabledSku !== 'free' && enabledSku !== 'anonymous') {
            return;
        }
        const entitlement = this.chatEntitlementService.entitlement;
        const isAnonymous = this.chatEntitlementService.anonymous;
        if (enabledSku === 'anonymous' && isAnonymous) {
            this.createWidgetContent(enabledSku);
        }
        else if (enabledSku === 'free' && entitlement === chatEntitlementService_js_1.ChatEntitlement.Free) {
            this.createWidgetContent(enabledSku);
        }
        else {
            return;
        }
        this.domNode.style.display = '';
        this._onDidChangeHeight.fire();
    }
    get height() {
        return this.domNode.style.display === 'none' ? 0 : this.domNode.offsetHeight;
    }
    createWidgetContent(enabledSku) {
        const contentContainer = $('.chat-status-content');
        this.messageElement = $('.chat-status-message');
        contentContainer.appendChild(this.messageElement);
        const actionContainer = $('.chat-status-action');
        this.actionButton = this._register(new button_js_1.Button(actionContainer, {
            ...defaultStyles_js_1.defaultButtonStyles,
            supportIcons: true
        }));
        this.actionButton.element.classList.add('chat-status-button');
        if (enabledSku === 'anonymous') {
            const message = (0, nls_js_1.localize)('chat.anonymousRateLimited.message', "You've reached the limit for chat messages. Try Copilot Pro for free.");
            const buttonLabel = (0, nls_js_1.localize)('chat.anonymousRateLimited.signIn', "Sign In");
            this.messageElement.textContent = message;
            this.actionButton.label = buttonLabel;
            this.actionButton.element.ariaLabel = (0, nls_js_1.localize)('chat.anonymousRateLimited.signIn.ariaLabel', "{0} {1}", message, buttonLabel);
        }
        else {
            const message = (0, nls_js_1.localize)('chat.freeQuotaExceeded.message', "You've reached the limit for chat messages.");
            const buttonLabel = (0, nls_js_1.localize)('chat.freeQuotaExceeded.upgrade', "Upgrade");
            this.messageElement.textContent = message;
            this.actionButton.label = buttonLabel;
            this.actionButton.element.ariaLabel = (0, nls_js_1.localize)('chat.freeQuotaExceeded.upgrade.ariaLabel', "{0} {1}", message, buttonLabel);
        }
        this._register(this.actionButton.onDidClick(async () => {
            const commandId = this.chatEntitlementService.anonymous
                ? chatActions_js_1.CHAT_SETUP_ACTION_ID
                : 'workbench.action.chat.upgradePlan';
            await this.commandService.executeCommand(commandId);
        }));
        this.domNode.appendChild(contentContainer);
        this.domNode.appendChild(actionContainer);
    }
}
exports.ChatStatusWidget = ChatStatusWidget;
ChatStatusWidget.ID = 'chatStatusWidget';
chatInputPartWidgets_js_1.ChatInputPartWidgetsRegistry.register(ChatStatusWidget.ID, ChatStatusWidget, contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.chatQuotaExceeded, chatContextKeys_js_1.ChatContextKeys.chatSessionIsEmpty, contextkey_js_1.ContextKeyExpr.or(chatContextKeys_js_1.ChatContextKeys.Entitlement.planFree, chatEntitlementService_js_1.ChatEntitlementContextKeys.chatAnonymous)));
