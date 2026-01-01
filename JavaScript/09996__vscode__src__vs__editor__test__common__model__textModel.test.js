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
const strings_js_1 = require("../../../../base/common/strings.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const position_js_1 = require("../../../common/core/position.js");
const range_js_1 = require("../../../common/core/range.js");
const modesRegistry_js_1 = require("../../../common/languages/modesRegistry.js");
const model_js_1 = require("../../../common/model.js");
const textModel_js_1 = require("../../../common/model/textModel.js");
const testTextModel_js_1 = require("../testTextModel.js");
function testGuessIndentation(defaultInsertSpaces, defaultTabSize, expectedInsertSpaces, expectedTabSize, text, msg) {
    const m = (0, testTextModel_js_1.createTextModel)(text.join('\n'), undefined, {
        tabSize: defaultTabSize,
        insertSpaces: defaultInsertSpaces,
        detectIndentation: true
    });
    const r = m.getOptions();
    m.dispose();
    assert_1.default.strictEqual(r.insertSpaces, expectedInsertSpaces, msg);
    assert_1.default.strictEqual(r.tabSize, expectedTabSize, msg);
}
function assertGuess(expectedInsertSpaces, expectedTabSize, text, msg) {
    if (typeof expectedInsertSpaces === 'undefined') {
        // cannot guess insertSpaces
        if (typeof expectedTabSize === 'undefined') {
            // cannot guess tabSize
            testGuessIndentation(true, 13370, true, 13370, text, msg);
            testGuessIndentation(false, 13371, false, 13371, text, msg);
        }
        else if (typeof expectedTabSize === 'number') {
            // can guess tabSize
            testGuessIndentation(true, 13370, true, expectedTabSize, text, msg);
            testGuessIndentation(false, 13371, false, expectedTabSize, text, msg);
        }
        else {
            // can only guess tabSize when insertSpaces is true
            testGuessIndentation(true, 13370, true, expectedTabSize[0], text, msg);
            testGuessIndentation(false, 13371, false, 13371, text, msg);
        }
    }
    else {
        // can guess insertSpaces
        if (typeof expectedTabSize === 'undefined') {
            // cannot guess tabSize
            testGuessIndentation(true, 13370, expectedInsertSpaces, 13370, text, msg);
            testGuessIndentation(false, 13371, expectedInsertSpaces, 13371, text, msg);
        }
        else if (typeof expectedTabSize === 'number') {
            // can guess tabSize
            testGuessIndentation(true, 13370, expectedInsertSpaces, expectedTabSize, text, msg);
            testGuessIndentation(false, 13371, expectedInsertSpaces, expectedTabSize, text, msg);
        }
        else {
            // can only guess tabSize when insertSpaces is true
            if (expectedInsertSpaces === true) {
                testGuessIndentation(true, 13370, expectedInsertSpaces, expectedTabSize[0], text, msg);
                testGuessIndentation(false, 13371, expectedInsertSpaces, expectedTabSize[0], text, msg);
            }
            else {
                testGuessIndentation(true, 13370, expectedInsertSpaces, 13370, text, msg);
                testGuessIndentation(false, 13371, expectedInsertSpaces, 13371, text, msg);
            }
        }
    }
}
suite('TextModelData.fromString', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    function testTextModelDataFromString(text, expected) {
        const { textBuffer, disposable } = (0, textModel_js_1.createTextBuffer)(text, textModel_js_1.TextModel.DEFAULT_CREATION_OPTIONS.defaultEOL);
        const actual = {
            EOL: textBuffer.getEOL(),
            lines: textBuffer.getLinesContent(),
            containsRTL: textBuffer.mightContainRTL(),
            isBasicASCII: !textBuffer.mightContainNonBasicASCII()
        };
        assert_1.default.deepStrictEqual(actual, expected);
        disposable.dispose();
    }
    test('one line text', () => {
        testTextModelDataFromString('Hello world!', {
            EOL: '\n',
            lines: [
                'Hello world!'
            ],
            containsRTL: false,
            isBasicASCII: true
        });
    });
    test('multiline text', () => {
        testTextModelDataFromString('Hello,\r\ndear friend\nHow\rare\r\nyou?', {
            EOL: '\r\n',
            lines: [
                'Hello,',
                'dear friend',
                'How',
                'are',
                'you?'
            ],
            containsRTL: false,
            isBasicASCII: true
        });
    });
    test('Non Basic ASCII 1', () => {
        testTextModelDataFromString('Hello,\nZürich', {
            EOL: '\n',
            lines: [
                'Hello,',
                'Zürich'
            ],
            containsRTL: false,
            isBasicASCII: false
        });
    });
    test('containsRTL 1', () => {
        testTextModelDataFromString('Hello,\nזוהי עובדה מבוססת שדעתו', {
            EOL: '\n',
            lines: [
                'Hello,',
                'זוהי עובדה מבוססת שדעתו'
            ],
            containsRTL: true,
            isBasicASCII: false
        });
    });
    test('containsRTL 2', () => {
        testTextModelDataFromString('Hello,\nهناك حقيقة مثبتة منذ زمن طويل', {
            EOL: '\n',
            lines: [
                'Hello,',
                'هناك حقيقة مثبتة منذ زمن طويل'
            ],
            containsRTL: true,
            isBasicASCII: false
        });
    });
});
suite('Editor Model - TextModel', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('TextModel does not use events internally', () => {
        // Make sure that all model parts receive text model events explicitly
        // to avoid that by any chance an outside listener receives events before
        // the parts and thus are able to access the text model in an inconsistent state.
        //
        // We simply check that there are no listeners attached to text model
        // after instantiation
        const disposables = new lifecycle_js_1.DisposableStore();
        const instantiationService = (0, testTextModel_js_1.createModelServices)(disposables);
        const textModel = disposables.add(instantiationService.createInstance(textModel_js_1.TextModel, '', modesRegistry_js_1.PLAINTEXT_LANGUAGE_ID, textModel_js_1.TextModel.DEFAULT_CREATION_OPTIONS, null));
        assert_1.default.strictEqual(textModel._hasListeners(), false);
        disposables.dispose();
    });
    test('getValueLengthInRange', () => {
        let m = (0, testTextModel_js_1.createTextModel)('My First Line\r\nMy Second Line\r\nMy Third Line');
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1, 1)), ''.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1, 2)), 'M'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 1, 3)), 'y'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1, 14)), 'My First Line'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 2, 1)), 'My First Line\r\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 2, 1)), 'y First Line\r\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 2, 2)), 'y First Line\r\nM'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 2, 1000)), 'y First Line\r\nMy Second Line'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 3, 1)), 'y First Line\r\nMy Second Line\r\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 3, 1000)), 'y First Line\r\nMy Second Line\r\nMy Third Line'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1000, 1000)), 'My First Line\r\nMy Second Line\r\nMy Third Line'.length);
        m.dispose();
        m = (0, testTextModel_js_1.createTextModel)('My First Line\nMy Second Line\nMy Third Line');
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1, 1)), ''.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1, 2)), 'M'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 1, 3)), 'y'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1, 14)), 'My First Line'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 2, 1)), 'My First Line\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 2, 1)), 'y First Line\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 2, 2)), 'y First Line\nM'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 2, 1000)), 'y First Line\nMy Second Line'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 3, 1)), 'y First Line\nMy Second Line\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 2, 3, 1000)), 'y First Line\nMy Second Line\nMy Third Line'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1000, 1000)), 'My First Line\nMy Second Line\nMy Third Line'.length);
        m.dispose();
    });
    test('getValueLengthInRange different EOL', () => {
        let m = (0, testTextModel_js_1.createTextModel)('My First Line\r\nMy Second Line\r\nMy Third Line');
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 2, 1), model_js_1.EndOfLinePreference.TextDefined), 'My First Line\r\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 2, 1), model_js_1.EndOfLinePreference.CRLF), 'My First Line\r\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 2, 1), model_js_1.EndOfLinePreference.LF), 'My First Line\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1000, 1000), model_js_1.EndOfLinePreference.TextDefined), 'My First Line\r\nMy Second Line\r\nMy Third Line'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1000, 1000), model_js_1.EndOfLinePreference.CRLF), 'My First Line\r\nMy Second Line\r\nMy Third Line'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1000, 1000), model_js_1.EndOfLinePreference.LF), 'My First Line\nMy Second Line\nMy Third Line'.length);
        m.dispose();
        m = (0, testTextModel_js_1.createTextModel)('My First Line\nMy Second Line\nMy Third Line');
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 2, 1), model_js_1.EndOfLinePreference.TextDefined), 'My First Line\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 2, 1), model_js_1.EndOfLinePreference.LF), 'My First Line\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 2, 1), model_js_1.EndOfLinePreference.CRLF), 'My First Line\r\n'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1000, 1000), model_js_1.EndOfLinePreference.TextDefined), 'My First Line\nMy Second Line\nMy Third Line'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1000, 1000), model_js_1.EndOfLinePreference.LF), 'My First Line\nMy Second Line\nMy Third Line'.length);
        assert_1.default.strictEqual(m.getValueLengthInRange(new range_js_1.Range(1, 1, 1000, 1000), model_js_1.EndOfLinePreference.CRLF), 'My First Line\r\nMy Second Line\r\nMy Third Line'.length);
        m.dispose();
    });
    test('guess indentation 1', () => {
        assertGuess(undefined, undefined, [
            'x',
            'x',
            'x',
            'x',
            'x',
            'x',
            'x'
        ], 'no clues');
        assertGuess(false, undefined, [
            '\tx',
            'x',
            'x',
            'x',
            'x',
            'x',
            'x'
        ], 'no spaces, 1xTAB');
        assertGuess(true, 2, [
            '  x',
            'x',
            'x',
            'x',
            'x',
            'x',
            'x'
        ], '1x2');
        assertGuess(false, undefined, [
            '\tx',
            '\tx',
            '\tx',
            '\tx',
            '\tx',
            '\tx',
            '\tx'
        ], '7xTAB');
        assertGuess(undefined, [2], [
            '\tx',
            '  x',
            '\tx',
            '  x',
            '\tx',
            '  x',
            '\tx',
            '  x',
        ], '4x2, 4xTAB');
        assertGuess(false, undefined, [
            '\tx',
            ' x',
            '\tx',
            ' x',
            '\tx',
            ' x',
            '\tx',
            ' x'
        ], '4x1, 4xTAB');
        assertGuess(false, undefined, [
            '\tx',
            '\tx',
            '  x',
            '\tx',
            '  x',
            '\tx',
            '  x',
            '\tx',
            '  x',
        ], '4x2, 5xTAB');
        assertGuess(false, undefined, [
            '\tx',
            '\tx',
            'x',
            '\tx',
            'x',
            '\tx',
            'x',
            '\tx',
            '  x',
        ], '1x2, 5xTAB');
        assertGuess(false, undefined, [
            '\tx',
            '\tx',
            'x',
            '\tx',
            'x',
            '\tx',
            'x',
            '\tx',
            '    x',
        ], '1x4, 5xTAB');
        assertGuess(false, undefined, [
            '\tx',
            '\tx',
            'x',
            '\tx',
            'x',
            '\tx',
            '  x',
            '\tx',
            '    x',
        ], '1x2, 1x4, 5xTAB');
        assertGuess(undefined, undefined, [
            'x',
            ' x',
            ' x',
            ' x',
            ' x',
            ' x',
            ' x',
            ' x'
        ], '7x1 - 1 space is never guessed as an indentation');
        assertGuess(true, undefined, [
            'x',
            '          x',
            ' x',
            ' x',
            ' x',
            ' x',
            ' x',
            ' x'
        ], '1x10, 6x1');
        assertGuess(undefined, undefined, [
            '',
            '  ',
            '    ',
            '      ',
            '        ',
            '          ',
            '            ',
            '              ',
        ], 'whitespace lines don\'t count');
        assertGuess(true, 3, [
            'x',
            '   x',
            '   x',
            '    x',
            'x',
            '   x',
            '   x',
            '    x',
            'x',
            '   x',
            '   x',
            '    x',
        ], '6x3, 3x4');
        assertGuess(true, 5, [
            'x',
            '     x',
            '     x',
            '    x',
            'x',
            '     x',
            '     x',
            '    x',
            'x',
            '     x',
            '     x',
            '    x',
        ], '6x5, 3x4');
        assertGuess(true, 7, [
            'x',
            '       x',
            '       x',
            '     x',
            'x',
            '       x',
            '       x',
            '    x',
            'x',
            '       x',
            '       x',
            '    x',
        ], '6x7, 1x5, 2x4');
        assertGuess(true, 2, [
            'x',
            '  x',
            '  x',
            '  x',
            '  x',
            'x',
            '  x',
            '  x',
            '  x',
            '  x',
        ], '8x2');
        assertGuess(true, 2, [
            'x',
            '  x',
            '  x',
            'x',
            '  x',
            '  x',
            'x',
            '  x',
            '  x',
            'x',
            '  x',
            '  x',
        ], '8x2');
        assertGuess(true, 2, [
            'x',
            '  x',
            '    x',
            'x',
            '  x',
            '    x',
            'x',
            '  x',
            '    x',
            'x',
            '  x',
            '    x',
        ], '4x2, 4x4');
        assertGuess(true, 2, [
            'x',
            '  x',
            '  x',
            '    x',
            'x',
            '  x',
            '  x',
            '    x',
            'x',
            '  x',
            '  x',
            '    x',
        ], '6x2, 3x4');
        assertGuess(true, 2, [
            'x',
            '  x',
            '  x',
            '    x',
            '    x',
            'x',
            '  x',
            '  x',
            '    x',
            '    x',
        ], '4x2, 4x4');
        assertGuess(true, 2, [
            'x',
            '  x',
            '    x',
            '    x',
            'x',
            '  x',
            '    x',
            '    x',
        ], '2x2, 4x4');
        assertGuess(true, 4, [
            'x',
            '    x',
            '    x',
            'x',
            '    x',
            '    x',
            'x',
            '    x',
            '    x',
            'x',
            '    x',
            '    x',
        ], '8x4');
        assertGuess(true, 2, [
            'x',
            '  x',
            '    x',
            '    x',
            '      x',
            'x',
            '  x',
            '    x',
            '    x',
            '      x',
        ], '2x2, 4x4, 2x6');
        assertGuess(true, 2, [
            'x',
            '  x',
            '    x',
            '    x',
            '      x',
            '      x',
            '        x',
        ], '1x2, 2x4, 2x6, 1x8');
        assertGuess(true, 4, [
            'x',
            '    x',
            '    x',
            '    x',
            '     x',
            '        x',
            'x',
            '    x',
            '    x',
            '    x',
            '     x',
            '        x',
        ], '6x4, 2x5, 2x8');
        assertGuess(true, 4, [
            'x',
            '    x',
            '    x',
            '    x',
            '     x',
            '        x',
            '        x',
        ], '3x4, 1x5, 2x8');
        assertGuess(true, 4, [
            'x',
            'x',
            '    x',
            '    x',
            '     x',
            '        x',
            '        x',
            'x',
            'x',
            '    x',
            '    x',
            '     x',
            '        x',
            '        x',
        ], '6x4, 2x5, 4x8');
        assertGuess(true, 3, [
            'x',
            ' x',
            ' x',
            ' x',
            ' x',
            ' x',
            'x',
            '   x',
            '    x',
            '    x',
        ], '5x1, 2x0, 1x3, 2x4');
        assertGuess(false, undefined, [
            '\t x',
            ' \t x',
            '\tx'
        ], 'mixed whitespace 1');
        assertGuess(false, undefined, [
            '\tx',
            '\t    x'
        ], 'mixed whitespace 2');
    });
    test('issue #44991: Wrong indentation size auto-detection', () => {
        assertGuess(true, 4, [
            'a = 10             # 0 space indent',
            'b = 5              # 0 space indent',
            'if a > 10:         # 0 space indent',
            '    a += 1         # 4 space indent      delta 4 spaces',
            '    if b > 5:      # 4 space indent',
            '        b += 1     # 8 space indent      delta 4 spaces',
            '        b += 1     # 8 space indent',
            '        b += 1     # 8 space indent',
            '# comment line 1   # 0 space indent      delta 8 spaces',
            '# comment line 2   # 0 space indent',
            '# comment line 3   # 0 space indent',
            '        b += 1     # 8 space indent      delta 8 spaces',
            '        b += 1     # 8 space indent',
            '        b += 1     # 8 space indent',
        ]);
    });
    test('issue #55818: Broken indentation detection', () => {
        assertGuess(true, 2, [
            '',
            '/* REQUIRE */',
            '',
            'const foo = require ( \'foo\' ),',
            '      bar = require ( \'bar\' );',
            '',
            '/* MY FN */',
            '',
            'function myFn () {',
            '',
            '  const asd = 1,',
            '        dsa = 2;',
            '',
            '  return bar ( foo ( asd ) );',
            '',
            '}',
            '',
            '/* EXPORT */',
            '',
            'module.exports = myFn;',
            '',
        ]);
    });
    test('issue #70832: Broken indentation detection', () => {
        assertGuess(false, undefined, [
            'x',
            'x',
            'x',
            'x',
            '	x',
            '		x',
            '    x',
            '		x',
            '	x',
            '		x',
            '	x',
            '	x',
            '	x',
            '	x',
            'x',
        ]);
    });
    test('issue #62143: Broken indentation detection', () => {
        // works before the fix
        assertGuess(true, 2, [
            'x',
            'x',
            '  x',
            '  x'
        ]);
        // works before the fix
        assertGuess(true, 2, [
            'x',
            '  - item2',
            '  - item3'
        ]);
        // works before the fix
        testGuessIndentation(true, 2, true, 2, [
            'x x',
            '  x',
            '  x',
        ]);
        // fails before the fix
        // empty space inline breaks the indentation guess
        testGuessIndentation(true, 2, true, 2, [
            'x x',
            '  x',
            '  x',
            '    x'
        ]);
        testGuessIndentation(true, 2, true, 2, [
            '<!--test1.md -->',
            '- item1',
            '  - item2',
            '    - item3'
        ]);
    });
    test('issue #84217: Broken indentation detection', () => {
        assertGuess(true, 4, [
            'def main():',
            '    print(\'hello\')',
        ]);
        assertGuess(true, 4, [
            'def main():',
            '    with open(\'foo\') as fp:',
            '        print(fp.read())',
        ]);
    });
    test('issue #65668: YAML file indented with 2 spaces', () => {
        // Full YAML file from the issue - should detect as 2 spaces
        assertGuess(true, 2, [
            'version: 2',
            '',
            'jobs:',
            '  build:',
            '    docker:',
            '      - circleci/golang:1.11',
            '',
            '  environment:',
            '    TEST_RESULTS: /tmp/test-results',
            '',
            '  steps:',
            '    - checkout',
            '    - run: mkdir -p $TEST_RESULTS',
            '',
            '    - restore_cache:',
            '        keys:',
            '          - v1-pkg-cache',
            '',
            '    - run:',
            '        name: dep ensure',
            '        command: dep ensure -v',
            '',
            '    - run:',
            '        name: Run unit tests',
            '        command: |',
            '          trap "go-junit-report <${TEST_RESULTS}/go-test.out > ${TEST_RESULTS}/go-test-report.xml" EXIT',
            '          go test -v ./... | tee ${TEST_RESULTS}/go-test.out',
            '',
            '    - run:',
            '        name: Build',
            '        command: go build -v',
            '',
            '    - save_cache:',
            '        key: v1-pkg-cache',
            '        paths:',
            '          - "/go/pkg"',
            '',
            '    - store_artifacts:',
            '        path: /tmp/test-results',
            '        destination: raw-test-output',
            '',
            '    - store_test_results:',
            '        path: /tmp/test-results',
        ]);
    });
    test('issue #249040: 4-space indent should win over 2-space when predominant', () => {
        // File with mostly 4-space indents but some 2-space indents should detect as 4 spaces
        assertGuess(true, 4, [
            'function foo() {',
            '    let a = 1;',
            '    let b = 2;',
            '    if (true) {',
            '        console.log(a);',
            '        console.log(b);',
            '    }',
            '    const obj = {',
            '      x: 1,', // 2-space indent here
            '      y: 2', // 2-space indent here
            '    };',
            '    return obj;',
            '}',
        ]);
    });
    test('validatePosition', () => {
        const m = (0, testTextModel_js_1.createTextModel)('line one\nline two');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(0, 0)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(0, 1)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 1)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 2)), new position_js_1.Position(1, 2));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 30)), new position_js_1.Position(1, 9));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, 0)), new position_js_1.Position(2, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, 1)), new position_js_1.Position(2, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, 2)), new position_js_1.Position(2, 2));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, 30)), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(3, 0)), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(3, 1)), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(3, 30)), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(30, 30)), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(-123.123, -0.5)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(Number.MIN_VALUE, Number.MIN_VALUE)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(Number.MAX_VALUE, Number.MAX_VALUE)), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(123.23, 47.5)), new position_js_1.Position(2, 9));
        m.dispose();
    });
    test('validatePosition around high-low surrogate pairs 1', () => {
        const m = (0, testTextModel_js_1.createTextModel)('a📚b');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(0, 0)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(0, 1)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(0, 7)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 1)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 2)), new position_js_1.Position(1, 2));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 3)), new position_js_1.Position(1, 2));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 4)), new position_js_1.Position(1, 4));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 5)), new position_js_1.Position(1, 5));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 30)), new position_js_1.Position(1, 5));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, 0)), new position_js_1.Position(1, 5));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, 1)), new position_js_1.Position(1, 5));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, 2)), new position_js_1.Position(1, 5));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, 30)), new position_js_1.Position(1, 5));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(-123.123, -0.5)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(Number.MIN_VALUE, Number.MIN_VALUE)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(Number.MAX_VALUE, Number.MAX_VALUE)), new position_js_1.Position(1, 5));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(123.23, 47.5)), new position_js_1.Position(1, 5));
        m.dispose();
    });
    test('validatePosition around high-low surrogate pairs 2', () => {
        const m = (0, testTextModel_js_1.createTextModel)('a📚📚b');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 1)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 2)), new position_js_1.Position(1, 2));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 3)), new position_js_1.Position(1, 2));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 4)), new position_js_1.Position(1, 4));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 5)), new position_js_1.Position(1, 4));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 6)), new position_js_1.Position(1, 6));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 7)), new position_js_1.Position(1, 7));
        m.dispose();
    });
    test('validatePosition handle NaN.', () => {
        const m = (0, testTextModel_js_1.createTextModel)('line one\nline two');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(NaN, 1)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, NaN)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(NaN, NaN)), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, NaN)), new position_js_1.Position(2, 1));
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(NaN, 3)), new position_js_1.Position(1, 3));
        m.dispose();
    });
    test('issue #71480: validatePosition handle floats', () => {
        const m = (0, testTextModel_js_1.createTextModel)('line one\nline two');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(0.2, 1)), new position_js_1.Position(1, 1), 'a');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1.2, 1)), new position_js_1.Position(1, 1), 'b');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1.5, 2)), new position_js_1.Position(1, 2), 'c');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1.8, 3)), new position_js_1.Position(1, 3), 'd');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 0.3)), new position_js_1.Position(1, 1), 'e');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, 0.8)), new position_js_1.Position(2, 1), 'f');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(1, 1.2)), new position_js_1.Position(1, 1), 'g');
        assert_1.default.deepStrictEqual(m.validatePosition(new position_js_1.Position(2, 1.5)), new position_js_1.Position(2, 1), 'h');
        m.dispose();
    });
    test('issue #71480: validateRange handle floats', () => {
        const m = (0, testTextModel_js_1.createTextModel)('line one\nline two');
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(0.2, 1.5, 0.8, 2.5)), new range_js_1.Range(1, 1, 1, 1));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1.2, 1.7, 1.8, 2.2)), new range_js_1.Range(1, 1, 1, 2));
        m.dispose();
    });
    test('validateRange around high-low surrogate pairs 1', () => {
        const m = (0, testTextModel_js_1.createTextModel)('a📚b');
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(0, 0, 0, 1)), new range_js_1.Range(1, 1, 1, 1));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(0, 0, 0, 7)), new range_js_1.Range(1, 1, 1, 1));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 1)), new range_js_1.Range(1, 1, 1, 1));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 2)), new range_js_1.Range(1, 1, 1, 2));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 3)), new range_js_1.Range(1, 1, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 4)), new range_js_1.Range(1, 1, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 5)), new range_js_1.Range(1, 1, 1, 5));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 2, 1, 2)), new range_js_1.Range(1, 2, 1, 2));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 2, 1, 3)), new range_js_1.Range(1, 2, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 2, 1, 4)), new range_js_1.Range(1, 2, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 2, 1, 5)), new range_js_1.Range(1, 2, 1, 5));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 3, 1, 3)), new range_js_1.Range(1, 2, 1, 2));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 3, 1, 4)), new range_js_1.Range(1, 2, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 3, 1, 5)), new range_js_1.Range(1, 2, 1, 5));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 4, 1, 4)), new range_js_1.Range(1, 4, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 4, 1, 5)), new range_js_1.Range(1, 4, 1, 5));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 5, 1, 5)), new range_js_1.Range(1, 5, 1, 5));
        m.dispose();
    });
    test('validateRange around high-low surrogate pairs 2', () => {
        const m = (0, testTextModel_js_1.createTextModel)('a📚📚b');
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(0, 0, 0, 1)), new range_js_1.Range(1, 1, 1, 1));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(0, 0, 0, 7)), new range_js_1.Range(1, 1, 1, 1));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 1)), new range_js_1.Range(1, 1, 1, 1));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 2)), new range_js_1.Range(1, 1, 1, 2));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 3)), new range_js_1.Range(1, 1, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 4)), new range_js_1.Range(1, 1, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 5)), new range_js_1.Range(1, 1, 1, 6));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 6)), new range_js_1.Range(1, 1, 1, 6));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 1, 1, 7)), new range_js_1.Range(1, 1, 1, 7));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 2, 1, 2)), new range_js_1.Range(1, 2, 1, 2));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 2, 1, 3)), new range_js_1.Range(1, 2, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 2, 1, 4)), new range_js_1.Range(1, 2, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 2, 1, 5)), new range_js_1.Range(1, 2, 1, 6));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 2, 1, 6)), new range_js_1.Range(1, 2, 1, 6));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 2, 1, 7)), new range_js_1.Range(1, 2, 1, 7));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 3, 1, 3)), new range_js_1.Range(1, 2, 1, 2));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 3, 1, 4)), new range_js_1.Range(1, 2, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 3, 1, 5)), new range_js_1.Range(1, 2, 1, 6));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 3, 1, 6)), new range_js_1.Range(1, 2, 1, 6));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 3, 1, 7)), new range_js_1.Range(1, 2, 1, 7));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 4, 1, 4)), new range_js_1.Range(1, 4, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 4, 1, 5)), new range_js_1.Range(1, 4, 1, 6));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 4, 1, 6)), new range_js_1.Range(1, 4, 1, 6));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 4, 1, 7)), new range_js_1.Range(1, 4, 1, 7));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 5, 1, 5)), new range_js_1.Range(1, 4, 1, 4));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 5, 1, 6)), new range_js_1.Range(1, 4, 1, 6));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 5, 1, 7)), new range_js_1.Range(1, 4, 1, 7));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 6, 1, 6)), new range_js_1.Range(1, 6, 1, 6));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 6, 1, 7)), new range_js_1.Range(1, 6, 1, 7));
        assert_1.default.deepStrictEqual(m.validateRange(new range_js_1.Range(1, 7, 1, 7)), new range_js_1.Range(1, 7, 1, 7));
        m.dispose();
    });
    test('modifyPosition', () => {
        const m = (0, testTextModel_js_1.createTextModel)('line one\nline two');
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 1), 0), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(0, 0), 0), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(30, 1), 0), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 1), 17), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 1), 1), new position_js_1.Position(1, 2));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 1), 3), new position_js_1.Position(1, 4));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 2), 10), new position_js_1.Position(2, 3));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 5), 13), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 2), 16), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(2, 9), -17), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 2), -1), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 4), -3), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(2, 3), -10), new position_js_1.Position(1, 2));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(2, 9), -13), new position_js_1.Position(1, 5));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(2, 9), -16), new position_js_1.Position(1, 2));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 2), 17), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 2), 100), new position_js_1.Position(2, 9));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 2), -2), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(1, 2), -100), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(2, 2), -100), new position_js_1.Position(1, 1));
        assert_1.default.deepStrictEqual(m.modifyPosition(new position_js_1.Position(2, 9), -18), new position_js_1.Position(1, 1));
        m.dispose();
    });
    test('normalizeIndentation 1', () => {
        const model = (0, testTextModel_js_1.createTextModel)('', undefined, {
            insertSpaces: false
        });
        assert_1.default.strictEqual(model.normalizeIndentation('\t'), '\t');
        assert_1.default.strictEqual(model.normalizeIndentation('    '), '\t');
        assert_1.default.strictEqual(model.normalizeIndentation('   '), '   ');
        assert_1.default.strictEqual(model.normalizeIndentation('  '), '  ');
        assert_1.default.strictEqual(model.normalizeIndentation(' '), ' ');
        assert_1.default.strictEqual(model.normalizeIndentation(''), '');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t    '), '\t\t');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t   '), '\t   ');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t  '), '\t  ');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t '), '\t ');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t'), '\t');
        assert_1.default.strictEqual(model.normalizeIndentation('\ta'), '\ta');
        assert_1.default.strictEqual(model.normalizeIndentation('    a'), '\ta');
        assert_1.default.strictEqual(model.normalizeIndentation('   a'), '   a');
        assert_1.default.strictEqual(model.normalizeIndentation('  a'), '  a');
        assert_1.default.strictEqual(model.normalizeIndentation(' a'), ' a');
        assert_1.default.strictEqual(model.normalizeIndentation('a'), 'a');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t    a'), '\t\ta');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t   a'), '\t   a');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t  a'), '\t  a');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t a'), '\t a');
        assert_1.default.strictEqual(model.normalizeIndentation(' \ta'), '\ta');
        model.dispose();
    });
    test('normalizeIndentation 2', () => {
        const model = (0, testTextModel_js_1.createTextModel)('');
        assert_1.default.strictEqual(model.normalizeIndentation('\ta'), '    a');
        assert_1.default.strictEqual(model.normalizeIndentation('    a'), '    a');
        assert_1.default.strictEqual(model.normalizeIndentation('   a'), '   a');
        assert_1.default.strictEqual(model.normalizeIndentation('  a'), '  a');
        assert_1.default.strictEqual(model.normalizeIndentation(' a'), ' a');
        assert_1.default.strictEqual(model.normalizeIndentation('a'), 'a');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t    a'), '        a');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t   a'), '       a');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t  a'), '      a');
        assert_1.default.strictEqual(model.normalizeIndentation(' \t a'), '     a');
        assert_1.default.strictEqual(model.normalizeIndentation(' \ta'), '    a');
        model.dispose();
    });
    test('getLineFirstNonWhitespaceColumn', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'asd',
            ' asd',
            '\tasd',
            '  asd',
            '\t\tasd',
            ' ',
            '  ',
            '\t',
            '\t\t',
            '  \tasd',
            '',
            ''
        ].join('\n'));
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(1), 1, '1');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(2), 2, '2');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(3), 2, '3');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(4), 3, '4');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(5), 3, '5');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(6), 0, '6');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(7), 0, '7');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(8), 0, '8');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(9), 0, '9');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(10), 4, '10');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(11), 0, '11');
        assert_1.default.strictEqual(model.getLineFirstNonWhitespaceColumn(12), 0, '12');
        model.dispose();
    });
    test('getLineLastNonWhitespaceColumn', () => {
        const model = (0, testTextModel_js_1.createTextModel)([
            'asd',
            'asd ',
            'asd\t',
            'asd  ',
            'asd\t\t',
            ' ',
            '  ',
            '\t',
            '\t\t',
            'asd  \t',
            '',
            ''
        ].join('\n'));
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(1), 4, '1');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(2), 4, '2');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(3), 4, '3');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(4), 4, '4');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(5), 4, '5');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(6), 0, '6');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(7), 0, '7');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(8), 0, '8');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(9), 0, '9');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(10), 4, '10');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(11), 0, '11');
        assert_1.default.strictEqual(model.getLineLastNonWhitespaceColumn(12), 0, '12');
        model.dispose();
    });
    test('#50471. getValueInRange with invalid range', () => {
        const m = (0, testTextModel_js_1.createTextModel)('My First Line\r\nMy Second Line\r\nMy Third Line');
        assert_1.default.strictEqual(m.getValueInRange(new range_js_1.Range(1, NaN, 1, 3)), 'My');
        assert_1.default.strictEqual(m.getValueInRange(new range_js_1.Range(NaN, NaN, NaN, NaN)), '');
        m.dispose();
    });
    test('issue #168836: updating tabSize should also update indentSize when indentSize is set to "tabSize"', () => {
        const m = (0, testTextModel_js_1.createTextModel)('some text', null, {
            tabSize: 2,
            indentSize: 'tabSize'
        });
        assert_1.default.strictEqual(m.getOptions().tabSize, 2);
        assert_1.default.strictEqual(m.getOptions().indentSize, 2);
        assert_1.default.strictEqual(m.getOptions().originalIndentSize, 'tabSize');
        m.updateOptions({
            tabSize: 4
        });
        assert_1.default.strictEqual(m.getOptions().tabSize, 4);
        assert_1.default.strictEqual(m.getOptions().indentSize, 4);
        assert_1.default.strictEqual(m.getOptions().originalIndentSize, 'tabSize');
        m.dispose();
    });
});
suite('TextModel.mightContainRTL', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('nope', () => {
        const model = (0, testTextModel_js_1.createTextModel)('hello world!');
        assert_1.default.strictEqual(model.mightContainRTL(), false);
        model.dispose();
    });
    test('yes', () => {
        const model = (0, testTextModel_js_1.createTextModel)('Hello,\nזוהי עובדה מבוססת שדעתו');
        assert_1.default.strictEqual(model.mightContainRTL(), true);
        model.dispose();
    });
    test('setValue resets 1', () => {
        const model = (0, testTextModel_js_1.createTextModel)('hello world!');
        assert_1.default.strictEqual(model.mightContainRTL(), false);
        model.setValue('Hello,\nזוהי עובדה מבוססת שדעתו');
        assert_1.default.strictEqual(model.mightContainRTL(), true);
        model.dispose();
    });
    test('setValue resets 2', () => {
        const model = (0, testTextModel_js_1.createTextModel)('Hello,\nهناك حقيقة مثبتة منذ زمن طويل');
        assert_1.default.strictEqual(model.mightContainRTL(), true);
        model.setValue('hello world!');
        assert_1.default.strictEqual(model.mightContainRTL(), false);
        model.dispose();
    });
});
suite('TextModel.createSnapshot', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('empty file', () => {
        const model = (0, testTextModel_js_1.createTextModel)('');
        const snapshot = model.createSnapshot();
        assert_1.default.strictEqual(snapshot.read(), null);
        model.dispose();
    });
    test('file with BOM', () => {
        const model = (0, testTextModel_js_1.createTextModel)(strings_js_1.UTF8_BOM_CHARACTER + 'Hello');
        assert_1.default.strictEqual(model.getLineContent(1), 'Hello');
        const snapshot = model.createSnapshot(true);
        assert_1.default.strictEqual(snapshot.read(), strings_js_1.UTF8_BOM_CHARACTER + 'Hello');
        assert_1.default.strictEqual(snapshot.read(), null);
        model.dispose();
    });
    test('regular file', () => {
        const model = (0, testTextModel_js_1.createTextModel)('My First Line\n\t\tMy Second Line\n    Third Line\n\n1');
        const snapshot = model.createSnapshot();
        assert_1.default.strictEqual(snapshot.read(), 'My First Line\n\t\tMy Second Line\n    Third Line\n\n1');
        assert_1.default.strictEqual(snapshot.read(), null);
        model.dispose();
    });
    test('large file', () => {
        const lines = [];
        for (let i = 0; i < 1000; i++) {
            lines[i] = 'Just some text that is a bit long such that it can consume some memory';
        }
        const text = lines.join('\n');
        const model = (0, testTextModel_js_1.createTextModel)(text);
        const snapshot = model.createSnapshot();
        let actual = '';
        // 70999 length => at most 2 read calls are necessary
        const tmp1 = snapshot.read();
        assert_1.default.ok(tmp1);
        actual += tmp1;
        const tmp2 = snapshot.read();
        if (tmp2 === null) {
            // all good
        }
        else {
            actual += tmp2;
            assert_1.default.strictEqual(snapshot.read(), null);
        }
        assert_1.default.strictEqual(actual, text);
        model.dispose();
    });
    test('issue #119632: invalid range', () => {
        const model = (0, testTextModel_js_1.createTextModel)('hello world!');
        // eslint-disable-next-line local/code-no-any-casts
        const actual = model._validateRangeRelaxedNoAllocations(new range_js_1.Range(undefined, 0, undefined, 1));
        assert_1.default.deepStrictEqual(actual, new range_js_1.Range(1, 1, 1, 1));
        model.dispose();
    });
});
