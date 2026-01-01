"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenInfo = exports.TokenizedDocument = void 0;
const assert_1 = __importDefault(require("assert"));
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const encodedTokenAttributes_js_1 = require("../../../../common/encodedTokenAttributes.js");
const languages_js_1 = require("../../../../common/languages.js");
const language_js_1 = require("../../../../common/languages/language.js");
const languageConfigurationRegistry_js_1 = require("../../../../common/languages/languageConfigurationRegistry.js");
const brackets_js_1 = require("../../../../common/model/bracketPairsTextModelPart/bracketPairsTree/brackets.js");
const length_js_1 = require("../../../../common/model/bracketPairsTextModelPart/bracketPairsTree/length.js");
const smallImmutableSet_js_1 = require("../../../../common/model/bracketPairsTextModelPart/bracketPairsTree/smallImmutableSet.js");
const tokenizer_js_1 = require("../../../../common/model/bracketPairsTextModelPart/bracketPairsTree/tokenizer.js");
const testTextModel_js_1 = require("../../testTextModel.js");
suite('Bracket Pair Colorizer - Tokenizer', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('Basic', () => {
        const mode1 = 'testMode1';
        const disposableStore = new lifecycle_js_1.DisposableStore();
        const instantiationService = (0, testTextModel_js_1.createModelServices)(disposableStore);
        const languageConfigurationService = instantiationService.get(languageConfigurationRegistry_js_1.ILanguageConfigurationService);
        const languageService = instantiationService.get(language_js_1.ILanguageService);
        disposableStore.add(languageService.registerLanguage({ id: mode1 }));
        const encodedMode1 = languageService.languageIdCodec.encodeLanguageId(mode1);
        const denseKeyProvider = new smallImmutableSet_js_1.DenseKeyProvider();
        const tStandard = (text) => new TokenInfo(text, encodedMode1, encodedTokenAttributes_js_1.StandardTokenType.Other, true);
        const tComment = (text) => new TokenInfo(text, encodedMode1, encodedTokenAttributes_js_1.StandardTokenType.Comment, true);
        const document = new TokenizedDocument([
            tStandard(' { } '), tStandard('be'), tStandard('gin end'), tStandard('\n'),
            tStandard('hello'), tComment('{'), tStandard('}'),
        ]);
        disposableStore.add(languages_js_1.TokenizationRegistry.register(mode1, document.getTokenizationSupport()));
        disposableStore.add(languageConfigurationService.register(mode1, {
            brackets: [['{', '}'], ['[', ']'], ['(', ')'], ['begin', 'end']],
        }));
        const model = disposableStore.add((0, testTextModel_js_1.instantiateTextModel)(instantiationService, document.getText(), mode1));
        model.tokenization.forceTokenization(model.getLineCount());
        const brackets = new brackets_js_1.LanguageAgnosticBracketTokens(denseKeyProvider, l => languageConfigurationService.getLanguageConfiguration(l));
        const tokens = readAllTokens(new tokenizer_js_1.TextBufferTokenizer(model, brackets));
        assert_1.default.deepStrictEqual(toArr(tokens, model, denseKeyProvider), [
            { text: ' ', bracketId: null, bracketIds: [], kind: 'Text' },
            {
                text: '{',
                bracketId: 'testMode1:::{',
                bracketIds: ['testMode1:::{'],
                kind: 'OpeningBracket',
            },
            { text: ' ', bracketId: null, bracketIds: [], kind: 'Text' },
            {
                text: '}',
                bracketId: 'testMode1:::{',
                bracketIds: ['testMode1:::{'],
                kind: 'ClosingBracket',
            },
            { text: ' ', bracketId: null, bracketIds: [], kind: 'Text' },
            {
                text: 'begin',
                bracketId: 'testMode1:::begin',
                bracketIds: ['testMode1:::begin'],
                kind: 'OpeningBracket',
            },
            { text: ' ', bracketId: null, bracketIds: [], kind: 'Text' },
            {
                text: 'end',
                bracketId: 'testMode1:::begin',
                bracketIds: ['testMode1:::begin'],
                kind: 'ClosingBracket',
            },
            { text: '\nhello{', bracketId: null, bracketIds: [], kind: 'Text' },
            {
                text: '}',
                bracketId: 'testMode1:::{',
                bracketIds: ['testMode1:::{'],
                kind: 'ClosingBracket',
            },
        ]);
        disposableStore.dispose();
    });
});
function readAllTokens(tokenizer) {
    const tokens = new Array();
    while (true) {
        const token = tokenizer.read();
        if (!token) {
            break;
        }
        tokens.push(token);
    }
    return tokens;
}
function toArr(tokens, model, keyProvider) {
    const result = new Array();
    let offset = length_js_1.lengthZero;
    for (const token of tokens) {
        result.push(tokenToObj(token, offset, model, keyProvider));
        offset = (0, length_js_1.lengthAdd)(offset, token.length);
    }
    return result;
}
function tokenToObj(token, offset, model, keyProvider) {
    return {
        text: model.getValueInRange((0, length_js_1.lengthsToRange)(offset, (0, length_js_1.lengthAdd)(offset, token.length))),
        bracketId: keyProvider.reverseLookup(token.bracketId) || null,
        bracketIds: keyProvider.reverseLookupSet(token.bracketIds),
        kind: {
            [tokenizer_js_1.TokenKind.ClosingBracket]: 'ClosingBracket',
            [tokenizer_js_1.TokenKind.OpeningBracket]: 'OpeningBracket',
            [tokenizer_js_1.TokenKind.Text]: 'Text',
        }[token.kind]
    };
}
class TokenizedDocument {
    constructor(tokens) {
        const tokensByLine = new Array();
        let curLine = new Array();
        for (const token of tokens) {
            const lines = token.text.split('\n');
            let first = true;
            while (lines.length > 0) {
                if (!first) {
                    tokensByLine.push(curLine);
                    curLine = new Array();
                }
                else {
                    first = false;
                }
                if (lines[0].length > 0) {
                    curLine.push(token.withText(lines[0]));
                }
                lines.pop();
            }
        }
        tokensByLine.push(curLine);
        this.tokensByLine = tokensByLine;
    }
    getText() {
        return this.tokensByLine.map(t => t.map(t => t.text).join('')).join('\n');
    }
    getTokenizationSupport() {
        class State {
            constructor(lineNumber) {
                this.lineNumber = lineNumber;
            }
            clone() {
                return new State(this.lineNumber);
            }
            equals(other) {
                return this.lineNumber === other.lineNumber;
            }
        }
        return {
            getInitialState: () => new State(0),
            tokenize: () => { throw new Error('Method not implemented.'); },
            tokenizeEncoded: (line, hasEOL, state) => {
                const state2 = state;
                const tokens = this.tokensByLine[state2.lineNumber];
                const arr = new Array();
                let offset = 0;
                for (const t of tokens) {
                    arr.push(offset, t.getMetadata());
                    offset += t.text.length;
                }
                return new languages_js_1.EncodedTokenizationResult(new Uint32Array(arr), [], new State(state2.lineNumber + 1));
            }
        };
    }
}
exports.TokenizedDocument = TokenizedDocument;
class TokenInfo {
    constructor(text, languageId, tokenType, hasBalancedBrackets) {
        this.text = text;
        this.languageId = languageId;
        this.tokenType = tokenType;
        this.hasBalancedBrackets = hasBalancedBrackets;
    }
    getMetadata() {
        return ((((this.languageId << encodedTokenAttributes_js_1.MetadataConsts.LANGUAGEID_OFFSET) |
            (this.tokenType << encodedTokenAttributes_js_1.MetadataConsts.TOKEN_TYPE_OFFSET)) >>>
            0) |
            (this.hasBalancedBrackets ? encodedTokenAttributes_js_1.MetadataConsts.BALANCED_BRACKETS_MASK : 0));
    }
    withText(text) {
        return new TokenInfo(text, this.languageId, this.tokenType, this.hasBalancedBrackets);
    }
}
exports.TokenInfo = TokenInfo;
