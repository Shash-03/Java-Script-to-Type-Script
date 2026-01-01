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
const abstractText_js_1 = require("../../../../../editor/common/core/text/abstractText.js");
const arcTracker_js_1 = require("../../common/arcTracker.js");
const network_js_1 = require("../../../../../base/common/network.js");
const fs_1 = require("fs");
const path_js_1 = require("../../../../../base/common/path.js");
const stringEdit_js_1 = require("../../../../../editor/common/core/edits/stringEdit.js");
const offsetRange_js_1 = require("../../../../../editor/common/core/ranges/offsetRange.js");
const positionToOffset_js_1 = require("../../../../../editor/common/core/text/positionToOffset.js");
suite('ArcTracker', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    (0, positionToOffset_js_1.ensureDependenciesAreSet)();
    const fixturesOutDir = network_js_1.FileAccess.asFileUri('vs/workbench/contrib/editTelemetry/test/node/data').fsPath;
    const fixturesSrcDir = (0, path_js_1.resolve)(fixturesOutDir).replaceAll('\\', '/').replace('/out/vs/workbench/', '/src/vs/workbench/');
    function getData(name) {
        const path = (0, path_js_1.join)(fixturesSrcDir, name + '.edits.w.json');
        const src = (0, fs_1.readFileSync)(path, 'utf8');
        return JSON.parse(src);
    }
    test('issue-264048', () => {
        const stats = runTestWithData(getData('issue-264048'));
        assert_1.default.deepStrictEqual(stats, ([
            {
                arc: 8,
                deletedLineCounts: 1,
                insertedLineCounts: 1
            },
            {
                arc: 8,
                deletedLineCounts: 0,
                insertedLineCounts: 1
            },
            {
                arc: 8,
                deletedLineCounts: 0,
                insertedLineCounts: 1
            }
        ]));
    });
    test('line-insert', () => {
        const stats = runTestWithData(getData('line-insert'));
        assert_1.default.deepStrictEqual(stats, ([
            {
                arc: 7,
                deletedLineCounts: 0,
                insertedLineCounts: 1
            },
            {
                arc: 5,
                deletedLineCounts: 0,
                insertedLineCounts: 1
            }
        ]));
    });
    test('line-modification', () => {
        const stats = runTestWithData(getData('line-modification'));
        assert_1.default.deepStrictEqual(stats, ([
            {
                arc: 6,
                deletedLineCounts: 1,
                insertedLineCounts: 1
            },
            {
                arc: 6,
                deletedLineCounts: 1,
                insertedLineCounts: 1
            },
            {
                arc: 0,
                deletedLineCounts: 0,
                insertedLineCounts: 0
            }
        ]));
    });
    test('multiline-insert', () => {
        const stats = runTestWithData(getData('multiline-insert'));
        assert_1.default.deepStrictEqual(stats, ([
            {
                arc: 24,
                deletedLineCounts: 0,
                insertedLineCounts: 3
            },
            {
                arc: 23,
                deletedLineCounts: 0,
                insertedLineCounts: 2
            }
        ]));
    });
});
function createStringEditFromJson(editData) {
    const replacements = editData.replacements.map(replacement => new stringEdit_js_1.StringReplacement(offsetRange_js_1.OffsetRange.ofStartAndLength(replacement.start, replacement.endEx - replacement.start), replacement.text));
    return new stringEdit_js_1.StringEdit(replacements);
}
function runTestWithData(data) {
    const edits = data.edits.map(editData => createStringEditFromJson(editData));
    const t = new arcTracker_js_1.ArcTracker(new abstractText_js_1.StringText(data.initialText), edits[0]);
    const stats = [];
    stats.push(t.getValues());
    let lastLineNumbers = t.getLineCountInfo().insertedLineCounts;
    let lastArc = t.getAcceptedRestrainedCharactersCount();
    for (let i = 1; i < edits.length; i++) {
        t.handleEdits(edits[i]);
        stats.push(t.getValues());
        const newLineNumbers = t.getLineCountInfo().insertedLineCounts;
        assert_1.default.ok(newLineNumbers <= lastLineNumbers, `Line numbers must not increase. Last: ${lastLineNumbers}, new: ${newLineNumbers}`);
        lastLineNumbers = newLineNumbers;
        const newArc = t.getAcceptedRestrainedCharactersCount();
        assert_1.default.ok(newArc <= lastArc, `ARC must not increase. Last: ${lastArc}, new: ${newArc}`);
        lastArc = newArc;
    }
    return stats;
}
