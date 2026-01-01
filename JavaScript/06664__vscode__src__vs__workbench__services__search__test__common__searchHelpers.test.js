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
const range_js_1 = require("../../../../../editor/common/core/range.js");
const model_js_1 = require("../../../../../editor/common/model.js");
const search_js_1 = require("../../common/search.js");
const searchHelpers_js_1 = require("../../common/searchHelpers.js");
suite('SearchHelpers', () => {
    suite('editorMatchesToTextSearchResults', () => {
        (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
        const mockTextModel = {
            getLineContent(lineNumber) {
                return '' + lineNumber;
            }
        };
        function assertRangesEqual(actual, expected) {
            if (!Array.isArray(actual)) {
                // All of these tests are for arrays...
                throw new Error('Expected array of ranges');
            }
            assert_1.default.strictEqual(actual.length, expected.length);
            // These are sometimes Range, sometimes SearchRange
            actual.forEach((r, i) => {
                const expectedRange = expected[i];
                assert_1.default.deepStrictEqual({ startLineNumber: r.startLineNumber, startColumn: r.startColumn, endLineNumber: r.endLineNumber, endColumn: r.endColumn }, { startLineNumber: expectedRange.startLineNumber, startColumn: expectedRange.startColumn, endLineNumber: expectedRange.endLineNumber, endColumn: expectedRange.endColumn });
            });
        }
        test('simple', () => {
            const results = (0, searchHelpers_js_1.editorMatchesToTextSearchResults)([new model_js_1.FindMatch(new range_js_1.Range(6, 1, 6, 2), null)], mockTextModel);
            assert_1.default.strictEqual(results.length, 1);
            assert_1.default.strictEqual(results[0].previewText, '6\n');
            assertRangesEqual(results[0].rangeLocations.map(e => e.preview), [new range_js_1.Range(0, 0, 0, 1)]);
            assertRangesEqual(results[0].rangeLocations.map(e => e.source), [new range_js_1.Range(5, 0, 5, 1)]);
        });
        test('multiple', () => {
            const results = (0, searchHelpers_js_1.editorMatchesToTextSearchResults)([
                new model_js_1.FindMatch(new range_js_1.Range(6, 1, 6, 2), null),
                new model_js_1.FindMatch(new range_js_1.Range(6, 4, 8, 2), null),
                new model_js_1.FindMatch(new range_js_1.Range(9, 1, 10, 3), null),
            ], mockTextModel);
            assert_1.default.strictEqual(results.length, 2);
            assertRangesEqual(results[0].rangeLocations.map(e => e.preview), [
                new range_js_1.Range(0, 0, 0, 1),
                new range_js_1.Range(0, 3, 2, 1),
            ]);
            assertRangesEqual(results[0].rangeLocations.map(e => e.source), [
                new range_js_1.Range(5, 0, 5, 1),
                new range_js_1.Range(5, 3, 7, 1),
            ]);
            assert_1.default.strictEqual(results[0].previewText, '6\n7\n8\n');
            assertRangesEqual(results[1].rangeLocations.map(e => e.preview), [
                new range_js_1.Range(0, 0, 1, 2),
            ]);
            assertRangesEqual(results[1].rangeLocations.map(e => e.source), [
                new range_js_1.Range(8, 0, 9, 2),
            ]);
            assert_1.default.strictEqual(results[1].previewText, '9\n10\n');
        });
    });
    suite('addContextToEditorMatches', () => {
        (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
        const MOCK_LINE_COUNT = 100;
        const mockTextModel = {
            getLineContent(lineNumber) {
                if (lineNumber < 1 || lineNumber > MOCK_LINE_COUNT) {
                    throw new Error(`invalid line count: ${lineNumber}`);
                }
                return '' + lineNumber;
            },
            getLineCount() {
                return MOCK_LINE_COUNT;
            }
        };
        function getQuery(surroundingContext) {
            return {
                folderQueries: [],
                type: search_js_1.QueryType.Text,
                contentPattern: { pattern: 'test' },
                surroundingContext,
            };
        }
        test('no context', () => {
            const matches = [{
                    previewText: 'foo',
                    rangeLocations: [
                        {
                            preview: new range_js_1.Range(0, 0, 0, 10),
                            source: new range_js_1.Range(0, 0, 0, 10)
                        }
                    ]
                }];
            assert_1.default.deepStrictEqual((0, searchHelpers_js_1.getTextSearchMatchWithModelContext)(matches, mockTextModel, getQuery()), matches);
        });
        test('simple', () => {
            const matches = [{
                    previewText: 'foo',
                    rangeLocations: [
                        {
                            preview: new range_js_1.Range(0, 0, 0, 10),
                            source: new range_js_1.Range(1, 0, 1, 10)
                        }
                    ]
                }
            ];
            assert_1.default.deepStrictEqual((0, searchHelpers_js_1.getTextSearchMatchWithModelContext)(matches, mockTextModel, getQuery(1)), [
                {
                    text: '1',
                    lineNumber: 1
                },
                ...matches,
                {
                    text: '3',
                    lineNumber: 3
                },
            ]);
        });
        test('multiple matches next to each other', () => {
            const matches = [
                {
                    previewText: 'foo',
                    rangeLocations: [
                        {
                            preview: new range_js_1.Range(0, 0, 0, 10),
                            source: new range_js_1.Range(1, 0, 1, 10)
                        }
                    ]
                },
                {
                    previewText: 'bar',
                    rangeLocations: [
                        {
                            preview: new range_js_1.Range(0, 0, 0, 10),
                            source: new range_js_1.Range(2, 0, 2, 10)
                        }
                    ]
                }
            ];
            assert_1.default.deepStrictEqual((0, searchHelpers_js_1.getTextSearchMatchWithModelContext)(matches, mockTextModel, getQuery(1)), [
                {
                    text: '1',
                    lineNumber: 1
                },
                ...matches,
                {
                    text: '4',
                    lineNumber: 4
                },
            ]);
        });
        test('boundaries', () => {
            const matches = [
                {
                    previewText: 'foo',
                    rangeLocations: [
                        {
                            preview: new range_js_1.Range(0, 0, 0, 10),
                            source: new range_js_1.Range(0, 0, 0, 10)
                        }
                    ]
                },
                {
                    previewText: 'bar',
                    rangeLocations: [
                        {
                            preview: new range_js_1.Range(0, 0, 0, 10),
                            source: new range_js_1.Range(MOCK_LINE_COUNT - 1, 0, MOCK_LINE_COUNT - 1, 10)
                        }
                    ]
                }
            ];
            assert_1.default.deepStrictEqual((0, searchHelpers_js_1.getTextSearchMatchWithModelContext)(matches, mockTextModel, getQuery(1)), [
                matches[0],
                {
                    text: '2',
                    lineNumber: 2
                },
                {
                    text: '' + (MOCK_LINE_COUNT - 1),
                    lineNumber: MOCK_LINE_COUNT - 1
                },
                matches[1]
            ]);
        });
    });
});
