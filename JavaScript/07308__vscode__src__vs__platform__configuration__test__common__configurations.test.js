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
const event_js_1 = require("../../../../base/common/event.js");
const objects_js_1 = require("../../../../base/common/objects.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const configurationRegistry_js_1 = require("../../common/configurationRegistry.js");
const configurations_js_1 = require("../../common/configurations.js");
const log_js_1 = require("../../../log/common/log.js");
const platform_js_1 = require("../../../registry/common/platform.js");
suite('DefaultConfiguration', () => {
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    const configurationRegistry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
    setup(() => reset());
    teardown(() => reset());
    function reset() {
        configurationRegistry.deregisterConfigurations(configurationRegistry.getConfigurations());
        configurationRegistry.deregisterDefaultConfigurations(configurationRegistry.getRegisteredDefaultConfigurations());
    }
    test('Test registering a property before initialize', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'a': {
                    'description': 'a',
                    'type': 'boolean',
                    'default': false,
                }
            }
        });
        const actual = await testObject.initialize();
        assert_1.default.strictEqual(actual.getValue('a'), false);
    });
    test('Test registering a property and do not initialize', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'a': {
                    'description': 'a',
                    'type': 'boolean',
                    'default': false,
                }
            }
        });
        assert_1.default.strictEqual(testObject.configurationModel.getValue('a'), undefined);
    });
    test('Test registering a property after initialize', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        await testObject.initialize();
        const promise = event_js_1.Event.toPromise(testObject.onDidChangeConfiguration);
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'defaultConfiguration.testSetting1': {
                    'description': 'a',
                    'type': 'boolean',
                    'default': false,
                }
            }
        });
        const { defaults: actual, properties } = await promise;
        assert_1.default.strictEqual(actual.getValue('defaultConfiguration.testSetting1'), false);
        assert_1.default.deepStrictEqual(properties, ['defaultConfiguration.testSetting1']);
    });
    test('Test registering nested properties', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'a.b': {
                    'description': '1',
                    'type': 'object',
                    'default': {},
                },
                'a.b.c': {
                    'description': '2',
                    'type': 'object',
                    'default': '2',
                }
            }
        });
        const actual = await testObject.initialize();
        assert_1.default.ok((0, objects_js_1.equals)(actual.getValue('a'), { b: { c: '2' } }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.contents, { 'a': { b: { c: '2' } } }));
        assert_1.default.deepStrictEqual(actual.keys.sort(), ['a.b', 'a.b.c']);
    });
    test('Test registering the same property again', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'a': {
                    'description': 'a',
                    'type': 'boolean',
                    'default': true,
                }
            }
        });
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'a': {
                    'description': 'a',
                    'type': 'boolean',
                    'default': false,
                }
            }
        });
        const actual = await testObject.initialize();
        assert_1.default.strictEqual(true, actual.getValue('a'));
    });
    test('Test registering an override identifier', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        configurationRegistry.registerDefaultConfigurations([{
                overrides: {
                    '[a]': {
                        'b': true
                    }
                }
            }]);
        const actual = await testObject.initialize();
        assert_1.default.ok((0, objects_js_1.equals)(actual.getValue('[a]'), { 'b': true }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.contents, { '[a]': { 'b': true } }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.overrides, [{ contents: { 'b': true }, identifiers: ['a'], keys: ['b'] }]));
        assert_1.default.deepStrictEqual(actual.keys.sort(), ['[a]']);
        assert_1.default.strictEqual(actual.getOverrideValue('b', 'a'), true);
    });
    test('Test registering a normal property and override identifier', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'b': {
                    'description': 'b',
                    'type': 'boolean',
                    'default': false,
                }
            }
        });
        configurationRegistry.registerDefaultConfigurations([{
                overrides: {
                    '[a]': {
                        'b': true
                    }
                }
            }]);
        const actual = await testObject.initialize();
        assert_1.default.deepStrictEqual(actual.getValue('b'), false);
        assert_1.default.ok((0, objects_js_1.equals)(actual.getValue('[a]'), { 'b': true }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.contents, { 'b': false, '[a]': { 'b': true } }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.overrides, [{ contents: { 'b': true }, identifiers: ['a'], keys: ['b'] }]));
        assert_1.default.deepStrictEqual(actual.keys.sort(), ['[a]', 'b']);
        assert_1.default.strictEqual(actual.getOverrideValue('b', 'a'), true);
    });
    test('Test normal property is registered after override identifier', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        const promise = event_js_1.Event.toPromise(testObject.onDidChangeConfiguration);
        configurationRegistry.registerDefaultConfigurations([{
                overrides: {
                    '[a]': {
                        'b': true
                    }
                }
            }]);
        await testObject.initialize();
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'b': {
                    'description': 'b',
                    'type': 'boolean',
                    'default': false,
                }
            }
        });
        const { defaults: actual, properties } = await promise;
        assert_1.default.deepStrictEqual(actual.getValue('b'), false);
        assert_1.default.ok((0, objects_js_1.equals)(actual.getValue('[a]'), { 'b': true }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.contents, { 'b': false, '[a]': { 'b': true } }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.overrides, [{ contents: { 'b': true }, identifiers: ['a'], keys: ['b'] }]));
        assert_1.default.deepStrictEqual(actual.keys.sort(), ['[a]', 'b']);
        assert_1.default.strictEqual(actual.getOverrideValue('b', 'a'), true);
        assert_1.default.deepStrictEqual(properties, ['b']);
    });
    test('Test override identifier is registered after property', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        const promise = event_js_1.Event.toPromise(testObject.onDidChangeConfiguration);
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'b': {
                    'description': 'b',
                    'type': 'boolean',
                    'default': false,
                }
            }
        });
        await testObject.initialize();
        configurationRegistry.registerDefaultConfigurations([{
                overrides: {
                    '[a]': {
                        'b': true
                    }
                }
            }]);
        const { defaults: actual, properties } = await promise;
        assert_1.default.deepStrictEqual(actual.getValue('b'), false);
        assert_1.default.ok((0, objects_js_1.equals)(actual.getValue('[a]'), { 'b': true }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.contents, { 'b': false, '[a]': { 'b': true } }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.overrides, [{ contents: { 'b': true }, identifiers: ['a'], keys: ['b'] }]));
        assert_1.default.deepStrictEqual(actual.keys.sort(), ['[a]', 'b']);
        assert_1.default.strictEqual(actual.getOverrideValue('b', 'a'), true);
        assert_1.default.deepStrictEqual(properties, ['[a]']);
    });
    test('Test register override identifier and property after initialize', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        await testObject.initialize();
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'b': {
                    'description': 'b',
                    'type': 'boolean',
                    'default': false,
                }
            }
        });
        configurationRegistry.registerDefaultConfigurations([{
                overrides: {
                    '[a]': {
                        'b': true
                    }
                }
            }]);
        const actual = testObject.configurationModel;
        assert_1.default.deepStrictEqual(actual.getValue('b'), false);
        assert_1.default.ok((0, objects_js_1.equals)(actual.getValue('[a]'), { 'b': true }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.contents, { 'b': false, '[a]': { 'b': true } }));
        assert_1.default.ok((0, objects_js_1.equals)(actual.overrides, [{ contents: { 'b': true }, identifiers: ['a'], keys: ['b'] }]));
        assert_1.default.deepStrictEqual(actual.keys.sort(), ['[a]', 'b']);
        assert_1.default.strictEqual(actual.getOverrideValue('b', 'a'), true);
    });
    test('Test deregistering a property', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        const promise = event_js_1.Event.toPromise(testObject.onDidChangeConfiguration);
        const node = {
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'a': {
                    'description': 'a',
                    'type': 'boolean',
                    'default': false,
                }
            }
        };
        configurationRegistry.registerConfiguration(node);
        await testObject.initialize();
        configurationRegistry.deregisterConfigurations([node]);
        const { defaults: actual, properties } = await promise;
        assert_1.default.strictEqual(actual.getValue('a'), undefined);
        assert_1.default.ok((0, objects_js_1.equals)(actual.contents, {}));
        assert_1.default.deepStrictEqual(actual.keys, []);
        assert_1.default.deepStrictEqual(properties, ['a']);
    });
    test('Test deregistering an override identifier', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        configurationRegistry.registerConfiguration({
            'id': 'a',
            'order': 1,
            'title': 'a',
            'type': 'object',
            'properties': {
                'b': {
                    'description': 'b',
                    'type': 'boolean',
                    'default': false,
                }
            }
        });
        const node = {
            overrides: {
                '[a]': {
                    'b': true
                }
            }
        };
        configurationRegistry.registerDefaultConfigurations([node]);
        await testObject.initialize();
        configurationRegistry.deregisterDefaultConfigurations([node]);
        assert_1.default.deepStrictEqual(testObject.configurationModel.getValue('[a]'), undefined);
        assert_1.default.ok((0, objects_js_1.equals)(testObject.configurationModel.contents, { 'b': false }));
        assert_1.default.ok((0, objects_js_1.equals)(testObject.configurationModel.overrides, []));
        assert_1.default.deepStrictEqual(testObject.configurationModel.keys, ['b']);
        assert_1.default.strictEqual(testObject.configurationModel.getOverrideValue('b', 'a'), undefined);
    });
    test('Test deregistering a merged language object setting', async () => {
        const testObject = disposables.add(new configurations_js_1.DefaultConfiguration(new log_js_1.NullLogService()));
        configurationRegistry.registerConfiguration({
            'id': 'b',
            'order': 1,
            'title': 'b',
            'type': 'object',
            'properties': {
                'b': {
                    'description': 'b',
                    'type': 'object',
                    'default': {},
                }
            }
        });
        const node1 = {
            overrides: {
                '[a]': {
                    'b': {
                        'aa': '1',
                        'bb': '2'
                    }
                }
            },
            source: { id: 'source1', displayName: 'source1' }
        };
        const node2 = {
            overrides: {
                '[a]': {
                    'b': {
                        'bb': '20',
                        'cc': '30'
                    }
                }
            },
            source: { id: 'source2', displayName: 'source2' }
        };
        configurationRegistry.registerDefaultConfigurations([node1]);
        configurationRegistry.registerDefaultConfigurations([node2]);
        await testObject.initialize();
        configurationRegistry.deregisterDefaultConfigurations([node1]);
        assert_1.default.ok((0, objects_js_1.equals)(testObject.configurationModel.getValue('[a]'), { 'b': { 'bb': '20', 'cc': '30' } }));
        assert_1.default.ok((0, objects_js_1.equals)(testObject.configurationModel.contents, { '[a]': { 'b': { 'bb': '20', 'cc': '30' } }, 'b': {} }));
        assert_1.default.ok((0, objects_js_1.equals)(testObject.configurationModel.overrides, [{ contents: { 'b': { 'bb': '20', 'cc': '30' } }, identifiers: ['a'], keys: ['b'] }]));
        assert_1.default.deepStrictEqual(testObject.configurationModel.keys.sort(), ['[a]', 'b']);
        assert_1.default.ok((0, objects_js_1.equals)(testObject.configurationModel.getOverrideValue('b', 'a'), { 'bb': '20', 'cc': '30' }));
    });
});
