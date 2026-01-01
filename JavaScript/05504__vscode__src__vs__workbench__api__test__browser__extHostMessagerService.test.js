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
const mainThreadMessageService_js_1 = require("../../browser/mainThreadMessageService.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const mock_js_1 = require("../../../../base/test/common/mock.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const event_js_1 = require("../../../../base/common/event.js");
const testDialogService_js_1 = require("../../../../platform/dialogs/test/common/testDialogService.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const workbenchTestServices_js_1 = require("../../../test/common/workbenchTestServices.js");
const emptyCommandService = {
    _serviceBrand: undefined,
    onWillExecuteCommand: () => lifecycle_js_1.Disposable.None,
    onDidExecuteCommand: () => lifecycle_js_1.Disposable.None,
    executeCommand: (commandId, ...args) => {
        return Promise.resolve(undefined);
    }
};
const emptyNotificationService = new class {
    constructor() {
        this.onDidChangeFilter = event_js_1.Event.None;
    }
    notify(...args) {
        throw new Error('not implemented');
    }
    info(...args) {
        throw new Error('not implemented');
    }
    warn(...args) {
        throw new Error('not implemented');
    }
    error(...args) {
        throw new Error('not implemented');
    }
    prompt(severity, message, choices, options) {
        throw new Error('not implemented');
    }
    status(message, options) {
        return { close: () => { } };
    }
    setFilter() {
        throw new Error('not implemented');
    }
    getFilter(source) {
        throw new Error('not implemented');
    }
    getFilters() {
        throw new Error('not implemented');
    }
    removeFilter(sourceId) {
        throw new Error('not implemented');
    }
};
class EmptyNotificationService {
    constructor(withNotify) {
        this.withNotify = withNotify;
        this.filter = false;
        this.onDidChangeFilter = event_js_1.Event.None;
    }
    notify(notification) {
        this.withNotify(notification);
        return new notification_js_1.NoOpNotification();
    }
    info(message) {
        throw new Error('Method not implemented.');
    }
    warn(message) {
        throw new Error('Method not implemented.');
    }
    error(message) {
        throw new Error('Method not implemented.');
    }
    prompt(severity, message, choices, options) {
        throw new Error('Method not implemented');
    }
    status(message, options) {
        return { close: () => { } };
    }
    setFilter() {
        throw new Error('Method not implemented.');
    }
    getFilter(source) {
        throw new Error('Method not implemented.');
    }
    getFilters() {
        throw new Error('Method not implemented.');
    }
    removeFilter(sourceId) {
        throw new Error('Method not implemented.');
    }
}
suite('ExtHostMessageService', function () {
    test('propagte handle on select', async function () {
        const service = new mainThreadMessageService_js_1.MainThreadMessageService(null, new EmptyNotificationService(notification => {
            assert_1.default.strictEqual(notification.actions.primary.length, 1);
            queueMicrotask(() => notification.actions.primary[0].run());
        }), emptyCommandService, new testDialogService_js_1.TestDialogService(), new workbenchTestServices_js_1.TestExtensionService());
        const handle = await service.$showMessage(1, 'h', {}, [{ handle: 42, title: 'a thing', isCloseAffordance: true }]);
        assert_1.default.strictEqual(handle, 42);
        service.dispose();
    });
    suite('modal', () => {
        test('calls dialog service', async () => {
            const service = new mainThreadMessageService_js_1.MainThreadMessageService(null, emptyNotificationService, emptyCommandService, new class extends (0, mock_js_1.mock)() {
                prompt({ type, message, buttons, cancelButton }) {
                    assert_1.default.strictEqual(type, 1);
                    assert_1.default.strictEqual(message, 'h');
                    assert_1.default.strictEqual(buttons.length, 1);
                    assert_1.default.strictEqual(cancelButton.label, 'Cancel');
                    return Promise.resolve({ result: buttons[0].run({ checkboxChecked: false }) });
                }
            }, new workbenchTestServices_js_1.TestExtensionService());
            const handle = await service.$showMessage(1, 'h', { modal: true }, [{ handle: 42, title: 'a thing', isCloseAffordance: false }]);
            assert_1.default.strictEqual(handle, 42);
            service.dispose();
        });
        test('returns undefined when cancelled', async () => {
            const service = new mainThreadMessageService_js_1.MainThreadMessageService(null, emptyNotificationService, emptyCommandService, new class extends (0, mock_js_1.mock)() {
                prompt(prompt) {
                    return Promise.resolve({ result: prompt.cancelButton.run({ checkboxChecked: false }) });
                }
            }, new workbenchTestServices_js_1.TestExtensionService());
            const handle = await service.$showMessage(1, 'h', { modal: true }, [{ handle: 42, title: 'a thing', isCloseAffordance: false }]);
            assert_1.default.strictEqual(handle, undefined);
            service.dispose();
        });
        test('hides Cancel button when not needed', async () => {
            const service = new mainThreadMessageService_js_1.MainThreadMessageService(null, emptyNotificationService, emptyCommandService, new class extends (0, mock_js_1.mock)() {
                prompt({ type, message, buttons, cancelButton }) {
                    assert_1.default.strictEqual(buttons.length, 0);
                    assert_1.default.ok(cancelButton);
                    return Promise.resolve({ result: cancelButton.run({ checkboxChecked: false }) });
                }
            }, new workbenchTestServices_js_1.TestExtensionService());
            const handle = await service.$showMessage(1, 'h', { modal: true }, [{ handle: 42, title: 'a thing', isCloseAffordance: true }]);
            assert_1.default.strictEqual(handle, 42);
            service.dispose();
        });
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
