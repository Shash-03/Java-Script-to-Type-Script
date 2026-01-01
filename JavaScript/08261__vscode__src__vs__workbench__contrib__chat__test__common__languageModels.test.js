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
const async_js_1 = require("../../../../../base/common/async.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const languageModels_js_1 = require("../../common/languageModels.js");
const extensions_js_1 = require("../../../../services/extensions/common/extensions.js");
const extensionsRegistry_js_1 = require("../../../../services/extensions/common/extensionsRegistry.js");
const modelPickerWidget_js_1 = require("../../common/widget/input/modelPickerWidget.js");
const workbenchTestServices_js_1 = require("../../../../test/common/workbenchTestServices.js");
const event_js_1 = require("../../../../../base/common/event.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
suite('LanguageModels', function () {
    let languageModels;
    const store = new lifecycle_js_1.DisposableStore();
    const activationEvents = new Set();
    setup(function () {
        languageModels = new languageModels_js_1.LanguageModelsService(new class extends (0, mock_js_1.mock)() {
            activateByEvent(name) {
                activationEvents.add(name);
                return Promise.resolve();
            }
        }, new log_js_1.NullLogService(), new workbenchTestServices_js_1.TestStorageService(), new mockKeybindingService_js_1.MockContextKeyService(), new testConfigurationService_js_1.TestConfigurationService(), new workbenchTestServices_js_1.TestChatEntitlementService());
        const ext = extensionsRegistry_js_1.ExtensionsRegistry.getExtensionPoints().find(e => e.name === languageModels_js_1.languageModelChatProviderExtensionPoint.name);
        ext.acceptUsers([{
                description: { ...extensions_js_1.nullExtensionDescription },
                value: { vendor: 'test-vendor' },
                collector: null
            }, {
                description: { ...extensions_js_1.nullExtensionDescription },
                value: { vendor: 'actual-vendor' },
                collector: null
            }]);
        store.add(languageModels.registerLanguageModelProvider('test-vendor', {
            onDidChange: event_js_1.Event.None,
            provideLanguageModelChatInfo: async () => {
                const modelMetadata = [
                    {
                        extension: extensions_js_1.nullExtensionDescription.identifier,
                        name: 'Pretty Name',
                        vendor: 'test-vendor',
                        family: 'test-family',
                        version: 'test-version',
                        modelPickerCategory: undefined,
                        id: 'test-id-1',
                        maxInputTokens: 100,
                        maxOutputTokens: 100,
                    },
                    {
                        extension: extensions_js_1.nullExtensionDescription.identifier,
                        name: 'Pretty Name',
                        vendor: 'test-vendor',
                        family: 'test2-family',
                        version: 'test2-version',
                        modelPickerCategory: undefined,
                        id: 'test-id-12',
                        maxInputTokens: 100,
                        maxOutputTokens: 100,
                    }
                ];
                const modelMetadataAndIdentifier = modelMetadata.map(m => ({
                    metadata: m,
                    identifier: m.id,
                }));
                return modelMetadataAndIdentifier;
            },
            sendChatRequest: async () => {
                throw new Error();
            },
            provideTokenCount: async () => {
                throw new Error();
            }
        }));
    });
    teardown(function () {
        languageModels.dispose();
        activationEvents.clear();
        store.clear();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('empty selector returns all', async function () {
        const result1 = await languageModels.selectLanguageModels({});
        assert_1.default.deepStrictEqual(result1.length, 2);
        assert_1.default.deepStrictEqual(result1[0], 'test-id-1');
        assert_1.default.deepStrictEqual(result1[1], 'test-id-12');
    });
    test('selector with id works properly', async function () {
        const result1 = await languageModels.selectLanguageModels({ id: 'test-id-1' });
        assert_1.default.deepStrictEqual(result1.length, 1);
        assert_1.default.deepStrictEqual(result1[0], 'test-id-1');
    });
    test('no warning that a matching model was not found #213716', async function () {
        const result1 = await languageModels.selectLanguageModels({ vendor: 'test-vendor' });
        assert_1.default.deepStrictEqual(result1.length, 2);
        const result2 = await languageModels.selectLanguageModels({ vendor: 'test-vendor', family: 'FAKE' });
        assert_1.default.deepStrictEqual(result2.length, 0);
    });
    test('sendChatRequest returns a response-stream', async function () {
        store.add(languageModels.registerLanguageModelProvider('actual-vendor', {
            onDidChange: event_js_1.Event.None,
            provideLanguageModelChatInfo: async () => {
                const modelMetadata = [
                    {
                        extension: extensions_js_1.nullExtensionDescription.identifier,
                        name: 'Pretty Name',
                        vendor: 'actual-vendor',
                        family: 'actual-family',
                        version: 'actual-version',
                        id: 'actual-lm',
                        maxInputTokens: 100,
                        maxOutputTokens: 100,
                        modelPickerCategory: modelPickerWidget_js_1.DEFAULT_MODEL_PICKER_CATEGORY,
                    }
                ];
                const modelMetadataAndIdentifier = modelMetadata.map(m => ({
                    metadata: m,
                    identifier: m.id,
                }));
                return modelMetadataAndIdentifier;
            },
            sendChatRequest: async (modelId, messages, _from, _options, token) => {
                // const message = messages.at(-1);
                const defer = new async_js_1.DeferredPromise();
                const stream = new async_js_1.AsyncIterableSource();
                (async () => {
                    while (!token.isCancellationRequested) {
                        stream.emitOne({ type: 'text', value: Date.now().toString() });
                        await (0, async_js_1.timeout)(10);
                    }
                    defer.complete(undefined);
                })();
                return {
                    stream: stream.asyncIterable,
                    result: defer.p
                };
            },
            provideTokenCount: async () => {
                throw new Error();
            }
        }));
        // Register the extension point for the actual vendor
        const ext = extensionsRegistry_js_1.ExtensionsRegistry.getExtensionPoints().find(e => e.name === languageModels_js_1.languageModelChatProviderExtensionPoint.name);
        ext.acceptUsers([{
                description: { ...extensions_js_1.nullExtensionDescription },
                value: { vendor: 'actual-vendor' },
                collector: null
            }]);
        const models = await languageModels.selectLanguageModels({ id: 'actual-lm' });
        assert_1.default.ok(models.length === 1);
        const first = models[0];
        const cts = new cancellation_js_1.CancellationTokenSource();
        const request = await languageModels.sendChatRequest(first, extensions_js_1.nullExtensionDescription.identifier, [{ role: languageModels_js_1.ChatMessageRole.User, content: [{ type: 'text', value: 'hello' }] }], {}, cts.token);
        assert_1.default.ok(request);
        cts.dispose(true);
        await request.result;
    });
    test('when clause defaults to true when omitted', async function () {
        const vendors = languageModels.getVendors();
        // Both test-vendor and actual-vendor have no when clause, so they should be visible
        assert_1.default.ok(vendors.length >= 2);
        assert_1.default.ok(vendors.some(v => v.vendor === 'test-vendor'));
        assert_1.default.ok(vendors.some(v => v.vendor === 'actual-vendor'));
    });
});
suite('LanguageModels - When Clause', function () {
    class TestContextKeyService extends mockKeybindingService_js_1.MockContextKeyService {
        contextMatchesRules(rules) {
            if (!rules) {
                return true;
            }
            // Simple evaluation based on stored keys
            const keys = rules.keys();
            for (const key of keys) {
                const contextKey = this.getContextKeyValue(key);
                // If the key exists and is truthy, the rule matches
                if (contextKey) {
                    return true;
                }
            }
            return false;
        }
    }
    let languageModelsWithWhen;
    let contextKeyService;
    setup(function () {
        contextKeyService = new TestContextKeyService();
        contextKeyService.createKey('testKey', true);
        languageModelsWithWhen = new languageModels_js_1.LanguageModelsService(new class extends (0, mock_js_1.mock)() {
            activateByEvent(name) {
                return Promise.resolve();
            }
        }, new log_js_1.NullLogService(), new workbenchTestServices_js_1.TestStorageService(), contextKeyService, new testConfigurationService_js_1.TestConfigurationService(), new workbenchTestServices_js_1.TestChatEntitlementService());
        const ext = extensionsRegistry_js_1.ExtensionsRegistry.getExtensionPoints().find(e => e.name === languageModels_js_1.languageModelChatProviderExtensionPoint.name);
        ext.acceptUsers([{
                description: { ...extensions_js_1.nullExtensionDescription },
                value: { vendor: 'visible-vendor', displayName: 'Visible Vendor' },
                collector: null
            }, {
                description: { ...extensions_js_1.nullExtensionDescription },
                value: { vendor: 'conditional-vendor', displayName: 'Conditional Vendor', when: 'testKey' },
                collector: null
            }, {
                description: { ...extensions_js_1.nullExtensionDescription },
                value: { vendor: 'hidden-vendor', displayName: 'Hidden Vendor', when: 'falseKey' },
                collector: null
            }]);
    });
    teardown(function () {
        languageModelsWithWhen.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('when clause filters vendors correctly', async function () {
        const vendors = languageModelsWithWhen.getVendors();
        assert_1.default.strictEqual(vendors.length, 2);
        assert_1.default.ok(vendors.some(v => v.vendor === 'visible-vendor'));
        assert_1.default.ok(vendors.some(v => v.vendor === 'conditional-vendor'));
        assert_1.default.ok(!vendors.some(v => v.vendor === 'hidden-vendor'));
    });
    test('when clause evaluates to true when context key is true', async function () {
        const vendors = languageModelsWithWhen.getVendors();
        assert_1.default.ok(vendors.some(v => v.vendor === 'conditional-vendor'), 'conditional-vendor should be visible when testKey is true');
    });
    test('when clause evaluates to false when context key is false', async function () {
        const vendors = languageModelsWithWhen.getVendors();
        assert_1.default.ok(!vendors.some(v => v.vendor === 'hidden-vendor'), 'hidden-vendor should be hidden when falseKey is false');
    });
});
