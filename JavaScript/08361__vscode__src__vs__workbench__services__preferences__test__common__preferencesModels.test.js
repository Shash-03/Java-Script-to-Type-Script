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
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const preferencesModels_js_1 = require("../../common/preferencesModels.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const configurationRegistry_js_1 = require("../../../../../platform/configuration/common/configurationRegistry.js");
const platform_js_1 = require("../../../../../platform/registry/common/platform.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
suite('DefaultSettings', () => {
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let configurationRegistry;
    let configurationService;
    setup(() => {
        configurationRegistry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
        configurationService = new testConfigurationService_js_1.TestConfigurationService();
    });
    test('groups settings by title when they share the same extension id', () => {
        const extensionId = 'test.extension';
        const config1 = {
            id: 'config1',
            title: 'Group 1',
            type: 'object',
            properties: {
                'test.setting1': {
                    type: 'string',
                    default: 'value1',
                    description: 'Setting 1'
                }
            },
            extensionInfo: { id: extensionId }
        };
        const config2 = {
            id: 'config2',
            title: 'Group 2',
            type: 'object',
            properties: {
                'test.setting2': {
                    type: 'string',
                    default: 'value2',
                    description: 'Setting 2'
                }
            },
            extensionInfo: { id: extensionId }
        };
        configurationRegistry.registerConfiguration(config1);
        configurationRegistry.registerConfiguration(config2);
        disposables.add((0, lifecycle_js_1.toDisposable)(() => configurationRegistry.deregisterConfigurations([config1, config2])));
        const defaultSettings = disposables.add(new preferencesModels_js_1.DefaultSettings([], configuration_js_1.ConfigurationTarget.USER, configurationService));
        const groups = defaultSettings.getRegisteredGroups();
        const extensionGroups = groups.filter(g => g.extensionInfo?.id === extensionId);
        assert_1.default.strictEqual(extensionGroups.length, 2, 'Should have 2 groups');
        assert_1.default.strictEqual(extensionGroups[0].title, 'Group 1');
        assert_1.default.strictEqual(extensionGroups[1].title, 'Group 2');
        assert_1.default.strictEqual(extensionGroups[0].sections[0].settings.length, 1);
        assert_1.default.strictEqual(extensionGroups[0].sections[0].settings[0].key, 'test.setting1');
        assert_1.default.strictEqual(extensionGroups[1].sections[0].settings.length, 1);
        assert_1.default.strictEqual(extensionGroups[1].sections[0].settings[0].key, 'test.setting2');
    });
    test('groups settings by id when they share the same extension id and have no title', () => {
        const extensionId = 'test.extension';
        const config1 = {
            id: 'group1',
            type: 'object',
            properties: {
                'test.setting1': {
                    type: 'string',
                    default: 'value1',
                    description: 'Setting 1'
                }
            },
            extensionInfo: { id: extensionId }
        };
        const config2 = {
            id: 'group1',
            type: 'object',
            properties: {
                'test.setting2': {
                    type: 'string',
                    default: 'value2',
                    description: 'Setting 2'
                }
            },
            extensionInfo: { id: extensionId }
        };
        configurationRegistry.registerConfiguration(config1);
        configurationRegistry.registerConfiguration(config2);
        disposables.add((0, lifecycle_js_1.toDisposable)(() => configurationRegistry.deregisterConfigurations([config1, config2])));
        const defaultSettings = disposables.add(new preferencesModels_js_1.DefaultSettings([], configuration_js_1.ConfigurationTarget.USER, configurationService));
        const groups = defaultSettings.getRegisteredGroups();
        const extensionGroups = groups.filter(g => g.extensionInfo?.id === extensionId);
        assert_1.default.strictEqual(extensionGroups.length, 1, 'Should have 1 group');
        assert_1.default.strictEqual(extensionGroups[0].id, 'group1');
        assert_1.default.strictEqual(extensionGroups[0].sections[0].settings.length, 2);
    });
    test('separates groups with same id but different titles', () => {
        const extensionId = 'test.extension';
        const config1 = {
            id: 'group1',
            title: 'Title 1',
            type: 'object',
            properties: {
                'test.setting1': {
                    type: 'string',
                    default: 'value1',
                    description: 'Setting 1'
                }
            },
            extensionInfo: { id: extensionId }
        };
        const config2 = {
            id: 'group1',
            title: 'Title 2',
            type: 'object',
            properties: {
                'test.setting2': {
                    type: 'string',
                    default: 'value2',
                    description: 'Setting 2'
                }
            },
            extensionInfo: { id: extensionId }
        };
        configurationRegistry.registerConfiguration(config1);
        configurationRegistry.registerConfiguration(config2);
        disposables.add((0, lifecycle_js_1.toDisposable)(() => configurationRegistry.deregisterConfigurations([config1, config2])));
        const defaultSettings = disposables.add(new preferencesModels_js_1.DefaultSettings([], configuration_js_1.ConfigurationTarget.USER, configurationService));
        const groups = defaultSettings.getRegisteredGroups();
        const extensionGroups = groups.filter(g => g.extensionInfo?.id === extensionId);
        assert_1.default.strictEqual(extensionGroups.length, 2, 'Should have 2 groups');
        assert_1.default.strictEqual(extensionGroups[0].title, 'Title 1');
        assert_1.default.strictEqual(extensionGroups[1].title, 'Title 2');
    });
    test('merges untitled group into titled group if id matches', () => {
        const extensionId = 'test.extension';
        const config1 = {
            id: 'group1',
            type: 'object',
            properties: {
                'test.setting1': {
                    type: 'string',
                    default: 'value1',
                    description: 'Setting 1'
                }
            },
            extensionInfo: { id: extensionId }
        };
        const config2 = {
            id: 'group1',
            title: 'Title 1',
            type: 'object',
            properties: {
                'test.setting2': {
                    type: 'string',
                    default: 'value2',
                    description: 'Setting 2'
                }
            },
            extensionInfo: { id: extensionId }
        };
        configurationRegistry.registerConfiguration(config1);
        configurationRegistry.registerConfiguration(config2);
        disposables.add((0, lifecycle_js_1.toDisposable)(() => configurationRegistry.deregisterConfigurations([config1, config2])));
        const defaultSettings = disposables.add(new preferencesModels_js_1.DefaultSettings([], configuration_js_1.ConfigurationTarget.USER, configurationService));
        const groups = defaultSettings.getRegisteredGroups();
        const extensionGroups = groups.filter(g => g.extensionInfo?.id === extensionId);
        assert_1.default.strictEqual(extensionGroups.length, 1, 'Should have 1 group');
        assert_1.default.strictEqual(extensionGroups[0].title, 'Title 1');
        assert_1.default.strictEqual(extensionGroups[0].sections[0].settings.length, 2);
    });
    test('separates groups with same id and title but different extension ids', () => {
        const extensionId1 = 'test.extension1';
        const extensionId2 = 'test.extension2';
        const config1 = {
            id: 'group1',
            title: 'Title 1',
            type: 'object',
            properties: {
                'test.setting1': {
                    type: 'string',
                    default: 'value1',
                    description: 'Setting 1'
                }
            },
            extensionInfo: { id: extensionId1 }
        };
        const config2 = {
            id: 'group1',
            title: 'Title 1',
            type: 'object',
            properties: {
                'test.setting2': {
                    type: 'string',
                    default: 'value2',
                    description: 'Setting 2'
                }
            },
            extensionInfo: { id: extensionId2 }
        };
        configurationRegistry.registerConfiguration(config1);
        configurationRegistry.registerConfiguration(config2);
        disposables.add((0, lifecycle_js_1.toDisposable)(() => configurationRegistry.deregisterConfigurations([config1, config2])));
        const defaultSettings = disposables.add(new preferencesModels_js_1.DefaultSettings([], configuration_js_1.ConfigurationTarget.USER, configurationService));
        const groups = defaultSettings.getRegisteredGroups();
        const group1 = groups.find(g => g.extensionInfo?.id === extensionId1);
        const group2 = groups.find(g => g.extensionInfo?.id === extensionId2);
        assert_1.default.ok(group1);
        assert_1.default.ok(group2);
        assert_1.default.notStrictEqual(group1, group2);
        assert_1.default.strictEqual(group1.title, 'Title 1');
        assert_1.default.strictEqual(group2.title, 'Title 1');
    });
    test('separates groups with same id (no title) but different extension ids', () => {
        const extensionId1 = 'test.extension1';
        const extensionId2 = 'test.extension2';
        const config1 = {
            id: 'group1',
            type: 'object',
            properties: {
                'test.setting1': {
                    type: 'string',
                    default: 'value1',
                    description: 'Setting 1'
                }
            },
            extensionInfo: { id: extensionId1 }
        };
        const config2 = {
            id: 'group1',
            type: 'object',
            properties: {
                'test.setting2': {
                    type: 'string',
                    default: 'value2',
                    description: 'Setting 2'
                }
            },
            extensionInfo: { id: extensionId2 }
        };
        configurationRegistry.registerConfiguration(config1);
        configurationRegistry.registerConfiguration(config2);
        disposables.add((0, lifecycle_js_1.toDisposable)(() => configurationRegistry.deregisterConfigurations([config1, config2])));
        const defaultSettings = disposables.add(new preferencesModels_js_1.DefaultSettings([], configuration_js_1.ConfigurationTarget.USER, configurationService));
        const groups = defaultSettings.getRegisteredGroups();
        const group1 = groups.find(g => g.extensionInfo?.id === extensionId1);
        const group2 = groups.find(g => g.extensionInfo?.id === extensionId2);
        assert_1.default.ok(group1);
        assert_1.default.ok(group2);
        assert_1.default.notStrictEqual(group1, group2);
    });
    test('groups settings correctly when extension id is same as group id', () => {
        const extensionId = 'test.extension';
        const config1 = {
            id: extensionId,
            title: 'Group 1',
            type: 'object',
            properties: {
                'test.setting1': {
                    type: 'string',
                    default: 'value1',
                    description: 'Setting 1'
                }
            },
            extensionInfo: { id: extensionId }
        };
        const config2 = {
            id: extensionId,
            title: 'Group 2',
            type: 'object',
            properties: {
                'test.setting2': {
                    type: 'string',
                    default: 'value2',
                    description: 'Setting 2'
                }
            },
            extensionInfo: { id: extensionId }
        };
        configurationRegistry.registerConfiguration(config1);
        configurationRegistry.registerConfiguration(config2);
        disposables.add((0, lifecycle_js_1.toDisposable)(() => configurationRegistry.deregisterConfigurations([config1, config2])));
        const defaultSettings = disposables.add(new preferencesModels_js_1.DefaultSettings([], configuration_js_1.ConfigurationTarget.USER, configurationService));
        const groups = defaultSettings.getRegisteredGroups();
        const extensionGroups = groups.filter(g => g.extensionInfo?.id === extensionId);
        assert_1.default.strictEqual(extensionGroups.length, 2, 'Should have 2 groups');
        assert_1.default.strictEqual(extensionGroups[0].title, 'Group 1');
        assert_1.default.strictEqual(extensionGroups[1].title, 'Group 2');
    });
    test('sorts groups by order', () => {
        const extensionId = 'test.extension';
        const config1 = {
            id: 'group1',
            title: 'Group 1',
            order: 2,
            type: 'object',
            properties: {
                'test.setting1': {
                    type: 'string',
                    default: 'value1',
                    description: 'Setting 1'
                }
            },
            extensionInfo: { id: extensionId }
        };
        const config2 = {
            id: 'group2',
            title: 'Group 2',
            order: 1,
            type: 'object',
            properties: {
                'test.setting2': {
                    type: 'string',
                    default: 'value2',
                    description: 'Setting 2'
                }
            },
            extensionInfo: { id: extensionId }
        };
        configurationRegistry.registerConfiguration(config1);
        configurationRegistry.registerConfiguration(config2);
        disposables.add((0, lifecycle_js_1.toDisposable)(() => configurationRegistry.deregisterConfigurations([config1, config2])));
        const defaultSettings = disposables.add(new preferencesModels_js_1.DefaultSettings([], configuration_js_1.ConfigurationTarget.USER, configurationService));
        const groups = defaultSettings.getRegisteredGroups();
        const extensionGroups = groups.filter(g => g.extensionInfo?.id === extensionId);
        assert_1.default.strictEqual(extensionGroups.length, 2);
        assert_1.default.strictEqual(extensionGroups[0].title, 'Group 2');
        assert_1.default.strictEqual(extensionGroups[1].title, 'Group 1');
    });
});
