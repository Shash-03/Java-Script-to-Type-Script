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
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const treeProjection_js_1 = require("../../../browser/explorerProjections/treeProjection.js");
const testId_js_1 = require("../../../common/testId.js");
const testResult_js_1 = require("../../../common/testResult.js");
const testTypes_js_1 = require("../../../common/testTypes.js");
const testObjectTree_js_1 = require("../testObjectTree.js");
const testStubs_js_1 = require("../../common/testStubs.js");
const mock_js_1 = require("../../../../../../base/test/common/mock.js");
class TestHierarchicalByLocationProjection extends treeProjection_js_1.TreeProjection {
}
suite('Workbench - Testing Explorer Hierarchal by Location Projection', () => {
    let harness;
    let onTestChanged;
    let resultsService;
    let ds;
    teardown(() => {
        ds.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        ds = new lifecycle_js_1.DisposableStore();
        onTestChanged = ds.add(new event_js_1.Emitter());
        resultsService = (0, mock_js_1.upcastPartial)({
            results: [],
            onResultsChanged: event_js_1.Event.None,
            onTestChanged: onTestChanged.event,
            getStateById: () => undefined,
        });
        harness = ds.add(new testObjectTree_js_1.TestTreeTestHarness(l => new TestHierarchicalByLocationProjection({}, l, resultsService)));
    });
    test('renders initial tree', async () => {
        harness.flush();
        assert_1.default.deepStrictEqual(harness.tree.getRendered(), [
            { e: 'a' }, { e: 'b' }
        ]);
    });
    test('expands children', async () => {
        harness.flush();
        harness.tree.expand(harness.projection.getElementByTestId(new testId_js_1.TestId(['ctrlId', 'id-a']).toString()));
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'aa' }, { e: 'ab' }] }, { e: 'b' }
        ]);
    });
    test('updates render if second test provider appears', async () => {
        harness.flush();
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Add,
            item: { controllerId: 'ctrl2', expand: testTypes_js_1.TestItemExpandState.Expanded, item: new testStubs_js_1.TestTestItem(new testId_js_1.TestId(['ctrlId2']), 'c').toTestItem() },
        }, {
            op: testTypes_js_1.TestDiffOpType.Add,
            item: { controllerId: 'ctrl2', expand: testTypes_js_1.TestItemExpandState.NotExpandable, item: new testStubs_js_1.TestTestItem(new testId_js_1.TestId(['ctrlId2', 'id-c']), 'ca').toTestItem() },
        });
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'c', children: [{ e: 'ca' }] },
            { e: 'root', children: [{ e: 'a' }, { e: 'b' }] }
        ]);
    });
    test('updates nodes if they add children', async () => {
        harness.flush();
        harness.tree.expand(harness.projection.getElementByTestId(new testId_js_1.TestId(['ctrlId', 'id-a']).toString()));
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'aa' }, { e: 'ab' }] },
            { e: 'b' }
        ]);
        harness.c.root.children.get('id-a').children.add(new testStubs_js_1.TestTestItem(new testId_js_1.TestId(['ctrlId', 'id-a', 'id-ac']), 'ac'));
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'aa' }, { e: 'ab' }, { e: 'ac' }] },
            { e: 'b' }
        ]);
    });
    test('updates nodes if they remove children', async () => {
        harness.flush();
        harness.tree.expand(harness.projection.getElementByTestId(new testId_js_1.TestId(['ctrlId', 'id-a']).toString()));
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'aa' }, { e: 'ab' }] },
            { e: 'b' }
        ]);
        harness.c.root.children.get('id-a').children.delete('id-ab');
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'aa' }] },
            { e: 'b' }
        ]);
    });
    test('applies state changes', async () => {
        harness.flush();
        const resultInState = (state) => ({
            item: {
                extId: new testId_js_1.TestId(['ctrlId', 'id-a']).toString(),
                busy: false,
                description: null,
                error: null,
                label: 'a',
                range: null,
                sortText: null,
                tags: [],
                uri: undefined,
            },
            tasks: [],
            ownComputedState: state,
            computedState: state,
            expand: 0,
            controllerId: 'ctrl',
        });
        // Applies the change:
        resultsService.getStateById = () => [undefined, resultInState(testTypes_js_1.TestResultState.Queued)];
        onTestChanged.fire({
            reason: testResult_js_1.TestResultItemChangeReason.OwnStateChange,
            result: undefined,
            previousState: testTypes_js_1.TestResultState.Unset,
            item: resultInState(testTypes_js_1.TestResultState.Queued),
            previousOwnDuration: undefined,
        });
        harness.projection.applyTo(harness.tree);
        assert_1.default.deepStrictEqual(harness.tree.getRendered('state'), [
            { e: 'a', data: String(testTypes_js_1.TestResultState.Queued) },
            { e: 'b', data: String(testTypes_js_1.TestResultState.Unset) }
        ]);
        // Falls back if moved into unset state:
        resultsService.getStateById = () => [undefined, resultInState(testTypes_js_1.TestResultState.Failed)];
        onTestChanged.fire({
            reason: testResult_js_1.TestResultItemChangeReason.OwnStateChange,
            result: undefined,
            previousState: testTypes_js_1.TestResultState.Queued,
            item: resultInState(testTypes_js_1.TestResultState.Unset),
            previousOwnDuration: undefined,
        });
        harness.projection.applyTo(harness.tree);
        assert_1.default.deepStrictEqual(harness.tree.getRendered('state'), [
            { e: 'a', data: String(testTypes_js_1.TestResultState.Failed) },
            { e: 'b', data: String(testTypes_js_1.TestResultState.Unset) }
        ]);
    });
    test('applies test changes (resort)', async () => {
        harness.flush();
        harness.tree.expand(harness.projection.getElementByTestId(new testId_js_1.TestId(['ctrlId', 'id-a']).toString()));
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'aa' }, { e: 'ab' }] }, { e: 'b' }
        ]);
        // sortText causes order to change
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Update,
            item: { extId: new testId_js_1.TestId(['ctrlId', 'id-a', 'id-aa']).toString(), item: { sortText: 'z' } }
        }, {
            op: testTypes_js_1.TestDiffOpType.Update,
            item: { extId: new testId_js_1.TestId(['ctrlId', 'id-a', 'id-ab']).toString(), item: { sortText: 'a' } }
        });
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'ab' }, { e: 'aa' }] }, { e: 'b' }
        ]);
        // label causes order to change
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Update,
            item: { extId: new testId_js_1.TestId(['ctrlId', 'id-a', 'id-aa']).toString(), item: { sortText: undefined, label: 'z' } }
        }, {
            op: testTypes_js_1.TestDiffOpType.Update,
            item: { extId: new testId_js_1.TestId(['ctrlId', 'id-a', 'id-ab']).toString(), item: { sortText: undefined, label: 'a' } }
        });
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'a' }, { e: 'z' }] }, { e: 'b' }
        ]);
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Update,
            item: { extId: new testId_js_1.TestId(['ctrlId', 'id-a', 'id-aa']).toString(), item: { label: 'a2' } }
        }, {
            op: testTypes_js_1.TestDiffOpType.Update,
            item: { extId: new testId_js_1.TestId(['ctrlId', 'id-a', 'id-ab']).toString(), item: { label: 'z2' } }
        });
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'a2' }, { e: 'z2' }] }, { e: 'b' }
        ]);
    });
    test('applies test changes (error)', async () => {
        harness.flush();
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a' }, { e: 'b' }
        ]);
        // sortText causes order to change
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Update,
            item: { extId: new testId_js_1.TestId(['ctrlId', 'id-a']).toString(), item: { error: 'bad' } }
        });
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a' }, { e: 'b' }
        ]);
        harness.tree.expand(harness.projection.getElementByTestId(new testId_js_1.TestId(['ctrlId', 'id-a']).toString()));
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'bad' }, { e: 'aa' }, { e: 'ab' }] }, { e: 'b' }
        ]);
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Update,
            item: { extId: new testId_js_1.TestId(['ctrlId', 'id-a']).toString(), item: { error: 'badder' } }
        });
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a', children: [{ e: 'badder' }, { e: 'aa' }, { e: 'ab' }] }, { e: 'b' }
        ]);
    });
    test('fixes #204805', async () => {
        harness.flush();
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Remove,
            itemId: 'ctrlId',
        }, {
            op: testTypes_js_1.TestDiffOpType.Add,
            item: { controllerId: 'ctrlId', expand: testTypes_js_1.TestItemExpandState.NotExpandable, item: new testStubs_js_1.TestTestItem(new testId_js_1.TestId(['ctrlId']), 'ctrl').toTestItem() },
        }, {
            op: testTypes_js_1.TestDiffOpType.Add,
            item: { controllerId: 'ctrlId', expand: testTypes_js_1.TestItemExpandState.NotExpandable, item: new testStubs_js_1.TestTestItem(new testId_js_1.TestId(['ctrlId', 'a']), 'a').toTestItem() },
        });
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'a' }
        ]);
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Add,
            item: { controllerId: 'ctrlId', expand: testTypes_js_1.TestItemExpandState.NotExpandable, item: new testStubs_js_1.TestTestItem(new testId_js_1.TestId(['ctrlId', 'a', 'b']), 'b').toTestItem() },
        });
        harness.flush();
        harness.tree.expandAll();
        assert_1.default.deepStrictEqual(harness.tree.getRendered(), [
            { e: 'a', children: [{ e: 'b' }] }
        ]);
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Add,
            item: { controllerId: 'ctrlId', expand: testTypes_js_1.TestItemExpandState.NotExpandable, item: new testStubs_js_1.TestTestItem(new testId_js_1.TestId(['ctrlId', 'a', 'b', 'c']), 'c').toTestItem() },
        });
        harness.flush();
        harness.tree.expandAll();
        assert_1.default.deepStrictEqual(harness.tree.getRendered(), [
            { e: 'a', children: [{ e: 'b', children: [{ e: 'c' }] }] }
        ]);
    });
    test('fixes #213316 (single root)', async () => {
        harness.flush();
        assert_1.default.deepStrictEqual(harness.tree.getRendered(), [
            { e: 'a' }, { e: 'b' }
        ]);
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Remove,
            itemId: new testId_js_1.TestId(['ctrlId', 'id-a']).toString(),
        });
        harness.flush();
        assert_1.default.deepStrictEqual(harness.tree.getRendered(), [
            { e: 'b' }
        ]);
    });
    test('fixes #213316 (multi root)', async () => {
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Add,
            item: { controllerId: 'ctrl2', expand: testTypes_js_1.TestItemExpandState.Expanded, item: new testStubs_js_1.TestTestItem(new testId_js_1.TestId(['ctrlId2']), 'c').toTestItem() },
        }, {
            op: testTypes_js_1.TestDiffOpType.Add,
            item: { controllerId: 'ctrl2', expand: testTypes_js_1.TestItemExpandState.NotExpandable, item: new testStubs_js_1.TestTestItem(new testId_js_1.TestId(['ctrlId2', 'id-c']), 'ca').toTestItem() },
        });
        harness.flush();
        assert_1.default.deepStrictEqual(harness.flush(), [
            { e: 'c', children: [{ e: 'ca' }] },
            { e: 'root', children: [{ e: 'a' }, { e: 'b' }] }
        ]);
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Remove,
            itemId: new testId_js_1.TestId(['ctrlId', 'id-a']).toString(),
        });
        harness.flush();
        assert_1.default.deepStrictEqual(harness.tree.getRendered(), [
            { e: 'c', children: [{ e: 'ca' }] },
            { e: 'root', children: [{ e: 'b' }] }
        ]);
        harness.pushDiff({
            op: testTypes_js_1.TestDiffOpType.Remove,
            itemId: new testId_js_1.TestId(['ctrlId', 'id-b']).toString(),
        });
        harness.flush();
        assert_1.default.deepStrictEqual(harness.tree.getRendered(), [
            { e: 'ca' }
        ]);
    });
});
