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
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const telemetryUtils_js_1 = require("../../../../../platform/telemetry/common/telemetryUtils.js");
const testId_js_1 = require("../../common/testId.js");
const testProfileService_js_1 = require("../../common/testProfileService.js");
const testResult_js_1 = require("../../common/testResult.js");
const testResultService_js_1 = require("../../common/testResultService.js");
const testResultStorage_js_1 = require("../../common/testResultStorage.js");
const testTypes_js_1 = require("../../common/testTypes.js");
const testingStates_js_1 = require("../../common/testingStates.js");
const testStubs_js_1 = require("./testStubs.js");
const workbenchTestServices_js_1 = require("../../../../test/common/workbenchTestServices.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
suite('Workbench - Test Results Service', () => {
    const getLabelsIn = (it) => [...it].map(t => t.item.label).sort();
    const getChangeSummary = () => [...changed]
        .map(c => ({ reason: c.reason, label: c.item.item.label }));
    let r;
    let changed = new Set();
    let tests;
    const defaultOpts = (testIds) => ({
        group: testTypes_js_1.TestRunProfileBitset.Run,
        targets: [{
                profileId: 0,
                controllerId: 'ctrlId',
                testIds,
            }]
    });
    let insertCounter = 0;
    class TestLiveTestResult extends testResult_js_1.LiveTestResult {
        constructor(id, persist, request) {
            super(id, persist, request, insertCounter++, telemetryUtils_js_1.NullTelemetryService);
            ds.add(this);
        }
        setAllToStatePublic(state, taskId, when) {
            this.setAllToState(state, taskId, when);
        }
    }
    const ds = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(async () => {
        changed = new Set();
        r = ds.add(new TestLiveTestResult('foo', true, defaultOpts(['id-a'])));
        ds.add(r.onChange(e => changed.add(e)));
        r.addTask({ id: 't', name: 'n', running: true, ctrlId: 'ctrl' });
        tests = ds.add(testStubs_js_1.testStubs.nested());
        const cts = ds.add(new cancellation_js_1.CancellationTokenSource());
        const ok = await Promise.race([
            Promise.resolve(tests.expand(tests.root.id, Infinity)).then(() => true),
            (0, async_js_1.timeout)(1000, cts.token).then(() => false),
        ]);
        cts.cancel();
        // todo@connor4312: debug for tests #137853:
        if (!ok) {
            throw new Error('timed out while expanding, diff: ' + JSON.stringify(tests.collectDiff()));
        }
        r.addTestChainToRun('ctrlId', [
            tests.root.toTestItem(),
            tests.root.children.get('id-a').toTestItem(),
            tests.root.children.get('id-a').children.get('id-aa').toTestItem(),
        ]);
        r.addTestChainToRun('ctrlId', [
            tests.root.children.get('id-a').toTestItem(),
            tests.root.children.get('id-a').children.get('id-ab').toTestItem(),
        ]);
    });
    // ensureNoDisposablesAreLeakedInTestSuite(); todo@connor4312
    suite('LiveTestResult', () => {
        test('is empty if no tests are yet present', async () => {
            assert_1.default.deepStrictEqual(getLabelsIn(new TestLiveTestResult('foo', false, defaultOpts(['id-a'])).tests), []);
        });
        test('initially queues nothing', () => {
            assert_1.default.deepStrictEqual(getChangeSummary(), []);
        });
        test('initializes with the subtree of requested tests', () => {
            assert_1.default.deepStrictEqual(getLabelsIn(r.tests), ['a', 'aa', 'ab', 'root']);
        });
        test('initializes with valid counts', () => {
            const c = (0, testingStates_js_1.makeEmptyCounts)();
            c[testTypes_js_1.TestResultState.Unset] = 4;
            assert_1.default.deepStrictEqual(r.counts, c);
        });
        test('setAllToState', () => {
            changed.clear();
            r.setAllToStatePublic(testTypes_js_1.TestResultState.Queued, 't', (_, t) => t.item.label !== 'root');
            const c = (0, testingStates_js_1.makeEmptyCounts)();
            c[testTypes_js_1.TestResultState.Unset] = 1;
            c[testTypes_js_1.TestResultState.Queued] = 3;
            assert_1.default.deepStrictEqual(r.counts, c);
            r.setAllToStatePublic(testTypes_js_1.TestResultState.Failed, 't', (_, t) => t.item.label !== 'root');
            const c2 = (0, testingStates_js_1.makeEmptyCounts)();
            c2[testTypes_js_1.TestResultState.Unset] = 1;
            c2[testTypes_js_1.TestResultState.Failed] = 3;
            assert_1.default.deepStrictEqual(r.counts, c2);
            assert_1.default.deepStrictEqual(r.getStateById(new testId_js_1.TestId(['ctrlId', 'id-a']).toString())?.ownComputedState, testTypes_js_1.TestResultState.Failed);
            assert_1.default.deepStrictEqual(r.getStateById(new testId_js_1.TestId(['ctrlId', 'id-a']).toString())?.tasks[0].state, testTypes_js_1.TestResultState.Failed);
            assert_1.default.deepStrictEqual(getChangeSummary(), [
                { label: 'a', reason: testResult_js_1.TestResultItemChangeReason.OwnStateChange },
                { label: 'root', reason: testResult_js_1.TestResultItemChangeReason.ComputedStateChange },
                { label: 'aa', reason: testResult_js_1.TestResultItemChangeReason.OwnStateChange },
                { label: 'ab', reason: testResult_js_1.TestResultItemChangeReason.OwnStateChange },
                { label: 'a', reason: testResult_js_1.TestResultItemChangeReason.OwnStateChange },
                { label: 'root', reason: testResult_js_1.TestResultItemChangeReason.ComputedStateChange },
                { label: 'aa', reason: testResult_js_1.TestResultItemChangeReason.OwnStateChange },
                { label: 'ab', reason: testResult_js_1.TestResultItemChangeReason.OwnStateChange },
            ]);
        });
        test('updateState', () => {
            changed.clear();
            const testId = new testId_js_1.TestId(['ctrlId', 'id-a', 'id-aa']).toString();
            r.updateState(testId, 't', testTypes_js_1.TestResultState.Running);
            const c = (0, testingStates_js_1.makeEmptyCounts)();
            c[testTypes_js_1.TestResultState.Running] = 1;
            c[testTypes_js_1.TestResultState.Unset] = 3;
            assert_1.default.deepStrictEqual(r.counts, c);
            assert_1.default.deepStrictEqual(r.getStateById(testId)?.ownComputedState, testTypes_js_1.TestResultState.Running);
            // update computed state:
            assert_1.default.deepStrictEqual(r.getStateById(tests.root.id)?.computedState, testTypes_js_1.TestResultState.Running);
            assert_1.default.deepStrictEqual(getChangeSummary(), [
                { label: 'aa', reason: testResult_js_1.TestResultItemChangeReason.OwnStateChange },
                { label: 'a', reason: testResult_js_1.TestResultItemChangeReason.ComputedStateChange },
                { label: 'root', reason: testResult_js_1.TestResultItemChangeReason.ComputedStateChange },
            ]);
            r.updateState(testId, 't', testTypes_js_1.TestResultState.Passed);
            assert_1.default.deepStrictEqual(r.getStateById(testId)?.ownComputedState, testTypes_js_1.TestResultState.Passed);
            r.updateState(testId, 't', testTypes_js_1.TestResultState.Errored);
            assert_1.default.deepStrictEqual(r.getStateById(testId)?.ownComputedState, testTypes_js_1.TestResultState.Errored);
            r.updateState(testId, 't', testTypes_js_1.TestResultState.Passed);
            assert_1.default.deepStrictEqual(r.getStateById(testId)?.ownComputedState, testTypes_js_1.TestResultState.Errored);
        });
        test('ignores outside run', () => {
            changed.clear();
            r.updateState(new testId_js_1.TestId(['ctrlId', 'id-b']).toString(), 't', testTypes_js_1.TestResultState.Running);
            const c = (0, testingStates_js_1.makeEmptyCounts)();
            c[testTypes_js_1.TestResultState.Unset] = 4;
            assert_1.default.deepStrictEqual(r.counts, c);
            assert_1.default.deepStrictEqual(r.getStateById(new testId_js_1.TestId(['ctrlId', 'id-b']).toString()), undefined);
        });
        test('markComplete', () => {
            r.setAllToStatePublic(testTypes_js_1.TestResultState.Queued, 't', () => true);
            r.updateState(new testId_js_1.TestId(['ctrlId', 'id-a', 'id-aa']).toString(), 't', testTypes_js_1.TestResultState.Passed);
            changed.clear();
            r.markComplete();
            const c = (0, testingStates_js_1.makeEmptyCounts)();
            c[testTypes_js_1.TestResultState.Skipped] = 3;
            c[testTypes_js_1.TestResultState.Passed] = 1;
            assert_1.default.deepStrictEqual(r.counts, c);
            assert_1.default.deepStrictEqual(r.getStateById(tests.root.id)?.ownComputedState, testTypes_js_1.TestResultState.Skipped);
            assert_1.default.deepStrictEqual(r.getStateById(new testId_js_1.TestId(['ctrlId', 'id-a', 'id-aa']).toString())?.ownComputedState, testTypes_js_1.TestResultState.Passed);
        });
    });
    suite('service', () => {
        let storage;
        let results;
        class TestTestResultService extends testResultService_js_1.TestResultService {
            constructor() {
                super(...arguments);
                this.persistScheduler = (0, mock_js_1.upcastPartial)({ schedule: () => this.persistImmediately() });
            }
        }
        setup(() => {
            storage = ds.add(new testResultStorage_js_1.InMemoryResultStorage({
                asCanonicalUri(uri) {
                    return uri;
                },
            }, ds.add(new workbenchTestServices_js_1.TestStorageService()), new log_js_1.NullLogService()));
            results = ds.add(new TestTestResultService(new mockKeybindingService_js_1.MockContextKeyService(), storage, ds.add(new testProfileService_js_1.TestProfileService(new mockKeybindingService_js_1.MockContextKeyService(), ds.add(new workbenchTestServices_js_1.TestStorageService()))), telemetryUtils_js_1.NullTelemetryService));
        });
        test('pushes new result', () => {
            results.push(r);
            assert_1.default.deepStrictEqual(results.results, [r]);
        });
        test('serializes and re-hydrates', async () => {
            results.push(r);
            r.updateState(new testId_js_1.TestId(['ctrlId', 'id-a', 'id-aa']).toString(), 't', testTypes_js_1.TestResultState.Passed, 42);
            r.markComplete();
            await (0, async_js_1.timeout)(10); // allow persistImmediately async to happen
            results = ds.add(new testResultService_js_1.TestResultService(new mockKeybindingService_js_1.MockContextKeyService(), storage, ds.add(new testProfileService_js_1.TestProfileService(new mockKeybindingService_js_1.MockContextKeyService(), ds.add(new workbenchTestServices_js_1.TestStorageService()))), telemetryUtils_js_1.NullTelemetryService));
            assert_1.default.strictEqual(0, results.results.length);
            await (0, async_js_1.timeout)(10); // allow load promise to resolve
            assert_1.default.strictEqual(1, results.results.length);
            const [rehydrated, actual] = results.getStateById(tests.root.id);
            const expected = { ...r.getStateById(tests.root.id) };
            expected.item.uri = actual.item.uri;
            expected.item.children = undefined;
            expected.retired = true;
            delete expected.children;
            assert_1.default.deepStrictEqual(actual, { ...expected });
            assert_1.default.deepStrictEqual(rehydrated.counts, r.counts);
            assert_1.default.strictEqual(typeof rehydrated.completedAt, 'number');
        });
        test('clears results but keeps ongoing tests', async () => {
            results.push(r);
            r.markComplete();
            const r2 = results.push(new testResult_js_1.LiveTestResult('', false, defaultOpts([]), insertCounter++, telemetryUtils_js_1.NullTelemetryService));
            results.clear();
            assert_1.default.deepStrictEqual(results.results, [r2]);
        });
        test('keeps ongoing tests on top, restored order when done', async () => {
            results.push(r);
            const r2 = results.push(new testResult_js_1.LiveTestResult('', false, defaultOpts([]), insertCounter++, telemetryUtils_js_1.NullTelemetryService));
            assert_1.default.deepStrictEqual(results.results, [r2, r]);
            r2.markComplete();
            assert_1.default.deepStrictEqual(results.results, [r, r2]);
            r.markComplete();
            assert_1.default.deepStrictEqual(results.results, [r2, r]);
        });
        const makeHydrated = async (completedAt = 42, state = testTypes_js_1.TestResultState.Passed) => new testResult_js_1.HydratedTestResult({
            asCanonicalUri(uri) {
                return uri;
            },
        }, {
            completedAt,
            id: 'some-id',
            tasks: [{ id: 't', name: undefined, ctrlId: 'ctrl', hasCoverage: false }],
            name: 'hello world',
            request: defaultOpts([]),
            items: [{
                    ...(await (0, testStubs_js_1.getInitializedMainTestCollection)()).getNodeById(new testId_js_1.TestId(['ctrlId', 'id-a']).toString()),
                    tasks: [{ state, duration: 0, messages: [] }],
                    computedState: state,
                    ownComputedState: state,
                }]
        });
        test('pushes hydrated results', async () => {
            results.push(r);
            const hydrated = await makeHydrated();
            results.push(hydrated);
            assert_1.default.deepStrictEqual(results.results, [r, hydrated]);
        });
        test('inserts in correct order', async () => {
            results.push(r);
            const hydrated1 = await makeHydrated();
            results.push(hydrated1);
            assert_1.default.deepStrictEqual(results.results, [r, hydrated1]);
        });
        test('inserts in correct order 2', async () => {
            results.push(r);
            const hydrated1 = await makeHydrated();
            results.push(hydrated1);
            const hydrated2 = await makeHydrated(30);
            results.push(hydrated2);
            assert_1.default.deepStrictEqual(results.results, [r, hydrated1, hydrated2]);
        });
    });
    test('resultItemParents', function () {
        assert_1.default.deepStrictEqual([...(0, testResult_js_1.resultItemParents)(r, r.getStateById(new testId_js_1.TestId(['ctrlId', 'id-a', 'id-aa']).toString()))], [
            r.getStateById(new testId_js_1.TestId(['ctrlId', 'id-a', 'id-aa']).toString()),
            r.getStateById(new testId_js_1.TestId(['ctrlId', 'id-a']).toString()),
            r.getStateById(new testId_js_1.TestId(['ctrlId']).toString()),
        ]);
        assert_1.default.deepStrictEqual([...(0, testResult_js_1.resultItemParents)(r, r.getStateById(tests.root.id))], [
            r.getStateById(tests.root.id),
        ]);
    });
    suite('output controller', () => {
        test('reads live output ranges', async () => {
            const ctrl = new testResult_js_1.TaskRawOutput();
            ctrl.append(buffer_js_1.VSBuffer.fromString('12345'));
            ctrl.append(buffer_js_1.VSBuffer.fromString('67890'));
            ctrl.append(buffer_js_1.VSBuffer.fromString('12345'));
            ctrl.append(buffer_js_1.VSBuffer.fromString('67890'));
            assert_1.default.deepStrictEqual(ctrl.getRange(0, 5), buffer_js_1.VSBuffer.fromString('12345'));
            assert_1.default.deepStrictEqual(ctrl.getRange(5, 5), buffer_js_1.VSBuffer.fromString('67890'));
            assert_1.default.deepStrictEqual(ctrl.getRange(7, 6), buffer_js_1.VSBuffer.fromString('890123'));
            assert_1.default.deepStrictEqual(ctrl.getRange(15, 5), buffer_js_1.VSBuffer.fromString('67890'));
            assert_1.default.deepStrictEqual(ctrl.getRange(15, 10), buffer_js_1.VSBuffer.fromString('67890'));
        });
        test('corrects offsets for marked ranges', async () => {
            const ctrl = new testResult_js_1.TaskRawOutput();
            const a1 = ctrl.append(buffer_js_1.VSBuffer.fromString('12345'), 1);
            const a2 = ctrl.append(buffer_js_1.VSBuffer.fromString('67890'), 1234);
            const a3 = ctrl.append(buffer_js_1.VSBuffer.fromString('with new line\r\n'), 4);
            assert_1.default.deepStrictEqual(ctrl.getRange(a1.offset, a1.length), buffer_js_1.VSBuffer.fromString('\x1b]633;SetMark;Id=s1;Hidden\x0712345\x1b]633;SetMark;Id=e1;Hidden\x07'));
            assert_1.default.deepStrictEqual(ctrl.getRange(a2.offset, a2.length), buffer_js_1.VSBuffer.fromString('\x1b]633;SetMark;Id=s1234;Hidden\x0767890\x1b]633;SetMark;Id=e1234;Hidden\x07'));
            assert_1.default.deepStrictEqual(ctrl.getRange(a3.offset, a3.length), buffer_js_1.VSBuffer.fromString('\x1b]633;SetMark;Id=s4;Hidden\x07with new line\x1b]633;SetMark;Id=e4;Hidden\x07\r\n'));
        });
    });
});
