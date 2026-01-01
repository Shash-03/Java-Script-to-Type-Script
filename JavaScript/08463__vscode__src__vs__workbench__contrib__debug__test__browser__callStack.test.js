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
exports.createTestSession = createTestSession;
const assert_1 = __importDefault(require("assert"));
const sinon = __importStar(require("sinon"));
const themables_js_1 = require("../../../../../base/common/themables.js");
const uint_js_1 = require("../../../../../base/common/uint.js");
const uuid_js_1 = require("../../../../../base/common/uuid.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const range_js_1 = require("../../../../../editor/common/core/range.js");
const testAccessibilityService_js_1 = require("../../../../../platform/accessibility/test/common/testAccessibilityService.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const callStackEditorContribution_js_1 = require("../../browser/callStackEditorContribution.js");
const callStackView_js_1 = require("../../browser/callStackView.js");
const debugIcons_js_1 = require("../../browser/debugIcons.js");
const debugService_js_1 = require("../../browser/debugService.js");
const debugSession_js_1 = require("../../browser/debugSession.js");
const debug_js_1 = require("../../common/debug.js");
const debugModel_js_1 = require("../../common/debugModel.js");
const debugSource_js_1 = require("../../common/debugSource.js");
const mockDebug_js_1 = require("../common/mockDebug.js");
const mockDebugModel_js_1 = require("./mockDebugModel.js");
const mockWorkspaceContextService = (0, mock_js_1.upcastDeepPartial)({
    getWorkspace: () => {
        return {
            folders: []
        };
    }
});
function createTestSession(model, name = 'mockSession', options) {
    return new debugSession_js_1.DebugSession((0, uuid_js_1.generateUuid)(), { resolved: { name, type: 'node', request: 'launch' }, unresolved: undefined }, undefined, model, options, {
        getViewModel() {
            return {
                updateViews() {
                    // noop
                }
            };
        }
    }, undefined, undefined, new testConfigurationService_js_1.TestConfigurationService({ debug: { console: { collapseIdenticalLines: true } } }), undefined, mockWorkspaceContextService, undefined, undefined, undefined, mockDebugModel_js_1.mockUriIdentityService, new instantiationServiceMock_js_1.TestInstantiationService(), undefined, undefined, new log_js_1.NullLogService(), undefined, undefined, new testAccessibilityService_js_1.TestAccessibilityService());
}
function createTwoStackFrames(session) {
    const thread = new class extends debugModel_js_1.Thread {
        getCallStack() {
            return [firstStackFrame, secondStackFrame];
        }
    }(session, 'mockthread', 1);
    const firstSource = new debugSource_js_1.Source({
        name: 'internalModule.js',
        path: 'a/b/c/d/internalModule.js',
        sourceReference: 10,
    }, 'aDebugSessionId', mockDebugModel_js_1.mockUriIdentityService, new log_js_1.NullLogService());
    const secondSource = new debugSource_js_1.Source({
        name: 'internalModule.js',
        path: 'z/x/c/d/internalModule.js',
        sourceReference: 11,
    }, 'aDebugSessionId', mockDebugModel_js_1.mockUriIdentityService, new log_js_1.NullLogService());
    const firstStackFrame = new debugModel_js_1.StackFrame(thread, 0, firstSource, 'app.js', 'normal', { startLineNumber: 1, startColumn: 2, endLineNumber: 1, endColumn: 10 }, 0, true);
    const secondStackFrame = new debugModel_js_1.StackFrame(thread, 1, secondSource, 'app2.js', 'normal', { startLineNumber: 1, startColumn: 2, endLineNumber: 1, endColumn: 10 }, 1, true);
    return { firstStackFrame, secondStackFrame };
}
suite('Debug - CallStack', () => {
    let model;
    let mockRawSession;
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        model = (0, mockDebugModel_js_1.createMockDebugModel)(disposables);
        mockRawSession = new mockDebug_js_1.MockRawSession();
    });
    teardown(() => {
        sinon.restore();
    });
    // Threads
    test('threads simple', () => {
        const threadId = 1;
        const threadName = 'firstThread';
        const session = createTestSession(model);
        disposables.add(session);
        model.addSession(session);
        assert_1.default.strictEqual(model.getSessions(true).length, 1);
        model.rawUpdate({
            sessionId: session.getId(),
            threads: [{
                    id: threadId,
                    name: threadName
                }]
        });
        assert_1.default.strictEqual(session.getThread(threadId).name, threadName);
        model.clearThreads(session.getId(), true);
        assert_1.default.strictEqual(session.getThread(threadId), undefined);
        assert_1.default.strictEqual(model.getSessions(true).length, 1);
    });
    test('threads multiple with allThreadsStopped', async () => {
        const threadId1 = 1;
        const threadName1 = 'firstThread';
        const threadId2 = 2;
        const threadName2 = 'secondThread';
        const stoppedReason = 'breakpoint';
        // Add the threads
        const session = createTestSession(model);
        disposables.add(session);
        model.addSession(session);
        session.raw = (0, mock_js_1.upcastPartial)(mockRawSession);
        model.rawUpdate({
            sessionId: session.getId(),
            threads: [{
                    id: threadId1,
                    name: threadName1
                }]
        });
        // Stopped event with all threads stopped
        model.rawUpdate({
            sessionId: session.getId(),
            threads: [{
                    id: threadId1,
                    name: threadName1
                }, {
                    id: threadId2,
                    name: threadName2
                }],
            stoppedDetails: {
                reason: stoppedReason,
                threadId: 1,
                allThreadsStopped: true
            },
        });
        const thread1 = session.getThread(threadId1);
        const thread2 = session.getThread(threadId2);
        // at the beginning, callstacks are obtainable but not available
        assert_1.default.strictEqual(session.getAllThreads().length, 2);
        assert_1.default.strictEqual(thread1.name, threadName1);
        assert_1.default.strictEqual(thread1.stopped, true);
        assert_1.default.strictEqual(thread1.getCallStack().length, 0);
        assert_1.default.strictEqual(thread1.stoppedDetails.reason, stoppedReason);
        assert_1.default.strictEqual(thread2.name, threadName2);
        assert_1.default.strictEqual(thread2.stopped, true);
        assert_1.default.strictEqual(thread2.getCallStack().length, 0);
        assert_1.default.strictEqual(thread2.stoppedDetails.reason, undefined);
        // after calling getCallStack, the callstack becomes available
        // and results in a request for the callstack in the debug adapter
        await thread1.fetchCallStack();
        assert_1.default.notStrictEqual(thread1.getCallStack().length, 0);
        await thread2.fetchCallStack();
        assert_1.default.notStrictEqual(thread2.getCallStack().length, 0);
        // calling multiple times getCallStack doesn't result in multiple calls
        // to the debug adapter
        await thread1.fetchCallStack();
        await thread2.fetchCallStack();
        // clearing the callstack results in the callstack not being available
        thread1.clearCallStack();
        assert_1.default.strictEqual(thread1.stopped, true);
        assert_1.default.strictEqual(thread1.getCallStack().length, 0);
        thread2.clearCallStack();
        assert_1.default.strictEqual(thread2.stopped, true);
        assert_1.default.strictEqual(thread2.getCallStack().length, 0);
        model.clearThreads(session.getId(), true);
        assert_1.default.strictEqual(session.getThread(threadId1), undefined);
        assert_1.default.strictEqual(session.getThread(threadId2), undefined);
        assert_1.default.strictEqual(session.getAllThreads().length, 0);
    });
    test('allThreadsStopped in multiple events', async () => {
        const threadId1 = 1;
        const threadName1 = 'firstThread';
        const threadId2 = 2;
        const threadName2 = 'secondThread';
        const stoppedReason = 'breakpoint';
        // Add the threads
        const session = createTestSession(model);
        disposables.add(session);
        model.addSession(session);
        session.raw = (0, mock_js_1.upcastPartial)(mockRawSession);
        // Stopped event with all threads stopped
        model.rawUpdate({
            sessionId: session.getId(),
            threads: [{
                    id: threadId1,
                    name: threadName1
                }, {
                    id: threadId2,
                    name: threadName2
                }],
            stoppedDetails: {
                reason: stoppedReason,
                threadId: threadId1,
                allThreadsStopped: true
            },
        });
        model.rawUpdate({
            sessionId: session.getId(),
            threads: [{
                    id: threadId1,
                    name: threadName1
                }, {
                    id: threadId2,
                    name: threadName2
                }],
            stoppedDetails: {
                reason: stoppedReason,
                threadId: threadId2,
                allThreadsStopped: true
            },
        });
        const thread1 = session.getThread(threadId1);
        const thread2 = session.getThread(threadId2);
        assert_1.default.strictEqual(thread1.stoppedDetails?.reason, stoppedReason);
        assert_1.default.strictEqual(thread2.stoppedDetails?.reason, stoppedReason);
    });
    test('threads multiple without allThreadsStopped', async () => {
        const sessionStub = sinon.spy(mockRawSession, 'stackTrace');
        const stoppedThreadId = 1;
        const stoppedThreadName = 'stoppedThread';
        const runningThreadId = 2;
        const runningThreadName = 'runningThread';
        const stoppedReason = 'breakpoint';
        const session = createTestSession(model);
        disposables.add(session);
        model.addSession(session);
        session.raw = (0, mock_js_1.upcastPartial)(mockRawSession);
        // Add the threads
        model.rawUpdate({
            sessionId: session.getId(),
            threads: [{
                    id: stoppedThreadId,
                    name: stoppedThreadName
                }]
        });
        // Stopped event with only one thread stopped
        model.rawUpdate({
            sessionId: session.getId(),
            threads: [{
                    id: 1,
                    name: stoppedThreadName
                }, {
                    id: runningThreadId,
                    name: runningThreadName
                }],
            stoppedDetails: {
                reason: stoppedReason,
                threadId: 1,
                allThreadsStopped: false
            }
        });
        const stoppedThread = session.getThread(stoppedThreadId);
        const runningThread = session.getThread(runningThreadId);
        // the callstack for the stopped thread is obtainable but not available
        // the callstack for the running thread is not obtainable nor available
        assert_1.default.strictEqual(stoppedThread.name, stoppedThreadName);
        assert_1.default.strictEqual(stoppedThread.stopped, true);
        assert_1.default.strictEqual(session.getAllThreads().length, 2);
        assert_1.default.strictEqual(stoppedThread.getCallStack().length, 0);
        assert_1.default.strictEqual(stoppedThread.stoppedDetails.reason, stoppedReason);
        assert_1.default.strictEqual(runningThread.name, runningThreadName);
        assert_1.default.strictEqual(runningThread.stopped, false);
        assert_1.default.strictEqual(runningThread.getCallStack().length, 0);
        assert_1.default.strictEqual(runningThread.stoppedDetails, undefined);
        // after calling getCallStack, the callstack becomes available
        // and results in a request for the callstack in the debug adapter
        await stoppedThread.fetchCallStack();
        assert_1.default.notStrictEqual(stoppedThread.getCallStack().length, 0);
        assert_1.default.strictEqual(runningThread.getCallStack().length, 0);
        assert_1.default.strictEqual(sessionStub.callCount, 1);
        // calling getCallStack on the running thread returns empty array
        // and does not return in a request for the callstack in the debug
        // adapter
        await runningThread.fetchCallStack();
        assert_1.default.strictEqual(runningThread.getCallStack().length, 0);
        assert_1.default.strictEqual(sessionStub.callCount, 1);
        // clearing the callstack results in the callstack not being available
        stoppedThread.clearCallStack();
        assert_1.default.strictEqual(stoppedThread.stopped, true);
        assert_1.default.strictEqual(stoppedThread.getCallStack().length, 0);
        model.clearThreads(session.getId(), true);
        assert_1.default.strictEqual(session.getThread(stoppedThreadId), undefined);
        assert_1.default.strictEqual(session.getThread(runningThreadId), undefined);
        assert_1.default.strictEqual(session.getAllThreads().length, 0);
    });
    test('stack frame get specific source name', () => {
        const session = createTestSession(model);
        disposables.add(session);
        model.addSession(session);
        const { firstStackFrame, secondStackFrame } = createTwoStackFrames(session);
        assert_1.default.strictEqual((0, callStackView_js_1.getSpecificSourceName)(firstStackFrame), '.../b/c/d/internalModule.js');
        assert_1.default.strictEqual((0, callStackView_js_1.getSpecificSourceName)(secondStackFrame), '.../x/c/d/internalModule.js');
    });
    test('stack frame toString()', () => {
        const session = createTestSession(model);
        disposables.add(session);
        const thread = new debugModel_js_1.Thread(session, 'mockthread', 1);
        const firstSource = new debugSource_js_1.Source({
            name: 'internalModule.js',
            path: 'a/b/c/d/internalModule.js',
            sourceReference: 10,
        }, 'aDebugSessionId', mockDebugModel_js_1.mockUriIdentityService, new log_js_1.NullLogService());
        const stackFrame = new debugModel_js_1.StackFrame(thread, 1, firstSource, 'app', 'normal', { startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 10 }, 1, true);
        assert_1.default.strictEqual(stackFrame.toString(), 'app (internalModule.js:1)');
        const secondSource = new debugSource_js_1.Source(undefined, 'aDebugSessionId', mockDebugModel_js_1.mockUriIdentityService, new log_js_1.NullLogService());
        const stackFrame2 = new debugModel_js_1.StackFrame(thread, 2, secondSource, 'module', 'normal', { startLineNumber: undefined, startColumn: undefined, endLineNumber: undefined, endColumn: undefined }, 2, true);
        assert_1.default.strictEqual(stackFrame2.toString(), 'module');
    });
    test('debug child sessions are added in correct order', () => {
        const session = disposables.add(createTestSession(model));
        model.addSession(session);
        const secondSession = disposables.add(createTestSession(model, 'mockSession2'));
        model.addSession(secondSession);
        const firstChild = disposables.add(createTestSession(model, 'firstChild', { parentSession: session }));
        model.addSession(firstChild);
        const secondChild = disposables.add(createTestSession(model, 'secondChild', { parentSession: session }));
        model.addSession(secondChild);
        const thirdSession = disposables.add(createTestSession(model, 'mockSession3'));
        model.addSession(thirdSession);
        const anotherChild = disposables.add(createTestSession(model, 'secondChild', { parentSession: secondSession }));
        model.addSession(anotherChild);
        const sessions = model.getSessions();
        assert_1.default.strictEqual(sessions[0].getId(), session.getId());
        assert_1.default.strictEqual(sessions[1].getId(), firstChild.getId());
        assert_1.default.strictEqual(sessions[2].getId(), secondChild.getId());
        assert_1.default.strictEqual(sessions[3].getId(), secondSession.getId());
        assert_1.default.strictEqual(sessions[4].getId(), anotherChild.getId());
        assert_1.default.strictEqual(sessions[5].getId(), thirdSession.getId());
    });
    test('decorations', () => {
        const session = createTestSession(model);
        disposables.add(session);
        model.addSession(session);
        const { firstStackFrame, secondStackFrame } = createTwoStackFrames(session);
        let decorations = (0, callStackEditorContribution_js_1.createDecorationsForStackFrame)(firstStackFrame, true, false);
        assert_1.default.strictEqual(decorations.length, 3);
        assert_1.default.deepStrictEqual(decorations[0].range, new range_js_1.Range(1, 2, 1, 3));
        assert_1.default.strictEqual(decorations[0].options.glyphMarginClassName, themables_js_1.ThemeIcon.asClassName(debugIcons_js_1.debugStackframe));
        assert_1.default.deepStrictEqual(decorations[1].range, new range_js_1.Range(1, 2, 1, uint_js_1.Constants.MAX_SAFE_SMALL_INTEGER));
        assert_1.default.strictEqual(decorations[1].options.className, 'debug-top-stack-frame-line');
        assert_1.default.strictEqual(decorations[1].options.isWholeLine, true);
        decorations = (0, callStackEditorContribution_js_1.createDecorationsForStackFrame)(secondStackFrame, true, false);
        assert_1.default.strictEqual(decorations.length, 2);
        assert_1.default.deepStrictEqual(decorations[0].range, new range_js_1.Range(1, 2, 1, 3));
        assert_1.default.strictEqual(decorations[0].options.glyphMarginClassName, themables_js_1.ThemeIcon.asClassName(debugIcons_js_1.debugStackframeFocused));
        assert_1.default.deepStrictEqual(decorations[1].range, new range_js_1.Range(1, 2, 1, uint_js_1.Constants.MAX_SAFE_SMALL_INTEGER));
        assert_1.default.strictEqual(decorations[1].options.className, 'debug-focused-stack-frame-line');
        assert_1.default.strictEqual(decorations[1].options.isWholeLine, true);
        decorations = (0, callStackEditorContribution_js_1.createDecorationsForStackFrame)(firstStackFrame, true, false);
        assert_1.default.strictEqual(decorations.length, 3);
        assert_1.default.deepStrictEqual(decorations[0].range, new range_js_1.Range(1, 2, 1, 3));
        assert_1.default.strictEqual(decorations[0].options.glyphMarginClassName, themables_js_1.ThemeIcon.asClassName(debugIcons_js_1.debugStackframe));
        assert_1.default.deepStrictEqual(decorations[1].range, new range_js_1.Range(1, 2, 1, uint_js_1.Constants.MAX_SAFE_SMALL_INTEGER));
        assert_1.default.strictEqual(decorations[1].options.className, 'debug-top-stack-frame-line');
        assert_1.default.strictEqual(decorations[1].options.isWholeLine, true);
        // Inline decoration gets rendered in this case
        assert_1.default.strictEqual(decorations[2].options.before?.inlineClassName, 'debug-top-stack-frame-column');
        assert_1.default.deepStrictEqual(decorations[2].range, new range_js_1.Range(1, 2, 1, uint_js_1.Constants.MAX_SAFE_SMALL_INTEGER));
    });
    test('contexts', () => {
        const session = createTestSession(model);
        disposables.add(session);
        model.addSession(session);
        const { firstStackFrame, secondStackFrame } = createTwoStackFrames(session);
        let context = (0, callStackView_js_1.getContext)(firstStackFrame);
        assert_1.default.strictEqual(context?.sessionId, firstStackFrame.thread.session.getId());
        assert_1.default.strictEqual(context?.threadId, firstStackFrame.thread.getId());
        assert_1.default.strictEqual(context?.frameId, firstStackFrame.getId());
        context = (0, callStackView_js_1.getContext)(secondStackFrame.thread);
        assert_1.default.strictEqual(context?.sessionId, secondStackFrame.thread.session.getId());
        assert_1.default.strictEqual(context?.threadId, secondStackFrame.thread.getId());
        assert_1.default.strictEqual(context?.frameId, undefined);
        context = (0, callStackView_js_1.getContext)(session);
        assert_1.default.strictEqual(context?.sessionId, session.getId());
        assert_1.default.strictEqual(context?.threadId, undefined);
        assert_1.default.strictEqual(context?.frameId, undefined);
        let contributedContext = (0, callStackView_js_1.getContextForContributedActions)(firstStackFrame);
        assert_1.default.strictEqual(contributedContext, firstStackFrame.source.raw.path);
        contributedContext = (0, callStackView_js_1.getContextForContributedActions)(firstStackFrame.thread);
        assert_1.default.strictEqual(contributedContext, firstStackFrame.thread.threadId);
        contributedContext = (0, callStackView_js_1.getContextForContributedActions)(session);
        assert_1.default.strictEqual(contributedContext, session.getId());
    });
    test('focusStackFrameThreadAndSession', () => {
        const threadId1 = 1;
        const threadName1 = 'firstThread';
        const threadId2 = 2;
        const threadName2 = 'secondThread';
        const stoppedReason = 'breakpoint';
        // Add the threads
        const session = new class extends debugSession_js_1.DebugSession {
            get state() {
                return debug_js_1.State.Stopped;
            }
        }((0, uuid_js_1.generateUuid)(), { resolved: { name: 'stoppedSession', type: 'node', request: 'launch' }, unresolved: undefined }, undefined, model, undefined, undefined, undefined, undefined, undefined, undefined, mockWorkspaceContextService, undefined, undefined, undefined, mockDebugModel_js_1.mockUriIdentityService, new instantiationServiceMock_js_1.TestInstantiationService(), undefined, undefined, new log_js_1.NullLogService(), undefined, undefined, new testAccessibilityService_js_1.TestAccessibilityService());
        disposables.add(session);
        const runningSession = createTestSession(model);
        disposables.add(runningSession);
        model.addSession(runningSession);
        model.addSession(session);
        session.raw = (0, mock_js_1.upcastPartial)(mockRawSession);
        model.rawUpdate({
            sessionId: session.getId(),
            threads: [{
                    id: threadId1,
                    name: threadName1
                }]
        });
        // Stopped event with all threads stopped
        model.rawUpdate({
            sessionId: session.getId(),
            threads: [{
                    id: threadId1,
                    name: threadName1
                }, {
                    id: threadId2,
                    name: threadName2
                }],
            stoppedDetails: {
                reason: stoppedReason,
                threadId: 1,
                allThreadsStopped: true
            },
        });
        const thread = session.getThread(threadId1);
        const runningThread = session.getThread(threadId2);
        let toFocus = (0, debugService_js_1.getStackFrameThreadAndSessionToFocus)(model, undefined);
        // Verify stopped session and stopped thread get focused
        assert_1.default.deepStrictEqual(toFocus, { stackFrame: undefined, thread: thread, session: session });
        toFocus = (0, debugService_js_1.getStackFrameThreadAndSessionToFocus)(model, undefined, undefined, runningSession);
        assert_1.default.deepStrictEqual(toFocus, { stackFrame: undefined, thread: undefined, session: runningSession });
        toFocus = (0, debugService_js_1.getStackFrameThreadAndSessionToFocus)(model, undefined, thread);
        assert_1.default.deepStrictEqual(toFocus, { stackFrame: undefined, thread: thread, session: session });
        toFocus = (0, debugService_js_1.getStackFrameThreadAndSessionToFocus)(model, undefined, runningThread);
        assert_1.default.deepStrictEqual(toFocus, { stackFrame: undefined, thread: runningThread, session: session });
        const stackFrame = new debugModel_js_1.StackFrame(thread, 5, undefined, 'stackframename2', undefined, undefined, 1, true);
        toFocus = (0, debugService_js_1.getStackFrameThreadAndSessionToFocus)(model, stackFrame);
        assert_1.default.deepStrictEqual(toFocus, { stackFrame: stackFrame, thread: thread, session: session });
    });
});
