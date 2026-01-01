"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsAlerts = void 0;
const aria_js_1 = require("../../../../base/browser/ui/aria/aria.js");
const nls_js_1 = require("../../../../nls.js");
const notifications_js_1 = require("../../../common/notifications.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const errorMessage_js_1 = require("../../../../base/common/errorMessage.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const event_js_1 = require("../../../../base/common/event.js");
class NotificationsAlerts extends lifecycle_js_1.Disposable {
    constructor(model) {
        super();
        this.model = model;
        // Alert initial notifications if any
        for (const notification of model.notifications) {
            this.triggerAriaAlert(notification);
        }
        this.registerListeners();
    }
    registerListeners() {
        this._register(this.model.onDidChangeNotification(e => this.onDidChangeNotification(e)));
    }
    onDidChangeNotification(e) {
        if (e.kind === notifications_js_1.NotificationChangeType.ADD) {
            // ARIA alert for screen readers
            this.triggerAriaAlert(e.item);
            // Always log errors to console with full details
            if (e.item.severity === notification_js_1.Severity.Error) {
                if (e.item.message.original instanceof Error) {
                    console.error(e.item.message.original);
                }
                else {
                    console.error((0, errorMessage_js_1.toErrorMessage)(e.item.message.linkedText.toString(), true));
                }
            }
        }
    }
    triggerAriaAlert(notification) {
        if (notification.priority === notification_js_1.NotificationPriority.SILENT) {
            return;
        }
        // Trigger the alert again whenever the message changes
        const listener = notification.onDidChangeContent(e => {
            if (e.kind === notifications_js_1.NotificationViewItemContentChangeKind.MESSAGE) {
                this.doTriggerAriaAlert(notification);
            }
        });
        event_js_1.Event.once(notification.onDidClose)(() => listener.dispose());
        this.doTriggerAriaAlert(notification);
    }
    doTriggerAriaAlert(notification) {
        let alertText;
        if (notification.severity === notification_js_1.Severity.Error) {
            alertText = (0, nls_js_1.localize)('alertErrorMessage', "Error: {0}", notification.message.linkedText.toString());
        }
        else if (notification.severity === notification_js_1.Severity.Warning) {
            alertText = (0, nls_js_1.localize)('alertWarningMessage', "Warning: {0}", notification.message.linkedText.toString());
        }
        else {
            alertText = (0, nls_js_1.localize)('alertInfoMessage', "Info: {0}", notification.message.linkedText.toString());
        }
        (0, aria_js_1.alert)(alertText);
    }
}
exports.NotificationsAlerts = NotificationsAlerts;
