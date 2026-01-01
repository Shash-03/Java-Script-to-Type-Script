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
Object.defineProperty(exports, "__esModule", { value: true });
exports.STEP_OVER_LABEL = exports.RESTART_LABEL = exports.DEBUG_COMMAND_CATEGORY = exports.ATTACH_TO_CURRENT_CODE_RENDERER = exports.TOGGLE_EXCEPTION_BREAKPOINTS_ID = exports.BREAK_WHEN_VALUE_IS_READ_ID = exports.BREAK_WHEN_VALUE_IS_ACCESSED_ID = exports.BREAK_WHEN_VALUE_CHANGES_ID = exports.COPY_VALUE_ID = exports.COPY_EVALUATE_PATH_ID = exports.ADD_TO_WATCH_ID = exports.CALLSTACK_DOWN_ID = exports.CALLSTACK_UP_ID = exports.CALLSTACK_BOTTOM_ID = exports.CALLSTACK_TOP_ID = exports.SHOW_LOADED_SCRIPTS_ID = exports.PREV_DEBUG_CONSOLE_ID = exports.NEXT_DEBUG_CONSOLE_ID = exports.REMOVE_EXPRESSION_COMMAND_ID = exports.SET_EXPRESSION_COMMAND_ID = exports.COPY_WATCH_EXPRESSION_COMMAND_ID = exports.EDIT_EXPRESSION_COMMAND_ID = exports.DEBUG_RUN_COMMAND_ID = exports.DEBUG_START_COMMAND_ID = exports.DEBUG_CONFIGURE_COMMAND_ID = exports.SELECT_DEBUG_SESSION_ID = exports.SELECT_DEBUG_CONSOLE_ID = exports.SELECT_AND_START_ID = exports.FOCUS_SESSION_ID = exports.JUMP_TO_CURSOR_ID = exports.FOCUS_REPL_ID = exports.CONTINUE_ID = exports.RESTART_FRAME_ID = exports.STOP_ID = exports.DISCONNECT_AND_SUSPEND_ID = exports.DISCONNECT_ID = exports.PAUSE_ID = exports.STEP_OUT_ID = exports.STEP_INTO_TARGET_ID = exports.STEP_INTO_ID = exports.STEP_OVER_ID = exports.TERMINATE_THREAD_ID = exports.RESTART_SESSION_ID = exports.STEP_BACK_ID = exports.REVERSE_CONTINUE_ID = exports.COPY_STACK_TRACE_ID = exports.TOGGLE_INLINE_BREAKPOINT_ID = exports.TOGGLE_BREAKPOINT_ID = exports.COPY_ADDRESS_ID = exports.ADD_CONFIGURATION_ID = void 0;
exports.DEBUG_CONSOLE_QUICK_ACCESS_PREFIX = exports.DEBUG_QUICK_ACCESS_PREFIX = exports.SELECT_DEBUG_SESSION_LABEL = exports.SELECT_DEBUG_CONSOLE_LABEL = exports.ADD_TO_WATCH_LABEL = exports.COPY_ADDRESS_LABEL = exports.COPY_VALUE_LABEL = exports.COPY_EVALUATE_PATH_LABEL = exports.CALLSTACK_DOWN_LABEL = exports.CALLSTACK_UP_LABEL = exports.CALLSTACK_BOTTOM_LABEL = exports.CALLSTACK_TOP_LABEL = exports.OPEN_LOADED_SCRIPTS_LABEL = exports.PREV_DEBUG_CONSOLE_LABEL = exports.NEXT_DEBUG_CONSOLE_LABEL = exports.DEBUG_RUN_LABEL = exports.DEBUG_START_LABEL = exports.DEBUG_CONFIGURE_LABEL = exports.SELECT_AND_START_LABEL = exports.FOCUS_SESSION_LABEL = exports.CONTINUE_LABEL = exports.STOP_LABEL = exports.DISCONNECT_AND_SUSPEND_LABEL = exports.DISCONNECT_LABEL = exports.PAUSE_LABEL = exports.STEP_OUT_LABEL = exports.STEP_INTO_TARGET_LABEL = exports.STEP_INTO_LABEL = void 0;
exports.setDataBreakpointInfoResponse = setDataBreakpointInfoResponse;
const dom_js_1 = require("../../../../base/browser/dom.js");
const listWidget_js_1 = require("../../../../base/browser/ui/list/listWidget.js");
const window_js_1 = require("../../../../base/browser/window.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const objects_js_1 = require("../../../../base/common/objects.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const editorBrowser_js_1 = require("../../../../editor/browser/editorBrowser.js");
const editorContextKeys_js_1 = require("../../../../editor/common/editorContextKeys.js");
const textResourceConfiguration_js_1 = require("../../../../editor/common/services/textResourceConfiguration.js");
const nls = __importStar(require("../../../../nls.js"));
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const clipboardService_js_1 = require("../../../../platform/clipboard/common/clipboardService.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const contextkeys_js_1 = require("../../../../platform/contextkey/common/contextkeys.js");
const extensionHostDebug_js_1 = require("../../../../platform/debug/common/extensionHostDebug.js");
const environment_js_1 = require("../../../../platform/environment/common/environment.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const listService_js_1 = require("../../../../platform/list/browser/listService.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const contextkeys_js_2 = require("../../../common/contextkeys.js");
const views_js_1 = require("../../../common/views.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const panecomposite_js_1 = require("../../../services/panecomposite/browser/panecomposite.js");
const viewsService_js_1 = require("../../../services/views/common/viewsService.js");
const chatContextKeys_js_1 = require("../../chat/common/actions/chatContextKeys.js");
const extensions_js_1 = require("../../extensions/common/extensions.js");
const files_js_1 = require("../../files/common/files.js");
const debug_js_1 = require("../common/debug.js");
const debugModel_js_1 = require("../common/debugModel.js");
const debugUtils_js_1 = require("../common/debugUtils.js");
const loadedScriptsPicker_js_1 = require("../common/loadedScriptsPicker.js");
const breakpointsView_js_1 = require("./breakpointsView.js");
const debugSessionPicker_js_1 = require("./debugSessionPicker.js");
exports.ADD_CONFIGURATION_ID = 'debug.addConfiguration';
exports.COPY_ADDRESS_ID = 'editor.debug.action.copyAddress';
exports.TOGGLE_BREAKPOINT_ID = 'editor.debug.action.toggleBreakpoint';
exports.TOGGLE_INLINE_BREAKPOINT_ID = 'editor.debug.action.toggleInlineBreakpoint';
exports.COPY_STACK_TRACE_ID = 'debug.copyStackTrace';
exports.REVERSE_CONTINUE_ID = 'workbench.action.debug.reverseContinue';
exports.STEP_BACK_ID = 'workbench.action.debug.stepBack';
exports.RESTART_SESSION_ID = 'workbench.action.debug.restart';
exports.TERMINATE_THREAD_ID = 'workbench.action.debug.terminateThread';
exports.STEP_OVER_ID = 'workbench.action.debug.stepOver';
exports.STEP_INTO_ID = 'workbench.action.debug.stepInto';
exports.STEP_INTO_TARGET_ID = 'workbench.action.debug.stepIntoTarget';
exports.STEP_OUT_ID = 'workbench.action.debug.stepOut';
exports.PAUSE_ID = 'workbench.action.debug.pause';
exports.DISCONNECT_ID = 'workbench.action.debug.disconnect';
exports.DISCONNECT_AND_SUSPEND_ID = 'workbench.action.debug.disconnectAndSuspend';
exports.STOP_ID = 'workbench.action.debug.stop';
exports.RESTART_FRAME_ID = 'workbench.action.debug.restartFrame';
exports.CONTINUE_ID = 'workbench.action.debug.continue';
exports.FOCUS_REPL_ID = 'workbench.debug.action.focusRepl';
exports.JUMP_TO_CURSOR_ID = 'debug.jumpToCursor';
exports.FOCUS_SESSION_ID = 'workbench.action.debug.focusProcess';
exports.SELECT_AND_START_ID = 'workbench.action.debug.selectandstart';
exports.SELECT_DEBUG_CONSOLE_ID = 'workbench.action.debug.selectDebugConsole';
exports.SELECT_DEBUG_SESSION_ID = 'workbench.action.debug.selectDebugSession';
exports.DEBUG_CONFIGURE_COMMAND_ID = 'workbench.action.debug.configure';
exports.DEBUG_START_COMMAND_ID = 'workbench.action.debug.start';
exports.DEBUG_RUN_COMMAND_ID = 'workbench.action.debug.run';
exports.EDIT_EXPRESSION_COMMAND_ID = 'debug.renameWatchExpression';
exports.COPY_WATCH_EXPRESSION_COMMAND_ID = 'debug.copyWatchExpression';
exports.SET_EXPRESSION_COMMAND_ID = 'debug.setWatchExpression';
exports.REMOVE_EXPRESSION_COMMAND_ID = 'debug.removeWatchExpression';
exports.NEXT_DEBUG_CONSOLE_ID = 'workbench.action.debug.nextConsole';
exports.PREV_DEBUG_CONSOLE_ID = 'workbench.action.debug.prevConsole';
exports.SHOW_LOADED_SCRIPTS_ID = 'workbench.action.debug.showLoadedScripts';
exports.CALLSTACK_TOP_ID = 'workbench.action.debug.callStackTop';
exports.CALLSTACK_BOTTOM_ID = 'workbench.action.debug.callStackBottom';
exports.CALLSTACK_UP_ID = 'workbench.action.debug.callStackUp';
exports.CALLSTACK_DOWN_ID = 'workbench.action.debug.callStackDown';
exports.ADD_TO_WATCH_ID = 'debug.addToWatchExpressions';
exports.COPY_EVALUATE_PATH_ID = 'debug.copyEvaluatePath';
exports.COPY_VALUE_ID = 'workbench.debug.viewlet.action.copyValue';
exports.BREAK_WHEN_VALUE_CHANGES_ID = 'debug.breakWhenValueChanges';
exports.BREAK_WHEN_VALUE_IS_ACCESSED_ID = 'debug.breakWhenValueIsAccessed';
exports.BREAK_WHEN_VALUE_IS_READ_ID = 'debug.breakWhenValueIsRead';
exports.TOGGLE_EXCEPTION_BREAKPOINTS_ID = 'debug.toggleExceptionBreakpoints';
exports.ATTACH_TO_CURRENT_CODE_RENDERER = 'debug.attachToCurrentCodeRenderer';
exports.DEBUG_COMMAND_CATEGORY = nls.localize2('debug', 'Debug');
exports.RESTART_LABEL = nls.localize2('restartDebug', "Restart");
exports.STEP_OVER_LABEL = nls.localize2('stepOverDebug', "Step Over");
exports.STEP_INTO_LABEL = nls.localize2('stepIntoDebug', "Step Into");
exports.STEP_INTO_TARGET_LABEL = nls.localize2('stepIntoTargetDebug', "Step Into Target");
exports.STEP_OUT_LABEL = nls.localize2('stepOutDebug', "Step Out");
exports.PAUSE_LABEL = nls.localize2('pauseDebug', "Pause");
exports.DISCONNECT_LABEL = nls.localize2('disconnect', "Disconnect");
exports.DISCONNECT_AND_SUSPEND_LABEL = nls.localize2('disconnectSuspend', "Disconnect and Suspend");
exports.STOP_LABEL = nls.localize2('stop', "Stop");
exports.CONTINUE_LABEL = nls.localize2('continueDebug', "Continue");
exports.FOCUS_SESSION_LABEL = nls.localize2('focusSession', "Focus Session");
exports.SELECT_AND_START_LABEL = nls.localize2('selectAndStartDebugging', "Select and Start Debugging");
exports.DEBUG_CONFIGURE_LABEL = nls.localize('openLaunchJson', "Open '{0}'", 'launch.json');
exports.DEBUG_START_LABEL = nls.localize2('startDebug', "Start Debugging");
exports.DEBUG_RUN_LABEL = nls.localize2('startWithoutDebugging', "Start Without Debugging");
exports.NEXT_DEBUG_CONSOLE_LABEL = nls.localize2('nextDebugConsole', "Focus Next Debug Console");
exports.PREV_DEBUG_CONSOLE_LABEL = nls.localize2('prevDebugConsole', "Focus Previous Debug Console");
exports.OPEN_LOADED_SCRIPTS_LABEL = nls.localize2('openLoadedScript', "Open Loaded Script...");
exports.CALLSTACK_TOP_LABEL = nls.localize2('callStackTop', "Navigate to Top of Call Stack");
exports.CALLSTACK_BOTTOM_LABEL = nls.localize2('callStackBottom', "Navigate to Bottom of Call Stack");
exports.CALLSTACK_UP_LABEL = nls.localize2('callStackUp', "Navigate Up Call Stack");
exports.CALLSTACK_DOWN_LABEL = nls.localize2('callStackDown', "Navigate Down Call Stack");
exports.COPY_EVALUATE_PATH_LABEL = nls.localize2('copyAsExpression', "Copy as Expression");
exports.COPY_VALUE_LABEL = nls.localize2('copyValue', "Copy Value");
exports.COPY_ADDRESS_LABEL = nls.localize2('copyAddress', "Copy Address");
exports.ADD_TO_WATCH_LABEL = nls.localize2('addToWatchExpressions', "Add to Watch");
exports.SELECT_DEBUG_CONSOLE_LABEL = nls.localize2('selectDebugConsole', "Select Debug Console");
exports.SELECT_DEBUG_SESSION_LABEL = nls.localize2('selectDebugSession', "Select Debug Session");
exports.DEBUG_QUICK_ACCESS_PREFIX = 'debug ';
exports.DEBUG_CONSOLE_QUICK_ACCESS_PREFIX = 'debug consoles ';
let dataBreakpointInfoResponse;
function setDataBreakpointInfoResponse(resp) {
    dataBreakpointInfoResponse = resp;
}
function isThreadContext(obj) {
    return obj && typeof obj.sessionId === 'string' && typeof obj.threadId === 'string';
}
async function getThreadAndRun(accessor, sessionAndThreadId, run) {
    const debugService = accessor.get(debug_js_1.IDebugService);
    let thread;
    if (isThreadContext(sessionAndThreadId)) {
        const session = debugService.getModel().getSession(sessionAndThreadId.sessionId);
        if (session) {
            thread = session.getAllThreads().find(t => t.getId() === sessionAndThreadId.threadId);
        }
    }
    else if (isSessionContext(sessionAndThreadId)) {
        const session = debugService.getModel().getSession(sessionAndThreadId.sessionId);
        if (session) {
            const threads = session.getAllThreads();
            thread = threads.length > 0 ? threads[0] : undefined;
        }
    }
    if (!thread) {
        thread = debugService.getViewModel().focusedThread;
        if (!thread) {
            const focusedSession = debugService.getViewModel().focusedSession;
            const threads = focusedSession ? focusedSession.getAllThreads() : undefined;
            thread = threads && threads.length ? threads[0] : undefined;
        }
    }
    if (thread) {
        await run(thread);
    }
}
function isStackFrameContext(obj) {
    return obj && typeof obj.sessionId === 'string' && typeof obj.threadId === 'string' && typeof obj.frameId === 'string';
}
function getFrame(debugService, context) {
    if (isStackFrameContext(context)) {
        const session = debugService.getModel().getSession(context.sessionId);
        if (session) {
            const thread = session.getAllThreads().find(t => t.getId() === context.threadId);
            if (thread) {
                return thread.getCallStack().find(sf => sf.getId() === context.frameId);
            }
        }
    }
    else {
        return debugService.getViewModel().focusedStackFrame;
    }
    return undefined;
}
function isSessionContext(obj) {
    return obj && typeof obj.sessionId === 'string';
}
async function changeDebugConsoleFocus(accessor, next) {
    const debugService = accessor.get(debug_js_1.IDebugService);
    const viewsService = accessor.get(viewsService_js_1.IViewsService);
    const sessions = debugService.getModel().getSessions(true).filter(s => s.hasSeparateRepl());
    let currSession = debugService.getViewModel().focusedSession;
    let nextIndex = 0;
    if (sessions.length > 0 && currSession) {
        while (currSession && !currSession.hasSeparateRepl()) {
            currSession = currSession.parentSession;
        }
        if (currSession) {
            const currIndex = sessions.indexOf(currSession);
            if (next) {
                nextIndex = (currIndex === (sessions.length - 1) ? 0 : (currIndex + 1));
            }
            else {
                nextIndex = (currIndex === 0 ? (sessions.length - 1) : (currIndex - 1));
            }
        }
    }
    await debugService.focusStackFrame(undefined, undefined, sessions[nextIndex], { explicit: true });
    if (!viewsService.isViewVisible(debug_js_1.REPL_VIEW_ID)) {
        await viewsService.openView(debug_js_1.REPL_VIEW_ID, true);
    }
}
async function navigateCallStack(debugService, down) {
    const frame = debugService.getViewModel().focusedStackFrame;
    if (frame) {
        let callStack = frame.thread.getCallStack();
        let index = callStack.findIndex(elem => elem.frameId === frame.frameId);
        let nextVisibleFrame;
        if (down) {
            if (index >= callStack.length - 1) {
                if (frame.thread.reachedEndOfCallStack) {
                    goToTopOfCallStack(debugService);
                    return;
                }
                else {
                    await debugService.getModel().fetchCallstack(frame.thread, 20);
                    callStack = frame.thread.getCallStack();
                    index = callStack.findIndex(elem => elem.frameId === frame.frameId);
                }
            }
            nextVisibleFrame = findNextVisibleFrame(true, callStack, index);
        }
        else {
            if (index <= 0) {
                goToBottomOfCallStack(debugService);
                return;
            }
            nextVisibleFrame = findNextVisibleFrame(false, callStack, index);
        }
        if (nextVisibleFrame) {
            debugService.focusStackFrame(nextVisibleFrame, undefined, undefined, { preserveFocus: false });
        }
    }
}
async function goToBottomOfCallStack(debugService) {
    const thread = debugService.getViewModel().focusedThread;
    if (thread) {
        await debugService.getModel().fetchCallstack(thread);
        const callStack = thread.getCallStack();
        if (callStack.length > 0) {
            const nextVisibleFrame = findNextVisibleFrame(false, callStack, 0); // must consider the next frame up first, which will be the last frame
            if (nextVisibleFrame) {
                debugService.focusStackFrame(nextVisibleFrame, undefined, undefined, { preserveFocus: false });
            }
        }
    }
}
function goToTopOfCallStack(debugService) {
    const thread = debugService.getViewModel().focusedThread;
    if (thread) {
        debugService.focusStackFrame(thread.getTopStackFrame(), undefined, undefined, { preserveFocus: false });
    }
}
/**
 * Finds next frame that is not skipped by SkipFiles. Skips frame at index and starts searching at next.
 * Must satisfy `0 <= startIndex <= callStack - 1`
 * @param down specifies whether to search downwards if the current file is skipped.
 * @param callStack the call stack to search
 * @param startIndex the index to start the search at
 */
function findNextVisibleFrame(down, callStack, startIndex) {
    if (startIndex >= callStack.length) {
        startIndex = callStack.length - 1;
    }
    else if (startIndex < 0) {
        startIndex = 0;
    }
    let index = startIndex;
    let currFrame;
    do {
        if (down) {
            if (index === callStack.length - 1) {
                index = 0;
            }
            else {
                index++;
            }
        }
        else {
            if (index === 0) {
                index = callStack.length - 1;
            }
            else {
                index--;
            }
        }
        currFrame = callStack[index];
        if (!(0, debug_js_1.isFrameDeemphasized)(currFrame)) {
            return currFrame;
        }
    } while (index !== startIndex); // end loop when we've just checked the start index, since that should be the last one checked
    return undefined;
}
// These commands are used in call stack context menu, call stack inline actions, command palette, debug toolbar, mac native touch bar
// When the command is exectued in the context of a thread(context menu on a thread, inline call stack action) we pass the thread id
// Otherwise when it is executed "globaly"(using the touch bar, debug toolbar, command palette) we do not pass any id and just take whatever is the focussed thread
// Same for stackFrame commands and session commands.
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.COPY_STACK_TRACE_ID,
    handler: async (accessor, _, context) => {
        const textResourcePropertiesService = accessor.get(textResourceConfiguration_js_1.ITextResourcePropertiesService);
        const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
        const debugService = accessor.get(debug_js_1.IDebugService);
        const frame = getFrame(debugService, context);
        if (frame) {
            const eol = textResourcePropertiesService.getEOL(frame.source.uri);
            await clipboardService.writeText(frame.thread.getCallStack().map(sf => sf.toString()).join(eol));
        }
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.REVERSE_CONTINUE_ID,
    handler: async (accessor, _, context) => {
        await getThreadAndRun(accessor, context, thread => thread.reverseContinue());
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.STEP_BACK_ID,
    handler: async (accessor, _, context) => {
        const contextKeyService = accessor.get(contextkey_js_1.IContextKeyService);
        if (debug_js_1.CONTEXT_DISASSEMBLY_VIEW_FOCUS.getValue(contextKeyService)) {
            await getThreadAndRun(accessor, context, (thread) => thread.stepBack('instruction'));
        }
        else {
            await getThreadAndRun(accessor, context, (thread) => thread.stepBack());
        }
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.TERMINATE_THREAD_ID,
    handler: async (accessor, _, context) => {
        await getThreadAndRun(accessor, context, thread => thread.terminate());
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.JUMP_TO_CURSOR_ID,
    handler: async (accessor) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        const stackFrame = debugService.getViewModel().focusedStackFrame;
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const activeEditorControl = editorService.activeTextEditorControl;
        const notificationService = accessor.get(notification_js_1.INotificationService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        if (stackFrame && (0, editorBrowser_js_1.isCodeEditor)(activeEditorControl) && activeEditorControl.hasModel()) {
            const position = activeEditorControl.getPosition();
            const resource = activeEditorControl.getModel().uri;
            const source = stackFrame.thread.session.getSourceForUri(resource);
            if (source) {
                const response = await stackFrame.thread.session.gotoTargets(source.raw, position.lineNumber, position.column);
                const targets = response?.body.targets;
                if (targets && targets.length) {
                    let id = targets[0].id;
                    if (targets.length > 1) {
                        const picks = targets.map(t => ({ label: t.label, _id: t.id }));
                        const pick = await quickInputService.pick(picks, { placeHolder: nls.localize('chooseLocation', "Choose the specific location") });
                        if (!pick) {
                            return;
                        }
                        id = pick._id;
                    }
                    return await stackFrame.thread.session.goto(stackFrame.thread.threadId, id).catch(e => notificationService.warn(e));
                }
            }
        }
        return notificationService.warn(nls.localize('noExecutableCode', "No executable code is associated at the current cursor position."));
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.CALLSTACK_TOP_ID,
    handler: async (accessor, _, context) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        goToTopOfCallStack(debugService);
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.CALLSTACK_BOTTOM_ID,
    handler: async (accessor, _, context) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        await goToBottomOfCallStack(debugService);
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.CALLSTACK_UP_ID,
    handler: async (accessor, _, context) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        navigateCallStack(debugService, false);
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.CALLSTACK_DOWN_ID,
    handler: async (accessor, _, context) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        navigateCallStack(debugService, true);
    }
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.EditorContext, {
    command: {
        id: exports.JUMP_TO_CURSOR_ID,
        title: nls.localize('jumpToCursor', "Jump to Cursor"),
        category: exports.DEBUG_COMMAND_CATEGORY
    },
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_JUMP_TO_CURSOR_SUPPORTED, editorContextKeys_js_1.EditorContextKeys.editorTextFocus),
    group: 'debug',
    order: 3
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.NEXT_DEBUG_CONSOLE_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
    when: debug_js_1.CONTEXT_IN_DEBUG_REPL,
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.PageDown,
    mac: { primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.BracketRight },
    handler: async (accessor, _, context) => {
        changeDebugConsoleFocus(accessor, true);
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.PREV_DEBUG_CONSOLE_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
    when: debug_js_1.CONTEXT_IN_DEBUG_REPL,
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.PageUp,
    mac: { primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.BracketLeft },
    handler: async (accessor, _, context) => {
        changeDebugConsoleFocus(accessor, false);
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.RESTART_SESSION_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.F5,
    when: debug_js_1.CONTEXT_IN_DEBUG_MODE,
    handler: async (accessor, _, context) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        let session;
        if (isSessionContext(context)) {
            session = debugService.getModel().getSession(context.sessionId);
        }
        else {
            session = debugService.getViewModel().focusedSession;
        }
        if (!session) {
            const { launch, name } = debugService.getConfigurationManager().selectedConfiguration;
            await debugService.startDebugging(launch, name, { noDebug: false, startedByUser: true });
        }
        else {
            const showSubSessions = configurationService.getValue('debug').showSubSessionsInToolBar;
            // Stop should be sent to the root parent session
            while (!showSubSessions && session.lifecycleManagedByParent && session.parentSession) {
                session = session.parentSession;
            }
            session.removeReplExpressions();
            await debugService.restartSession(session);
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.STEP_OVER_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    primary: keyCodes_js_1.KeyCode.F10,
    when: debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'),
    handler: async (accessor, _, context) => {
        const contextKeyService = accessor.get(contextkey_js_1.IContextKeyService);
        if (debug_js_1.CONTEXT_DISASSEMBLY_VIEW_FOCUS.getValue(contextKeyService)) {
            await getThreadAndRun(accessor, context, (thread) => thread.next('instruction'));
        }
        else {
            await getThreadAndRun(accessor, context, (thread) => thread.next());
        }
    }
});
// Windows browsers use F11 for full screen, thus use alt+F11 as the default shortcut
const STEP_INTO_KEYBINDING = (platform_js_1.isWeb && platform_js_1.isWindows) ? (keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.F11) : keyCodes_js_1.KeyCode.F11;
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.STEP_INTO_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 10, // Have a stronger weight to have priority over full screen when debugging
    primary: STEP_INTO_KEYBINDING,
    // Use a more flexible when clause to not allow full screen command to take over when F11 pressed a lot of times
    when: debug_js_1.CONTEXT_DEBUG_STATE.notEqualsTo('inactive'),
    handler: async (accessor, _, context) => {
        const contextKeyService = accessor.get(contextkey_js_1.IContextKeyService);
        if (debug_js_1.CONTEXT_DISASSEMBLY_VIEW_FOCUS.getValue(contextKeyService)) {
            await getThreadAndRun(accessor, context, (thread) => thread.stepIn('instruction'));
        }
        else {
            await getThreadAndRun(accessor, context, (thread) => thread.stepIn());
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.STEP_OUT_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.F11,
    when: debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'),
    handler: async (accessor, _, context) => {
        const contextKeyService = accessor.get(contextkey_js_1.IContextKeyService);
        if (debug_js_1.CONTEXT_DISASSEMBLY_VIEW_FOCUS.getValue(contextKeyService)) {
            await getThreadAndRun(accessor, context, (thread) => thread.stepOut('instruction'));
        }
        else {
            await getThreadAndRun(accessor, context, (thread) => thread.stepOut());
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.PAUSE_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 2, // take priority over focus next part while we are debugging
    primary: keyCodes_js_1.KeyCode.F6,
    when: debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('running'),
    handler: async (accessor, _, context) => {
        await getThreadAndRun(accessor, context, thread => thread.pause());
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.STEP_INTO_TARGET_ID,
    primary: STEP_INTO_KEYBINDING | keyCodes_js_1.KeyMod.CtrlCmd,
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_STEP_INTO_TARGETS_SUPPORTED, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped')),
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    handler: async (accessor, _, context) => {
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const debugService = accessor.get(debug_js_1.IDebugService);
        const session = debugService.getViewModel().focusedSession;
        const frame = debugService.getViewModel().focusedStackFrame;
        if (!frame || !session) {
            return;
        }
        const editor = await accessor.get(editorService_js_1.IEditorService).openEditor({
            resource: frame.source.uri,
            options: { revealIfOpened: true }
        });
        let codeEditor;
        if (editor) {
            const ctrl = editor?.getControl();
            if ((0, editorBrowser_js_1.isCodeEditor)(ctrl)) {
                codeEditor = ctrl;
            }
        }
        const disposables = new lifecycle_js_1.DisposableStore();
        const qp = disposables.add(quickInputService.createQuickPick());
        qp.busy = true;
        qp.show();
        disposables.add(qp.onDidChangeActive(([item]) => {
            if (codeEditor && item && item.target.line !== undefined) {
                codeEditor.revealLineInCenterIfOutsideViewport(item.target.line);
                codeEditor.setSelection({
                    startLineNumber: item.target.line,
                    startColumn: item.target.column || 1,
                    endLineNumber: item.target.endLine || item.target.line,
                    endColumn: item.target.endColumn || item.target.column || 1,
                });
            }
        }));
        disposables.add(qp.onDidAccept(() => {
            if (qp.activeItems.length) {
                session.stepIn(frame.thread.threadId, qp.activeItems[0].target.id);
            }
        }));
        disposables.add(qp.onDidHide(() => disposables.dispose()));
        session.stepInTargets(frame.frameId).then(targets => {
            qp.busy = false;
            if (targets?.length) {
                qp.items = targets?.map(target => ({ target, label: target.label }));
            }
            else {
                qp.placeholder = nls.localize('editor.debug.action.stepIntoTargets.none', "No step targets available");
            }
        });
    }
});
async function stopHandler(accessor, _, context, disconnect, suspend) {
    const debugService = accessor.get(debug_js_1.IDebugService);
    let session;
    if (isSessionContext(context)) {
        session = debugService.getModel().getSession(context.sessionId);
    }
    else {
        session = debugService.getViewModel().focusedSession;
    }
    const configurationService = accessor.get(configuration_js_1.IConfigurationService);
    const showSubSessions = configurationService.getValue('debug').showSubSessionsInToolBar;
    // Stop should be sent to the root parent session
    while (!showSubSessions && session && session.lifecycleManagedByParent && session.parentSession) {
        session = session.parentSession;
    }
    await debugService.stopSession(session, disconnect, suspend);
}
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.DISCONNECT_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.F5,
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_FOCUSED_SESSION_IS_ATTACH, debug_js_1.CONTEXT_IN_DEBUG_MODE),
    handler: (accessor, _, context) => stopHandler(accessor, _, context, true)
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.DISCONNECT_AND_SUSPEND_ID,
    handler: (accessor, _, context) => stopHandler(accessor, _, context, true, true)
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.STOP_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.F5,
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_FOCUSED_SESSION_IS_ATTACH.toNegated(), debug_js_1.CONTEXT_IN_DEBUG_MODE),
    handler: (accessor, _, context) => stopHandler(accessor, _, context, false)
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.RESTART_FRAME_ID,
    handler: async (accessor, _, context) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        const notificationService = accessor.get(notification_js_1.INotificationService);
        const frame = getFrame(debugService, context);
        if (frame) {
            try {
                await frame.restart();
            }
            catch (e) {
                notificationService.error(e);
            }
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.CONTINUE_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 10, // Use a stronger weight to get priority over start debugging F5 shortcut
    primary: keyCodes_js_1.KeyCode.F5,
    when: debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'),
    handler: async (accessor, _, context) => {
        await getThreadAndRun(accessor, context, thread => thread.continue());
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.SHOW_LOADED_SCRIPTS_ID,
    handler: async (accessor) => {
        await (0, loadedScriptsPicker_js_1.showLoadedScriptMenu)(accessor);
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: 'debug.startFromConfig',
    handler: async (accessor, config) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        await debugService.startDebugging(undefined, config);
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.FOCUS_SESSION_ID,
    handler: async (accessor, session) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        const editorService = accessor.get(editorService_js_1.IEditorService);
        session = (0, debugUtils_js_1.resolveChildSession)(session, debugService.getModel().getSessions());
        await debugService.focusStackFrame(undefined, undefined, session, { explicit: true });
        const stackFrame = debugService.getViewModel().focusedStackFrame;
        if (stackFrame) {
            await stackFrame.openInEditor(editorService, true);
        }
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.SELECT_AND_START_ID,
    handler: async (accessor, debugType, debugStartOptions) => {
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const debugService = accessor.get(debug_js_1.IDebugService);
        if (debugType) {
            const configManager = debugService.getConfigurationManager();
            const dynamicProviders = await configManager.getDynamicProviders();
            for (const provider of dynamicProviders) {
                if (provider.type === debugType) {
                    const pick = await provider.pick();
                    if (pick) {
                        await configManager.selectConfiguration(pick.launch, pick.config.name, pick.config, { type: provider.type });
                        debugService.startDebugging(pick.launch, pick.config, { noDebug: debugStartOptions?.noDebug, startedByUser: true });
                        return;
                    }
                }
            }
        }
        quickInputService.quickAccess.show(exports.DEBUG_QUICK_ACCESS_PREFIX);
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.SELECT_DEBUG_CONSOLE_ID,
    handler: async (accessor) => {
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        quickInputService.quickAccess.show(exports.DEBUG_CONSOLE_QUICK_ACCESS_PREFIX);
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.SELECT_DEBUG_SESSION_ID,
    handler: async (accessor) => {
        (0, debugSessionPicker_js_1.showDebugSessionMenu)(accessor, exports.SELECT_AND_START_ID);
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.DEBUG_START_COMMAND_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    primary: keyCodes_js_1.KeyCode.F5,
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('inactive')),
    handler: async (accessor, debugStartOptions) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        await (0, debugUtils_js_1.saveAllBeforeDebugStart)(accessor.get(configuration_js_1.IConfigurationService), accessor.get(editorService_js_1.IEditorService));
        const { launch, name, getConfig } = debugService.getConfigurationManager().selectedConfiguration;
        const config = await getConfig();
        const configOrName = config ? Object.assign((0, objects_js_1.deepClone)(config), debugStartOptions?.config) : name;
        await debugService.startDebugging(launch, configOrName, { noDebug: debugStartOptions?.noDebug, startedByUser: true }, false);
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.DEBUG_RUN_COMMAND_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.F5,
    mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.F5 },
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE, debug_js_1.CONTEXT_DEBUG_STATE.notEqualsTo((0, debug_js_1.getStateLabel)(debug_js_1.State.Initializing))),
    handler: async (accessor) => {
        const commandService = accessor.get(commands_js_1.ICommandService);
        await commandService.executeCommand(exports.DEBUG_START_COMMAND_ID, { noDebug: true });
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: 'debug.toggleBreakpoint',
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 5,
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_BREAKPOINTS_FOCUSED, contextkeys_js_1.InputFocusedContext.toNegated()),
    primary: keyCodes_js_1.KeyCode.Space,
    handler: (accessor) => {
        const listService = accessor.get(listService_js_1.IListService);
        const debugService = accessor.get(debug_js_1.IDebugService);
        const list = listService.lastFocusedList;
        if (list instanceof listWidget_js_1.List) {
            const focused = list.getFocusedElements();
            if (focused && focused.length) {
                debugService.enableOrDisableBreakpoints(!focused[0].enabled, focused[0]);
            }
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: 'debug.enableOrDisableBreakpoint',
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    primary: undefined,
    when: editorContextKeys_js_1.EditorContextKeys.editorTextFocus,
    handler: (accessor) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const control = editorService.activeTextEditorControl;
        if ((0, editorBrowser_js_1.isCodeEditor)(control)) {
            const model = control.getModel();
            if (model) {
                const position = control.getPosition();
                if (position) {
                    const bps = debugService.getModel().getBreakpoints({ uri: model.uri, lineNumber: position.lineNumber });
                    if (bps.length) {
                        debugService.enableOrDisableBreakpoints(!bps[0].enabled, bps[0]);
                    }
                }
            }
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.EDIT_EXPRESSION_COMMAND_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 5,
    when: debug_js_1.CONTEXT_WATCH_EXPRESSIONS_FOCUSED,
    primary: keyCodes_js_1.KeyCode.F2,
    mac: { primary: keyCodes_js_1.KeyCode.Enter },
    handler: (accessor, expression) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        if (!(expression instanceof debugModel_js_1.Expression)) {
            const listService = accessor.get(listService_js_1.IListService);
            const focused = listService.lastFocusedList;
            if (focused) {
                const elements = focused.getFocus();
                if (Array.isArray(elements) && elements[0] instanceof debugModel_js_1.Expression) {
                    expression = elements[0];
                }
            }
        }
        if (expression instanceof debugModel_js_1.Expression) {
            debugService.getViewModel().setSelectedExpression(expression, false);
        }
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.SET_EXPRESSION_COMMAND_ID,
    handler: async (accessor, expression) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        if (expression instanceof debugModel_js_1.Expression || expression instanceof debugModel_js_1.Variable) {
            debugService.getViewModel().setSelectedExpression(expression, true);
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: 'debug.setVariable',
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 5,
    when: debug_js_1.CONTEXT_VARIABLES_FOCUSED,
    primary: keyCodes_js_1.KeyCode.F2,
    mac: { primary: keyCodes_js_1.KeyCode.Enter },
    handler: (accessor) => {
        const listService = accessor.get(listService_js_1.IListService);
        const debugService = accessor.get(debug_js_1.IDebugService);
        const focused = listService.lastFocusedList;
        if (focused) {
            const elements = focused.getFocus();
            if (Array.isArray(elements) && elements[0] instanceof debugModel_js_1.Variable) {
                debugService.getViewModel().setSelectedExpression(elements[0], false);
            }
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: exports.REMOVE_EXPRESSION_COMMAND_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_WATCH_EXPRESSIONS_FOCUSED, debug_js_1.CONTEXT_EXPRESSION_SELECTED.toNegated()),
    primary: keyCodes_js_1.KeyCode.Delete,
    mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backspace },
    handler: (accessor, expression) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        if (expression instanceof debugModel_js_1.Expression) {
            debugService.removeWatchExpressions(expression.getId());
            return;
        }
        const listService = accessor.get(listService_js_1.IListService);
        const focused = listService.lastFocusedList;
        if (focused) {
            let elements = focused.getFocus();
            if (Array.isArray(elements) && elements[0] instanceof debugModel_js_1.Expression) {
                const selection = focused.getSelection();
                if (selection && selection.indexOf(elements[0]) >= 0) {
                    elements = selection;
                }
                elements.forEach((e) => debugService.removeWatchExpressions(e.getId()));
            }
        }
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.BREAK_WHEN_VALUE_CHANGES_ID,
    handler: async (accessor) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        if (dataBreakpointInfoResponse) {
            await debugService.addDataBreakpoint({ description: dataBreakpointInfoResponse.description, src: { type: debug_js_1.DataBreakpointSetType.Variable, dataId: dataBreakpointInfoResponse.dataId }, canPersist: !!dataBreakpointInfoResponse.canPersist, accessTypes: dataBreakpointInfoResponse.accessTypes, accessType: 'write' });
        }
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.BREAK_WHEN_VALUE_IS_ACCESSED_ID,
    handler: async (accessor) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        if (dataBreakpointInfoResponse) {
            await debugService.addDataBreakpoint({ description: dataBreakpointInfoResponse.description, src: { type: debug_js_1.DataBreakpointSetType.Variable, dataId: dataBreakpointInfoResponse.dataId }, canPersist: !!dataBreakpointInfoResponse.canPersist, accessTypes: dataBreakpointInfoResponse.accessTypes, accessType: 'readWrite' });
        }
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.BREAK_WHEN_VALUE_IS_READ_ID,
    handler: async (accessor) => {
        const debugService = accessor.get(debug_js_1.IDebugService);
        if (dataBreakpointInfoResponse) {
            await debugService.addDataBreakpoint({ description: dataBreakpointInfoResponse.description, src: { type: debug_js_1.DataBreakpointSetType.Variable, dataId: dataBreakpointInfoResponse.dataId }, canPersist: !!dataBreakpointInfoResponse.canPersist, accessTypes: dataBreakpointInfoResponse.accessTypes, accessType: 'read' });
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: 'debug.removeBreakpoint',
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_BREAKPOINTS_FOCUSED, debug_js_1.CONTEXT_BREAKPOINT_INPUT_FOCUSED.toNegated()),
    primary: keyCodes_js_1.KeyCode.Delete,
    mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backspace },
    handler: (accessor) => {
        const listService = accessor.get(listService_js_1.IListService);
        const debugService = accessor.get(debug_js_1.IDebugService);
        const list = listService.lastFocusedList;
        if (list instanceof listWidget_js_1.List) {
            const focused = list.getFocusedElements();
            const element = focused.length ? focused[0] : undefined;
            if (element instanceof debugModel_js_1.Breakpoint) {
                debugService.removeBreakpoints(element.getId());
            }
            else if (element instanceof debugModel_js_1.FunctionBreakpoint) {
                debugService.removeFunctionBreakpoints(element.getId());
            }
            else if (element instanceof debugModel_js_1.DataBreakpoint) {
                debugService.removeDataBreakpoints(element.getId());
            }
        }
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: 'debug.installAdditionalDebuggers',
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    when: undefined,
    primary: undefined,
    handler: async (accessor, query) => {
        const extensionsWorkbenchService = accessor.get(extensions_js_1.IExtensionsWorkbenchService);
        let searchFor = `@category:debuggers`;
        if (typeof query === 'string') {
            searchFor += ` ${query}`;
        }
        return extensionsWorkbenchService.openSearch(searchFor);
    }
});
(0, actions_js_1.registerAction2)(class AddConfigurationAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: exports.ADD_CONFIGURATION_ID,
            title: nls.localize2('addConfiguration', "Add Configuration..."),
            category: exports.DEBUG_COMMAND_CATEGORY,
            f1: true,
            menu: {
                id: actions_js_1.MenuId.EditorContent,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.regex(contextkeys_js_2.ResourceContextKey.Path.key, /\.vscode[/\\]launch\.json$/), contextkeys_js_2.ActiveEditorContext.isEqualTo(files_js_1.TEXT_FILE_EDITOR_ID))
            }
        });
    }
    async run(accessor, launchUri) {
        const manager = accessor.get(debug_js_1.IDebugService).getConfigurationManager();
        const launch = manager.getLaunches().find(l => l.uri.toString() === launchUri) || manager.selectedConfiguration.launch;
        if (launch) {
            const { editor, created } = await launch.openConfigFile({ preserveFocus: false });
            if (editor && !created) {
                const codeEditor = editor.getControl();
                if (codeEditor) {
                    await codeEditor.getContribution(debug_js_1.EDITOR_CONTRIBUTION_ID)?.addLaunchConfiguration();
                }
            }
        }
    }
});
const inlineBreakpointHandler = (accessor) => {
    const debugService = accessor.get(debug_js_1.IDebugService);
    const editorService = accessor.get(editorService_js_1.IEditorService);
    const control = editorService.activeTextEditorControl;
    if ((0, editorBrowser_js_1.isCodeEditor)(control)) {
        const position = control.getPosition();
        if (position && control.hasModel() && debugService.canSetBreakpointsIn(control.getModel())) {
            const modelUri = control.getModel().uri;
            const breakpointAlreadySet = debugService.getModel().getBreakpoints({ lineNumber: position.lineNumber, uri: modelUri })
                .some(bp => (bp.sessionAgnosticData.column === position.column || (!bp.column && position.column <= 1)));
            if (!breakpointAlreadySet) {
                debugService.addBreakpoints(modelUri, [{ lineNumber: position.lineNumber, column: position.column > 1 ? position.column : undefined }]);
            }
        }
    }
};
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.F9,
    when: editorContextKeys_js_1.EditorContextKeys.editorTextFocus,
    id: exports.TOGGLE_INLINE_BREAKPOINT_ID,
    handler: inlineBreakpointHandler
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.EditorContext, {
    command: {
        id: exports.TOGGLE_INLINE_BREAKPOINT_ID,
        title: nls.localize('addInlineBreakpoint', "Add Inline Breakpoint"),
        category: exports.DEBUG_COMMAND_CATEGORY
    },
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_IN_DEBUG_MODE, contextkeys_js_2.PanelFocusContext.toNegated(), editorContextKeys_js_1.EditorContextKeys.editorTextFocus, chatContextKeys_js_1.ChatContextKeys.inChatSession.toNegated()),
    group: 'debug',
    order: 1
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: 'debug.openBreakpointToSide',
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    when: debug_js_1.CONTEXT_BREAKPOINTS_FOCUSED,
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Enter,
    secondary: [keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.Enter],
    handler: (accessor) => {
        const listService = accessor.get(listService_js_1.IListService);
        const list = listService.lastFocusedList;
        if (list instanceof listWidget_js_1.List) {
            const focus = list.getFocusedElements();
            if (focus.length && focus[0] instanceof debugModel_js_1.Breakpoint) {
                return (0, breakpointsView_js_1.openBreakpointSource)(focus[0], true, false, true, accessor.get(debug_js_1.IDebugService), accessor.get(editorService_js_1.IEditorService));
            }
        }
        return undefined;
    }
});
(0, actions_js_1.registerAction2)(class ToggleExceptionBreakpointsAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: exports.TOGGLE_EXCEPTION_BREAKPOINTS_ID,
            title: nls.localize2('toggleExceptionBreakpoints', "Toggle Exception Breakpoints"),
            category: exports.DEBUG_COMMAND_CATEGORY,
            f1: true,
            precondition: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
        });
    }
    async run(accessor) {
        const debugService = accessor.get(debug_js_1.IDebugService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        // Get the focused session or the first available session
        const debugModel = debugService.getModel();
        const session = debugService.getViewModel().focusedSession || debugModel.getSessions()[0];
        const exceptionBreakpoints = session ? debugModel.getExceptionBreakpointsForSession(session.getId()) : debugModel.getExceptionBreakpoints();
        if (exceptionBreakpoints.length === 0) {
            return;
        }
        // If only one exception breakpoint type, toggle it directly
        if (exceptionBreakpoints.length === 1) {
            const breakpoint = exceptionBreakpoints[0];
            await debugService.enableOrDisableBreakpoints(!breakpoint.enabled, breakpoint);
            return;
        }
        const disposables = new lifecycle_js_1.DisposableStore();
        const quickPick = disposables.add(quickInputService.createQuickPick());
        quickPick.placeholder = nls.localize('selectExceptionBreakpointsPlaceholder', "Pick enabled exception breakpoints");
        quickPick.canSelectMany = true;
        quickPick.matchOnDescription = true;
        quickPick.matchOnDetail = true;
        // Create quickpick items from exception breakpoints
        quickPick.items = exceptionBreakpoints.map(bp => ({
            label: bp.label,
            description: bp.description,
            picked: bp.enabled,
            breakpoint: bp
        }));
        quickPick.selectedItems = quickPick.items.filter(item => item.picked);
        disposables.add(quickPick.onDidAccept(() => {
            const selectedItems = quickPick.selectedItems;
            const toEnable = [];
            const toDisable = [];
            // Determine which breakpoints need to be toggled
            for (const bp of exceptionBreakpoints) {
                const isSelected = selectedItems.some(item => item.breakpoint === bp);
                if (isSelected && !bp.enabled) {
                    toEnable.push(bp);
                }
                else if (!isSelected && bp.enabled) {
                    toDisable.push(bp);
                }
            }
            // Toggle the breakpoints
            const promises = [];
            for (const bp of toEnable) {
                promises.push(debugService.enableOrDisableBreakpoints(true, bp));
            }
            for (const bp of toDisable) {
                promises.push(debugService.enableOrDisableBreakpoints(false, bp));
            }
            Promise.all(promises).then(() => disposables.dispose());
        }));
        disposables.add(quickPick.onDidHide(() => disposables.dispose()));
        quickPick.show();
    }
});
// When there are no debug extensions, open the debug viewlet when F5 is pressed so the user can read the limitations
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: 'debug.openView',
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE.toNegated(),
    primary: keyCodes_js_1.KeyCode.F5,
    secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.F5],
    handler: async (accessor) => {
        const paneCompositeService = accessor.get(panecomposite_js_1.IPaneCompositePartService);
        await paneCompositeService.openPaneComposite(debug_js_1.VIEWLET_ID, views_js_1.ViewContainerLocation.Sidebar, true);
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: exports.ATTACH_TO_CURRENT_CODE_RENDERER,
            title: nls.localize2('attachToCurrentCodeRenderer', "Attach to Current Code Renderer"),
        });
    }
    async run(accessor) {
        const env = accessor.get(environment_js_1.IEnvironmentService);
        if (!env.isExtensionDevelopment && !env.extensionTestsLocationURI) {
            throw new Error('Refusing to attach to renderer outside of development context');
        }
        const windowId = (0, dom_js_1.getWindowId)(window_js_1.mainWindow);
        const extDebugService = accessor.get(extensionHostDebug_js_1.IExtensionHostDebugService);
        const result = await extDebugService.attachToCurrentWindowRenderer(windowId);
        return result;
    }
});
