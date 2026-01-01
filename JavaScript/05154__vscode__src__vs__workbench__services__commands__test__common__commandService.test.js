"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importDefault(require("assert"));
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const instantiationService_js_1 = require("../../../../../platform/instantiation/common/instantiationService.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const extensions_js_1 = require("../../../extensions/common/extensions.js");
const commandService_js_1 = require("../../common/commandService.js");
suite('CommandService', function () {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(function () {
        store.add(commands_js_1.CommandsRegistry.registerCommand('foo', function () { }));
    });
    test('activateOnCommand', () => {
        let lastEvent;
        const service = store.add(new commandService_js_1.CommandService(new instantiationService_js_1.InstantiationService(), new class extends extensions_js_1.NullExtensionService {
            activateByEvent(activationEvent) {
                lastEvent = activationEvent;
                return super.activateByEvent(activationEvent);
            }
        }, new log_js_1.NullLogService()));
        return service.executeCommand('foo').then(() => {
            assert_1.default.ok(lastEvent, 'onCommand:foo');
            return service.executeCommand('unknownCommandId');
        }).then(() => {
            assert_1.default.ok(false);
        }, () => {
            assert_1.default.ok(lastEvent, 'onCommand:unknownCommandId');
        });
    });
    test('fwd activation error', async function () {
        const extensionService = new class extends extensions_js_1.NullExtensionService {
            activateByEvent(activationEvent) {
                return Promise.reject(new Error('bad_activate'));
            }
        };
        const service = store.add(new commandService_js_1.CommandService(new instantiationService_js_1.InstantiationService(), extensionService, new log_js_1.NullLogService()));
        await extensionService.whenInstalledExtensionsRegistered();
        return service.executeCommand('foo').then(() => assert_1.default.ok(false), err => {
            assert_1.default.strictEqual(err.message, 'bad_activate');
        });
    });
    test('!onReady, but executeCommand', function () {
        let callCounter = 0;
        const reg = commands_js_1.CommandsRegistry.registerCommand('bar', () => callCounter += 1);
        const service = store.add(new commandService_js_1.CommandService(new instantiationService_js_1.InstantiationService(), new class extends extensions_js_1.NullExtensionService {
            whenInstalledExtensionsRegistered() {
                return new Promise(_resolve => { });
            }
        }, new log_js_1.NullLogService()));
        service.executeCommand('bar');
        assert_1.default.strictEqual(callCounter, 1);
        reg.dispose();
    });
    test('issue #34913: !onReady, unknown command', function () {
        let callCounter = 0;
        let resolveFunc;
        const whenInstalledExtensionsRegistered = new Promise(_resolve => { resolveFunc = _resolve; });
        const service = store.add(new commandService_js_1.CommandService(new instantiationService_js_1.InstantiationService(), new class extends extensions_js_1.NullExtensionService {
            whenInstalledExtensionsRegistered() {
                return whenInstalledExtensionsRegistered;
            }
        }, new log_js_1.NullLogService()));
        const r = service.executeCommand('bar');
        assert_1.default.strictEqual(callCounter, 0);
        const reg = commands_js_1.CommandsRegistry.registerCommand('bar', () => callCounter += 1);
        resolveFunc(true);
        return r.then(() => {
            reg.dispose();
            assert_1.default.strictEqual(callCounter, 1);
        });
    });
    test('Stop waiting for * extensions to activate when trigger is satisfied #62457', function () {
        let callCounter = 0;
        const disposable = new lifecycle_js_1.DisposableStore();
        const events = [];
        const service = store.add(new commandService_js_1.CommandService(new instantiationService_js_1.InstantiationService(), new class extends extensions_js_1.NullExtensionService {
            activateByEvent(event) {
                events.push(event);
                if (event === '*') {
                    return new Promise(() => { }); //forever promise...
                }
                if (event.indexOf('onCommand:') === 0) {
                    return new Promise(resolve => {
                        setTimeout(() => {
                            const reg = commands_js_1.CommandsRegistry.registerCommand(event.substr('onCommand:'.length), () => {
                                callCounter += 1;
                            });
                            disposable.add(reg);
                            resolve();
                        }, 0);
                    });
                }
                return Promise.resolve();
            }
        }, new log_js_1.NullLogService()));
        return service.executeCommand('farboo').then(() => {
            assert_1.default.strictEqual(callCounter, 1);
            assert_1.default.deepStrictEqual(events.sort(), ['*', 'onCommand:farboo'].sort());
        }).finally(() => {
            disposable.dispose();
        });
    });
    test('issue #71471: wait for onCommand activation even if a command is registered', () => {
        const expectedOrder = ['registering command', 'resolving activation event', 'executing command'];
        const actualOrder = [];
        const disposables = new lifecycle_js_1.DisposableStore();
        const service = store.add(new commandService_js_1.CommandService(new instantiationService_js_1.InstantiationService(), new class extends extensions_js_1.NullExtensionService {
            activateByEvent(event) {
                if (event === '*') {
                    return new Promise(() => { }); //forever promise...
                }
                if (event.indexOf('onCommand:') === 0) {
                    return new Promise(resolve => {
                        setTimeout(() => {
                            // Register the command after some time
                            actualOrder.push('registering command');
                            const reg = commands_js_1.CommandsRegistry.registerCommand(event.substr('onCommand:'.length), () => {
                                actualOrder.push('executing command');
                            });
                            disposables.add(reg);
                            setTimeout(() => {
                                // Resolve the activation event after some more time
                                actualOrder.push('resolving activation event');
                                resolve();
                            }, 10);
                        }, 10);
                    });
                }
                return Promise.resolve();
            }
        }, new log_js_1.NullLogService()));
        return service.executeCommand('farboo2').then(() => {
            assert_1.default.deepStrictEqual(actualOrder, expectedOrder);
        }).finally(() => {
            disposables.dispose();
        });
    });
    test('issue #142155: execute commands synchronously if possible', async () => {
        const actualOrder = [];
        const disposables = new lifecycle_js_1.DisposableStore();
        disposables.add(commands_js_1.CommandsRegistry.registerCommand(`bizBaz`, () => {
            actualOrder.push('executing command');
        }));
        const extensionService = new class extends extensions_js_1.NullExtensionService {
            activationEventIsDone(_activationEvent) {
                return true;
            }
        };
        const service = store.add(new commandService_js_1.CommandService(new instantiationService_js_1.InstantiationService(), extensionService, new log_js_1.NullLogService()));
        await extensionService.whenInstalledExtensionsRegistered();
        try {
            actualOrder.push(`before call`);
            const promise = service.executeCommand('bizBaz');
            actualOrder.push(`after call`);
            await promise;
            actualOrder.push(`resolved`);
            assert_1.default.deepStrictEqual(actualOrder, [
                'before call',
                'executing command',
                'after call',
                'resolved'
            ]);
        }
        finally {
            disposables.dispose();
        }
    });
});
