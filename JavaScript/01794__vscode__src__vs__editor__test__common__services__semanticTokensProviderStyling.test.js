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
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const sparseMultilineTokens_js_1 = require("../../../common/tokens/sparseMultilineTokens.js");
const encodedTokenAttributes_js_1 = require("../../../common/encodedTokenAttributes.js");
const semanticTokensProviderStyling_js_1 = require("../../../common/services/semanticTokensProviderStyling.js");
const testTextModel_js_1 = require("../testTextModel.js");
const themeService_js_1 = require("../../../../platform/theme/common/themeService.js");
const language_js_1 = require("../../../common/languages/language.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
suite('ModelService', () => {
    let disposables;
    let instantiationService;
    let languageService;
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
        instantiationService = (0, testTextModel_js_1.createModelServices)(disposables);
        languageService = instantiationService.get(language_js_1.ILanguageService);
    });
    teardown(() => {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('issue #134973: invalid semantic tokens should be handled better', () => {
        const languageId = 'java';
        disposables.add(languageService.registerLanguage({ id: languageId }));
        const legend = {
            tokenTypes: ['st0', 'st1', 'st2', 'st3', 'st4', 'st5', 'st6', 'st7', 'st8', 'st9', 'st10'],
            tokenModifiers: []
        };
        instantiationService.stub(themeService_js_1.IThemeService, {
            getColorTheme() {
                return {
                    getTokenStyleMetadata: (tokenType, tokenModifiers, languageId) => {
                        return {
                            foreground: parseInt(tokenType.substr(2), 10),
                            bold: undefined,
                            underline: undefined,
                            strikethrough: undefined,
                            italic: undefined
                        };
                    }
                };
            }
        });
        const styling = instantiationService.createInstance(semanticTokensProviderStyling_js_1.SemanticTokensProviderStyling, legend);
        const badTokens = {
            data: new Uint32Array([
                0, 13, 16, 1, 0,
                1, 2, 6, 2, 0,
                0, 7, 6, 3, 0,
                0, 15, 8, 4, 0,
                0, 17, 1, 5, 0,
                0, 7, 5, 6, 0,
                1, 12, 8, 7, 0,
                0, 19, 5, 8, 0,
                0, 7, 1, 9, 0,
                0, 4294967294, 5, 10, 0
            ])
        };
        const result = (0, semanticTokensProviderStyling_js_1.toMultilineTokens2)(badTokens, styling, languageId);
        const expected = sparseMultilineTokens_js_1.SparseMultilineTokens.create(1, new Uint32Array([
            0, 13, 29, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (1 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            1, 2, 8, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (2 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            1, 9, 15, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (3 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            1, 24, 32, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (4 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            1, 41, 42, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (5 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            1, 48, 53, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (6 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            2, 12, 20, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (7 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            2, 31, 36, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (8 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            2, 38, 39, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (9 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
        ]));
        assert_1.default.deepStrictEqual(result.toString(), expected.toString());
    });
    test('issue #148651: VSCode UI process can hang if a semantic token with negative values is returned by language service', () => {
        const languageId = 'dockerfile';
        disposables.add(languageService.registerLanguage({ id: languageId }));
        const legend = {
            tokenTypes: ['st0', 'st1', 'st2', 'st3', 'st4', 'st5', 'st6', 'st7', 'st8', 'st9'],
            tokenModifiers: ['stm0', 'stm1', 'stm2']
        };
        instantiationService.stub(themeService_js_1.IThemeService, {
            getColorTheme() {
                return {
                    getTokenStyleMetadata: (tokenType, tokenModifiers, languageId) => {
                        return {
                            foreground: parseInt(tokenType.substr(2), 10),
                            bold: undefined,
                            underline: undefined,
                            strikethrough: undefined,
                            italic: undefined
                        };
                    }
                };
            }
        });
        const styling = instantiationService.createInstance(semanticTokensProviderStyling_js_1.SemanticTokensProviderStyling, legend);
        const badTokens = {
            data: new Uint32Array([
                0, 0, 3, 0, 0,
                0, 4, 2, 2, 0,
                0, 2, 3, 8, 0,
                0, 3, 1, 9, 0,
                0, 1, 1, 10, 0,
                0, 1, 4, 8, 0,
                0, 4, 4294967292, 2, 0,
                0, 4294967292, 4294967294, 8, 0,
                0, 4294967294, 1, 9, 0,
                0, 1, 1, 10, 0,
                0, 1, 3, 8, 0,
                0, 3, 4294967291, 8, 0,
                0, 4294967291, 1, 9, 0,
                0, 1, 1, 10, 0,
                0, 1, 4, 8, 0
            ])
        };
        const result = (0, semanticTokensProviderStyling_js_1.toMultilineTokens2)(badTokens, styling, languageId);
        const expected = sparseMultilineTokens_js_1.SparseMultilineTokens.create(1, new Uint32Array([
            0, 4, 6, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (1 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            0, 6, 9, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (2 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            0, 9, 10, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (3 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            0, 11, 15, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (4 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
        ]));
        assert_1.default.deepStrictEqual(result.toString(), expected.toString());
    });
    test('issue #149130: vscode freezes because of Bracket Pair Colorization', () => {
        const languageId = 'q';
        disposables.add(languageService.registerLanguage({ id: languageId }));
        const legend = {
            tokenTypes: ['st0', 'st1', 'st2', 'st3', 'st4', 'st5'],
            tokenModifiers: ['stm0', 'stm1', 'stm2']
        };
        instantiationService.stub(themeService_js_1.IThemeService, {
            getColorTheme() {
                return {
                    getTokenStyleMetadata: (tokenType, tokenModifiers, languageId) => {
                        return {
                            foreground: parseInt(tokenType.substr(2), 10),
                            bold: undefined,
                            underline: undefined,
                            strikethrough: undefined,
                            italic: undefined
                        };
                    }
                };
            }
        });
        const styling = instantiationService.createInstance(semanticTokensProviderStyling_js_1.SemanticTokensProviderStyling, legend);
        const badTokens = {
            data: new Uint32Array([
                0, 11, 1, 1, 0,
                0, 4, 1, 1, 0,
                0, 4294967289, 1, 1, 0
            ])
        };
        const result = (0, semanticTokensProviderStyling_js_1.toMultilineTokens2)(badTokens, styling, languageId);
        const expected = sparseMultilineTokens_js_1.SparseMultilineTokens.create(1, new Uint32Array([
            0, 11, 12, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (1 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
            0, 15, 16, (encodedTokenAttributes_js_1.MetadataConsts.SEMANTIC_USE_FOREGROUND | (1 << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET)),
        ]));
        assert_1.default.deepStrictEqual(result.toString(), expected.toString());
    });
});
