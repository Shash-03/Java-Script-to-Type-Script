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
const utils_js_1 = require("../../../../base/test/common/utils.js");
const trimTrailingWhitespaceCommand_js_1 = require("../../../common/commands/trimTrailingWhitespaceCommand.js");
const position_js_1 = require("../../../common/core/position.js");
const range_js_1 = require("../../../common/core/range.js");
const selection_js_1 = require("../../../common/core/selection.js");
const encodedTokenAttributes_js_1 = require("../../../common/encodedTokenAttributes.js");
const languages_js_1 = require("../../../common/languages.js");
const language_js_1 = require("../../../common/languages/language.js");
const nullTokenize_js_1 = require("../../../common/languages/nullTokenize.js");
const testCommand_js_1 = require("../testCommand.js");
const testTextModel_js_1 = require("../../common/testTextModel.js");
/**
 * Create single edit operation
 */
function createInsertDeleteSingleEditOp(text, positionLineNumber, positionColumn, selectionLineNumber = positionLineNumber, selectionColumn = positionColumn) {
    return {
        range: new range_js_1.Range(selectionLineNumber, selectionColumn, positionLineNumber, positionColumn),
        text: text
    };
}
/**
 * Create single edit operation
 */
function createSingleEditOp(text, positionLineNumber, positionColumn, selectionLineNumber = positionLineNumber, selectionColumn = positionColumn) {
    return {
        range: new range_js_1.Range(selectionLineNumber, selectionColumn, positionLineNumber, positionColumn),
        text: text,
        forceMoveMarkers: false
    };
}
function assertTrimTrailingWhitespaceCommand(text, expected) {
    return (0, testTextModel_js_1.withEditorModel)(text, (model) => {
        const op = new trimTrailingWhitespaceCommand_js_1.TrimTrailingWhitespaceCommand(new selection_js_1.Selection(1, 1, 1, 1), [], true);
        const actual = (0, testCommand_js_1.getEditOperation)(model, op);
        assert_1.default.deepStrictEqual(actual, expected);
    });
}
function assertTrimTrailingWhitespace(text, cursors, expected) {
    return (0, testTextModel_js_1.withEditorModel)(text, (model) => {
        const actual = (0, trimTrailingWhitespaceCommand_js_1.trimTrailingWhitespace)(model, cursors, true);
        assert_1.default.deepStrictEqual(actual, expected);
    });
}
suite('Editor Commands - Trim Trailing Whitespace Command', () => {
    let disposables;
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
    });
    teardown(() => {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('remove trailing whitespace', function () {
        assertTrimTrailingWhitespaceCommand([''], []);
        assertTrimTrailingWhitespaceCommand(['text'], []);
        assertTrimTrailingWhitespaceCommand(['text   '], [createSingleEditOp(null, 1, 5, 1, 8)]);
        assertTrimTrailingWhitespaceCommand(['text\t   '], [createSingleEditOp(null, 1, 5, 1, 9)]);
        assertTrimTrailingWhitespaceCommand(['\t   '], [createSingleEditOp(null, 1, 1, 1, 5)]);
        assertTrimTrailingWhitespaceCommand(['text\t'], [createSingleEditOp(null, 1, 5, 1, 6)]);
        assertTrimTrailingWhitespaceCommand([
            'some text\t',
            'some more text',
            '\t  ',
            'even more text  ',
            'and some mixed\t   \t'
        ], [
            createSingleEditOp(null, 1, 10, 1, 11),
            createSingleEditOp(null, 3, 1, 3, 4),
            createSingleEditOp(null, 4, 15, 4, 17),
            createSingleEditOp(null, 5, 15, 5, 20)
        ]);
        assertTrimTrailingWhitespace(['text   '], [new position_js_1.Position(1, 1), new position_js_1.Position(1, 2), new position_js_1.Position(1, 3)], [createInsertDeleteSingleEditOp(null, 1, 5, 1, 8)]);
        assertTrimTrailingWhitespace(['text   '], [new position_js_1.Position(1, 1), new position_js_1.Position(1, 5)], [createInsertDeleteSingleEditOp(null, 1, 5, 1, 8)]);
        assertTrimTrailingWhitespace(['text   '], [new position_js_1.Position(1, 1), new position_js_1.Position(1, 5), new position_js_1.Position(1, 6)], [createInsertDeleteSingleEditOp(null, 1, 6, 1, 8)]);
        assertTrimTrailingWhitespace([
            'some text\t',
            'some more text',
            '\t  ',
            'even more text  ',
            'and some mixed\t   \t'
        ], [], [
            createInsertDeleteSingleEditOp(null, 1, 10, 1, 11),
            createInsertDeleteSingleEditOp(null, 3, 1, 3, 4),
            createInsertDeleteSingleEditOp(null, 4, 15, 4, 17),
            createInsertDeleteSingleEditOp(null, 5, 15, 5, 20)
        ]);
        assertTrimTrailingWhitespace([
            'some text\t',
            'some more text',
            '\t  ',
            'even more text  ',
            'and some mixed\t   \t'
        ], [new position_js_1.Position(1, 11), new position_js_1.Position(3, 2), new position_js_1.Position(5, 1), new position_js_1.Position(4, 1), new position_js_1.Position(5, 10)], [
            createInsertDeleteSingleEditOp(null, 3, 2, 3, 4),
            createInsertDeleteSingleEditOp(null, 4, 15, 4, 17),
            createInsertDeleteSingleEditOp(null, 5, 15, 5, 20)
        ]);
    });
    test('skips strings and regex if configured', function () {
        const instantiationService = (0, testTextModel_js_1.createModelServices)(disposables);
        const languageService = instantiationService.get(language_js_1.ILanguageService);
        const languageId = 'testLanguageId';
        const languageIdCodec = languageService.languageIdCodec;
        disposables.add(languageService.registerLanguage({ id: languageId }));
        const encodedLanguageId = languageIdCodec.encodeLanguageId(languageId);
        const otherMetadata = ((encodedLanguageId << encodedTokenAttributes_js_1.MetadataConsts.LANGUAGEID_OFFSET)
            | (encodedTokenAttributes_js_1.StandardTokenType.Other << encodedTokenAttributes_js_1.MetadataConsts.TOKEN_TYPE_OFFSET)
            | (encodedTokenAttributes_js_1.MetadataConsts.BALANCED_BRACKETS_MASK)) >>> 0;
        const stringMetadata = ((encodedLanguageId << encodedTokenAttributes_js_1.MetadataConsts.LANGUAGEID_OFFSET)
            | (encodedTokenAttributes_js_1.StandardTokenType.String << encodedTokenAttributes_js_1.MetadataConsts.TOKEN_TYPE_OFFSET)
            | (encodedTokenAttributes_js_1.MetadataConsts.BALANCED_BRACKETS_MASK)) >>> 0;
        const tokenizationSupport = {
            getInitialState: () => nullTokenize_js_1.NullState,
            tokenize: undefined,
            tokenizeEncoded: (line, hasEOL, state) => {
                switch (line) {
                    case 'const a = `  ': {
                        const tokens = new Uint32Array([
                            0, otherMetadata,
                            10, stringMetadata,
                        ]);
                        return new languages_js_1.EncodedTokenizationResult(tokens, [], state);
                    }
                    case '  a string  ': {
                        const tokens = new Uint32Array([
                            0, stringMetadata,
                        ]);
                        return new languages_js_1.EncodedTokenizationResult(tokens, [], state);
                    }
                    case '`;  ': {
                        const tokens = new Uint32Array([
                            0, stringMetadata,
                            1, otherMetadata
                        ]);
                        return new languages_js_1.EncodedTokenizationResult(tokens, [], state);
                    }
                }
                throw new Error(`Unexpected`);
            }
        };
        disposables.add(languages_js_1.TokenizationRegistry.register(languageId, tokenizationSupport));
        const model = disposables.add((0, testTextModel_js_1.instantiateTextModel)(instantiationService, [
            'const a = `  ',
            '  a string  ',
            '`;  ',
        ].join('\n'), languageId));
        model.tokenization.forceTokenization(1);
        model.tokenization.forceTokenization(2);
        model.tokenization.forceTokenization(3);
        const op = new trimTrailingWhitespaceCommand_js_1.TrimTrailingWhitespaceCommand(new selection_js_1.Selection(1, 1, 1, 1), [], false);
        const actual = (0, testCommand_js_1.getEditOperation)(model, op);
        assert_1.default.deepStrictEqual(actual, [createSingleEditOp(null, 3, 3, 3, 5)]);
    });
});
