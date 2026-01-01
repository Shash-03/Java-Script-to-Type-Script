"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const notificationsList_js_1 = require("../../browser/parts/notifications/notificationsList.js");
const notifications_js_1 = require("../../common/notifications.js");
const notification_js_1 = require("../../../platform/notification/common/notification.js");
const testConfigurationService_js_1 = require("../../../platform/configuration/test/common/testConfigurationService.js");
const mockKeybindingService_js_1 = require("../../../platform/keybinding/test/common/mockKeybindingService.js");
const utils_js_1 = require("../../../base/test/common/utils.js");
suite('NotificationsList AccessibilityProvider', () => {
    const noFilter = { global: notification_js_1.NotificationsFilter.OFF, sources: new Map() };
    let configurationService;
    let keybindingService;
    let accessibilityProvider;
    const createdNotifications = [];
    setup(() => {
        configurationService = new testConfigurationService_js_1.TestConfigurationService();
        keybindingService = new mockKeybindingService_js_1.MockKeybindingService();
        accessibilityProvider = new notificationsList_js_1.NotificationAccessibilityProvider({}, keybindingService, configurationService);
    });
    teardown(() => {
        // Close all created notifications to prevent disposable leaks
        for (const notification of createdNotifications) {
            notification.close();
        }
        createdNotifications.length = 0;
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('getAriaLabel includes severity prefix for Error notifications', () => {
        const notification = notifications_js_1.NotificationViewItem.create({ severity: notification_js_1.Severity.Error, message: 'Something went wrong' }, noFilter);
        createdNotifications.push(notification);
        const ariaLabel = accessibilityProvider.getAriaLabel(notification);
        assert_1.default.ok(ariaLabel.startsWith('Error: '), `Expected aria label to start with "Error: ", but got: ${ariaLabel}`);
        assert_1.default.ok(ariaLabel.includes('Something went wrong'), 'Expected aria label to include original message');
        assert_1.default.ok(ariaLabel.includes('notification'), 'Expected aria label to include "notification"');
    });
    test('getAriaLabel includes severity prefix for Warning notifications', () => {
        const notification = notifications_js_1.NotificationViewItem.create({ severity: notification_js_1.Severity.Warning, message: 'This is a warning' }, noFilter);
        createdNotifications.push(notification);
        const ariaLabel = accessibilityProvider.getAriaLabel(notification);
        assert_1.default.ok(ariaLabel.startsWith('Warning: '), `Expected aria label to start with "Warning: ", but got: ${ariaLabel}`);
        assert_1.default.ok(ariaLabel.includes('This is a warning'), 'Expected aria label to include original message');
        assert_1.default.ok(ariaLabel.includes('notification'), 'Expected aria label to include "notification"');
    });
    test('getAriaLabel includes severity prefix for Info notifications', () => {
        const notification = notifications_js_1.NotificationViewItem.create({ severity: notification_js_1.Severity.Info, message: 'Information message' }, noFilter);
        createdNotifications.push(notification);
        const ariaLabel = accessibilityProvider.getAriaLabel(notification);
        assert_1.default.ok(ariaLabel.startsWith('Info: '), `Expected aria label to start with "Info: ", but got: ${ariaLabel}`);
        assert_1.default.ok(ariaLabel.includes('Information message'), 'Expected aria label to include original message');
        assert_1.default.ok(ariaLabel.includes('notification'), 'Expected aria label to include "notification"');
    });
    test('getAriaLabel includes source when present', () => {
        const notification = notifications_js_1.NotificationViewItem.create({
            severity: notification_js_1.Severity.Error,
            message: 'Error with source',
            source: 'TestExtension'
        }, noFilter);
        createdNotifications.push(notification);
        const ariaLabel = accessibilityProvider.getAriaLabel(notification);
        assert_1.default.ok(ariaLabel.startsWith('Error: '), 'Expected aria label to start with severity prefix');
        assert_1.default.ok(ariaLabel.includes('Error with source'), 'Expected aria label to include original message');
        assert_1.default.ok(ariaLabel.includes('source: TestExtension'), 'Expected aria label to include source information');
        assert_1.default.ok(ariaLabel.includes('notification'), 'Expected aria label to include "notification"');
    });
    test('severity prefix consistency', () => {
        // Test that the severity prefixes are consistent with the ARIA alerts
        const errorNotification = notifications_js_1.NotificationViewItem.create({ severity: notification_js_1.Severity.Error, message: 'Error message' }, noFilter);
        const warningNotification = notifications_js_1.NotificationViewItem.create({ severity: notification_js_1.Severity.Warning, message: 'Warning message' }, noFilter);
        const infoNotification = notifications_js_1.NotificationViewItem.create({ severity: notification_js_1.Severity.Info, message: 'Info message' }, noFilter);
        createdNotifications.push(errorNotification, warningNotification, infoNotification);
        const errorLabel = accessibilityProvider.getAriaLabel(errorNotification);
        const warningLabel = accessibilityProvider.getAriaLabel(warningNotification);
        const infoLabel = accessibilityProvider.getAriaLabel(infoNotification);
        // Check that each severity type gets the correct prefix
        assert_1.default.ok(errorLabel.includes('Error: Error message'), 'Error notifications should have Error prefix');
        assert_1.default.ok(warningLabel.includes('Warning: Warning message'), 'Warning notifications should have Warning prefix');
        assert_1.default.ok(infoLabel.includes('Info: Info message'), 'Info notifications should have Info prefix');
    });
});
