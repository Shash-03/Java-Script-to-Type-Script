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
const async_js_1 = require("../../../../base/common/async.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const mock_js_1 = require("../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const configuration_js_1 = require("../../../configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../configuration/test/common/testConfigurationService.js");
const contextKeyService_js_1 = require("../../browser/contextKeyService.js");
const contextkey_js_1 = require("../../common/contextkey.js");
const serviceCollection_js_1 = require("../../../instantiation/common/serviceCollection.js");
const instantiationServiceMock_js_1 = require("../../../instantiation/test/common/instantiationServiceMock.js");
const telemetry_js_1 = require("../../../telemetry/common/telemetry.js");
suite('ContextKeyService', () => {
    const testDisposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('updateParent', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const parent1 = testDisposables.add(root.createScoped(document.createElement('div')));
        const parent2 = testDisposables.add(root.createScoped(document.createElement('div')));
        const child = testDisposables.add(parent1.createScoped(document.createElement('div')));
        parent1.createKey('testA', 1);
        parent1.createKey('testB', 2);
        parent1.createKey('testD', 0);
        parent2.createKey('testA', 3);
        parent2.createKey('testC', 4);
        parent2.createKey('testD', 0);
        let complete;
        let reject;
        const p = new Promise((_complete, _reject) => {
            complete = _complete;
            reject = _reject;
        });
        testDisposables.add(child.onDidChangeContext(e => {
            try {
                assert_1.default.ok(e.affectsSome(new Set(['testA'])), 'testA changed');
                assert_1.default.ok(e.affectsSome(new Set(['testB'])), 'testB changed');
                assert_1.default.ok(e.affectsSome(new Set(['testC'])), 'testC changed');
                assert_1.default.ok(!e.affectsSome(new Set(['testD'])), 'testD did not change');
                assert_1.default.strictEqual(child.getContextKeyValue('testA'), 3);
                assert_1.default.strictEqual(child.getContextKeyValue('testB'), undefined);
                assert_1.default.strictEqual(child.getContextKeyValue('testC'), 4);
                assert_1.default.strictEqual(child.getContextKeyValue('testD'), 0);
            }
            catch (err) {
                reject(err);
                return;
            }
            complete();
        }));
        child.updateParent(parent2);
        return p;
    });
    test('updateParent to same service', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const parent1 = testDisposables.add(root.createScoped(document.createElement('div')));
        const child = testDisposables.add(parent1.createScoped(document.createElement('div')));
        parent1.createKey('testA', 1);
        parent1.createKey('testB', 2);
        parent1.createKey('testD', 0);
        let eventFired = false;
        testDisposables.add(child.onDidChangeContext(e => {
            eventFired = true;
        }));
        child.updateParent(parent1);
        assert_1.default.strictEqual(eventFired, false);
    });
    test('issue #147732: URIs as context values', () => {
        const configurationService = new testConfigurationService_js_1.TestConfigurationService();
        const contextKeyService = testDisposables.add(new contextKeyService_js_1.ContextKeyService(configurationService));
        const instantiationService = testDisposables.add(new instantiationServiceMock_js_1.TestInstantiationService(new serviceCollection_js_1.ServiceCollection([configuration_js_1.IConfigurationService, configurationService], [contextkey_js_1.IContextKeyService, contextKeyService], [telemetry_js_1.ITelemetryService, new class extends (0, mock_js_1.mock)() {
                async publicLog2() {
                    //
                }
            }])));
        const uri = uri_js_1.URI.parse('test://abc');
        contextKeyService.createKey('notebookCellResource', undefined).set(uri.toString());
        instantiationService.invokeFunction(contextKeyService_js_1.setContext, 'jupyter.runByLineCells', JSON.parse(JSON.stringify([uri])));
        const expr = contextkey_js_1.ContextKeyExpr.in('notebookCellResource', 'jupyter.runByLineCells');
        assert_1.default.deepStrictEqual(contextKeyService.contextMatchesRules(expr), true);
    });
    test('suppress update event from parent when one key is overridden by child', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const child = testDisposables.add(root.createScoped(document.createElement('div')));
        root.createKey('testA', 1);
        child.createKey('testA', 4);
        let fired = false;
        const event = testDisposables.add(child.onDidChangeContext(e => fired = true));
        root.setContext('testA', 10);
        assert_1.default.strictEqual(fired, false, 'Should not fire event when overridden key is updated in parent');
        event.dispose();
    });
    test('suppress update event from parent when all keys are overridden by child', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const child = testDisposables.add(root.createScoped(document.createElement('div')));
        root.createKey('testA', 1);
        root.createKey('testB', 2);
        root.createKey('testC', 3);
        child.createKey('testA', 4);
        child.createKey('testB', 5);
        child.createKey('testD', 6);
        let fired = false;
        const event = testDisposables.add(child.onDidChangeContext(e => fired = true));
        root.bufferChangeEvents(() => {
            root.setContext('testA', 10);
            root.setContext('testB', 20);
            root.setContext('testD', 30);
        });
        assert_1.default.strictEqual(fired, false, 'Should not fire event when overridden key is updated in parent');
        event.dispose();
    });
    test('pass through update event from parent when one key is not overridden by child', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const child = testDisposables.add(root.createScoped(document.createElement('div')));
        root.createKey('testA', 1);
        root.createKey('testB', 2);
        root.createKey('testC', 3);
        child.createKey('testA', 4);
        child.createKey('testB', 5);
        child.createKey('testD', 6);
        const def = new async_js_1.DeferredPromise();
        testDisposables.add(child.onDidChangeContext(e => {
            try {
                assert_1.default.ok(e.affectsSome(new Set(['testA'])), 'testA changed');
                assert_1.default.ok(e.affectsSome(new Set(['testB'])), 'testB changed');
                assert_1.default.ok(e.affectsSome(new Set(['testC'])), 'testC changed');
            }
            catch (err) {
                def.error(err);
                return;
            }
            def.complete(undefined);
        }));
        root.bufferChangeEvents(() => {
            root.setContext('testA', 10);
            root.setContext('testB', 20);
            root.setContext('testC', 30);
        });
        return def.p;
    });
    test('setting identical array values should not fire change event', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const key = root.createKey('testArray', ['a', 'b', 'c']);
        let eventFired = false;
        testDisposables.add(root.onDidChangeContext(e => {
            eventFired = true;
        }));
        // Set the same array content (different reference)
        key.set(['a', 'b', 'c']);
        assert_1.default.strictEqual(eventFired, false, 'Should not fire event when setting identical array');
    });
    test('setting different array values should fire change event', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const key = root.createKey('testArray', ['a', 'b', 'c']);
        let eventFired = false;
        testDisposables.add(root.onDidChangeContext(e => {
            eventFired = true;
        }));
        // Set a different array
        key.set(['a', 'b', 'd']);
        assert_1.default.strictEqual(eventFired, true, 'Should fire event when setting different array');
    });
    test('setting identical complex object should not fire change event', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const initialValue = { foo: 'bar', count: 42 };
        const key = root.createKey('testObject', initialValue);
        let eventFired = false;
        testDisposables.add(root.onDidChangeContext(e => {
            eventFired = true;
        }));
        // Set the same object content (different reference)
        key.set({ foo: 'bar', count: 42 });
        assert_1.default.strictEqual(eventFired, false, 'Should not fire event when setting identical object');
    });
    test('setting different complex object should fire change event', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const initialValue = { foo: 'bar', count: 42 };
        const key = root.createKey('testObject', initialValue);
        let eventFired = false;
        testDisposables.add(root.onDidChangeContext(e => {
            eventFired = true;
        }));
        // Set a different object
        key.set({ foo: 'bar', count: 43 });
        assert_1.default.strictEqual(eventFired, true, 'Should fire event when setting different object');
    });
    test('setting empty arrays should not fire change event when identical', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const key = root.createKey('testArray', []);
        let eventFired = false;
        testDisposables.add(root.onDidChangeContext(e => {
            eventFired = true;
        }));
        // Set another empty array
        key.set([]);
        assert_1.default.strictEqual(eventFired, false, 'Should not fire event when setting identical empty array');
    });
    test('setting nested arrays should handle deep equality', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const initialValue = ['a:b', 'c:d'];
        const key = root.createKey('testComplexArray', initialValue);
        let eventFired = false;
        testDisposables.add(root.onDidChangeContext(e => {
            eventFired = true;
        }));
        // Set the same array content with colon-separated values
        key.set(['a:b', 'c:d']);
        assert_1.default.strictEqual(eventFired, false, 'Should not fire event when setting identical array with complex values');
    });
    test('setting same primitive values should not fire change event', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const key = root.createKey('testString', 'hello');
        let eventFired = false;
        testDisposables.add(root.onDidChangeContext(e => {
            eventFired = true;
        }));
        // Set the same string value
        key.set('hello');
        assert_1.default.strictEqual(eventFired, false, 'Should not fire event when setting identical string');
    });
    test('setting different primitive values should fire change event', () => {
        const root = testDisposables.add(new contextKeyService_js_1.ContextKeyService(new testConfigurationService_js_1.TestConfigurationService()));
        const key = root.createKey('testNumber', 42);
        let eventFired = false;
        testDisposables.add(root.onDidChangeContext(e => {
            eventFired = true;
        }));
        // Set a different number value
        key.set(43);
        assert_1.default.strictEqual(eventFired, true, 'Should fire event when setting different number');
    });
});
