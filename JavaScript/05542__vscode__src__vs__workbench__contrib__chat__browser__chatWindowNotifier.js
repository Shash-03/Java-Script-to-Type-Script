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
exports.ChatWindowNotifier = void 0;
const dom = __importStar(require("../../../../base/browser/dom.js"));
const window_js_1 = require("../../../../base/browser/window.js");
const event_js_1 = require("../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const nls_js_1 = require("../../../../nls.js");
const native_js_1 = require("../../../../platform/native/common/native.js");
/**
 * Observes all live chat models and triggers OS notifications when any model
 * transitions to needing input (confirmation/elicitation).
 */
class ChatWindowNotifier extends lifecycle_js_1.Disposable {
    constructor(_chatService, _chatWidgetService, _hostService, _configurationService) {
        super();
        this._chatService = _chatService;
        this._chatWidgetService = _chatWidgetService;
        this._hostService = _hostService;
        this._configurationService = _configurationService;
        this._activeNotifications = this._register(new lifecycle_js_1.DisposableResourceMap());
        const modelTrackers = this._register(new lifecycle_js_1.DisposableResourceMap());
        this._register((0, observable_js_1.autorunIterableDelta)(reader => this._chatService.chatModels.read(reader), ({ addedValues, removedValues }) => {
            for (const model of addedValues) {
                modelTrackers.set(model.sessionResource, this._trackModel(model));
            }
            for (const model of removedValues) {
                modelTrackers.deleteAndDispose(model.sessionResource);
            }
        }));
    }
    _trackModel(model) {
        return (0, observable_js_1.autorunDelta)(model.requestNeedsInput, ({ lastValue, newValue }) => {
            const currentNeedsInput = !!newValue;
            const previousNeedsInput = !!lastValue;
            // Only notify on transition from false -> true
            if (!previousNeedsInput && currentNeedsInput && newValue) {
                this._notifyIfNeeded(model.sessionResource, newValue);
            }
            else if (previousNeedsInput && !currentNeedsInput) {
                // Clear any active notification for this session when input is no longer needed
                this._clearNotification(model.sessionResource);
            }
        });
    }
    async _notifyIfNeeded(sessionResource, info) {
        // Check configuration
        if (!this._configurationService.getValue('chat.notifyWindowOnConfirmation')) {
            return;
        }
        // Find the widget to determine the target window
        const widget = this._chatWidgetService.getWidgetBySessionResource(sessionResource);
        const targetWindow = widget ? dom.getWindow(widget.domNode) : window_js_1.mainWindow;
        // Only notify if window doesn't have focus
        if (targetWindow.document.hasFocus()) {
            return;
        }
        // Clear any existing notification for this session
        this._clearNotification(sessionResource);
        // Focus window in notify mode (flash taskbar/dock)
        await this._hostService.focus(targetWindow, { mode: native_js_1.FocusMode.Notify });
        // Create OS notification
        const notificationTitle = info.title ? (0, nls_js_1.localize)('chatTitle', "Chat: {0}", info.title) : (0, nls_js_1.localize)('chat.untitledChat', "Untitled Chat");
        const notification = await dom.triggerNotification(notificationTitle, {
            detail: info.detail ?? (0, nls_js_1.localize)('notificationDetail', "Approval needed to continue.")
        });
        if (notification) {
            const disposables = new lifecycle_js_1.DisposableStore();
            this._activeNotifications.set(sessionResource, disposables);
            disposables.add(notification);
            // Handle notification click - focus window and reveal chat
            disposables.add(event_js_1.Event.once(notification.onClick)(async () => {
                await this._hostService.focus(targetWindow, { mode: native_js_1.FocusMode.Force });
                const widget = await this._chatWidgetService.openSession(sessionResource);
                widget?.focusInput();
                this._clearNotification(sessionResource);
            }));
            // Clear notification when window gains focus
            disposables.add(this._hostService.onDidChangeFocus(focus => {
                if (focus) {
                    this._clearNotification(sessionResource);
                }
            }));
        }
    }
    _clearNotification(sessionResource) {
        this._activeNotifications.deleteAndDispose(sessionResource);
    }
}
exports.ChatWindowNotifier = ChatWindowNotifier;
ChatWindowNotifier.ID = 'workbench.contrib.chatWindowNotifier';
