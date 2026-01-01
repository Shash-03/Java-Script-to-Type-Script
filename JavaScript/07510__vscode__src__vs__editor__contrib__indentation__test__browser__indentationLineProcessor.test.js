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
const encodedTokenAttributes_js_1 = require("../../../../common/encodedTokenAttributes.js");
const languageConfigurationRegistry_js_1 = require("../../../../common/languages/languageConfigurationRegistry.js");
const indentationLineProcessor_js_1 = require("../../../../common/languages/supports/indentationLineProcessor.js");
const indentation_test_js_1 = require("./indentation.test.js");
const testCodeEditor_js_1 = require("../../../../test/browser/testCodeEditor.js");
const testTextModel_js_1 = require("../../../../test/common/testTextModel.js");
const range_js_1 = require("../../../../common/core/range.js");
const serviceCollection_js_1 = require("../../../../../platform/instantiation/common/serviceCollection.js");
const languageService_js_1 = require("../../../../common/services/languageService.js");
const testLanguageConfigurationService_js_1 = require("../../../../test/common/modes/testLanguageConfigurationService.js");
const language_js_1 = require("../../../../common/languages/language.js");
suite('Indentation Context Processor - TypeScript/JavaScript', () => {
    const languageId = indentation_test_js_1.Language.TypeScript;
    let disposables;
    let serviceCollection;
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
        const languageService = new languageService_js_1.LanguageService();
        const languageConfigurationService = new testLanguageConfigurationService_js_1.TestLanguageConfigurationService();
        disposables.add(languageService);
        disposables.add(languageConfigurationService);
        disposables.add((0, indentation_test_js_1.registerLanguage)(languageService, languageId));
        disposables.add((0, indentation_test_js_1.registerLanguageConfiguration)(languageConfigurationService, languageId));
        serviceCollection = new serviceCollection_js_1.ServiceCollection([language_js_1.ILanguageService, languageService], [languageConfigurationRegistry_js_1.ILanguageConfigurationService, languageConfigurationService]);
    });
    teardown(() => {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('brackets inside of string', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const someVar = "{some text}"',
        ].join('\n'), languageId, {});
        disposables.add(model);
        (0, testCodeEditor_js_1.withTestCodeEditor)(model, { autoIndent: 'full', serviceCollection }, (editor, viewModel, instantiationService) => {
            const tokens = [[
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                    { startIndex: 16, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.String },
                    { startIndex: 28, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.String }
                ]];
            disposables.add((0, indentation_test_js_1.registerTokenizationSupport)(instantiationService, tokens, languageId));
            const languageConfigurationService = instantiationService.get(languageConfigurationRegistry_js_1.ILanguageConfigurationService);
            const indentationContextProcessor = new indentationLineProcessor_js_1.IndentationContextProcessor(model, languageConfigurationService);
            const processedContext = indentationContextProcessor.getProcessedTokenContextAroundRange(new range_js_1.Range(1, 23, 1, 23));
            assert_1.default.strictEqual(processedContext.beforeRangeProcessedTokens.getLineContent(), 'const someVar = "some');
            assert_1.default.strictEqual(processedContext.afterRangeProcessedTokens.getLineContent(), ' text"');
            assert_1.default.strictEqual(processedContext.previousLineProcessedTokens.getLineContent(), '');
        });
    });
    test('brackets inside of comment', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const someVar2 = /*(a])*/',
            'const someVar = /* [()] some other t{e}xt() */ "some text"',
        ].join('\n'), languageId, {});
        disposables.add(model);
        (0, testCodeEditor_js_1.withTestCodeEditor)(model, { autoIndent: 'full', serviceCollection }, (editor, viewModel, instantiationService) => {
            const tokens = [
                [
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                    { startIndex: 17, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Comment },
                ],
                [
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                    { startIndex: 16, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Comment },
                    { startIndex: 46, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                    { startIndex: 47, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.String }
                ]
            ];
            disposables.add((0, indentation_test_js_1.registerTokenizationSupport)(instantiationService, tokens, languageId));
            const languageConfigurationService = instantiationService.get(languageConfigurationRegistry_js_1.ILanguageConfigurationService);
            const indentationContextProcessor = new indentationLineProcessor_js_1.IndentationContextProcessor(model, languageConfigurationService);
            const processedContext = indentationContextProcessor.getProcessedTokenContextAroundRange(new range_js_1.Range(2, 29, 2, 35));
            assert_1.default.strictEqual(processedContext.beforeRangeProcessedTokens.getLineContent(), 'const someVar = /*  some');
            assert_1.default.strictEqual(processedContext.afterRangeProcessedTokens.getLineContent(), ' text */ "some text"');
            assert_1.default.strictEqual(processedContext.previousLineProcessedTokens.getLineContent(), 'const someVar2 = /*a*/');
        });
    });
    test('brackets inside of regex', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const someRegex2 = /(()))]/;',
            'const someRegex = /()a{h}{s}[(a}87(9a9()))]/;',
        ].join('\n'), languageId, {});
        disposables.add(model);
        (0, testCodeEditor_js_1.withTestCodeEditor)(model, { autoIndent: 'full', serviceCollection }, (editor, viewModel, instantiationService) => {
            const tokens = [
                [
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                    { startIndex: 19, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.RegEx },
                    { startIndex: 27, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                ],
                [
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                    { startIndex: 18, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.RegEx },
                    { startIndex: 44, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                ]
            ];
            disposables.add((0, indentation_test_js_1.registerTokenizationSupport)(instantiationService, tokens, languageId));
            const languageConfigurationService = instantiationService.get(languageConfigurationRegistry_js_1.ILanguageConfigurationService);
            const indentationContextProcessor = new indentationLineProcessor_js_1.IndentationContextProcessor(model, languageConfigurationService);
            const processedContext = indentationContextProcessor.getProcessedTokenContextAroundRange(new range_js_1.Range(1, 25, 2, 33));
            assert_1.default.strictEqual(processedContext.beforeRangeProcessedTokens.getLineContent(), 'const someRegex2 = /');
            assert_1.default.strictEqual(processedContext.afterRangeProcessedTokens.getLineContent(), '879a9/;');
            assert_1.default.strictEqual(processedContext.previousLineProcessedTokens.getLineContent(), '');
        });
    });
});
suite('Processed Indent Rules Support - TypeScript/JavaScript', () => {
    const languageId = indentation_test_js_1.Language.TypeScript;
    let disposables;
    let serviceCollection;
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
        const languageService = new languageService_js_1.LanguageService();
        const languageConfigurationService = new testLanguageConfigurationService_js_1.TestLanguageConfigurationService();
        disposables.add(languageService);
        disposables.add(languageConfigurationService);
        disposables.add((0, indentation_test_js_1.registerLanguage)(languageService, languageId));
        disposables.add((0, indentation_test_js_1.registerLanguageConfiguration)(languageConfigurationService, languageId));
        serviceCollection = new serviceCollection_js_1.ServiceCollection([language_js_1.ILanguageService, languageService], [languageConfigurationRegistry_js_1.ILanguageConfigurationService, languageConfigurationService]);
    });
    teardown(() => {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('should increase', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'const someVar = {',
            'const someVar2 = "{"',
            'const someVar3 = /*{*/'
        ].join('\n'), languageId, {});
        disposables.add(model);
        (0, testCodeEditor_js_1.withTestCodeEditor)(model, { autoIndent: 'full', serviceCollection }, (editor, viewModel, instantiationService) => {
            const tokens = [
                [
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other }
                ],
                [
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                    { startIndex: 17, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.String },
                ],
                [
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                    { startIndex: 17, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Comment },
                ]
            ];
            disposables.add((0, indentation_test_js_1.registerTokenizationSupport)(instantiationService, tokens, languageId));
            const languageConfigurationService = instantiationService.get(languageConfigurationRegistry_js_1.ILanguageConfigurationService);
            const indentationRulesSupport = languageConfigurationService.getLanguageConfiguration(languageId).indentRulesSupport;
            if (!indentationRulesSupport) {
                assert_1.default.fail('indentationRulesSupport should be defined');
            }
            const processedIndentRulesSupport = new indentationLineProcessor_js_1.ProcessedIndentRulesSupport(model, indentationRulesSupport, languageConfigurationService);
            assert_1.default.strictEqual(processedIndentRulesSupport.shouldIncrease(1), true);
            assert_1.default.strictEqual(processedIndentRulesSupport.shouldIncrease(2), false);
            assert_1.default.strictEqual(processedIndentRulesSupport.shouldIncrease(3), false);
        });
    });
    test('should decrease', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            '}',
            '"])some text}"',
            '])*/'
        ].join('\n'), languageId, {});
        disposables.add(model);
        (0, testCodeEditor_js_1.withTestCodeEditor)(model, { autoIndent: 'full', serviceCollection }, (editor, viewModel, instantiationService) => {
            const tokens = [
                [{ startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other }],
                [{ startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.String }],
                [{ startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Comment }]
            ];
            disposables.add((0, indentation_test_js_1.registerTokenizationSupport)(instantiationService, tokens, languageId));
            const languageConfigurationService = instantiationService.get(languageConfigurationRegistry_js_1.ILanguageConfigurationService);
            const indentationRulesSupport = languageConfigurationService.getLanguageConfiguration(languageId).indentRulesSupport;
            if (!indentationRulesSupport) {
                assert_1.default.fail('indentationRulesSupport should be defined');
            }
            const processedIndentRulesSupport = new indentationLineProcessor_js_1.ProcessedIndentRulesSupport(model, indentationRulesSupport, languageConfigurationService);
            assert_1.default.strictEqual(processedIndentRulesSupport.shouldDecrease(1), true);
            assert_1.default.strictEqual(processedIndentRulesSupport.shouldDecrease(2), false);
            assert_1.default.strictEqual(processedIndentRulesSupport.shouldDecrease(3), false);
        });
    });
    test('should increase next line', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'if()',
            'const someString = "if()"',
            'const someRegex = /if()/'
        ].join('\n'), languageId, {});
        disposables.add(model);
        (0, testCodeEditor_js_1.withTestCodeEditor)(model, { autoIndent: 'full', serviceCollection }, (editor, viewModel, instantiationService) => {
            const tokens = [
                [
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other }
                ],
                [
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                    { startIndex: 19, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.String }
                ],
                [
                    { startIndex: 0, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.Other },
                    { startIndex: 18, standardTokenType: encodedTokenAttributes_js_1.StandardTokenType.RegEx }
                ]
            ];
            disposables.add((0, indentation_test_js_1.registerTokenizationSupport)(instantiationService, tokens, languageId));
            const languageConfigurationService = instantiationService.get(languageConfigurationRegistry_js_1.ILanguageConfigurationService);
            const indentationRulesSupport = languageConfigurationService.getLanguageConfiguration(languageId).indentRulesSupport;
            if (!indentationRulesSupport) {
                assert_1.default.fail('indentationRulesSupport should be defined');
            }
            const processedIndentRulesSupport = new indentationLineProcessor_js_1.ProcessedIndentRulesSupport(model, indentationRulesSupport, languageConfigurationService);
            assert_1.default.strictEqual(processedIndentRulesSupport.shouldIndentNextLine(1), true);
            assert_1.default.strictEqual(processedIndentRulesSupport.shouldIndentNextLine(2), false);
            assert_1.default.strictEqual(processedIndentRulesSupport.shouldIndentNextLine(3), false);
        });
    });
});
