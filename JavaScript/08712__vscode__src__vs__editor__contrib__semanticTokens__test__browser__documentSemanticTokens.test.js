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
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const timeTravelScheduler_js_1 = require("../../../../../base/test/common/timeTravelScheduler.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const range_js_1 = require("../../../../common/core/range.js");
const language_js_1 = require("../../../../common/languages/language.js");
const languageConfigurationRegistry_js_1 = require("../../../../common/languages/languageConfigurationRegistry.js");
const languageFeatureDebounce_js_1 = require("../../../../common/services/languageFeatureDebounce.js");
const languageFeaturesService_js_1 = require("../../../../common/services/languageFeaturesService.js");
const languageService_js_1 = require("../../../../common/services/languageService.js");
const modelService_js_1 = require("../../../../common/services/modelService.js");
const semanticTokensStylingService_js_1 = require("../../../../common/services/semanticTokensStylingService.js");
const documentSemanticTokens_js_1 = require("../../browser/documentSemanticTokens.js");
const getSemanticTokens_js_1 = require("../../common/getSemanticTokens.js");
const testLanguageConfigurationService_js_1 = require("../../../../test/common/modes/testLanguageConfigurationService.js");
const testTextResourcePropertiesService_js_1 = require("../../../../test/common/services/testTextResourcePropertiesService.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const testDialogService_js_1 = require("../../../../../platform/dialogs/test/common/testDialogService.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const testNotificationService_js_1 = require("../../../../../platform/notification/test/common/testNotificationService.js");
const theme_js_1 = require("../../../../../platform/theme/common/theme.js");
const testThemeService_js_1 = require("../../../../../platform/theme/test/common/testThemeService.js");
const undoRedoService_js_1 = require("../../../../../platform/undoRedo/common/undoRedoService.js");
const treeSitterLibraryService_js_1 = require("../../../../common/services/treeSitter/treeSitterLibraryService.js");
const testTreeSitterLibraryService_js_1 = require("../../../../test/common/services/testTreeSitterLibraryService.js");
suite('ModelSemanticColoring', () => {
    const disposables = new lifecycle_js_1.DisposableStore();
    let modelService;
    let languageService;
    let languageFeaturesService;
    setup(() => {
        const configService = new testConfigurationService_js_1.TestConfigurationService({ editor: { semanticHighlighting: true } });
        const themeService = new testThemeService_js_1.TestThemeService();
        themeService.setTheme(new testThemeService_js_1.TestColorTheme({}, theme_js_1.ColorScheme.DARK, true));
        const logService = new log_js_1.NullLogService();
        languageFeaturesService = new languageFeaturesService_js_1.LanguageFeaturesService();
        languageService = disposables.add(new languageService_js_1.LanguageService(false));
        const semanticTokensStylingService = disposables.add(new semanticTokensStylingService_js_1.SemanticTokensStylingService(themeService, logService, languageService));
        const instantiationService = new instantiationServiceMock_js_1.TestInstantiationService();
        instantiationService.set(language_js_1.ILanguageService, languageService);
        instantiationService.set(languageConfigurationRegistry_js_1.ILanguageConfigurationService, new testLanguageConfigurationService_js_1.TestLanguageConfigurationService());
        instantiationService.set(treeSitterLibraryService_js_1.ITreeSitterLibraryService, new testTreeSitterLibraryService_js_1.TestTreeSitterLibraryService());
        modelService = disposables.add(new modelService_js_1.ModelService(configService, new testTextResourcePropertiesService_js_1.TestTextResourcePropertiesService(configService), new undoRedoService_js_1.UndoRedoService(new testDialogService_js_1.TestDialogService(), new testNotificationService_js_1.TestNotificationService()), instantiationService));
        const envService = new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.isBuilt = true;
                this.isExtensionDevelopment = false;
            }
        };
        disposables.add(new documentSemanticTokens_js_1.DocumentSemanticTokensFeature(semanticTokensStylingService, modelService, themeService, configService, new languageFeatureDebounce_js_1.LanguageFeatureDebounceService(logService, envService), languageFeaturesService));
    });
    teardown(() => {
        disposables.clear();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('DocumentSemanticTokens should be fetched when the result is empty if there are pending changes', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            disposables.add(languageService.registerLanguage({ id: 'testMode' }));
            const inFirstCall = new async_js_1.Barrier();
            const delayFirstResult = new async_js_1.Barrier();
            const secondResultProvided = new async_js_1.Barrier();
            let callCount = 0;
            disposables.add(languageFeaturesService.documentSemanticTokensProvider.register('testMode', new class {
                getLegend() {
                    return { tokenTypes: ['class'], tokenModifiers: [] };
                }
                async provideDocumentSemanticTokens(model, lastResultId, token) {
                    callCount++;
                    if (callCount === 1) {
                        assert_1.default.ok('called once');
                        inFirstCall.open();
                        await delayFirstResult.wait();
                        await (0, async_js_1.timeout)(0); // wait for the simple scheduler to fire to check that we do actually get rescheduled
                        return null;
                    }
                    if (callCount === 2) {
                        assert_1.default.ok('called twice');
                        secondResultProvided.open();
                        return null;
                    }
                    assert_1.default.fail('Unexpected call');
                }
                releaseDocumentSemanticTokens(resultId) {
                }
            }));
            const textModel = disposables.add(modelService.createModel('Hello world', languageService.createById('testMode')));
            // pretend the text model is attached to an editor (so that semantic tokens are computed)
            textModel.onBeforeAttached();
            // wait for the provider to be called
            await inFirstCall.wait();
            // the provider is now in the provide call
            // change the text buffer while the provider is running
            textModel.applyEdits([{ range: new range_js_1.Range(1, 1, 1, 1), text: 'x' }]);
            // let the provider finish its first result
            delayFirstResult.open();
            // we need to check that the provider is called again, even if it returns null
            await secondResultProvided.wait();
            // assert that it got called twice
            assert_1.default.strictEqual(callCount, 2);
        });
    });
    test('issue #149412: VS Code hangs when bad semantic token data is received', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            disposables.add(languageService.registerLanguage({ id: 'testMode' }));
            let lastResult = null;
            disposables.add(languageFeaturesService.documentSemanticTokensProvider.register('testMode', new class {
                getLegend() {
                    return { tokenTypes: ['class'], tokenModifiers: [] };
                }
                async provideDocumentSemanticTokens(model, lastResultId, token) {
                    if (!lastResultId) {
                        // this is the first call
                        lastResult = {
                            resultId: '1',
                            data: new Uint32Array([4294967293, 0, 7, 16, 0, 1, 4, 3, 11, 1])
                        };
                    }
                    else {
                        // this is the second call
                        lastResult = {
                            resultId: '2',
                            edits: [{
                                    start: 4294967276,
                                    deleteCount: 0,
                                    data: new Uint32Array([2, 0, 3, 11, 0])
                                }]
                        };
                    }
                    return lastResult;
                }
                releaseDocumentSemanticTokens(resultId) {
                }
            }));
            const textModel = disposables.add(modelService.createModel('', languageService.createById('testMode')));
            // pretend the text model is attached to an editor (so that semantic tokens are computed)
            textModel.onBeforeAttached();
            // wait for the semantic tokens to be fetched
            await event_js_1.Event.toPromise(textModel.onDidChangeTokens);
            assert_1.default.strictEqual(lastResult.resultId, '1');
            // edit the text
            textModel.applyEdits([{ range: new range_js_1.Range(1, 1, 1, 1), text: 'foo' }]);
            // wait for the semantic tokens to be fetched again
            await event_js_1.Event.toPromise(textModel.onDidChangeTokens);
            assert_1.default.strictEqual(lastResult.resultId, '2');
        });
    });
    test('issue #161573: onDidChangeSemanticTokens doesn\'t consistently trigger provideDocumentSemanticTokens', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            disposables.add(languageService.registerLanguage({ id: 'testMode' }));
            const emitter = new event_js_1.Emitter();
            let requestCount = 0;
            disposables.add(languageFeaturesService.documentSemanticTokensProvider.register('testMode', new class {
                constructor() {
                    this.onDidChange = emitter.event;
                }
                getLegend() {
                    return { tokenTypes: ['class'], tokenModifiers: [] };
                }
                async provideDocumentSemanticTokens(model, lastResultId, token) {
                    requestCount++;
                    if (requestCount === 1) {
                        await (0, async_js_1.timeout)(1000);
                        // send a change event
                        emitter.fire();
                        await (0, async_js_1.timeout)(1000);
                        return null;
                    }
                    return null;
                }
                releaseDocumentSemanticTokens(resultId) {
                }
            }));
            const textModel = disposables.add(modelService.createModel('', languageService.createById('testMode')));
            // pretend the text model is attached to an editor (so that semantic tokens are computed)
            textModel.onBeforeAttached();
            await (0, async_js_1.timeout)(5000);
            assert_1.default.deepStrictEqual(requestCount, 2);
        });
    });
    test('DocumentSemanticTokens should be pick the token provider with actual items', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            let callCount = 0;
            disposables.add(languageService.registerLanguage({ id: 'testMode2' }));
            disposables.add(languageFeaturesService.documentSemanticTokensProvider.register('testMode2', new class {
                getLegend() {
                    return { tokenTypes: ['class1'], tokenModifiers: [] };
                }
                async provideDocumentSemanticTokens(model, lastResultId, token) {
                    callCount++;
                    // For a secondary request return a different value
                    if (lastResultId) {
                        return {
                            data: new Uint32Array([2, 1, 1, 1, 1, 0, 2, 1, 1, 1])
                        };
                    }
                    return {
                        resultId: '1',
                        data: new Uint32Array([0, 1, 1, 1, 1, 0, 2, 1, 1, 1])
                    };
                }
                releaseDocumentSemanticTokens(resultId) {
                }
            }));
            disposables.add(languageFeaturesService.documentSemanticTokensProvider.register('testMode2', new class {
                getLegend() {
                    return { tokenTypes: ['class2'], tokenModifiers: [] };
                }
                async provideDocumentSemanticTokens(model, lastResultId, token) {
                    callCount++;
                    return null;
                }
                releaseDocumentSemanticTokens(resultId) {
                }
            }));
            function toArr(arr) {
                const result = [];
                for (let i = 0; i < arr.length; i++) {
                    result[i] = arr[i];
                }
                return result;
            }
            const textModel = modelService.createModel('Hello world 2', languageService.createById('testMode2'));
            try {
                let result = await (0, getSemanticTokens_js_1.getDocumentSemanticTokens)(languageFeaturesService.documentSemanticTokensProvider, textModel, null, null, cancellation_js_1.CancellationToken.None);
                assert_1.default.ok(result, `We should have tokens (1)`);
                assert_1.default.ok(result.tokens, `Tokens are found from multiple providers (1)`);
                assert_1.default.ok((0, getSemanticTokens_js_1.isSemanticTokens)(result.tokens), `Tokens are full (1)`);
                assert_1.default.ok(result.tokens.resultId, `Token result id found from multiple providers (1)`);
                assert_1.default.deepStrictEqual(toArr(result.tokens.data), [0, 1, 1, 1, 1, 0, 2, 1, 1, 1], `Token data returned for multiple providers (1)`);
                assert_1.default.deepStrictEqual(callCount, 2, `Called both token providers (1)`);
                assert_1.default.deepStrictEqual(result.provider.getLegend(), { tokenTypes: ['class1'], tokenModifiers: [] }, `Legend matches the tokens (1)`);
                // Make a second request. Make sure we get the secondary value
                result = await (0, getSemanticTokens_js_1.getDocumentSemanticTokens)(languageFeaturesService.documentSemanticTokensProvider, textModel, result.provider, result.tokens.resultId, cancellation_js_1.CancellationToken.None);
                assert_1.default.ok(result, `We should have tokens (2)`);
                assert_1.default.ok(result.tokens, `Tokens are found from multiple providers (2)`);
                assert_1.default.ok((0, getSemanticTokens_js_1.isSemanticTokens)(result.tokens), `Tokens are full (2)`);
                assert_1.default.ok(!result.tokens.resultId, `Token result id found from multiple providers (2)`);
                assert_1.default.deepStrictEqual(toArr(result.tokens.data), [2, 1, 1, 1, 1, 0, 2, 1, 1, 1], `Token data returned for multiple providers (2)`);
                assert_1.default.deepStrictEqual(callCount, 4, `Called both token providers (2)`);
                assert_1.default.deepStrictEqual(result.provider.getLegend(), { tokenTypes: ['class1'], tokenModifiers: [] }, `Legend matches the tokens (2)`);
            }
            finally {
                disposables.clear();
                // Wait for scheduler to finish
                await (0, async_js_1.timeout)(0);
                // Now dispose the text model
                textModel.dispose();
            }
        });
    });
});
