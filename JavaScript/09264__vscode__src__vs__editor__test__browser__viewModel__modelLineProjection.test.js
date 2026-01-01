"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const utils_js_1 = require("../../../../base/test/common/utils.js");
const editorOptions_js_1 = require("../../../common/config/editorOptions.js");
const position_js_1 = require("../../../common/core/position.js");
const range_js_1 = require("../../../common/core/range.js");
const encodedTokenAttributes_js_1 = require("../../../common/encodedTokenAttributes.js");
const languages = __importStar(require("../../../common/languages.js"));
const nullTokenize_js_1 = require("../../../common/languages/nullTokenize.js");
const modelLineProjectionData_js_1 = require("../../../common/modelLineProjectionData.js");
const modelLineProjection_js_1 = require("../../../common/viewModel/modelLineProjection.js");
const monospaceLineBreaksComputer_js_1 = require("../../../common/viewModel/monospaceLineBreaksComputer.js");
const viewModelLines_js_1 = require("../../../common/viewModel/viewModelLines.js");
const testConfiguration_js_1 = require("../config/testConfiguration.js");
const testTextModel_js_1 = require("../../common/testTextModel.js");
suite('Editor ViewModel - SplitLinesCollection', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('SplitLine', () => {
        let model1 = createModel('My First LineMy Second LineAnd another one');
        let line1 = createSplitLine([13, 14, 15], [13, 13 + 14, 13 + 14 + 15], 0);
        assert_1.default.strictEqual(line1.getViewLineCount(), 3);
        assert_1.default.strictEqual(line1.getViewLineContent(model1, 1, 0), 'My First Line');
        assert_1.default.strictEqual(line1.getViewLineContent(model1, 1, 1), 'My Second Line');
        assert_1.default.strictEqual(line1.getViewLineContent(model1, 1, 2), 'And another one');
        assert_1.default.strictEqual(line1.getViewLineMaxColumn(model1, 1, 0), 14);
        assert_1.default.strictEqual(line1.getViewLineMaxColumn(model1, 1, 1), 15);
        assert_1.default.strictEqual(line1.getViewLineMaxColumn(model1, 1, 2), 16);
        for (let col = 1; col <= 14; col++) {
            assert_1.default.strictEqual(line1.getModelColumnOfViewPosition(0, col), col, 'getInputColumnOfOutputPosition(0, ' + col + ')');
        }
        for (let col = 1; col <= 15; col++) {
            assert_1.default.strictEqual(line1.getModelColumnOfViewPosition(1, col), 13 + col, 'getInputColumnOfOutputPosition(1, ' + col + ')');
        }
        for (let col = 1; col <= 16; col++) {
            assert_1.default.strictEqual(line1.getModelColumnOfViewPosition(2, col), 13 + 14 + col, 'getInputColumnOfOutputPosition(2, ' + col + ')');
        }
        for (let col = 1; col <= 13; col++) {
            assert_1.default.deepStrictEqual(line1.getViewPositionOfModelPosition(0, col), pos(0, col), 'getOutputPositionOfInputPosition(' + col + ')');
        }
        for (let col = 1 + 13; col <= 14 + 13; col++) {
            assert_1.default.deepStrictEqual(line1.getViewPositionOfModelPosition(0, col), pos(1, col - 13), 'getOutputPositionOfInputPosition(' + col + ')');
        }
        for (let col = 1 + 13 + 14; col <= 15 + 14 + 13; col++) {
            assert_1.default.deepStrictEqual(line1.getViewPositionOfModelPosition(0, col), pos(2, col - 13 - 14), 'getOutputPositionOfInputPosition(' + col + ')');
        }
        model1 = createModel('My First LineMy Second LineAnd another one');
        line1 = createSplitLine([13, 14, 15], [13, 13 + 14, 13 + 14 + 15], 4);
        assert_1.default.strictEqual(line1.getViewLineCount(), 3);
        assert_1.default.strictEqual(line1.getViewLineContent(model1, 1, 0), 'My First Line');
        assert_1.default.strictEqual(line1.getViewLineContent(model1, 1, 1), '    My Second Line');
        assert_1.default.strictEqual(line1.getViewLineContent(model1, 1, 2), '    And another one');
        assert_1.default.strictEqual(line1.getViewLineMaxColumn(model1, 1, 0), 14);
        assert_1.default.strictEqual(line1.getViewLineMaxColumn(model1, 1, 1), 19);
        assert_1.default.strictEqual(line1.getViewLineMaxColumn(model1, 1, 2), 20);
        const actualViewColumnMapping = [];
        for (let lineIndex = 0; lineIndex < line1.getViewLineCount(); lineIndex++) {
            const actualLineViewColumnMapping = [];
            for (let col = 1; col <= line1.getViewLineMaxColumn(model1, 1, lineIndex); col++) {
                actualLineViewColumnMapping.push(line1.getModelColumnOfViewPosition(lineIndex, col));
            }
            actualViewColumnMapping.push(actualLineViewColumnMapping);
        }
        assert_1.default.deepStrictEqual(actualViewColumnMapping, [
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
            [14, 14, 14, 14, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28],
            [28, 28, 28, 28, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43],
        ]);
        for (let col = 1; col <= 13; col++) {
            assert_1.default.deepStrictEqual(line1.getViewPositionOfModelPosition(0, col), pos(0, col), '6.getOutputPositionOfInputPosition(' + col + ')');
        }
        for (let col = 1 + 13; col <= 14 + 13; col++) {
            assert_1.default.deepStrictEqual(line1.getViewPositionOfModelPosition(0, col), pos(1, 4 + col - 13), '7.getOutputPositionOfInputPosition(' + col + ')');
        }
        for (let col = 1 + 13 + 14; col <= 15 + 14 + 13; col++) {
            assert_1.default.deepStrictEqual(line1.getViewPositionOfModelPosition(0, col), pos(2, 4 + col - 13 - 14), '8.getOutputPositionOfInputPosition(' + col + ')');
        }
    });
    function withSplitLinesCollection(text, callback) {
        const config = new testConfiguration_js_1.TestConfiguration({});
        const wrappingInfo = config.options.get(editorOptions_js_1.EditorOption.wrappingInfo);
        const fontInfo = config.options.get(editorOptions_js_1.EditorOption.fontInfo);
        const wordWrapBreakAfterCharacters = config.options.get(editorOptions_js_1.EditorOption.wordWrapBreakAfterCharacters);
        const wordWrapBreakBeforeCharacters = config.options.get(editorOptions_js_1.EditorOption.wordWrapBreakBeforeCharacters);
        const wrappingIndent = config.options.get(editorOptions_js_1.EditorOption.wrappingIndent);
        const wordBreak = config.options.get(editorOptions_js_1.EditorOption.wordBreak);
        const wrapOnEscapedLineFeeds = config.options.get(editorOptions_js_1.EditorOption.wrapOnEscapedLineFeeds);
        const lineBreaksComputerFactory = new monospaceLineBreaksComputer_js_1.MonospaceLineBreaksComputerFactory(wordWrapBreakBeforeCharacters, wordWrapBreakAfterCharacters);
        const model = (0, testTextModel_js_1.createTextModel)(text);
        const linesCollection = new viewModelLines_js_1.ViewModelLinesFromProjectedModel(1, model, lineBreaksComputerFactory, lineBreaksComputerFactory, fontInfo, model.getOptions().tabSize, 'simple', wrappingInfo.wrappingColumn, wrappingIndent, wordBreak, wrapOnEscapedLineFeeds);
        callback(model, linesCollection);
        linesCollection.dispose();
        model.dispose();
        config.dispose();
    }
    test('Invalid line numbers', () => {
        const text = [
            'int main() {',
            '\tprintf("Hello world!");',
            '}',
            'int main() {',
            '\tprintf("Hello world!");',
            '}',
        ].join('\n');
        withSplitLinesCollection(text, (model, linesCollection) => {
            assert_1.default.strictEqual(linesCollection.getViewLineCount(), 6);
            // getOutputIndentGuide
            assert_1.default.deepStrictEqual(linesCollection.getViewLinesIndentGuides(-1, -1), [0]);
            assert_1.default.deepStrictEqual(linesCollection.getViewLinesIndentGuides(0, 0), [0]);
            assert_1.default.deepStrictEqual(linesCollection.getViewLinesIndentGuides(1, 1), [0]);
            assert_1.default.deepStrictEqual(linesCollection.getViewLinesIndentGuides(2, 2), [1]);
            assert_1.default.deepStrictEqual(linesCollection.getViewLinesIndentGuides(3, 3), [0]);
            assert_1.default.deepStrictEqual(linesCollection.getViewLinesIndentGuides(4, 4), [0]);
            assert_1.default.deepStrictEqual(linesCollection.getViewLinesIndentGuides(5, 5), [1]);
            assert_1.default.deepStrictEqual(linesCollection.getViewLinesIndentGuides(6, 6), [0]);
            assert_1.default.deepStrictEqual(linesCollection.getViewLinesIndentGuides(7, 7), [0]);
            assert_1.default.deepStrictEqual(linesCollection.getViewLinesIndentGuides(0, 7), [0, 1, 0, 0, 1, 0]);
            // getOutputLineContent
            assert_1.default.strictEqual(linesCollection.getViewLineContent(-1), 'int main() {');
            assert_1.default.strictEqual(linesCollection.getViewLineContent(0), 'int main() {');
            assert_1.default.strictEqual(linesCollection.getViewLineContent(1), 'int main() {');
            assert_1.default.strictEqual(linesCollection.getViewLineContent(2), '\tprintf("Hello world!");');
            assert_1.default.strictEqual(linesCollection.getViewLineContent(3), '}');
            assert_1.default.strictEqual(linesCollection.getViewLineContent(4), 'int main() {');
            assert_1.default.strictEqual(linesCollection.getViewLineContent(5), '\tprintf("Hello world!");');
            assert_1.default.strictEqual(linesCollection.getViewLineContent(6), '}');
            assert_1.default.strictEqual(linesCollection.getViewLineContent(7), '}');
            // getOutputLineMinColumn
            assert_1.default.strictEqual(linesCollection.getViewLineMinColumn(-1), 1);
            assert_1.default.strictEqual(linesCollection.getViewLineMinColumn(0), 1);
            assert_1.default.strictEqual(linesCollection.getViewLineMinColumn(1), 1);
            assert_1.default.strictEqual(linesCollection.getViewLineMinColumn(2), 1);
            assert_1.default.strictEqual(linesCollection.getViewLineMinColumn(3), 1);
            assert_1.default.strictEqual(linesCollection.getViewLineMinColumn(4), 1);
            assert_1.default.strictEqual(linesCollection.getViewLineMinColumn(5), 1);
            assert_1.default.strictEqual(linesCollection.getViewLineMinColumn(6), 1);
            assert_1.default.strictEqual(linesCollection.getViewLineMinColumn(7), 1);
            // getOutputLineMaxColumn
            assert_1.default.strictEqual(linesCollection.getViewLineMaxColumn(-1), 13);
            assert_1.default.strictEqual(linesCollection.getViewLineMaxColumn(0), 13);
            assert_1.default.strictEqual(linesCollection.getViewLineMaxColumn(1), 13);
            assert_1.default.strictEqual(linesCollection.getViewLineMaxColumn(2), 25);
            assert_1.default.strictEqual(linesCollection.getViewLineMaxColumn(3), 2);
            assert_1.default.strictEqual(linesCollection.getViewLineMaxColumn(4), 13);
            assert_1.default.strictEqual(linesCollection.getViewLineMaxColumn(5), 25);
            assert_1.default.strictEqual(linesCollection.getViewLineMaxColumn(6), 2);
            assert_1.default.strictEqual(linesCollection.getViewLineMaxColumn(7), 2);
            // convertOutputPositionToInputPosition
            assert_1.default.deepStrictEqual(linesCollection.convertViewPositionToModelPosition(-1, 1), new position_js_1.Position(1, 1));
            assert_1.default.deepStrictEqual(linesCollection.convertViewPositionToModelPosition(0, 1), new position_js_1.Position(1, 1));
            assert_1.default.deepStrictEqual(linesCollection.convertViewPositionToModelPosition(1, 1), new position_js_1.Position(1, 1));
            assert_1.default.deepStrictEqual(linesCollection.convertViewPositionToModelPosition(2, 1), new position_js_1.Position(2, 1));
            assert_1.default.deepStrictEqual(linesCollection.convertViewPositionToModelPosition(3, 1), new position_js_1.Position(3, 1));
            assert_1.default.deepStrictEqual(linesCollection.convertViewPositionToModelPosition(4, 1), new position_js_1.Position(4, 1));
            assert_1.default.deepStrictEqual(linesCollection.convertViewPositionToModelPosition(5, 1), new position_js_1.Position(5, 1));
            assert_1.default.deepStrictEqual(linesCollection.convertViewPositionToModelPosition(6, 1), new position_js_1.Position(6, 1));
            assert_1.default.deepStrictEqual(linesCollection.convertViewPositionToModelPosition(7, 1), new position_js_1.Position(6, 1));
            assert_1.default.deepStrictEqual(linesCollection.convertViewPositionToModelPosition(8, 1), new position_js_1.Position(6, 1));
        });
    });
    test('issue #3662', () => {
        const text = [
            'int main() {',
            '\tprintf("Hello world!");',
            '}',
            'int main() {',
            '\tprintf("Hello world!");',
            '}',
        ].join('\n');
        withSplitLinesCollection(text, (model, linesCollection) => {
            linesCollection.setHiddenAreas([
                new range_js_1.Range(1, 1, 3, 1),
                new range_js_1.Range(5, 1, 6, 1)
            ]);
            const viewLineCount = linesCollection.getViewLineCount();
            assert_1.default.strictEqual(viewLineCount, 1, 'getOutputLineCount()');
            const modelLineCount = model.getLineCount();
            for (let lineNumber = 0; lineNumber <= modelLineCount + 1; lineNumber++) {
                const lineMinColumn = (lineNumber >= 1 && lineNumber <= modelLineCount) ? model.getLineMinColumn(lineNumber) : 1;
                const lineMaxColumn = (lineNumber >= 1 && lineNumber <= modelLineCount) ? model.getLineMaxColumn(lineNumber) : 1;
                for (let column = lineMinColumn - 1; column <= lineMaxColumn + 1; column++) {
                    const viewPosition = linesCollection.convertModelPositionToViewPosition(lineNumber, column);
                    // validate view position
                    let viewLineNumber = viewPosition.lineNumber;
                    let viewColumn = viewPosition.column;
                    if (viewLineNumber < 1) {
                        viewLineNumber = 1;
                    }
                    const lineCount = linesCollection.getViewLineCount();
                    if (viewLineNumber > lineCount) {
                        viewLineNumber = lineCount;
                    }
                    const viewMinColumn = linesCollection.getViewLineMinColumn(viewLineNumber);
                    const viewMaxColumn = linesCollection.getViewLineMaxColumn(viewLineNumber);
                    if (viewColumn < viewMinColumn) {
                        viewColumn = viewMinColumn;
                    }
                    if (viewColumn > viewMaxColumn) {
                        viewColumn = viewMaxColumn;
                    }
                    const validViewPosition = new position_js_1.Position(viewLineNumber, viewColumn);
                    assert_1.default.strictEqual(viewPosition.toString(), validViewPosition.toString(), 'model->view for ' + lineNumber + ', ' + column);
                }
            }
            for (let lineNumber = 0; lineNumber <= viewLineCount + 1; lineNumber++) {
                const lineMinColumn = linesCollection.getViewLineMinColumn(lineNumber);
                const lineMaxColumn = linesCollection.getViewLineMaxColumn(lineNumber);
                for (let column = lineMinColumn - 1; column <= lineMaxColumn + 1; column++) {
                    const modelPosition = linesCollection.convertViewPositionToModelPosition(lineNumber, column);
                    const validModelPosition = model.validatePosition(modelPosition);
                    assert_1.default.strictEqual(modelPosition.toString(), validModelPosition.toString(), 'view->model for ' + lineNumber + ', ' + column);
                }
            }
        });
    });
});
suite('SplitLinesCollection', () => {
    const _text = [
        'class Nice {',
        '	function hi() {',
        '		console.log("Hello world");',
        '	}',
        '	function hello() {',
        '		console.log("Hello world, this is a somewhat longer line");',
        '	}',
        '}',
    ];
    const _tokens = [
        [
            { startIndex: 0, value: 1 },
            { startIndex: 5, value: 2 },
            { startIndex: 6, value: 3 },
            { startIndex: 10, value: 4 },
        ],
        [
            { startIndex: 0, value: 5 },
            { startIndex: 1, value: 6 },
            { startIndex: 9, value: 7 },
            { startIndex: 10, value: 8 },
            { startIndex: 12, value: 9 },
        ],
        [
            { startIndex: 0, value: 10 },
            { startIndex: 2, value: 11 },
            { startIndex: 9, value: 12 },
            { startIndex: 10, value: 13 },
            { startIndex: 13, value: 14 },
            { startIndex: 14, value: 15 },
            { startIndex: 27, value: 16 },
        ],
        [
            { startIndex: 0, value: 17 },
        ],
        [
            { startIndex: 0, value: 18 },
            { startIndex: 1, value: 19 },
            { startIndex: 9, value: 20 },
            { startIndex: 10, value: 21 },
            { startIndex: 15, value: 22 },
        ],
        [
            { startIndex: 0, value: 23 },
            { startIndex: 2, value: 24 },
            { startIndex: 9, value: 25 },
            { startIndex: 10, value: 26 },
            { startIndex: 13, value: 27 },
            { startIndex: 14, value: 28 },
            { startIndex: 59, value: 29 },
        ],
        [
            { startIndex: 0, value: 30 },
        ],
        [
            { startIndex: 0, value: 31 },
        ]
    ];
    let model;
    let languageRegistration;
    setup(() => {
        let _lineIndex = 0;
        const tokenizationSupport = {
            getInitialState: () => nullTokenize_js_1.NullState,
            tokenize: undefined,
            tokenizeEncoded: (line, hasEOL, state) => {
                const tokens = _tokens[_lineIndex++];
                const result = new Uint32Array(2 * tokens.length);
                for (let i = 0; i < tokens.length; i++) {
                    result[2 * i] = tokens[i].startIndex;
                    result[2 * i + 1] = (tokens[i].value << encodedTokenAttributes_js_1.MetadataConsts.FOREGROUND_OFFSET);
                }
                return new languages.EncodedTokenizationResult(result, [], state);
            }
        };
        const LANGUAGE_ID = 'modelModeTest1';
        languageRegistration = languages.TokenizationRegistry.register(LANGUAGE_ID, tokenizationSupport);
        model = (0, testTextModel_js_1.createTextModel)(_text.join('\n'), LANGUAGE_ID);
        // force tokenization
        model.tokenization.forceTokenization(model.getLineCount());
    });
    teardown(() => {
        model.dispose();
        languageRegistration.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    function assertViewLineTokens(_actual, expected) {
        const actual = [];
        for (let i = 0, len = _actual.getCount(); i < len; i++) {
            actual[i] = {
                endIndex: _actual.getEndOffset(i),
                value: _actual.getForeground(i)
            };
        }
        assert_1.default.deepStrictEqual(actual, expected);
    }
    function assertMinimapLineRenderingData(actual, expected) {
        if (actual === null && expected === null) {
            assert_1.default.ok(true);
            return;
        }
        if (expected === null) {
            assert_1.default.ok(false);
        }
        assert_1.default.strictEqual(actual.content, expected.content);
        assert_1.default.strictEqual(actual.minColumn, expected.minColumn);
        assert_1.default.strictEqual(actual.maxColumn, expected.maxColumn);
        assertViewLineTokens(actual.tokens, expected.tokens);
    }
    function assertMinimapLinesRenderingData(actual, expected) {
        assert_1.default.strictEqual(actual.length, expected.length);
        for (let i = 0; i < expected.length; i++) {
            assertMinimapLineRenderingData(actual[i], expected[i]);
        }
    }
    function assertAllMinimapLinesRenderingData(splitLinesCollection, all) {
        const lineCount = all.length;
        for (let line = 1; line <= lineCount; line++) {
            assert_1.default.strictEqual(splitLinesCollection.getViewLineData(line).content, splitLinesCollection.getViewLineContent(line));
        }
        for (let start = 1; start <= lineCount; start++) {
            for (let end = start; end <= lineCount; end++) {
                const count = end - start + 1;
                for (let desired = Math.pow(2, count) - 1; desired >= 0; desired--) {
                    const needed = [];
                    const expected = [];
                    for (let i = 0; i < count; i++) {
                        needed[i] = (desired & (1 << i)) ? true : false;
                        expected[i] = (needed[i] ? all[start - 1 + i] : null);
                    }
                    const actual = splitLinesCollection.getViewLinesData(start, end, needed);
                    assertMinimapLinesRenderingData(actual, expected);
                    // Comment out next line to test all possible combinations
                    break;
                }
            }
        }
    }
    test('getViewLinesData - no wrapping', () => {
        withSplitLinesCollection(model, 'off', 0, false, (splitLinesCollection) => {
            assert_1.default.strictEqual(splitLinesCollection.getViewLineCount(), 8);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(1, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(2, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(3, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(4, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(5, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(6, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(7, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(8, 1), true);
            const _expected = [
                {
                    content: 'class Nice {',
                    minColumn: 1,
                    maxColumn: 13,
                    tokens: [
                        { endIndex: 5, value: 1 },
                        { endIndex: 6, value: 2 },
                        { endIndex: 10, value: 3 },
                        { endIndex: 12, value: 4 },
                    ]
                },
                {
                    content: '	function hi() {',
                    minColumn: 1,
                    maxColumn: 17,
                    tokens: [
                        { endIndex: 1, value: 5 },
                        { endIndex: 9, value: 6 },
                        { endIndex: 10, value: 7 },
                        { endIndex: 12, value: 8 },
                        { endIndex: 16, value: 9 },
                    ]
                },
                {
                    content: '		console.log("Hello world");',
                    minColumn: 1,
                    maxColumn: 30,
                    tokens: [
                        { endIndex: 2, value: 10 },
                        { endIndex: 9, value: 11 },
                        { endIndex: 10, value: 12 },
                        { endIndex: 13, value: 13 },
                        { endIndex: 14, value: 14 },
                        { endIndex: 27, value: 15 },
                        { endIndex: 29, value: 16 },
                    ]
                },
                {
                    content: '	}',
                    minColumn: 1,
                    maxColumn: 3,
                    tokens: [
                        { endIndex: 2, value: 17 },
                    ]
                },
                {
                    content: '	function hello() {',
                    minColumn: 1,
                    maxColumn: 20,
                    tokens: [
                        { endIndex: 1, value: 18 },
                        { endIndex: 9, value: 19 },
                        { endIndex: 10, value: 20 },
                        { endIndex: 15, value: 21 },
                        { endIndex: 19, value: 22 },
                    ]
                },
                {
                    content: '		console.log("Hello world, this is a somewhat longer line");',
                    minColumn: 1,
                    maxColumn: 62,
                    tokens: [
                        { endIndex: 2, value: 23 },
                        { endIndex: 9, value: 24 },
                        { endIndex: 10, value: 25 },
                        { endIndex: 13, value: 26 },
                        { endIndex: 14, value: 27 },
                        { endIndex: 59, value: 28 },
                        { endIndex: 61, value: 29 },
                    ]
                },
                {
                    minColumn: 1,
                    maxColumn: 3,
                    content: '	}',
                    tokens: [
                        { endIndex: 2, value: 30 },
                    ]
                },
                {
                    minColumn: 1,
                    maxColumn: 2,
                    content: '}',
                    tokens: [
                        { endIndex: 1, value: 31 },
                    ]
                }
            ];
            assertAllMinimapLinesRenderingData(splitLinesCollection, [
                _expected[0],
                _expected[1],
                _expected[2],
                _expected[3],
                _expected[4],
                _expected[5],
                _expected[6],
                _expected[7],
            ]);
            splitLinesCollection.setHiddenAreas([new range_js_1.Range(2, 1, 4, 1)]);
            assert_1.default.strictEqual(splitLinesCollection.getViewLineCount(), 5);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(1, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(2, 1), false);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(3, 1), false);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(4, 1), false);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(5, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(6, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(7, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(8, 1), true);
            assertAllMinimapLinesRenderingData(splitLinesCollection, [
                _expected[0],
                _expected[4],
                _expected[5],
                _expected[6],
                _expected[7],
            ]);
        });
    });
    test('getViewLinesData - with wrapping', () => {
        withSplitLinesCollection(model, 'wordWrapColumn', 30, false, (splitLinesCollection) => {
            assert_1.default.strictEqual(splitLinesCollection.getViewLineCount(), 12);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(1, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(2, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(3, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(4, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(5, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(6, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(7, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(8, 1), true);
            const _expected = [
                {
                    content: 'class Nice {',
                    minColumn: 1,
                    maxColumn: 13,
                    tokens: [
                        { endIndex: 5, value: 1 },
                        { endIndex: 6, value: 2 },
                        { endIndex: 10, value: 3 },
                        { endIndex: 12, value: 4 },
                    ]
                },
                {
                    content: '	function hi() {',
                    minColumn: 1,
                    maxColumn: 17,
                    tokens: [
                        { endIndex: 1, value: 5 },
                        { endIndex: 9, value: 6 },
                        { endIndex: 10, value: 7 },
                        { endIndex: 12, value: 8 },
                        { endIndex: 16, value: 9 },
                    ]
                },
                {
                    content: '		console.log("Hello ',
                    minColumn: 1,
                    maxColumn: 22,
                    tokens: [
                        { endIndex: 2, value: 10 },
                        { endIndex: 9, value: 11 },
                        { endIndex: 10, value: 12 },
                        { endIndex: 13, value: 13 },
                        { endIndex: 14, value: 14 },
                        { endIndex: 21, value: 15 },
                    ]
                },
                {
                    content: '            world");',
                    minColumn: 13,
                    maxColumn: 21,
                    tokens: [
                        { endIndex: 18, value: 15 },
                        { endIndex: 20, value: 16 },
                    ]
                },
                {
                    content: '	}',
                    minColumn: 1,
                    maxColumn: 3,
                    tokens: [
                        { endIndex: 2, value: 17 },
                    ]
                },
                {
                    content: '	function hello() {',
                    minColumn: 1,
                    maxColumn: 20,
                    tokens: [
                        { endIndex: 1, value: 18 },
                        { endIndex: 9, value: 19 },
                        { endIndex: 10, value: 20 },
                        { endIndex: 15, value: 21 },
                        { endIndex: 19, value: 22 },
                    ]
                },
                {
                    content: '		console.log("Hello ',
                    minColumn: 1,
                    maxColumn: 22,
                    tokens: [
                        { endIndex: 2, value: 23 },
                        { endIndex: 9, value: 24 },
                        { endIndex: 10, value: 25 },
                        { endIndex: 13, value: 26 },
                        { endIndex: 14, value: 27 },
                        { endIndex: 21, value: 28 },
                    ]
                },
                {
                    content: '            world, this is a ',
                    minColumn: 13,
                    maxColumn: 30,
                    tokens: [
                        { endIndex: 29, value: 28 },
                    ]
                },
                {
                    content: '            somewhat longer ',
                    minColumn: 13,
                    maxColumn: 29,
                    tokens: [
                        { endIndex: 28, value: 28 },
                    ]
                },
                {
                    content: '            line");',
                    minColumn: 13,
                    maxColumn: 20,
                    tokens: [
                        { endIndex: 17, value: 28 },
                        { endIndex: 19, value: 29 },
                    ]
                },
                {
                    content: '	}',
                    minColumn: 1,
                    maxColumn: 3,
                    tokens: [
                        { endIndex: 2, value: 30 },
                    ]
                },
                {
                    content: '}',
                    minColumn: 1,
                    maxColumn: 2,
                    tokens: [
                        { endIndex: 1, value: 31 },
                    ]
                }
            ];
            assertAllMinimapLinesRenderingData(splitLinesCollection, [
                _expected[0],
                _expected[1],
                _expected[2],
                _expected[3],
                _expected[4],
                _expected[5],
                _expected[6],
                _expected[7],
                _expected[8],
                _expected[9],
                _expected[10],
                _expected[11],
            ]);
            splitLinesCollection.setHiddenAreas([new range_js_1.Range(2, 1, 4, 1)]);
            assert_1.default.strictEqual(splitLinesCollection.getViewLineCount(), 8);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(1, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(2, 1), false);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(3, 1), false);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(4, 1), false);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(5, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(6, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(7, 1), true);
            assert_1.default.strictEqual(splitLinesCollection.modelPositionIsVisible(8, 1), true);
            assertAllMinimapLinesRenderingData(splitLinesCollection, [
                _expected[0],
                _expected[5],
                _expected[6],
                _expected[7],
                _expected[8],
                _expected[9],
                _expected[10],
                _expected[11],
            ]);
        });
    });
    test('getViewLinesData - with wrapping and injected text', () => {
        model.deltaDecorations([], [{
                range: new range_js_1.Range(1, 9, 1, 9),
                options: {
                    description: 'example',
                    after: {
                        content: 'very very long injected text that causes a line break',
                        inlineClassName: 'myClassName'
                    },
                    showIfCollapsed: true,
                }
            }]);
        withSplitLinesCollection(model, 'wordWrapColumn', 30, false, (splitLinesCollection) => {
            assert_1.default.strictEqual(splitLinesCollection.getViewLineCount(), 14);
            assert_1.default.strictEqual(splitLinesCollection.getViewLineMaxColumn(1), 24);
            const _expected = [
                {
                    content: 'class Nivery very long ',
                    minColumn: 1,
                    maxColumn: 24,
                    tokens: [
                        { endIndex: 5, value: 1 },
                        { endIndex: 6, value: 2 },
                        { endIndex: 8, value: 3 },
                        { endIndex: 23, value: 1 },
                    ]
                },
                {
                    content: '    injected text that causes ',
                    minColumn: 5,
                    maxColumn: 31,
                    tokens: [{ endIndex: 30, value: 1 }]
                },
                {
                    content: '    a line breakce {',
                    minColumn: 5,
                    maxColumn: 21,
                    tokens: [
                        { endIndex: 16, value: 1 },
                        { endIndex: 18, value: 3 },
                        { endIndex: 20, value: 4 }
                    ]
                },
                {
                    content: '	function hi() {',
                    minColumn: 1,
                    maxColumn: 17,
                    tokens: [
                        { endIndex: 1, value: 5 },
                        { endIndex: 9, value: 6 },
                        { endIndex: 10, value: 7 },
                        { endIndex: 12, value: 8 },
                        { endIndex: 16, value: 9 },
                    ]
                },
                {
                    content: '		console.log("Hello ',
                    minColumn: 1,
                    maxColumn: 22,
                    tokens: [
                        { endIndex: 2, value: 10 },
                        { endIndex: 9, value: 11 },
                        { endIndex: 10, value: 12 },
                        { endIndex: 13, value: 13 },
                        { endIndex: 14, value: 14 },
                        { endIndex: 21, value: 15 },
                    ]
                },
                {
                    content: '            world");',
                    minColumn: 13,
                    maxColumn: 21,
                    tokens: [
                        { endIndex: 18, value: 15 },
                        { endIndex: 20, value: 16 },
                    ]
                },
                {
                    content: '	}',
                    minColumn: 1,
                    maxColumn: 3,
                    tokens: [
                        { endIndex: 2, value: 17 },
                    ]
                },
                {
                    content: '	function hello() {',
                    minColumn: 1,
                    maxColumn: 20,
                    tokens: [
                        { endIndex: 1, value: 18 },
                        { endIndex: 9, value: 19 },
                        { endIndex: 10, value: 20 },
                        { endIndex: 15, value: 21 },
                        { endIndex: 19, value: 22 },
                    ]
                },
                {
                    content: '		console.log("Hello ',
                    minColumn: 1,
                    maxColumn: 22,
                    tokens: [
                        { endIndex: 2, value: 23 },
                        { endIndex: 9, value: 24 },
                        { endIndex: 10, value: 25 },
                        { endIndex: 13, value: 26 },
                        { endIndex: 14, value: 27 },
                        { endIndex: 21, value: 28 },
                    ]
                },
                {
                    content: '            world, this is a ',
                    minColumn: 13,
                    maxColumn: 30,
                    tokens: [
                        { endIndex: 29, value: 28 },
                    ]
                },
                {
                    content: '            somewhat longer ',
                    minColumn: 13,
                    maxColumn: 29,
                    tokens: [
                        { endIndex: 28, value: 28 },
                    ]
                },
                {
                    content: '            line");',
                    minColumn: 13,
                    maxColumn: 20,
                    tokens: [
                        { endIndex: 17, value: 28 },
                        { endIndex: 19, value: 29 },
                    ]
                },
                {
                    content: '	}',
                    minColumn: 1,
                    maxColumn: 3,
                    tokens: [
                        { endIndex: 2, value: 30 },
                    ]
                },
                {
                    content: '}',
                    minColumn: 1,
                    maxColumn: 2,
                    tokens: [
                        { endIndex: 1, value: 31 },
                    ]
                }
            ];
            assertAllMinimapLinesRenderingData(splitLinesCollection, [
                _expected[0],
                _expected[1],
                _expected[2],
                _expected[3],
                _expected[4],
                _expected[5],
                _expected[6],
                _expected[7],
                _expected[8],
                _expected[9],
                _expected[10],
                _expected[11],
            ]);
            const data = splitLinesCollection.getViewLinesData(1, 14, new Array(14).fill(true));
            assert_1.default.deepStrictEqual(data.map((d) => ({
                inlineDecorations: d.inlineDecorations?.map((d) => ({
                    startOffset: d.startOffset,
                    endOffset: d.endOffset,
                })),
            })), [
                { inlineDecorations: [{ startOffset: 8, endOffset: 23 }] },
                { inlineDecorations: [{ startOffset: 4, endOffset: 30 }] },
                { inlineDecorations: [{ startOffset: 4, endOffset: 16 }] },
                { inlineDecorations: undefined },
                { inlineDecorations: undefined },
                { inlineDecorations: undefined },
                { inlineDecorations: undefined },
                { inlineDecorations: undefined },
                { inlineDecorations: undefined },
                { inlineDecorations: undefined },
                { inlineDecorations: undefined },
                { inlineDecorations: undefined },
                { inlineDecorations: undefined },
                { inlineDecorations: undefined },
            ]);
        });
    });
    function withSplitLinesCollection(model, wordWrap, wordWrapColumn, wrapOnEscapedLineFeeds, callback) {
        const configuration = new testConfiguration_js_1.TestConfiguration({
            wordWrap: wordWrap,
            wordWrapColumn: wordWrapColumn,
            wrappingIndent: 'indent'
        });
        const wrappingInfo = configuration.options.get(editorOptions_js_1.EditorOption.wrappingInfo);
        const fontInfo = configuration.options.get(editorOptions_js_1.EditorOption.fontInfo);
        const wordWrapBreakAfterCharacters = configuration.options.get(editorOptions_js_1.EditorOption.wordWrapBreakAfterCharacters);
        const wordWrapBreakBeforeCharacters = configuration.options.get(editorOptions_js_1.EditorOption.wordWrapBreakBeforeCharacters);
        const wrappingIndent = configuration.options.get(editorOptions_js_1.EditorOption.wrappingIndent);
        const wordBreak = configuration.options.get(editorOptions_js_1.EditorOption.wordBreak);
        const lineBreaksComputerFactory = new monospaceLineBreaksComputer_js_1.MonospaceLineBreaksComputerFactory(wordWrapBreakBeforeCharacters, wordWrapBreakAfterCharacters);
        const linesCollection = new viewModelLines_js_1.ViewModelLinesFromProjectedModel(1, model, lineBreaksComputerFactory, lineBreaksComputerFactory, fontInfo, model.getOptions().tabSize, 'simple', wrappingInfo.wrappingColumn, wrappingIndent, wordBreak, wrapOnEscapedLineFeeds);
        callback(linesCollection);
        configuration.dispose();
    }
});
function pos(lineNumber, column) {
    return new position_js_1.Position(lineNumber, column);
}
function createSplitLine(splitLengths, breakingOffsetsVisibleColumn, wrappedTextIndentWidth, isVisible = true) {
    return (0, modelLineProjection_js_1.createModelLineProjection)(createLineBreakData(splitLengths, breakingOffsetsVisibleColumn, wrappedTextIndentWidth), isVisible);
}
function createLineBreakData(breakingLengths, breakingOffsetsVisibleColumn, wrappedTextIndentWidth) {
    const sums = [];
    for (let i = 0; i < breakingLengths.length; i++) {
        sums[i] = (i > 0 ? sums[i - 1] : 0) + breakingLengths[i];
    }
    return new modelLineProjectionData_js_1.ModelLineProjectionData(null, null, sums, breakingOffsetsVisibleColumn, wrappedTextIndentWidth);
}
function createModel(text) {
    return {
        tokenization: {
            getLineTokens: (lineNumber) => {
                return null;
            },
        },
        getLineContent: (lineNumber) => {
            return text;
        },
        getLineLength: (lineNumber) => {
            return text.length;
        },
        getLineMinColumn: (lineNumber) => {
            return 1;
        },
        getLineMaxColumn: (lineNumber) => {
            return text.length + 1;
        },
        getValueInRange: (range, eol) => {
            return text.substring(range.startColumn - 1, range.endColumn - 1);
        }
    };
}
