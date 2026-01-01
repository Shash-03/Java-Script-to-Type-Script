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
const platform_js_1 = require("../../../../../platform/registry/common/platform.js");
const configurationModels_js_1 = require("../../common/configurationModels.js");
const configurationModels_js_2 = require("../../../../../platform/configuration/common/configurationModels.js");
const configurationRegistry_js_1 = require("../../../../../platform/configuration/common/configurationRegistry.js");
const map_js_1 = require("../../../../../base/common/map.js");
const workspace_js_1 = require("../../../../../platform/workspace/common/workspace.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const testWorkspace_js_1 = require("../../../../../platform/workspace/test/common/testWorkspace.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
suite('FolderSettingsModelParser', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suiteSetup(() => {
        const configurationRegistry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
        configurationRegistry.registerConfiguration({
            'id': 'FolderSettingsModelParser_1',
            'type': 'object',
            'properties': {
                'FolderSettingsModelParser.window': {
                    'type': 'string',
                    'default': 'isSet'
                },
                'FolderSettingsModelParser.resource': {
                    'type': 'string',
                    'default': 'isSet',
                    scope: configurationRegistry_js_1.ConfigurationScope.RESOURCE,
                },
                'FolderSettingsModelParser.resourceLanguage': {
                    'type': 'string',
                    'default': 'isSet',
                    scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
                },
                'FolderSettingsModelParser.application': {
                    'type': 'string',
                    'default': 'isSet',
                    scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION
                },
                'FolderSettingsModelParser.machine': {
                    'type': 'string',
                    'default': 'isSet',
                    scope: configurationRegistry_js_1.ConfigurationScope.MACHINE
                }
            }
        });
    });
    test('parse all folder settings', () => {
        const testObject = new configurationModels_js_2.ConfigurationModelParser('settings', new log_js_1.NullLogService());
        testObject.parse(JSON.stringify({ 'FolderSettingsModelParser.window': 'window', 'FolderSettingsModelParser.resource': 'resource', 'FolderSettingsModelParser.application': 'application', 'FolderSettingsModelParser.machine': 'executable' }), { scopes: [configurationRegistry_js_1.ConfigurationScope.RESOURCE, configurationRegistry_js_1.ConfigurationScope.WINDOW] });
        const expected = Object.create(null);
        expected['FolderSettingsModelParser'] = Object.create(null);
        expected['FolderSettingsModelParser']['window'] = 'window';
        expected['FolderSettingsModelParser']['resource'] = 'resource';
        assert_1.default.deepStrictEqual(testObject.configurationModel.contents, expected);
    });
    test('parse resource folder settings', () => {
        const testObject = new configurationModels_js_2.ConfigurationModelParser('settings', new log_js_1.NullLogService());
        testObject.parse(JSON.stringify({ 'FolderSettingsModelParser.window': 'window', 'FolderSettingsModelParser.resource': 'resource', 'FolderSettingsModelParser.application': 'application', 'FolderSettingsModelParser.machine': 'executable' }), { scopes: [configurationRegistry_js_1.ConfigurationScope.RESOURCE] });
        const expected = Object.create(null);
        expected['FolderSettingsModelParser'] = Object.create(null);
        expected['FolderSettingsModelParser']['resource'] = 'resource';
        assert_1.default.deepStrictEqual(testObject.configurationModel.contents, expected);
    });
    test('parse resource and resource language settings', () => {
        const testObject = new configurationModels_js_2.ConfigurationModelParser('settings', new log_js_1.NullLogService());
        testObject.parse(JSON.stringify({ '[json]': { 'FolderSettingsModelParser.window': 'window', 'FolderSettingsModelParser.resource': 'resource', 'FolderSettingsModelParser.resourceLanguage': 'resourceLanguage', 'FolderSettingsModelParser.application': 'application', 'FolderSettingsModelParser.machine': 'executable' } }), { scopes: [configurationRegistry_js_1.ConfigurationScope.RESOURCE, configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE] });
        const expected = Object.create(null);
        expected['FolderSettingsModelParser'] = Object.create(null);
        expected['FolderSettingsModelParser']['resource'] = 'resource';
        expected['FolderSettingsModelParser']['resourceLanguage'] = 'resourceLanguage';
        assert_1.default.deepStrictEqual(testObject.configurationModel.overrides, [{ 'contents': expected, 'identifiers': ['json'], 'keys': ['FolderSettingsModelParser.resource', 'FolderSettingsModelParser.resourceLanguage'] }]);
    });
    test('reparse folder settings excludes application and machine setting', () => {
        const parseOptions = { scopes: [configurationRegistry_js_1.ConfigurationScope.RESOURCE, configurationRegistry_js_1.ConfigurationScope.WINDOW] };
        const testObject = new configurationModels_js_2.ConfigurationModelParser('settings', new log_js_1.NullLogService());
        testObject.parse(JSON.stringify({ 'FolderSettingsModelParser.resource': 'resource', 'FolderSettingsModelParser.anotherApplicationSetting': 'executable' }), parseOptions);
        let expected = Object.create(null);
        expected['FolderSettingsModelParser'] = Object.create(null);
        expected['FolderSettingsModelParser']['resource'] = 'resource';
        expected['FolderSettingsModelParser']['anotherApplicationSetting'] = 'executable';
        assert_1.default.deepStrictEqual(testObject.configurationModel.contents, expected);
        const configurationRegistry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
        configurationRegistry.registerConfiguration({
            'id': 'FolderSettingsModelParser_2',
            'type': 'object',
            'properties': {
                'FolderSettingsModelParser.anotherApplicationSetting': {
                    'type': 'string',
                    'default': 'isSet',
                    scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION
                },
                'FolderSettingsModelParser.anotherMachineSetting': {
                    'type': 'string',
                    'default': 'isSet',
                    scope: configurationRegistry_js_1.ConfigurationScope.MACHINE
                }
            }
        });
        testObject.reparse(parseOptions);
        expected = Object.create(null);
        expected['FolderSettingsModelParser'] = Object.create(null);
        expected['FolderSettingsModelParser']['resource'] = 'resource';
        assert_1.default.deepStrictEqual(testObject.configurationModel.contents, expected);
    });
});
suite('StandaloneConfigurationModelParser', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('parse tasks stand alone configuration model', () => {
        const testObject = new configurationModels_js_1.StandaloneConfigurationModelParser('tasks', 'tasks', new log_js_1.NullLogService());
        testObject.parse(JSON.stringify({ 'version': '1.1.1', 'tasks': [] }));
        const expected = Object.create(null);
        expected['tasks'] = Object.create(null);
        expected['tasks']['version'] = '1.1.1';
        expected['tasks']['tasks'] = [];
        assert_1.default.deepStrictEqual(testObject.configurationModel.contents, expected);
    });
});
suite('Workspace Configuration', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    const defaultConfigurationModel = toConfigurationModel({
        'editor.lineNumbers': 'on',
        'editor.fontSize': 12,
        'window.zoomLevel': 1,
        '[markdown]': {
            'editor.wordWrap': 'off'
        },
        'window.title': 'custom',
        'workbench.enableTabs': false,
        'editor.insertSpaces': true
    });
    test('Test compare same configurations', () => {
        const workspace = new testWorkspace_js_1.Workspace('a', [new workspace_js_1.WorkspaceFolder({ index: 0, name: 'a', uri: uri_js_1.URI.file('folder1') }), new workspace_js_1.WorkspaceFolder({ index: 1, name: 'b', uri: uri_js_1.URI.file('folder2') }), new workspace_js_1.WorkspaceFolder({ index: 2, name: 'c', uri: uri_js_1.URI.file('folder3') })]);
        const configuration1 = new configurationModels_js_1.Configuration(configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), new map_js_1.ResourceMap(), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), new map_js_1.ResourceMap(), workspace, new log_js_1.NullLogService());
        configuration1.updateDefaultConfiguration(defaultConfigurationModel);
        configuration1.updateLocalUserConfiguration(toConfigurationModel({ 'window.title': 'native', '[typescript]': { 'editor.insertSpaces': false } }));
        configuration1.updateWorkspaceConfiguration(toConfigurationModel({ 'editor.lineNumbers': 'on' }));
        configuration1.updateFolderConfiguration(uri_js_1.URI.file('folder1'), toConfigurationModel({ 'editor.fontSize': 14 }));
        configuration1.updateFolderConfiguration(uri_js_1.URI.file('folder2'), toConfigurationModel({ 'editor.wordWrap': 'on' }));
        const configuration2 = new configurationModels_js_1.Configuration(configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), new map_js_1.ResourceMap(), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), new map_js_1.ResourceMap(), workspace, new log_js_1.NullLogService());
        configuration2.updateDefaultConfiguration(defaultConfigurationModel);
        configuration2.updateLocalUserConfiguration(toConfigurationModel({ 'window.title': 'native', '[typescript]': { 'editor.insertSpaces': false } }));
        configuration2.updateWorkspaceConfiguration(toConfigurationModel({ 'editor.lineNumbers': 'on' }));
        configuration2.updateFolderConfiguration(uri_js_1.URI.file('folder1'), toConfigurationModel({ 'editor.fontSize': 14 }));
        configuration2.updateFolderConfiguration(uri_js_1.URI.file('folder2'), toConfigurationModel({ 'editor.wordWrap': 'on' }));
        const actual = configuration2.compare(configuration1);
        assert_1.default.deepStrictEqual(actual, { keys: [], overrides: [] });
    });
    test('Test compare different configurations', () => {
        const workspace = new testWorkspace_js_1.Workspace('a', [new workspace_js_1.WorkspaceFolder({ index: 0, name: 'a', uri: uri_js_1.URI.file('folder1') }), new workspace_js_1.WorkspaceFolder({ index: 1, name: 'b', uri: uri_js_1.URI.file('folder2') }), new workspace_js_1.WorkspaceFolder({ index: 2, name: 'c', uri: uri_js_1.URI.file('folder3') })]);
        const configuration1 = new configurationModels_js_1.Configuration(configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), new map_js_1.ResourceMap(), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), new map_js_1.ResourceMap(), workspace, new log_js_1.NullLogService());
        configuration1.updateDefaultConfiguration(defaultConfigurationModel);
        configuration1.updateLocalUserConfiguration(toConfigurationModel({ 'window.title': 'native', '[typescript]': { 'editor.insertSpaces': false } }));
        configuration1.updateWorkspaceConfiguration(toConfigurationModel({ 'editor.lineNumbers': 'on' }));
        configuration1.updateFolderConfiguration(uri_js_1.URI.file('folder1'), toConfigurationModel({ 'editor.fontSize': 14 }));
        configuration1.updateFolderConfiguration(uri_js_1.URI.file('folder2'), toConfigurationModel({ 'editor.wordWrap': 'on' }));
        const configuration2 = new configurationModels_js_1.Configuration(configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), new map_js_1.ResourceMap(), configurationModels_js_2.ConfigurationModel.createEmptyModel(new log_js_1.NullLogService()), new map_js_1.ResourceMap(), workspace, new log_js_1.NullLogService());
        configuration2.updateDefaultConfiguration(defaultConfigurationModel);
        configuration2.updateLocalUserConfiguration(toConfigurationModel({ 'workbench.enableTabs': true, '[typescript]': { 'editor.insertSpaces': true } }));
        configuration2.updateWorkspaceConfiguration(toConfigurationModel({ 'editor.fontSize': 11 }));
        configuration2.updateFolderConfiguration(uri_js_1.URI.file('folder1'), toConfigurationModel({ 'editor.insertSpaces': true }));
        configuration2.updateFolderConfiguration(uri_js_1.URI.file('folder2'), toConfigurationModel({
            '[markdown]': {
                'editor.wordWrap': 'on',
                'editor.lineNumbers': 'relative'
            },
        }));
        const actual = configuration2.compare(configuration1);
        assert_1.default.deepStrictEqual(actual, { keys: ['editor.wordWrap', 'editor.fontSize', '[markdown]', 'window.title', 'workbench.enableTabs', '[typescript]'], overrides: [['markdown', ['editor.lineNumbers', 'editor.wordWrap']], ['typescript', ['editor.insertSpaces']]] });
    });
});
function toConfigurationModel(obj) {
    const parser = new configurationModels_js_2.ConfigurationModelParser('test', new log_js_1.NullLogService());
    parser.parse(JSON.stringify(obj));
    return parser.configurationModel;
}
