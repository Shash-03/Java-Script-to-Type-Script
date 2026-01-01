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
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const network_js_1 = require("../../../../base/common/network.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const editorExtensions_js_1 = require("../../../../editor/browser/editorExtensions.js");
const nls = __importStar(require("../../../../nls.js"));
const accessibleViewRegistry_js_1 = require("../../../../platform/accessibility/browser/accessibleViewRegistry.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const configurationRegistry_js_1 = require("../../../../platform/configuration/common/configurationRegistry.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const quickAccess_js_1 = require("../../../../platform/quickinput/common/quickAccess.js");
const platform_js_2 = require("../../../../platform/registry/common/platform.js");
const editor_js_1 = require("../../../browser/editor.js");
const viewPaneContainer_js_1 = require("../../../browser/parts/views/viewPaneContainer.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
const contributions_js_1 = require("../../../common/contributions.js");
const editor_js_2 = require("../../../common/editor.js");
const views_js_1 = require("../../../common/views.js");
const configuration_js_1 = require("../../../services/configuration/common/configuration.js");
const lifecycle_js_1 = require("../../../services/lifecycle/common/lifecycle.js");
const notebookVariableCommands_js_1 = require("../../notebook/browser/contrib/notebookVariables/notebookVariableCommands.js");
const debug_js_1 = require("../common/debug.js");
const debugAccessibilityAnnouncer_js_1 = require("../common/debugAccessibilityAnnouncer.js");
const debugContentProvider_js_1 = require("../common/debugContentProvider.js");
const debugLifecycle_js_1 = require("../common/debugLifecycle.js");
const debugVisualizers_js_1 = require("../common/debugVisualizers.js");
const disassemblyViewInput_js_1 = require("../common/disassemblyViewInput.js");
const replAccessibilityAnnouncer_js_1 = require("../common/replAccessibilityAnnouncer.js");
const breakpointEditorContribution_js_1 = require("./breakpointEditorContribution.js");
const breakpointsView_js_1 = require("./breakpointsView.js");
const callStackEditorContribution_js_1 = require("./callStackEditorContribution.js");
const callStackView_js_1 = require("./callStackView.js");
const debugColors_js_1 = require("./debugColors.js");
const debugCommands_js_1 = require("./debugCommands.js");
const debugConsoleQuickAccess_js_1 = require("./debugConsoleQuickAccess.js");
const debugEditorActions_js_1 = require("./debugEditorActions.js");
const debugEditorContribution_js_1 = require("./debugEditorContribution.js");
const icons = __importStar(require("./debugIcons.js"));
const debugProgress_js_1 = require("./debugProgress.js");
const debugQuickAccess_js_1 = require("./debugQuickAccess.js");
const debugService_js_1 = require("./debugService.js");
require("./debugSettingMigration.js");
const debugStatus_js_1 = require("./debugStatus.js");
const debugTitle_js_1 = require("./debugTitle.js");
const debugToolBar_js_1 = require("./debugToolBar.js");
const debugViewlet_js_1 = require("./debugViewlet.js");
const disassemblyView_js_1 = require("./disassemblyView.js");
const loadedScriptsView_js_1 = require("./loadedScriptsView.js");
require("./media/debug.contribution.css");
require("./media/debugHover.css");
const repl_js_1 = require("./repl.js");
const replAccessibilityHelp_js_1 = require("./replAccessibilityHelp.js");
const replAccessibleView_js_1 = require("./replAccessibleView.js");
const runAndDebugAccessibilityHelp_js_1 = require("./runAndDebugAccessibilityHelp.js");
const statusbarColorProvider_js_1 = require("./statusbarColorProvider.js");
const variablesView_js_1 = require("./variablesView.js");
const watchExpressionsView_js_1 = require("./watchExpressionsView.js");
const welcomeView_js_1 = require("./welcomeView.js");
const debugChatIntegration_js_1 = require("./debugChatIntegration.js");
const debugCategory = nls.localize('debugCategory', "Debug");
(0, debugColors_js_1.registerColors)();
(0, extensions_js_1.registerSingleton)(debug_js_1.IDebugService, debugService_js_1.DebugService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(debugVisualizers_js_1.IDebugVisualizerService, debugVisualizers_js_1.DebugVisualizerService, extensions_js_1.InstantiationType.Delayed);
// Register Debug Workbench Contributions
platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(debugStatus_js_1.DebugStatusContribution, lifecycle_js_1.LifecyclePhase.Eventually);
platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(debugProgress_js_1.DebugProgressContribution, lifecycle_js_1.LifecyclePhase.Eventually);
if (platform_js_1.isWeb) {
    platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(debugTitle_js_1.DebugTitleContribution, lifecycle_js_1.LifecyclePhase.Eventually);
}
platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(debugToolBar_js_1.DebugToolBar, lifecycle_js_1.LifecyclePhase.Restored);
platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(debugContentProvider_js_1.DebugContentProvider, lifecycle_js_1.LifecyclePhase.Eventually);
platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(statusbarColorProvider_js_1.StatusBarColorProvider, lifecycle_js_1.LifecyclePhase.Eventually);
platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(disassemblyView_js_1.DisassemblyViewContribution, lifecycle_js_1.LifecyclePhase.Eventually);
platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(debugLifecycle_js_1.DebugLifecycle, lifecycle_js_1.LifecyclePhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(debugChatIntegration_js_1.DebugChatContextContribution.ID, debugChatIntegration_js_1.DebugChatContextContribution, contributions_js_1.WorkbenchPhase.AfterRestored);
// Register Quick Access
platform_js_2.Registry.as(quickAccess_js_1.Extensions.Quickaccess).registerQuickAccessProvider({
    ctor: debugQuickAccess_js_1.StartDebugQuickAccessProvider,
    prefix: debugCommands_js_1.DEBUG_QUICK_ACCESS_PREFIX,
    contextKey: 'inLaunchConfigurationsPicker',
    placeholder: nls.localize('startDebugPlaceholder', "Type the name of a launch configuration to run."),
    helpEntries: [{
            description: nls.localize('startDebuggingHelp', "Start Debugging"),
            commandId: debugCommands_js_1.SELECT_AND_START_ID,
            commandCenterOrder: 50
        }]
});
// Register quick access for debug console
platform_js_2.Registry.as(quickAccess_js_1.Extensions.Quickaccess).registerQuickAccessProvider({
    ctor: debugConsoleQuickAccess_js_1.DebugConsoleQuickAccess,
    prefix: debugCommands_js_1.DEBUG_CONSOLE_QUICK_ACCESS_PREFIX,
    contextKey: 'inDebugConsolePicker',
    placeholder: nls.localize('tasksQuickAccessPlaceholder', "Type the name of a debug console to open."),
    helpEntries: [{ description: nls.localize('tasksQuickAccessHelp', "Show All Debug Consoles"), commandId: debugCommands_js_1.SELECT_DEBUG_CONSOLE_ID }]
});
(0, editorExtensions_js_1.registerEditorContribution)('editor.contrib.callStack', callStackEditorContribution_js_1.CallStackEditorContribution, editorExtensions_js_1.EditorContributionInstantiation.AfterFirstRender);
(0, editorExtensions_js_1.registerEditorContribution)(debug_js_1.BREAKPOINT_EDITOR_CONTRIBUTION_ID, breakpointEditorContribution_js_1.BreakpointEditorContribution, editorExtensions_js_1.EditorContributionInstantiation.AfterFirstRender);
(0, editorExtensions_js_1.registerEditorContribution)(debug_js_1.EDITOR_CONTRIBUTION_ID, debugEditorContribution_js_1.DebugEditorContribution, editorExtensions_js_1.EditorContributionInstantiation.BeforeFirstInteraction);
const registerDebugCommandPaletteItem = (id, title, when, precondition) => {
    actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.CommandPalette, {
        when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE, when),
        group: debugCategory,
        command: {
            id,
            title,
            category: debugCommands_js_1.DEBUG_COMMAND_CATEGORY,
            precondition
        }
    });
};
registerDebugCommandPaletteItem(debugCommands_js_1.RESTART_SESSION_ID, debugCommands_js_1.RESTART_LABEL);
registerDebugCommandPaletteItem(debugCommands_js_1.TERMINATE_THREAD_ID, nls.localize2('terminateThread', "Terminate Thread"), debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_TERMINATE_THREADS_SUPPORTED);
registerDebugCommandPaletteItem(debugCommands_js_1.STEP_OVER_ID, debugCommands_js_1.STEP_OVER_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
registerDebugCommandPaletteItem(debugCommands_js_1.STEP_INTO_ID, debugCommands_js_1.STEP_INTO_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
registerDebugCommandPaletteItem(debugCommands_js_1.STEP_INTO_TARGET_ID, debugCommands_js_1.STEP_INTO_TARGET_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_STEP_INTO_TARGETS_SUPPORTED, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped')));
registerDebugCommandPaletteItem(debugCommands_js_1.STEP_OUT_ID, debugCommands_js_1.STEP_OUT_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
registerDebugCommandPaletteItem(debugCommands_js_1.PAUSE_ID, debugCommands_js_1.PAUSE_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('running'), debug_js_1.CONTEXT_FOCUSED_SESSION_IS_NO_DEBUG.toNegated()));
registerDebugCommandPaletteItem(debugCommands_js_1.DISCONNECT_ID, debugCommands_js_1.DISCONNECT_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, contextkey_js_1.ContextKeyExpr.or(debug_js_1.CONTEXT_FOCUSED_SESSION_IS_ATTACH, debug_js_1.CONTEXT_TERMINATE_DEBUGGEE_SUPPORTED));
registerDebugCommandPaletteItem(debugCommands_js_1.DISCONNECT_AND_SUSPEND_ID, debugCommands_js_1.DISCONNECT_AND_SUSPEND_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, contextkey_js_1.ContextKeyExpr.or(debug_js_1.CONTEXT_FOCUSED_SESSION_IS_ATTACH, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_SUSPEND_DEBUGGEE_SUPPORTED, debug_js_1.CONTEXT_TERMINATE_DEBUGGEE_SUPPORTED)));
registerDebugCommandPaletteItem(debugCommands_js_1.STOP_ID, debugCommands_js_1.STOP_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, contextkey_js_1.ContextKeyExpr.or(debug_js_1.CONTEXT_FOCUSED_SESSION_IS_ATTACH.toNegated(), debug_js_1.CONTEXT_TERMINATE_DEBUGGEE_SUPPORTED));
registerDebugCommandPaletteItem(debugCommands_js_1.CONTINUE_ID, debugCommands_js_1.CONTINUE_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
registerDebugCommandPaletteItem(debugCommands_js_1.JUMP_TO_CURSOR_ID, nls.localize2('jumpToCursor', "Jump to Cursor"), debug_js_1.CONTEXT_JUMP_TO_CURSOR_SUPPORTED);
registerDebugCommandPaletteItem(debugCommands_js_1.JUMP_TO_CURSOR_ID, nls.localize2('SetNextStatement', "Set Next Statement"), debug_js_1.CONTEXT_JUMP_TO_CURSOR_SUPPORTED);
registerDebugCommandPaletteItem(debugEditorActions_js_1.RunToCursorAction.ID, debugEditorActions_js_1.RunToCursorAction.LABEL, debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE);
registerDebugCommandPaletteItem(debugEditorActions_js_1.SelectionToReplAction.ID, debugEditorActions_js_1.SelectionToReplAction.LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE);
registerDebugCommandPaletteItem(debugEditorActions_js_1.SelectionToWatchExpressionsAction.ID, debugEditorActions_js_1.SelectionToWatchExpressionsAction.LABEL);
registerDebugCommandPaletteItem(debugCommands_js_1.TOGGLE_INLINE_BREAKPOINT_ID, nls.localize2('inlineBreakpoint', "Inline Breakpoint"));
registerDebugCommandPaletteItem(debugCommands_js_1.DEBUG_START_COMMAND_ID, debugCommands_js_1.DEBUG_START_LABEL, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE, debug_js_1.CONTEXT_DEBUG_STATE.notEqualsTo((0, debug_js_1.getStateLabel)(debug_js_1.State.Initializing))));
registerDebugCommandPaletteItem(debugCommands_js_1.DEBUG_RUN_COMMAND_ID, debugCommands_js_1.DEBUG_RUN_LABEL, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE, debug_js_1.CONTEXT_DEBUG_STATE.notEqualsTo((0, debug_js_1.getStateLabel)(debug_js_1.State.Initializing))));
registerDebugCommandPaletteItem(debugCommands_js_1.SELECT_AND_START_ID, debugCommands_js_1.SELECT_AND_START_LABEL, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE, debug_js_1.CONTEXT_DEBUG_STATE.notEqualsTo((0, debug_js_1.getStateLabel)(debug_js_1.State.Initializing))));
registerDebugCommandPaletteItem(debugCommands_js_1.NEXT_DEBUG_CONSOLE_ID, debugCommands_js_1.NEXT_DEBUG_CONSOLE_LABEL);
registerDebugCommandPaletteItem(debugCommands_js_1.PREV_DEBUG_CONSOLE_ID, debugCommands_js_1.PREV_DEBUG_CONSOLE_LABEL);
registerDebugCommandPaletteItem(debugCommands_js_1.SHOW_LOADED_SCRIPTS_ID, debugCommands_js_1.OPEN_LOADED_SCRIPTS_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_LOADED_SCRIPTS_SUPPORTED);
registerDebugCommandPaletteItem(debugCommands_js_1.SELECT_DEBUG_CONSOLE_ID, debugCommands_js_1.SELECT_DEBUG_CONSOLE_LABEL);
registerDebugCommandPaletteItem(debugCommands_js_1.SELECT_DEBUG_SESSION_ID, debugCommands_js_1.SELECT_DEBUG_SESSION_LABEL);
registerDebugCommandPaletteItem(debugCommands_js_1.CALLSTACK_TOP_ID, debugCommands_js_1.CALLSTACK_TOP_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
registerDebugCommandPaletteItem(debugCommands_js_1.CALLSTACK_BOTTOM_ID, debugCommands_js_1.CALLSTACK_BOTTOM_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
registerDebugCommandPaletteItem(debugCommands_js_1.CALLSTACK_UP_ID, debugCommands_js_1.CALLSTACK_UP_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
registerDebugCommandPaletteItem(debugCommands_js_1.CALLSTACK_DOWN_ID, debugCommands_js_1.CALLSTACK_DOWN_LABEL, debug_js_1.CONTEXT_IN_DEBUG_MODE, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
// Debug callstack context menu
const registerDebugViewMenuItem = (menuId, id, title, order, when, precondition, group = 'navigation', icon) => {
    actions_js_1.MenuRegistry.appendMenuItem(menuId, {
        group,
        when,
        order,
        icon,
        command: {
            id,
            title,
            icon,
            precondition
        }
    });
};
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.RESTART_SESSION_ID, debugCommands_js_1.RESTART_LABEL, 10, debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('session'), undefined, '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.DISCONNECT_ID, debugCommands_js_1.DISCONNECT_LABEL, 20, debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('session'), undefined, '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.DISCONNECT_AND_SUSPEND_ID, debugCommands_js_1.DISCONNECT_AND_SUSPEND_LABEL, 21, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('session'), debug_js_1.CONTEXT_SUSPEND_DEBUGGEE_SUPPORTED, debug_js_1.CONTEXT_TERMINATE_DEBUGGEE_SUPPORTED), undefined, '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.STOP_ID, debugCommands_js_1.STOP_LABEL, 30, debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('session'), undefined, '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.PAUSE_ID, debugCommands_js_1.PAUSE_LABEL, 10, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('thread'), contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('running'), debug_js_1.CONTEXT_FOCUSED_SESSION_IS_NO_DEBUG.toNegated())));
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.CONTINUE_ID, debugCommands_js_1.CONTINUE_LABEL, 10, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('thread'), debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped')));
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.STEP_OVER_ID, debugCommands_js_1.STEP_OVER_LABEL, 20, debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('thread'), debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.STEP_INTO_ID, debugCommands_js_1.STEP_INTO_LABEL, 30, debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('thread'), debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.STEP_OUT_ID, debugCommands_js_1.STEP_OUT_LABEL, 40, debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('thread'), debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'));
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.TERMINATE_THREAD_ID, nls.localize('terminateThread', "Terminate Thread"), 10, debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('thread'), debug_js_1.CONTEXT_TERMINATE_THREADS_SUPPORTED, 'termination');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.RESTART_FRAME_ID, nls.localize('restartFrame', "Restart Frame"), 10, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('stackFrame'), debug_js_1.CONTEXT_RESTART_FRAME_SUPPORTED), debug_js_1.CONTEXT_STACK_FRAME_SUPPORTS_RESTART);
registerDebugViewMenuItem(actions_js_1.MenuId.DebugCallStackContext, debugCommands_js_1.COPY_STACK_TRACE_ID, nls.localize('copyStackTrace', "Copy Call Stack"), 20, debug_js_1.CONTEXT_CALLSTACK_ITEM_TYPE.isEqualTo('stackFrame'), undefined, '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugVariablesContext, variablesView_js_1.VIEW_MEMORY_ID, nls.localize('viewMemory', "View Binary Data"), 15, debug_js_1.CONTEXT_CAN_VIEW_MEMORY, debug_js_1.CONTEXT_IN_DEBUG_MODE, 'inline', icons.debugInspectMemory);
registerDebugViewMenuItem(actions_js_1.MenuId.DebugVariablesContext, variablesView_js_1.SET_VARIABLE_ID, nls.localize('setValue', "Set Value"), 10, contextkey_js_1.ContextKeyExpr.or(debug_js_1.CONTEXT_SET_VARIABLE_SUPPORTED, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_VARIABLE_EVALUATE_NAME_PRESENT, debug_js_1.CONTEXT_SET_EXPRESSION_SUPPORTED)), debug_js_1.CONTEXT_VARIABLE_IS_READONLY.toNegated(), '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugVariablesContext, debugCommands_js_1.COPY_VALUE_ID, debugCommands_js_1.COPY_VALUE_LABEL, 10, undefined, undefined, '5_cutcopypaste');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugVariablesContext, debugCommands_js_1.COPY_EVALUATE_PATH_ID, debugCommands_js_1.COPY_EVALUATE_PATH_LABEL, 20, debug_js_1.CONTEXT_VARIABLE_EVALUATE_NAME_PRESENT, undefined, '5_cutcopypaste');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugVariablesContext, debugCommands_js_1.ADD_TO_WATCH_ID, debugCommands_js_1.ADD_TO_WATCH_LABEL, 100, debug_js_1.CONTEXT_VARIABLE_EVALUATE_NAME_PRESENT, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugVariablesContext, debugCommands_js_1.BREAK_WHEN_VALUE_IS_READ_ID, nls.localize('breakWhenValueIsRead', "Break on Value Read"), 200, debug_js_1.CONTEXT_BREAK_WHEN_VALUE_IS_READ_SUPPORTED, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugVariablesContext, debugCommands_js_1.BREAK_WHEN_VALUE_CHANGES_ID, nls.localize('breakWhenValueChanges', "Break on Value Change"), 210, debug_js_1.CONTEXT_BREAK_WHEN_VALUE_CHANGES_SUPPORTED, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugVariablesContext, debugCommands_js_1.BREAK_WHEN_VALUE_IS_ACCESSED_ID, nls.localize('breakWhenValueIsAccessed', "Break on Value Access"), 220, debug_js_1.CONTEXT_BREAK_WHEN_VALUE_IS_ACCESSED_SUPPORTED, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugHoverContext, variablesView_js_1.VIEW_MEMORY_ID, nls.localize('viewMemory', "View Binary Data"), 15, debug_js_1.CONTEXT_CAN_VIEW_MEMORY, debug_js_1.CONTEXT_IN_DEBUG_MODE, 'inline', icons.debugInspectMemory);
registerDebugViewMenuItem(actions_js_1.MenuId.DebugHoverContext, debugCommands_js_1.COPY_VALUE_ID, debugCommands_js_1.COPY_VALUE_LABEL, 10, undefined, undefined, '5_cutcopypaste');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugHoverContext, debugCommands_js_1.COPY_EVALUATE_PATH_ID, debugCommands_js_1.COPY_EVALUATE_PATH_LABEL, 20, debug_js_1.CONTEXT_VARIABLE_EVALUATE_NAME_PRESENT, undefined, '5_cutcopypaste');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugHoverContext, debugCommands_js_1.ADD_TO_WATCH_ID, debugCommands_js_1.ADD_TO_WATCH_LABEL, 100, debug_js_1.CONTEXT_VARIABLE_EVALUATE_NAME_PRESENT, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugHoverContext, debugCommands_js_1.BREAK_WHEN_VALUE_IS_READ_ID, nls.localize('breakWhenValueIsRead', "Break on Value Read"), 200, debug_js_1.CONTEXT_BREAK_WHEN_VALUE_IS_READ_SUPPORTED, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugHoverContext, debugCommands_js_1.BREAK_WHEN_VALUE_CHANGES_ID, nls.localize('breakWhenValueChanges', "Break on Value Change"), 210, debug_js_1.CONTEXT_BREAK_WHEN_VALUE_CHANGES_SUPPORTED, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugHoverContext, debugCommands_js_1.BREAK_WHEN_VALUE_IS_ACCESSED_ID, nls.localize('breakWhenValueIsAccessed', "Break on Value Access"), 220, debug_js_1.CONTEXT_BREAK_WHEN_VALUE_IS_ACCESSED_SUPPORTED, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, watchExpressionsView_js_1.ADD_WATCH_ID, watchExpressionsView_js_1.ADD_WATCH_LABEL, 10, undefined, undefined, '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, debugCommands_js_1.EDIT_EXPRESSION_COMMAND_ID, nls.localize('editWatchExpression', "Edit Expression"), 20, debug_js_1.CONTEXT_WATCH_ITEM_TYPE.isEqualTo('expression'), undefined, '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, debugCommands_js_1.SET_EXPRESSION_COMMAND_ID, nls.localize('setValue', "Set Value"), 30, contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_WATCH_ITEM_TYPE.isEqualTo('expression'), debug_js_1.CONTEXT_SET_EXPRESSION_SUPPORTED), contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_WATCH_ITEM_TYPE.isEqualTo('variable'), debug_js_1.CONTEXT_SET_VARIABLE_SUPPORTED)), debug_js_1.CONTEXT_VARIABLE_IS_READONLY.toNegated(), '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, debugCommands_js_1.COPY_VALUE_ID, nls.localize('copyValue', "Copy Value"), 40, contextkey_js_1.ContextKeyExpr.or(debug_js_1.CONTEXT_WATCH_ITEM_TYPE.isEqualTo('expression'), debug_js_1.CONTEXT_WATCH_ITEM_TYPE.isEqualTo('variable')), debug_js_1.CONTEXT_IN_DEBUG_MODE, '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, debugCommands_js_1.COPY_EVALUATE_PATH_ID, debugCommands_js_1.COPY_EVALUATE_PATH_LABEL, 50, debug_js_1.CONTEXT_VARIABLE_EVALUATE_NAME_PRESENT, debug_js_1.CONTEXT_IN_DEBUG_MODE, '3_modification');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, variablesView_js_1.VIEW_MEMORY_ID, nls.localize('viewMemory', "View Binary Data"), 10, debug_js_1.CONTEXT_CAN_VIEW_MEMORY, undefined, 'inline', icons.debugInspectMemory);
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, debugCommands_js_1.REMOVE_EXPRESSION_COMMAND_ID, nls.localize('removeWatchExpression', "Remove Expression"), 20, debug_js_1.CONTEXT_WATCH_ITEM_TYPE.isEqualTo('expression'), undefined, 'inline', icons.watchExpressionRemove);
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, watchExpressionsView_js_1.REMOVE_WATCH_EXPRESSIONS_COMMAND_ID, watchExpressionsView_js_1.REMOVE_WATCH_EXPRESSIONS_LABEL, 20, undefined, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, debugCommands_js_1.BREAK_WHEN_VALUE_IS_READ_ID, nls.localize('breakWhenValueIsRead', "Break on Value Read"), 200, debug_js_1.CONTEXT_BREAK_WHEN_VALUE_IS_READ_SUPPORTED, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, debugCommands_js_1.BREAK_WHEN_VALUE_CHANGES_ID, nls.localize('breakWhenValueChanges', "Break on Value Change"), 210, debug_js_1.CONTEXT_BREAK_WHEN_VALUE_CHANGES_SUPPORTED, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.DebugWatchContext, debugCommands_js_1.BREAK_WHEN_VALUE_IS_ACCESSED_ID, nls.localize('breakWhenValueIsAccessed', "Break on Value Access"), 220, debug_js_1.CONTEXT_BREAK_WHEN_VALUE_IS_ACCESSED_SUPPORTED, undefined, 'z_commands');
registerDebugViewMenuItem(actions_js_1.MenuId.NotebookVariablesContext, notebookVariableCommands_js_1.COPY_NOTEBOOK_VARIABLE_VALUE_ID, notebookVariableCommands_js_1.COPY_NOTEBOOK_VARIABLE_VALUE_LABEL, 20, debug_js_1.CONTEXT_VARIABLE_VALUE);
keybindingsRegistry_js_1.KeybindingsRegistry.registerKeybindingRule({
    id: debugCommands_js_1.COPY_VALUE_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
    when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_EXPRESSION_SELECTED.negate(), contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.FocusedViewContext.isEqualTo(debug_js_1.WATCH_VIEW_ID), contextkeys_js_1.FocusedViewContext.isEqualTo(debug_js_1.VARIABLES_VIEW_ID))),
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyC
});
// Touch Bar
if (platform_js_1.isMacintosh) {
    const registerTouchBarEntry = (id, title, order, when, iconUri) => {
        actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.TouchBarContext, {
            command: {
                id,
                title,
                icon: { dark: iconUri }
            },
            when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE, when),
            group: '9_debug',
            order
        });
    };
    registerTouchBarEntry(debugCommands_js_1.DEBUG_RUN_COMMAND_ID, debugCommands_js_1.DEBUG_RUN_LABEL, 0, debug_js_1.CONTEXT_IN_DEBUG_MODE.toNegated(), network_js_1.FileAccess.asFileUri('vs/workbench/contrib/debug/browser/media/continue-tb.png'));
    registerTouchBarEntry(debugCommands_js_1.DEBUG_START_COMMAND_ID, debugCommands_js_1.DEBUG_START_LABEL, 1, debug_js_1.CONTEXT_IN_DEBUG_MODE.toNegated(), network_js_1.FileAccess.asFileUri('vs/workbench/contrib/debug/browser/media/run-with-debugging-tb.png'));
    registerTouchBarEntry(debugCommands_js_1.CONTINUE_ID, debugCommands_js_1.CONTINUE_LABEL, 0, debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped'), network_js_1.FileAccess.asFileUri('vs/workbench/contrib/debug/browser/media/continue-tb.png'));
    registerTouchBarEntry(debugCommands_js_1.PAUSE_ID, debugCommands_js_1.PAUSE_LABEL, 1, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_IN_DEBUG_MODE, contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('running'), debug_js_1.CONTEXT_FOCUSED_SESSION_IS_NO_DEBUG.toNegated())), network_js_1.FileAccess.asFileUri('vs/workbench/contrib/debug/browser/media/pause-tb.png'));
    registerTouchBarEntry(debugCommands_js_1.STEP_OVER_ID, debugCommands_js_1.STEP_OVER_LABEL, 2, debug_js_1.CONTEXT_IN_DEBUG_MODE, network_js_1.FileAccess.asFileUri('vs/workbench/contrib/debug/browser/media/stepover-tb.png'));
    registerTouchBarEntry(debugCommands_js_1.STEP_INTO_ID, debugCommands_js_1.STEP_INTO_LABEL, 3, debug_js_1.CONTEXT_IN_DEBUG_MODE, network_js_1.FileAccess.asFileUri('vs/workbench/contrib/debug/browser/media/stepinto-tb.png'));
    registerTouchBarEntry(debugCommands_js_1.STEP_OUT_ID, debugCommands_js_1.STEP_OUT_LABEL, 4, debug_js_1.CONTEXT_IN_DEBUG_MODE, network_js_1.FileAccess.asFileUri('vs/workbench/contrib/debug/browser/media/stepout-tb.png'));
    registerTouchBarEntry(debugCommands_js_1.RESTART_SESSION_ID, debugCommands_js_1.RESTART_LABEL, 5, debug_js_1.CONTEXT_IN_DEBUG_MODE, network_js_1.FileAccess.asFileUri('vs/workbench/contrib/debug/browser/media/restart-tb.png'));
    registerTouchBarEntry(debugCommands_js_1.STOP_ID, debugCommands_js_1.STOP_LABEL, 6, debug_js_1.CONTEXT_IN_DEBUG_MODE, network_js_1.FileAccess.asFileUri('vs/workbench/contrib/debug/browser/media/stop-tb.png'));
}
// Editor Title Menu's "Run/Debug" dropdown item
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.EditorTitle, { submenu: actions_js_1.MenuId.EditorTitleRun, isSplitButton: { togglePrimaryAction: true }, title: nls.localize2('run', "Run or Debug..."), icon: icons.debugRun, group: 'navigation', order: -1 });
// Debug menu
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarMainMenu, {
    submenu: actions_js_1.MenuId.MenubarDebugMenu,
    title: {
        ...nls.localize2('runMenu', "Run"),
        mnemonicTitle: nls.localize({ key: 'mRun', comment: ['&& denotes a mnemonic'] }, "&&Run")
    },
    order: 6
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: '1_debug',
    command: {
        id: debugCommands_js_1.DEBUG_START_COMMAND_ID,
        title: nls.localize({ key: 'miStartDebugging', comment: ['&& denotes a mnemonic'] }, "&&Start Debugging")
    },
    order: 1,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: '1_debug',
    command: {
        id: debugCommands_js_1.DEBUG_RUN_COMMAND_ID,
        title: nls.localize({ key: 'miRun', comment: ['&& denotes a mnemonic'] }, "Run &&Without Debugging")
    },
    order: 2,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: '1_debug',
    command: {
        id: debugCommands_js_1.STOP_ID,
        title: nls.localize({ key: 'miStopDebugging', comment: ['&& denotes a mnemonic'] }, "&&Stop Debugging"),
        precondition: debug_js_1.CONTEXT_IN_DEBUG_MODE
    },
    order: 3,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: '1_debug',
    command: {
        id: debugCommands_js_1.RESTART_SESSION_ID,
        title: nls.localize({ key: 'miRestart Debugging', comment: ['&& denotes a mnemonic'] }, "&&Restart Debugging"),
        precondition: debug_js_1.CONTEXT_IN_DEBUG_MODE
    },
    order: 4,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
// Configuration
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: '2_configuration',
    command: {
        id: debugCommands_js_1.ADD_CONFIGURATION_ID,
        title: nls.localize({ key: 'miAddConfiguration', comment: ['&& denotes a mnemonic'] }, "A&&dd Configuration...")
    },
    order: 2,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
// Step Commands
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: '3_step',
    command: {
        id: debugCommands_js_1.STEP_OVER_ID,
        title: nls.localize({ key: 'miStepOver', comment: ['&& denotes a mnemonic'] }, "Step &&Over"),
        precondition: debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped')
    },
    order: 1,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: '3_step',
    command: {
        id: debugCommands_js_1.STEP_INTO_ID,
        title: nls.localize({ key: 'miStepInto', comment: ['&& denotes a mnemonic'] }, "Step &&Into"),
        precondition: debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped')
    },
    order: 2,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: '3_step',
    command: {
        id: debugCommands_js_1.STEP_OUT_ID,
        title: nls.localize({ key: 'miStepOut', comment: ['&& denotes a mnemonic'] }, "Step O&&ut"),
        precondition: debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped')
    },
    order: 3,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: '3_step',
    command: {
        id: debugCommands_js_1.CONTINUE_ID,
        title: nls.localize({ key: 'miContinue', comment: ['&& denotes a mnemonic'] }, "&&Continue"),
        precondition: debug_js_1.CONTEXT_DEBUG_STATE.isEqualTo('stopped')
    },
    order: 4,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
// New Breakpoints
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarNewBreakpointMenu, {
    group: '1_breakpoints',
    command: {
        id: debugCommands_js_1.TOGGLE_INLINE_BREAKPOINT_ID,
        title: nls.localize({ key: 'miInlineBreakpoint', comment: ['&& denotes a mnemonic'] }, "Inline Breakp&&oint")
    },
    order: 2,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: '4_new_breakpoint',
    title: nls.localize({ key: 'miNewBreakpoint', comment: ['&& denotes a mnemonic'] }, "&&New Breakpoint"),
    submenu: actions_js_1.MenuId.MenubarNewBreakpointMenu,
    order: 2,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
// Disassembly
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.DebugDisassemblyContext, {
    group: '1_edit',
    command: {
        id: debugCommands_js_1.COPY_ADDRESS_ID,
        title: debugCommands_js_1.COPY_ADDRESS_LABEL,
    },
    order: 2,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.DebugDisassemblyContext, {
    group: '3_breakpoints',
    command: {
        id: debugCommands_js_1.TOGGLE_BREAKPOINT_ID,
        title: nls.localize({ key: 'miToggleBreakpoint', comment: ['&& denotes a mnemonic'] }, "Toggle Breakpoint"),
    },
    order: 2,
    when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE
});
// Breakpoint actions are registered from breakpointsView.ts
// Install Debuggers
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarDebugMenu, {
    group: 'z_install',
    command: {
        id: 'debug.installAdditionalDebuggers',
        title: nls.localize({ key: 'miInstallAdditionalDebuggers', comment: ['&& denotes a mnemonic'] }, "&&Install Additional Debuggers...")
    },
    order: 1
});
// register repl panel
const VIEW_CONTAINER = platform_js_2.Registry.as(views_js_1.Extensions.ViewContainersRegistry).registerViewContainer({
    id: debug_js_1.DEBUG_PANEL_ID,
    title: nls.localize2({ comment: ['Debug is a noun in this context, not a verb.'], key: 'debugPanel' }, "Debug Console"),
    icon: icons.debugConsoleViewIcon,
    ctorDescriptor: new descriptors_js_1.SyncDescriptor(viewPaneContainer_js_1.ViewPaneContainer, [debug_js_1.DEBUG_PANEL_ID, { mergeViewWithContainerWhenSingleView: true }]),
    storageId: debug_js_1.DEBUG_PANEL_ID,
    hideIfEmpty: true,
    order: 2,
}, views_js_1.ViewContainerLocation.Panel, { doNotRegisterOpenCommand: true });
platform_js_2.Registry.as(views_js_1.Extensions.ViewsRegistry).registerViews([{
        id: debug_js_1.REPL_VIEW_ID,
        name: nls.localize2({ comment: ['Debug is a noun in this context, not a verb.'], key: 'debugPanel' }, "Debug Console"),
        containerIcon: icons.debugConsoleViewIcon,
        canToggleVisibility: true,
        canMoveView: true,
        when: debug_js_1.CONTEXT_DEBUGGERS_AVAILABLE,
        ctorDescriptor: new descriptors_js_1.SyncDescriptor(repl_js_1.Repl),
        openCommandActionDescriptor: {
            id: 'workbench.debug.action.toggleRepl',
            mnemonicTitle: nls.localize({ key: 'miToggleDebugConsole', comment: ['&& denotes a mnemonic'] }, "De&&bug Console"),
            keybindings: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyY },
            order: 2
        }
    }], VIEW_CONTAINER);
const viewContainer = platform_js_2.Registry.as(views_js_1.Extensions.ViewContainersRegistry).registerViewContainer({
    id: debug_js_1.VIEWLET_ID,
    title: nls.localize2('run and debug', "Run and Debug"),
    openCommandActionDescriptor: {
        id: debug_js_1.VIEWLET_ID,
        mnemonicTitle: nls.localize({ key: 'miViewRun', comment: ['&& denotes a mnemonic'] }, "&&Run"),
        keybindings: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyD },
        order: 3
    },
    ctorDescriptor: new descriptors_js_1.SyncDescriptor(debugViewlet_js_1.DebugViewPaneContainer),
    icon: icons.runViewIcon,
    alwaysUseContainerInfo: true,
    order: 3,
}, views_js_1.ViewContainerLocation.Sidebar);
// Register default debug views
const viewsRegistry = platform_js_2.Registry.as(views_js_1.Extensions.ViewsRegistry);
viewsRegistry.registerViews([{ id: debug_js_1.VARIABLES_VIEW_ID, name: nls.localize2('variables', "Variables"), containerIcon: icons.variablesViewIcon, ctorDescriptor: new descriptors_js_1.SyncDescriptor(variablesView_js_1.VariablesView), order: 10, weight: 40, canToggleVisibility: true, canMoveView: true, focusCommand: { id: 'workbench.debug.action.focusVariablesView' }, when: debug_js_1.CONTEXT_DEBUG_UX.isEqualTo('default') }], viewContainer);
viewsRegistry.registerViews([{ id: debug_js_1.WATCH_VIEW_ID, name: nls.localize2('watch', "Watch"), containerIcon: icons.watchViewIcon, ctorDescriptor: new descriptors_js_1.SyncDescriptor(watchExpressionsView_js_1.WatchExpressionsView), order: 20, weight: 10, canToggleVisibility: true, canMoveView: true, focusCommand: { id: 'workbench.debug.action.focusWatchView' }, when: debug_js_1.CONTEXT_DEBUG_UX.isEqualTo('default') }], viewContainer);
viewsRegistry.registerViews([{ id: debug_js_1.CALLSTACK_VIEW_ID, name: nls.localize2('callStack', "Call Stack"), containerIcon: icons.callStackViewIcon, ctorDescriptor: new descriptors_js_1.SyncDescriptor(callStackView_js_1.CallStackView), order: 30, weight: 30, canToggleVisibility: true, canMoveView: true, focusCommand: { id: 'workbench.debug.action.focusCallStackView' }, when: debug_js_1.CONTEXT_DEBUG_UX.isEqualTo('default') }], viewContainer);
viewsRegistry.registerViews([{ id: debug_js_1.BREAKPOINTS_VIEW_ID, name: nls.localize2('breakpoints', "Breakpoints"), containerIcon: icons.breakpointsViewIcon, ctorDescriptor: new descriptors_js_1.SyncDescriptor(breakpointsView_js_1.BreakpointsView), order: 40, weight: 20, canToggleVisibility: true, canMoveView: true, focusCommand: { id: 'workbench.debug.action.focusBreakpointsView' }, when: contextkey_js_1.ContextKeyExpr.or(debug_js_1.CONTEXT_BREAKPOINTS_EXIST, debug_js_1.CONTEXT_DEBUG_UX.isEqualTo('default'), debug_js_1.CONTEXT_HAS_DEBUGGED) }], viewContainer);
viewsRegistry.registerViews([{ id: welcomeView_js_1.WelcomeView.ID, name: welcomeView_js_1.WelcomeView.LABEL, containerIcon: icons.runViewIcon, ctorDescriptor: new descriptors_js_1.SyncDescriptor(welcomeView_js_1.WelcomeView), order: 1, weight: 40, canToggleVisibility: true, when: debug_js_1.CONTEXT_DEBUG_UX.isEqualTo('simple') }], viewContainer);
viewsRegistry.registerViews([{ id: debug_js_1.LOADED_SCRIPTS_VIEW_ID, name: nls.localize2('loadedScripts', "Loaded Scripts"), containerIcon: icons.loadedScriptsViewIcon, ctorDescriptor: new descriptors_js_1.SyncDescriptor(loadedScriptsView_js_1.LoadedScriptsView), order: 35, weight: 5, canToggleVisibility: true, canMoveView: true, collapsed: true, when: contextkey_js_1.ContextKeyExpr.and(debug_js_1.CONTEXT_LOADED_SCRIPTS_SUPPORTED, debug_js_1.CONTEXT_DEBUG_UX.isEqualTo('default')) }], viewContainer);
// Register disassembly view
platform_js_2.Registry.as(editor_js_2.EditorExtensions.EditorPane).registerEditorPane(editor_js_1.EditorPaneDescriptor.create(disassemblyView_js_1.DisassemblyView, debug_js_1.DISASSEMBLY_VIEW_ID, nls.localize('disassembly', "Disassembly")), [new descriptors_js_1.SyncDescriptor(disassemblyViewInput_js_1.DisassemblyViewInput)]);
// Register configuration
const configurationRegistry = platform_js_2.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
configurationRegistry.registerConfiguration({
    id: 'debug',
    order: 20,
    title: nls.localize('debugConfigurationTitle', "Debug"),
    type: 'object',
    properties: {
        'debug.showVariableTypes': {
            type: 'boolean',
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'showVariableTypes' }, "Show variable type in variable pane during debug session"),
            default: false
        },
        'debug.allowBreakpointsEverywhere': {
            type: 'boolean',
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'allowBreakpointsEverywhere' }, "Allow setting breakpoints in any file."),
            default: false
        },
        'debug.gutterMiddleClickAction': {
            type: 'string',
            enum: ['logpoint', 'conditionalBreakpoint', 'triggeredBreakpoint', 'none'],
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'gutterMiddleClickAction' }, 'Controls the action to perform when clicking the editor gutter with the middle mouse button.'),
            enumDescriptions: [
                nls.localize('debug.gutterMiddleClickAction.logpoint', "Add Logpoint."),
                nls.localize('debug.gutterMiddleClickAction.conditionalBreakpoint', "Add Conditional Breakpoint."),
                nls.localize('debug.gutterMiddleClickAction.triggeredBreakpoint', "Add Triggered Breakpoint."),
                nls.localize('debug.gutterMiddleClickAction.none', "Don't perform any action."),
            ],
            default: 'logpoint',
        },
        'debug.openExplorerOnEnd': {
            type: 'boolean',
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'openExplorerOnEnd' }, "Automatically open the explorer view at the end of a debug session."),
            default: false
        },
        'debug.closeReadonlyTabsOnEnd': {
            type: 'boolean',
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'closeReadonlyTabsOnEnd' }, "At the end of a debug session, all the read-only tabs associated with that session will be closed"),
            default: false
        },
        'debug.inlineValues': {
            type: 'string',
            'enum': ['on', 'off', 'auto'],
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'inlineValues' }, "Show variable values inline in editor while debugging."),
            'enumDescriptions': [
                nls.localize('inlineValues.on', "Always show variable values inline in editor while debugging."),
                nls.localize('inlineValues.off', "Never show variable values inline in editor while debugging."),
                nls.localize('inlineValues.focusNoScroll', "Show variable values inline in editor while debugging when the language supports inline value locations."),
            ],
            default: 'auto'
        },
        'debug.toolBarLocation': {
            enum: ['floating', 'docked', 'commandCenter', 'hidden'],
            markdownDescription: nls.localize({ comment: ['This is the description for a setting'], key: 'toolBarLocation' }, "Controls the location of the debug toolbar. Either `floating` in all views, `docked` in the debug view, `commandCenter` (requires {0}), or `hidden`.", '`#window.commandCenter#`'),
            default: 'floating',
            markdownEnumDescriptions: [
                nls.localize('debugToolBar.floating', "Show debug toolbar in all views."),
                nls.localize('debugToolBar.docked', "Show debug toolbar only in debug views."),
                nls.localize('debugToolBar.commandCenter', "`(Experimental)` Show debug toolbar in the command center."),
                nls.localize('debugToolBar.hidden', "Do not show debug toolbar."),
            ]
        },
        'debug.showInStatusBar': {
            enum: ['never', 'always', 'onFirstSessionStart'],
            enumDescriptions: [nls.localize('never', "Never show debug item in status bar"), nls.localize('always', "Always show debug item in status bar"), nls.localize('onFirstSessionStart', "Show debug item in status bar only after debug was started for the first time")],
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'showInStatusBar' }, "Controls when the debug status bar item should be visible."),
            default: 'onFirstSessionStart'
        },
        'debug.internalConsoleOptions': debug_js_1.INTERNAL_CONSOLE_OPTIONS_SCHEMA,
        'debug.console.closeOnEnd': {
            type: 'boolean',
            description: nls.localize('debug.console.closeOnEnd', "Controls if the Debug Console should be automatically closed when the debug session ends."),
            default: false
        },
        'debug.terminal.clearBeforeReusing': {
            type: 'boolean',
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'debug.terminal.clearBeforeReusing' }, "Before starting a new debug session in an integrated or external terminal, clear the terminal."),
            default: false
        },
        'debug.openDebug': {
            enum: ['neverOpen', 'openOnSessionStart', 'openOnFirstSessionStart', 'openOnDebugBreak'],
            default: 'openOnDebugBreak',
            description: nls.localize('openDebug', "Controls when the debug view should open.")
        },
        'debug.showSubSessionsInToolBar': {
            type: 'boolean',
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'showSubSessionsInToolBar' }, "Controls whether the debug sub-sessions are shown in the debug tool bar. When this setting is false the stop command on a sub-session will also stop the parent session."),
            default: false
        },
        'debug.console.fontSize': {
            type: 'number',
            description: nls.localize('debug.console.fontSize', "Controls the font size in pixels in the Debug Console."),
            default: platform_js_1.isMacintosh ? 12 : 14,
        },
        'debug.console.fontFamily': {
            type: 'string',
            description: nls.localize('debug.console.fontFamily', "Controls the font family in the Debug Console."),
            default: 'default'
        },
        'debug.console.lineHeight': {
            type: 'number',
            description: nls.localize('debug.console.lineHeight', "Controls the line height in pixels in the Debug Console. Use 0 to compute the line height from the font size."),
            default: 0
        },
        'debug.console.wordWrap': {
            type: 'boolean',
            description: nls.localize('debug.console.wordWrap', "Controls if the lines should wrap in the Debug Console."),
            default: true
        },
        'debug.console.historySuggestions': {
            type: 'boolean',
            description: nls.localize('debug.console.historySuggestions', "Controls if the Debug Console should suggest previously typed input."),
            default: true
        },
        'debug.console.collapseIdenticalLines': {
            type: 'boolean',
            description: nls.localize('debug.console.collapseIdenticalLines', "Controls if the Debug Console should collapse identical lines and show a number of occurrences with a badge."),
            default: true
        },
        'debug.console.acceptSuggestionOnEnter': {
            enum: ['off', 'on'],
            description: nls.localize('debug.console.acceptSuggestionOnEnter', "Controls whether suggestions should be accepted on Enter in the Debug Console. Enter is also used to evaluate whatever is typed in the Debug Console."),
            default: 'off'
        },
        'debug.console.maximumLines': {
            type: 'number',
            description: nls.localize('debug.console.maximumLines', "Controls the maximum number of lines in the Debug Console."),
            default: 10000
        },
        'launch': {
            type: 'object',
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'launch' }, "Global debug launch configuration. Should be used as an alternative to 'launch.json' that is shared across workspaces."),
            default: { configurations: [], compounds: [] },
            $ref: configuration_js_1.launchSchemaId,
            disallowConfigurationDefault: true
        },
        'debug.focusWindowOnBreak': {
            type: 'boolean',
            description: nls.localize('debug.focusWindowOnBreak', "Controls whether the workbench window should be focused when the debugger breaks."),
            default: true
        },
        'debug.focusEditorOnBreak': {
            type: 'boolean',
            description: nls.localize('debug.focusEditorOnBreak', "Controls whether the editor should be focused when the debugger breaks."),
            default: true
        },
        'debug.onTaskErrors': {
            enum: ['debugAnyway', 'showErrors', 'prompt', 'abort'],
            enumDescriptions: [nls.localize('debugAnyway', "Ignore task errors and start debugging."), nls.localize('showErrors', "Show the Problems view and do not start debugging."), nls.localize('prompt', "Prompt user."), nls.localize('cancel', "Cancel debugging.")],
            description: nls.localize('debug.onTaskErrors', "Controls what to do when errors are encountered after running a preLaunchTask."),
            default: 'prompt'
        },
        'debug.showBreakpointsInOverviewRuler': {
            type: 'boolean',
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'showBreakpointsInOverviewRuler' }, "Controls whether breakpoints should be shown in the overview ruler."),
            default: false
        },
        'debug.breakpointsView.presentation': {
            type: 'string',
            description: nls.localize('debug.breakpointsView.presentation', "Controls whether breakpoints are displayed in a tree view grouped by file, or as a flat list."),
            enum: ['tree', 'list'],
            default: 'list'
        },
        'debug.showInlineBreakpointCandidates': {
            type: 'boolean',
            description: nls.localize({ comment: ['This is the description for a setting'], key: 'showInlineBreakpointCandidates' }, "Controls whether inline breakpoints candidate decorations should be shown in the editor while debugging."),
            default: true
        },
        'debug.saveBeforeStart': {
            description: nls.localize('debug.saveBeforeStart', "Controls what editors to save before starting a debug session."),
            enum: ['allEditorsInActiveGroup', 'nonUntitledEditorsInActiveGroup', 'none'],
            enumDescriptions: [
                nls.localize('debug.saveBeforeStart.allEditorsInActiveGroup', "Save all editors in the active group before starting a debug session."),
                nls.localize('debug.saveBeforeStart.nonUntitledEditorsInActiveGroup', "Save all editors in the active group except untitled ones before starting a debug session."),
                nls.localize('debug.saveBeforeStart.none', "Don't save any editors before starting a debug session."),
            ],
            default: 'allEditorsInActiveGroup',
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE
        },
        'debug.confirmOnExit': {
            description: nls.localize('debug.confirmOnExit', "Controls whether to confirm when the window closes if there are active debug sessions."),
            type: 'string',
            enum: ['never', 'always'],
            enumDescriptions: [
                nls.localize('debug.confirmOnExit.never', "Never confirm."),
                nls.localize('debug.confirmOnExit.always', "Always confirm if there are debug sessions."),
            ],
            default: 'never'
        },
        'debug.disassemblyView.showSourceCode': {
            type: 'boolean',
            default: true,
            description: nls.localize('debug.disassemblyView.showSourceCode', "Show Source Code in Disassembly View.")
        },
        'debug.autoExpandLazyVariables': {
            type: 'string',
            enum: ['auto', 'on', 'off'],
            default: 'auto',
            enumDescriptions: [
                nls.localize('debug.autoExpandLazyVariables.auto', "When in screen reader optimized mode, automatically expand lazy variables."),
                nls.localize('debug.autoExpandLazyVariables.on', "Always automatically expand lazy variables."),
                nls.localize('debug.autoExpandLazyVariables.off', "Never automatically expand lazy variables.")
            ],
            description: nls.localize('debug.autoExpandLazyVariables', "Controls whether variables that are lazily resolved, such as getters, are automatically resolved and expanded by the debugger.")
        },
        'debug.enableStatusBarColor': {
            type: 'boolean',
            description: nls.localize('debug.enableStatusBarColor', "Color of the status bar when the debugger is active."),
            default: true
        },
        'debug.hideLauncherWhileDebugging': {
            type: 'boolean',
            markdownDescription: nls.localize({ comment: ['This is the description for a setting'], key: 'debug.hideLauncherWhileDebugging' }, "Hide 'Start Debugging' control in title bar of 'Run and Debug' view while debugging is active. Only relevant when {0} is not `docked`.", '`#debug.toolBarLocation#`'),
            default: false
        },
        'debug.hideSlowPreLaunchWarning': {
            type: 'boolean',
            markdownDescription: nls.localize('debug.hideSlowPreLaunchWarning', "Hide the warning shown when a `preLaunchTask` has been running for a while."),
            default: false
        }
    }
});
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new replAccessibleView_js_1.ReplAccessibleView());
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new replAccessibilityHelp_js_1.ReplAccessibilityHelp());
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new runAndDebugAccessibilityHelp_js_1.RunAndDebugAccessibilityHelp());
(0, contributions_js_1.registerWorkbenchContribution2)(replAccessibilityAnnouncer_js_1.ReplAccessibilityAnnouncer.ID, replAccessibilityAnnouncer_js_1.ReplAccessibilityAnnouncer, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(debugAccessibilityAnnouncer_js_1.DebugWatchAccessibilityAnnouncer.ID, debugAccessibilityAnnouncer_js_1.DebugWatchAccessibilityAnnouncer, contributions_js_1.WorkbenchPhase.AfterRestored);
